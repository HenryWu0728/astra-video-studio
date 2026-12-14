export type Paint = string | CanvasGradient;
export type Pt = [number, number];
export const { sin, cos, PI, abs, pow, sqrt } = Math;
export const tau = PI * 2;
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const clamp = (p: number) => Math.max(0, Math.min(1, p));
export const ease = (p: number, a = 0, b = 1) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mod = (v: number, n = 1) => ((v % n) + n) % n;
export function rnd(seed: number) {
  let a = Math.imul((seed + 1) | 0, 0x9e3779b1);
  a = Math.imul(a ^ (a >>> 16), 0x7feb352d);
  a = Math.imul(a ^ (a >>> 15), 0x846ca68b);
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
}
export const silk = "#fff0ce",
  gold = "#fac774",
  jade = "#0e4850",
  ink = "#102738",
  red = "#bc3927";
export const cloud =
  "M-209 16Q-200 8 -145 7L-56 5C-89 -20 -48 -38 -25 -26C-17 -82 61 -65 56 -27C98 -52 131 -10 95 1C67 7 57 -26 82 -23C68 -19 76 -4 89 -11C104 -23 74 -37 51 -16C38 -34 6 -32 6 -8Q8 6 24 2C39 -8 14 -23 15 -5Q9 -21 28 -19C51 -12 38 15 9 8L-27 8L-31 15L173 15L218 19L110 25L146 33L0 31L-81 30L-16 23L-37 17Z";
export type Shot = (g: Ink, t: number, u: number) => void;
let paper: HTMLCanvasElement | undefined;
// A stationary, repeatable silk weave, with broad pigment mottling beneath the fibres.
function weave() {
  if (paper) return paper;
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d")!;
  const im = ctx.createImageData(1024, 1024);
  function noise(x: number, y: number, n: number) {
    x *= n / 1024;
    y *= n / 1024;
    const i = x | 0,
      j = y | 0,
      dx = ease(x - i),
      dy = ease(y - j);
    const m = (a: number, b: number) =>
      rnd(1986 + (a % n) + n * (b % n) + n * n);
    return (
      mix(
        mix(m(i, j), m(i + 1, j), dx),
        mix(m(i, j + 1), m(i + 1, j + 1), dx),
        dy,
      ) - 0.5
    );
  }
  for (let y = 0; y < 1024; y++)
    for (let x = 0; x < 1024; x++) {
      const i = 1024 * y + x,
        k = i * 4;
      const s =
        (rnd(i) - 0.5) * 96 +
        noise(x, y, 8) * 37 +
        noise(x, y, 32) * 25 +
        noise(x, y, 256) * 46 +
        noise(y, x, 512) * 32;
      const v = 128 + s + 7 * (rnd(y + 77) + rnd(x) - 1);
      im.data[k] = v + 2;
      im.data[k + 1] = v;
      im.data[k + 2] = v - 2;
      im.data[k + 3] = 255;
    }
  ctx.putImageData(im, 0, 0);
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = rnd(i) > 0.5 ? "#592b2530" : "#fffae349";
    ctx.fillRect(
      rnd(2 * i + 7) * 1024,
      rnd(i + 45) * 1024,
      1 + pow(rnd(3 * i), 8) * 16,
      0.3 + rnd(i),
    );
  }
  paper = c;
  return c;
}
export class Ink {
  readonly c: CanvasRenderingContext2D;
  constructor(ctx: CanvasRenderingContext2D) {
    this.c = ctx;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  }
  push(x = 0, y = 0, s = 1, a = 0, h = s) {
    this.c.save();
    this.c.translate(x, y);
    if (a) this.c.rotate(a);
    this.c.scale(s, h);
  }
  pop() {
    this.c.restore();
  }
  alpha(v: number) {
    this.c.globalAlpha *= clamp(v);
  }
  wash(v: number) {
    this.c.save();
    this.alpha(v);
  }
  rect(x: number, y: number, w: number, h: number, color: Paint) {
    this.c.fillStyle = color;
    this.c.fillRect(x, y, w, h);
  }
  fill(color: Paint) {
    this.rect(-5, -5, 1930, 1090, color);
  }
  paint(p: Path2D | string, f?: Paint, b?: Paint, w = 2) {
    const c = this.c,
      shape = typeof p === "string" ? new Path2D(p) : p;
    if (f) {
      c.fillStyle = f;
      c.fill(shape);
    }
    if (b) {
      c.strokeStyle = b;
      c.lineWidth = w;
      c.stroke(shape);
    }
    return shape;
  }
  line(p: string | Path2D, b: Paint, w = 2) {
    return this.paint(p, undefined, b, w);
  }
  oval(
    x: number,
    y: number,
    w: number,
    h: number,
    f?: Paint,
    b?: Paint,
    weight = 2,
    a = 0,
  ) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, a, 0, tau);
    return this.paint(p, f, b, weight);
  }
  dot(x: number, y: number, r: number, f: Paint) {
    this.oval(x, y, r, r, f);
  }
  path(points: Pt[], f?: Paint, b?: Paint, w = 2, close = false) {
    const p = new Path2D();
    for (const [x, y] of points) p.lineTo(x, y);
    if (close) p.closePath();
    return this.paint(p, f, b, w);
  }
  clip(shape: Path2D | string) {
    this.c.clip(typeof shape === "string" ? new Path2D(shape) : shape);
  }
  grad(g: CanvasGradient, colors: string[]) {
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  lin(x: number, y: number, X: number, Y: number, ...colors: string[]) {
    return this.grad(this.c.createLinearGradient(x, y, X, Y), colors);
  }
  v(y: number, Y: number, ...colors: string[]) {
    return this.lin(0, y, 0, Y, ...colors);
  }
  rad(x: number, y: number, r: number, ...colors: string[]) {
    return this.grad(this.c.createRadialGradient(x, y, 0, x, y, r), colors);
  }
  glow(x: number, y: number, r: number, color: string, h = r) {
    this.push(x, y, 1, 0, h / r);
    this.rect(
      -r,
      -r,
      r * 2,
      r * 2,
      this.rad(0, 0, r, color, color.slice(0, 7) + "00"),
    );
    this.pop();
  }
  star(x: number, y: number, r: number, f: Paint = silk) {
    this.push(x, y, r / 20);
    this.paint("M0 -27Q2 -2 19 0Q2 2 0 27Q-2 2 -19 0Q-2 -2 0 -27", f);
    this.pop();
  }
  finish() {
    const c = this.c;
    c.save();
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = 0.33;
    c.fillStyle = c.createPattern(weave(), "repeat")!;
    c.fillRect(0, 0, 1920, 1080);
    c.restore();
    this.fill(this.rad(960, 488, 1200, "#12152800", "#12152800", "#0c112738"));
  }
}
export function motes(
  g: Ink,
  t: number,
  n = 85,
  color = gold,
  wind = 45,
  up = 54,
) {
  for (let i = 0; i < n; i++) {
    const d = rnd(i + 747),
      x =
        mod(2392 * rnd(i + 70) + wind * t * (d + 0.2) + sin(t + i) * 23, 2020) -
        50,
      y = mod(1190 * rnd(i + 987) - up * t * (d + 0.31), 1190) - 55;
    g.wash(0.15 + 0.67 * (0.5 + 0.5 * sin(2.4 * t + 524 * d)));
    if (i % 13 === 0) {
      g.glow(x, y, 19, color + "6c");
      g.star(x, y, 4 + d * 5, color);
    } else
      g.oval(x, y, 1 + d * 4, 0.5 + d * 2, color, undefined, 1, i + 1.2 * t);
    g.pop();
  }
}
export function disc(g: Ink, x: number, y: number, r: number, night = false) {
  g.glow(x, y, r * 2.6, night ? "#ffe0a771" : "#ffd68491");
  g.dot(
    x,
    y,
    r,
    night
      ? g.lin(x - r, y - r, x + r * 0.2, y + r, "#fffde2", "#ffe4a6", "#f7b05d")
      : g.v(y - r, y + r, "#e55a36", "#ffb654"),
  );
  g.oval(
    x,
    y,
    r * 1.04,
    r * 1.04,
    undefined,
    night ? "#ffe9ad80" : "#ba773c61",
    1.3,
  );
  g.push(x, y, r / 200);
  for (let i = 0; i < 470; i++) {
    const a = i * 7.3,
      b = 189 * sqrt(rnd(i + 55));
    g.oval(
      b * cos(a),
      b * sin(a),
      0.8 + rnd(i) * 2.5,
      0.6 + rnd(i) * 1.9,
      i % 3 ? "#fff8d453" : "#b3512426",
    );
  }
  g.pop();
}
export function clouds(g: Ink, t: number, y: number, f: Paint, n = 7, s = 1) {
  for (let i = 0; i < n; i++) {
    const z = (0.42 + rnd(i + 1) * 0.95) * s;
    g.push(
      mod((i * 2090) / n - 26 * t * z + 670, 2800) - 460,
      y + (rnd(i + 3) - 0.5) * 410,
      z,
    );
    g.alpha(0.24 + rnd(i + 312) * 0.48);
    g.paint(cloud, f);
    g.pop();
  }
}
// Ragged ridges, gold outlines and dry brush striations in perspective.
export function hill(
  g: Ink,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  top: string,
  base: string,
  detail = 1,
) {
  g.push(x, y);
  const pts: Pt[] = [[-w, 0]];
  const a = (j: number) => rnd(j + seed * 613);
  const height = (u: number) =>
    -h *
    pow(Math.max(0, 1 - Math.abs(u)), 0.64) *
    (0.98 +
      0.094 * sin(9 * u + seed) +
      0.067 * sin(17 * u + seed * 4) +
      0.022 * sin(46 * u - seed) +
      0.009 * sin(u * 136));
  for (let i = 0; i <= 190; i++) {
    const u = (i - 95) / 95;
    pts.push([u * w, height(u) + a(i) * 5]);
  }
  pts.push([w, 12], [w, 1500], [-w, 1500]);
  const p = g.path(pts, g.v(-h, 0, top, base));
  g.push();
  g.clip(p);
  for (let i = 0; i < detail * 58; i++) {
    const u = a(i * 3) * 2 - 1,
      s = u * w,
      k = height(u),
      b = k + h * (0.16 + a(i + 5) * 0.76),
      d = (u + 0.15) * (b - k) * (0.28 + a(i));
    g.paint(
      `M${s} ${k - 20} q${d * 0.3} ${(b - k) * 0.32} ${d} ${b - k + 20} L${s - 8 - a(i) * 37} ${k - 15}`,
      i % 3 ? "#ffe7ad14" : "#051b3520",
    );
  }
  for (let i = 0; i < detail * 120; i++) {
    const u = a(i + 61) * 2 - 1,
      s = u * w,
      k = height(u) + a(i + 7) * h * 0.38;
    g.path(
      [
        [s, k],
        [s + u * h * 0.05, k + 12],
        [s + u * h * 0.2, k + 35 + a(i) * h * 0.36],
      ],
      undefined,
      i % 2 ? "#fff5cf21" : "#071d3129",
      0.5 + 2 * a(8 * i),
    );
  }
  g.pop();
  if (detail > 0) {
    g.path(pts.slice(0, 192), undefined, "#ffda8c89", 1.6);
    for (let i = 0; i < detail * 112; i++) {
      const u = a(i + 123) * 2 - 1;
      g.oval(
        w * u,
        height(u) + a(i + 165) * 18,
        2 + a(i + 301) * 6,
        1.2 + 2 * a(i + 912),
        i % 4 ? "#102f3849" : "#fec67499",
      );
    }
  }
  g.pop();
}
export const colors = {
  mint: [
    "#f5e4c6",
    "#d8d6ae",
    "#94baaa",
    "#d4d9bf",
    "#5f998b",
    "#b1ccb2",
    "#18605c",
    "#69a494",
  ],
  jade: [
    "#a8ded4",
    "#f9e0b0",
    "#7da794",
    "#d1c899",
    "#277979",
    "#98b694",
    "#124557",
    "#43967d",
  ],
  blue: [
    "#09203d",
    "#245472",
    "#366c7d",
    "#488498",
    "#16465c",
    "#286c79",
    "#071f39",
    "#134358",
  ],
  night: [
    "#07122d",
    "#24455c",
    "#384766",
    "#537078",
    "#1a344c",
    "#235262",
    "#0c1f35",
    "#12394c",
  ],
  flame: [
    "#35132d",
    "#b54432",
    "#b44133",
    "#ca6a37",
    "#852d32",
    "#ba4931",
    "#331b2f",
    "#682836",
  ],
  autumn: [
    "#ffd397",
    "#f8ddad",
    "#c29b70",
    "#f3c588",
    "#797858",
    "#c29e5e",
    "#184445",
    "#61704a",
  ],
  frost: [
    "#749392",
    "#f4ebe0",
    "#96acac",
    "#e4e4d4",
    "#597c82",
    "#aeccbf",
    "#233e4c",
    "#51808a",
  ],
};
export type Tone = keyof typeof colors;
export function sky(
  g: Ink,
  t: number,
  tone: Tone,
  seed: number,
  sun?: Pt,
  r = 126,
  level = 900,
) {
  const pal = colors[tone];
  g.fill(g.v(0, level, pal[0], pal[1]));
  const dark = tone === "night" || tone === "blue" || tone === "flame";
  if (dark)
    for (let i = 0; i < 148; i++) {
      g.wash(0.2 + 0.64 * (0.5 + 0.5 * sin(t * 1.5 + i)));
      g.dot(
        1920 * rnd(i + 281),
        rnd(i + 555) * 670,
        0.6 + 1.5 * rnd(i + 21),
        silk,
      );
      g.pop();
    }
  if (sun) disc(g, sun[0], sun[1], r, dark);
  clouds(g, t, 334, dark ? "#ffdb9637" : "#fff2cfb4");
  for (let j = 0; j < 3; j++) {
    const distance = level - (2 - j) * 105;
    for (let i = 0; i < 5; i++) {
      const a = seed + i + 121 * j;
      const x = i * 577 - 153 + 74 * sin(a * 41) - t * (j + 1) * 10;
      const h =
        (180 + rnd(a + 121) * 272) * (j === 0 ? 1.05 : j === 1 ? 0.79 : 0.66);
      hill(
        g,
        x,
        distance,
        430 + 222 * rnd(a),
        h,
        a,
        pal[2 + j * 2],
        pal[3 + j * 2],
        j * 0.34,
      );
    }
    g.rect(
      0,
      distance - 191,
      1920,
      204,
      g.v(
        distance - 191,
        distance,
        pal[j * 2 + 3] + "00",
        pal[j * 2 + 3] + "aa",
      ),
    );
  }
}
export function water(
  g: Ink,
  t: number,
  y: number,
  a: string,
  b: string,
  shine = 1140,
) {
  g.rect(0, y, 1920, 1090 - y, g.v(y, 1080, a, b));
  for (let i = 0; i < 330; i++) {
    const u = rnd(i + 55),
      x = mod(rnd(i + 287) * 2000 - t * (15 + u * 88), 2100) - 90;
    g.rect(
      x,
      y + (1090 - y) * u,
      4 + rnd(i + 602) * u * 120,
      1 + u * 2,
      i % 3 ? "#f7ddb032" : "#0924322f",
    );
  }
  if (shine >= 0) {
    g.glow(shine, y + 70, 325, "#ffcf773b", 270);
    for (let i = 0; i < 128; i++) {
      const u = rnd(i + 483);
      g.wash(0.3 + 0.5 * sin(t * 4.4 + i) ** 2);
      g.oval(
        shine + (rnd(i) - 0.5) * (165 + 340 * u) + 15 * sin(t * 4 + i),
        y + u * (1080 - y),
        4 + rnd(i + 453) * u * 69,
        1.1 + 1.9 * u,
        i % 2 ? "#ffedab" : "#f9b151",
      );
      g.pop();
    }
  }
}
