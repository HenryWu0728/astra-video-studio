// Decode the MP4 again for a denser view of every shot and both sides of every edit.
import { decode } from "./frames.mjs";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { PNG } from "pngjs";
import { getFilm } from "../catalog.mjs";
import { transitions, shots } from "./timeline.mjs";

const kind = process.argv[2] ?? "final";
if (!["preview", "final"].includes(kind))
  throw Error("Choose preview or final");
const film = getFilm("LuojiaSpring");
const folder = film.dir + "/checks/" + kind;
const report = JSON.parse(readFileSync(folder + "/report.json", "utf8"));
if (report.errors.length)
  throw Error("Run studio check and resolve errors first");
const sha = createHash("sha256");
for await (const block of createReadStream(report.file)) sha.update(block);
if (sha.digest("hex") !== report.sha256)
  throw Error("Stale report. Run studio check again");
const n = report.video.frames;
const parseFrames = (path) =>
  readFileSync(path, "utf8")
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => line.split(",").map(Number));
const rows = parseFrames(folder + "/frames.csv");
const beforeFile = film.dir + "/checks/first-cut/frames.csv";
const before = existsSync(beforeFile) ? parseFrames(beforeFile) : null;
if (rows.length !== n || (before && before.length !== n) || n !== shots.at(-1))
  throw Error("Timeline length mismatch");
const w = 288,
  h = 162;
const frames = new Map();
const pairs = shots.slice(1, -1).flatMap((x) => [x - 1, x]);
const plan = shots.slice(0, -1).map((start, i) => {
  const end = shots[i + 1] - 1;
  const sample = [];
  for (let j = start; j < end; j += 5) sample.push(j);
  sample.push(end);
  const segment = rows.slice(start + 1, end + 1);
  const largest = segment.reduce((a, b) => (a[4] > b[4] ? a : b));
  return {
    start,
    end,
    sample,
    cutDelta: rows[start][4],
    largestMove: largest[0],
    largestDelta: largest[4],
    meanRange: [
      Math.min(...segment.map((r) => r[1])),
      Math.max(...segment.map((r) => r[1])),
    ],
  };
});
const windows = transitions.map(
  ({ cut, index, motionStart, motionEnd, title }) => {
    const first = Math.min(cut - 18, motionStart);
    const last = Math.max(cut + 18, motionEnd);
    const neighborhood = rows.slice(first, last + 1);
    const worst = neighborhood.reduce((a, b) => (a[4] > b[4] ? a : b));
    const step = Math.ceil(Math.max(cut - first, last - cut) / 7);
    const sample = Array.from({ length: 15 }, (_, i) => cut + step * (i - 7));
    return {
      index,
      cut,
      title,
      sample,
      first,
      last,
      previousDelta: before?.[cut][4],
      previousPeak: before
        ? Math.max(...before.slice(first, last + 1).map((row) => row[4]))
        : undefined,
      delta: rows[cut][4],
      peak: worst[4],
      peakAt: worst[0],
    };
  },
);
const picked = new Set([...plan, ...windows].flatMap((x) => x.sample));
const contact = process.argv.includes("--all");
const strip = contact
  ? new PNG({ width: 10 * (w / 2 + 2) - 2, height: 6 * (h / 2 + 2) - 2 })
  : null;
const strips = [];
if (strip) mkdirSync(folder + "/sequence", { recursive: true });
function addTile(pixels, f) {
  const i = f % 60,
    dx = (i % 10) * (w / 2 + 2),
    dy = Math.floor(i / 10) * (h / 2 + 2);
  if (!i) strip.data.fill(0);
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const src = (y * w + x) * 4;
      const dst = ((dy + y / 2) * strip.width + dx + x / 2) * 4;
      for (let c = 0; c < 3; c++) {
        const p = src + c,
          q = p + w * 4;
        strip.data[dst + c] =
          (pixels[p] + pixels[p + 4] + pixels[q] + pixels[q + 4] + 2) >> 2;
      }
      strip.data[dst + 3] = 255;
    }
  }
  if (i === 59 || f === n - 1) {
    const name =
      "sequence/" +
      String(f - i).padStart(4, "0") +
      "-" +
      String(f).padStart(4, "0") +
      ".png";
    strips.push(name);
    writeFileSync(
      folder + "/" + name,
      PNG.sync.write(strip, { deflateLevel: 2 }),
    );
  }
}
let frame = 0;
for await (const pixels of decode(report.file, w, h)) {
  if (picked.has(frame)) frames.set(frame, Buffer.from(pixels));
  if (strip) addTile(pixels, frame);
  frame++;
}
if (frame !== n) throw Error("Incomplete decode");
function sheet(numbers, columns, name) {
  const output = new PNG({
    width: (w + 3) * columns - 3,
    height: Math.ceil(numbers.length / columns) * (h + 3) - 3,
  });
  for (let i = 0; i < output.data.length; i += 4) {
    output.data[i] = 20;
    output.data[i + 1] = 21;
    output.data[i + 2] = 32;
    output.data[i + 3] = 255;
  }
  numbers.forEach((f, i) => {
    const src = frames.get(f);
    for (let y = 0; y < h; y++) {
      const left = (i % columns) * (w + 3),
        top = Math.floor(i / columns) * (h + 3) + y;
      src.copy(
        output.data,
        (left + top * output.width) * 4,
        y * w * 4,
        (y + 1) * w * 4,
      );
    }
  });
  writeFileSync(folder + "/shots/" + name + ".png", PNG.sync.write(output));
}
mkdirSync(folder + "/shots", { recursive: true });
for (const [index, shot] of plan.entries()) {
  sheet(
    shot.sample,
    shot.sample.length >= 17 ? 5 : 4,
    "shot-" + String(index + 1).padStart(2, "0"),
  );
}
sheet(pairs, 4, "cuts");
for (const w of windows) {
  sheet(w.sample, 5, "transition-" + String(w.index).padStart(2, "0"));
}
const test = {
  movie: report.file,
  sha256: report.sha256,
  decodedFrames: n,
  inspectedSetSize: picked.size,
  transitionPairs: pairs,
  strips,
  windows,
  plan,
};
writeFileSync(
  folder + "/shots/plan.json",
  JSON.stringify(test, null, 2) + "\n",
);
console.table(windows.map(({ sample, title, ...other }) => other));
console.log(
  frame + " decoded frames, " + picked.size + " captured for visual review",
);
