# Local rendering · 本地渲染

[English overview](../README.md) · [中文首页](../README.zh-CN.md)

## Setup · 准备

The tested environment is an Apple Silicon Mac with Xcode Command Line Tools. The three 3D films compile native helpers with `clang++` and use Metal. *Ideas Take Shape* requires Metal ray tracing. *Year of the Fish* uses Canvas. Other platforms are untested. Allow several GB for the 3D frame caches.

本项目在 Apple Silicon Mac 验证。三维影片需要 Xcode Command Line Tools 和 Metal，《让想法成形》还需要 Metal 光线追踪。建议先用 Canvas 绘制的《年年有鱼》验证环境。三维帧缓存需要数 GB 的可用空间。

```sh
sh scripts/setup-mac.sh
./studio versions
./studio lint
```

The setup script downloads and verifies Node 26.15.0 under `.tools/`, installs the locked dependencies with npm and prepares the Remotion browser. Run commands from the repository root. After installation the films use local files. The launcher builds the selected score automatically. To force a rebuild, run `./studio score SignalMoth`.

安装脚本把 Node 放到项目内，按锁文件安装依赖，准备配套浏览器。此后在项目根目录执行命令。配乐会自动生成，改动配乐后也可以手动运行 `./studio score SignalMoth`。

| Composition | Study / 测试区间 | Source files / 主要入口 |
| --- | --- | --- |
| `YearOfTheFish` | 43–48 s | [Painting](../src/videos/year-of-the-fish/Ink.ts) · [Season changes](../src/videos/year-of-the-fish/Scroll.ts) |
| `SignalMoth` | 12–17 s | [City](../src/videos/signal-moth/metal/street.h) · [Wings](../src/videos/signal-moth/metal/wings.h) |
| `LuojiaSpring` | 0–5 s | [Campus](../src/videos/luojia-spring/metal/campus.h) · [Edits](../scripts/luojia-spring/timeline.mjs) |
| `IdeasTakeShape` | 7.5–12.5 s | [Curve and cross section](../src/videos/ideas-take-shape/metal/sculpture.h) · [Light](../src/videos/ideas-take-shape/metal/light.metal) |

## One film at a time · 单片制作

Replace `SignalMoth` with any ID above. Each step overwrites its own local output. For the interactive timeline, run `./studio dev SignalMoth`, wait for the frame preparation to finish and open the printed address at `/SignalMoth`. Run the launcher for each 3D film before switching to it.

把片名换成表中的合成名。每条命令会覆盖同名输出。交互预览用 `./studio dev SignalMoth`，等帧序列生成后，在控制台给出的地址打开 `/SignalMoth`。切换三维作品前需用对应片名准备资源。

```sh
./studio study SignalMoth
./studio check study SignalMoth
./studio preview SignalMoth
./studio check preview SignalMoth
./studio render SignalMoth
./studio check final SignalMoth
./studio cover SignalMoth
```

Inspect `exports/signal-moth/checks/<stage>/report.json` and `overview.png` after each check. The 960 × 540 study and full preview use preview sampling. The 1920 × 1080 master is H.264, 30 fps, BT.709, with 48 kHz stereo AAC. Listen for the moment when the bass drops out as the wings open. A numerical sync check alone cannot judge the timing of the music.

每步检查后查看报告和抽帧概览，审听转场。先看五秒有声样片，再看全片半尺寸预览，最后输出 1080p 成片和封面。记录里的 `exports/` 路径均为本机生成文件。验收笔记对应最初的母版，跨设备复现时以本机实测为准。

## Add a composition · 新建作品

```sh
./studio new OrbitLab
./studio dev OrbitLab
```

This adds a five-second silent example, a storyboard, a [composition](../src/Root.tsx) and a [delivery entry](../scripts/catalog.mjs). Keep both frame counts in sync. Use frame numbers for motion and fixed seeds for procedural variation.

新片默认五秒无声。先写 `briefs/orbit-lab/storyboard.md`，再调整 `src/videos/orbit-lab/Film.tsx`。更改时长时同步修改两处帧数。动画按帧计算，随机变化使用固定种子。
