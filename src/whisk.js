// Tea radius = 1000. Coordinates here follow the axis of the chasen, with
// the cut end at negative y. Only the split bamboo below the binding bends.
const TAU = Math.PI * 2;
const tilt = .623;
const neck = -884;
const top = -1810;
const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));
function grain(i) {
  const n = Math.sin(543.47 * i + 127.67) * 32768;
  return n - Math.floor(n);
}

function stops(gradient, colors) {
  for (const [at, color] of colors) gradient.addColorStop(at, color);
  return gradient;
}

function oval(ctx, x, y, w, h, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}

// Cut bamboo end, fibres, raised node and binding. Bake these once at
// higher than screen resolution so moving the handle only costs one blit.
function handle() {
  const canvas = document.createElement("canvas");
  canvas.width = 380;
  canvas.height = 1040;
  const ctx = canvas.getContext("2d");
  ctx.scale(.8, .8);
  ctx.translate(237.5, 2000);
  const across = colors => stops(ctx.createLinearGradient(-188, 0, 188, 0), colors);
  const tube = across([
    [0, "#966032"], [.05, "#e9b76d"], [.13, "#f1c480"], [.27, "#dfae64"],
    [.42, "#cf934a"], [.64, "#ab6e32"], [.78, "#905420"], [.93, "#73431c"], [1, "#683e1d"]
  ]);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-185, top);
  ctx.bezierCurveTo(-186, -1550, -179, -1310, -181, -1175);
  ctx.quadraticCurveTo(-192, -1144, -180, -1123);
  ctx.lineTo(-175, neck);
  ctx.bezierCurveTo(-175, neck+120, 175, neck+120, 175, neck);
  ctx.lineTo(180, -1124);
  ctx.quadraticCurveTo(191, -1140, 181, -1176);
  ctx.bezierCurveTo(179, -1410, 185, -1600, 185, top);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = tube;
  ctx.fillRect(-200, top, 400, 1050);
  ctx.fillStyle = stops(ctx.createLinearGradient(0, top, 0, neck + 95), [
    [0,"#ffedbd36"], [.46,"#fff6b900"], [.82,"#5a280013"], [1,"#33170778"]
  ]);
  ctx.fillRect(-200, top, 400, 1050);
  // Irregular bundles of vascular fibres. The spacing compresses near the sides.
  for (let i = 0; i < 690; i++) {
    const x = 184 * Math.sin((grain(i) - .5) * Math.PI);
    const y = top - 220 + 1140 * grain(i + 1000);
    const length = 32 + 470 * grain(i + 1300);
    ctx.lineWidth = .4 + 2.3 * grain(i + 872);
    ctx.strokeStyle = i % 3 ? "#6531061c" : "#fff7cf2d";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 1, y + length / 2, x * .979 + grain(i+300) * 2, y + length);
    ctx.stroke();
  }
  for (let i = 0; i < 750; i++) {
    oval(ctx, (grain(i) - .5) * 365, top + grain(i+987) * 960,
      .3 + grain(i+1000), 1 + grain(i+678) * 4, i%4 ? "#67351228" : "#fff4c242");
  }
  // A bamboo node curves around the cylinder. Keep its far side hidden.
  for (const [y, width, color] of [
    [-1155, 32, "#6f3d121e"], [-1144, 14, "#592d1255"], [-1153, 8, "#fff0b353"],
    [-1140, 3, "#54260d78"], [-1136, 6, "#f7c68176"], [-1129, 5, "#30170530"]
  ]) {
    ctx.beginPath();
    ctx.moveTo(-197,y);
    ctx.bezierCurveTo(-177,y+117,180,y+126,197,y-3);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  // Shaved collar and the beginnings of each lengthwise split.
  ctx.fillStyle = across([[0,"#fcde9fae"],[.28,"#efc47e90"],[.68,"#bb80356f"],[1,"#5c361481"]]);
  ctx.beginPath();
  ctx.moveTo(-184,-1065);
  ctx.bezierCurveTo(-149,-952,160,-962,184,-1065);
  ctx.lineTo(190,-738);
  ctx.lineTo(-190,-738);
  ctx.fill();
  for (let i = 0; i < 76; i++) {
    const a = i / 75 * Math.PI;
    const x = -178 * Math.cos(a);
    const y = neck + Math.sin(a) * 92;
    const start = y - 110 - grain(i) * 62;
    ctx.beginPath();
    ctx.moveTo(x * 1.018, start);
    ctx.lineTo(x+1.7,y+21);
    ctx.lineTo(x-1.7,y+21);
    ctx.fillStyle = "#391f0c84";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x * 1.018 - 2, start + 29);
    ctx.lineTo(x-3,y+15);
    ctx.strokeStyle = "#f8dc9866";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
  // The mouth is an oblique cut, with a broad near rim and dark cavity.
  oval(ctx, 0, top, 185, 97, "#74421b");
  oval(ctx, 0, top-2, 184, 96, across([
    [0,"#e4b362"], [.27,"#fae0a3"], [.65,"#e0af63"], [1,"#aa6c33"]
  ]));
  for (let i = 0; i < 600; i++) {
    const a = grain(i) * TAU;
    const r = 148 + 34 * grain(i+128);
    oval(ctx, Math.cos(a) * r, top - 2 + Math.sin(a) * r * .514, 1.5, 1,
      i%3 ? "#85491739" : "#ffebae80");
  }
  oval(ctx, 1, top - 5, 155, 78, "#b5844a");
  oval(ctx, 1, top - 4, 152, 77, stops(ctx.createRadialGradient(-64, top+84, 16, 4, top, 182),
    [[0,"#21130c"],[.59,"#41220c"],[.9,"#805020"],[1,"#ae7335"]]));
  // Catch a thin edge of daylight along the back lip.
  ctx.beginPath();
  ctx.ellipse(0, top-2, 181, 94, 0, 3.65, 5.25);
  ctx.strokeStyle = "#fff0cf98";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // Three turns of waxed thread, with individual loops between the tines.
  for (const [offset, thickness, color] of [
    [5, 43, "#2f1608a3"], [1, 35, "#1e160e"], [-7, 10, "#41362b"],
    [4, 10, "#302219"], [13, 7, "#3d3025"], [-10, 2, "#94755a"]
  ]) {
    ctx.beginPath();
    ctx.ellipse(0, neck + offset, 178, 92, 0, 0, Math.PI);
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.lineCap = "round";
    ctx.stroke();
  }
  for (let i = 0; i < 41; i++) {
    const a = Math.PI * (i+.5) / 41;
    const x = Math.cos(a) * 179;
    const y = neck + 92 * Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(x-2, y-14);
    ctx.quadraticCurveTo(x-6, y, x+4, y+17);
    ctx.strokeStyle = "#21170f";
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = i < 20 ? "#544337" : "#927962";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  return canvas;
}

// Project the front and back of two concentric rows of split bamboo. The
// outside tines flare then turn in. The shorter tuft stays in their shadow.
function row(count, inner) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i + grain(i) * .21) * TAU / count;
    const c = Math.cos(a), s = Math.sin(a);
    const light = clamp(.28 + s * .38 - c * .46 + .16 * grain(i + 37));
    return {
      c, s, inner, skew: 10 * (grain(i + 7) - .5), depth: inner ? 0 : s,
      taper: .87 + .24 * grain(i + 115), extra: 11 * (grain(i + 17) - .5),
      shade: inner ? 0 : 1 + Math.round(15 * light)
    };
  });
}

const tines = [...row(76, false), ...row(34, true)].sort((a, b) => a.depth - b.depth);
let stock;
const bamboo = new WeakMap();
function palette(ctx) {
  if (bamboo.has(ctx)) return bamboo.get(ctx);
  const colors = Array.from({ length: 17 }, (_, i) => {
    const k = i / 16;
    const rgb = (r, g, b) => "rgb(" + r + " " + g + " " + b + ")";
    return stops(ctx.createLinearGradient(0, neck - 30, 0, 240), [
      [0, rgb(57 + k*93, 28 + k*76, 7 + k*35)],
      [.15, rgb(81 + k*153, 49 + k*131, 14 + k*90)],
      [.46, rgb(78 + k*157, 45 + k*135, 16 + k*85)],
      [.72, rgb(76 + k*136, 50 + k*104, 10 + k*53)],
      [.91, rgb(59 + k*83, 50 + k*74, 7 + k*21)],
      [1, rgb(65 + k*46, 67 + k*52, 9 + k*9)]
    ]);
  });
  bamboo.set(ctx, colors);
  return colors;
}

// Triangular cross-section: a narrow glint on the light-facing bevel and
// a dark edge on the other side. Bend the shaft more as it nears the liquid.
function tine(ctx, p, colors, xBend, yBend, lift) {
  const { c, s, inner, extra, skew, taper, shade } = p;
  const edge = Math.abs(s);
  const startX = (inner ? 148 : 175) * c;
  const startY = neck + s * 91 - 7;
  const open = (inner ? 116 : 359 - 18 * lift) + skew;
  const curl = (inner ? 76 : 309 - lift * 83) + skew;
  const midX = open * c + .6 * xBend + extra;
  const midY = -258 + open * s * .53 + .46 * yBend + extra;
  const x = curl * c + xBend + extra;
  const y = curl * (s * .72 - c * .22) + yBend + extra - lift * (inner ? 94 : 17);
  const root = (inner ? 16 : 15.4) * (.32 + .68 * edge) * taper;
  const wide = (inner ? 12 : 9.4) * (.58 + .42 * edge) * taper;
  const tip = (5.7 - lift * 2.4) * taper;
  const reach = (inner ? 5 : 76 + 30 * lift) * c;
  const line = (a, b, color) => {
    const first = startX + root * a;
    const last = startX + root * b;
    ctx.beginPath();
    ctx.moveTo(first, startY);
    ctx.bezierCurveTo(first + 63 * c, startY + 216,
      midX - 65 * c + wide * a, midY - 229, midX + wide * a, midY);
    ctx.bezierCurveTo(midX + 29 * c + wide * a, midY + 103,
      x + reach + tip * a, y - 63, x + tip * a, y);
    ctx.lineTo(x + tip * b, y);
    ctx.bezierCurveTo(x + reach + tip * b, y - 63,
      midX + 29 * c + wide * b, midY + 103, midX + wide * b, midY);
    ctx.bezierCurveTo(midX - 65 * c + wide * b, midY - 229,
      last + 63 * c, startY + 216, last, startY);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  line(-1, 1, colors[shade]);
  if (inner) return;
  if (s > -.42) {
    line(.58, 1, "#361d07a1");
    line(-.95, -.68, c < 0 ? "#fff1bdab" : "#fadd834d");
  }
  if (s > -.1) {
    // Each tip touches a small meniscus, level in the world even
    // though the whisk is tilted. As the tip rises the glint disappears.
    if (lift < .65) {
      ctx.beginPath();
      ctx.ellipse(x, y, 13 * (1 - lift), 4, -tilt, 0, TAU);
      ctx.fillStyle = "#27280b7e";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x, y, 12 * (1 - lift), 4, -tilt, .6, 2.7);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = c < 0 ? "#e0db9d9e" : "#a4ac556e";
      ctx.stroke();
    }
    oval(ctx, x, y - 1, tip, tip + 2, c < 0 ? "#8c852d" : "#6a641f");
  }
}

function drops(ctx, lift, time) {
  if (lift < .12) return;
  ctx.rotate(-tilt);
  for (let i = 0; i < 3; i++) {
    const t = (time / 795 + i * .36) % 1;
    const x = (i - 1) * 74;
    const y = 90 + 385 * t * t;
    const radius = 12 * Math.sin(t * Math.PI) * lift;
    oval(ctx, x, y, radius, 1.6 * radius, "#808629");
    oval(ctx, x - .32*radius, y, radius * .26, radius * .6, "#eff49da0");
  }
}

export function drawWhisk(ctx, { lift = 0, dx = 0, dy = 0, time = 0 } = {}) {
  stock ??= handle();
  lift = clamp(lift);
  const force = (1 - .85 * lift);
  dx = clamp(dx, -1, 1) * force;
  dy = clamp(dy, -1, 1) * force;
  ctx.save();
  // Contact shadow on the tea. Its vertical diameter is foreshortened.
  ctx.save();
  ctx.translate(97 - 55 * dx, 32 - 38 * dy);
  ctx.scale(1, .605);
  ctx.globalAlpha *= 1 - lift;
  const shade = stops(ctx.createRadialGradient(0, 0, 65, 0, 0, 490),
    [[0, "#120b03a3"], [.56, "#1b0e0468"], [1, "#120d0200"]]);
  oval(ctx, 0, 0, 495, 495, shade);
  ctx.restore();
  ctx.rotate(tilt + .026 * dx + .018 * dy);
  ctx.scale(.88, .795);
  const colors = palette(ctx);
  const xBend = -76 * (dx * Math.cos(tilt) + dy * Math.sin(tilt));
  const yBend = -63 * (dy * Math.cos(tilt) - dx * Math.sin(tilt));
  for (const p of tines) tine(ctx, p, colors, xBend, yBend, lift);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "medium";
  ctx.drawImage(stock, -237.5, -2000, 475, 1300);
  drops(ctx, lift, time);
  ctx.restore();
}
