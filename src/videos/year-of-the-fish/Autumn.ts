import {
  Ink,
  Pt,
  Shot,
  PI,
  tau,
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
  disc,
  hill,
} from "./Ink";
import { fish, bird, bloom, flower } from "./Lantern";
import { figure, tower, roof } from "./Town";
import { lotusLight } from "./Summer";

export function garment(
  g: Ink,
  x: number,
  y: number,
  z: number,
  a: number,
  t: number,
  dyed = true,
) {
  g.push(x, y, z, a);
  const f = dyed ? "#df352d" : "#e2c397",
    edge = dyed ? "#361d28" : "#855b43",
    trim = dyed ? "#fc9d45" : "#bc562f";
  const shape =
    "M-45 0Q0 32 45 0L118 20L251 79L224 193L111 149L102 344Q-3 368 -103 344L-111 149L-224 193L-251 79L-118 20Z";
  g.paint(
    shape,
    g.lin(-192, 32, 111, 83, f, dyed ? "#be1d34" : "#f9e1b9", f),
    edge,
    6,
  );
  g.push();
  g.clip(shape);
  for (const d of [-1, 1]) {
    g.push(d * 170, 108, d, 0.38 * d, 1);
    g.rect(-43, -100, 42, 200, edge);
    g.rect(45, -100, 49, 200, edge);
    if (dyed)
      for (let j = -3; j <= 3; j++) {
        g.push(-24, j * 26, 1, PI / 4);
        g.rect(-10, -10, 20, 20, trim);
        g.rect(-6, -6, 12, 12, "#ad2934");
        g.dot(0, 0, 4, silk);
        g.pop();
      }
    g.rect(-6, -100, 4, 200, gold);
    g.rect(37, -100, 4, 200, gold);
    g.pop();
  }
  if (dyed) {
    for (let j = 0; j < 9; j++)
      for (let k = -4; k <= 4; k++) {
        g.push(k * 24, 63 + j * 25, 1, 0.785);
        g.rect(-6, -6, 12, 12, j % 2 ? "#730f2d" : "#ffd17b");
        g.rect(-3, -3, 6, 6, edge);
        g.pop();
      }
  }
  for (let k = -5; k <= 5; k++) {
    const x = k * 19;
    g.paint(`M${x} 38q${sin(k + t) * 12} 170 -14 339h23Z`, "#63233132");
  }
  g.line(
    dyed
      ? "M-42 -3L0 141L44 -5 M0 141V361"
      : "M-44 -3L15 97L113 172M48 -6L-4 64",
    edge,
    31,
  );
  g.line(
    dyed
      ? "M-42 -3L0 141L44 -5 M0 141V361"
      : "M-44 -3L15 97L113 172M48 -6L-4 64",
    trim,
    4,
  );
  g.line("M-160 293Q0 329 160 293", edge, 48);
  g.line("M-160 293Q0 329 160 293", trim, 5);
  if (dyed)
    for (let j = -5; j <= 5; j++) flower(g, 19 * j, 310 - 0.55 * j * j, 10, j);
  g.pop();
  g.pop();
}
export const cloth: Shot = (g, t, u) => {
  sky(g, t, "mint", 835);
  for (let j = 0; j < 18; j++) {
    const h = 579 + 32 * j;
    const p: Pt[] = [];
    for (let i = -3; i < 104; i++)
      p.push([
        20 * i,
        h +
          53 * sin(i * 0.099 + t * 0.32 + j * 0.24) +
          15 * cos(i * 0.17 + j * 0.33),
      ]);
    p.push([2050, 1245], [-75, 1245]);
    g.path(
      p,
      ["#979d3c", "#749344", "#467341", "#2c6042", "#2f653b", "#155143"][
        Math.floor(j / 3)
      ],
      "#e5c175",
      5,
    );
  }
  for (let i = 0; i < 3; i++) {
    const x = 1260 + i * 266 - t * 47;
    g.rect(x - 89, 723, 178, 107, "#693c2d");
    for (let j = -3; j <= 3; j++)
      g.rect(x + 26 * j, 741, 13, 26, i === 2 ? "#edaa5e" : "#1b2830");
    roof(g, x, 723, 0.88, "#4a3930");
  }
  const k = 146 * u;
  g.line(`M-100 ${117 + k} Q592 ${328 + k} 1367 ${80 + k}`, "#422429", 6);
  for (let i = 0; i < 4; i++) {
    const x = i * 510 - 320 - t * 85;
    const y = 111 + k + 94 * sin(x / 394 + 0.19);
    garment(g, x, y, 1.03 + 0.13 * sin(i), 0.115 * sin(2.4 * t + i), t);
  }
  motes(g, t, 52, silk, 162);
};
function flame(g: Ink, x: number, y: number, z: number, t: number) {
  g.push(x, y, z);
  g.glow(0, -51, 168, "#ff7b1b42");
  for (let i = 0; i < 8; i++) {
    const f = mod(2.1 * t + i * 0.38);
    g.push(
      15 * sin(i * 4 + t * 5),
      -59 * f,
      1 - 0.45 * f,
      0.21 * sin(t * 7 + i),
    );
    g.paint(
      `M0 0Q-39 -33 -8 -65L${12 * cos(t * 7 + i)} ${-76 - rnd(i) * 72}Q49 -37 0 0`,
      i % 2 ? "#ffb838c7" : "#ff5a18d2",
    );
    g.pop();
  }
  g.paint("M0 0Q-26 -18 0 -66Q26 -20 0 0", "#fff7ac");
  g.pop();
}
export const fire: Shot = (g, t, u) => {
  sky(g, t, "flame", 248, undefined, 0, 724);
  g.fill(g.v(352, 1080, "#16152900", "#191327"));
  for (let j = 0; j < 180; j++) {
    const k = j / 180;
    g.dot(
      1920 * k,
      655 + 55 * sin(k * 13) + 13 * sin(k * 40) + 8 * rnd(j),
      2 + 5 * rnd(j + 333),
      "#ffa23a",
    );
  }
  g.glow(1018, 735, 655, "#ef572847");
  const center = 1050 - 85 * u;
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * tau + t * 0.29;
    const x = center + 693 * cos(a),
      y = 859 + 167 * sin(a);
    const s = 0.58 + 0.17 * sin(a);
    g.push(x, y, s, 0.105 * sin(t * 6 + i));
    g.dot(0, -139, 22, ink);
    g.oval(0, -160, 29, 11, "#3a2033", gold, 2);
    g.paint(
      "M-15 -117L-25 -64L-59 -17Q0 0 59 -17L25 -65L13 -117Z",
      i % 2 ? "#872337" : "#24233b",
      gold,
      2.4,
    );
    g.line("M-42 -39Q0 -25 42 -39M-27 -64H26", "#f36624", 8);
    g.line("M-20 -108L-63 -157M17 -108L76 -146", ink, 14);
    g.line("M53 -116L83 -243", "#d8762b", 10);
    flame(g, 83, -237, 0.76, t + i);
    g.pop();
  }
  g.oval(center, 842, 284, 53, "#ff883352");
  for (let j = 0; j < 15; j++) {
    const m = j % 2 === 0 ? 1 : -1;
    const x = center + m * (62 + 137 * rnd(j + 121)),
      y = 799 + 77 * rnd(2 * j + 3);
    g.line(
      `M${x} ${y}L${center + 41 * cos(j)} ${544 + 79 * sin(j)}`,
      "#722118",
      26,
    );
    g.oval(x, y, 17, 12, "#e75023", gold, 2);
  }
  for (let j = 0; j < 17; j++) {
    const x = center + 159 * cos(j * 7),
      v = 3.74 - 1.99 * Math.abs(cos(j * 7));
    flame(
      g,
      x,
      804 + 29 * sin(t * 6 + j),
      v * (0.95 + 0.17 * cos(4 * t + j)),
      t + j * 0.123,
    );
  }
  g.glow(center, 594, 217, "#fed841a8");
  motes(g, t, 512, "#ffca61", 74, 374);
  motes(g, t, 133, "#ff8235", 66, 459);
  for (const x of [91, 1810]) {
    g.line(`M${x - 66} 1331L${x} 772`, "#4b2428", 48);
    for (let j = 0; j < 6; j++)
      g.oval(x - 2 * j, 773 + 17 * j, 34, 13, "#9e482b", gold, 3);
    flame(g, x, 772, 2.62, t + x);
  }
};
export const lovers: Shot = (g, t, u) => {
  g.fill(g.lin(320, 30, 1334, 991, "#081735", "#1b3465", "#382454", "#151838"));
  const q = ease(u, 0.08, 0.84);
  g.glow(1163, 415, 711, "#3b739eca");
  g.glow(986, 335, 265, "#efb66884");
  for (let j = 0; j < 3700; j++) {
    const x = mod(rnd(j) * 2659 + t * (18 + rnd(j + 657) * 33), 2500) - 265;
    const y =
      j % 4
        ? 867 -
          0.511 * x +
          123 * sin(x * 0.0041 - t * 0.38) +
          251 * (rnd(j + 990) + rnd(j + 436) - 1)
        : rnd(j + 701) * 1080;
    g.wash(0.17 + 0.66 * sin(j + t * 1.7) ** 2);
    if (j % 77 === 0) g.star(x, y, 4 + 11 * rnd(j + 985));
    else g.dot(x, y, 0.74 + 2.26 * rnd(57 * j), j % 5 ? "#ffe5a3" : "#fcf7ec");
    g.pop();
  }
  const arc = (x: number) => 604 + (x - 1020) ** 2 * 0.00041;
  const p: Pt[] = [];
  for (let k = 0; k < 161; k++) {
    const x = 42 + k * 12;
    p.push([x, arc(x)]);
  }
  g.path(p, undefined, "#def0f321", 75);
  g.path(p, undefined, "#f7dbad", 3);
  for (let i = 0; i < 60; i++) {
    const x = 174 + mod(i / 60 + 0.111 * t) * 1700;
    const k = 1 - ease(u, 0.01, 0.51 + rnd(i) * 0.22);
    bird(
      g,
      x,
      arc(x) + 32 + 142 * k * sin(i * 61) - 12 * cos(t * 4 + i),
      0.53 + rnd(i + 686) * 0.62,
      t + 0.24 * i,
      "#08152b",
      true,
    );
  }
  const a = 658 + 316 * q,
    b = 1365 - 301 * q;
  figure(g, a, arc(a), 191, t, "#326395", 1, 1 - q, 0.54 * q, "scholar");
  figure(g, b, arc(b), 187, t, "#df573e", -1, 1 - q, 0.54 * q);
  const d = `M${b + 19} ${arc(b) - 102} C${b + 250} ${arc(b) + 103} 1578 ${424 + 65 * sin(t)} 1768 652 S2181 525 2250 541`;
  g.line(d, "#cf4337", 18);
  g.line(d, gold, 2);
  for (const x of [a, b]) g.star(x, arc(x) - 249, 18 + 6 * sin(t * 4), gold);
  g.glow(1014, 529, 180, "#ffd075" + (q > 0.6 ? "63" : "22"));
  for (let i = 0; i < 6; i++)
    bird(
      g,
      -333 + 441 * t - 335 * i,
      713 + 144 * cos(t * 2 + i) + 71 * i,
      1.8 + 0.7 * sin(i),
      t + i,
      ink,
      true,
    );
  g.push(0, 0);
  fish(
    g,
    185 + 1877 * u,
    862 - 101 * sin(t),
    0.51,
    -0.23 * cos(t),
    t,
    false,
    664,
  );
  g.pop();
};
export const river: Shot = (g, t, u) => {
  g.fill(g.lin(0, 0, 1432, 1080, "#080f24", "#1a515a", "#08152c"));
  for (let j = 0; j < 690; j++) {
    const x = rnd(j + 24) * 2000 - 28,
      y = mod(rnd(j + 699) * 1301 + 66 * t, 1171) - 50;
    g.oval(
      x + 44 * cos(t * 1.4 + j),
      y,
      rnd(j + 97) * 82,
      1 + 1.4 * rnd(j),
      j % 6 ? "#6f9c9226" : "#ffcb813e",
      undefined,
      1,
      -0.06,
    );
  }
  for (let j = 0; j < 21; j++) {
    const h = mod(rnd(j + 97) + u * 0.21);
    const x = mod(1873 * rnd(j) + 229 * t * h, 2040) - 95,
      y = h * h * 1320 - 65;
    if ((x > 1180 && y < 529) || Math.hypot(x - 913, y - 667) < 350) continue;
    lotusLight(g, x, y, 0.15 + h * h * 0.66, t + j);
  }
  const x = 674 + 505 * u,
    y = 769 - 166 * u + 7 * cos(t * 2.7);
  for (let i = 0; i < 3; i++) {
    const k = mod(t * 0.45 + i / 3);
    g.wash(1 - k);
    g.oval(x, y + 65, 280 + 276 * k, 71 + 155 * k, undefined, "#ffca6d", 2);
    g.pop();
  }
  for (let j = 0; j < 40; j++)
    g.oval(
      x - 12 + 108 * sin(j + 2 * t),
      y + 23 + j * 6,
      84 * rnd(j + 83),
      2,
      "#ffb34975",
    );
  lotusLight(g, x, y, 2.55 - 0.48 * u, t);
  motes(g, t, 68, "#ffc668", 11, 31);
};
export const moon: Shot = (g, t, u) => {
  g.fill(g.v(0, 808, "#071b37", "#185269", "#399292"));
  const y = 528 - 207 * ease(u, -0.16, 0.88);
  disc(g, 1142, y, 311 + 49 * u, true);
  for (let j = 0; j < 3; j++)
    hill(
      g,
      183 + j * 786,
      902,
      603,
      251 + 102 * cos(j),
      991 + j,
      "#154750",
      "#296960",
    );
  water(g, t, 804, "#206267", "#071e30", 1142);
  // Family and moon cakes on a lakeside terrace.
  g.rect(0, 935, 1920, 170, "#0c2536");
  g.rect(0, 813, 1920, 13, "#091c31");
  for (let i = 0; i < 16; i++) g.rect(132 * i - 13, 792, 18, 171, ink);
  g.rect(1057, 801, 215, 18, "#462737");
  g.rect(1099, 815, 22, 132, ink);
  g.rect(1226, 815, 22, 132, ink);
  for (let i = 0; i < 4; i++)
    g.oval(1103 + i * 32, 797 - 9 * (i % 2), 21, 10, gold);
  figure(g, 1033, 947, 204, t, "#614433", 1, 0, 0.31, "elder");
  figure(g, 944, 947, 145, t, "#c62f25", 1, 0, 0.8, "child");
  figure(g, 1304, 946, 191, t, "#256573", -1, 0, 0.33);
  for (let i = 0; i < 8; i++) {
    const x = 2022 - i * 58 + t * 9,
      y = 36 + 39 * i;
    g.line(`M1948 -50L${x} ${y}`, "#2a2827", 12);
    for (let j = 0; j < 16; j++) {
      const a = x + 117 * cos(j * 7 + i),
        b = y + 93 * sin(j + i);
      g.oval(a, b, 51, 15, j % 2 ? "#163e34" : "#27624f", "#c9a149", 1, j);
      flower(g, a + 17, b + 9, 10 + rnd(j) * 13, j, gold, "#f5902d", 4);
    }
  }
  for (let i = 0; i < 104; i++) {
    const h = rnd(i + 353);
    flower(
      g,
      mod(2301 * rnd(i + 234) - 126 * t * h, 2206) - 100,
      mod(1321 * rnd(i + 57) + t * 131 * h, 1255) - 70,
      4 + h * 8,
      t + i,
      "#ffd567",
      "#e58846",
      4,
    );
  }
};
export const climb: Shot = (g, t, u) => {
  sky(g, t, "autumn", 61, [942, 250], 132);
  hill(g, 1505 - 80 * u, 1255, 1104, 686, 812, "#775b34", "#26453d", 1.45);
  tower(g, 1545 - u * 120, 610, 0.95, 2, false);
  g.push(-136 * u, 64 * u);
  g.line("M369 1120Q922 679 1531 587", "#e5c58c", 43);
  for (let i = 0; i < 19; i++) {
    const x = 672 + 41 * i,
      y = 590 + 0.000331 * (x - 1545) ** 2;
    g.rect(x, y, 52, 16, "#996d3c");
  }
  const x = 879 + 447 * u,
    y = 598 + 0.000331 * (x - 1545) ** 2;
  figure(g, x, y, 191, t, "#3e5e59", 1, 0.82, 0.71, "elder");
  g.line(`M${x + 43} ${y - 102}l15 109`, "#52372a", 6);
  figure(g, x + 92, y - 19, 165, t, "#d24a23", -1, 0, 0.92);
  g.pop();
  for (let j = 0; j < 10; j++)
    bird(
      g,
      461 + 112 * t + Math.abs(5 - j) * 122,
      144 + 38 * j + 15 * cos(t + j),
      -0.63,
      t * 0.56 + j,
    );
  for (let j = 0; j < 16; j++)
    bloom(
      g,
      -82 + 147 * j - 41 * t,
      1102 - 235 * rnd(j + 151),
      65 + 82 * rnd(j + 43),
      0.44 * t + j,
      j % 2 ? "#ffb52e" : "#ed6725",
    );
  motes(g, t, 117, gold, -116, -50);
};
