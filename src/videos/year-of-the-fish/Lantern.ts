import { Ink, cos, sin, tau, mod, silk, gold, ink, rnd, mix, Pt } from "./Ink";
// The root is the bamboo spine. The caudal and ventral fins have separate delays.
export function fish(
  g: Ink,
  x: number,
  y: number,
  s: number,
  a: number,
  t: number,
  flip = false,
  trail = 0,
) {
  const wave = sin(t * 5.4);
  g.push(x, y, flip ? -s : s, a, s);
  if (trail) {
    for (let i = 0; i < 3; i++) {
      const p: Pt[] = [];
      for (let k = 0; k < 90; k++) {
        const f = k / 89;
        p.push([
          -121 - f * trail,
          18 * i +
            f * 72 * sin(t * 3.6 - f * 7 + i * 0.11) +
            90 * sin(f * 4.1 + i * 0.18) * f,
        ]);
      }
      g.path(
        p,
        undefined,
        g.lin(-170 - trail, 0, -165, 0, "#ee663000", "#ffb344c4", "#ffea99"),
        i === 1 ? 5 : 1.8,
      );
    }
  }
  g.glow(5, 5, 425, "#ff6d245c", 284);
  g.glow(26, 0, 233, "#ffab3188", 186);
  g.push(-123, 0, 1, 0.15 * wave);
  // Split silk tail with fluted rays.
  for (const side of [-1, 1]) {
    const f = sin(t * 5.4 - 0.87);
    g.push(0, 0, 1, side * (0.16 + 0.11 * f), side * (1 + 0.21 * f));
    g.paint(
      `M15 -26 C-110 -35 -73 137 -263 122 C-176 165 -130 95 -79 84 Q-134 146 -189 162 Q-26 143 25 15 Z`,
      g.lin(-55, 0, -182, 150, "#ab2025", "#fb5126", "#ff9c32", "#ef3823a8"),
      "#ffde84",
      3,
    );
    for (let j = 0; j < 11; j++) {
      const u = j / 10;
      g.line(
        `M4 ${-21 + 34 * u} C-87 ${-22 + 69 * u} -94 ${134 - 60 * u} ${-242 + 152 * u} ${126 - 37 * u}`,
        "#ffe499ae",
        1.6,
      );
    }
    g.line("M-27 6 C-132 -43 -130 139 -294 82", gold, 2.4);
    g.pop();
  }
  g.pop();
  g.push(-4, -54, 1, 0.06 * wave);
  g.paint(
    "M72 -5Q29 -86 -61 -87Q-37 -70 -63 -65Q-105 -68 -133 -58Q-110 -40 -133 -20Q-157 -2 -149 26L-99 56Z",
    g.v(-87, 5, "#fb502e", "#f29e32", "#a82220"),
    "#ffcf62",
    3,
  );
  for (let i = 0; i < 13; i++)
    g.line(
      `M${-95 + i * 12} 0q5 -48 ${-32 - i * 3} ${-46 - i * 2}`,
      "#fff1a9a0",
      2,
    );
  g.pop();
  const body =
    "M-165 -19C-113 -17 -95 -99 12 -101C103 -101 163 -51 179 -12Q181 -4 169 0Q183 5 174 16C138 83 63 107 -9 93C-87 78 -106 24 -165 24Z";
  g.paint(
    body,
    g.v(-91, 103, "#d91f25", "#ff5528", "#ffab38", "#ffe67f", "#ffb645"),
    "#ffcd72",
    5,
  );
  g.push();
  g.clip(body);
  g.glow(24, 16, 145, "#fff896b3");
  for (let i = -4; i <= 4; i++) {
    const x = i * 37;
    g.line(`M${x} -111q${x * 0.53 - 48} 109 0 218`, "#aa25294d", 5);
    g.line(`M${x + 4} -111q${x * 0.53 - 48} 109 0 218`, "#ffeaba6f", 2);
  }
  for (let row = -3; row <= 3; row++)
    for (let j = 4; j >= 0; j--) {
      const k = 42 - (row % 2 === 0 ? 12 : 0) - j * 36,
        dy = 29 * row;
      g.push(k, dy, 1, 0.046 * row);
      g.paint(
        "M19 -17 Q-32 -11 -3 16 Q10 21 23 12",
        row > 1 ? "#ffd05a8f" : g.lin(-13, 0, 20, 0, "#d33b23ab", "#ec572e4d"),
        "#ffe28a",
        2.8,
      );
      g.line("M18 -10Q-15 -5 6 10", "#ffeb9d", 1.8);
      g.dot(13, 1, 3, "#fff1a2");
      g.pop();
    }
  g.paint(
    "M90 -94 Q6 -60 36 1 Q86 45 37 103 L235 109L244 -78Z",
    g.v(-72, 100, "#e82e23", "#ff6525", "#ffbf39", "#ffea86"),
    "#fff499",
    4,
  );
  g.line("M78 -95Q-6 -59 24 4Q74 44 23 104", "#bd3020", 3);
  g.line("M171 1 Q134 18 118 11 Q107 5 115 4", "#8a251f", 4);
  g.line(
    "M92 22C60 15 59 66 95 60C137 53 94 19 85 40Q83 54 98 47M76 67Q61 82 39 71",
    "#fff8b4",
    4,
  );
  g.dot(147, -24, 5, ink);
  g.pop();
  g.dot(104, -31, 33, "#b2241e");
  g.dot(104, -31, 29, "#ffec97");
  g.dot(107, -32, 22, "#092837");
  g.dot(115, -41, 8, "#ffffdd");
  g.dot(99, -20, 3, "#fffdfa");
  g.line("M61 -46Q85 -88 121 -70M11 -85Q46 -83 57 -76", "#fff8bc", 3.5);
  g.push(24, 21, 1, 0.22 * wave);
  g.paint(
    "M0 0Q-103 -7 -146 98Q-43 71 -53 93Q18 62 0 0Z",
    g.v(0, 98, "#bb271b", "#fb4322", "#ff952b"),
    "#ffe582",
    3,
  );
  for (let i = 0; i < 7; i++)
    g.line(
      `M-6 ${7 + 4 * i} Q${-70 + 8 * i} ${22 + 7 * i} ${-124 + 15 * i} ${86 - 5 * i}`,
      "#ffdb79",
      2.5,
    );
  g.pop();
  g.line(
    `M157 9Q199 -3 215 ${31 + wave * 8}T173 64 Q168 49 180 50`,
    "#ffdf73",
    3,
  );
  g.push(62, 89, 1, 0.32 + 0.14 * sin(t * 4));
  g.line("M0 0V43", gold, 3);
  g.dot(0, 23, 7, "#e34224");
  g.dot(0, 39, 7, "#ffdf75");
  g.paint("M0 43L12 85L-14 85Z", "#fc4724", gold, 1);
  g.pop();
  g.glow(28, 12, 118, "#ffff9059");
  g.pop();
}
export function lantern(
  g: Ink,
  x: number,
  y: number,
  r: number,
  t: number,
  round = 1,
) {
  g.push(x, y, r / 85, 0.055 * sin(2.1 * t + x * 0.002));
  g.glow(0, 4, 236, "#fe71275e");
  g.rect(-2, -1500, 4, 1500, "#482631");
  g.line("M0 42L0 110", gold, 3);
  g.dot(0, 102, 10, gold);
  for (let i = -4; i <= 4; i++)
    g.line(
      `M${i} 111l${2 * i - 6 * sin(t * 3)} 56`,
      i % 2 === 0 ? "#d43324" : "#ef6425",
      3,
    );
  g.push(0, 0, 1, 0, round);
  g.oval(
    0,
    0,
    86,
    70,
    g.rad(0, 2, 87, "#fff8ac", "#ffb430", "#fa4b20", "#ad1822"),
    "#f59f4e",
    3,
  );
  for (let i = 1; i < 6; i++)
    g.oval(0, 0, i * 14, 70, undefined, "#9f1b1859", 2);
  g.pop();
  for (const i of [-1, 1]) {
    g.rect(-37, i * 68 * round - 6, 74, 12, "#8b2721");
    g.rect(-34, i * 68 * round - 5, 68, 4, "#ffb153");
  }
  g.glow(0, 0, 118, "#ffcf4c6a");
  g.pop();
}
export function flower(
  g: Ink,
  x: number,
  y: number,
  r: number,
  a: number,
  petal = "#fff4d9",
  heart = "#f49c65",
  n = 5,
  lit = n,
) {
  g.push(x, y, r / 60, a);
  for (let i = 0; i < n; i++) {
    g.push(0, 0, 1, (i * tau) / n);
    g.paint(
      "M0 1C-49 -22 -21 -70 0 -53C22 -68 47 -27 0 1",
      i < lit ? g.v(-58, 2, petal, petal, heart) : "#fff2ce28",
      lit === n ? "#fff3cb93" : "#a73222",
      lit === n ? 1 : 2.6,
    );
    if (i < lit) g.line("M0 -8L-4 -35M2 -12L9 -29", "#b533323b", 1.4);
    g.pop();
  }
  for (let i = 0; i < 15; i++) {
    const k = i * 2.4,
      l = 11 + 9 * rnd(i);
    g.path(
      [
        [0, 0],
        [l * sin(k), l * cos(k)],
      ],
      undefined,
      "#b76a26",
      1.25,
    );
    g.dot(l * sin(k), l * cos(k), 2.5, "#ffd96b");
  }
  g.dot(0, 0, 6, "#f5ab28");
  g.pop();
}
export function bloom(
  g: Ink,
  x: number,
  y: number,
  r: number,
  t: number,
  f = "#f65a46",
) {
  g.push(x, y, r / 100);
  for (let row = 0; row < 3; row++)
    for (let j = 0; j < 12; j++) {
      const a = (j / 12) * tau + 0.18 * row,
        d = 0.95 - 0.24 * row;
      g.push(0, 0, d, a + 0.06 * sin(1.7 * t + j));
      g.paint(
        "M0 3Q-53 -54 -21 -86Q-6 -80 1 -99Q9 -84 20 -89Q45 -47 0 3",
        g.v(-100, 10, "#ffe2a9", f, "#b03629"),
        "#ffe1b0",
        1.3,
      );
      g.line("M0 -10Q-9 -63 0 -88", "#ffe3ba89", 1.1);
      g.pop();
    }
  flower(g, 0, 0, 18, 0, gold, "#da5b23");
  g.pop();
}
export function branch(
  g: Ink,
  x: number,
  y: number,
  s: number,
  a: number,
  t: number,
  f: string,
  seed = 0,
  reverse = false,
) {
  g.push(x, y, reverse ? -s : s, a, s);
  function twig(length: number, w: number, l: number, k: number) {
    const m = sin(7 * k) * 0.19;
    const dx = length * cos(m),
      dy = length * sin(m);
    g.paint(
      `M0 ${w}Q${0.62 * dx} ${dy + w * 0.85 + 11} ${dx} ${dy + w * 0.52}L${dx} ${dy - w * 0.69} Q${0.54 * dx} ${dy - w + 12} 0 ${-w}Z`,
      "#39282a",
      "#8f6142",
      0.9,
    );
    g.line(
      `M0 ${-w}Q${0.54 * dx} ${dy - w + 9} ${dx} ${dy - w * 0.7}`,
      "#c08755",
      1.3,
    );
    g.push(dx, dy, 1, m + 0.018 * sin(t * 2 + k));
    if (l > 0) {
      g.push(0, 0, 1, 0.35 + rnd(k) * 0.5);
      twig(length * 0.73, w * 0.64, l - 1, k * 2 + 1);
      g.pop();
      g.push(0, 0, 1, -0.53 - rnd(2 * k) * 0.45);
      twig(length * 0.76, w * 0.56, l - 1, k * 2 + 2);
      g.pop();
    }
    if (l < 3) {
      const z = 13 + rnd(k) * 22;
      g.oval(-22, 3, z * 0.9, z * 0.26, "#294941", gold, 0.7, 0.65);
      flower(g, 0, 0, z, 4 * k, f, "#c42938");
      flower(g, -37, -14, z * 0.58, 2 * k, f, "#e57453");
      g.dot(20, -14, 6, "#e74632");
      g.dot(-37, 3, 7, "#e5755e");
    }
    g.pop();
  }
  twig(237, 25, 4, seed + 61);
  g.pop();
}
export function drift(
  g: Ink,
  t: number,
  amount = 60,
  f = "#ffd6c4",
  speed = 1,
) {
  for (let i = 0; i < amount; i++) {
    const z = 0.23 + rnd(i + 325);
    const x =
      mod(
        rnd(i + 595) * 2421 - 161 * t * z * speed + 43 * sin(i + 2 * t),
        2220,
      ) - 150;
    const y =
      mod(
        rnd(i + 994) * 1400 + 138 * t * z * speed + 45 * cos(t * 1.76 + i),
        1390,
      ) - 123;
    g.push(x, y, z, 2 * t + i, z * (0.21 + 0.78 * Math.abs(cos(t * 2.8 + i))));
    g.paint(
      "M-16 -3Q-6 -13 16 0Q2 16 -17 6L-13 1Z",
      g.lin(-16, 0, 16, 0, f, "#e3644b"),
    );
    g.pop();
  }
}
export function bird(
  g: Ink,
  x: number,
  y: number,
  s: number,
  t: number,
  col = ink,
  pied = false,
) {
  const h = sin(t * 7);
  g.push(x, y, s, -0.12);
  g.paint(
    `M8 -5 Q-5 ${-15 - 27 * h} -40 ${-15 - 45 * h} Q-19 ${-4 - 23 * h} -10 5`,
    col,
  );
  g.paint(
    "M-31 1L-71 -9L-25 12Q0 16 18 1Q21 -5 31 -6L20 -8Q17 -18 4 -10Q-10 -2 -27 2L-71 17L-20 8Z",
    col,
  );
  if (pied) g.paint("M-19 8Q4 3 14 3Q-3 17 -19 8", silk);
  g.paint(
    `M5 -3 Q-9 ${mix(-29, 40, (h + 1) * 0.5)} -43 ${61 * h + 5} Q-16 ${21 * h + 5} -8 8`,
    col,
  );
  if (pied) g.line(`M-6 1l-10 ${h * 15}`, silk, 3);
  g.pop();
}
