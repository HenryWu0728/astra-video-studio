import {
  Ink,
  Pt,
  Shot,
  sin,
  cos,
  ease,
  clamp,
  rnd,
  tau,
  silk,
  gold,
} from "./Ink";
import { departure } from "./Town";
import { mend, grain, flowers, cakes, rain } from "./Spring";
import { awakening } from "./Dragon";
import { splash, wine, lotus, race } from "./Summer";
import { cloth, fire, lovers, river, moon, climb } from "./Autumn";
import {
  fold,
  prayer,
  nine,
  porridge,
  kitchen,
  spring,
  supper,
} from "./Winter";
import { lion, home } from "./NewYear";
import { bird, flower } from "./Lantern";

const chapters: [number, Shot, string][] = [
  [0, departure, "start"],
  [6, mend, "star"],
  [10, grain, "ring"],
  [14, awakening, "wave"],
  [19, flowers, "petal"],
  [23, cakes, "ring"],
  [26, rain, "ink"],
  [32, splash, "wave"],
  [36, wine, "splash"],
  [40, lotus, "ring"],
  [44, race, "wave"],
  [50, cloth, "silk"],
  [54, fire, "fire"],
  [58, lovers, "flock"],
  [64, river, "tide"],
  [69, moon, "moon"],
  [75, climb, "petal"],
  [80, fold, "silk"],
  [84, prayer, "tide"],
  [88, nine, "ink"],
  [92, porridge, "ring"],
  [96, kitchen, "fire"],
  [100, spring, "petal"],
  [104, supper, "snow"],
  [110, lion, "fan"],
  [116, home, "star"],
];
const seconds = (i: number) => chapters[i]?.[0] ?? 128;
// Each incoming edge is evaluated on both sides of the cut, even on random seeks.
function draw(g: Ink, i: number, sec: number) {
  const t = sec - seconds(i),
    length = seconds(i + 1) - seconds(i);
  g.push();
  chapters[i][1](g, t, clamp(t / length));
  g.pop();
}
function change(g: Ink, i: number, sec: number, p: number) {
  const kind = chapters[i][2],
    c = g.c;
  const f = ease(p);
  const mask = new Path2D();
  let edge: Pt[] = [];
  const ring = kind === "ring" || kind === "star" || kind === "petal";
  const wet = kind === "wave" || kind === "tide";
  const fan = kind === "fan";
  if (kind === "moon") {
    const r = 1440 * (0.41 * p + 0.59 * p ** 3);
    for (let j = 0; j <= 240; j++) {
      const a = (j / 240) * tau;
      edge.push([1142 + r * cos(a), 531 + r * sin(a)]);
    }
  } else if (kind === "flock") {
    for (let j = 0; j <= 120; j++) {
      const y = j * 11 - 60;
      edge.push([
        -330 + 2620 * f + 136 * sin(0.008 * y + 4 * f) + 57 * cos(0.041 * y),
        y,
      ]);
    }
    edge.push([-558, 1310], [-558, -66]);
  } else if (kind === "splash") {
    for (let j = 0; j <= 300; j++) {
      const h = (tau * j) / 300,
        r =
          2018 *
          f *
          (0.89 +
            0.111 * cos(25 * h) +
            0.062 * sin(41 * h - f * 2) +
            0.095 * sin(6 * h + f * 3));
      edge.push([1000 + r * cos(h), 421 + r * sin(h)]);
    }
  } else if (ring) {
    const a = kind === "petal" ? 5 : kind === "star" ? 9 : 0;
    const cx = i === 2 || i === 15 ? 1107 : 960,
      cy = 533;
    for (let j = 0; j <= 300; j++) {
      const h = (j / 300) * tau,
        k =
          1530 *
          f *
          (1 + (a ? 0.21 * cos(h * a + 3 * f) : 0.025 * sin(h * 6 + f * 3)));
      edge.push([cx + k * cos(h), cy + k * sin(h)]);
    }
  } else if (fan) {
    edge = [[960, 1110]];
    for (let i = 0; i <= 100; i++) {
      const angle = -Math.PI + i * 0.01 * f * Math.PI;
      edge.push([960 + 2188 * cos(angle), 1110 + 2188 * sin(angle)]);
    }
  } else if (wet || kind === "fire") {
    for (let j = -10; j <= 210; j++) {
      const a = j * 10;
      edge.push([
        a,
        1410 -
          1830 * f +
          107 * sin(a * 0.005 + f * 5) +
          55 * cos(0.012 * a - 4 * f) +
          22 * sin(0.023 * a - 5 * f) +
          (kind === "fire" ? 77 * sin(a * 0.031 + f * 9) : 0),
      ]);
    }
    edge.push([2100, 1420], [-100, 1420]);
  } else {
    for (let j = -12; j <= 128; j++) {
      const a = j * 10;
      const d =
        kind === "silk"
          ? 181 * cos(a * 0.005 - 3 * f)
          : kind === "snow"
            ? -a * 0.35 + 142 * sin(a * 0.006) + 80 * rnd(j)
            : 244 * sin(a * 0.007 + f * 3) + 72 * rnd(j);
      edge.push([-436 + 3090 * f + d, a]);
    }
    edge.push([-660, 1270], [-660, -100]);
  }
  for (const [x, y] of edge) mask.lineTo(x, y);
  mask.closePath();
  draw(g, i - 1, sec);
  g.push();
  c.clip(mask);
  draw(g, i, sec);
  g.pop();
  g.wash(Math.sin(p * Math.PI));
  if (fan) {
    g.push();
    g.clip(mask);
    for (let j = 0; j < 22; j++) {
      const a = (j * Math.PI) / 22 - Math.PI,
        b = a + Math.PI / 22;
      const x = 960 + 1850 * cos(a),
        y = 1110 + 1850 * sin(a);
      g.path(
        [
          [960, 1110],
          [x, y],
          [960 + 1850 * cos(b), 1110 + 1850 * sin(b)],
        ],
        g.lin(
          x,
          y,
          x - 146 * sin(a),
          y + 146 * cos(a),
          "#ffe49c8c",
          "#ac31186a",
          "#2f132778",
        ),
      );
      g.path(
        [
          [960, 1110],
          [x, y],
        ],
        undefined,
        gold,
        4.8,
      );
    }
    for (const r of [463, 496, 938, 1016])
      g.oval(960, 1110, r, r, undefined, gold, 5);
    g.pop();
  }
  if (kind === "moon") {
    const r = 1440 * (0.41 * p + 0.59 * p ** 3);
    for (let j = 0; j < 5; j++)
      g.oval(
        1142,
        531,
        r * (1 + 0.094 * j),
        r * (1 + 0.094 * j),
        undefined,
        j === 0 ? silk : "#ffdb8bba",
        j ? 2.2 : 8,
      );
  }
  if (kind === "flock") {
    for (let j = 0; j < 43; j++) {
      const [x, y] = edge[3 * (j % 40)];
      bird(
        g,
        x + 356 * (rnd(j) - 0.5),
        y,
        1.8 + rnd(j) * 1.74,
        p * 1.1 + j,
        "#091e2d",
        true,
      );
    }
  } else if (kind === "splash") {
    g.line(mask, "#acf4f799", 27);
    g.line(mask, silk, 4);
  } else if (wet || ring || fan || kind === "silk" || kind === "fire") {
    for (const [w, col] of [
      [78, "#ffd78822"],
      [28, "#ffce6542"],
      [5, "#ffdfa0"],
      [2, silk],
    ] as const)
      g.line(mask, col, w);
  } else g.line(mask, "#e6d5ae6b", 44);
  for (let j = 0; j < edge.length - 2; j++) {
    const [x, y] = edge[j],
      d = 2 * rnd(j + 132) - 1,
      v = d * 167;
    if (kind === "petal" && j % 10 === 0)
      flower(
        g,
        x + v * 0.5,
        y + 51 * cos(j),
        12 + 24 * rnd(j),
        p * 2 + j,
        "#ffb696",
      );
    else if (wet || kind === "fire")
      g.oval(
        x + 15 * d,
        y + v,
        1 + 7 * rnd(j + 9),
        1 + 16 * rnd(j),
        j % 2 ? gold : silk,
        undefined,
        1,
        -0.42,
      );
    else if (j % 4 === 0) g.star(x + v, y + 29 * cos(j), 2 + rnd(j + 5) * 10);
    else g.dot(x + v, y + 33 * d, 1 + 5 * rnd(j), gold);
  }
  g.pop();
}
export function scroll(
  ctx: CanvasRenderingContext2D,
  frame: number,
  fps: number,
) {
  const g = new Ink(ctx),
    sec = frame / fps;
  let i = 0;
  while (i < chapters.length - 1 && sec >= seconds(i + 1)) i++;
  const j = sec - seconds(i) < 0.9 ? i : i + 1;
  const half =
    (
      {
        moon: 0.83,
        flock: 0.65,
        splash: 0.35,
        star: 0.49,
        ring: 0.4,
        petal: 0.51,
        wave: 0.34,
        fan: 0.57,
        tide: 0.54,
        ink: 0.53,
        fire: 0.35,
      } as Record<string, number>
    )[chapters[j]?.[2]] ?? 0.42;
  if (j > 0 && j < chapters.length && Math.abs(sec - seconds(j)) < half)
    change(g, j, sec, (sec - seconds(j) + half) / (2 * half));
  else draw(g, i, sec);
  g.finish();
}
