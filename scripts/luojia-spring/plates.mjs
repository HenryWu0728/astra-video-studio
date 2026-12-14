import { edits } from "./timeline.mjs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  linkSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  copyFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 20);
const base = "src/videos/luojia-spring/metal/";
const work = ".cache/luojia-spring/";
const entry = "scripts/luojia-spring/render.mm";
const read = (p) => readFileSync(p, "utf8");
const filename = (f) => "/" + String(f).padStart(4, "0") + ".png";
function compile(width, passes) {
  const shader = [
    "#include <metal_stdlib>",
    "using namespace metal;",
    "using Q=float4;",
    read(base + "materials.h"),
    ...["sky", "surface", "wind", "finish"].map((f) =>
      read(base + f + ".metal"),
    ),
  ].join("\n");
  const input = [
    read(entry),
    read("scripts/luojia-spring/pixels.h"),
    read("scripts/luojia-spring/atlas.h"),
    ...readdirSync(base)
      .sort()
      .filter((n) => n.endsWith(".h"))
      .map((n) => read(base + n)),
  ].join("\n");
  mkdirSync(work, { recursive: true });
  const binary = work + "render-" + hash(input),
    metal = work + "shader-" + hash(shader) + ".metal";
  if (!existsSync(binary))
    execFileSync(
      "clang++",
      [
        "-std=c++17",
        "-fobjc-arc",
        "-O1",
        "-framework",
        "Foundation",
        "-framework",
        "Metal",
        "-framework",
        "ImageIO",
        "-framework",
        "CoreGraphics",
        "-framework",
        "CoreText",
        "-I" + base,
        entry,
        "-o",
        binary,
      ],
      { stdio: "inherit" },
    );
  if (!existsSync(metal)) writeFileSync(metal, shader);
  const key = hash(
    [
      binary,
      metal,
      width,
      passes,
      hash(readFileSync("public/assets/fonts/MaShanZheng.ttf")),
    ].join("|"),
  );
  const raw = work + key;
  const transitionSource = read(base + "edit.metal");
  const editProgram =
    work +
    "edit-" +
    hash(
      read("scripts/luojia-spring/edit.mm") +
        read("scripts/luojia-spring/pixels.h"),
    );
  const editMetal = work + "transitions-" + hash(transitionSource) + ".metal";
  if (!existsSync(editProgram))
    execFileSync(
      "clang++",
      [
        "-std=c++17",
        "-fobjc-arc",
        "-O2",
        "-framework",
        "Foundation",
        "-framework",
        "Metal",
        "-framework",
        "ImageIO",
        "-framework",
        "CoreGraphics",
        "scripts/luojia-spring/edit.mm",
        "-o",
        editProgram,
      ],
      { stdio: "inherit" },
    );
  if (!existsSync(editMetal)) writeFileSync(editMetal, transitionSource);
  const revision = hash(JSON.stringify([key, edits, editProgram, editMetal]));
  const cache = work + revision;
  return {
    cache,
    key: revision,
    render: (first, last, frames = []) => {
      const list = frames.length
        ? frames
        : Array.from({ length: last - first + 1 }, (_, i) => first + i);
      mkdirSync(cache, { recursive: true });
      const needs = list.filter((f) => !existsSync(cache + filename(f)));
      if (!needs.length) return;
      const jobs = [],
        shots = [],
        moves = [];
      for (const f of needs) {
        shots.push(f);
        const edit = edits.find(([, start, end]) => f >= start && f <= end);
        if (!edit) {
          moves.push(f);
          continue;
        }
        const [cut, start, end, index] = edit;
        const handle = 10000 * (f < cut ? index + 1 : index) + f;
        shots.push(handle);
        jobs.push(
          [f, f < cut ? f : handle, f < cut ? handle : f, cut, start, end].join(
            " ",
          ),
        );
      }
      execFileSync(
        binary,
        [metal, raw, width, passes, first, last, 1, ...shots].map(String),
        { stdio: "inherit" },
      );
      for (const f of moves)
        if (!existsSync(cache + filename(f)))
          linkSync(raw + filename(f), cache + filename(f));
      if (jobs.length) {
        const file = cache + "/edits-" + hash(jobs.join("|")) + ".txt";
        writeFileSync(file, jobs.join("\n") + "\n");
        execFileSync(
          editProgram,
          [editMetal, raw, cache, String(width), file],
          { stdio: "inherit" },
        );
      }
    },
  };
}
export function prepareLuojia({ film, quality, first, last }) {
  const master = quality === "master",
    width = master ? 1920 : 960,
    passes = master ? 40 : 12;
  const { cache, key, render } = compile(width, passes);
  const dest = "public/assets/plates/" + film.slug + "/" + quality;
  mkdirSync(dest, { recursive: true });
  const stamp = dest + "/revision.txt";
  const complete = first === 0 && last === film.frames - 1;
  if (
    existsSync(stamp) &&
    read(stamp) === key &&
    Array.from({ length: last - first + 1 }, (_, i) =>
      existsSync(dest + filename(first + i)),
    ).every(Boolean)
  )
    return;
  render(first, last);
  for (let i = first; i <= last; i++) {
    const path = dest + filename(i);
    copyFileSync(cache + filename(i), path + ".part");
    renameSync(path + ".part", path);
  }
  writeFileSync(stamp, complete ? key : "partial");
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [width, passes, ...frames] = process.argv.slice(2).map(Number);
  const { cache, render } = compile(width, passes);
  console.log(cache);
  if (frames.length) render(frames[0], frames.at(-1), frames);
}
