import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  statSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  linkSync,
  renameSync,
} from "node:fs";
import { getFilm } from "../catalog.mjs";
import { pathToFileURL } from "node:url";

const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
const src = "src/videos/signal-moth/metal/";
const cache = ".cache/signal-moth/";
const entry = "scripts/signal-moth/render.mm";
export function prepareMoth({
  quality,
  first,
  last,
  step = 1,
  width,
  samples,
  scratch = false,
}) {
  mkdirSync(cache, { recursive: true });
  const files = ["geometry.h", "street.h", "wings.h", "camera.h"].map(
    (n) => src + n,
  );
  const bin =
    cache +
    "metal-" +
    hash([entry, ...files].map((n) => readFileSync(n, "utf8")).join("\n"));
  if (!existsSync(bin))
    execFileSync(
      "clang++",
      [
        "-std=c++17",
        "-O3",
        "-fobjc-arc",
        "-framework",
        "Foundation",
        "-framework",
        "Metal",
        "-framework",
        "ImageIO",
        "-framework",
        "CoreGraphics",
        "-I" + src,
        entry,
        "-o",
        bin,
      ],
      { stdio: "inherit" },
    );
  const shader = ["motion", "material", "optics"]
    .map((n) => readFileSync(src + n + ".metal", "utf8"))
    .join("\n")
    .replace("// Flight function", readFileSync(src + "flight.h", "utf8"));
  const file = cache + hash(shader) + ".metal";
  if (!existsSync(file)) writeFileSync(file, shader);
  const master = quality === "master";
  width ??= master ? 1920 : 960;
  samples ??= master ? 20 : 7;
  const dir = cache + hash([bin, file, width, samples].join("/"));
  const path = (f) => "/" + String(f).padStart(4, "0") + ".png";
  const dest = scratch
    ? cache + "rushes"
    : "public/assets/plates/signal-moth/" + quality;
  mkdirSync(dest, { recursive: true });
  let todo = false;
  for (let f = first; f <= last; f += step)
    if (!existsSync(dir + path(f))) todo = true;
  if (todo)
    execFileSync(
      bin,
      [file, dir, width, samples, first, last, step].map(String),
      { stdio: "inherit" },
    );
  for (let f = first; f <= last; f += step) {
    const output = dest + path(f);
    if (
      existsSync(output) &&
      statSync(dir + path(f)).ino === statSync(output).ino
    )
      continue;
    const tmp = output + "." + process.pid;
    linkSync(dir + path(f), tmp);
    renameSync(tmp, output);
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , first, last = first, step = 1, width = 960, samples = 4] =
    process.argv;
  if (!first || +last >= getFilm("SignalMoth").frames || +step < 1)
    throw Error("Pass first last step width samples");
  prepareMoth({
    first: +first,
    last: +last,
    step: +step,
    width: +width,
    samples: +samples,
    scratch: true,
  });
}
