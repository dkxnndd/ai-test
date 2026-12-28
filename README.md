# 雪奈的小屋

## 0.9 披发与动作预览

0.9 在 0.8 全身底模上重做银白长发和发束跟随，调整视线、嘴角和挥手。浏览器可切换发丝摆动，GLB 中保存了挥手时的发束运动。构建顺序与导入提示见 [0.9 说明](work/nine/README.md)。先生成 0.8 的 VRM，再执行 0.9 脚本。个人预览页与模型成品未上传。

# 雪奈的小屋

## 0.8 全身动作试作

0.8 使用 VRoid Studio 的 CC0 样模 HairSample_Female，调整脸型、五官、头发、服装与饰品。角色有 54 个人形映射和 41 个面部形变。可离线预览十种表情与动作组合。可输出 VRM 和一份记录完整打招呼动作的 GLB。旧版浏览器与室内场景保留。

使用方式、底模链接和软件依赖见 [工作说明](work/eight/README.md)。本仓库保留构建源码。模型、打包成品和参考图均不提交。

从仓库根目录运行。先按说明放好对应底模，确保 Node.js 能找到 sharp。浏览器测试需要 Playwright 和 Chrome。

```powershell
node work/eight/build.cjs
node work/eight/page.cjs
node work/eight/animate.cjs
node work/eight/check.cjs
node work/eight/test.cjs
pwsh -File work/eight/package.ps1
```

生成后双击 `outputs/Yukina-Snowdrop-08.html`。脚本依赖此前仓库中的 `work/bed` 与 `work/unity`。浏览器和动作数据已实测，Unity 与 Blender 中的渲染待确认。按你的模型和渲染环境调整材质。

## 0.7 预览和 Unity 工程

详细操作见 [试模指南](work/unity/README.md)。仓库提供生成源码，个人模型、打包生成的二进制文件、场景缓存和本机参考资料均未提交。若有独立的发行压缩包，解压后可直接使用其中的 Preview 和 Studio 两个目录。

本地安装了 Node.js 后，在仓库根目录运行 `node work/seven/build.cjs`。双击生成的 `outputs/Yukina-Atelier-07.html` 就能预览，使用 `outputs/Yukina-ModelRoom-07.html` 读回 GLB。需要构建 Unity 工程时，从预览页导出精细版 `Yukina-07.glb` 和轻量版 `Yukina-07-Lite.glb` 到 outputs，也可使用下方的自动测试导出。

```powershell
node work/seven/build.cjs
node work/seven/verify.cjs
node work/seven/roundtrip.cjs
node work/unity/prepare.cjs
pwsh -File work/unity/check.ps1
pwsh -File work/unity/package.ps1
```

第 2、3 步需本机 Playwright 和 Chrome。第 4 步将本项目的 0.7 精细版转成 Unity 使用的几何数据与贴图。最后两步需 PowerShell 7。用 Unity Hub 添加 `work/unity/Studio`，首次导入时生成场景。尚未在 Unity 编辑器实测。导入自己的模型时请使用不提交到仓库的独立目录并核对再分发许可。

## 打开已保留的 0.6 页面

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
