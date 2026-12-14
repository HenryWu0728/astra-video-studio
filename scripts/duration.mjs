import { execFileSync } from "node:child_process";
import { renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

// Preserve both coded streams. Limit only the presentation time of the last AAC packet.
export function sealDuration(film, kind) {
  const frames =
    kind === "study" ? film.study[1] - film.study[0] + 1 : film.frames;
  const seconds = frames / film.fps;
  const bin = dirname(
    createRequire(import.meta.url).resolve(
      "@remotion/compositor-" + process.platform + "-" + process.arch,
    ),
  );
  const run = (name, args) =>
    execFileSync(join(bin, name), ["-v", "error", ...args], {
      env: { ...process.env, DYLD_LIBRARY_PATH: bin },
    });
  const input = join(film.dir, kind + ".mp4"),
    temp = join(film.dir, kind + ".timed.mp4");
  run("ffmpeg", [
    "-y",
    "-i",
    input,
    "-map",
    "0:v:0",
    "-map",
    "0:a:0",
    "-c",
    "copy",
    "-bsf:a",
    "setts=duration=min(DURATION\\," + 48000 * seconds + "-PTS)",
    "-movflags",
    "+faststart",
    temp,
  ]);
  const { streams, format } = JSON.parse(
    run("ffprobe", [
      "-show_entries",
      "stream=start_time,duration,duration_ts,nb_frames:format=duration",
      "-of",
      "json",
      temp,
    ]),
  );
  if (
    +format.duration !== seconds ||
    +streams[0].nb_frames !== frames ||
    +streams[1].duration_ts !== 48000 * seconds ||
    streams.some((s) => +s.start_time !== 0 || +s.duration !== seconds)
  )
    throw Error("Unexpected duration after remux");
  renameSync(temp, input);
  console.log("Verified video, audio and container duration:", seconds);
}
