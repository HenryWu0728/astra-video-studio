// Decode the delivered movie. This intentionally never inspects source PNGs in lieu of the export.
import { spawn, spawnSync } from "node:child_process";
import { writeFileSync, mkdirSync, createReadStream } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { once } from "node:events";
import { PNG } from "pngjs";
import { getFilm } from "./catalog.mjs";

const [kind = "final", id] = process.argv.slice(2);
if (!["final", "share", "preview", "study"].includes(kind))
  throw Error("Expected final, share, preview or study");
const film = getFilm(id);
const file = film.dir + "/" + kind + ".mp4";
const folder = film.dir + "/checks/" + kind;
mkdirSync(folder, { recursive: true });
const require = createRequire(import.meta.url);
const dir = dirname(
  require.resolve(
    "@remotion/compositor-" + process.platform + "-" + process.arch,
  ),
);
const env = { ...process.env, DYLD_LIBRARY_PATH: dir };
function run(bin, args) {
  const proc = spawnSync(join(dir, bin), args, {
    env,
    maxBuffer: 512 * 1024 * 1024,
  });
  if (proc.status !== 0)
    throw Error(proc.error?.message ?? proc.stderr.toString());
  return proc;
}
const ff = (...args) => run("ffmpeg", ["-hide_banner", "-nostats", ...args]);
const probe = (...args) =>
  JSON.parse(
    run("ffprobe", ["-v", "error", ...args, "-of", "json", file]).stdout,
  );
const { streams, format } = probe("-show_streams", "-show_format");
const video = streams.find((v) => v.codec_type === "video");
const audio = streams.find((v) => v.codec_type === "audio");
const range = kind === "study" ? film.study : kind === "share" ? film.share : undefined;
const count = range ? range[1] - range[0] + 1 : film.frames;
const origin = range ? range[0] / film.fps : 0;
const scale = kind === "final" || kind === "share" ? 1 : 0.5;
const errors = [],
  warnings = [];
const expect = (condition, issue) => {
  if (!condition) errors.push(issue);
};
const digest = createHash("sha256");
for await (const buf of createReadStream(file)) digest.update(buf);
expect(
  video.width === film.size[0] * scale && video.height === film.size[1] * scale,
  "Unexpected dimensions",
);
expect(
  video.codec_name === "h264" && video.pix_fmt === "yuv420p",
  "Expected H.264 YUV420p",
);
expect(+video.nb_frames === count, "Frame count mismatch");
const times = probe(
  "-select_streams",
  "v:0",
  "-show_entries",
  "frame=best_effort_timestamp_time",
).frames;
expect(
  times.length === count &&
    times.every(
      (f, i) => Math.abs(+f.best_effort_timestamp_time - i / film.fps) < 0.0001,
    ),
  "Non-uniform video timestamps",
);
// Stream one frame at a time. Retain only the overview and transition frames.
const w = 320,
  h = Math.max(1, Math.round((w * video.height) / video.width)),
  bytes = w * h * 3;
const tileCount = kind === "study" ? 12 : 24;
const positions = Array.from({ length: tileCount }, (_, i) =>
  Math.round((i * (count - 1)) / (tileCount - 1)),
);
const match =
  film.match && kind !== "study"
    ? Array.from({ length: 16 }, (_, i) => film.match + 2 * i).filter(
        (f) => f < count,
      )
    : [];
const wanted = new Set([...positions, ...match]);
const thumbnails = new Map();
const decoder = spawn(
  join(dir, "ffmpeg"),
  [
    "-v",
    "error",
    "-xerror",
    "-i",
    file,
    "-an",
    "-vf",
    "scale=" + w + ":" + h,
    "-pix_fmt",
    "rgb24",
    "-c:v",
    "rawvideo",
    "-f",
    "image2pipe",
    "-",
  ],
  { env, stdio: ["ignore", "pipe", "inherit"] },
);
const closed = once(decoder, "close");
const stats = [],
  black = [],
  frozen = [];
let current = Buffer.allocUnsafe(bytes),
  previous = Buffer.allocUnsafe(bytes),
  fill = 0;
function measureFrame(frame, prev, i) {
  let sum = 0,
    peak = 0,
    change = 0,
    high = 0;
  for (let j = 0; j < bytes; j += 3) {
    const v = 0.2126 * frame[j] + 0.7152 * frame[j + 1] + 0.0722 * frame[j + 2];
    sum += v;
    peak = Math.max(v, peak);
    if (v > 250) high++;
    if (i)
      change +=
        Math.abs(frame[j] - prev[j]) +
        Math.abs(frame[j + 1] - prev[j + 1]) +
        Math.abs(frame[j + 2] - prev[j + 2]);
  }
  const mean = sum / (w * h),
    delta = change / bytes;
  if (peak < 18 || (mean < 3 && peak < 52)) black.push(i);
  if (i && delta < 0.003) frozen.push(i);
  stats.push({
    frame: i,
    mean: +mean.toFixed(2),
    peak: Math.round(peak),
    whiteFraction: +(high / (w * h)).toFixed(4),
    delta: +delta.toFixed(4),
  });
  if (wanted.has(i)) thumbnails.set(i, Buffer.from(frame));
}
for await (const chunk of decoder.stdout) {
  let offset = 0;
  while (offset < chunk.length) {
    const copied = chunk.copy(current, fill, offset);
    offset += copied;
    fill += copied;
    if (fill === bytes) {
      measureFrame(current, previous, stats.length);
      [previous, current] = [current, previous];
      fill = 0;
    }
  }
}
if ((await closed)[0] !== 0 || fill !== 0 || stats.length !== count)
  throw Error("Incomplete video decode");
expect(!black.length, "Black frames");
if (frozen.length) warnings.push("Review identical or nearly still frames");
writeFileSync(
  folder + "/frames.csv",
  Object.keys(stats[0]).join(",") +
    "\n" +
    stats.map((d) => Object.values(d).join(",")).join("\n") +
    "\n",
);
function sheet(name, positions, columns) {
  const pad = 3;
  const image = new PNG({
    width: columns * (w + pad) + pad,
    height: Math.ceil(positions.length / columns) * (h + pad) + pad,
  });
  image.data.fill(15);
  for (let i = 3; i < image.data.length; i += 4) image.data[i] = 255;
  positions.forEach((f, index) => {
    const frames = thumbnails.get(f);
    const x0 = pad + (index % columns) * (w + pad),
      y0 = pad + Math.floor(index / columns) * (h + pad);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const k = 4 * ((y + y0) * image.width + x0 + x);
        const input = 3 * (y * w + x);
        image.data[k] = frames[input];
        image.data[k + 1] = frames[input + 1];
        image.data[k + 2] = frames[input + 2];
      }
  });
  writeFileSync(folder + "/" + name + ".png", PNG.sync.write(image));
}
sheet("overview", positions, 4);
if (match.length) sheet("match", match, 4);
function pcm(path) {
  const wav = ff(
    "-v",
    "error",
    "-i",
    path,
    "-vn",
    "-ac",
    "1",
    "-ar",
    "48000",
    "-c:a",
    "pcm_s16le",
    "-f",
    "wav",
    "-",
  ).stdout;
  const data = wav.indexOf("data") + 8;
  return new Int16Array(
    wav.buffer,
    wav.byteOffset + data,
    (wav.length - data) / 2,
  );
}
function measureSync(original, decoded, sec) {
  const pos = Math.round(sec * 48000),
    ref = Math.round(origin * 48000) + pos;
  function correlation(shift, stride) {
    let xx = 0,
      yy = 0,
      xy = 0;
    for (let i = 0; i < 14400; i += stride) {
      const x = original[ref + i] ?? 0,
        y = decoded[pos + i + shift] ?? 0;
      xx += x * x;
      yy += y * y;
      xy += x * y;
    }
    return xy / Math.sqrt(xx * yy || 1);
  }
  let best = -1,
    samples = 0;
  for (let i = -4800; i <= 4800; i += 8) {
    const c = correlation(i, 24);
    if (c > best) {
      best = c;
      samples = i;
    }
  }
  const coarse = samples;
  best = -1;
  for (let i = coarse - 10; i <= coarse + 10; i++) {
    const c = correlation(i, 1);
    if (c > best) {
      best = c;
      samples = i;
    }
  }
  return {
    seconds: sec,
    correlation: +best.toFixed(5),
    offsetMs: +((1000 * samples) / 48000).toFixed(3),
  };
}
let sound;
if (film.score) expect(!!audio, "Expected audio track");
if (audio) {
  const log = ff(
    "-i",
    file,
    "-vn",
    "-af",
    "loudnorm=print_format=json",
    "-f",
    "null",
    "-",
  ).stderr.toString();
  const measurement = JSON.parse(
    log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1),
  );
  const audioTailMs = +(1000 * (+audio.duration - count / film.fps)).toFixed(3);
  expect(
    audio.codec_name === "aac" &&
      audio.channels === 2 &&
      +audio.sample_rate === 48000,
    "Expected 48 kHz stereo AAC",
  );
  expect(
    Math.abs(audioTailMs) < 1000 / film.fps,
    "Audio duration differs by at least one frame",
  );
  expect(
    +measurement.input_tp < 0 && Number.isFinite(+measurement.input_i),
    "Clipped or silent audio",
  );
  sound = {
    codec: audio.codec_name,
    channels: audio.channels,
    hz: +audio.sample_rate,
    duration: +audio.duration,
    audioTailMs,
    lufs: +measurement.input_i,
    truePeakDbtp: +measurement.input_tp,
  };
  if (film.score && film.cues && film.studyCues) {
    const src = pcm(film.score),
      out = pcm(file);
    let cues = kind === "study" ? film.studyCues : film.cues;
    if (kind === "share" && range) {
      cues = film.cues
        .map((sec) => +(sec - origin).toFixed(6))
        .filter((sec) => sec >= 0 && sec + 0.3 <= count / film.fps);
      expect(cues.length > 0, "No audio cues in the share range");
    }
    sound.alignment = cues.map((sec) => measureSync(src, out, sec));
    expect(
      sound.alignment.every(
        (c) => c.correlation > 0.92 && Math.abs(c.offsetMs) < 1000 / film.fps,
      ),
      "Music alignment out of tolerance",
    );
  }
}
const report = {
  file,
  sha256: digest.digest("hex"),
  bytes: +format.size,
  video: {
    width: video.width,
    height: video.height,
    frames: times.length,
    rate: video.avg_frame_rate,
    codec: video.codec_name,
    pixelFormat: video.pix_fmt,
    colors: video.color_space,
    duration: +video.duration,
  },
  sound,
  overviewFrames: positions,
  black,
  frozen,
  darkest: stats.reduce((a, b) => (a.mean < b.mean ? a : b)),
  largestChanges: [...stats].sort((a, b) => b.delta - a.delta).slice(0, 8),
  errors,
  warnings,
};
writeFileSync(folder + "/report.json", JSON.stringify(report, null, 2) + "\n");
console.log(
  JSON.stringify(
    {
      ...report,
      overviewFrames: undefined,
      largestChanges: report.largestChanges.map((d) => [d.frame, d.delta]),
    },
    null,
    2,
  ),
);
if (errors.length) process.exitCode = 1;
