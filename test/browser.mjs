// Real-time runs against local files by default. Set MATCHA_SITE to test a deployed build.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

await mkdir("artifacts", { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
const errors = [];
const site = process.env.MATCHA_SITE && process.env.MATCHA_SITE.replace(/\/*$/, "/");
const entry = site || pathToFileURL(resolve(process.env.MATCHA_HTML || "index.html")).href;
const examples = site || "https://matcha.test/";

async function openPage(options, embed = false) {
  const page = await browser.newPage({ offline: !site && !embed, ...options });
  page.setDefaultTimeout(site ? 25000 : 6500);
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", req => {
    const url = req.url();
    if (/^https?:/.test(url) && !((site || embed) && url.startsWith(examples))) errors.push(url);
  });
  return page;
}

async function visit(page, url) {
  const response = await page.goto(url);
  if (site) {
    console.log(response.status(), response.url());
    assert.equal(response.status(), 200);
  }
}

async function inView(page, selector) {
  const b = await page.locator(selector).boundingBox();
  const { width, height } = page.viewportSize();
  assert.ok(b && b.width > 0 && b.height > 0 && b.x >= 0 && b.y >= 0 &&
    b.x + b.width <= width + .5 && b.y + b.height <= height + .5,
    `${selector} clipped at ${width} × ${height}: ${JSON.stringify(b)}`);
}

async function checkTitle(page, lang) {
  const en = lang === "en", name = en ? "Chanoyu" : "茶の湯";
  assert.equal(await page.locator(".room").getAttribute("lang"), lang);
  assert.equal(await page.locator(".brand h1").textContent(), name);
  assert.equal(await page.locator(".subtitle span").textContent(), en ? "茶 の 湯" : "CHA NO YU");
  assert.equal(await page.title(), en ? "Chanoyu · Whisk matcha" : "茶の湯 ｜ 抹茶を点てる");
  assert.equal(await page.locator('meta[name="application-name"]').getAttribute("content"), name);
  assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"), "茶の湯 · Chanoyu");
}

async function checkHelp(page, press, photo, playing) {
  const lang = await page.locator(".room").getAttribute("lang");
  await press(".help");
  const dialog = page.locator("dialog[open]");
  await dialog.locator(".instructions").waitFor();
  assert.ok((await dialog.locator(".note").textContent()).includes(lang === "en" ? "Chanoyu" : "茶の湯"));
  const clock = () => page.locator(".time").textContent();
  const paused = playing && await clock();
  const reader = dialog.locator(".reader");
  assert.ok(await dialog.locator(".close").evaluate(el => !el.closest(".reader")));
  const prose = lang === "ja" ? /[ぁ-ん]/u : /[a-z]{3,}\s+[a-z]{2,}/i;

  let recipeCredit;
  // Return to the game tab between chapters. Leave the last one scrolled
  // to its sources when pressing Close.
  for (const tab of ["brew", "play", "guest"]) {
    await press(`dialog button[data-page="${tab}"]`);
    const body = dialog.locator(tab === "play" ? ".instructions" : ".chapter:visible");
    await body.waitFor();
    const text = await body.innerText();
    assert.match(text, prose, lang + " " + tab);
    if (tab === "brew") {
      const source = body.locator('.sources a[href*="/blogs/tea-recipe/"]');
      assert.equal(await source.count(), 1);
      assert.equal(await source.getAttribute("hreflang"), lang);
      const label = (await source.innerText()).split(lang === "ja" ? "「" : " · ")[0];
      assert.ok(label.length > 1);
      recipeCredit = label.toLowerCase();
    }
    // The credited publisher belongs only in the citation, including after switching tabs.
    const outsideCitations = await dialog.evaluate(node => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll(".sources a").forEach(link => link.remove());
      return copy.textContent.toLowerCase();
    });
    assert.ok(!outsideCitations.includes(recipeCredit), lang + " " + tab + " repeats a credit in the guide");
    if (tab !== "play") {
      const links = await body.locator("a").evaluateAll(nodes => nodes.map(a => ({
        href: a.href, target: a.target, rel: Array.from(a.relList)
      })));
      assert.ok(links.length, "Expected sources for " + tab);
      for (const link of links) {
        assert.match(link.href, /^https?:\/\//);
        assert.equal(link.target, "_blank");
        assert.ok(link.rel.includes("noopener") && link.rel.includes("noreferrer"), link.href);
      }
      if (tab === "brew") {
        const recipe = (await body.locator(".amounts").innerText()).normalize("NFKC").replace(/\s/g, "");
        for (const quantity of [/2g/i, /60ml/i, /80(?:°c|度)/i]) assert.match(recipe, quantity);
      } else {
        assert.ok(links.some(link => new URL(link.href).pathname.endsWith("/nomu.html")));
      }
    }
    await inView(page, "dialog .reader");
    await photo("Help-" + lang + "-" + tab);
    const scroll = await reader.evaluate(el => {
      el.scrollTo({ top: el.scrollHeight, behavior: "instant" });
      return { top: el.scrollTop, max: el.scrollHeight - el.clientHeight,
        overflow: getComputedStyle(el).overflowY, clipped: el.scrollWidth > el.clientWidth + 1 };
    });
    assert.ok(!scroll.clipped && Math.abs(scroll.max - scroll.top) <= 1, JSON.stringify(scroll));
    if (scroll.max > 1) assert.match(scroll.overflow, /auto|scroll/);
    if (tab === "brew") {
      const source = body.locator('.sources a[href*="/blogs/tea-recipe/"]');
      await source.scrollIntoViewIfNeeded();
      await inView(page, 'dialog .sources a[href*="/blogs/tea-recipe/"]');
      await photo("References-" + lang);
    }
    await inView(page, "dialog .close");
  }
  if (playing) {
    await wait(1100);
    assert.equal(await clock(), paused, "The countdown advanced while reading");
  }
  await press(".close");
  await dialog.waitFor({ state: "hidden" });
  if (playing) {
    await wait(1100);
    assert.notEqual(await clock(), paused, "The countdown did not resume");
  }
  console.log(lang, "help tabs, sources, scrolling and close OK", playing ? "(pause/resume)" : "");
}

async function run(touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1280, height: 800 };
  const page = await openPage({ viewport, hasTouch: touch, isMobile: touch });
  const label = touch ? "Touch" : "Mouse";
  await visit(page, entry + (touch ? "?lang=en" : ""));
  const loc = sel => page.locator(sel);
  const press = sel => touch ? loc(sel).tap() : loc(sel).click();
  const photo = name => page.screenshot({ type:"jpeg", quality:91,
    path: `artifacts/${site ? "Published" : "Matcha"}-${label}-${name}.jpg` });
  await checkTitle(page, touch ? "en" : "ja");
  if (touch) {
    await inView(page, ".rotate-hint");
    const hint = await loc(".rotate-hint").innerText();
    assert.match(hint, /[a-z]/i);
    await photo("Portrait-en");
    await press(".language");
    await checkTitle(page, "ja");
    await inView(page, ".rotate-hint");
    assert.match(await loc(".rotate-hint").innerText(), /[ぁ-ん一-龠]/u);
    await photo("Portrait-ja");
    await page.setViewportSize({ width: 844, height: 390 });
    await loc(".rotate-hint").waitFor({ state: "hidden" });
    await checkTitle(page, "ja");
    await checkHelp(page, press, photo, false);
    await press(".language");
  } else {
    await press(".language");
    await checkTitle(page, "en");
    await press(".language");
  }
  await checkTitle(page, touch ? "en" : "ja");
  await photo("Home");
  await press(".sound");
  assert.equal(await loc(".sound").getAttribute("aria-pressed"), "false");
  await page.evaluate(() => {
    window.results = [];
    window.exits = 0;
    document.addEventListener("matcha:result", e => window.results.push(e.detail));
    document.addEventListener("matcha:exit", () => window.exits++);
  });
  await press(".start");
  await press(".pad");
  await wait(1100);
  assert.notEqual(await loc(".time").textContent(), "0:36");
  await checkHelp(page, press, photo, true);
  await press(".exit");
  await press(".start");
  assert.equal(await loc(".time").textContent(), "0:36");

  const cdp = await page.context().newCDPSession(page);
  const box = await loc(".water").boundingBox();
  async function point(type, px, py) {
    const x = box.x + box.width * (831 + 350 * px) / 1672;
    const y = box.y + box.height * (478 + 204 * py) / 941;
    if (touch) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touch" + type, touchPoints: type === "End" ? [] : [{ x, y }]
      });
    } else {
      await page.mouse.move(x,y);
      if (type === "Start") await page.mouse.down();
      if (type === "End") await page.mouse.up();
    }
  }
  await page.evaluate(() => {
    window.frames = 0;
    requestAnimationFrame(function count(){
      if (window.results.length) return;
      window.frames++;
      requestAnimationFrame(count);
    });
  });
  let shots = [[3,"Blend"],[16,"Whisk"],[26,"Smooth"],[28.7,"Lift"]];
  let moves = 0;
  await point("Start",.32,0);
  const start = performance.now();
  const seconds = () => (performance.now() - start) / 1000;
  while (seconds() < 30.75) {
    const t = seconds(), a = Math.PI * t;
    if (t < 5) await point("Move",.32*Math.cos(a),.32*Math.sin(a));
    else if (t < 23) await point("Move",.025*Math.sin(a),.28*Math.sin(a * 5));
    else if (t < 28) await point("Move",.23*Math.cos(a),.23*Math.sin(a));
    else if (touch) await point("Move",0,-.31*Math.max(0,(t-30.45)/.3));
    else {
      const r = .27 * Math.min(1,(30.75 - t) / .6);
      await point("Move",r*Math.cos(a),r*Math.sin(a));
    }
    moves++;
    if (shots.length && t > shots[0][0]) await photo(shots.shift()[1]);
    await wait(12);
  }
  // touchEnd carries no coordinates. Deliver the endpoint explicitly.
  if (touch) await point("Move",0,-.32);
  await point("End",0,touch ? -.32 : 0);
  await loc(".result").waitFor({ timeout: 9000 });
  await photo("Result");
  const { results, frames } = await page.evaluate(() => ({ results: window.results, frames: window.frames }));
  console.log(label, results, moves, "moves,", Math.round(frames / seconds()), "rAF/s");
  assert.equal(results.length, 1);
  assert.ok(results[0].total >= 70 && results[0].finish >= 12);
  assert.equal(Number(await loc(".score b").innerText()), results[0].total);
  await press(".details");
  assert.equal(await loc("dl dd").count(), 4);
  await photo("Details");
  await press(".close");
  await press(".language");
  await press(".retry");
  assert.equal(await loc(".time").textContent(),"0:36");
  await press(".exit");
  assert.equal(await page.evaluate(() => window.exits),2);
  assert.ok(await loc(".start").isVisible());
  await page.close();
}

// A held finger can go silent for seconds. A sparse swipe must still
// measure travel from the center, including the first reported movement.
async function liftAfterRest() {
  const page = await openPage({ isMobile:true, hasTouch:true, reducedMotion:"reduce",
    viewport:{width:844,height:390} });
  const base = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({time:base});
  await visit(page,entry);
  await page.locator(".sound").tap();
  await page.locator(".start").tap();
  const b = await page.locator(".water").boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const send = (type,y) => cdp.send("Input.dispatchTouchEvent", {
    type:"touch"+type, touchPoints:type==="End" ? [] : [{
      x:b.x+b.width*831/1672, y:b.y+b.height*(478+204*y)/941
    }]
  });
  await page.clock.pauseAt(new Date(base.getTime()+120000));
  await send("Start",.24);
  await page.clock.fastForward(28250);
  await page.clock.runFor(40);
  await send("Move",0);
  await page.clock.fastForward(2100);
  await page.clock.runFor(300);
  await send("Move",-.16);
  await page.clock.runFor(100);
  await send("Move",-.32);
  await page.clock.runFor(50);
  await send("End");
  await page.clock.runFor(220);
  assert.equal(await page.locator(".room").getAttribute("data-screen"),"result");
  assert.equal(await page.locator(".score b").textContent(),"15");
  await page.close();
  console.log("Lift after a stationary hold OK");
}

async function layouts() {
  const page = await openPage({ reducedMotion: "reduce" });
  await visit(page, entry + "?lang=en");
  for (const [width,height] of [[320,568],[896,315],[375,640],[568,320],[844,390],[768,768],[1024,768],[1180,820]]) {
    await page.setViewportSize({width,height});
    const title = await page.locator(".brand").boundingBox();
    const menu = await page.locator(".utilities").boundingBox();
    assert.ok(title.y > menu.y + menu.height || title.x + title.width < menu.x);
    for (const selector of [".start",".help",".sound",".language"]) {
      await inView(page, selector);
    }
  }
  const canvas = await page.locator(".water").boundingBox();
  // Pick up the exposed handle directly, outside the tea surface.
  await page.mouse.click(canvas.x + .69*canvas.width, canvas.y + .15*canvas.height);
  await page.locator(".exit").waitFor();
  await page.locator(".help").click();
  const time = await page.locator(".time").innerText();
  await wait(1100);
  assert.equal(await page.locator(".time").innerText(),time);
  await page.keyboard.press("Escape");
  await wait(1100);
  assert.notEqual(await page.locator(".time").innerText(),time);
  await page.locator(".exit").click();
  await page.close();
  console.log("Responsive controls, handle, reduced motion and pause OK");
}

async function embeds() {
  const page = await openPage({}, true);
  if (!site) {
    const files = ["examples/module.html","examples/iframe.html","dist/matcha.js","index.html"];
    await page.route("**/*", route => {
      const path = new URL(route.request().url()).pathname.slice(1);
      return files.includes(path) ? route.fulfill({path}) : route.abort();
    });
  }
  await visit(page, examples + "examples/iframe.html");
  assert.equal(await page.title(), "Chanoyu · iframe");
  assert.equal(await page.locator("iframe").getAttribute("title"), "Chanoyu · Whisk matcha");
  const frame = page.frameLocator("iframe");
  assert.equal(await frame.locator(".brand h1").textContent(), "Chanoyu");
  await frame.locator(".start").click();
  assert.equal(await frame.locator(".phase").innerText(), "Blend");
  await frame.locator(".help").click();
  await frame.locator('button[data-page="brew"]').click();
  await frame.locator(".chapter:visible").waitFor();
  await frame.locator(".close").click();
  await visit(page, examples + "examples/module.html");
  assert.equal(await page.title(), "Chanoyu · ES module");
  assert.equal(await page.locator(".brand h1").textContent(), "Chanoyu");
  await page.locator(".help").click();
  await page.locator('button[data-page="guest"]').click();
  await page.locator('.chapter a[href*="nomu.html"]').first().waitFor();
  await page.locator(".close").click();
  await page.locator(".exit").click();
  assert.equal(await page.locator("#tea > div").count(), 0);
  await page.locator("footer button").click();
  assert.equal(await page.locator(".room").count(), 1);
  await page.locator(".exit").click();
  assert.equal(await page.evaluate(async () => {
    const { mount } = await import("../dist/matcha.js");
    const game = mount(document.querySelector("#tea"), {sound:false});
    game.setLanguage("en");
    game.start();
    const lang = document.querySelector("#tea > div").shadowRoot.querySelector(".room").lang;
    game.exit();
    game.destroy();
    return lang;
  }), "en");
  console.log("iframe, module, destroy and re-entry OK");
  await page.close();
}
try {
  await embeds();
  await layouts();
  await liftAfterRest();
  await Promise.all([run(false), run(true)]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
