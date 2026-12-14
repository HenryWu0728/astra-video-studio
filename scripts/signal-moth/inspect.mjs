// Extract review boards from decoded frames, including both sides of each cut.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
import { PNG } from "pngjs";
import { getFilm } from "../catalog.mjs";
const film = getFilm("SignalMoth");
const kind = process.argv[2] ?? "final";
if (!["preview", "final"].includes(kind))
  throw Error("Choose preview or final");
const dir = film.dir + "/checks/" + kind;
mkdirSync(dir, { recursive: true });
const w = 320,
  h = 180;
const bin = dirname(
  createRequire(import.meta.url).resolve("@remotion/compositor-darwin-arm64"),
);
const proc = spawn(
  join(bin, "ffmpeg"),
  [
    "-v",
    "error",
    "-xerror",
    "-i",
    film.dir + "/" + kind + ".mp4",
    "-an",
    "-vf",
    "scale=" + w + ":" + h,
    "-pix_fmt",
    "rgba",
    "-c:v",
    "rawvideo",
    "-f",
    "image2pipe",
    "-",
  ],
  {
    env: { ...process.env, DYLD_LIBRARY_PATH: bin },
    stdio: ["ignore", "pipe", "inherit"],
  },
);
const boards = {};
const range = (a, n, s) => Array.from({ length: n }, (_, i) => a + i * s);
for (let j = 0; j < 6; j++)
  boards["roll-" + (j + 1)] = range(180 * j, 24, 7.5).map(Math.round);
boards.cuts = [120, 240, 360, 540, 630, 780, 930, 1080].flatMap((c) =>
  [-3, -1, 0, 2].map((x) => (x + c) % 1080),
);
boards.fold = range(345, 32, 4);
boards.loop = [...range(965, 16, 3), ...range(1013, 14, 5), 1079, 0];
const keep = new Set(Object.values(boards).flat());
const close = new Promise((resolve) => proc.on("close", resolve));
const out = new Map();
let buffer = Buffer.alloc(w * h * 4),
  offset = 0,
  index = 0;
for await (const chunk of proc.stdout) {
  for (let cursor = 0; cursor < chunk.length; ) {
    const bytes = chunk.copy(buffer, offset, cursor);
    offset += bytes;
    cursor += bytes;
    if (offset === buffer.length) {
      if (keep.has(index)) out.set(index, Buffer.from(buffer));
      offset = 0;
      index++;
    }
  }
}
if ((await close) !== 0 || offset || index !== film.frames)
  throw Error("Incomplete decode");
for (const [key, frames] of Object.entries(boards)) {
  const png = new PNG({ width: w * 4, height: (h * frames.length) / 4 });
  frames.forEach((f, i) => {
    const tile = out.get(f);
    for (let y = 0; y < h; y++)
      tile.copy(
        png.data,
        4 * ((Math.floor(i / 4) * h + y) * png.width + (i % 4) * w),
        4 * y * w,
        4 * (y + 1) * w,
      );
  });
  writeFileSync(dir + "/" + key + ".png", PNG.sync.write(png));
}
function delta(a, b) {
  let diff = 0;
  for (let i = 0; i < a.length; i += 4)
    for (let k = 0; k < 3; k++) diff += Math.abs(a[i + k] - b[i + k]);
  return +(diff / (w * h * 3)).toFixed(3);
}
const loopDelta = delta(out.get(1079), out.get(0));
writeFileSync(
  dir + "/inspection.json",
  JSON.stringify({ boards, loopDelta }, null, 2) + "\n",
);
console.log("Inspected", index, "frames. Loop boundary RGB delta", loopDelta);
