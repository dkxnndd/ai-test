# 雪奈的小屋

一个面向 Windows 浏览器的日系 3D 角色与生活场景实验项目。当前重点为雪奈的独立面部表情预览。

## 打开最新版本

1. 在 GitHub 仓库首页选择 **Code → Download ZIP**。在 Windows 里右键压缩包，选择“全部提取”。
2. 打开 `outputs` 文件夹，双击 **Yukina-Face.html**。使用支持 WebGL 2 的 Chrome 或 Edge，打开浏览器的图形加速。这个页面能直接离线运行。
3. 先点“轮播”，然后试试“近看”和“跟随鼠标”。按住左键拖动可转动视角，滚轮缩放，双击回正。空格暂停，H 隐藏或显示界面，R 回正。

| 按键 | 表情或动作 | 按键 | 表情或动作 |
|---|---|---|---|
| 1 | 眨眼 | 5 | 生气 |
| 2 | 微笑 | 6 | 调皮眨单眼 |
| 3 | 左右转头 | 7 | 害羞脸红 |
| 4 | 嘟嘴鼓腮 | 8 | 热恋爱心眼 |
| 0 | 自然表情 | | |

眨眼和转头会自行结束。其他表情持续显示，直到切换或回到自然。桌面宽度下可调整表情幅度。

## 可独立运行的版本

| 路径 | 内容 |
|---|---|
| [outputs/Yukina-Face.html](outputs/Yukina-Face.html) | 0.5 头部与表情，当前验收版本 |
| [outputs/Yukina-ModelRoom.html](outputs/Yukina-ModelRoom.html) | 试模工具，拖入自己的 VRM 虚拟人模型或单文件 GLB 模型。支持在旁边加入参考图。没有预装第三方角色 |
| [outputs/Yukina-Bedroom.html](outputs/Yukina-Bedroom.html) | 0.3.2 可走动的卧室，场景独立保留 |
| [outputs/Yukina-Preview.html](outputs/Yukina-Preview.html) | 0.4 早期全身预览，用于回看动作 |
| [history](history) | 0.3.0 和 0.3.1 卧室快照 |
| [outputs/Yukina-Apartment.html](outputs/Yukina-Apartment.html) | 0.2 公寓漫游 |
| [outputs/Yukina.html](outputs/Yukina.html) 与 [work/snow](work/snow) | 原始小屋和可选的本机对话实验，见该目录说明 |

GitHub 普通文件页主要显示源代码。下载后在浏览器打开 HTML 即可运行。这些独立页面尚未合并成同一个游戏。

## 开发和交接

首次接手先看 [HANDOFF.md](HANDOFF.md)，随后读取对应版本的代码。只需运行成品时不用安装开发工具。修改代码后可在仓库根目录用 Node.js 重新生成成品。

```sh
node work/bed/pack5.cjs
node work/bed/packroom.cjs
node work/bed/build.cjs
node work/bed/portrait.cjs
```

四行命令分别构建面部预览、试模工具、卧室、旧全身预览。每次只运行需要更新的那一条。运行表情页面的界面测试可用 `node work/bed/facecheck.cjs`，需要本地 Playwright 和 Chrome，非默认安装位置可用环境变量 `CHROME_PATH` 指定浏览器。测试图片只在本地生成。
