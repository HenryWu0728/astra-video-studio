import {
  Ink,
  Shot,
  PI,
  tau,
  silk,
  gold,
  ink,
  sin,
  cos,
  rnd,
  mod,
  sky,
  ease,
  motes,
} from "./Ink";
import { flower, fish, lantern } from "./Lantern";
import { bridge, fireworks, nightTown, figure, tower, town } from "./Town";

function fringe(g: Ink, x: number, y: number, r: number, n: number, t: number) {
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n;
    g.push(x + r * cos(a), y + r * sin(a), r / 130, a + 0.061 * sin(t * 8 + i));
    g.paint(
      "M-15 -30C-2 -48 38 -10 46 -32Q64 19 0 27L-36 6Z",
      g.lin(0, -28, 39, 21, "#f1a058", "#fff1c0", "#ffe6ad"),
      "#b33f22",
      2.7,
    );
    g.line("M-8 -17Q14 1 36 -10", "#f4bc6d", 3);
    g.pop();
  }
}
function lionHead(g: Ink, t: number, k: number) {
  g.glow(0, -33, 641, "#ffc6397e");
  const jaw = 85 * ease(0.5 + 0.5 * sin(t * 4 * PI - 1), 0.2, 0.88);
  g.push(0, 156 + jaw * 0.71, 1, sin(t * 4) * 0.044);
  for (let j = -13; j <= 13; j++) {
    const v = 44 * sin(t * 8 + j * 0.2);
    g.push(j * 12, 69, 1, (-0.003 * j * v) / 14 + 0.08 * sin(t * 6 + j * 0.05));
    g.paint(
      `M-12 0 Q${v} 121 ${v - 8 + 4 * j} ${157 + 74 * cos(j * 0.16)} Q${44 + v} 106 13 -2Z`,
      j % 2 ? "#ffebaf" : "#e39b46",
      silk,
      2,
    );
    g.pop();
  }
  g.oval(0, 37, 183, 92, "#c92824", gold, 12);
  g.oval(0, 24, 147, 47, "#411728", silk, 15);
  g.pop();
  g.oval(
    0,
    -59,
    322,
    292,
    g.v(-295, 212, "#a41821", "#db311e", "#9c151b"),
    gold,
    10,
  );
  for (const side of [-1, 1]) {
    g.push(0, 0, side, 0, 1);
    g.push(225, -228, 1, 0.32 + 0.29 * sin(t * 7.5));
    fringe(g, 0, 0, 90, 17, t);
    g.oval(2, 0, 84, 93, "#e64b22", gold, 7);
    g.oval(0, -6, 47, 66, ink, "#ffca69", 7);
    flower(g, 0, 0, 39, t * 0.23, "#ef4634", gold);
    g.pop();
    fringe(g, 255, 54, 82, 16, t);
    g.oval(249, 44, 78, 73, "#e54427", gold, 6);
    g.line(
      "M205 42C218 -14 306 -7 289 60Q267 97 238 64Q229 33 257 24Q281 30 258 47",
      "#ffdf79",
      9,
    );
    g.push(146, -67, 1, -0.092 - 0.088 * sin(t * 5));
    fringe(g, 0, 0, 132, 25, t);
    g.dot(0, 0, 136, "#a72222");
    g.dot(0, 0, 127, gold);
    g.oval(0, 0, 117, 117, "#1a3538", "#12242f", 6);
    g.oval(0, 0, 106, 105, "#ff4526", gold, 7);
    const blink = 1 - 0.99 * ease(k, 0.78, 1);
    g.push(0, 0, 1, 0, blink);
    g.dot(0, 0, 94, "#fff7d7");
    g.dot(-12 + 8 * sin(4 * t) * side, 5, 80, "#113544");
    g.oval(-12, 5, 64, 64, "#101d2a", "#37948a", 11);
    g.dot(9, -28, 26, "#fffde4");
    g.dot(-35, 43, 10, gold);
    g.pop();
    if (k > 0.78) g.line("M-92 3Q0 26 92 -1", ink, 14 * (1 - blink));
    g.pop();
    g.paint(
      "M20 -162Q44 -269 148 -225Q231 -201 309 -252Q284 -190 243 -183Q272 -168 300 -184Q255 -134 168 -171Q75 -222 20 -162",
      silk,
      "#fcba58",
      6,
    );
    g.pop();
  }
  g.paint(
    "M0 -262Q-74 -308 -7 -411Q13 -349 44 -332Q83 -290 0 -262Z",
    "#31947c",
    gold,
    7,
  );
  g.dot(0, -271, 68, "#a92321");
  g.dot(0, -271, 57, gold);
  g.dot(0, -271, 45, "#ed4d29");
  flower(g, 0, -271, 36, t * 0.45, silk, gold, 8);
  g.oval(0, 116, 194, 86, "#dc3022", gold, 9);
  for (const side of [-1, 1]) {
    g.push(0, 0, side, 0, 1);
    g.paint(
      "M-8 115Q59 29 130 84Q169 125 232 83Q224 130 177 146Q208 151 244 125Q208 192 124 166Q48 197 -8 119",
      silk,
      "#e58b37",
      6,
    );
    g.line("M25 119Q73 82 127 138Q155 153 183 135", "#e8a650", 5);
    g.pop();
  }
  g.oval(0, 60, 103, 67, g.v(4, 123, "#e94024", "#8c1c21"), gold, 6);
  for (const i of [-1, 1]) {
    g.oval(43 * i, 62, 29, 22, ink, "#f57b32", 6, -0.32 * i);
    g.dot(52 * i, 52, 7, silk);
  }
  for (const [x, y] of [
    [0, -148],
    [0, 175],
  ]) {
    g.dot(x, y, 24, gold);
    g.dot(x, y, 14, "#e52c14");
  }
}
export const lion: Shot = (g, t, u) => {
  sky(g, t, "flame", 834, [1312, 311], 254, 776);
  tower(g, 1647 - t * 9, 795, 0.88, 5);
  town(g, t, 851);
  g.fill(g.v(0, 1080, "#750f243b", "#fa391231", "#1d112a8a"));
  for (let j = 0; j < 4; j++)
    lantern(g, 97 + j * 525 + 77 * cos(j), 125 + 93 * sin(j * 13), 74, t);
  const k = ease(u, 0.03, 0.46),
    jump = Math.pow(0.5 + 0.5 * cos(t * tau), 2.4);
  const x = 1225 + 145 * sin(t * 2.12) * k,
    y = 631 - 98 * jump + 37 * sin(t * 4 * PI);
  const z = 1.47 - 0.67 * k + 0.25 * ease(u, 0.73, 0.93);
  g.push(x, y, z);
  g.paint(
    "M-201 126Q-336 494 -175 891L852 862Q811 74 267 237L135 99Z",
    g.v(124, 634, "#8a1622", "#e3301c", "#9c1424"),
    gold,
    11,
  );
  for (let i = 0; i < 6; i++) {
    g.push(
      724 - i * 128,
      345 + 41 * cos(6 * t - i) - 48 * i * 0.3,
      1,
      0.14 * i - 0.22,
    );
    g.paint(
      "M-196 41 Q-124 -109 -6 -96 Q148 -77 139 193Q72 146 46 201Q-1 171 -88 220Z",
      g.v(-88, 188, "#f44923", "#9f151e"),
      gold,
      9,
    );
    g.line("M-115 -67Q23 -95 86 58Q37 19 -4 58T-48 121", gold, 9);
    for (let j = 0; j < 11; j++) {
      g.push(
        -120 + j * 22,
        121 + 37 * sin(0.77 * j + 2.9),
        1,
        0.15 * sin(t * 7 + j),
      );
      g.paint(
        "M-15 0Q-5 29 -23 70Q-1 61 13 73Q32 15 19 -12",
        silk,
        "#df8b35",
        3,
      );
      g.pop();
    }
    g.pop();
  }
  g.pop();
  g.push(x, y, z, 0.175 * sin(3.11 * t) + 0.047 * sin(t * 14));
  lionHead(g, t, Math.max(0, cos(t * 4.21)));
  g.pop();
  motes(g, t, 291, "#ffd366", 163, -272);
  for (let j = 0; j < 110; j++) {
    g.push(
      mod(rnd(j + 957) * 2100 + 166 * t, 2100) - 50,
      mod(rnd(j + 81) * 1650 + 380 * t, 1588) - 252,
      1,
      j + t * 4,
    );
    g.rect(-13, -5, 28, 9, j % 2 ? "#ed2821" : "#ffd264");
    g.pop();
  }
};
export const home: Shot = (g, t) => {
  nightTown(g, t, true);
  for (const [i, at] of [
    0.5, 1.55, 3.2, 4.6, 6.25, 7.38, 9.23, 10.56,
  ].entries()) {
    fireworks(
      g,
      t - at,
      [1512, 731, 1002, 1593, 826, 1571, 1144, 1615][i],
      199 + rnd(i) * 194,
      194 + rnd(i + 436) * 178,
      i % 2 ? "#ffb851" : "#ffe089",
    );
  }
  const end = ease(t, 3.9, 9.98);
  for (let i = 0; i < 19; i++) {
    const s = 0.25 + rnd(i + 264) * 0.28;
    const h = rnd(i + 612) * 459;
    const x = mod(2668 * rnd(i + 132) + t * (201 + s * 160), 2668) - 290;
    const recede = ease(t, 3.5 + rnd(i), 5.63 + rnd(i) * 0.7);
    if (recede >= 1) continue;
    const y =
      477 +
      h +
      113 * sin(i * 5 + t * 1.32) -
      226 * sin(0.27 * t) -
      recede * 635;
    g.wash(
      (1 - recede ** 3) *
        0.93 *
        (1 - (1 - ease(x, 426, 650)) * (1 - ease(y, 474, 681))),
    );
    fish(
      g,
      x,
      y,
      s * (1 - 0.84 * recede),
      0.26 * cos(i * 5 + t * 1.32) - 0.69 * recede,
      t + i,
      false,
      329,
    );
    g.pop();
  }
  const y = 783 + 111 * end,
    tx = 1008 + 165 * end;
  bridge(g, y, tx, 1.23);
  for (let i = 0; i < 17; i++) {
    const side = i < 9 ? -1 : 1;
    const x =
      tx +
      side * (207 + 142 * (i < 9 ? 8 - i : i - 9)) +
      47 * sin(0.43 * t + i * 0.09);
    if (x > 2060 || x < -170) continue;
    g.push();
    const yy = y + 0.000171 * (x - tx) ** 2;
    figure(
      g,
      x,
      yy,
      149 + 54 * rnd(i + 342),
      t + i,
      ["#25786f", "#b45025", "#b6272e", "#3f6285", "#7a3922"][i % 5],
      1,
      1,
      0.75,
      ["scholar", "adult", "child", "adult", "elder"][i % 5],
    );
    const r = 26 + 14 * rnd(i + 231);
    g.line(`M${x + 28} ${yy - 91}l46 -96`, gold, 3);
    g.push(x + 74, yy - 203 + 9 * cos(t * 3 + i), r / 85);
    g.clip("M-150 -72H150V210H-150Z");
    lantern(g, 0, 0, 85, t);
    g.pop();
    g.pop();
  }
  const height = 201 + 55 * end;
  figure(g, tx, y - 3, height, t, "#ef3324", 1, 0, 0.93 + 0.21 * end, "child");
  const tipX = tx + 157 + 54 * end,
    tipY = y - 233 - 111 * end;
  g.line(`M${tx + 33} ${y - 117 - 30 * end}L${tipX} ${tipY}`, gold, 6);
  const fly = ease(t, 1.3, 6.13),
    land = ease(t, 7.96, 10.46);
  const x =
    -454 + (tipX + 618) * fly + 28 * sin(t * 1.54) * (1 - land) - 164 * land;
  const Y =
    825 -
    457 * fly +
    46 * sin(t * 2.2) * (1 - land) +
    (tipY - 107 - 368) * land;
  const size = 0.85 + 0.51 * fly - 0.5 * land;
  g.line(`M${tipX} ${tipY}l0 ${-38 * land}`, gold, 4);
  g.wash(0.1 + 0.6 * land);
  g.glow(tipX, tipY - 70, 256, "#ffba38a0");
  g.pop();
  if (t > 4.8) {
    g.wash(ease(t, 4.8, 6.3));
    g.glow(474, 344, 866, "#030d29d8", 605);
    g.pop();
  }
  fish(
    g,
    x,
    Y,
    size,
    -0.15 + 0.17 * cos(t * 2.2) * (1 - land) + 0.13 * land,
    t,
    false,
    620 * (1 - ease(t, 4.1, 5.95)),
  );
  motes(g, t, 151, "#ffd77d", 42, 47);
};
