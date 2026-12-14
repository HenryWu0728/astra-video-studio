import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { once } from "node:events";
import { PNG } from "pngjs";
import { getFilm } from "../catalog.mjs";

const film = getFilm("YearOfTheFish");
const bin = dirname(
  createRequire(import.meta.url).resolve(
    "@remotion/compositor-" + process.platform + "-" + process.arch,
  ),
);
const [kind = "preview"] = process.argv.slice(2);
if (!["preview", "final"].includes(kind))
  throw Error("Expected full-length preview or final movie");
const path = join(film.dir, kind + ".mp4"),
  folder = join(film.dir, "checks", kind);
mkdirSync(folder, { recursive: true });
const starts = [
  0, 6, 10, 14, 19, 23, 26, 32, 36, 40, 44, 50, 54, 58, 64, 69, 75, 80, 84, 88,
  92, 96, 100, 104, 110, 116, 121.5, 128,
].map((s) => Math.round(s * 30));
const edits = starts.slice(1, -2);
const w = 480,
  h = 270,
  size = w * h * 3;
const mid = starts.slice(1).map((end, i) => Math.floor((end + starts[i]) / 2));
const frames = [
  ...new Set([
    ...mid,
    0,
    3839,
    ...edits.flatMap((j) => [j - 7, j, j + 7]),
    ...[
      1, 2.7, 4, 5.5, 14.7, 18, 44.4, 47, 49.5, 59.1, 61.2, 63.2, 110.33,
      111.17, 112, 113.2, 114.4, 115, 116.5, 117.6, 118.5, 119.5, 120.4, 121.3,
      122, 123, 124, 125, 126, 127,
    ].map((t) => Math.round(t * 30)),
  ]),
].sort((a, b) => a - b);
const proc = spawn(
  join(bin, "ffmpeg"),
  [
    "-loglevel",
    "error",
    "-i",
    path,
    "-an",
    "-vf",
    "scale=480:270",
    "-pix_fmt",
    "rgb24",
    "-c:v",
    "rawvideo",
    "-f",
    "image2pipe",
    "-",
  ],
  {
    stdio: ["ignore", "pipe", "inherit"],
    env: { ...process.env, DYLD_LIBRARY_PATH: bin },
  },
);
const done = once(proc, "close");
let i = 0,
  at = 0,
  next = 0;
const raw = Buffer.alloc(size * frames.length);
for await (const data of proc.stdout) {
  let pos = 0;
  while (pos < data.length) {
    const n = Math.min(size - at, data.length - pos);
    if (i === frames[next]) data.copy(raw, next * size + at, pos, pos + n);
    pos += n;
    at += n;
    if (at === size) {
      if (i === frames[next]) next++;
      i++;
      at = 0;
    }
  }
}
if (
  (await done)[0] !== 0 ||
  i !== film.frames ||
  next !== frames.length ||
  at !== 0
)
  throw Error("Incomplete frame set");
const pages = {};
function sheet(label, list, cols, W = w) {
  const H = (W * 9) / 16,
    page = new PNG({
      width: cols * W,
      height: Math.ceil(list.length / cols) * H,
    });
  list.forEach((n, i) => {
    const src = frames.indexOf(n) * size;
    if (src < 0) throw Error("Missing frame " + n);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const a =
          src + 3 * (Math.floor((y * h) / H) * w + Math.floor((x * w) / W));
        const b =
          4 *
          ((Math.floor(i / cols) * H + y) * page.width + x + (i % cols) * W);
        page.data[b] = raw[a];
        page.data[b + 1] = raw[a + 1];
        page.data[b + 2] = raw[a + 2];
        page.data[b + 3] = 255;
      }
  });
  writeFileSync(join(folder, label + ".png"), PNG.sync.write(page));
  pages[label] = list;
}
for (let i = 0; i < 3; i++)
  sheet("seasons-" + (i + 1), mid.slice(i * 9, i * 9 + 9), 3);
for (let i = 0; i < 3; i++)
  sheet(
    "cuts-" + (i + 1),
    edits.slice(i * 9, i * 9 + 9).flatMap((j) => [j - 7, j, j + 7]),
    3,
    272,
  );
sheet(
  "action",
  [
    0, 30, 81, 120, 165, 441, 540, 1332, 1410, 1485, 1773, 1836, 1896, 3310,
    3335, 3360, 3396, 3432, 3450, 3495, 3528, 3555, 3585, 3612, 3639, 3660,
    3690, 3720, 3750, 3780, 3810, 3839,
  ],
  4,
  320,
);
const report = JSON.parse(readFileSync(join(folder, "report.json")));
const review = {
  sha256: report.sha256,
  frames,
  pages,
  minCorrelation: Math.min(...report.sound.alignment.map((c) => c.correlation)),
  maxOffsetMs: Math.max(
    ...report.sound.alignment.map((c) => Math.abs(c.offsetMs)),
  ),
};
writeFileSync(
  join(folder, "sample-index.json"),
  JSON.stringify(review, null, 2) + "\n",
);
console.log(
  kind,
  frames.length,
  "sampled frames",
  report.video,
  report.sound.lufs,
  report.sound.truePeakDbtp,
  review.minCorrelation,
  review.maxOffsetMs,
  report.errors,
  report.warnings,
);
