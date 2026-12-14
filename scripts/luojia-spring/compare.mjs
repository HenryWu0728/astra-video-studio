// Optional proof for the editor. Both panels are taken from the decoded movies.
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { verifyComparison } from "./proof.mjs";
import { getFilm } from "../catalog.mjs";
import { ffmpeg, ffprobe, decode, env } from "./frames.mjs";
import { transitions } from "./timeline.mjs";

const film = getFilm("LuojiaSpring");
const [
  oldFile = film.dir + "/checks/first-cut/preview.mp4",
  movie = film.dir + "/final.mp4",
  dest = film.dir + "/transitions.mp4",
] = process.argv.slice(2);
const temp = dest + ".part.mp4";
const size = 1920,
  height = 720,
  panel = 928,
  rows = 522,
  top = 84;
const stride = size * 4;
const duration = film.frames / film.fps;
const probe = (file) => {
  const { streams } = JSON.parse(
    execFileSync(
      ffprobe,
      ["-v", "error", "-show_streams", "-of", "json", file],
      { env },
    ),
  );
  const v = streams.find((s) => s.codec_type === "video");
  const a = streams.find((s) => s.codec_type === "audio");
  if (
    +v?.nb_frames !== film.frames ||
    v.avg_frame_rate !== film.fps + "/1" ||
    +v.duration !== duration ||
    +v.start_time !== 0 ||
    a?.codec_name !== "aac" ||
    +a.start_time !== 0 ||
    +a.duration !== duration
  )
    throw Error("Expected synchronized 34s source: " + file);
  return v;
};
probe(oldFile);
probe(movie);
if (
  [oldFile, movie].some((path) =>
    [resolve(dest), resolve(temp)].includes(resolve(path)),
  )
)
  throw Error("Choose a separate destination for the comparison");
const work = ".cache/luojia-spring";
mkdirSync(work, { recursive: true });
const binary = work + "/labels";
execFileSync("clang++", [
  "-std=c++17",
  "-fobjc-arc",
  "-framework",
  "Foundation",
  "-framework",
  "CoreGraphics",
  "-framework",
  "CoreText",
  "scripts/luojia-spring/labels.mm",
  "-o",
  binary,
]);
const bars = height - rows;
const graphics = execFileSync(
  binary,
  transitions.flatMap((t) => [String(t.cut / film.fps), t.title]),
  { maxBuffer: stride * bars * (transitions.length + 1) },
);
if (graphics.length !== stride * bars * transitions.length)
  throw Error("Incomplete caption strip");
const frame = Buffer.alloc(height * stride, Buffer.from([18, 27, 38, 255]));
graphics.copy(frame, 0, 0, stride * top);
const footer = (index) => (bars * index + top) * stride;
const x = (f) => 24 + Math.round(((size - 48) * f) / (film.frames - 1));
const accent = Buffer.from([0xff, 0x95, 0x82, 255]);
const gray = Buffer.from([0x47, 0x53, 0x60, 255]);
const pale = Buffer.from([0x95, 0xa1, 0xab, 255]);
const current = Buffer.from([0xff, 0xf7, 0xe9, 255]);
function label(f) {
  let active = 0;
  for (let i = 1; i < transitions.length; i++) {
    if (f * 2 >= transitions[i - 1].cut + transitions[i].cut) active = i;
  }
  const target = (top + rows) * stride;
  const start = footer(active),
    bytes = (height - top - rows) * stride;
  graphics.copy(frame, target, start, start + bytes);
  for (let i = 1; i < transitions.length; i++) {
    const middle = (transitions[i - 1].cut + transitions[i].cut) / 2;
    if (Math.abs(f - middle) >= 5) continue;
    const u = (f - middle + 5) / 10,
      t = u * u * (3 - 2 * u),
      a = footer(i - 1),
      b = footer(i);
    for (let j = 0; j < bytes; j++)
      frame[target + j] = Math.round(
        graphics[a + j] * (1 - t) + graphics[b + j] * t,
      );
  }
  function rect(l, r, y0, y1, ink) {
    for (let y = y0; y < y1; y++)
      frame.fill(ink, y * stride + 4 * l, y * stride + 4 * r);
  }
  rect(24, size - 24, 690, 693, gray);
  rect(24, x(f), 690, 693, accent);
  for (const { cut } of transitions) {
    const xx = x(cut);
    rect(xx - 2, xx + 2, 684, 699, f >= cut ? accent : pale);
  }
  rect(x(f) - 3, x(f) + 3, 682, 701, current);
}
function inset(data, x) {
  for (let y = 0; y < rows; y++) {
    data.copy(
      frame,
      (y + top) * stride + 4 * x,
      4 * y * panel,
      4 * (y + 1) * panel,
    );
  }
}
const original = decode(oldFile, panel, rows);
const revised = decode(movie, panel, rows);
const output = spawn(
  ffmpeg,
  [
    "-v",
    "error",
    "-xerror",
    "-y",
    "-f",
    "image2pipe",
    "-frame_size",
    String(frame.length),
    "-c:v",
    "rawvideo",
    "-pixel_format",
    "rgba",
    "-video_size",
    size + "x" + height,
    "-framerate",
    String(film.fps),
    "-i",
    "pipe:0",
    "-i",
    movie,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-vf",
    "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "15",
    "-pix_fmt",
    "yuv420p",
    "-color_range",
    "tv",
    "-colorspace",
    "bt709",
    "-color_primaries",
    "bt709",
    "-color_trc",
    "bt709",
    "-c:a",
    "copy",
    "-movflags",
    "+faststart",
    temp,
  ],
  { env, stdio: ["pipe", "ignore", "inherit"] },
);
const close = once(output, "close");
output.stdin.on("error", () => {});
try {
  for (let f = 0; f < film.frames; f++) {
    const [a, b] = await Promise.all([original.next(), revised.next()]);
    if (a.done || b.done) throw Error("Missing source frame " + f);
    label(f);
    inset(a.value, 24);
    inset(b.value, 968);
    await new Promise((resolve, reject) =>
      output.stdin.write(frame, (e) => (e ? reject(e) : resolve())),
    );
    if (f % 120 === 0) console.log(f, film.frames);
  }
  output.stdin.end();
  if (!(await original.next()).done || !(await revised.next()).done)
    throw Error("Extra source frame");
  if ((await close)[0]) throw Error("Encoding failed");
  const v = probe(temp);
  if (
    v.width !== size ||
    v.height !== height ||
    v.codec_name !== "h264" ||
    v.pix_fmt !== "yuv420p" ||
    v.color_space !== "bt709"
  )
    throw Error("Invalid output profile");
  const checks = await verifyComparison({
    oldFile,
    movie,
    output: temp,
    film,
    size,
    height,
    panel,
    rows,
    top,
  });
  const folder = join(dirname(dest), "checks");
  mkdirSync(folder, { recursive: true });
  renameSync(temp, dest);
  writeFileSync(
    join(folder, "transitions.json"),
    JSON.stringify({ oldFile, movie, dest, ...checks }, null, 2) + "\n",
  );
  console.log(dest, film.frames, "synchronized frames");
} finally {
  if (output.exitCode === null) output.kill();
  await Promise.all([original.return(), revised.return()]);
}
