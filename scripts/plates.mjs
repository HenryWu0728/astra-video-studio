import { createHash } from "node:crypto";
import {
  existsSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  renameSync,
  rmSync,
} from "node:fs";
import { execFileSync } from "node:child_process";

export function preparePlates({ slug, quality, first, last, samples }) {
  const dir = "src/videos/" + slug + "/metal";
  const width = quality === "master" ? 1920 : 960;
  const dest = "public/assets/plates/" + slug + "/" + quality;
  const shader = dir + "/light.metal";
  const header = dir + "/sculpture.h";
  const digest = createHash("sha256")
    .update(readFileSync("scripts/trace.mm"))
    .update(readFileSync(header))
    .update(readFileSync(shader))
    .update([samples, width].join("-"))
    .digest("hex");
  const stamp = dest + "/digest.txt";
  const valid = existsSync(stamp) && readFileSync(stamp, "utf8") === digest;
  if (
    valid &&
    Array.from({ length: last - first + 1 }, (_, i) => first + i).every((i) =>
      existsSync(dest + "/" + String(i).padStart(4, "0") + ".png"),
    )
  )
    return;
  const binary = ".cache/trace-" + digest;
  mkdirSync(".cache", { recursive: true });
  if (!existsSync(binary)) {
    execFileSync(
      "clang++",
      [
        "-std=c++17",
        "-O3",
        "-fobjc-arc",
        "-framework",
        "Metal",
        "-framework",
        "Foundation",
        "-framework",
        "ImageIO",
        "-framework",
        "CoreGraphics",
        "-I" + dir,
        "scripts/trace.mm",
        "-o",
        binary,
      ],
      { stdio: "inherit" },
    );
  }
  mkdirSync(dest, { recursive: true });
  if (!valid) {
    for (let i = 0; i < 600; i++)
      rmSync(dest + "/" + String(i).padStart(4, "0") + ".png", { force: true });
    writeFileSync(stamp + ".tmp", digest);
    renameSync(stamp + ".tmp", stamp);
  }
  execFileSync(
    binary,
    [shader, dest, width, samples, first, last, 1].map(String),
    { stdio: "inherit" },
  );
}
