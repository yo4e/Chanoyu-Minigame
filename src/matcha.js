import { chapter } from "./guide.js";
import photo from "../assets/teahouse.jpg";
import styles from "./style.css";
import { layout, words } from "./view.js";
import { createGame } from "./game.js";
import { drawWhisk } from "./whisk.js";
import { createTea, bowl } from "./tea.js";
import { createSound } from "./sound.js";
export { createGame };

const phases = ["mix", "whisk", "smooth", "finish"];
const clamp = v => Math.max(0, Math.min(1, v));

function guide(ctx, phase, time, drag, reduced, quality) {
  ctx.save();
  ctx.translate(bowl.x, bowl.y);
  // Keep the rhythm cue clear of both the whisk and the player's finger.
  ctx.translate(-193, 38);
  ctx.strokeStyle = "#fff0c1";
  ctx.fillStyle = "#fff8d3";
  ctx.lineWidth = 2.8;
  ctx.shadowColor = "#291e02";
  ctx.shadowBlur = 5;
  ctx.globalAlpha = drag ? .73 : .98;
  ctx.beginPath();
  let x = 0, y = 0;
  if (phase === "whisk" || phase === "finish") {
    ctx.moveTo(0, -55); ctx.lineTo(0, 55);
    ctx.moveTo(-10,-42); ctx.lineTo(0,-55); ctx.lineTo(10,-42);
    if (phase === "whisk") {
      ctx.moveTo(-10,42); ctx.lineTo(0,55); ctx.lineTo(10,42);
      y = 51 * Math.sin(time * Math.PI / 200);
    } else {
      y = 50 - 100 * ((time % 1400) / 1400);
    }
  } else {
    ctx.ellipse(0, 0, 65, 43, -.14, 0, 5.92);
    ctx.moveTo(42,-28); ctx.lineTo(58,-23); ctx.lineTo(58,-38);
    x = 65 * Math.cos(time * Math.PI / 1000);
    y = 43 * Math.sin(time * Math.PI / 1000) - .14 * x;
  }
  ctx.stroke();
  if (!reduced) {
    ctx.beginPath();
    ctx.arc(x,y,8 + quality * 2.5,0,2*Math.PI);
    ctx.fillStyle = quality > .7 ? "#ffcf64" : "#fff8d3";
    ctx.fill();
  }
  ctx.restore();
}

export function mount(container, { language = "ja", sound = true, onResult, onExit, onLanguageChange } = {}) {
  if (!["ja","en"].includes(language)) throw new RangeError("Use ja or en");
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = "<style>" + styles + "</style>" + layout;
  const $ = s => root.querySelector(s);
  const room = $(".room"), pad = $(".pad"), modal = $("dialog");
  const ctx = $(".water").getContext("2d");
  const audio = createSound();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const steps = [...root.querySelectorAll(".steps i")];
  $(".photo").src = photo;
  room.style.setProperty("--bg", "url(" + photo + ")");
  container.append(host);

  let game, tea, w, active = null, entered = false, screen = "home", disposed = false;
  let paused = false, pauseAt = 0, offset = 0, frameId, previous, end;
  let grabX = 0, grabY = 0, heldX, heldY, sampledAt;
  let x, y, destX, destY, dx, dy, speed, previousPhase, previousCue, cueAt;
  const clock = () => (paused ? pauseAt : performance.now()) - offset;
  function send(name, detail) {
    container.dispatchEvent(new CustomEvent("matcha:" + name, { bubbles: true, composed: true, detail }));
  }
  function soundLabel() {
    $(".sound").setAttribute("aria-pressed", String(sound));
    $(".sound").setAttribute("aria-label", sound ? w.soundOn : w.soundOff);
    $(".sound").title = sound ? w.soundOn : w.soundOff;
  }
  function updatePhase(force = false) {
    const s = game.state;
    const index = phases.indexOf(s.phase);
    if (index < 0) return;
    const cue = entered ? s.cue || s.phase + "Tip" : "wait";
    const changed = previousPhase !== s.phase;
    if (force || changed) {
      $(".phase").textContent = w[s.phase];
      $(".ordinal").textContent = "0" + (index + 1);
      previousPhase = s.phase;
      room.dataset.phase = s.phase;
    }
    if (force || changed || (previousCue !== cue && clock() - cueAt > 650)) {
      $(".advice").textContent = w[cue];
      previousCue = cue;
      cueAt = clock();
    }
    const remaining = "0:" + String(Math.ceil((36000 - s.elapsed) / 1000)).padStart(2,"0");
    if ($(".time").textContent !== remaining) $(".time").textContent = remaining;
    steps.forEach((step, i) => step.style.setProperty("--p", i < index ? 1 : i === index ? s.progress : 0));
  }
  function labelScore() {
    const total = game?.state.result?.total;
    const prefix = total == null ? "" : total + w.pts + " · ";
    $(".score").setAttribute("aria-label",prefix + w.detail);
  }
  function setLanguage(lang) {
    if (!["ja","en"].includes(lang)) throw new RangeError("Use ja or en");
    w = words[language = room.lang = lang];
    root.querySelectorAll("[data-word]").forEach(el => { el.textContent = w[el.dataset.word]; });
    $(".subtitle span").textContent = lang === "ja" ? "CHA NO MA" : "茶 の 間";
    $(".language").lang = lang === "ja" ? "en" : "ja";
    for (const [selector, label] of [[".close",w.close],[".help",w.help],[".pad",w.tea]]) {
      $(selector).setAttribute("aria-label",label);
    }
    $(".help").title = w.help;
    labelScore();
    soundLabel();
    if (game) updatePhase(true);
    if (modal.open) dialogContents();
    onLanguageChange?.(lang);
  }
  function schedule() {
    if (!disposed && !paused && !frameId) frameId = requestAnimationFrame(draw);
  }
  function release() {
    const id = active;
    active = null;
    if (id !== null && pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
    audio.motion(0);
  }
  function prepare(mode) {
    release();
    game = createGame();
    tea = createTea();
    end = null; previous = null; previousPhase = null; entered = false;
    room.dataset.screen = screen = mode;
    destX = x = mode === "home" ? .185 : .04;
    destY = y = .08;
    dx = dy = speed = 0;
    if (mode === "play") updatePhase(true);
    schedule();
  }
  function start() {
    if (disposed) return;
    modal.close();
    prepare("play");
    audio.enable(sound);
    audio.cup();
  }
  function exit() {
    if (disposed || screen === "home") return;
    modal.close();
    prepare("home");
    audio.enable(false);
    send("exit", null);
    onExit?.();
  }
  function complete() {
    const result = { ...game.state.result };
    room.dataset.screen = screen = "result";
    $(".score b").textContent = result.total;
    labelScore();
    send("result", result);
    onResult?.(result);
  }
  function draw() {
    frameId = null;
    if (disposed || paused) return;
    const now = clock();
    const dt = Math.min(80, Math.max(1, now - (previous ?? now - 16)));
    previous = now;
    const state = game.tick(now);
    // Touchscreens send no moves while a finger rests. Keep the origin
    // of a short lift current without inventing motion or extra beats.
    if (active !== null && state.phase === "finish" && now - sampledAt >= 120) {
      sampledAt = now;
      game.move(heldX, heldY, now);
    }
    if (state.result && end === null) {
      end = now; release();
      if (state.result.finish) audio.drop();
    }
    const lift = end === null ? 0 : reduced ? 1 : clamp((now - end) / 1060);
    const blend = 1 - Math.exp(-dt / 32);
    const vx = (destX - x) * blend, vy = (destY - y) * blend;
    x += vx; y += vy;
    dx += (Math.tanh(vx * 235 / dt) - dx) * blend;
    dy += (Math.tanh(vy * 235 / dt) - dy) * blend;
    speed += ((active === null ? 0 : clamp(Math.hypot(vx,vy) * 215 / dt)) - speed) * blend;
    audio.motion(speed > .01 ? speed : 0);
    const drag = active !== null;
    ctx.clearRect(0,0,1672,941);
    tea(ctx, { x,y,dx,dy,speed,time:now,dt,state,drag,lift });
    if (lift < 1) {
      ctx.save();
      ctx.translate(bowl.x + bowl.rx * x + lift * lift * 180, bowl.y + bowl.ry * y - (lift ** 1.6) * 580);
      ctx.scale(.35,.35);
      ctx.globalAlpha = 1 - clamp((lift - .68) / .32);
      drawWhisk(ctx, { dx,dy,lift,time:now });
      ctx.restore();
    }
    if (screen === "play" && !state.result) {
      updatePhase();
      guide(ctx,state.phase,now,drag,reduced,state.rhythm);
    }
    if (screen === "play" && lift === 1) return complete();
    if (screen === "play" && (entered || !reduced)) schedule();
  }

  function input(e, method) {
    const rect = $(".water").getBoundingClientRect();
    let px = ((e.clientX - rect.left) / rect.width * 1672 - bowl.x) / bowl.rx;
    let py = ((e.clientY - rect.top) / rect.height * 941 - bowl.y) / bowl.ry;
    if (method === "down") {
      // A grab on the exposed handle moves the whisk relative to the grip.
      // Within the tea surface the player can work at the finger position.
      const onHandle = Math.hypot(px, py) > .8 && py < -.35 && px > -.2;
      grabX = onHandle ? px - x : 0;
      grabY = onHandle ? py - y : 0;
    }
    px -= grabX;
    py -= grabY;
    // The bamboo footprint stays inside the bowl even on very wide strokes.
    const radius = Math.max(1, Math.hypot(px,py) / .71);
    destX = px / radius; destY = py / radius;
    heldX = px; heldY = py; sampledAt = clock();
    game[method](px,py,sampledAt);
  }
  pad.onpointerdown = e => {
    if (paused || screen === "result" || end !== null || active !== null || !e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    if (screen === "home") {
      const oldX = x, oldY = y;
      start();
      x = oldX; y = oldY;
    }
    active = e.pointerId;
    pad.setPointerCapture(active);
    entered = true;
    schedule();
    input(e,"down");
    updatePhase(true);
  };
  pad.onpointermove = e => { if (e.pointerId === active) input(e,"move"); };
  pad.onpointerup = e => {
    if (e.pointerId !== active) return;
    input(e,"up");
    release();
  };
  pad.onlostpointercapture = pad.onpointercancel = e => { if (active === e.pointerId) release(); };
  pad.oncontextmenu = e => e.preventDefault();
  function pause() {
    if (disposed) return;
    const next = document.hidden || modal.open;
    if (next === paused) return;
    paused = next;
    if (paused) {
      pauseAt = performance.now();
      release();
      cancelAnimationFrame(frameId);
      frameId = null;
    } else {
      offset += performance.now() - pauseAt;
      previous = null;
      schedule();
    }
  }
  const tabs = [...root.querySelectorAll(".chapters button")];
  const reader = $(".reader");
  let page = "play";
  function selectPage(key, focus = false) {
    page = key;
    const activeTab = tabs.find(tab => tab.dataset.page === page);
    for (const tab of tabs) {
      tab.setAttribute("aria-selected",String(tab === activeTab));
      tab.tabIndex = tab === activeTab ? 0 : -1;
    }
    reader.setAttribute("role","tabpanel");
    reader.setAttribute("aria-labelledby",activeTab.id);
    $(".instructions").hidden = page !== "play";
    $(".chapter").hidden = page === "play";
    $(".chapter").innerHTML = page === "play" ? "" : chapter(language,page);
    reader.scrollTop = 0;
    if (focus) activeTab.focus({ preventScroll:true });
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => selectPage(tab.dataset.page);
    tab.onkeydown = e => {
      const next = { ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:tabs.length-1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      selectPage(tabs[(next + tabs.length) % tabs.length].dataset.page, true);
    };
  });
  $(".next").onclick = () => selectPage("brew",true);
  function dialogContents() {
    const details = modal.dataset.kind === "detail";
    $("dialog h2").textContent = details ? w.detail : w.help;
    $(".chapters").hidden = details;
    $("dl").hidden = !details;
    if (details) {
      $(".instructions").hidden = $(".chapter").hidden = true;
      reader.removeAttribute("role");
      reader.setAttribute("aria-labelledby","dialog-heading");
      const result = game.state.result;
      $("dl").innerHTML = ["mix","rhythm","foam","finish"].map((key,i) =>
        "<dt>" + w.parts[i] + "</dt><dd>" + result[key] + " / " + [15,35,35,15][i] + "</dd>").join("");
    } else {
      root.querySelectorAll(".instructions p").forEach((p,i) => { p.textContent = w.instructions[i]; });
      selectPage(page);
    }
  }
  function show(kind) {
    modal.dataset.kind = kind;
    page = "play";
    dialogContents();
    modal.showModal();
    reader.scrollTop = 0;
    pause();
  }
  modal.onclose = pause;
  $(".start").onclick = $(".retry").onclick = start;
  $(".exit").onclick = exit;
  $(".language").onclick = () => setLanguage(language === "ja" ? "en" : "ja");
  $(".help").onclick = () => show("help");
  $(".score").onclick = $(".details").onclick = () => show("detail");
  $(".sound").onclick = () => { sound = !sound; audio.enable(sound); soundLabel(); };
  document.addEventListener("visibilitychange", pause);
  prepare("home");
  setLanguage(language);
  pause();
  return { start, exit, setLanguage,
    destroy() {
      disposed = true;
      document.removeEventListener("visibilitychange", pause);
      release();
      audio.destroy();
      cancelAnimationFrame(frameId);
      modal.close();
      host.remove();
    }
  };
}
