import {
  Ink,
  Pt,
  Shot,
  ease,
  sin,
  cos,
  rnd,
  mod,
  PI,
  tau,
  silk,
  gold,
  sky,
  water,
  motes,
  hill,
  cloud,
} from "./Ink";
import { fish, branch, bloom, drift, bird } from "./Lantern";
import { town, tower, figure } from "./Town";
export const mend: Shot = (g, t, u) => {
  g.fill(g.v(0, 1080, "#081c37", "#174364", "#966675"));
  const x = 1130 + 140 * u,
    y = 468 - 36 * u;
  g.glow(x, y, 624, "#72deedaa");
  for (let i = 0; i < 1200; i++) {
    const d = rnd(i + 330),
      k = i * 8.9;
    g.wash(0.11 + 0.8 * cos(t * 2 + i) ** 2);
    g.dot(
      x + 1364 * d * cos(k + t * 0.03),
      y + 966 * d * sin(k + t * 0.03),
      0.5 + 1.8 * rnd(i),
      silk,
    );
    g.pop();
  }
  g.push(x, y, 1 + 0.12 * u, -0.13 * t);
  // The five silk pieces close a tear in the sky.
  const palette = ["#28a798", "#e55430", "#f9c459", "#c9e0cf", "#483969"];
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5,
      k = 1 - ease(u, 0.035 * i, 0.52 + 0.05 * i);
    g.push(0, 0, 1, a + 0.32 * k);
    g.push(-28 * k, -k * 590);
    g.paint(
      "M0 4L-25 -68L-4 -125L-76 -156L-101 -222L-181 -249Q0 -378 181 -249L108 -156L56 -146L49 -72L4 -43Z",
      g.v(-320, 0, palette[i], "#fff2b6"),
      "#ffdc86",
      4,
    );
    for (let j = 0; j < 6; j++)
      g.line(
        `M${-92 + j * 10} ${-228 + j * 26}Q20 ${-315 + j * 32} ${115 - 7 * j} ${-240 + j * 25}`,
        "#ffedb2a6",
        2,
      );
    g.pop();
    g.pop();
  }
  for (let i = 0; i < 3; i++) {
    const p = new Path2D();
    p.arc(0, 0, 328 + i * 24, i * PI, PI * i + tau * ease(u, 0.28, 0.84));
    g.line(p, gold, i === 0 ? 5 : 1.7);
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36;
    g.star(352 * cos(a), 352 * sin(a), i % 4 === 0 ? 13 : 4, silk);
  }
  g.star(0, 0, 17 + 58 * ease(u, 0.51, 0.7));
  g.glow(0, 0, 235, "#fff5afbd");
  g.pop();
  for (let i = 0; i < 5; i++) {
    g.push(170 + i * 452 - t * 40, 941 + 111 * sin(i), 2.4);
    g.paint(cloud, "#336887", "#e4ad66", 1);
    g.pop();
  }
  fish(
    g,
    686 + 1042 * u,
    677 + 137 * sin(u * PI * 1.3),
    0.62,
    -0.33 + 0.66 * cos(PI * u),
    t,
    false,
    973,
  );
  motes(g, t);
};
export const grain: Shot = (g, t, u) => {
  g.fill(g.rad(1120, 560, 1203, "#bd6b32", "#723923", "#291f2e"));
  g.push(1098, 525, 1.09 - 0.14 * u, 0.15 * u);
  for (let j = 0; j < 4; j++) {
    const r = 242 + 61 * j,
      k = ease(u, -0.23 + j * 0.05, 0.31 + 0.075 * j);
    const p = new Path2D();
    for (let i = 0; i < Math.floor(800 * k); i++) {
      const a = (tau * i) / 799 + 3 * j,
        d = r + 3 * sin(a * 15) + 5 * rnd(i + j * 43);
      p.lineTo(cos(a) * d, sin(a) * d);
      if (i % 2 === 1)
        g.dot(
          cos(a) * (d - 21 + 42 * rnd(i + 30)),
          sin(a) * (d - 16 + 32 * rnd(i + 120)),
          1 + rnd(i) * 3,
          "#fff1c45e",
        );
    }
    g.line(p, "#fff4d8ae", j % 2 === 0 ? 12 : 5);
  }
  for (let i = 0; i < 1300; i++) {
    const a = i * 2.4,
      d = 221 * Math.sqrt(rnd(i + 39)),
      v = 1 - ease(u, rnd(i) * 0.39 - 0.38, 0.27 + 0.42 * rnd(i + 112));
    const x = (d + v * (430 + d)) * cos(a + v * 2),
      y = (d + v * 622) * sin(a + v * 2);
    g.oval(
      x,
      y,
      11,
      5,
      ["#f6bc51", "#ffdf90", "#c65321", "#ffd876", "#fff4b1"][i % 5],
      "#7d402a9e",
      1,
      i * 13.2 + v * 3,
    );
  }
  g.pop();
  for (let j = 0; j < 12; j++) {
    const d = rnd(j + 69);
    g.push(
      (j < 7 ? 1600 : 5) + 309 * d,
      j < 7 ? 1203 : 1401,
      j < 7 ? 0.84 + d * 0.56 : 0.68 + d * 0.28,
      (j < 7 ? -0.38 : 0.14) + 0.43 * sin(j) + 0.07 * cos(t * 2 + j),
    );
    g.line("M0 0Q23 -460 0 -645", "#e9ad53", 5);
    for (let k = 0; k < 17; k++) {
      const q = k % 2 ? 1 : -1;
      g.push(9 * q, -390 - 15 * k, 0.83 + 0.14 * sin(k), q * 0.48);
      g.oval(
        0,
        -31,
        13,
        39,
        g.lin(-12, 0, 12, 0, "#b6511b", "#ffd56b", "#ee8534"),
        "#ffd277",
        1.6,
      );
      g.line("M0 -18V-141", "#f7c258", 1.3);
      g.pop();
    }
    g.pop();
  }
  motes(g, t, 62, gold, 30, -126);
};
export const flowers: Shot = (g, t, u) => {
  sky(g, t, "mint", 84, [978, 391], 182);
  g.glow(1606, 290, 581, "#ffecd5ef");
  branch(g, -74, -32, 1.62, 0.36, t, "#f77662", 17);
  for (let i = 0; i < 5; i++) {
    const x = 513 + i * 87,
      y = 80 + i * 33,
      k = 44 * sin(i + 3 * t);
    if (i % 2) continue;
    g.paint(
      `M${x} ${y}q${k} 113 41 198 t${k} 235 l-18 -20-19 27 q${24 - k} -115 -32 -230 t-16 -208`,
      g.v(y, y + 424, "#a52322", "#f84b2f", "#be2921"),
      gold,
      1.4,
    );
  }
  fish(
    g,
    260 + 1321 * u,
    624 + 86 * sin(t * 1.67),
    0.99 + 0.25 * sin(u * PI),
    -0.12 + 0.29 * cos(t * 1.67),
    t,
    false,
    590,
  );
  for (let i = 0; i < 10; i++)
    bloom(
      g,
      i * 248 - t * 114,
      1041 + 141 * sin(i),
      114 + rnd(i + 2) * 121,
      t + i,
      i % 2 ? "#ad2641" : "#ef5649",
    );
  drift(g, t, 93, "#ffe3cc", 1.5);
  motes(g, t, 72, "#fff7c8");
};
export const cakes: Shot = (g, t, u) => {
  g.fill(g.lin(0, 830, 1920, 12, "#54412d", "#344039", "#0e2c33"));
  g.push(854, 583, 1 + u * 0.089, -0.17 + 0.15 * u, 0.94 + 0.09 * u);
  g.dot(
    0,
    0,
    516,
    g.rad(0, 40, 558, "#b36d31", "#b46c2d", "#613719", "#d58d44"),
  );
  for (let i = 0; i < 16; i++)
    g.oval(
      0,
      0,
      428 + i * 5.5,
      428 + i * 5.5,
      undefined,
      i % 4 === 0 ? gold : "#814125",
      2.1,
    );
  for (let j = 0; j < 19; j++) {
    g.push(0, 0, 1, j * 2.4);
    g.paint(
      "M0 30Q-133 -222 0 -408 Q166 -208 0 30",
      g.lin(-108, 0, 98, 0, "#113c2d", "#548645", "#214930"),
      "#b4b359",
      2,
    );
    for (let k = -4; k <= 4; k++)
      g.line(`M0 0Q${44 * k} -235 0 -406`, "#e6e79347", 1.7);
    g.pop();
  }
  for (let j = 0; j < 7; j++) {
    const x = j === 6 ? 0 : 268 * cos((j * PI) / 3),
      y = j === 6 ? 0 : 268 * sin((j * PI) / 3);
    g.glow(x + 24, y + 29, 180, "#051623e0");
    g.dot(
      x,
      y,
      133,
      g.rad(x - 52, y - 76, 217, "#cfda79", "#82a844", "#366834", "#11372c"),
    );
    g.oval(x - 59, y - 70, 34, 12, "#fbefb480", undefined, 0, -0.71);
    for (let i = 0; i < 190; i++) {
      const a = 13 * i,
        d = 126 * rnd(92 * j + i);
      g.oval(
        x + cos(a) * d,
        y + sin(a) * d,
        2 + 3 * rnd(i + 7),
        2,
        i % 2 ? "#f3e9633b" : "#0936243f",
        undefined,
        0,
        a,
      );
    }
  }
  g.push(
    -1300 * ease(u, -0.1, 0.64) - 259,
    -530 * ease(u, -0.1, 0.7),
    1,
    -0.42 * u,
  );
  g.glow(50, 30, 611, "#120e14ed");
  g.dot(0, 0, 514, "#b86b32");
  g.push();
  g.clip(g.oval(0, 0, 476, 476, undefined, "#fbc078", 12));
  for (let j = -16; j <= 16; j++)
    for (let i = -16; i <= 16; i++) {
      const col = (i + j) % 2 === 0;
      g.rect(
        i * 33,
        j * 33,
        31,
        31,
        g.lin(
          i * 33,
          j * 33,
          i * 33 + (col ? 32 : 0),
          j * 33 + (col ? 0 : 32),
          "#97512a",
          "#e7aa5d",
          "#c08043",
        ),
      );
    }
  g.pop();
  g.pop();
  g.pop();
  motes(g, t, 22);
};
export function willow(g: Ink, t: number, x: number, y: number) {
  for (let i = 0; i < 22; i++) {
    const start = x + 33 * i,
      d = 267 + rnd(i + 186) * 521;
    const curve = (v: number) =>
      start +
      v * (91 + 31 * sin(2 * t + i * 0.15)) +
      v * v * 54 * cos(2 * t - v * 3);
    const pts: Pt[] = [];
    for (let j = 0; j < 24; j++) {
      const v = j / 23,
        h = curve(v),
        k = y + v * d;
      pts.push([h, k]);
      g.oval(
        h + (j % 2 ? 11 : -6),
        k + 8,
        6,
        29,
        j % 2 ? "#275344" : "#66914b",
        undefined,
        0,
        (j % 2 ? -0.4 : 0.37) + 0.15 * cos(t * 2 + v),
      );
    }
    g.path(pts, undefined, "#485b37", 1.6);
  }
}
export const rain: Shot = (g, t, u) => {
  sky(g, t, "frost", 76, undefined, 0, 674);
  tower(g, 1569 - 18 * t, 674, 0.64, 5, false);
  town(g, t, 691, false);
  water(g, t, 749, "#abc4ba", "#507c7b", -1);
  g.fill(g.v(13, 911, "#dfe5d791", "#c9e3d770", "#b9d7d881"));
  hill(g, 1450 - 20 * t, 1290, 1350, 555, 4, "#466959", "#163f3e");
  for (let i = 0; i < 3; i++)
    bird(g, 992 + i * 94 - 42 * t, 247 + 55 * sin(i + t * 1.34), -0.51, t + i);
  const x = 974 + 381 * ease(u, -0.15, 0.98);
  g.push(x, 932 - 108 * u);
  figure(g, 0, 0, 209, t, "#256071", 1, 1, 0.35);
  figure(g, -105, 21, 135, t + 0.16, "#b95f37", 1, 1, 0.45);
  g.push(-22, -203 + 4 * sin(5 * t), 1.1, -0.13);
  g.line("M33 -116L33 113", "#563d2c", 5);
  g.paint(
    "M-167 -22 Q-101 -104 31 -108Q162 -105 228 -22 Q202 -29 165 -18Q138 -24 98 -15Q62 -22 30 -13Q-9 -22 -48 -16Q-87 -28 -119 -17Q-140 -23 -167 -22",
    g.v(-104, -16, "#b53323", "#e07441"),
    "#773e2d",
    3,
  );
  for (let i = -5; i <= 5; i++)
    g.line(`M32 -108Q${31 + 31 * i} -86 ${32 + 37 * i} -21`, "#ffc67692", 1.85);
  g.pop();
  g.pop();
  for (let j = 0; j < 11; j++) {
    g.push(
      1609 + 151 * sin(j * 9) - 152 * u,
      875 + 91 * cos(j),
      0.55,
      0.32 * cos(j),
    );
    g.line("M0 0L-40 226", "#637854", 8);
    bloom(g, 0, 0, 38 + 22 * rnd(j), t, "#fffdf0");
    g.pop();
  }
  willow(g, t, -381 - 18 * t, -30);
  willow(g, t, 1680 - 21 * t, -81);
  for (let i = 0; i < 634; i++) {
    const z = 0.3 + 0.65 * rnd(i + 452),
      x = mod(2020 * rnd(i + 110) + 322 * t * z, 2040) - 55,
      y = mod(1366 * rnd(i + 89) + 1470 * t * z, 1310) - 151;
    g.path(
      [
        [x, y],
        [x + 14 * z, y + 72 * z],
      ],
      undefined,
      "#f7ffff72",
      z * 2,
    );
  }
  for (let i = 0; i < 39; i++) {
    const k = mod(t * 1.3 + rnd(i + 21));
    g.wash(1 - k);
    g.oval(
      rnd(i + 4) * 677,
      750 + 369 * rnd(i + 31),
      k * 52,
      k * 9,
      undefined,
      "#d5e6d8",
      2,
    );
    g.pop();
  }
};
