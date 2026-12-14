// Offline cinema page. Only watch.html and share.mp4 need to travel together.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { getFilm } from "../catalog.mjs";

const { dir } = getFilm("SignalMoth");
const bin = dirname(
  createRequire(import.meta.url).resolve("@remotion/compositor-darwin-arm64"),
);
const poster = execFileSync(
  join(bin, "ffmpeg"),
  [
    "-v",
    "error",
    "-i",
    join(dir, "share.mp4"),
    "-frames:v",
    "1",
    "-vf",
    "scale=1440:810",
    "-c:v",
    "png",
    "-f",
    "image2pipe",
    "-",
  ],
  { env: { ...process.env, DYLD_LIBRARY_PATH: bin }, maxBuffer: 8000000 },
).toString("base64");
const source = readFileSync("src/videos/signal-moth/Poster.tsx", "utf8");
const logo = source
  .slice(source.indexOf("<g fill="), source.indexOf("</Interactive.Svg>"))
  .replaceAll("Interactive.Path", "path")
  .replace(/name="[^"]*"/g, "");
if ((logo.match(/<path/g) || []).length !== 7 || logo.includes("{"))
  throw Error("Check title geometry");
const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<title>红灯羽化 · Signal Moth</title>
<style>
*{box-sizing:border-box}
body{margin:0;display:grid;place-items:center;background:#02060b;color:#fff0cf;height:100vh;height:100dvh;font-family:system-ui,sans-serif}
main{position:relative;width:min(100vw,177.77778vh);width:min(100vw,177.77778dvh);aspect-ratio:16/9;container-type:inline-size}
video{display:block;width:100%;height:100%;object-fit:contain}
button{position:absolute;inset:0;border:0;background:linear-gradient(90deg,transparent 35%,#03101d6b 55%,#02101ef5 94%);color:inherit;padding:0;cursor:pointer;font:inherit}
button:focus-visible{outline:3px solid #ffb45e;outline-offset:-3px}
.title{position:absolute;top:17%;left:67%;width:17.4%;display:flex;flex-direction:column;align-items:center}
.title>svg{width:95%;display:block}
small{font-weight:500;letter-spacing:.39em;text-indent:.39em;font-size:1.3cqw;line-height:1.7;white-space:nowrap;margin-top:1.1cqw}
.cta{display:flex;gap:.85cqw;align-items:center;margin-top:3.65cqw;color:#051421;background:#fff0cf;padding:1.1cqw 1.75cqw;border-radius:99px;font-size:1.32cqw;font-weight:650;letter-spacing:.09em;white-space:nowrap}
.cta svg{width:1.04cqw;height:1.2cqw}
button:hover .cta,button:focus-visible .cta{background:#ffb45e}
</style>
</head>
<body>
<main aria-label="红灯羽化，三十六秒有声动画">
<video controls playsinline loop preload="auto" src="share.mp4" poster="data:image/png;base64,${poster}" aria-label="红灯羽化"></video>
<button hidden type="button" aria-label="循环播放红灯羽化">
<span class="title">
<svg viewBox="0 0 449 468" aria-hidden="true">${logo}</svg>
<small>SIGNAL MOTH</small>
<span class="cta"><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M1 1L15 9L1 17Z" fill="currentColor"/></svg>循环播放</span>
</span>
</button>
</main>
<script>
const video = document.querySelector("video");
const button = document.querySelector("button");
button.hidden = false;
video.controls = false;
function showFilm() {
  button.hidden = true;
  video.controls = true;
}
button.onclick = () => { video.play().catch(showFilm); };
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && e.target === document.body && !e.repeat) {
    e.preventDefault();
    if (video.paused) video.play().catch(showFilm);
    else video.pause();
  }
});
video.addEventListener("playing", showFilm, {once:true});
video.addEventListener("error", showFilm, {once:true});
</script>
</body>
</html>\n`;
writeFileSync(join(dir, "watch.html"), html);
