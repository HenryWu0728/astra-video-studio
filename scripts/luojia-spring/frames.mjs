import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const folder = dirname(
  createRequire(import.meta.url).resolve(
    "@remotion/compositor-" + process.platform + "-" + process.arch,
  ),
);
export const ffmpeg = join(folder, "ffmpeg");
export const ffprobe = join(folder, "ffprobe");
export const env = { ...process.env, DYLD_LIBRARY_PATH: folder };

// The yielded buffer is reused. Copy only the frames needed for a contact sheet.
export async function* decode(file, w, h) {
  const decoder = spawn(
    ffmpeg,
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
      "rgba",
      "-c:v",
      "rawvideo",
      "-f",
      "image2pipe",
      "-",
    ],
    { env, stdio: ["ignore", "pipe", "inherit"] },
  );
  const close = once(decoder, "close");
  const n = w * h * 4;
  const buffer = Buffer.allocUnsafe(n);
  let pos = 0;
  try {
    for await (const chunk of decoder.stdout) {
      for (let j = 0; j < chunk.length; ) {
        const size = Math.min(n - pos, chunk.length - j);
        chunk.copy(buffer, pos, j, j + size);
        pos += size;
        j += size;
        if (pos === n) {
          yield buffer;
          pos = 0;
        }
      }
    }
    if ((await close)[0] || pos) throw Error("Incomplete decode of " + file);
  } finally {
    if (decoder.exitCode === null) decoder.kill();
  }
}
