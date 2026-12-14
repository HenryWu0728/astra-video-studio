import { readFileSync, writeFileSync } from "node:fs";

const bank = "public/assets/luojia-spring/";
const index = JSON.parse(readFileSync(bank + "instruments.json"));
const buffer = readFileSync(bank + "orchestra.wav");
const pcm = new Int16Array(
  buffer.buffer,
  buffer.byteOffset + 44,
  (buffer.length - 44) / 2,
);
const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const smooth = (x) => {
  const y = clamp(x);
  return y * y * (3 - 2 * y);
};
export const rate = 48000,
  length = rate * 34,
  pi = Math.PI,
  tau = pi * 2;
const make = () => new Float64Array(length);
const left = make(),
  right = make(),
  space = make(),
  reflections = make();
let seed = 20260323;
export function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export const noise = () => random() * 2 - 1;
export function voice(start, seconds, pan, wet, fn) {
  const first = Math.round(start * rate),
    n = Math.round(seconds * rate),
    moving = typeof pan === "function";
  let l = 1,
    r = 1;
  if (!moving) {
    l = Math.sqrt(1 - pan);
    r = Math.sqrt(1 + pan);
  }
  for (let i = 0; i < n && i + first < length; i++) {
    const t = i / rate,
      p = i + first,
      a = fn(t, i, i / n);
    if (p < 0) continue;
    if (moving) {
      const x = pan(t, i / n);
      l = Math.sqrt(1 - x);
      r = Math.sqrt(1 + x);
    }
    left[p] += a * l;
    right[p] += a * r;
    space[p] += a * wet * l;
    reflections[p] += a * wet * r;
  }
}
const lead = {
  horn: 0.076,
  trombone: 0.061,
  trumpet: 0.047,
  cello: 0.083,
  violin: 0.082,
  flute: 0.084,
  harp: 0.01,
  shortViolin: 0.035,
  shortCello: 0.032,
};
const position = {
  horn: -0.22,
  trombone: 0.3,
  trumpet: 0.15,
  cello: 0.27,
  violin: -0.39,
  flute: 0.058,
  harp: -0.16,
  shortViolin: -0.33,
  shortCello: 0.347,
};
// The arrangement is specified in quarter notes. Velocity controls the RMS of a note, independent of recording headroom.
export function note(
  type,
  beat,
  midi,
  beats,
  velocity,
  pan = position[type] || 0,
  wet = 0.46,
  detune = 0,
) {
  const available = index.filter((x) => x.type === type && x.name !== "horn28");
  const sample = available.reduce((a, b) =>
    Math.abs(a.midi - midi) < Math.abs(b.midi - midi) ? a : b,
  );
  const pluck = type === "harp",
    staccato = type.startsWith("short");
  const pre = lead[type] || 0;
  const transposition =
    2 ** ((midi + detune + noise() * 0.021 - sample.midi) / 12);
  const step = (44100 / rate) * transposition;
  const duration = beats * 0.5;
  const release = staccato ? 0.152 : pluck ? 0.38 : 0.196;
  const seconds = Math.min(
    pre + duration + release,
    (sample.count - 2) / step / rate,
  );
  const gain = (0.063 * velocity) / sample.rms;
  const attack = staccato || pluck ? 0.003 : Math.min(0.13, duration * 0.21);
  const decay = seconds - pre - duration;
  const start = beat * 0.5 - pre + noise() * (staccato ? 0.006 : 0.012);
  voice(start, seconds, pan, wet, (t, i) => {
    const q = i * step,
      k = Math.floor(q),
      a = sample.offset + k;
    const value = (pcm[a] + (pcm[a + 1] - pcm[a]) * (q - k)) / 32768;
    const f = t / duration;
    let env =
      smooth(t / attack) *
      smooth((seconds - t) / Math.min(release, Math.max(0.046, decay)));
    if (!pluck && !staccato)
      env *= 0.75 + 0.25 * Math.sin(pi * clamp(f)) + 0.1 * Math.sin(8.3 * t);
    return value * gain * env;
  });
}
export function drum(
  name,
  beat,
  level,
  pan = 0,
  wet = 0.38,
  pitch = 0,
  limit = 6,
) {
  const sample = index.find((x) => x.name === name);
  const step = (44100 / rate) * 2 ** (pitch / 12);
  const seconds = Math.min((sample.count - 2) / step / rate, limit);
  const gain = (0.087 * level) / sample.rms;
  voice(beat * 0.5 - 0.003, seconds, pan, wet, (t, i) => {
    const q = i * step,
      k = Math.floor(q),
      a = sample.offset + k;
    const value = (pcm[a] + (pcm[a + 1] - pcm[a]) * (q - k)) / 32768;
    return value * gain * smooth(t / 0.002) * smooth((seconds - t) * 4);
  });
}
export function swell(beat, duration, gain) {
  const sample = index.find((x) => x.name === "cymbal14");
  voice(beat * 0.5 - duration, duration, 0.056, 0.53, (t, i, f) => {
    const idx = sample.offset + Math.floor((duration - t) * 41700);
    return (
      (((pcm[idx] / 32768) * gain * 0.061) / sample.rms) *
      smooth(f) *
      smooth((duration - t) * 80)
    );
  });
}
export function foundation(beat, midi, beats, level) {
  const f = hz(midi),
    seconds = beats * 0.5 + 0.15;
  voice(beat * 0.5, seconds, 0, 0.043, (t, i, k) => {
    const a = tau * t * f;
    const env =
      (0.61 + 0.39 * Math.exp(-t * 4.1)) *
      smooth(t / 0.049) *
      smooth((seconds - t) / 0.22);
    return (
      level *
      0.153 *
      env *
      (Math.sin(a) +
        0.34 * Math.sin(a * 2.001) +
        0.21 * Math.sin(a * 3.002) +
        0.091 * Math.sin(4 * a))
    );
  });
}
export function impact(beat, level) {
  voice(beat * 0.5, 0.956, 0, 0.093, (t) => {
    const a =
      tau *
      (43 * t +
        3.83 * (1 - Math.exp(-t * 26)) +
        0.176 * (1 - Math.exp(-t * 270)));
    return (
      Math.tanh(Math.sin(a) * 1.48) *
      0.346 *
      level *
      smooth(t / 0.004) *
      Math.exp(-5 * t)
    );
  });
}
// Eight delay lines, mutually coupled through a Householder reflection, with shorter early echoes.
function hall() {
  const buffers = [1711, 2311, 2969, 3307, 3989, 4409, 4829, 5413].map(
    (n) => new Float64Array(n),
  );
  const out = new Float64Array(8),
    lp = new Float64Array(8);
  for (let i = 0; i < length; i++) {
    let sum = 0;
    for (let j = 0; j < 8; j++) {
      const b = buffers[j],
        k = i % b.length;
      lp[j] += 0.53 * (b[k] - lp[j]);
      out[j] = lp[j];
      sum += out[j] * 0.25;
    }
    for (let j = 0; j < 8; j++) {
      const b = buffers[j],
        k = i % b.length;
      b[k] =
        0.794 * (out[j] - sum) +
        0.39 * (j % 2 ? reflections[i] : space[i]) * (j % 3 ? 1 : -1);
    }
    left[i] += 0.55 * (out[0] - out[1] + out[2] - out[3]);
    right[i] += 0.55 * (out[4] - out[5] + out[6] - out[7]);
    if (i > 1600) {
      left[i] += reflections[i - 1389] * 0.32;
      right[i] += space[i - 1063] * 0.294;
    }
    if (i > 18003) {
      left[i] += space[i - 18000] * 0.176;
      right[i] += reflections[i - 12000] * 0.162;
    }
  }
}
export function writeScore() {
  hall();
  const file = Buffer.alloc(44 + length * 4);
  file.write("RIFF");
  file.writeUInt32LE(file.length - 8, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(2, 22);
  file.writeUInt32LE(rate, 24);
  file.writeUInt32LE(rate * 4, 28);
  file.writeUInt16LE(4, 32);
  file.writeUInt16LE(16, 34);
  file.write("data", 36);
  file.writeUInt32LE(length * 4, 40);
  let slow = 0,
    attack = 0,
    gain = 1;
  const memory = [
    { low: 0, dc: 0 },
    { low: 0, dc: 0 },
  ];
  for (let i = 0; i < length; i++) {
    const amp = (left[i] ** 2 + right[i] ** 2) * 0.5;
    slow += (amp - slow) / ((amp > slow ? 0.061 : 0.334) * rate);
    const control = 1.36 / (1 + Math.sqrt(slow) * 2.8);
    gain += (control - gain) * 0.003;
    const ahead = Math.min(i + 209, length - 1);
    attack = Math.max(
      attack * 0.9996,
      Math.abs(left[ahead]),
      Math.abs(right[ahead]),
    );
    const ceiling = 1.36 / Math.max(1.36, attack * gain);
    const fade = smooth(i / 284) * smooth((length - i) / 67300);
    for (let channel = 0; channel < 2; channel++) {
      const raw = channel ? right[i] : left[i],
        state = memory[channel];
      state.dc += (raw - state.dc) * 0.0021;
      state.low += (raw - state.low) * 0.267;
      const sample = raw - state.dc + 0.17 * (raw - state.low);
      const a = 0.841 * Math.tanh(sample * 1.39 * gain * ceiling) * fade;
      file.writeInt16LE(
        Math.round(clamp(a, -1, 1) * 32767),
        44 + 4 * i + channel * 2,
      );
    }
  }
  writeFileSync("public/assets/audio/luojia-spring.wav", file);
}
