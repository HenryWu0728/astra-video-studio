// Optional rebuild of the trimmed instrument bank from the upstream CC0 sources.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const dest = "public/assets/luojia-spring/",
  source = "references/luojia-spring/";
const entries = JSON.parse(readFileSync(dest + "instruments.json"));
const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const blocks = [],
  manifest = [];
let pos = 0;
for (const row of entries) {
  const { name, path, id } = row;
  const wav = readFileSync(
    existsSync(source + path) ? source + path : source + name + ".wav",
  );
  if (
    createHash("sha1")
      .update("blob " + wav.length + "\0")
      .update(wav)
      .digest("hex") !== id
  )
    throw Error(name);
  const fmt = wav.indexOf("fmt ") + 8,
    bytes = wav.readUInt16LE(fmt + 14) / 8,
    sr = wav.readUInt32LE(fmt + 4);
  if (
    sr !== 44100 ||
    wav.readUInt16LE(fmt + 2) !== 2 ||
    wav.readUInt16LE(fmt) !== 1
  )
    throw Error("PCM stereo expected");
  const data = wav.indexOf("data", fmt) + 8;
  const type = name.replace(/[0-9]+/g, "");
  const short = type.startsWith("short");
  const note = path.match(/_([A-G]#?)([0-6])_/);
  const midi = note
    ? names.indexOf(note[1]) +
      12 * (Number(note[2]) + 2) -
      (type === "harp" ? 12.064 : 0)
    : null;
  const time = short
    ? 0.76
    : {
        bass: 3.3,
        mallet: 1.45,
        sticks: 1.45,
        snare: 1.45,
        cymbal: 6.2,
        chimes: 3.65,
        crash: 4.8,
        harp: 3.9,
      }[type] || 3.67;
  const samples = Math.min(
    wav.readUInt32LE(data - 4) / (bytes * 2),
    Math.round(sr * time),
  );
  let peak = 0,
    energy = 0,
    block = 0,
    at = 0;
  const signal = new Float32Array(samples);
  for (let i = 0; i < samples; i++) {
    let a = 0;
    for (let ch = 0; ch < 2; ch++)
      a += wav.readIntLE(data + (2 * i + ch) * bytes, bytes) / 2 ** (8 * bytes);
    signal[i] = a;
    peak = Math.max(peak, Math.abs(a));
    block += a * a;
    if (i % 2205 === 2204) {
      energy = Math.max(energy, block);
      block = 0;
    }
  }
  const rms = Math.sqrt(energy / 2205);
  while (at < samples - 1 && Math.abs(signal[at]) < rms * 0.09) at++;
  const trim = Math.max(0, at - 165),
    count = samples - trim;
  const out = Buffer.alloc(count * 2);
  for (let i = 0; i < count; i++) {
    let gain = Math.min(1, (count - i) / 3600, (i + 1) / 45);
    out.writeInt16LE(
      Math.round((32350 * signal[i + trim] * gain) / peak),
      i * 2,
    );
  }
  const entry = {
    name,
    type,
    path,
    id,
    midi,
    offset: pos,
    count,
    rms: +((rms * 0.987) / peak).toFixed(5),
  };
  if (midi) {
    const center = sr / (440 * 2 ** ((midi - 69) / 12));
    let match = 0,
      pitch;
    for (const octave of [1, 0.5, 2]) {
      for (let j = -34; j <= 34; j++) {
        const period = center * octave * 2 ** (j / 1200);
        let aa = 0,
          bb = 0,
          ab = 0;
        for (
          let i = trim + 2700;
          i < Math.min(trim + (short ? 6940 : 26300), samples - 1 - period);
          i += 3
        ) {
          const a = signal[i],
            b =
              signal[i + Math.floor(period)] * (1 - (period % 1)) +
              signal[i + Math.ceil(period)] * (period % 1);
          aa += a * a;
          bb += b * b;
          ab += a * b;
        }
        const corr =
          (ab / Math.sqrt(aa * bb + 0.00000001)) * (octave === 1 ? 1.06 : 1);
        if (corr > match) {
          match = corr;
          pitch = midi - 12 * Math.log2(period / center);
        }
      }
    }
    console.log(
      name,
      midi,
      pitch?.toFixed(2),
      match.toFixed(2),
      Math.round((at / sr) * 1000),
    );
  }
  pos += count;
  blocks.push(out);
  manifest.push(entry);
}
const h = Buffer.alloc(44);
h.write("RIFF");
h.writeUInt32LE(pos * 2 + 36, 4);
h.write("WAVEfmt ", 8);
h.writeUInt32LE(16, 16);
h.writeUInt16LE(1, 20);
h.writeUInt16LE(1, 22);
h.writeUInt32LE(44100, 24);
h.writeUInt32LE(88200, 28);
h.writeUInt16LE(2, 32);
h.writeUInt16LE(16, 34);
h.write("data", 36);
h.writeUInt32LE(pos * 2, 40);
writeFileSync(dest + "orchestra.wav", Buffer.concat([h, ...blocks]));
writeFileSync(
  dest + "instruments.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
