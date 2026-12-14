// Keep the timed AAC stream and limit peak bandwidth for phone playback.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { getFilm } from "../catalog.mjs";
const { dir } = getFilm("SignalMoth");
const bin = dirname(
  createRequire(import.meta.url).resolve("@remotion/compositor-darwin-arm64"),
);
execFileSync(
  join(bin, "ffmpeg"),
  [
    "-y",
    "-hide_banner",
    "-loglevel",
    "warning",
    "-i",
    join(dir, "final.mp4"),
    "-map",
    "0:v:0",
    "-map",
    "0:a:0",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-threads",
    "6",
    "-crf",
    "19",
    "-maxrate",
    "12M",
    "-bufsize",
    "22M",
    "-g",
    "60",
    "-pix_fmt",
    "yuv420p",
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
    "-metadata",
    "title=红灯羽化 · Signal Moth",
    join(dir, "share.mp4"),
  ],
  { env: { ...process.env, DYLD_LIBRARY_PATH: bin }, stdio: "inherit" },
);
