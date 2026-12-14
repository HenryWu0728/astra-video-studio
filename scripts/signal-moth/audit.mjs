// Verify the two release encodes, including their decoded stereo seam.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { getFilm } from "../catalog.mjs";

const film = getFilm("SignalMoth");
const bin = dirname(
  createRequire(import.meta.url).resolve("@remotion/compositor-darwin-arm64"),
);
const run = (name, ...args) =>
  execFileSync(join(bin, name), ["-v", "error", ...args], {
    env: { ...process.env, DYLD_LIBRARY_PATH: bin },
    maxBuffer: 10000000,
  });
const sampleCount = (48000 * film.frames) / film.fps;
const levels = [];
for (const name of ["final", "share"]) {
  const file = join(film.dir, name + ".mp4");
  const info = JSON.parse(run("ffprobe", "-of", "json", "-show_streams", file));
  const [video, sound] = info.streams;
  if (
    [video.color_primaries, video.color_space, video.color_transfer].some(
      (x) => x !== "bt709",
    ) ||
    video.color_range !== "tv" ||
    video.start_time !== sound.start_time ||
    video.duration !== sound.duration ||
    sound.channels !== 2 ||
    +sound.sample_rate !== 48000
  )
    throw Error("Unexpected stream properties in " + file);
  const wav = run(
    "ffmpeg",
    "-i",
    file,
    "-vn",
    "-c:a",
    "pcm_s16le",
    "-f",
    "wav",
    "-",
  );
  const first = wav.indexOf("data") + 8;
  if (first < 12 || wav.length - first < 4 * sampleCount)
    throw Error("Short audio in " + file);
  const audio = wav.subarray(first, first + 4 * sampleCount);
  let left = 0,
    right = 0,
    cross = 0;
  for (let i = 0; i < audio.length; i += 4) {
    const a = audio.readInt16LE(i) / 32768,
      b = audio.readInt16LE(i + 2) / 32768;
    left += a * a;
    right += b * b;
    cross += a * b;
  }
  const data = {
    sampleCount,
    rmsDbFS: [left, right].map((x) => 10 * Math.log10(x / sampleCount)),
    correlation: cross / Math.sqrt(left * right),
    loopBoundaryChangePCM16: [0, 2].map(
      (i) => audio.readInt16LE(i) - audio.readInt16LE(audio.length - 4 + i),
    ),
    pcmSha256: createHash("sha256").update(audio).digest("hex"),
  };
  levels.push(data.pcmSha256);
  console.log(name, data);
  writeFileSync(
    join(film.dir, "checks", name, "streams.json"),
    JSON.stringify({ ...info, stereo: data }, null, 2) + "\n",
  );
}
if (levels[0] !== levels[1]) throw Error("The release audio tracks differ");
let sums = "";
for (const file of [
  "final.mp4",
  "share.mp4",
  "preview.mp4",
  "study.mp4",
  "cover.png",
  "watch.html",
]) {
  const digest = createHash("sha256");
  for await (const chunk of createReadStream(join(film.dir, file)))
    digest.update(chunk);
  sums += digest.digest("hex") + "  " + file + "\n";
}
writeFileSync(join(film.dir, "checks", "SHA256SUMS"), sums);
