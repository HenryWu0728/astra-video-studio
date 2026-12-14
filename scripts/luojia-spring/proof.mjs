import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { decode, env, ffmpeg } from "./frames.mjs";

// Check the two panels against independent decodes, including the first and last frames.
export async function verifyComparison({
  oldFile,
  movie,
  output,
  film,
  size,
  height,
  panel,
  rows,
  top,
}) {
  const tracks = [
    decode(oldFile, panel, rows),
    decode(movie, panel, rows),
    decode(output, size, height),
  ];
  const widths = [24, 968];
  const results = ["before", "after"].map((side) => ({
    side,
    mean: 0,
    worst: 0,
    frame: 0,
  }));
  const stride = 8;
  let count = 0;
  try {
    for (; count < film.frames; count++) {
      const frames = await Promise.all(tracks.map((track) => track.next()));
      if (frames.some((frame) => frame.done))
        throw Error("Comparison ended early");
      const target = frames[2].value;
      for (let k = 0; k < 2; k++) {
        let total = 0,
          n = 0;
        const source = frames[k].value;
        for (let y = 4; y < rows; y += stride)
          for (let x = 4; x < panel; x += stride) {
            const a = 4 * (y * panel + x);
            const b = 4 * ((y + top) * size + x + widths[k]);
            total +=
              Math.abs(source[a] - target[b]) +
              Math.abs(source[a + 1] - target[b + 1]) +
              Math.abs(source[a + 2] - target[b + 2]);
            n += 3;
          }
        const diff = total / n,
          r = results[k];
        r.mean += diff;
        if (diff > r.worst) {
          r.frame = count;
          r.worst = diff;
        }
      }
    }
    const tail = await Promise.all(tracks.map((t) => t.next()));
    if (tail.some((frame) => !frame.done))
      throw Error("Comparison frame count mismatch");
  } finally {
    await Promise.all(tracks.map((track) => track.return()));
  }
  for (const result of results) {
    result.mean = +(result.mean / count).toFixed(4);
    result.worst = +result.worst.toFixed(4);
    if (result.worst > 9)
      throw Error("Check panel at " + JSON.stringify(result));
  }
  const audioHash = (file) => {
    const n = (4 * 48000 * film.frames) / film.fps;
    const wav = execFileSync(
      ffmpeg,
      [
        "-v",
        "error",
        "-xerror",
        "-i",
        file,
        "-vn",
        "-map_metadata",
        "-1",
        "-ac",
        "2",
        "-ar",
        "48000",
        "-c:a",
        "pcm_s16le",
        "-f",
        "wav",
        "-",
      ],
      { env, maxBuffer: n + 32768 },
    );
    const offset = wav.indexOf("data") + 8;
    if (offset < 8 || wav.length < offset + n)
      throw Error("Missing PCM samples");
    return createHash("sha256")
      .update(wav.subarray(offset, offset + n))
      .digest("hex");
  };
  const pcmSha256 = audioHash(movie);
  if (audioHash(output) !== pcmSha256)
    throw Error("Comparison soundtrack differs from the master");
  return { frames: count, stride, meanAbsoluteRgbError: results, pcmSha256 };
}
