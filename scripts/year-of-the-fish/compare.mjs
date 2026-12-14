import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { getFilm } from "../catalog.mjs";

const bin = dirname(
  createRequire(import.meta.url).resolve(
    "@remotion/compositor-" + process.platform + "-" + process.arch,
  ),
);
const { frames, dir, study } = getFilm("YearOfTheFish");
const bytes = 160 * 90 * 3;
function decode(kind) {
  const raw = execFileSync(
    join(bin, "ffmpeg"),
    [
      "-v",
      "error",
      "-xerror",
      "-i",
      join(dir, kind + ".mp4"),
      "-an",
      "-vf",
      "scale=160:90",
      "-pix_fmt",
      "rgb24",
      "-c:v",
      "rawvideo",
      "-f",
      "image2pipe",
      "-",
    ],
    {
      env: { ...process.env, DYLD_LIBRARY_PATH: bin },
      maxBuffer: bytes * (frames + 2),
    },
  );
  const n = kind === "study" ? study[1] - study[0] + 1 : frames;
  if (raw.length !== n * bytes) throw Error("Incomplete decode of " + kind);
  return raw;
}
const preview = decode("preview");
function compare(kind) {
  const offset = kind === "study" ? study[0] : 0;
  const target = decode(kind);
  let sum = 0,
    peak = 0,
    worstFrame = 0;
  for (let start = 0; start < target.length; start += bytes) {
    let delta = 0;
    for (let j = start; j < start + bytes; j++)
      delta += Math.abs(target[j] - preview[j + offset * bytes]);
    sum += delta;
    if (delta > peak) {
      peak = delta;
      worstFrame = start / bytes + offset;
    }
  }
  return {
    frames: target.length / bytes,
    meanRGBDelta: sum / target.length,
    peakFrameMeanRGBDelta: peak / bytes,
    worstFrame,
  };
}
const hashes = Object.fromEntries(
  ["study", "preview", "final"].map((name) => [
    name,
    JSON.parse(readFileSync(join(dir, "checks", name, "report.json"))).sha256,
  ]),
);
const result = {
  reference: "preview",
  resolution: [160, 90],
  hashes,
  study: compare("study"),
  final: compare("final"),
};
writeFileSync(
  join(dir, "checks", "final", "comparison.json"),
  JSON.stringify(result, null, 2) + "\n",
);
console.log(result);
