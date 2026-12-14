import {
  constants,
  createReadStream,
  copyFileSync,
  appendFileSync,
  mkdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { getFilm } from "./catalog.mjs";

const [id, category, input, name, source, license, credit] =
  process.argv.slice(2);
const types = ["fonts", "audio", "images", "models", "video"];
if (
  !types.includes(category) ||
  !input ||
  !/^[A-Za-z0-9][A-Za-z0-9_.-]*\.[A-Za-z0-9]+$/.test(name ?? "") ||
  ![source, license, credit].every((v) => v?.trim())
) {
  throw Error(
    "Usage: ./studio asset FilmId category localFile filename.ext source license credit",
  );
}
const { slug } = getFilm(id);
const folder = "public/assets/" + category + "/" + slug;
const target = folder + "/" + name;
mkdirSync(folder, { recursive: true });
copyFileSync(input, target, constants.COPYFILE_EXCL);
const checksum = createHash("sha256");
for await (const chunk of createReadStream(target)) checksum.update(chunk);
const clean = (t) => t.replace(/[\n\r]+/g, " ").replaceAll("|", "\\|");
appendFileSync(
  "public/assets/SOURCES.md",
  [
    "",
    "### " + slug + " / " + name,
    "",
    "- Local file: " + target,
    "- Source: " + clean(source),
    "- License: " + clean(license),
    "- Attribution: " + clean(credit),
    "- SHA-256: " + checksum.digest("hex"),
    "",
  ].join("\n"),
);
console.log(target);
