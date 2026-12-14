# 制作与复现

独立合成名为 YearOfTheFish。工作坊已有浏览器、Remotion、本地字体和配套 FFmpeg。制作过程全在本机完成，已有的 package-lock.json 和 npm 依赖未变。

```sh
./studio dev YearOfTheFish
```

在[预览时间线](http://localhost:3000/YearOfTheFish)可单独选择 26 个节名、旁题及其时间段，片尾题名和音轨也可选。鱼灯、人物、地形、运镜、纹理和转场逐帧绘制，图内物件在源码中修改。若实时播放负荷较高，以导出文件为准。

| 内容 | 文件 |
| --- | --- |
| 题字、短句、坐标和音轨 | [Film.tsx](../../src/videos/year-of-the-fish/Film.tsx) |
| 场次、剪辑点、过渡遮罩和节奏 | [Scroll.ts](../../src/videos/year-of-the-fish/Scroll.ts) |
| 颜料与远景、鱼灯、人物、建筑和龙 | [Ink.ts](../../src/videos/year-of-the-fish/Ink.ts)、[Lantern.ts](../../src/videos/year-of-the-fish/Lantern.ts)、[Town.ts](../../src/videos/year-of-the-fish/Town.ts)、[Dragon.ts](../../src/videos/year-of-the-fish/Dragon.ts) |
| 各节动作 | [春](../../src/videos/year-of-the-fish/Spring.ts)、[夏](../../src/videos/year-of-the-fish/Summer.ts)、[秋](../../src/videos/year-of-the-fish/Autumn.ts)、[冬](../../src/videos/year-of-the-fish/Winter.ts)、[新年](../../src/videos/year-of-the-fish/NewYear.ts) |
| 配乐、环境与混响 | [score.mjs](../../scripts/year-of-the-fish/score.mjs) |

如需修改声音，先用 `.tools/node/bin/node scripts/year-of-the-fish/score.mjs` 重建 WAV。首次运行会从源码生成混音。切换电脑时只需项目环境、字体与源码，不需要私有参考文件。

```sh
./studio versions
./studio lint
./studio study YearOfTheFish
./studio check study YearOfTheFish
./studio preview YearOfTheFish
./studio check preview YearOfTheFish
.tools/node/bin/node scripts/year-of-the-fish/review.mjs preview
./studio render YearOfTheFish
./studio cover YearOfTheFish
./studio check final YearOfTheFish
.tools/node/bin/node scripts/year-of-the-fish/review.mjs final
.tools/node/bin/node scripts/year-of-the-fish/compare.mjs
```

产物在 exports/year-of-the-fish。每轮检查保留音画检测报告、帧亮度与帧间变化表。补充抽帧页按镜头中心、剪辑点前后和动作分组，确切帧号在 sample-index.json。时间线以 30 fps 为基准，音频每帧 1600 个立体声采样。改变片长时一并更新合成、分镜、片目、声音与抽帧点。
