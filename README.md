# Astra Video Studio

[中文](README.zh-CN.md) · [Download all four films · 720p](https://github.com/HenryWu0728/astra-video-studio/releases/tag/v1.0.0) · [Render guide](docs/render.md) · [Credits](public/assets/SOURCES.md)

A traffic light escapes its housing. As the camera rises, the streets below it fold into the wings of a moth.

<p align="center">
  <a href="src/videos/signal-moth/metal/motion.metal"><img alt="A city block folds up into a flying moth" src="docs/media/unfold.gif" width="672"></a>
  <br>
  <em>Signal Moth · The camera pulls back at 12 seconds. Follow the red light.</em>
</p>

Four short films made with AI-assisted programming. The scenes, camera moves, music and sound effects are written in code. Each film renders locally from a frame number and a score, with no model API key or cloud rendering service required.

## Four films

| [![A moth with buildings for scales](docs/media/signal-moth.jpg)](src/videos/signal-moth) | [![A lantern fish beside a dragon boat](docs/media/year-of-the-fish.jpg)](src/videos/year-of-the-fish) |
| :--- | :--- |
| **Signal Moth · 红灯羽化** · 36 s <br> A city learns to fly. The [vertex shader](src/videos/signal-moth/metal/motion.metal) moves the same geometry from street coordinates to wing coordinates. <br> [MP4](https://github.com/HenryWu0728/astra-video-studio/releases/download/v1.0.0/signal-moth.mp4) · [Storyboard](briefs/signal-moth/storyboard.md) · [Flight](src/videos/signal-moth/metal/flight.h) · [Score](scripts/signal-moth/score.mjs) | **Year of the Fish · 年年有鱼** · 128 s <br> A paper lantern swims through 26 Chinese festivals and seasonal customs. A Canvas timeline connects the seasons with waves, birds and folding fans. <br> [MP4](https://github.com/HenryWu0728/astra-video-studio/releases/download/v1.0.0/year-of-the-fish.mp4) · [Storyboard](briefs/year-of-the-fish/storyboard.md) · [Transitions](src/videos/year-of-the-fish/Scroll.ts) · [Score](scripts/year-of-the-fish/score.mjs) |
| [![A paper plane over the old library](docs/media/luojia-spring.jpg)](src/videos/luojia-spring) | [![A blue and silver trefoil knot](docs/media/ideas-take-shape.jpg)](src/videos/ideas-take-shape) |
| **Luojia Spring · 珞珈起风** · 34 s <br> A red paper plane leads a flight through Wuhan University, from the cherry trees to East Lake. The buildings and vegetation are procedural. <br> [MP4](https://github.com/HenryWu0728/astra-video-studio/releases/download/v1.0.0/luojia-spring.mp4) · [Storyboard](briefs/luojia-spring/storyboard.md) · [Camera](src/videos/luojia-spring/metal/camera.h) · [Score](scripts/luojia-spring/score.mjs) | **Ideas Take Shape · 让想法成形** · 20 s <br> Seven ribbons follow a trefoil knot. A third harmonic separates the crossings, then ray tracing makes the material visible. <br> [MP4](https://github.com/HenryWu0728/astra-video-studio/releases/download/v1.0.0/ideas-take-shape.mp4) · [Storyboard](briefs/ideas-take-shape/storyboard.md) · [Geometry](src/videos/ideas-take-shape/metal/sculpture.h) · [Score](scripts/score.mjs) |

## Try the dragon boat sequence

On an Apple Silicon Mac with Xcode Command Line Tools, render five seconds of *Year of the Fish*. This example draws on Canvas and skips the offline Metal pass.

```sh
git clone https://github.com/HenryWu0728/astra-video-studio.git
cd astra-video-studio
sh scripts/setup-mac.sh
./studio study YearOfTheFish
./studio check study YearOfTheFish
```

Play `exports/year-of-the-fish/study.mp4`. The cut at 44 seconds falls one second into the clip. Look for the splash that carries the fish from the water festival into the dragon boat race. The [render guide](docs/render.md) covers the other three films and full-resolution exports.

## How a frame reaches the screen

```mermaid
flowchart LR
  A[Storyboard and frame numbers] --> B[TypeScript and Canvas]
  A --> C[Geometry and Metal shaders]
  A --> D[Score and sound effects]
  C --> E[PNG sequences]
  E --> F[Remotion]
  B --> F
  D -->|48 kHz stereo| F
  F --> G[H.264 and AAC]
  G --> H[Decode and check frames and sync]
```

At 30 fps, one frame spans exactly 1,600 audio samples per channel. [The checker](scripts/check.mjs) decodes each MP4, looks for black and repeated frames, and compares short audio windows against the source mix. See the [production notes](briefs) for shot decisions and the scope of each review. The original notes are in Chinese.

[Project rights](RIGHTS.md) · [Fonts, instruments and source credits](public/assets/SOURCES.md)
