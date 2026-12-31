// Input coordinates use the tea surface's radii as units. Positive y is down.
// The host supplies one monotonic millisecond clock for input and animation.
const phases = [
  ["mix", 0, 5000],
  ["whisk", 5000, 23000],
  ["smooth", 23000, 28000],
  ["finish", 28000, 36000]
];
const deadline = phases.at(-1)[2];
const clamp = x => Math.max(0, Math.min(x, 1));
const band = (x, a, b, c, d) => clamp(Math.min((x - a) / (b - a), (d - x) / (d - c)));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createGame() {
  const state = {
    phase: "mix", progress: 0, elapsed: 0,
    foam: 0, coarse: 0, evenness: 0, rhythm: 0, cue: null, result: null
  };
  let start, dragging = false, last;
  let mixed = 0, steady = 0, rough = 0, smoothed = 0;
  const quadrants = [0, 0, 0, 0];
  let base, peak, previous, recent = 0, beatAt = 0;
  let angle = 0, loopTime = 0, lift;

  function resetGesture() {
    last = base = peak = previous = lift = null;
    angle = loopTime = 0;
  }

  function updateFoam() {
    // Leave a little time to adjust the grip at each phase change. Rough
    // whisking still makes visible bubbles, but smoothing can only help so much.
    state.foam = clamp((steady + .55 * rough) / 15500);
    // Count gentle passes across the bowl. Wiggling in one spot cannot
    // smooth all four quadrants, even with the same total travel.
    const spread = quadrants.reduce((sum, t) => sum + clamp(t / 550), 0) / 4;
    state.evenness = clamp(smoothed / 4050) * (.32 + .68 * spread);
    state.coarse = clamp(rough / 12500) * (1 - .42 * state.evenness);
  }

  function done(finish) {
    const mix = Math.round(15 * clamp(mixed / 4100));
    const rhythm = Math.round(35 * clamp(steady / 15800));
    const texture = (1 - .72 * state.coarse) * (.7 + .3 * state.evenness);
    const foam = Math.round(35 * state.foam * texture);
    state.result = { total: mix + rhythm + foam + finish, mix, rhythm, foam, finish };
    state.phase = "done";
    state.progress = 1;
    state.cue = null;
    dragging = false;
    return state;
  }

  function tick(ms) {
    if (start === undefined || state.result) return state;
    const t = Math.min(deadline, Math.max(state.elapsed, ms - start));
    state.elapsed = t;
    if (t >= deadline) return done(0);
    const [phase, from, to] = phases.find(([, , end]) => t < end);
    if (phase !== state.phase) {
      resetGesture();
      state.phase = phase;
      state.cue = null;
    }
    state.progress = (t - from) / (to - from);
    state.rhythm = recent * clamp((beatAt + 800 - t) / 400);
    return state;
  }

  // Judge a half-stroke at its extremum, not at the next pointer event.
  // A small dead band ignores hand tremor without counting extra reversals.
  function whisk(p) {
    const direction = Math.sign(peak.y - base.y);
    if (!direction || direction * (p.y - peak.y) > .001) {
      peak = p;
      return;
    }
    if (Math.abs(p.y - peak.y) < .055) return;
    const span = Math.abs(peak.y - base.y);
    const dt = peak.t - base.t;
    // Arc length distinguishes a circle from a straight front-to-back stroke.
    const vertical = span / (peak.travel - base.travel);
    const tempo = band(dt, 65, 135, 320, 610);
    const size = band(span, .075, .29, .76, 1.32);
    const alignment = clamp((vertical - .5) / .37);
    const consistency = previous ? Math.min(
      dt / previous.dt, previous.dt / dt, span / previous.span, previous.span / span
    ) : 1;
    const quality = tempo * size * alignment * (.45 + .55 * clamp((consistency - .25) / .48));
    steady += dt * quality;
    if (span > .76 || dt < 120) rough += Math.min(400, dt) * (1 - quality) * clamp((span - .08) / .21);
    recent = .48 * recent + .52 * quality;
    beatAt = peak.t;
    state.cue = span > .85 ? "smaller" : vertical < .72 ? "vertical"
      : dt < 115 ? "slower" : dt > 380 ? "faster" : null;
    previous = { span, dt };
    base = peak;
    peak = p;
  }

  function trace(p, dt, speed) {
    if (last.r > .09 && p.r > .09 && speed < 2.6) {
      // Signed angles let either handedness draw a loop. Wiggling on a
      // short arc cancels itself out.
      const turn = Math.atan2(last.x * p.y - last.y * p.x, last.x * p.x + last.y * p.y);
      angle += turn;
      if (Math.abs(turn) > .001) loopTime += dt;
    }
    if (p.r < .42 && (!lift || lift.y <= p.y || p.t - lift.t > 750)) lift = p;
    state.cue = p.r > .68 ? "center" : null;
  }

  function move(x, y, ms) {
    tick(ms);
    if (!dragging) return state;
    const radius = Math.hypot(x, y);
    const scale = Math.max(1, radius);
    const p = { x: x / scale, y: y / scale, r: clamp(radius), t: state.elapsed, travel: 0 };
    const dt = last ? p.t - last.t : 0;
    if (!last || dt > (state.phase === "finish" ? 750 : 500)) {
      base = peak = p;
      previous = null;
      lift = p.r < .42 ? p : null;
    } else if (dt > 0) {
      const step = distance(p, last);
      p.travel = last.travel + step;
      const speed = step * 1000 / dt;
      if (state.phase === "whisk") {
        whisk(p);
        if (Math.abs(p.x - base.x) > .3 && Math.abs(p.y - base.y) < .16) state.cue = "vertical";
      } else if (state.phase === "finish") {
        trace(p, dt, speed);
      } else {
        const gentle = band(speed, .055, .35, 1.95, 4.5) * clamp((1 - p.r) / .17);
        if (state.phase === "mix") mixed += dt * gentle;
        else {
          smoothed += dt * gentle;
          const area = (p.x > 0 ? 1 : 0) + (p.y > 0 ? 2 : 0);
          quadrants[area] += dt * gentle * clamp((p.r - .04) / .1);
        }
        state.cue = speed > 2.7 ? "slower" : null;
      }
      updateFoam();
    }
    if (!last || dt > 0) last = p;
    return state;
  }

  function down(x, y, ms) {
    if (state.result) return state;
    if (start === undefined) start = ms;
    resetGesture();
    dragging = true;
    return move(x, y, ms);
  }

  function up(x, y, ms) {
    move(x, y, ms);
    if (!dragging) return state;
    dragging = false;
    if (state.phase === "finish") {
      const loop = Math.abs(angle) >= Math.PI && loopTime >= 750 && last.r <= .4;
      const dy = lift && lift.y - last.y;
      const swipe = lift && last.t - lift.t <= 750 && dy >= .18
        && Math.abs(last.x - lift.x) <= .07 + dy * .7;
      if (loop || swipe) {
        const radius = loop ? last.r : lift.r;
        return done(Math.round(10 + 5 * clamp((.42 - radius) / .22)));
      }
      state.cue = "center";
    }
    return state;
  }

  return { state, down, move, up, tick };
}
