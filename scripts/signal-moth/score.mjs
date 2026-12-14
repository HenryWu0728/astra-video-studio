// 18 bars at 120 BPM. All oscillators, transients and spaces are synthesized here.
import { writeFileSync } from "node:fs";
const sr = 48000,
  total = 36 * sr,
  tau = Math.PI * 2;
const { sin, cos, exp, tanh, sqrt, abs, floor, min, max, pow } = Math;
let state = 87112;
const random = () =>
  (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
const white = () => 2 * random() - 1;
const sat = (x) => min(1, max(0, x));
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const smooth = (x, a, b) => {
  let u = sat((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const stereo = () => [new Float32Array(total), new Float32Array(total)];
const drums = stereo(),
  music = stereo(),
  world = stereo(),
  send = stereo(),
  echo = stereo();
function note(bus, time, duration, amp, pan, space, delay, fn) {
  const start = Math.round(time * sr),
    len = Math.round(duration * sr);
  const L = amp * sqrt(1 - pan),
    R = amp * sqrt(1 + pan);
  for (let i = 0; i < len; i++) {
    const p = (start + i + total) % total;
    const x = fn(i / sr, i / len, i) * min(1, (len - i) / 64);
    const l = L * x,
      r = R * x;
    bus[0][p] += l;
    bus[1][p] += r;
    send[0][p] += space * l;
    send[1][p] += space * r;
    echo[0][p] += delay * l;
    echo[1][p] += delay * r;
  }
}
function filter(cut) {
  let y = 0,
    k = 1 - exp((-tau * cut) / sr);
  return (x) => (y += k * (x - y));
}
function noise(lo, hi) {
  const a = filter(lo),
    b = filter(hi);
  return () => {
    let x = white();
    return b(x) - a(x);
  };
}
function bell(t, n, g, pan = 0, bright = 1) {
  const w = tau * hz(n),
    air = noise(2500, 9400);
  note(music, t, 2.94, g, pan, 0.58, 0.37, (a) => {
    const strike = exp(-a * 39);
    const x = w * a + 0.13 * sin(w * 2.006 * a) * exp(-a * 4);
    return (
      (1 - exp(-a * 2130)) *
      (sin(x) * exp(-a * 3.2) +
        0.43 * sin(2.003 * x) * exp(-a * 5.3) +
        bright *
          (0.22 * sin(3.039 * x) * exp(-a * 7.9) +
            0.2 * sin(5.469 * x) * exp(-a * 9) +
            0.12 * sin(7.12 * x) * exp(-a * 22) +
            air() * strike * 0.16))
    );
  });
}
function reed(t, n, d, g, pan, slide = 0) {
  const w = tau * hz(n);
  const air = noise(700, 3900);
  note(music, t, d + 0.5, g, pan, 0.47, 0.34, (a) => {
    const env = (1 - exp(-a * 27)) * exp(-max(0, a - d) * 9);
    const p =
      w * (a + slide * 0.0033 * (1 - exp(-a * 25))) +
      0.23 * sin(31 * a) * smooth(a, 0.07, 0.28);
    return (
      env *
      (sin(p + 0.21 * sin(p * 2)) +
        0.21 * sin(2.002 * p) +
        0.16 * sin(3 * p) +
        0.067 * sin(p * 5) +
        0.046 * air()) *
      (0.87 + 0.13 * cos(a * 29))
    );
  });
}
function pluck(t, n, g, pan, decay = 1) {
  const w = tau * hz(n),
    touch = noise(650, 6200);
  note(music, t, 1.1 * decay, g, pan, 0.26, 0.36, (a) => {
    const p = w * a + 0.24 * (1 - exp(-a * 320));
    return (
      (1 - exp(-a * 1400)) *
      (sin(p + 1.48 * sin(p * 1.999) * exp(-a * 24)) +
        0.39 * sin(p * 2.006) +
        0.23 * sin(3.009 * p) * exp(-a * 11) +
        touch() * exp(-a * 72) * 0.39) *
      exp((-a * 7.6) / decay)
    );
  });
}
function strings(t, notes, d, g, fast = false) {
  notes.forEach((n, i) => {
    for (let j = 0; j < 5; j++) {
      const pan = 0.79 * white(),
        w = tau * hz(n) * 2 ** (white() * 0.008);
      const phase = tau * random(),
        flutter = 4 + random() * 2;
      let y = 0,
        yp = 0;
      note(
        music,
        t + 0.022 * random(),
        d + 0.62,
        g * 0.27,
        pan,
        0.62,
        0,
        (a) => {
          const p = w * a + phase + 0.117 * sin(a * tau * flutter + phase);
          const intensity = fast
            ? 0.65 + 0.35 * cos(4 * Math.PI * a)
            : 0.4 + 0.6 * smooth(a, 0, d);
          const shape = 2 * ((p / tau) % 1) - 1;
          const k = 0.11 + 0.21 * intensity;
          y += k * (shape - y);
          yp += k * (y - yp);
          const env =
            smooth(a, 0, fast ? 0.075 : 0.47) *
            (1 - smooth(a, d - 0.12, d + 0.6));
          return (
            env *
            (0.57 * sin(p) + 0.67 * yp + 0.15 * sin(2 * p)) *
            (0.69 + 0.31 * intensity)
          );
        },
      );
    }
  });
}
function sub(t, n, d, g, grit = 0.4) {
  const w = tau * hz(n);
  note(music, t, d + 0.09, g, 0, 0.016, 0, (a) => {
    const p = w * a + 0.5 * (1 - exp(-a * 103));
    const env = smooth(a, 0, 0.013) * (1 - smooth(a, d - 0.036, d + 0.08));
    const edge =
      sin(p * 2 + 0.27 * sin(p * 4)) +
      0.54 * sin(p * 3) +
      0.32 * sin(4 * p) +
      0.2 * sin(p * 7);
    return (
      env *
      (sin(p) * 0.89 +
        grit * tanh(edge * 2.6) * (0.31 + 0.77 * exp(-a * 7)) +
        0.13 * sin(p * 2.013))
    );
  });
}
const kicks = [];
function kick(t, g = 1) {
  kicks.push(t);
  const click = noise(1100, 6600);
  note(drums, t, 0.69, 0.58 * g, 0, 0.039, 0, (a) => {
    const p =
      tau * (47 * a + 2.9 * (1 - exp(-39 * a)) + 0.29 * (1 - exp(-370 * a)));
    return tanh(sin(p) * 1.54) * exp(-a * 8.8) + click() * 1.14 * exp(-a * 242);
  });
}
function snap(t, g = 1) {
  const band = noise(760, 9700),
    wire = noise(4300, 11700);
  note(drums, t, 0.44, 0.33 * g, -0.04, 0.33, 0.1, (a) => {
    const claps =
      exp(-a * 45) + exp(-abs(a - 0.011) * 340) + exp(-abs(a - 0.022) * 233);
    const p = tau * (186 * a + 1.1 * (1 - exp(-a * 109)));
    return (
      (0.76 * sin(p) + 0.31 * sin(p * 1.59)) * exp(-a * 24) +
      band() * (1.62 * exp(-a * 15) + claps * 0.58) +
      wire() * 0.42 * exp(-a * 11)
    );
  });
}
function hat(t, g, pan, open = false) {
  const s = noise(6200, 17200),
    b = noise(3100, 9500);
  note(drums, t, 0.35, g, pan, 0.22, 0.14, (a) => {
    const x = sin(tau * 4211 * a + 1.1 * sin(tau * 3660 * a));
    return (s() * 2 + b() * 0.33 + x * 0.27) * exp(-a * (open ? 15 : 72));
  });
}
function relay(t, g, p) {
  const s = noise(380, 9500);
  note(world, t, 0.2, g, p, 0.42, 0.08, (a) => {
    return (
      s() * exp(-a * 150) +
      0.42 * sin(tau * 1301 * a) * exp(-a * 123) +
      0.5 * sin(tau * 451 * a) * exp(-a * 63) +
      0.22 * sin(tau * 2474 * a) * exp(-a * 78)
    );
  });
}
function wind(t, d, g, p, low = 180) {
  const a = noise(low * 0.24, low),
    b = noise(640, 2900),
    c = noise(3900, 8610);
  note(world, t - d * 0.59, d, g, p, 0.35, 0, (s, u) => {
    const pressure = exp(-((u - 0.59) ** 2) * 32);
    return (
      (a() * 9 + b() * pressure * 1.17 + c() * 0.34) *
      pressure *
      smooth(u, 0, 0.19) *
      (1 - smooth(u, 0.88, 1))
    );
  });
}
function bend(t, d, start, end, g, pan = 0) {
  const k = Math.log(end / start) / d;
  note(world, t, d, g, pan, 0.43, 0.14, (a, u) => {
    const p = (tau * start * (exp(k * a) - 1)) / k;
    return (
      (sin(p) + 0.45 * sin(2.01 * p) + 0.16 * sin(4 * p)) *
      sin(Math.PI * u) ** 1.6
    );
  });
}
// Rain outside the casing. The two diffuse channels overlap the loop point.
for (const pan of [-0.77, 0.77]) {
  const h = noise(1900, 8800),
    l = noise(70, 450);
  note(world, 0, 36, 0.044, pan, 0, 0, (a) => {
    const street = 1 - smooth(a, 3.2, 6.5) + smooth(a, 28, 34);
    return (
      (2.1 * h() + 7 * l()) *
      (0.19 + 0.81 * street) *
      (0.79 + 0.21 * sin((tau * a) / 4))
    );
  });
  for (let j = 0; j < 345; j++) {
    const t = (random() * 10 + 30.6) % 36,
      w = tau * (820 + random() * 2980);
    note(
      world,
      t,
      0.087,
      0.006 + 0.013 * random(),
      white() * 0.91,
      0.22,
      0,
      (a) => (white() + sin(w * a * (1 + a * 6)) * 0.78) * exp(-a * 111),
    );
  }
}
for (const time of [0.15, 1.15, 2.15, 32.6, 33.15, 34.15, 35.15]) {
  relay(time, 0.17, -0.21);
  relay(time + 0.042, 0.07, 0.12);
}
bell(0.18, 74, 0.116, -0.26);
bell(1.18, 81, 0.101, 0.24);
bell(2.18, 76, 0.117, -0.17);
strings(-0.02, [38, 45, 57, 64], 3.52, 0.068);
sub(0.17, 38, 2.55, 0.129, 0.16);
bend(1.42, 1.53, 81, 317, 0.087, -0.18);
wind(2.42, 1.1, 0.137, -0.28);
wind(3.87, 1.21, 0.32, 0.36, 247);
bend(3.09, 0.99, 883, 62, 0.143, 0.23);
for (let i = 0; i < 8; i++)
  relay(2.54 + 0.138 * i - 0.003 * i * i, 0.066 + i * 0.009, -0.36 + 0.095 * i);
const chords = [
  [34, 41, 50, 57, 60, 65],
  [36, 43, 52, 55, 62, 67],
  [38, 45, 53, 60, 64, 69],
  [33, 40, 48, 55, 60, 64],
  [34, 41, 50, 57, 60, 65],
  [36, 43, 52, 55, 62, 67],
  [38, 45, 53, 60, 64, 69],
  [41, 48, 57, 60, 67, 72],
  [34, 41, 50, 57, 60, 65],
  [36, 43, 52, 55, 62, 67],
  [38, 45, 53, 60, 64, 69],
  [34, 41, 50, 57, 60, 65],
  [31, 38, 46, 53, 57, 62],
  [33, 40, 48, 52, 55, 64],
];
for (let bar = 0; bar < chords.length; bar++) {
  const t = 4 + 2 * bar,
    c = chords[bar],
    drop = bar >= 5 && bar < 11;
  const energy =
    bar < 4 ? 0.78 : bar === 4 ? 0.53 : drop ? 1 : bar === 11 ? 0.68 : 0.39;
  strings(t, c.slice(1), bar === 4 ? 1.24 : 1.94, 0.082 * energy, drop);
  if (bar < 5 || bar > 10) {
    sub(t, c[0], bar === 4 ? 1.15 : 1.89, 0.298 * energy, 0.36);
  } else {
    for (const [a, x, l] of [
      [0, 0, 0.66],
      [0.75, 12, 0.17],
      [1.12, 0, 0.31],
      [1.5, 0, 0.29],
      [1.875, 7, 0.114],
    ])
      sub(t + a, c[0] + x, l, 0.314, 0.58);
  }
  const pattern = bar % 2 ? [1, 3, 4, 2, 5, 3, 4, 2] : [1, 3, 4, 5, 2, 4, 3, 5];
  for (let j = 0; j < 8; j++) {
    if ((bar === 4 && j >= 5) || (bar > 11 && j % 2)) continue;
    const on = t + 0.25 * j + (j % 2 ? 0.012 : 0);
    pluck(
      on,
      c[pattern[j]] + 12,
      0.09 * energy * (j % 2 ? 0.67 : 1),
      0.57 * sin(4 * j + bar),
      drop ? 0.79 : 1.27,
    );
    if (drop && [1, 4, 6].includes(j))
      pluck(on + 0.125, c[3] + 12, 0.057, -0.44, 0.61);
  }
  if (bar === 4) {
    for (let j = 0; j < 10; j++) snap(t + (1.22 * j) / 10, 0.08 + 0.027 * j);
    continue;
  }
  if (bar < 12) {
    const times = bar % 2 ? [0, 0.625, 1.375, 1.75] : [0, 0.75, 1.5];
    for (const a of times) kick(t + a, energy * (a === 0 ? 1 : 0.81));
    snap(t + 1, energy);
    if (drop || bar === 3) snap(t + 1.878, 0.31 * energy);
    for (let i = 0; i < 16; i++) {
      if (i % 2 && !drop && i !== 7) continue;
      hat(
        t + i * 0.125 + (i % 2 ? 0.013 : 0),
        energy * (i % 4 === 2 ? 0.121 : i % 2 ? 0.045 : 0.063),
        0.4 * white(),
        i === 6 || i === 14,
      );
    }
  }
}
for (const [t, n, d] of [
  [4, 74, 0.6],
  [4.75, 81, 0.3],
  [5.5, 76, 0.3],
  [6.25, 79, 0.45],
  [7.25, 72, 0.41],
  [8, 74, 0.48],
  [8.75, 81, 0.4],
  [9.5, 84, 0.2],
  [10.12, 83, 0.36],
  [10.75, 79, 0.32],
  [11.5, 76, 0.28],
  [12, 77, 0.78],
]) {
  bell(t, n, 0.099, 0.25 * sin(t * 3), 0.52);
  reed(t, n - 12, d, 0.073, -0.17);
}
for (const [t, n, d] of [
  [14, 74, 0.61],
  [14.75, 79, 0.61],
  [15.5, 76, 0.38],
  [16, 77, 1.06],
  [17.25, 76, 0.2],
  [17.5, 74, 0.37],
  [18, 72, 0.72],
  [18.75, 69, 0.46],
  [19.5, 72, 0.26],
  [19.75, 76, 0.19],
  [20, 77, 0.67],
  [20.75, 81, 0.46],
  [21.5, 84, 0.36],
  [22, 83, 0.61],
  [22.75, 79, 0.51],
  [23.5, 76, 0.34],
  [24, 77, 0.64],
  [24.75, 76, 0.3],
  [25.25, 74, 1.27],
  [26.75, 69, 0.43],
  [27.5, 72, 0.35],
  [28, 74, 0.88],
  [29, 69, 0.64],
  [30, 64, 1.56],
]) {
  reed(t, n, d, 0.103, 0.035, -0.35);
  reed(t + 0.017, n - 12, d, 0.084, -0.24, 0.23);
  bell(t, n + 12, 0.059, 0.39, 0.35);
}
for (let j = 0; j < 12; j++) {
  const t = 7.96 + 0.33 * j;
  relay(t, 0.097, j % 2 ? 0.69 : -0.64);
  bend(t, 0.32, 179 + 29 * j, 63, 0.069, j % 2 ? 0.57 : -0.57);
}
wind(8.53, 1.22, 0.177, -0.47);
wind(9.77, 1.53, 0.196, 0.43);
bend(10.15, 2.97, 55, 582, 0.095);
wind(12.7, 1.8, 0.23, -0.23);
wind(14.05, 1.26, 0.29, 0.2, 360);
bend(13.89, 0.96, 136, 34, 0.21);
for (const time of [
  15.78, 17.48, 18.09, 19.83, 21.18, 22.67, 24.36, 25.76, 26.62, 27.65, 28.49,
  29.37, 30.53, 31.69,
]) {
  const s = time < 26 ? 0.79 : 0.43;
  wind(time, 1.12 * s, 0.136 * s, -0.69);
  wind(time + 0.083, 0.91 * s, 0.122 * s, 0.72, 390);
  relay(time - 0.05, 0.036 * s, 0.32);
}
bend(18, 1.4, 138, 51, 0.119, -0.47);
wind(21, 1.73, 0.154, 0.49);
wind(26, 1.8, 0.19, -0.47);
bend(25.5, 1.34, 450, 61, 0.125);
bell(28, 74, 0.068, -0.31);
bell(29, 81, 0.069, 0.31);
bell(30, 76, 0.073);
strings(30.8, [45, 53, 57, 62, 64], 2.43, 0.047);
bend(31.38, 1.26, 670, 74, 0.093, 0.16);
wind(32.43, 1.4, 0.12, 0.03, 350);
kick(32.65, 0.57);
sub(32.65, 38, 1.76, 0.166, 0.12);
bell(32.65, 74, 0.099, 0.04);
bell(32.67, 62, 0.083, -0.2, 0.47);
// A dotted eighth ping-pong and a damped feedback delay network with
// coprime delay lengths. Feed the tail through the loop before printing.
const mix = stereo();
const delays = [1493, 1733, 2081, 2399, 2707, 3163, 3637, 4051].map(
  (n) => new Float32Array(n),
);
const z = new Float64Array(8);
const lp = [filter(4300), filter(4300)];
const duck = new Float32Array(total);
duck.fill(1);
for (const t of kicks)
  for (let i = 0; i < sr * 0.33; i++) {
    const j = Math.round(t * sr) + i;
    duck[j] = min(duck[j], 1 - 0.56 * exp(-i / (sr * 0.105)));
  }
for (let i = -sr * 5; i < total; i++) {
  const j = (i + total) % total;
  for (let ch = 0; ch < 2; ch++) {
    const prev = (j + total - 18000) % total;
    const e = lp[ch](echo[1 - ch][prev]);
    echo[ch][j] += e * 0.39;
    send[ch][j] += 0.46 * e;
    mix[ch][j] =
      drums[ch][j] + world[ch][j] + duck[j] * (music[ch][j] + 0.64 * e);
  }
  let sum = 0;
  for (let m = 0; m < 8; m++) {
    const line = delays[m],
      x = line[(i + sr * 5) % line.length];
    z[m] += 0.57 * (x - z[m]);
    sum += z[m];
    mix[m % 2][j] += 0.28 * z[m];
  }
  for (let m = 0; m < 8; m++) {
    const line = delays[m];
    line[(i + sr * 5) % line.length] =
      0.778 * (sum * 0.25 - z[m]) + (m < 4 ? 1 : -1) * send[m % 2][j] * 0.39;
  }
}
const wav = Buffer.alloc(44 + 4 * total);
wav.write("RIFF");
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(sr, 24);
wav.writeUInt32LE(sr * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(total * 4, 40);
for (let ch = 0; ch < 2; ch++) {
  const dc = filter(26);
  for (let i = -sr; i < total; i++) {
    const v = mix[ch][(i + total) % total],
      x = v - dc(v);
    if (i < 0) continue;
    const gate = smooth(i, 0, 275) * smooth(total - i, 0, 275);
    wav.writeInt16LE(
      Math.round(32767 * 0.836 * gate * tanh(x * 1.34)),
      44 + 4 * i + 2 * ch,
    );
  }
}
writeFileSync("public/assets/audio/signal-moth.wav", wav);
