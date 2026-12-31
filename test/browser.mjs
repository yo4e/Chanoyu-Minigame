// Offline, real-time runs. Use an installed Chrome, not the active desktop profile.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
const errors = [];
const file = process.env.MATCHA_HTML || "index.html";
const entry = pathToFileURL(resolve(file)).href;

async function run(touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1280, height: 800 };
  const page = await browser.newPage({ viewport, offline: true, hasTouch: touch, isMobile: touch });
  const label = touch ? "Touch" : "Mouse";
  page.setDefaultTimeout(6500);
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", req => { if (/^https?:/.test(req.url())) errors.push(req.url()); });
  await page.goto(entry + (touch ? "?lang=en" : ""));
  const loc = sel => page.locator(sel);
  const press = sel => touch ? loc(sel).tap() : loc(sel).click();
  const photo = name => page.screenshot({ type:"jpeg", quality:91,
    path:"artifacts/Matcha-" + label + "-" + name + ".jpg" });
  const language = () => loc(".room").getAttribute("lang");
  assert.equal(await language(), touch ? "en" : "ja");
  await photo("Home");
  await press(".language");
  assert.equal(await language(), touch ? "ja" : "en");
  await press(".language");
  await press(".help");
  assert.ok(await loc(".instructions").isVisible());
  await press(".close");
  await press(".sound");
  assert.equal(await loc(".sound").getAttribute("aria-pressed"), "false");
  await page.evaluate(() => {
    window.results = [];
    window.exits = 0;
    document.addEventListener("matcha:result", e => window.results.push(e.detail));
    document.addEventListener("matcha:exit", () => window.exits++);
  });
  await press(".start");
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

async function layouts() {
  const page = await browser.newPage({ offline:true, reducedMotion:"reduce" });
  page.setDefaultTimeout(4000);
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(entry + "?lang=en");
  for (const [width,height] of [[320,568],[844,390],[768,768],[1024,768],[1180,820]]) {
    await page.setViewportSize({width,height});
    const title = await page.locator(".brand").boundingBox();
    const menu = await page.locator(".utilities").boundingBox();
    assert.ok(title.y > menu.y + menu.height || title.x + title.width < menu.x);
    for (const selector of [".start",".help",".sound",".language"]) {
      const b = await page.locator(selector).boundingBox();
      assert.ok(b.x >= 0 && b.y >= 0 && b.x+b.width <= width && b.y+b.height <= height,
        selector + " at " + width);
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
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  page.on("pageerror", e => errors.push(e.message));
  const files = ["examples/module.html","examples/iframe.html","dist/matcha.js","index.html"];
  await page.route("**/*", route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    return files.includes(path) ? route.fulfill({path}) : route.abort();
  });
  await page.goto("https://matcha.test/examples/iframe.html");
  const frame = page.frameLocator("iframe");
  await frame.locator(".start").click();
  assert.equal(await frame.locator(".phase").innerText(), "Blend");
  await page.goto("https://matcha.test/examples/module.html");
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
  await Promise.all([run(false), run(true)]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
