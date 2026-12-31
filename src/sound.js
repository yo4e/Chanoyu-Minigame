// All sounds are synthesized locally. Only a user gesture should call enable(true).
export function createSound() {
  let ctx, noise, level, water, bamboo, disposed = false, moving = false;
  let lastTap = -1;

  function stop() {
    if (!ctx) return;
    const old = ctx;
    ctx = null;
    moving = false;
    lastTap = -1;
    try { noise?.stop(); } catch {}
    try { old.close()?.catch(() => {}); } catch {}
    noise = level = water = bamboo = null;
  }

  function band(q, gain) {
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = q;
    const mix = ctx.createGain();
    mix.gain.value = gain;
    noise.connect(filter).connect(mix).connect(level);
    return filter.frequency;
  }

  function enable(on) {
    if (!on) return stop();
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (disposed || !Audio) return;
    try {
      if (!ctx) {
        ctx = new Audio();
        level = ctx.createGain();
        level.gain.value = 0;
        level.connect(ctx.destination);
        const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 3.71), ctx.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        water = band(1.65, .15);
        bamboo = band(.85, .042);
        noise.start();
      }
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch { stop(); }
  }

  function motion(speed) {
    const v = Math.max(0, Math.min(1, speed || 0));
    if (!ctx || (!moving && !v)) return;
    moving = v > 0;
    const t = ctx.currentTime;
    water.setTargetAtTime(220 + 350 * v, t, .035);
    bamboo.setTargetAtTime(850 + 1420 * v, t, .025);
    const gain = level.gain;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(v, t, v ? .018 : .035);
    // Let the swish die away if animation frames pause mid-stroke.
    if (v) gain.setTargetAtTime(0, t + .085, .04);
  }

  function transient(from, to, volume, duration) {
    const t = ctx.currentTime;
    const source = ctx.createOscillator(), amp = ctx.createGain();
    source.frequency.setValueAtTime(from, t);
    source.frequency.exponentialRampToValueAtTime(to, t + duration * .55);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(volume, t + .002);
    amp.gain.exponentialRampToValueAtTime(.00001, t + duration);
    source.connect(amp).connect(ctx.destination);
    source.start(t);
    source.stop(t + duration);
  }

  function cup() {
    if (!ctx || ctx.currentTime - lastTap < .12) return;
    lastTap = ctx.currentTime;
    const f = 645 + Math.random() * 42;
    transient(f, f, .023, .17);
    transient(f * 2.36, f * 2.36, .009, .085);
  }

  function drop() {
    if (!ctx) return;
    const f = 385 + Math.random() * 115;
    transient(f, f * 2.4, .028, .095);
  }

  return { enable, motion, cup, drop, destroy() { disposed = true; stop(); } };
}
