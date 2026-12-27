# 雪奈的小屋

一个面向 Windows 浏览器的日系 3D 角色与生活场景实验项目。当前版本是雪奈 0.6 可旋转三维胸像。角色鉴赏页包含全部造型和贴图生成代码，可离线导出模型。

## 打开最新版本

1. 在 GitHub 仓库首页选择 **Code → Download ZIP**。在 Windows 里右键压缩包，选择“全部提取”。
2. 打开 `outputs` 文件夹，双击 **Yukina-Atelier.html**。使用支持 WebGL 2 的 Chrome 或 Edge，打开浏览器的图形加速。这个页面能直接离线运行。
3. 先点“轮播”，然后试试“近看”和“视线跟随”。按住左键拖动可转动视角，滚轮缩放，双击回正。空格暂停，H 隐藏或显示界面，R 回正。

| 按键 | 表情或动作 | 按键 | 表情或动作 |
|---|---|---|---|
| 1 | 眨眼 | 5 | 生气 |
| 2 | 微笑 | 6 | 调皮眨单眼 |
| 3 | 左右转头 | 7 | 害羞脸红 |
| 4 | 嘟嘴鼓腮 | 8 | 热恋爱心眼 |
| 0 | 自然表情 | | |

眨眼和转头会自行结束。其他表情持续显示，直到切换或回到自然。桌面宽度下可调整表情幅度。

## 在其他 3D 软件里使用

1. 在角色鉴赏页展开“导出 3D 模型 · GLB”，选择精细版或轻量版。两种 GLB 单文件模型均可由网页直接生成，不需要安装引擎。仓库按原有规则忽略外部模型和二进制文件。
2. 双击 `outputs/Yukina-ModelRoom-06.html`，把下载的模型拖进去，旋转并检查正面、侧面和背面。可播放模型内的打招呼动画，或试试“脸红”和“热恋”。也可以拖入自己的参考图进行对照。
3. 在支持 glTF 2.0 的其他软件里导入 GLB，检查 `Hello` 动画和形态键。若软件未显示特殊配色，检查它是否支持材质变体 `KHR_materials_variants` 和顶点颜色 `COLOR_0`。角色鉴赏页的转动控制、实时阴影、轮播和鼠标跟随由网页实现。

| 胸像 | 三角面 | 顶点 | 用途 |
|---|---:|---:|---|
| Yukina-06.glb | 125,394 | 76,549 | 近景造型与五官检查 |
| Yukina-06-Lite.glb | 40,564 | 26,204 | 减少远处不明显的细节，便于对比 |

两版都有 22 个网格部件、一张内嵌贴图和 7 种面部变形。转头用头部节点旋转。没有全身骨架或行走动画，也未在开放世界场景测量帧率。

## 可独立运行的版本

| 路径 | 内容 |
|---|---|
| [outputs/Yukina-Atelier.html](outputs/Yukina-Atelier.html) | 0.6 胸像与模型导出，当前验收版本 |
| [outputs/Yukina-ModelRoom-06.html](outputs/Yukina-ModelRoom-06.html) | 独立读取 GLB 并核对 0.6 导出结果 |
| [outputs/Yukina-Face.html](outputs/Yukina-Face.html) | 0.5 头部与表情归档 |
| [outputs/Yukina-ModelRoom.html](outputs/Yukina-ModelRoom.html) | 试模工具，拖入自己的 VRM 虚拟人模型或单文件 GLB 模型。支持在旁边加入参考图。没有预装第三方角色 |
| [outputs/Yukina-Bedroom.html](outputs/Yukina-Bedroom.html) | 0.3.2 可走动的卧室，场景独立保留 |
| [outputs/Yukina-Preview.html](outputs/Yukina-Preview.html) | 0.4 早期全身预览，用于回看动作 |
| [history](history) | 0.3.0 和 0.3.1 卧室快照 |
| [outputs/Yukina-Apartment.html](outputs/Yukina-Apartment.html) | 0.2 公寓漫游 |
| [outputs/Yukina.html](outputs/Yukina.html) 与 [work/snow](work/snow) | 原始小屋和可选的本机对话实验，见该目录说明 |

GitHub 普通文件页主要显示源代码。下载后在浏览器打开 HTML 即可运行。这些独立页面尚未合并成同一个游戏。

## 开发和交接

首次接手先看 [HANDOFF.md](HANDOFF.md)，随后读取对应版本的代码。只需运行成品时不用安装开发工具。修改代码后可在仓库根目录用 Node.js 重新生成成品。

为 0.6 构建两个页面，运行浏览器测试并重新导入这两个导出文件。

```sh
node work/atelier/build.cjs
node work/bed/packroom.cjs
node work/atelier/verify.cjs
node work/atelier/roundtrip.cjs
```

前两步只需 Node.js。后两步需要本地 Playwright 和 Chrome，可通过环境变量 `CHROME_PATH` 指定浏览器。测试会在本地生成截图与 GLB 文件。`node work/atelier/check.cjs verify` 可另外检查镜头与各表情。旧版本的构建脚本仍在 `work/bed` 中。
