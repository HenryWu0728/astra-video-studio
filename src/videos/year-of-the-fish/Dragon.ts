import {
  Ink,
  Shot,
  cloud,
  sin,
  cos,
  rnd,
  silk,
  gold,
  ink,
  sky,
  motes,
  ease,
  Pt,
} from "./Ink";
import { fish } from "./Lantern";
// Profile of a painted festival dragon. The same carved head rides the racing prow.
export function dragon(
  g: Ink,
  x: number,
  y: number,
  s: number,
  a: number,
  t: number,
  flip = false,
  boat = false,
) {
  g.push(x, y, flip ? -s : s, a, s);
  const teal = boat ? "#b42923" : "#136069",
    pale = boat ? "#f46827" : "#2ab193";
  const horn =
    "M-42 -83Q-137 -131 -235 -119Q-207 -136 -160 -141Q-220 -183 -250 -243Q-193 -189 -147 -175Q-166 -210 -151 -250 Q-139 -182 -100 -160Q-109 -206 -82 -219Q-92 -147 -21 -128Z";
  g.push(69, -2, 0.87, 0.11);
  g.paint(horn, "#d7903e", "#fff1ba", 3);
  g.pop();
  for (let j = 0; j < 12; j++) {
    const y = (j - 6) * 29 - 19;
    g.push(
      -73,
      y * 0.68,
      1,
      -y * 0.004 + (boat ? 0 : 0.13 * sin(t * 3 - j * 0.5)),
    );
    const k = 184 + rnd(j + 32) * 124;
    g.paint(
      `M35 -47C-53 -92 -110 65 ${-k} -13 Q-147 51 -125 12Q-171 70 -94 43 Q-61 22 29 42Z`,
      g.lin(-k, 0, 0, 0, "#f9c76c", j % 2 ? "#ee6232" : "#aa2924", "#792132"),
      "#ffe395",
      3,
    );
    g.line(`M-6 -18Q-78 4 ${-k * 0.67} 12`, "#ffc772", 2.4);
    g.pop();
  }
  g.paint(
    horn,
    g.v(-240, -76, "#fff2be", "#efa644", "#b64828"),
    "#ffedaf",
    3.5,
  );
  g.line("M-46 -111Q-139 -147 -208 -203M-100 -135L-172 -151", "#ffed96", 3);
  g.paint(
    "M-78 -59Q-116 -123 -205 -97L-157 -86L-174 -66L-68 -15Z",
    teal,
    gold,
    4,
  );
  g.paint(
    "M-130 4C-131 -120 -13 -154 61 -82L108 -38Q145 -29 177 -42Q207 -57 225 -31C238 2 203 27 165 33L56 56L145 110Q151 95 180 103L220 119Q134 161 48 111L-66 86Q-140 65 -130 4",
    g.v(-115, 110, pale, teal, "#163649"),
    "#ffe070",
    5,
  );
  g.paint(
    "M218 7Q130 13 77 36Q44 32 47 51Q85 118 193 114Q123 86 95 54L207 25Z",
    "#631527",
    "#e63824",
    7,
  );
  g.paint(
    "M72 47Q116 56 139 63T234 41Q190 102 146 93Q105 91 72 47",
    "#ef4936",
    "#ffbe67",
    2,
  );
  for (let j = 0; j < 7; j++) {
    const q = 92 + j * 17,
      v = 29 - j * 3;
    g.paint(`M${q} ${v}l13 -3l-6 ${j === 5 ? 40 : 17}Z`, silk);
  }
  g.line("M202 14Q133 13 71 37Q18 48 26 16Q37 0 51 15", "#fe9f35", 11);
  g.line("M202 14Q133 13 71 37Q18 48 26 16Q37 0 51 15", "#ffe890", 3);
  g.dot(15, -37, 41, "#dd4923");
  g.dot(18, -37, 33, silk);
  g.dot(28, -37, 24, ink);
  g.dot(35, -45, 8, "#fff5bc");
  g.paint(
    "M-69 -39Q-60 -93 -96 -125Q-25 -126 9 -84Q16 -101 12 -114Q67 -86 83 -49Q55 -69 30 -64Q-30 -87 -69 -39Z",
    "#eb5625",
    "#ffcb55",
    5,
  );
  g.paint(
    "M160 -33Q164 -87 193 -64Q221 -42 211 -17Q198 -44 186 -20Q181 -10 160 -33",
    pale,
    gold,
    4,
  );
  g.oval(192, -36, 11, 9, ink);
  for (let j = 0; j < 5; j++) {
    g.push(-91 + j * 5, -62 + j * 31, 1, 0.8);
    g.paint("M-21 0Q0 47 21 0Q0 18 -21 0", pale, gold, 2);
    g.pop();
  }
  g.line(
    "M-26 -17Q-71 -4 -40 28Q-17 51 -6 19Q-3 -1 -28 11Q-39 21 -24 24 M-61 42Q-10 98 50 86",
    gold,
    4,
  );
  for (let j = 0; j < 7; j++) {
    g.push(45 + j * 11, 103 + j * 4, 1, 0.32 + 0.09 * sin(t * 3 - j));
    g.paint(
      `M-18 0 Q21 26 -24 ${105 + 34 * cos(j)} Q33 61 18 -4`,
      "#ee9636",
      "#ffdc79",
      2,
    );
    g.pop();
  }
  for (let j = 0; j < 2; j++) {
    g.line(
      `M188 -7 C319 ${-45 - 149 * j} 224 ${-192 + j * 298} 80 ${-143 + j * 361} S-266 ${-303 + j * 542 + sin(3 * t) * 44} -324 ${-234 + j * 442}`,
      j ? gold : "#fdedb0",
      4,
    );
  }
  g.pop();
}
export const awakening: Shot = (g, t, u) => {
  sky(g, t, "jade", 137, [1278, 314], 218);
  const v = ease(u, -0.12, 0.87);
  const x = 1248 - 88 * v,
    y = 837 - 512 * v + 16 * sin(t * 2);
  const pts: Pt[] = [];
  for (let j = 0; j < 90; j++) {
    const f = j / 89;
    pts.push([
      x + f * 1030 + sin(f * 10) * 154,
      y + f * 735 + 51 * sin(f * 11 + t),
    ]);
  }
  g.path(pts, undefined, "#efbc59", 218);
  g.path(pts, undefined, "#104b55", 210);
  for (let j = 2; j < 64; j++) {
    const [x, y] = pts[j];
    g.push(x, y, 1, Math.atan2(y - pts[j - 1][1], x - pts[j - 1][0]));
    for (let k = -2; k <= 2; k++)
      g.oval(
        0,
        k * 35,
        35,
        23,
        k === -2 ? "#fca039" : k === -1 ? "#479a80" : "#206868",
        "#ffdc85",
        2.4,
      );
    g.pop();
  }
  dragon(g, x, y, 1.13 + v * 0.19, 0.42 - v * 0.36, t, true);
  for (let i = 0; i < 8; i++) {
    g.push(
      120 + i * 345 - 80 * t,
      981 - 262 * rnd(i + 676) + 120 * v,
      2.36 + i * 0.26,
    );
    g.paint(cloud, i % 2 ? "#d0c992" : "#ffdf9e", silk, 1);
    g.pop();
  }
  fish(
    g,
    100 + 666 * ease(u, -0.3, 1.1),
    699 - 142 * v + 23 * cos(t * 3),
    0.605,
    -0.39 + 0.1 * cos(2 * t),
    t,
    false,
    410,
  );
  motes(g, t, 113, "#ffebad", 150, 55);
};
