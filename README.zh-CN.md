# Astra Video Studio

[English](README.md) · [四部完整短片 · 720p](https://github.com/HenryWu0728/astra-video-studio/releases/tag/v1.0.0) · [本地渲染](docs/render.md) · [素材来源](public/assets/SOURCES.md)

红灯从灯罩里溜走了。镜头往上拉，刚才还在脚下的街道折了起来，变成一只飞蛾的翅膀。

<p align="center">
  <a href="src/videos/signal-moth/metal/motion.metal"><img alt="街道折起变成飞蛾双翼" src="docs/media/unfold.gif" width="672"></a>
  <br>
  <em>《红灯羽化》约第 12 秒，留意红灯最后到了哪里。</em>
</p>

这里收录四支用 AI 辅助编程制作的短片。场景、运镜、配乐与拟音都写在代码里。画面按帧号计算，在本机完成合成、导出和检查，无需模型 API 密钥或云渲染服务。

## 四部短片

| [![城市化作飞蛾](docs/media/signal-moth.jpg)](src/videos/signal-moth) | [![鱼灯游过端午龙舟](docs/media/year-of-the-fish.jpg)](src/videos/year-of-the-fish) |
| :--- | :--- |
| **红灯羽化** · 36 秒 <br> 一盏红灯带着城市飞走。街区和翅膀共用几何顶点，[着色器](src/videos/signal-moth/metal/motion.metal)在两组坐标之间计算每一帧的位置。<br> [下载 MP4](https://github.com/HenryWu0728/astra-video-studio/releases/download/v1.0.0/signal-moth.mp4) · [分镜](briefs/signal-moth/storyboard.md) · [飞行轨迹](src/videos/signal-moth/metal/flight.h) · [配乐](scripts/signal-moth/score.mjs) | **年年有鱼** · 128 秒 <br> 一尾鱼灯游过 26 段节令民俗。Canvas 绘制楼台、龙舟和山水，浪花、飞鸟与折扇带出下一场。<br> [下载 MP4](https://github.com/HenryWu0728/astra-video-studio/releases/download/v1.0.0/year-of-the-fish.mp4) · [分镜](briefs/year-of-the-fish/storyboard.md) · [转场](src/videos/year-of-the-fish/Scroll.ts) · [配乐](scripts/year-of-the-fish/score.mjs) |
| [![纸飞机飞过武大老图书馆](docs/media/luojia-spring.jpg)](src/videos/luojia-spring) | [![蓝银色三叶结](docs/media/ideas-take-shape.jpg)](src/videos/ideas-take-shape) |
| **珞珈起风** · 34 秒 <br> 纸飞机穿过武汉大学的樱花，掠过老图书馆，飞向东湖。建筑、树木与水面由程序生成。<br> [下载 MP4](https://github.com/HenryWu0728/astra-video-studio/releases/download/v1.0.0/luojia-spring.mp4) · [分镜](briefs/luojia-spring/storyboard.md) · [摄影机](src/videos/luojia-spring/metal/camera.h) · [配乐](scripts/luojia-spring/score.mjs) | **让想法成形** · 20 秒 <br> 七层带材沿三叶结闭合，第三次谐波拉开交叉点的高度，光线追踪呈现边缘折射。<br> [下载 MP4](https://github.com/HenryWu0728/astra-video-studio/releases/download/v1.0.0/ideas-take-shape.mp4) · [分镜](briefs/ideas-take-shape/storyboard.md) · [几何](src/videos/ideas-take-shape/metal/sculpture.h) · [配乐](scripts/score.mjs) |

## 先试五秒龙舟

在装有 Xcode Command Line Tools 的 Apple Silicon Mac 上执行。这个示例直接用 Canvas 绘制，无需先生成 Metal 帧序列。

```sh
git clone https://github.com/HenryWu0728/astra-video-studio.git
cd astra-video-studio
sh scripts/setup-mac.sh
./studio study YearOfTheFish
./studio check study YearOfTheFish
```

打开 `exports/year-of-the-fish/study.mp4`。第一秒结束时，泼水节的浪花带出端午的龙舟。其他作品和全片导出方法见[渲染指南](docs/render.md)。

## 声画如何合成

```mermaid
flowchart LR
  A[分镜和帧号] --> B[TypeScript 与 Canvas]
  A --> C[三维几何与 Metal 着色器]
  A --> D[配乐与拟音]
  C --> E[PNG 帧序列]
  E --> F[Remotion 合成]
  B --> F
  D -->|48 kHz 双声道| F
  F --> G[H.264 与 AAC]
  G --> H[解码检查画面与同步]
```

30 fps 时，每一帧对应每声道 1,600 个采样点。[检查脚本](scripts/check.mjs)会解码成片，检查黑帧和停帧，并将多个音频片段与原混音比对。各片的[分镜与验收记录](briefs)写明了剪辑取舍和实际审看范围。

[权利说明](RIGHTS.md) · [字体、音色与来源](public/assets/SOURCES.md)
