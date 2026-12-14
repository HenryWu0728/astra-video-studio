import {
  Ink,
  Pt,
  silk,
  gold,
  ink,
  sin,
  cos,
  PI,
  ease,
  rnd,
  sky,
  water,
  motes,
  Shot,
} from "./Ink";
import { fish, lantern } from "./Lantern";

export function roof(
  g: Ink,
  x: number,
  y: number,
  s: number,
  color = ink,
  snow = false,
) {
  g.push(x, y, s);
  g.paint(
    "M-198 -46Q-166 -12 -79 -77L-72 -84H72L79 -77Q166 -12 198 -46Q182 -8 134 -1H-134Q-182 -8 -198 -46",
    g.v(-87, 2, "#0f2731", color, "#0e1e2c"),
    snow ? "#ffedd5" : "#e4a257",
    3.2,
  );
  for (let j = -17; j <= 17; j++) {
    const a = j / 17;
    g.line(
      `M${a * 77} -77 Q${96 * a} -35 ${a * 181} ${-8 - 17 * a ** 8}`,
      "#86a1a074",
      1.7,
    );
  }
  g.line(
    "M-97 -97Q-88 -81 -65 -84H65Q88 -81 97 -97",
    snow ? silk : gold,
    snow ? 12 : 5,
  );
  g.line(
    "M-190 -37Q-158 -3 -84 -8H84Q158 -3 190 -37",
    snow ? "#fffae9" : "#ffc36b",
    snow ? 8 : 2,
  );
  g.rect(-139, 0, 278, 9, "#8e4130");
  for (let i = -8; i <= 8; i++) {
    g.rect(i * 16 - 5, 3, 10, 12, color);
    g.dot(16 * i, 9, 2.4, gold);
  }
  g.pop();
}
export function tower(
  g: Ink,
  x: number,
  y: number,
  s: number,
  n: number,
  lit = true,
  snow = false,
) {
  g.push(x, y, s);
  for (let j = 0; j < n; j++) {
    const z = 1 - j * 0.072;
    g.push(0, -j * 114, z, 0, z);
    g.rect(-118, -98, 236, 103, "#492b30");
    for (let k = -4; k <= 4; k++) {
      g.rect(
        k * 24 - 9,
        -92,
        18,
        67,
        lit ? g.v(-93, -26, "#fc882c", "#ffe897") : "#769599",
      );
      g.rect(k * 24 - 1, -92, 2, 67, "#513232");
    }
    g.rect(-150, -28, 300, 9, "#b55f36");
    g.rect(-160, -3, 320, 10, "#1e2831");
    for (let k = -9; k <= 9; k++) g.rect(16 * k, -36, 4, 36, "#b45331");
    roof(g, 0, -108, 1, "#324550", snow);
    if (j === n - 1) {
      g.paint("M-74 -187Q-12 -186 0 -270Q12 -186 74 -187Z", ink, gold);
      g.dot(0, -244, 11, gold);
      g.dot(0, -273, 6, gold);
    }
    if (lit)
      for (const d of [-1, 1]) {
        g.dot(152 * d, -86, 7, "#ff8a2c");
        g.glow(152 * d, -83, 36, "#ff9b37aa");
      }
    g.pop();
  }
  g.pop();
}
export function town(g: Ink, t: number, y: number, dark = true, snow = false) {
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 13; i++) {
      const a = j * 97 + i,
        z = 0.4 + 0.22 * rnd(a + 41) + 0.34 * j;
      const x = i * 214 - 260 - t * (j + 1) * 11;
      g.push(x, y - j * -59 - 130 + rnd(a + 68) * 120, z);
      g.rect(
        -133,
        0,
        266,
        500,
        dark ? ["#163348", "#10263a", "#382232"][a % 3] : "#fff2d4",
      );
      for (let k = -2; k <= 2; k++) {
        g.rect(
          k * 43 - 14,
          29,
          28,
          72,
          dark && (a + k) % 3 ? g.v(30, 100, "#ed7026", "#ffe59b") : "#315062",
        );
        for (let m = 0; m < 3; m++)
          g.rect(43 * k - 8 + m * 8, 28, 3, 73, "#3f3230");
        g.rect(k * 43 - 14, 60, 28, 4, "#332830");
      }
      roof(g, 0, 0, 1, "#244254", snow);
      if (dark && i % 2) lantern(g, 125, 56, 23, t);
      g.pop();
    }
}
// Profile silhouettes with independently posed head, sleeves, knees and hem.
export function figure(
  g: Ink,
  x: number,
  y: number,
  h: number,
  t: number,
  robe: string,
  dir = 1,
  walk = 0,
  reach = 0,
  kind = "adult",
) {
  const small = kind === "child",
    aged = kind === "elder",
    man = kind === "scholar",
    step = sin(t * 5.4) * walk;
  g.push(x, y, (h / 180) * dir, 0, h / 180);
  for (const i of [-1, 1]) {
    const dx = step * i * 25;
    g.line(`M0 -43L${10 + dx * 0.5} -24L${dx} -5L${dx + 9} -5`, "#18212d", 11);
  }
  g.push(0, -Math.abs(step) * 4, 1, aged ? 0.09 : 0);
  g.paint(
    "M-11 -126 Q-28 -116 -22 -84L-44 -14 Q-4 -5 31 -15 L12 -85 Q30 -125 6 -125Z",
    robe,
    "#f9c479",
    1.8,
  );
  g.paint(
    "M-8 -96Q-9 -47 -36 -15L-18 -13L-3 -73L1 -14L19 -14L7 -93",
    "#11092f31",
  );
  g.line("M-41 -20Q-7 -14 28 -20 M-13 -122L7 -94L21 -116", silk, 3);
  g.rect(-21, -93, 41, 10, "#e4a557");
  if (!aged && !man && kind !== "dancer")
    g.line(
      `M-19 -87 Q-48 -96 ${-49 - 9 * walk} ${-60 + 7 * sin(t * 4)}`,
      "#d84129",
      5,
    );
  g.push(0, -140, small ? 1.17 : 1, -0.09 - 0.16 * reach);
  g.paint(
    "M-10 -4Q-21 19 -6 21L-8 29L8 26L10 17Q23 18 19 8L24 6L20 1Q19 -15 0 -17Z",
    aged ? "#ffa35f" : "#ffdaab",
    "#623c2d",
    1.1,
  );
  const hair = aged ? "#a79d86" : "#141c2e";
  g.paint(
    "M-3 19Q-34 9 -18 -16Q-4 -33 19 -15L22 -4L11 -9L8 -4L4 -8 L3 1Q-10 -3 -2 9Z",
    hair,
  );
  g.dot(-12, -22, 11, hair);
  if (small) g.dot(8, -23, 9, ink);
  g.line("M-20 -17L-4 -20", gold, 3);
  g.dot(14, 2, 1.6, ink);
  g.dot(8, 8, 3, "#fa8766");
  if (man) {
    g.paint("M-22 -8L-22 -36L14 -36L21 -9L0 -7L-18 -1Z", ink, gold, 1.3);
    g.rect(-19, -16, 37, 3, "#43697a");
    g.dot(9, -15, 3, gold);
  } else if (kind === "dancer") {
    g.dot(-12, -30, 12, ink);
    g.dot(-3, -23, 6, "#fff5c5");
    g.dot(-11, -23, 4, "#ffdf6b");
    g.dot(-19, -23, 5, silk);
    g.oval(-7, 1, 3, 6, gold);
  } else if (aged)
    g.paint(
      "M10 13Q15 19 21 13Q23 35 2 40Q12 32 10 13",
      "#e7e0ca",
      "#83654e",
      0.95,
    );
  else {
    g.dot(-22, -17, 6, "#f93d2b");
    g.line("M-22 -16L-24 7", gold, 2);
  }
  g.pop();
  g.push(1, -112, 1, -reach * 0.9 + step * 0.27);
  g.paint("M-14 -1Q-1 -18 9 -7L34 20L17 64 Q-12 57 -17 25Z", robe, gold, 1.5);
  g.line("M29 17L12 60", silk, 4);
  g.oval(35, 23, 9, 6, "#ffdb9e");
  g.pop();
  g.pop();
  g.pop();
}
export function fireworks(
  g: Ink,
  t: number,
  x: number,
  y: number,
  r: number,
  tint: string,
) {
  if (t < -0.56 || t > 2.15) return;
  if (t < 0) {
    const k = t * t * 2000;
    g.line(
      `M${x} ${y + k}l-15 255`,
      g.v(y + k, y + k + 255, "#fffab2", "#ffab3600"),
      4,
    );
    g.glow(x, y + k, 40, "#ffb537");
    return;
  }
  const k = 1 - Math.exp(-2.95 * t);
  g.wash(1 - ease(t, 0.45, 2.12));
  g.glow(x, y, r * 0.93, tint + (t < 0.2 ? "53" : "25"));
  for (let i = 0; i < 122; i++) {
    const a = i * 2.399,
      d = r * (0.36 + 0.64 * rnd(i)),
      cx = d * cos(a),
      cy = d * sin(a);
    g.wash(0.39 + 0.58 * sin(t * 11 + i) ** 2);
    const p: Pt[] = [];
    for (let j = 0; j < 5; j++) {
      const h = Math.max(0.01, t - j * 0.063),
        f = 1 - Math.exp(-2.95 * h);
      p.push([x + cx * f, y + cy * f + h * h * 55]);
    }
    g.path(p, undefined, i % 3 ? tint : silk, 1.2 + 2 * rnd(i + 25));
    g.dot(x + cx * k, y + cy * k + 55 * t * t, 3.2, "#fff6ad");
    g.pop();
  }
  g.pop();
}
export function bridge(g: Ink, top: number, x: number, s: number) {
  g.push(x, top, s);
  g.paint(
    "M-1480 453Q0 -438 1480 453V905H503C494 4 -494 4 -503 905H-1480Z",
    g.v(-24, 460, "#39505b", "#142634", "#0b1a2d"),
    "#dfb167",
    5,
  );
  for (let i = -19; i <= 19; i++) {
    const dx = i * 71,
      dy = 7 + dx * dx * 0.000203;
    g.push(dx, dy, 1, Math.atan(0.000406 * dx));
    g.rect(-36, -8, 73, 20, "#a6774e");
    g.rect(-36, -5, 73, 7, "#e5b667");
    g.rect(-35, 11, 70, 25, "#544445");
    g.rect(-35, 11, 3, 25, ink);
    if (i % 2 === 0) {
      g.rect(-10, -84, 21, 88, "#3e3636");
      g.rect(2, -78, 5, 78, "#f2b86a");
      g.dot(0, -87, 13, "#996340");
      g.dot(2, -91, 7, "#ffcf72");
      g.rect(0, -64, 145, 12, "#ac7244");
      g.rect(0, -62, 145, 3, gold);
    }
    g.pop();
  }
  g.line("M-519 909C-500 -50 500 -50 519 909", "#ebbc75", 8);
  g.pop();
}
export function nightTown(g: Ink, t: number, festival = false) {
  sky(g, t, festival ? "blue" : "night", 4, [1190, 312], 211, 755);
  tower(g, 1640 - t * 4, 741, 0.84, 5);
  tower(g, 500 - t * 3, 771, 0.61, 4);
  town(g, t, 750, true);
  water(g, t, 814, "#155769", "#09192c", 1190);
}
export const departure: Shot = (g, t, u) => {
  const close = 1 - ease(t, -0.17, 1.73);
  g.push(960, 540, 1 + 3.55 * close);
  g.push(-960 + 116 * close, -540 + 117 * close);
  nightTown(g, t);
  g.push(960, 540, 1.15 - 0.15 * u);
  g.push(-960, -540);
  bridge(g, 748, 919, 1.02);
  const x = 660 + 214 * ease(u, -0.14, 0.57),
    y = 744 + (x - 919) ** 2 * 0.0002;
  figure(g, x - 368, y + 51, 218, t, "#267477", 1, 1, 0.52);
  figure(g, x - 232, y + 21, 199, t + 0.5, "#bc6342", 1, 1, 0.5);
  figure(g, x - 104, y + 6, 220, t + 0.2, "#296479", 1, 1, 0.65);
  figure(g, x, y, 169, t, "#e63e27", 1, 1 - ease(u, 0.13, 0.55), 1.16);
  const j = ease(u, 0.24, 0.98);
  g.line(`M${x + 25} ${y - 87}l150 -160`, gold, 4);
  g.line(`M${x + 175} ${y - 247}l${16 * j} ${-40 + 32 * j}`, silk, 3);
  fish(
    g,
    x + 175 + 488 * j + 420 * ease(u, 0.75, 1),
    y - 304 - 231 * j + 17 * sin(t * 2),
    0.58 + j * 1.11,
    -0.04 - 0.53 * sin(j * PI) + 0.068 * cos(t * 2),
    t,
    false,
    510 * j,
  );
  g.pop();
  g.pop();
  lantern(g, 1815 - t * 14, 164, 118, t);
  g.pop();
  g.pop();
  motes(g, t, 92);
};
