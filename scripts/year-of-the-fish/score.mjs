// Original cue for a 128 s scroll, 30 frames and 48000 stereo samples per second.
import { writeFileSync, mkdirSync } from "node:fs";
const rate = 48000,
  N = 128 * rate,
  L = new Float32Array(N),
  R = new Float32Array(N);
const { sin, cos, PI, exp, pow, min, max, tanh } = Math,
  tau = PI * 2;
let seed = 857661;
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const clamp = (x) => min(1, max(x, 0));
function play(at, span, level, pan, source) {
  const a = Math.round(rate * at),
    n = Math.min(Math.floor(span * rate), N - a);
  const l = level * cos(((1 + pan) * PI) / 4),
    r = level * sin(((1 + pan) * PI) / 4);
  for (let j = 0; j < n; j++) {
    const x = source(j / rate, j) * min(1, (n - j) / 384);
    if (a + j >= 0) {
      L[a + j] += l * x;
      R[a + j] += r * x;
    }
  }
}
const freq = (n) => 440 * pow(2, (n - 69) / 12);
function haze(at, d, g, p, low, high, env) {
  let x = 0,
    y = 0;
  const k = 1 - exp((-tau * low) / rate),
    h = 1 - exp((-tau * high) / rate);
  play(at, d, g, p, (t) => {
    const u = rand() - 0.5;
    x += k * (u - x);
    y += h * (u - y);
    return (y - x) * env(t / d);
  });
}
function string(at, n, d, g, p) {
  const speed = 4.7 + rand(),
    a = rand() * tau,
    f = tau * freq(n) * (1 + 0.004 * (rand() - 0.5));
  let x = 0;
  play(at, d + 0.85, g, p, (t) => {
    x +=
      (f / rate) *
      (1 + 0.0019 * sin(speed * t * tau + a) - 0.009 * exp(-21 * t));
    const envelope =
      min(1, t / 0.51) ** 0.8 *
      (1 - (0.22 * t) / d) *
      exp(-max(0, t - d + 0.18) * 3.7);
    return (
      envelope *
      (sin(x) +
        0.4 * sin(x * 2 + a) +
        0.165 * sin(3 * x) +
        0.081 * sin(4 * x + a) +
        0.043 * sin(5 * x) +
        0.03 * sin(7 * x))
    );
  });
}
function pipe(at, n, d, g, p, bend = 1) {
  let x = 0;
  const f = (tau * freq(n)) / rate;
  const envelope = (t) =>
    clamp(t / 0.078) ** 0.58 * clamp((d + 0.083 - t) / 0.18) ** 1.16;
  play(at, d + 0.09, g, p, (t) => {
    x +=
      f *
      (1 -
        0.062 * exp(-t * 32) * bend +
        0.0052 * sin(t * 33) * clamp(t * 3.6) +
        0.0012 * sin(49 * t));
    const e = envelope(t);
    return (
      e *
      (0.86 + 0.067 * sin(t * 32 + 0.8)) *
      (sin(x) +
        0.24 * e * sin(2 * x) +
        0.124 * sin(3 * x) +
        0.055 * sin(4 * x) +
        0.024 * sin(6 * x))
    );
  });
  haze(
    at - 0.031,
    d + 0.16,
    g * 0.32,
    p,
    1062,
    5710,
    (v) => clamp(v * 27) * (1 - v) ** 0.66,
  );
}
// Dispersive plucked strings with two unisons, a moving bridge and nail noise.
function pluck(at, n, g, p, bend = 0, decay = 1) {
  const f = freq(n),
    d = (n > 73 ? 1.8 : 2.6) * decay,
    v = 0.12 + rand() * 0.14;
  for (let i = 1; i <= 9; i++) {
    const w = f * i * tau * (1 + 0.000086 * i * i),
      p0 = rand() * 0.32;
    const amp = (sin(PI * i * v) * 1.31) / i ** 1.18,
      loss = (1.62 + i * 0.61) / decay;
    play(at, min(d, 9 / loss), g * amp, p, (t) => {
      const phase =
        w *
        (t +
          bend * 0.024 * max(0, t - 0.09) * clamp((t - 0.09) / 0.111) +
          0.0001 * (1 - exp(-60 * t)));
      return (
        (sin(phase + p0) + 0.41 * sin(phase * 1.0013)) *
        exp(-t * loss) *
        min(1, t * 270)
      );
    });
  }
  haze(at, 0.072, g * 0.38, p, 1522, 9392, (v) => exp(-v * 12));
}
function bell(at, n, v, p) {
  [1, 2.012, 2.68, 4.114, 5.423, 6.78, 8.692].forEach((ratio, i) => {
    const f = tau * freq(n) * ratio;
    play(
      at,
      4.9,
      v / (1 + i) ** 1.19,
      p,
      (t) =>
        sin(f * t + 0.53 * sin(7 * t)) *
        cos(t * (2 + i * 0.69)) *
        exp(-t * (1.08 + i * 0.55)) *
        min(1, t * 160),
    );
  });
}
function drum(at, v = 1, p = 0, high = 1) {
  const f = tau * 61 * high;
  play(at, 0.89, v * 0.89, p, (t) => {
    const h = f * t + 13 * (1 - exp(-t * 37));
    return (
      min(1, t * 540) *
      (sin(h) * exp(-6.9 * t) +
        0.47 * sin(h * 1.68) * exp(-15 * t) +
        0.34 * sin(h * 2.07) * exp(-10 * t) +
        0.12 * sin(h * 3.9) * exp(-19 * t))
    );
  });
  haze(at, 0.25, v * 1.18, p, 255, 2102, (u) => exp(-14 * u));
}
function wood(at, v, p) {
  play(
    at,
    0.18,
    v,
    p,
    (t) =>
      min(1, t * 950) *
      exp(-30 * t) *
      (sin(2073 * t) + 0.64 * sin(3146 * t) + 0.39 * sin(5928 * t)),
  );
  haze(at, 0.083, v * 0.6, p, 321, 5033, (u) => exp(-14 * u));
}
function gong(at, v, p = 0) {
  for (let i = 0; i < 16; i++) {
    const f =
      tau *
      [
        185 + rand() * 3,
        264 + rand() * 3,
        354 + rand() * 6,
        430 + rand() * 8,
        513,
        624,
        715,
        907,
        1102,
        1820,
        2249,
        3110,
        3461,
        3853,
        4153,
        5240,
      ][i];
    play(
      at,
      2.9,
      v / (i + 2) ** 0.85,
      p,
      (t) =>
        min(1, t * 39) *
        sin(
          f * (t + 0.0022 * sin(t * 9) * exp(-4 * t)) + 0.41 * sin(1504 * t),
        ) *
        exp(-t * (2 + i * 0.19)),
    );
  }
  haze(at, 1.01, v * 0.66, p, 3868, 12760, (t) => exp(-5 * t));
}
// Two-bar phrases. The opening D-E-A gesture returns in a higher register on the bridge.
const phrases = [
  "D1 E1 A3 B1 A2",
  "F2 E1 D3 a2",
  "b1 D1 E2 A1 B1 H2",
  "A2 F1 E1 D2 b1 a1",
  "D2 F2 A2 B2",
  "H1 B1 A2 F1 E1 D2",
  "a1 D1 E1 F2 E3",
  "D4 -2 b2",
  "D1 F1 A1 F1 E2 D1 E1",
  "A2 B1 A1 F2 D2",
  "E3 -1 F2 A1 B1",
  "H2 A1 B1 H1 I1 H1 B1",
  "A1 F1 E1 D1 a2 D2",
  "F1 A1 B1 H1 B1 A1 F1 E1",
  "D2 E1 F1 A2 B2",
  "H3 B1 A2 F2",
  "E4 -2 D2",
  "a2 b1 D1 E2 F2",
  "A3 B1 H3 B1",
  "A2 E2 F1 E1 D2",
  "b3 a1 f2 a2",
  "D4 E2 -2",
  "F2 E1 D1 a3 b1",
  "D2 F1 E1 D1 a1 b2",
  "D1 E1 F2 A1 F1 E2",
  "D3 A1 B2 A1 F1",
  "E2 F2 A2 -2",
  "b2 D1 E1 A1 B1 H2",
  "I1 H1 B1 A1 F1 A1 B2",
  "H1 I1 J2 I1 H1 B2",
  "A1 B1 H2 A1 F1 E2",
  "D6 -2",
];
const notes = {
  f: 54,
  a: 57,
  b: 59,
  D: 62,
  E: 64,
  F: 66,
  A: 69,
  B: 71,
  H: 74,
  I: 76,
  J: 78,
};
const chords = [
  [38, 50, 57, 64, 66],
  [35, 47, 54, 62, 69],
  [31, 43, 50, 59, 66],
  [33, 45, 52, 59, 64],
  [42, 54, 61, 69, 73],
  [40, 52, 59, 66, 69],
  [36, 48, 55, 62, 69],
  [33, 45, 57, 62, 64],
];
const harmony = [
  0, 3, 1, 2, 0, 1, 2, 3, 0, 2, 5, 3, 1, 2, 0, 4, 5, 2, 0, 3, 1, 5, 2, 3, 1, 2,
  5, 3, 0, 2, 3, 0,
];
for (let j = 0; j < 32; j++) {
  const a = 4 * j,
    [bass, low, fifth, mid, top] = chords[harmony[j]];
  const quiet = [0, 6, 7, 10, 16, 20, 21, 22, 31].includes(j),
    strong = [3, 4, 8, 11, 12, 13, 18, 27, 28, 29, 30].includes(j);
  const v = quiet ? 0.49 : strong ? 1 : 0.76;
  const d = j === 31 ? 2.85 : 3.88;
  string(a, bass, d, 0.26 * v, 0.04);
  string(a + 0.043, low, d, 0.28 * v, 0.24);
  string(a + 0.023, fifth, d, 0.17 * v, -0.26);
  for (const pan of [-0.65, 0.49]) {
    string(a + 0.06 * rand(), mid, d, v * 0.083, pan);
    string(a + 0.07 * rand(), top, d, v * 0.062, -pan);
  }
  let beat = 0;
  for (const term of phrases[j].split(" ")) {
    const n = notes[term[0]],
      len = Number(term[1]) * 0.5,
      at = a + beat + 0.032;
    if (n) {
      const vol = 0.83 + 0.18 * rand();
      if ([0, 1, 2, 6, 10, 16, 20, 21, 23, 31].includes(j))
        pluck(
          at,
          n + ([0, 2, 10, 21].includes(j) ? 12 : 0),
          0.36 * vol,
          -0.14,
          len > 1 ? 1 : 0,
          1.2,
        );
      else {
        if (beat === 0 && j % 3 === 1) pluck(at - 0.094, n - 2, 0.14, -0.5);
        pipe(
          at,
          n + (j === 4 ? 12 : 0),
          len * 0.98,
          (0.176 + v * 0.082) * vol,
          j % 2 ? 0.19 : -0.22,
          len >= 0.75 ? 1.3 : 0.33,
        );
        pluck(at + 0.011, n, 0.196 * v, 0.42);
        if (strong) string(at, n - 12, len * 0.86, 0.164, 0.07);
      }
      if (len > 1 && j !== 31) {
        pluck(at + 0.68, n - 12, 0.16, -0.5, 0.5);
        pluck(at + 0.94, n - 5, 0.082, -0.19);
      }
    }
    beat += len;
  }
  if (beat !== 4) throw Error("Check phrase " + j);
  if (j === 31) continue;
  const arp = [low, fifth, mid, fifth, top, mid, fifth, mid];
  for (let i = 0; i < 8; i++) {
    const b = a + i * 0.5;
    if (!quiet || [0, 3, 6].includes(i))
      pluck(
        b + 0.005 * rand(),
        arp[i],
        v * (i % 4 === 0 ? 0.32 : 0.146),
        -0.53 + 0.35 * sin(i),
        0,
        0.89,
      );
    if ((strong || j === 23 || j === 25) && i % 2 === 0)
      pluck(b + 0.255, arp[(i + 3) % 8] + 12, 0.084, 0.4, 0.3, 0.6);
    if ((a >= 32 && a < 40) || (a >= 44 && a < 58) || a >= 92)
      wood(b + 0.24, i % 2 ? 0.052 : 0.071, 0.31);
  }
}
for (const t of [
  1.45, 5.53, 9.55, 13.35, 18.48, 22.65, 31.23, 35.4, 43.22, 49.5, 53.28, 57.28,
  68.42, 74.35, 87.37, 91.52, 99.57, 109.22, 115.22, 121.35,
]) {
  const a = [57, 59, 62, 64, 66, 69, 71, 74, 76, 78];
  const back = t > 20 && t < 40;
  a.forEach((n, i) =>
    pluck(
      t + i * 0.045,
      back ? a[9 - i] : n,
      0.079 + (0.046 * i) / 10,
      (0.8 * i) / 10 - 0.4,
      0,
      0.64,
    ),
  );
  haze(t - 0.39, 1.3, 0.114, -0.3, 377, 5717, (x) => sin(PI * x) ** 3);
}
for (let j = 0; j < 12; j++) {
  const a = 44 + j * 0.5;
  drum(a + 0.123, j % 4 === 0 ? 1.01 : 0.69, -0.12);
  drum(a + 0.37, 0.24, 0.26, 1.72);
  haze(
    a + 0.1,
    0.46,
    0.39,
    0.4,
    891,
    4528,
    (v) => sin(v * PI) ** 2 * exp(-v * 1.8),
  );
}
for (const [a, b] of [
  [13, 19],
  [32, 36],
  [49, 58],
  [96, 100],
  [109, 122],
]) {
  for (let t = a; t < b; t += 0.5) {
    if (t === 49 || t === 49.5) continue;
    if (t % 2 === 0 || t % 2 === 1.5) drum(t, t % 2 === 0 ? 0.72 : 0.4, -0.06);
    if (t % 2 === 1 || t % 2 === 0.5) {
      drum(t, 0.27, 0.23, 1.71);
      wood(t, 0.117, 0.5);
    }
    if (t % 2 === 1.5) drum(t + 0.25, 0.28, -0.31, 1.5);
  }
}
for (const t of [13.03, 43.15, 53.02, 109.03, 114.95]) {
  for (let j = 0; j < 11; j++)
    drum(t + 0.082 * j, 0.14 + 0.038 * j, 0.27 * sin(j), 1.38 + 0.3 * sin(j));
}
for (const t of [14, 44, 54, 110, 111.5, 113, 114.5, 116, 120, 122])
  gong(t, t < 110 ? 0.3 : 0.43);
for (const [t, n] of [
  [0.04, 50],
  [1.88, 86],
  [6, 74],
  [10, 57],
  [19, 81],
  [26, 57],
  [36, 74],
  [40, 50],
  [40.03, 62],
  [58, 81],
  [63.93, 47],
  [69, 74],
  [80, 54],
  [84, 45],
  [88, 81],
  [104, 57],
  [116, 62],
  [122, 50],
  [124, 74],
  [125.98, 86],
])
  bell(t, n, 0.18, t % 2 ? 0.22 : -0.19);

// Weather and local movement are printed into the same reference mix.
for (const p of [-0.68, 0.68]) {
  haze(
    0,
    128,
    0.073,
    p,
    119,
    701,
    (x) => 0.41 + 0.18 * cos(56 * x) + 0.24 * sin(x * 13),
  );
  haze(25.8, 6.4, 0.17, p, 1003, 9240, (x) => sin(PI * x) ** 0.31);
  haze(13.2, 3.8, 1.1, p, 44, 123, (x) => sin(PI * x) ** 0.46 * exp(-x * 2.2));
  for (const t of [32.09, 33.46, 35.07, 40.53, 64.2, 66.3, 84.32]) {
    haze(
      t + p * 0.11,
      1.77,
      0.275,
      p,
      188,
      3001,
      (x) => sin(PI * x) ** 0.8 * (0.71 + 0.24 * sin(40 * x)),
    );
  }
}
for (const a of [6, 10, 23.3, 32, 40, 54, 65, 75, 80, 92, 117]) {
  for (let i = 0; i < 76; i++) {
    const t = a + rand() * 2.56;
    if (a === 92 || a === 32 || a === 40 || a === 65) {
      const f = 490 + rand() * 1310;
      const span = 0.023 + 0.039 * rand();
      play(
        t,
        span,
        0.029,
        rand() * 1.5 - 0.75,
        (u) =>
          sin(tau * f * u * (1 + 0.7 * u)) * exp(-93 * u) * min(1, 3200 * u),
      );
      haze(t, span, 0.061, rand() * 1.5 - 0.75, 1713, 5500, (x) => exp(-8 * x));
    } else
      haze(t, 0.054, 0.15 * rand(), rand() * 1.6 - 0.8, 430, 8091, (x) =>
        exp(-8 * x),
      );
  }
}
for (const a of [19.46, 36.22, 100.33, 102.1]) {
  for (let i = 0; i < 3; i++)
    play(
      a + i * 0.19,
      0.143,
      0.053,
      0.54 - 0.5 * i,
      (t) =>
        sin(14780 * t + 3640 * t * t + 23 * sin(t * 36 + i)) *
        sin((PI * t) / 0.143) ** 2,
    );
}
// Answer the calls with a quieter string and a second, lower drum skin.
for (const [at, n] of [
  [2.32, 74],
  [6.81, 71],
  [11.5, 81],
  [15.66, 69],
  [20.48, 78],
  [29.77, 59],
  [38.12, 74],
  [41.34, 62],
  [58.68, 78],
  [60.63, 81],
  [69.47, 74],
  [76.2, 74],
  [86.67, 62],
  [93.42, 69],
  [103.31, 74],
  [107.38, 62],
  [121.57, 74],
]) {
  pluck(at, n, 0.106, 0.53, 1.36, 1.31);
  pluck(at + 0.291, n - 5, 0.103, 0.62, 0, 1.13);
}
for (const [a, b] of [
  [44.125, 49.92],
  [54, 57.92],
  [110, 121.95],
]) {
  for (let t = a; t < b; t += 0.5) {
    const beat = Math.round((t - a) * 2);
    const v = beat % 4 === 0 ? 0.61 : 0.38;
    drum(t, v, 0.12, 0.87);
    wood(t + 0.006, v * 0.44, -0.3);
    if (beat % 4 === 3) drum(t + 0.333, 0.25, -0.34, 1.79);
    if (t > 109 && beat % 2 === 1)
      haze(t, 0.42, 0.19, 0.28, 3900, 9782, (x) => exp(-6 * x));
  }
}
for (const a of [116.5, 117.55, 119.2, 120.6, 122.25, 123.38, 125.23]) {
  drum(a, 0.38, -0.06, 0.75);
  haze(a, 1.52, 0.45, rand() - 0.5, 218, 4096, (u) => exp(-4 * u));
  for (let i = 0; i < 26; i++)
    haze(
      a + 0.17 + rand() * 0.8,
      0.096,
      0.22 * rand(),
      rand() * 1.6 - 0.8,
      750,
      7785,
      (x) => exp(-8 * x),
    );
}
// Cross-fed, damped delay bank.
const left = new Float32Array(N),
  right = new Float32Array(N);
for (const [d, e] of [
  [2833, 3911],
  [4571, 5573],
  [6619, 7817],
  [9629, 11173],
  [13297, 14983],
  [17539, 16363],
]) {
  const a = new Float32Array(d),
    b = new Float32Array(e);
  let lp = 0,
    rp = 0;
  for (let i = 0; i < N; i++) {
    const l = a[i % d],
      r = b[i % e];
    lp += 0.46 * (l - lp);
    rp += 0.44 * (r - rp);
    a[i % d] = L[i] + rp * 0.58 + lp * 0.29;
    b[i % e] = R[i] + lp * 0.58 - rp * 0.29;
    left[i] += l * 0.106;
    right[i] += r * 0.106;
  }
}
const out = Buffer.alloc(44 + N * 4);
out.write("RIFF");
out.writeUInt32LE(N * 4 + 36, 4);
out.write("WAVEfmt ", 8);
out.writeUInt32LE(16, 16);
out.writeUInt16LE(1, 20);
out.writeUInt16LE(2, 22);
out.writeUInt32LE(rate, 24);
out.writeUInt32LE(rate * 4, 28);
out.writeUInt16LE(4, 32);
out.writeUInt16LE(16, 34);
out.write("data", 36);
out.writeUInt32LE(N * 4, 40);
let rms = 0,
  peak = 0;
for (let i = 0; i < N; i++) {
  const amp = 25900 * min(1, i / 680, (N - 1 - i) / (rate * 1.17));
  const l = Math.round(tanh((L[i] + left[i]) * 0.86) * amp),
    r = Math.round(tanh((R[i] + right[i]) * 0.86) * amp);
  out.writeInt16LE(l, 44 + 4 * i);
  out.writeInt16LE(r, 46 + 4 * i);
  rms += (l * l + r * r) / 2;
  peak = max(peak, Math.abs(l), Math.abs(r));
}
console.log({
  frames: N / 1600,
  peakDb: 20 * Math.log10(peak / 32768),
  rmsDb: 20 * Math.log10(Math.sqrt(rms / N) / 32768),
});
mkdirSync("public/assets/audio", { recursive: true });
writeFileSync("public/assets/audio/year-of-the-fish.wav", out);
