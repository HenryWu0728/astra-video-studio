// 96 BPM. Eight measures, 75 video frames per measure, 1600 samples per frame.
import { writeFileSync } from "node:fs";
const hz = 48000,
  duration = 20,
  n = hz * duration,
  beat = 60 / 96;
const { sin, cos, PI, exp, tanh, pow } = Math;
const tau = 2 * PI;
const freq = (midi) => 440 * pow(2, (midi - 69) / 12);
const left = new Float64Array(n),
  right = new Float64Array(n);
const sendL = new Float64Array(n),
  sendR = new Float64Array(n);
let seed = 319069;
function noise() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function voice(start, length, amp, pan, wet, osc) {
  const offset = Math.round(start * hz),
    end = Math.min(n, offset + Math.floor(length * hz));
  for (let i = Math.max(offset, 0); i < end; i++) {
    const t = (i - offset) / hz;
    const env = Math.min(1, t * 1200, (length - t) * 32);
    const val = osc(t) * amp * env;
    const angle = ((1 + (typeof pan === "number" ? pan : pan(t))) * PI) / 4;
    const l = val * cos(angle),
      r = val * sin(angle);
    left[i] += l;
    right[i] += r;
    sendL[i] += l * wet;
    sendR[i] += r * wet;
  }
}
function glass(time, note, amp, pan, decay = 0.57) {
  const w = tau * freq(note);
  voice(time, decay * 6, amp, pan, 0.67, (t) => {
    const x = t * w;
    return (
      (1 - exp(-740 * t)) *
      (sin(x + 0.56 * exp(-t * 28) * sin(x * 3.01)) * exp(-t / decay) +
        0.39 * sin(2.001 * x) * exp((-t * 3.3) / decay) +
        0.22 * sin(4.17 * x) * exp((-t * 8) / decay) +
        0.056 * noise() * exp(-180 * t))
    );
  });
}
function bass(time, note, amp, len) {
  let w = tau * freq(note);
  voice(
    time,
    len,
    amp,
    0,
    0.05,
    (t) =>
      (1 - exp(-t * 17)) *
      Math.min(1, (len - t) * 2) *
      exp(-0.69 * t) *
      (sin(w * t) +
        0.39 * sin(2 * w * t) +
        0.15 * sin(3 * w * t) * exp(-t * 1.9)),
  );
}
function pad(time, chord, amp, len = 3.6) {
  chord.forEach((midi, j) => {
    for (const p of [-1, 1]) {
      const w = tau * freq(midi) * (1 + 0.0018 * p);
      const phase = PI * noise();
      voice(
        time,
        len,
        amp / (1 + j * 0.16),
        p * (0.37 + 0.1 * j),
        0.48,
        (t) => {
          const theta = t * w + phase + 0.27 * sin(t * 3.3 + j);
          const env = pow(sin((t / len) * PI), 1.34);
          return (
            env *
            (sin(theta) +
              0.21 * sin(2 * theta) +
              0.11 * sin(3 * theta) +
              0.061 * sin(4 * theta))
          );
        },
      );
    }
  });
}
function impact(time, amp) {
  voice(
    time,
    1.75,
    amp,
    0,
    0.07,
    (t) =>
      tanh(
        1.55 *
          sin(
            tau *
              (46.24 * t +
                2.3 * (1 - exp(-42 * t)) +
                0.41 * (1 - exp(-235 * t))),
          ),
      ) * exp(-5.4 * t),
  );
  voice(time, 0.16, amp * 0.35, 0, 0.48, (t) => noise() * exp(-112 * t));
}
function dust(time, amp, pan) {
  let lp = 0;
  voice(time, 0.23, amp, pan, 0.4, (t) => {
    const x = noise();
    lp += 0.77 * (x - lp);
    return (x - lp) * exp(-56 * t);
  });
}
function sweep(peak, len, amp, direction = 1) {
  for (const sign of [-1, 1]) {
    let lo = 0,
      hi = 0,
      mid = 0;
    voice(
      peak - len,
      len + 1.6,
      amp,
      (t) => direction * 0.51 * tanh((t - len) * 3) + sign * 0.4,
      0.72,
      (t) => {
        const u = t - len;
        const env = exp(-Math.abs(u) * (u < 0 ? 4.5 / len : 4.75));
        const x = noise();
        lo += 0.03 * (x - lo);
        mid += (0.04 + 0.21 * env) * (x - mid);
        hi += 0.66 * (x - hi);
        return (1.45 * lo + 0.66 * (mid - lo) + 0.17 * (hi - mid)) * env;
      },
    );
  }
}
// B minor to D major. The A-E-F# cell returns as the title arrives.
const harmony = [
  [35, 47, 54, 61, 62],
  [31, 47, 54, 57, 62],
  [38, 45, 54, 57, 64],
  [33, 45, 52, 59, 62],
  [31, 43, 50, 57, 59],
  [38, 45, 54, 57, 64],
  [33, 45, 52, 59, 61],
  [38, 45, 52, 54, 62],
];
harmony.forEach(([root, ...chord], i) => {
  const start = i * beat * 4;
  const base = [0.11, 0.16, 0.23, 0.235, 0.2, 0.29, 0.16, 0.2][i];
  bass(start, root, base, i === 7 ? 2.32 : 2.64);
  pad(start - 0.48, chord, base * 0.152, i === 7 ? 2.69 : 3.55);
});
glass(0.3, 69, 0.16, -0.1, 0.88);
glass(1.25, 76, 0.11, 0.31, 0.74);
glass(1.875, 78, 0.1, 0.41);
glass(2.5, 74, 0.18, -0.46);
glass(3.4375, 71, 0.12, 0.3);
glass(4.06, 69, 0.09, 0.44);
[
  2.5, 5, 6.5625, 7.5, 8.4375, 9.375, 10, 10.9375, 11.5625, 12.5, 15, 17.5,
].forEach((t, i) => {
  impact(
    t,
    [0.2, 0.39, 0.18, 0.38, 0.17, 0.19, 0.33, 0.18, 0.21, 0.46, 0.21, 0.23][i],
  );
});
for (let j = 0; j < 24; j++) {
  const time = 5 + (j * beat) / 2;
  const m = [
    62, 69, 76, 78, 74, 69, 66, 69, 64, 69, 74, 76, 73, 69, 64, 57, 59, 62, 66,
    69, 71, 74, 76, 81,
  ][j];
  glass(
    time,
    m,
    [0.13, 0.06, 0.085, 0.045, 0.102, 0.043, 0.064, 0.066][j % 8],
    0.51 * sin(j * 1.75),
    j > 19 ? 0.4 : 0.23,
  );
  dust(time + beat / 4, 0.053 + 0.027 * cos(j * 3.1), 0.55 * cos(j * 1.1));
}
for (const [time, midi, amp, pan] of [
  [5, 81, 0.073, 0.48],
  [7.5, 76, 0.12, -0.36],
  [10, 74, 0.127, 0.42],
  [12.5, 78, 0.188, -0.12],
  [12.507, 69, 0.146, 0.29],
  [12.526, 86, 0.053, -0.46],
  [13.4375, 76, 0.116, 0.38],
  [14.0625, 74, 0.09, 0.12],
  [15, 69, 0.144, -0.16],
  [15.625, 76, 0.118, 0.22],
  [16.25, 78, 0.162, 0.16],
  [17.5, 74, 0.18, -0.2],
  [17.519, 69, 0.11, 0.25],
  [17.545, 62, 0.12, 0],
])
  glass(time, midi, amp, pan, 0.84);
for (const [p, l, a, d] of [
  [0.3, 0.28, 0.068, 1],
  [2.5, 1.1, 0.18, -1],
  [5, 1.4, 0.27, 1],
  [7.5, 1, 0.16, -1],
  [9.85, 0.8, 0.14, 1],
  [12.48, 2.1, 0.32, 1],
  [15.7, 1.22, 0.16, 1],
  [17.5, 0.76, 0.08, -1],
])
  sweep(p, l, a, d);

// A stereo dotted delay into six damped combs with incommensurate lengths.
function spatial(send, other, dry, offset) {
  const delay = Math.round(0.75 * beat * hz);
  const wet = new Float64Array(n);
  for (let i = delay; i < n; i++) {
    wet[i] = other[i - delay] * 0.31 + wet[i - delay] * 0.39;
    dry[i] += wet[i];
  }
  for (const rate of [1429, 1777, 2053, 2251, 2579, 2963]) {
    const size = rate + offset;
    const ring = new Float64Array(size);
    let filter = 0;
    for (let i = 0; i < n; i++) {
      let j = i % size;
      filter += 0.38 * (ring[j] - filter);
      ring[j] = send[i] + 0.18 * other[i] + wet[i] + filter * 0.77;
      dry[i] += 0.11 * filter;
    }
  }
}
spatial(sendL, sendR, left, 0);
spatial(sendR, sendL, right, 157);
const wav = Buffer.alloc(44 + 4 * n);
wav.write("RIFF");
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(hz, 24);
wav.writeUInt32LE(4 * hz, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(4 * n, 40);
for (let i = 0; i < n; i++) {
  const fade =
    Math.min(1, i / (0.085 * hz)) *
    pow(Math.min(1, (n - i) / (0.84 * hz)), 1.62);
  const pcm = (x) => Math.round(28200 * tanh(2.26 * x) * fade);
  wav.writeInt16LE(pcm(left[i]), 44 + 4 * i);
  wav.writeInt16LE(pcm(right[i]), 46 + 4 * i);
}
writeFileSync("public/assets/audio/ideas-take-shape.wav", wav);
