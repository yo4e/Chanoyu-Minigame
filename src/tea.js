// Photo-space coordinates. The front lip occludes the bottom of the
// liquid, so the visible surface is a little flatter in front than in back.
export const bowl = { x: 831, y: 478, rx: 350, ry: 204 };
const tau = Math.PI * 2;
const clamp = a => Math.max(0, Math.min(1, a));
const rim = "M-348 27 C-350 -89 -191 -205 13 -206 C205 -206 351 -119 351 20 C316 118 145 201 -4 202 C-160 202 -303 132 -348 27Z";

function seeded() {
  let n = 319021;
  return () => ((n = Math.imul(n, 1664525) + 1013904223 >>> 0) / 4294967296);
}

// Bake all the fine bubbles into one texture. Only a few dozen of the much
// larger individual bubbles need to move independently during whisking.
let texture;
function microfoam() {
  if (texture) return texture;
  const rand = seeded();
  const tile = document.createElement("canvas");
  const side = tile.width = tile.height = 900;
  const ctx = tile.getContext("2d");
  const pixels = ctx.createImageData(side, side);
  const data = pixels.data;
  for (let y = 0, i = 0; y < side; y++) {
    for (let x = 0; x < side; x++, i += 4) {
      const d = (rand() + rand() - 1) * 42 + 3 * Math.sin(x * .034 + Math.cos(y * .028));
      data[i] = 155 + d;
      data[i + 1] = 181 + d;
      data[i + 2] = 49 + .76 * d;
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < 20500; i++) {
    const x = rand() * side, y = rand() * side;
    const r = .6 + 2.55 * rand() ** 4;
    ctx.beginPath();
    ctx.arc(x, y + .54, r + .5, 0, tau);
    ctx.fillStyle = "#f2ff9899";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = i % 4 ? "#32451a72" : "#233908ab";
    ctx.fill();
    if (r > 1.55) {
      ctx.fillStyle = "#ffffc4bd";
      ctx.fillRect(x - r * .66, y - r * .55, r * .5, .95);
    }
  }
  return texture = tile;
}

function bubble(ctx, x, y, r, alpha) {
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fillStyle = "#344409be";
  ctx.fill();
  ctx.lineWidth = Math.max(.6, r * .14);
  ctx.strokeStyle = "#d7df85";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * .36, y - r * .41, r * .23, 0, tau);
  ctx.fillStyle = "#fffce5de";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * .74, .22, 1.8);
  ctx.strokeStyle = "#a5bc469c";
  ctx.stroke();
}

export function createTea() {
  const lip = new Path2D(rim);
  const rand = seeded();
  const beads = Array.from({ length: 128 }, (_, i) => ({
    r: Math.sqrt(rand()) * .985, a: i * 2.4, size: 1 + rand() ** 3 * 8, seed: rand()
  }));
  const trail = [];
  let spin = 0, current = 0, cloud = 0, agitation = 0, spawn = 0;
  function draw(ctx, { x, y, dx, dy, speed, time, dt, state, drag, lift }) {
    ctx.save();
    ctx.translate(bowl.x, bowl.y);
    ctx.clip(lip);
    const seconds = time / 1000;
    const f = Math.min(1, dt * .008);
    agitation += (speed - agitation) * f;
    if (drag) {
      current += (x * dy - y * dx) * dt * .004;
      cloud = clamp(cloud + speed * dt / 1800);
    }
    current = Math.max(-1, Math.min(1, current * Math.exp(-dt * .0015)));
    spin += dt * (.0016 * current + .00022 * agitation);
    const foam = state.foam, coarse = state.coarse;
    const grain = clamp(foam * 1.07);
    // The suspension lightens while the matcha powder disperses.
    ctx.fillStyle = "#647b09";
    ctx.globalAlpha = .38 * cloud;
    ctx.fillRect(-356, -214, 712, 428);
    ctx.save();
    ctx.scale(1, .622);
    if (grain > .001) {
      ctx.globalAlpha = grain ** .77;
      ctx.save();
      ctx.rotate(spin);
      ctx.translate(15 * dx, 13 * dy);
      ctx.drawImage(microfoam(), -420, -420, 840, 840);
      ctx.restore();
      // Swirls of exposed tea blend away under a gentle, broad finishing pass.
      ctx.save();
      ctx.rotate(spin);
      ctx.globalAlpha = grain * (1 - state.evenness) * (.32 + coarse * .62);
      for (const [sx,sy,size] of [[206,60,150],[-160,-142,140],[-125,201,100],[155,-221,95]]) {
        const swirl = ctx.createRadialGradient(sx,sy,0,sx,sy,size);
        swirl.addColorStop(0,"#294905a8");
        swirl.addColorStop(1,"#425c0800");
        ctx.fillStyle = swirl;
        ctx.fillRect(sx-size,sy-size,size*2,size*2);
      }
      ctx.restore();
      const shade = ctx.createRadialGradient(-45, 105, 30, 0, 0, 367);
      shade.addColorStop(0, "#ecf99439");
      shade.addColorStop(.6, "#5565130c");
      shade.addColorStop(.89, "#15260233");
      shade.addColorStop(.985, "#0c1a03a4");
      shade.addColorStop(1, "#0a1805cd");
      ctx.fillStyle = shade;
      ctx.fillRect(-358, -352, 716, 704);
      const light = ctx.createLinearGradient(-100, -300, 50, 190);
      light.addColorStop(0, "#07100498");
      light.addColorStop(.68, "#0a120602");
      light.addColorStop(1, "#ffe9a11c");
      ctx.fillStyle = light;
      ctx.fillRect(-358, -352, 716, 704);
    }
    // Broad shining arcs slip around the whisk, then settle when it stops.
    const motion = agitation * (1 - .8 * foam);
    if (motion > .01) {
      ctx.save();
      ctx.translate(x * 95, y * 105);
      for (let i = 0; i < 23; i++) {
        const a = (spin * 4 + i * 2.4 + seconds * .45);
        const r = 67 + i * 9 + 9 * Math.sin(a * 2.8);
        ctx.beginPath();
        ctx.arc(0, 0, r, a, a + .44 + .48 * Math.sin(a * .7) ** 2);
        ctx.lineCap = "round";
        ctx.lineWidth = i % 4 ? 3 + (i % 3) * 2 : 14;
        ctx.globalAlpha = motion * (.035 + .1 * Math.sin(i * i + seconds) ** 2);
        ctx.strokeStyle = i % 3 ? "#fbffb8" : "#001600";
        ctx.stroke();
      }
      ctx.restore();
    }
    if (drag && speed > .05 && time > spawn) {
      spawn = time + 15;
      for (let i = 0; i < 5; i++) {
        const a = rand() * tau;
        trail.push({ x:x * 350 + Math.cos(a) * 94, y:y * 325 + Math.sin(a) * 90,
          vx:rand() * 2 - 1 - dx, vy:rand() * 2 - 1 - dy, t:time, r:.8 + rand() * 3 });
      }
    }
    while (trail.length && time - trail[0].t > 860) trail.shift();
    for (const p of trail) {
      const age = (time - p.t) / 860;
      ctx.globalAlpha = (1 - age) * .65;
      ctx.beginPath();
      ctx.arc(p.x + age * p.vx * 55, p.y + age * p.vy * 55, p.r, 0, tau);
      ctx.fillStyle = "#def18f";
      ctx.fill();
    }
    for (const p of beads) {
      const alpha = clamp((foam * .38 + coarse - p.seed) * 8) * .89;
      if (alpha <= 0) continue;
      const a = p.a + spin + .025 * Math.sin(p.a + seconds * 1.6);
      const r = p.r * 340 + 5 * Math.cos(a * 3 + seconds);
      bubble(ctx, r * Math.cos(a), r * Math.sin(a), p.size * (.465 + 1.5 * coarse), alpha);
    }
    if (lift > .39 && lift < .99) {
      const u = (lift - .39) / .6;
      ctx.globalAlpha = (1 - u) * .6;
      ctx.beginPath();
      ctx.arc(x * 350, y * 325, 5 + 165 * Math.sqrt(u), 0, tau);
      ctx.strokeStyle = "#f1f8ba";
      ctx.lineWidth = 2.7;
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }
  return draw;
}
