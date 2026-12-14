# 红灯羽化 · 本地重建

在装好项目依赖的 Apple Silicon Mac 上执行。三维绘制使用系统 Metal、Foundation、ImageIO、CoreGraphics 和命令行工具中的 clang++。声画合成使用仓库锁定版本的 Remotion 及配套浏览器、FFmpeg 和 FFprobe。未添加依赖。

```sh
./studio versions
./studio lint
.tools/node/bin/node scripts/signal-moth/score.mjs
./studio study SignalMoth
./studio check study SignalMoth
./studio preview SignalMoth
./studio check preview SignalMoth
.tools/node/bin/node scripts/signal-moth/inspect.mjs preview
./studio render SignalMoth
./studio cover SignalMoth
./studio check final SignalMoth
.tools/node/bin/node scripts/signal-moth/inspect.mjs final
.tools/node/bin/node scripts/signal-moth/share.mjs
./studio check share SignalMoth
.tools/node/bin/node scripts/signal-moth/watch.mjs
.tools/node/bin/node scripts/signal-moth/audit.mjs
cp briefs/signal-moth/review.md exports/signal-moth/checks/review.md
```

在浏览器打开 `exports/signal-moth/watch.html` 即可点击循环播放。它离线读取同目录的 `share.mp4`，如需移动，请将这两个文件放在同一目录。也可以直接用播放器打开任一 MP4 文件。验收记录对应首版成片，重制后请按实测结果更新。

## 修改镜头

- 用 `./studio dev SignalMoth` 生成预览帧并启动本机 Studio，打开控制台列出的地址下的 `/SignalMoth`。可在时间线定位和裁剪八个镜段。整片音乐和音效已混为一轨。
- 楼群、翅面和云层由代码逐帧生成。修改 `street.h` 和 `wings.h` 调整网格，`camera.h` 修改摄影机，`motion.metal` 和 `flight.h` 修改变形和飞行，`material.metal` 与 `optics.metal` 控制材质、天气和曝光。更改后重跑预览或渲染命令。程序据源文件、尺寸和采样数选择缓存。
- 单帧校样可用 `.tools/node/bin/node scripts/signal-moth/plates.mjs 480 480 1 960 7`，输出在 `.cache/signal-moth/rushes/`。五个参数依次为起帧、止帧、步长、宽度和采样数。
- 翅面投影检查与实际着色器共用飞行函数。检查第 448–539、630–963 帧。贴翅特写及变形过程允许出画。计算翼面与触角末端的归一化包围框，未计入光晕、光迹和快门模糊。

```sh
clang++ -O2 -std=c++17 -Isrc/videos/signal-moth/metal scripts/signal-moth/bounds.cpp -o .cache/signal-moth/bounds
.cache/signal-moth/bounds > exports/signal-moth/checks/wing-bounds.csv
```

封面使用第 480 帧。中文为原创矢量字形，英文使用本地 Inter Tight。片内无标题。全部交付文件保存在 `exports/signal-moth/`。缓存和输出不进入 Git。
