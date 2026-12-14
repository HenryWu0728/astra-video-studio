import {
  Ink,
  Pt,
  Shot,
  PI,
  tau,
  silk,
  gold,
  ink,
  cos,
  sin,
  ease,
  rnd,
  mod,
  sky,
  water,
  motes,
  disc,
} from "./Ink";
import { fish, flower } from "./Lantern";
import { tower, figure } from "./Town";
import { dragon } from "./Dragon";

function palm(g: Ink, x: number, y: number, z: number, t: number) {
  g.push(x, y, z);
  g.paint("M-64 844Q45 359 0 0Q69 359 1 844", "#254439");
  for (let i = -4; i <= 4; i++) {
    g.push(0, 0, 1, i * 0.55 + sin(2 * t + i) * 0.034);
    g.paint(
      "M0 0Q-112 -273 84 -461Q23 -394 64 -296L0 -335L66 -273L79 -241L24 -268L76 -221Q80 -114 0 0",
      i % 2 ? "#285e47" : "#0c4e46",
      gold,
      1.35,
    );
    g.line("M0 0Q-20 -252 84 -461", "#c2bb64", 3);
    g.pop();
  }
  g.pop();
}
function splashArc(g: Ink, t: number, d: number) {
  g.push(999, 15, d, 0, 1);
  const k = mod(t * 0.63 + (d === 1 ? 0 : 0.37));
  const height = (u: number) => 671 - u * 1473 + u * u * 1810;
  const pts: Pt[] = [];
  for (let j = 0; j <= 180; j++) {
    const u = j / 161;
    if (u > k * 1.39 || u < k * 1.4 - 0.54) continue;
    pts.push([
      -466 + 962 * u - 46 * sin(u * 8),
      height(u) + 16 * sin(u * 30 + t * 8),
    ]);
  }
  g.path(pts, undefined, "#1abbc5c7", 42);
  g.path(pts, undefined, "#d4fcf4", 12);
  for (let i = 0; i < 300; i++) {
    const u = k * 1.32 - 0.57 * rnd(7 + i);
    if (u < 0) continue;
    const x = -466 + (930 + 234 * (rnd(i + 33) - 0.5)) * u;
    const y = height(u) + u * (rnd(i + 13) - 0.6) * 729;
    g.oval(
      x,
      y,
      4 + 14 * rnd(i),
      2 + 6 * rnd(i),
      i % 3 ? "#ffffeb" : "#39bdc7",
      undefined,
      0,
      Math.atan2(-1490 + 3620 * u, 966),
    );
  }
  g.pop();
}
export const splash: Shot = (g, t, u) => {
  sky(g, t, "jade", 141, [1186, 250], 131);
  for (let i = -1; i <= 1; i++) {
    const h = i === 0 ? 1 : 0.61;
    g.push(1057 + 226 * i - t * 10, 789, h);
    g.paint(
      "M-184 0V-87Q-64 -100 -26 -298L-16 -431L0 -599L16 -431L26 -298Q64 -100 184 -87V0",
      g.lin(-161, 0, 110, 0, "#ac5125", "#ffcb55", "#ffe7a0", "#bd5c23"),
      silk,
      3,
    );
    for (let i = 0; i < 7; i++)
      g.oval(0, -298 + i * 34, 44 + i ** 2 * 3, 7, gold, "#a85228", 3);
    for (let i = 0; i < 10; i++)
      g.oval(0, -539 + i * 22, 5 + i * 2.5, 4, gold, "#ec9b3d", 1.4);
    g.pop();
  }
  water(g, t, 779, "#60d5cf", "#096878", 1078);
  for (const d of [-1, 1]) {
    g.push(999 - 589 * d, 895, 1 + d * 0.06);
    const wave = sin(t * 3.96 + (d === 1 ? 0 : 2.32));
    g.oval(0, 0, 139, 22, "#12687599");
    figure(
      g,
      0,
      0,
      325,
      t,
      d === 1 ? "#c82939" : "#177267",
      d,
      0,
      0.46 + 0.49 * wave,
      "dancer",
    );
    for (let j = 0; j < 5; j++)
      g.oval(
        0,
        6 + j * 4,
        83 + 14 * j + 7 * wave,
        6 + j * 5,
        undefined,
        "#daffebb3",
        2,
      );
    g.push(132 * d, -165 - 44 * wave, 0.92, d * (0.38 + 0.7 * wave));
    g.paint(
      "M-73 -27Q0 122 73 -27Z",
      g.lin(-79, 0, 58, 0, "#366e71", "#b2d9c6", "#438279"),
      silk,
      4,
    );
    g.oval(0, -27, 74, 14, "#68ced0", silk, 3);
    g.pop();
    g.pop();
    splashArc(g, t, d);
  }
  fish(g, 697 + 701 * u, 490 - 294 * sin(PI * u), 0.54, 0.91 * (2 * u - 1), t);
  palm(g, -113, 784, 0.68, t);
  palm(g, 1917, 276, 1.17, t + 1);
  motes(g, t, 76, silk, 44, -120);
};
export const wine: Shot = (g, t, u) => {
  g.fill(g.v(0, 1080, "#294539", "#59814c", "#193b35"));
  const river = (p: number) => 949 + 306 * sin(p * 5.4 - 1.8);
  for (let i = 0; i < 2100; i++) {
    const y = rnd(i + 137) * 1080,
      x = rnd(i + 27) * 1920;
    g.oval(
      x,
      y,
      3 + 22 * rnd(i + 4),
      1 + rnd(i) * 7,
      i % 2 ? "#c8b8665e" : "#06262567",
      undefined,
      0,
      i,
    );
  }
  const p: Pt[] = [];
  for (let i = -75; i <= 175; i++) p.push([river(i / 100), i * 10.8]);
  g.path(p, undefined, "#263d32", 579);
  g.path(p, undefined, "#cfa55e", 540);
  g.path(p, undefined, g.v(0, 1080, "#205961", "#47938a", "#123f4b"), 523);
  for (let i = -10; i <= 10; i++) {
    const q: Pt[] = [];
    for (let j = -8; j <= 130; j++) {
      const v = j / 100;
      q.push([river(v) + i * 32 + 17 * sin(v * 20 - t * 2 + i), v * 1080]);
    }
    g.c.setLineDash([63 + 34 * rnd(i), 60 + 138 * rnd(i + 1)]);
    g.c.lineDashOffset = -122 * t;
    g.path(q, undefined, "#d6f2c05a", 2);
    g.c.setLineDash([]);
  }
  for (let i = 0; i < 94; i++) {
    const v = mod(rnd(46 + i) + t * 0.13);
    flower(
      g,
      river(v) + 133 * sin(i),
      v * 1080,
      7 + 11 * rnd(i + 24),
      v * 8,
      "#ffdec0",
    );
  }
  const v = 0.103 + 0.856 * u;
  g.push(river(v), 1080 * v, 1, 0.65 * sin(t * 1.77) + u * 1.61);
  g.glow(11, 13, 190, "#132124aa");
  for (const a of [-1, 1]) g.oval(0, a * 63, 71, 39, "#812428", gold, 4);
  g.oval(0, 0, 130, 73, "#4b2023", gold, 4);
  g.oval(0, 0, 116, 63, "#cd492d", "#fa9060", 6);
  g.oval(0, 0, 98, 48, g.v(-49, 55, "#7c2428", "#ef8131"), "#752729", 2);
  g.line("M-82 -18Q-54 -48 40 -39", silk, 5);
  flower(g, 24, -11, 20, t);
  g.pop();
};
export function lotusLight(
  g: Ink,
  x: number,
  y: number,
  s: number,
  t: number,
  lit = true,
) {
  g.push(x, y, s);
  if (lit) {
    g.glow(0, -52, 241, "#ff982773");
    g.oval(0, 34, 135, 23, "#ffd48535");
  }
  for (let i = -4; i <= 4; i++) {
    const j = i === 0 ? 0 : i % 2 === 0 ? 1 : 2;
    g.push(0, 2, 1, i * 0.295, 1 - j * 0.055);
    g.paint(
      "M0 0Q-64 -59 0 -147Q64 -59 0 0",
      g.v(-147, 0, lit ? "#ffdf84" : "#fff0d8", "#eb725c", "#b02f35"),
      "#ffd084",
      2.2,
    );
    g.pop();
  }
  if (lit) {
    g.glow(0, -118, 106, "#ffdf52");
    g.push(0, -63, 1, 0.083 * sin(7 * t));
    g.paint("M0 0Q-43 -15 8 -87Q3 -59 15 -37Q26 -12 0 0", "#fffdda");
    g.pop();
  }
  for (let i = -3; i <= 3; i++) {
    g.push(0, 3, 1, i * 0.462, 0.61);
    g.paint(
      "M0 8Q-76 -39 0 -133Q76 -39 0 8",
      g.v(-140, 5, "#fff4b5", "#ef654a", "#c53431"),
      "#ffe596",
      2.7,
    );
    g.line("M0 6V-121", "#ffe49591", 2);
    g.pop();
  }
  g.pop();
}
export const lotus: Shot = (g, t, u) => {
  sky(g, t, "night", 31);
  g.fill(g.rad(1107, 522, 914, "#b77e46", "#713e30", "#1a2232"));
  tower(g, 1740, 955, 0.75, 6);
  const x = 1107;
  disc(g, x, 455, 271, true);
  g.push(x, 470, 1.01 + 0.07 * u);
  for (let i = 0; i < 48; i++) {
    g.push(0, 0, 1, (i * tau) / 48 + t * 0.08);
    g.line("M0 -286V-330", gold, 1.7);
    g.pop();
  }
  g.oval(0, 0, 347, 347, undefined, gold, 2);
  g.oval(0, 0, 359, 359, undefined, gold, 1);
  // Small gilded birth statue above a lotus pedestal.
  const metal = g.lin(-91, 0, 93, 0, "#843720", "#df8032", "#9e421e");
  g.paint(
    "M-46 -2Q-83 41 -64 119L-89 162L-66 172L-16 93L-28 182L-42 254L-68 280H-4L0 194L31 222L16 273H66L77 245L58 153L51 49Q103 -11 104 -106L94 -175L79 -185L72 -131Q68 -37 31 3Q0 16 -46 -2",
    metal,
    "#ffc260",
    5,
  );
  g.oval(0, -46, 62, 64, metal, gold, 2);
  g.oval(-5, -75, 59, 39, "#622e23", gold, 2);
  g.dot(-3, -111, 19, "#6a3420");
  g.paint(
    "M-23 -1Q22 52 46 40L82 186Q12 157 -49 181Q-11 118 -36 44Z",
    "#d65620",
    gold,
    3,
  );
  g.line(
    "M-26 61L51 105 M-29 -39Q-21 -32 -14 -39M9 -39Q19 -32 29 -39M-10 -18Q1 -12 10 -18",
    gold,
    3,
  );
  g.pop();
  g.push(1194, 197, 1, -0.17 + 0.32 * ease(u, 0.05, 0.5));
  g.line("M69 -14L845 -253", gold, 28);
  g.paint("M-100 -40Q0 109 107 -40Z", "#af592f", gold, 4);
  g.oval(0, -40, 104, 18, "#ffd977", silk, 3);
  g.pop();
  for (let i = 0; i < 53; i++) {
    const k = mod(t * 1.56 + i * 0.22);
    if (k < ease(u, 0, 0.31))
      g.oval(
        1102 + 78 * k * sin(i),
        196 + k * k * 461,
        2.6,
        6 + k * 12,
        "#fffcddd9",
      );
  }
  lotusLight(g, x, 1039, 2.31, t, false);
  motes(g, t, 138);
};

function boat(
  g: Ink,
  x: number,
  y: number,
  s: number,
  t: number,
  other = false,
) {
  g.push(x, y + 8 * sin(t * tau * 2), s, 0.012 * sin(t * tau * 2));
  const hull = other ? "#10616a" : "#b1281e";
  g.paint(
    "M-815 -144Q-742 -77 -546 -82L351 -82Q496 -73 520 -233Q580 -165 539 -49Q498 34 383 32L-490 32Q-775 32 -815 -144Z",
    g.v(-81, 42, hull, "#69222a"),
    gold,
    6,
  );
  for (let j = -13; j <= 11; j++) {
    g.line(`M${j * 42} -57q19 42 42 0M${j * 42} -24q19 42 42 0`, gold, 3);
  }
  for (let i = 0; i < 10; i++) {
    const phase = (t * 2 - i * 0.008) * tau,
      v = cos(phase),
      d = sin(phase),
      ax = 55 * v;
    const k = other ? "#318581" : "#dd4726";
    g.push(298 - i * 99, -78);
    g.paint(
      `M-42 0Q-28 -42 ${ax - 27} ${-91 + d * 8}L${ax + 11} -84L30 0Z`,
      k,
      gold,
      2,
    );
    g.push(ax, -106 + 9 * d);
    g.dot(0, 0, 25, "#d79457");
    g.paint("M-27 -5Q-13 -49 20 -17L28 -4L-8 -3L-18 18Z", ink);
    g.line("M-23 -9L25 -12M-21 -9L-54 0", gold, 6);
    g.pop();
    // Both hands stay on the moving shaft.
    const cx = 21 + v * 53,
      cy = -39 + 28 * d;
    const a = -0.55 * v;
    g.push(cx, cy, 1, a);
    g.line("M0 -76V165", "#fbd581", 8);
    g.paint("M-5 93L-19 183Q0 196 19 183L5 93Z", "#e35d29", "#ffdc87", 3);
    g.pop();
    for (const m of [-51, 26]) {
      const hx = cx - sin(a) * m,
        hy = cy + cos(a) * m;
      g.path(
        [
          [ax - 10, -73],
          [ax + 12, -56 + m * 0.65],
          [hx, hy],
        ],
        undefined,
        "#f1af6d",
        13,
      );
    }
    if (d > 0)
      for (let j = 0; j < 16; j++) {
        g.oval(
          cx + 114 * v - 142 * rnd(31 * j) * d,
          124 - 80 * rnd(j + 30) * d,
          9,
          3.2,
          silk,
          undefined,
          0,
          0.87,
        );
      }
    g.pop();
  }
  g.oval(386, -160, 53, 78, "#932321", gold, 6);
  g.oval(396, -196, 54, 23, "#ffd079", "#982e25", 4);
  g.push(478, -207, 0.57, -0.27);
  dragon(g, 0, 0, 0.93, 0, t, false, true);
  g.pop();
  g.pop();
}
export const race: Shot = (g, t, u) => {
  sky(g, t * 2.3, "jade", 125, [1428, 142], 99, 563);
  tower(g, 1832 - t * 99, 533, 0.54, 5, false);
  water(g, t * 4, 522, "#388f8b", "#06394d", 1388 - t * 42);
  boat(g, 562 + t * 225, 577, 0.49, t + 0.165, true);
  const z = 1.38 - 0.58 * ease(u, 0, 0.49) + 0.52 * ease(u, 0.78, 1);
  boat(g, 216 + 926 * u + 474 * ease(u, 0.72, 1), 847, z, t);
  for (let j = 0; j < 5; j++) {
    const p: Pt[] = [];
    for (let i = -2; i < 112; i++)
      p.push([
        i * 19,
        906 +
          44 * j +
          24 * sin(i * 0.237 + 11 * t + j) +
          8 * sin(i * 0.46 + 18 * t),
      ]);
    p.push([2000, 1150], [-12, 1150]);
    g.path(p, j % 2 ? "#1c777eae" : "#125167a5", j % 2 ? "#87dbbe" : silk, 3);
  }
  fish(
    g,
    1440 + 166 * sin(t) + 953 * ease(u, 0.7, 1),
    862 - 83 * sin(t * 4),
    0.47,
    -0.27 * cos(t * 4),
    t,
    false,
    613,
  );
  for (let i = 0; i < 198; i++) {
    const u = mod(rnd(i + 201) + 1.64 * t);
    g.oval(
      mod(rnd(i + 238) * 2290 - 853 * t, 2130),
      925 + 120 * rnd(i) - 124 * sin(PI * u),
      2 + 18 * rnd(i),
      2 + rnd(i) * 4,
      "#e3ffeed4",
      undefined,
      0,
      0.58,
    );
  }
};
