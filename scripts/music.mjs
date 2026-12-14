import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getFilm } from "./catalog.mjs";

export function buildScore(film, force = false) {
  if (!film.score || !film.synth) return;
  const inputs = [film.synth];
  if (film.engine === "luojia")
    inputs.push(
      "scripts/luojia-spring/ensemble.mjs",
      "public/assets/luojia-spring/orchestra.wav",
      "public/assets/luojia-spring/instruments.json",
    );
  if (!force && existsSync(film.score)) {
    const built = statSync(film.score).mtimeMs;
    if (inputs.every((path) => statSync(path).mtimeMs <= built)) return;
  }
  mkdirSync(dirname(film.score), { recursive: true });
  execFileSync(process.execPath, [film.synth], { stdio: "inherit" });
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  buildScore(getFilm(process.argv[2]), true);
