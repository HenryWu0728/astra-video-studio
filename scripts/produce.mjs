import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { getFilm } from "./catalog.mjs";
import { buildScore } from "./music.mjs";
import { preparePlates } from "./plates.mjs";

const [mode, id] = process.argv.slice(2);
const studio = mode === "dev";
const film = getFilm(id);
const study = mode === "study";
const master = mode === "render" || mode === "cover";
const quality = master ? "master" : "preview";
const cli = (...args) =>
  execFileSync("node_modules/.bin/remotion", args, { stdio: "inherit" });
mkdirSync(film.dir + "/checks", { recursive: true });
buildScore(film);
if (film.plates) {
  const [first, last] = study ? film.study : film.plates;
  if (film.engine === "moth") {
    const { prepareMoth } = await import("./signal-moth/plates.mjs");
    prepareMoth({
      quality,
      first: mode === "cover" ? film.cover : first,
      last: mode === "cover" ? film.cover : last,
    });
  } else if (film.engine === "luojia") {
    const { prepareLuojia } = await import("./luojia-spring/plates.mjs");
    prepareLuojia({ film, quality, first, last });
  } else
    preparePlates({
      slug: film.slug,
      quality,
      first,
      last,
      samples: master ? 48 : 32,
    });
}
const settings = ["moth", "fish"].includes(film.engine)
  ? { quality, cover: mode === "cover" }
  : { quality };
const props =
  film.plates || film.engine === "fish"
    ? ["--props=" + JSON.stringify(settings)]
    : [];
if (studio) {
  cli("studio", "--no-open", "--port=3000");
} else if (mode === "cover") {
  cli(
    "still",
    film.id,
    film.dir + "/cover.png",
    "--frame=" + film.cover,
    ...props,
  );
} else if (["study", "preview", "render"].includes(mode)) {
  const file = master ? "final" : mode;
  cli(
    "render",
    film.id,
    film.dir + "/" + file + ".mp4",
    "--codec=h264",
    "--pixel-format=yuv420p",
    "--color-space=bt709",
    "--audio-bitrate=256k",
    "--audio-codec=aac",
    "--concurrency=4",
    "--crf=" + (master ? "14" : "16"),
    "--scale=" + (master ? "1" : "0.5"),
    ...props,
    ...(study ? ["--frames=" + film.study.join("-")] : []),
    ...(master ? [] : ["--is-production=false"]),
  );
  if (["luojia", "moth", "fish"].includes(film.engine)) {
    const { sealDuration } = await import("./duration.mjs");
    sealDuration(film, file);
  }
} else throw Error("Unknown render mode");
