# 珞珈起风 · 制作与采样说明

本片由本地几何建模、程序化植被、着色器、摄影机和声音程序生成。独立校园主题动画，不代表学校发布。参考照片和图文仅用于观察，未贴入模型或合成画面。

## 乐器

[VS Chamber Orchestra 2 · Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e)，Sam Gossner 与 Simon Dalzell 录制，Elan Hickler / Soundemote 剪辑。[原始 CC0 1.0 通用许可](VSCO-CC0.txt)与[上游文件](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE)对应。未使用现成曲目。

[instruments.json](instruments.json) 逐条登记选取的管弦、竖琴、打击乐及金属音效单音，含原仓库相对路径、Git blob SHA-1、琴键、在 orchestra.wav 中的采样起点和长度。scripts/luojia-spring/pack.mjs 校验原文件，截取和声、短奏或打击所需的时长，混为单声道，归一化并淡出。44.1 kHz、16 bit 的乐器库可以随源码分发，重做音乐时直接使用。乐器库 SHA-256 为 8bee6eb2e29a1d7e25f25a21ecb55fcf1be33c44411d92a82a36b445d97c9f77。

## 字体与场景

牌坊文字由 Core Text 在本机调用楷体 STKaitiTC-Regular，未复制或分发系统字库。题字是重新排印。标题使用本项目已有的 Ma Shan Zheng，由 The Ma Shan Zheng Project Authors 提供，按 [SIL OFL 1.1](../fonts/MaShanZheng-OFL.txt) 随原字库保留许可。对照样片的标注由本机使用苹方和 Menlo 排印，不复制字库。合成仅使用字形。校园外形取材见[分镜](../../../briefs/luojia-spring/storyboard.md)。未引入外部三维模型、图片、贴图、视频或生成服务。
