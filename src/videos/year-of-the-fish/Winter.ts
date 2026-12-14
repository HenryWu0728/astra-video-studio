import {
  Ink,
  Pt,
  Shot,
  PI,
  sky,
  water,
  sin,
  cos,
  rnd,
  mod,
  gold,
  ink,
  silk,
  motes,
  ease,
  hill,
} from "./Ink";
import { fish, bird, branch, flower, drift, lantern } from "./Lantern";
import { figure, tower, roof } from "./Town";
import { garment } from "./Autumn";

function snow(g: Ink, t: number, n = 481) {
  for (let i = 0; i < n; i++) {
    const d = rnd(i + 818);
    g.wash(0.3 + d * 0.62);
    const x =
        mod(2030 * rnd(i) + 151 * t * d + 29 * sin(i + 1.34 * t), 2120) - 87,
      y = mod(rnd(i + 99) * 1224 + 212 * t * (d + 0.19), 1190) - 70;
    g.dot(x, y, 1 + 3.5 * d, silk);
    if (i % 9 === 0) g.glow(x, y, 4 + 8 * d, "#ffffee8c");
    g.pop();
  }
}
export const fold: Shot = (g, t, u) => {
  g.fill(g.lin(1414, 0, 125, 1019, "#122439", "#423039", "#9b5032"));
  for (let j = 0; j < 109; j++) {
    const x = rnd(j + 227) * 1920,
      y = mod(1270 * rnd(j + 91) - 94 * t, 1251) - 64;
    g.push(x, y, 1 + rnd(j), j + t);
    g.rect(-6, -3, 12, 6, j % 2 ? "#ffe0b458" : "#e3783ac9");
    g.pop();
  }
  for (let i = 0; i < 3; i++) {
    g.push(
      736 + 22 * t,
      135 + 27 * i,
      1.81 - 0.11 * i,
      -0.18 + 0.033 * i + 0.29 * ease(u, 0.47, 1),
    );
    g.alpha(0.52 + 0.23 * i);
    g.push(0, 0, 0.11 + 0.89 * ease(u, 0.02 + i * 0.065, 0.69), 0, 1);
    garment(g, 0, 0, 1, 0, t, false);
    g.line(
      "M0 64L-1 352M-105 24L-104 345M110 23L103 339M-222 191L212 192",
      "#fff5da8f",
      1.8,
    );
    g.pop();
    g.pop();
  }
  g.glow(842, 648, 461, "#ffb85545");
  branch(g, 1942, 1101, 1.14, -2.42, t, "#ffc89e", 5);
  motes(g, t, 102, "#ffe6ca", 88, 177);
};
export const prayer: Shot = (g, t, u) => {
  sky(g, t, "blue", 216, [1320, 252], 155, 833);
  hill(g, 1271, 799, 628, 198, 78, "#164452", "#112a36", 1);
  tower(g, 1285, 717, 0.9, 4);
  tower(g, 922, 747, 0.56, 3);
  tower(g, 1661, 736, 0.45, 3);
  water(g, t, 756, "#224258", "#081326", 1282);
  for (let i = 0; i < 61; i++) {
    const a = 6 * i,
      w = 30 + 57 * cos(i * 0.15);
    g.oval(
      1271 + sin(4 * t + i) * 22,
      769 + a,
      Math.abs(w),
      1 + 2 * rnd(i),
      "#eda644a9",
    );
  }
  g.push(-132 * u, 0);
  hill(g, 516, 1261, 563, 388, 33, "#183335", "#0a222c");
  figure(g, 643, 909, 212, t, "#99573d", 1, 0, 1.19);
  g.pop();
  for (let j = 0; j < 6; j++) {
    const k = mod(t * 0.44 + j / 6);
    g.wash(1 - k);
    g.oval(1215, 931, 751 * k, 162 * k, undefined, "#f4e7bf", 2);
    g.pop();
  }
  fish(
    g,
    203 + 1653 * u,
    859 + 92 * sin(t * 2),
    0.59,
    -0.21 * cos(t * 2),
    t,
    false,
    617,
  );
  motes(g, t, 118, "#ffcf8b");
};
export const nine: Shot = (g, t, u) => {
  g.fill(g.v(0, 1080, "#ead8b9", "#fff1d6", "#f4d6ae"));
  for (let j = 0; j < 6; j++) {
    const x = 1920 * rnd(j + 783);
    g.wash(0.31);
    hill(g, x, 1250, 610, 289 + 236 * rnd(j), j + 21, "#9fafa1", "#ece2c2");
    g.pop();
  }
  g.push(850, 547, 1.07 - 0.12 * u, -0.051);
  g.oval(0, 0, 427, 427, undefined, "#c78356", 1.9);
  g.oval(0, 0, 437, 437, undefined, "#c78356", 5);
  g.paint(
    "M-511 575Q-319 198 -106 141L-38 70Q-16 -77 87 -124Q222 -188 245 -279Q239 -176 135 -131Q-4 -48 -9 98Q-64 155 -113 174Q-278 267 -396 550Z",
    "#503131",
  );
  for (let i = 0; i < 9; i++) {
    const x = [-282, -175, -57, 72, 201, 288, 167, -43, -213][i],
      y = [122, 3, -139, -272, -159, -18, 143, 254, -214][i];
    g.path(
      [
        [-168, 202],
        [x * 0.69 - 45, y * 0.52 + 40],
        [x - 13, y + 27],
        [x, y],
      ],
      undefined,
      "#563231",
      8,
    );
    for (let j = 0; j < 11; j++)
      g.dot(
        x + 71 * cos(j * 2.4),
        y + 71 * sin(j * 2.4),
        2 + rnd(j + 45) * 4,
        "#b14b31",
      );
  }
  for (let i = 0; i < 9; i++) {
    const x = [-282, -175, -57, 72, 201, 288, 167, -43, -213][i],
      y = [122, 3, -139, -272, -159, -18, 143, 254, -214][i];
    flower(
      g,
      x,
      y,
      66,
      i * 0.6,
      "#c62724",
      "#ec5131",
      9,
      Math.floor(81 * ease(u, -0.04, 0.89)) - 9 * i,
    );
  }
  g.pop();
  drift(g, t, 26, "#e54c34", 0.7);
  snow(g, t, 101);
};
function steam(g: Ink, x: number, y: number, z: number, t: number) {
  g.push(x, y, z);
  for (let j = 0; j < 6; j++) {
    const p: Pt[] = [];
    for (let k = 0; k < 44; k++) {
      const h = k * 9;
      p.push([
        62 * j -
          184 +
          36 * cos(h * 0.024 + j - t * 2.55) +
          0.27 * h * sin(h * 0.01 + t * 2.1),
        -h,
      ]);
    }
    g.path(
      p,
      undefined,
      g.v(0, -396, "#fff0c251", "#f7eac33c", "#ffebba00"),
      11 + j * 3,
    );
  }
  g.pop();
}
function kitchenWall(g: Ink, t: number) {
  g.fill(g.lin(0, 348, 1920, 696, "#211d2d", "#713a2b", "#231728"));
  for (let i = 0; i < 18; i++) g.rect(i * 116 - 22, 0, 4, 995, "#2a182542");
  for (let i = 0; i < 18; i++)
    g.rect(
      0,
      675 + i * 37,
      1920,
      36,
      g.v(675 + i * 37, 709 + i * 37, "#5c2827", "#8a4133"),
    );
  g.glow(1040, 692, 813, "#f87a2766");
  motes(g, t, 36, gold, 25, 66);
}
export const porridge: Shot = (g, t, u) => {
  kitchenWall(g, t);
  g.push(1155, 548, 1.05 + 0.13 * u, -0.06 + 0.13 * u);
  g.oval(18, 229, 518, 167, "#2c1521a7");
  g.paint(
    "M-442 0Q-384 347 -139 361H139Q384 347 442 0Z",
    g.lin(-380, 36, 412, 82, "#45928c", "#77bfb3", "#57a397", "#184b53"),
    "#ffdb93",
    4,
  );
  g.line("M-307 269Q0 449 307 269", "#f4db88", 6);
  g.oval(
    0,
    0,
    442,
    275,
    g.v(-205, 224, "#2c6466", "#ffd78e", "#c8e2c5"),
    "#ffdda3",
    7,
  );
  g.oval(
    0,
    15,
    416,
    243,
    g.rad(0, 0, 480, "#cf6836", "#a1371f", "#46211f"),
    "#633328",
    4,
  );
  for (let j = 0; j < 539; j++) {
    const a = j * 2.4 + 0.13 * t,
      r = 389 * Math.sqrt(rnd(j)),
      x = cos(a) * r,
      y = 13 + 0.58 * sin(a) * r;
    const size = 6 + 11 * rnd(j + 519);
    g.oval(
      x,
      y,
      size,
      size * 0.55,
      ["#f4ba56", "#f3d186", "#a73e27", "#641d24", "#dc9451"][j % 5],
      "#481c1875",
      1.4,
      a + t * 0.37,
    );
  }
  for (let i = 0; i < 23; i++) {
    const a = i * 2.4 + 0.14 * t,
      r = 328 * Math.sqrt((i + 0.2) / 23),
      x = r * cos(a),
      y = r * sin(a) * 0.58;
    const dark = i % 3 === 0;
    g.push(x, y, dark ? 1 : 0.61, a + sin(t + i) * 0.2);
    g.oval(0, 5, 47, 34, "#661e2399");
    g.oval(
      0,
      0,
      48,
      32,
      g.rad(
        -15,
        -17,
        63,
        ...(dark
          ? ["#fa8052", "#ab1c16", "#571c20"]
          : ["#ffeda2", "#deb65c", "#a54e27"]),
      ),
    );
    g.oval(-14, -16, 16, 5, "#ffeed999");
    g.pop();
  }
  for (let i = 0; i < 25; i++) {
    const k = mod(t * 0.95 + rnd(i + 45));
    g.wash(1 - k * k);
    g.oval(
      298 * sin(i * 84),
      147 * sin(i * 3) + 14,
      26 * k,
      16 * k,
      "#ffdd7b38",
      "#ffde7e",
      2.8,
    );
    g.pop();
  }
  g.pop();
  steam(g, 1141, 378, 1.4, t);
};
export const kitchen: Shot = (g, t, u) => {
  kitchenWall(g, t);
  g.push(-57 * u, 0);
  g.rect(272, 57, 778, 708, "#8b4530");
  g.rect(322, 97, 680, 685, "#2d2027");
  g.rect(357, 133, 613, 583, g.v(133, 718, "#921f22", "#fe6522"));
  for (let j = 0; j < 6; j++) {
    const h = 249 + 101 * sin(t * 6 + j);
    g.push(409 + j * 94, 706, 1, 0.067 * sin(j + t * 8));
    g.paint(
      `M-99 0Q-122 -205 0 ${-h - 102} Q-15 ${-h * 0.87} 106 0`,
      g.v(-h, 0, "#ffed89", "#ff7525"),
    );
    g.pop();
  }
  g.glow(638, 544, 556, "#ff812698");
  g.paint(
    "M286 84Q340 510 649 470Q941 507 1019 84Z",
    g.v(78, 492, "#2c2630", "#291e28", "#ef652a"),
    "#e8b76f",
    3,
  );
  g.oval(644, 74, 389, 56, ink, gold, 5);
  g.oval(935, 923, 645, 93, "#311827a0");
  g.oval(935, 859, 604, 129, "#117876", "#efc87d", 9);
  g.oval(935, 842, 573, 112, "#ffedbc", "#953c29", 6);
  for (let j = 0; j < 6; j++) {
    g.push(
      [677, 945, 1180, 574, 856, 1136][j],
      [694, 619, 697, 815, 826, 829][j],
      1 + 0.013 * j,
      0.13 * sin(j * 7),
    );
    g.oval(0, 82, 119, 36, "#74282750");
    g.oval(
      0,
      0,
      136,
      106,
      g.rad(-51, -57, 183, "#fff3b8", "#efa643", "#994620"),
    );
    for (let i = -4; i <= 4; i++) {
      const x = i * 30;
      const p = `M0 -81 Q${x * 1.018} -73 ${x} 4 Q${x * 0.92} 84 0 96`;
      g.line(p, "#ac52253e", 12);
      g.line(p, "#ffd574", 5);
    }
    g.oval(0, -81, 33, 13, "#c3843c", "#ffd994", 5);
    for (let k = 0; k < 210; k++) {
      const a = 2.4 * k,
        r = Math.sqrt(rnd(k + 1));
      g.oval(
        129 * r * cos(a),
        100 * r * sin(a),
        2 + rnd(k) * 3,
        1.7,
        "#fff3b58d",
        undefined,
        1,
        a,
      );
    }
    g.pop();
  }
  g.pop();
  motes(g, t, 102, gold, 123, 127);
};
export const spring: Shot = (g, t, u) => {
  sky(g, t, "mint", 267, [821, 388], 203);
  branch(g, -232, 983, 1.42, -0.62, t, "#e54642", 8);
  branch(g, 2041, 1142, 1.06, -2.46, t, "#ef6451", 40);
  for (let i = 0; i < 7; i++) {
    const k = u + 0.07 * i;
    bird(
      g,
      179 + 1530 * k - 242 * i,
      599 - 300 * sin(k * PI) + 140 * sin(i),
      i < 2 ? 2.02 : 1.12,
      t * 1.22 + i,
      ink,
      true,
    );
  }
  drift(g, t, 57, "#e76558", 1.27);
};
export const supper: Shot = (g, t, u) => {
  sky(g, t, "night", 12);
  g.push(1282, 611, 0.83 + 0.154 * ease(u, -0.31, 1.17));
  g.push(-1149, -618);
  g.rect(479, 278, 1421, 951, "#68292a");
  g.rect(539, 342, 1304, 851, "#401e2b");
  g.rect(
    669,
    355,
    973,
    659,
    g.rad(1151, 711, 639, "#fff9b5", "#ffb64b", "#ee6026"),
  );
  g.glow(1150, 616, 804, "#ff8d3749");
  g.push();
  g.clip("M748 388H1541V831H748Z");
  for (let j = 0; j < 5; j++) {
    const x = [874, 986, 1151, 1323, 1435][j];
    figure(
      g,
      x,
      879,
      [344, 272, 381, 288, 344][j],
      t,
      "#61282a",
      j > 2 ? -1 : 1,
      0,
      0.36 + 0.18 * sin(t * 2.7 + j),
      j === 2 ? "elder" : j % 2 === 1 ? "child" : j === 4 ? "scholar" : "adult",
    );
  }
  g.pop();
  g.oval(1150, 807, 384, 85, "#873327", gold, 6);
  g.rect(860, 850, 583, 209, "#64212b");
  for (let j = 0; j < 8; j++) {
    const x = 875 + j * 78,
      y = 797 + 25 * sin(j * 11);
    g.paint(`M${x - 43} ${y}q43 72 86 0Z`, "#f8e0a7", "#973c2c", 3);
    g.oval(x, y, 42, 9, j % 2 ? "#d45518" : "#fcd579");
  }
  steam(g, 1152, 752, 0.53, t);
  g.fill(g.v(208, 832, "#8c231600", "#69213117"));
  for (let j = 0; j < 2; j++) {
    const x = j ? 1527 : 538;
    g.rect(x, 362, 262, 644, "#512327");
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 8; k++) {
        const a = x + 14 + 59 * i,
          b = 377 + 74 * k;
        g.rect(a, b, 47, 62, "#ed8c38");
        g.rect(a + 10, b + 14, 27, 34, "#802d24");
        g.rect(a + 15, b + 19, 17, 24, "#ffbb59");
      }
  }
  g.rect(583, 909, 1165, 243, "#68212a");
  g.rect(613, 923, 1121, 27, "#e19846");
  roof(g, 1154, 339, 4.42, ink, true);
  for (const x of [540, 1763]) {
    lantern(g, x, 428, 104, t);
    g.rect(x - 28, 640, 63, 321, "#bb291e");
    flower(g, x, 793, 31, 0.71, gold);
  }
  g.pop();
  g.pop();
  snow(g, t);
  fish(
    g,
    -243 + 1270 * ease(u, 0.3, 1.16),
    852 - 293 * ease(u, 0.62, 1.1),
    0.58,
    -0.17 - 0.27 * u,
    t,
    false,
    521,
  );
};
