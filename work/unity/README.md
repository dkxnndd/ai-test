# 雪奈 0.7 · 浏览器预览和 Unity 工程

## 想先看脸

1. 在 Windows 中右键压缩包，选择“全部提取”。推荐解压到 D 盘的 chatgpt 文件夹下，使用独立的新目录。
2. 进入 Preview 文件夹，双击 Yukina-Atelier-07.html，用 Chrome 或 Edge 打开。无需安装 Unity 或联网。
3. 先点“正面”，然后点“近看”。鼠标左键拖动旋转，滚轮缩放，双击回正。数字键 1 到 8 依次是眨眼、微笑、转头、嘟嘴、生气、调皮、脸红和热恋。按 0 恢复自然表情。
4. 想确认导出的模型能不能用，打开同目录的 Yukina-ModelRoom-07.html，选择 Yukina-07.glb，试一下“打招呼”和“热恋”。可以放入本机参考图比较正面与侧面的比例。图片只在浏览器内读取。

正面主要看眼尾、眼睛下缘到嘴的距离、下巴宽度和刘海遮挡。转到约 45 度看鼻尖、嘴角、颊侧弧度与鬓发轮廓。判断表情时先关掉视线跟随，避免目光偏移影响判断。0.7 仍为独立的原创胸像试作，尚无可换装、行走的全身骨架。未对原设定图做像素级套合。

## 用 Unity 打开

Unity 是把模型、动作、灯光、摄像机和互动逻辑组合成游戏的软件。Unity Hub 管理编辑器版本与项目。已装的其他游戏只带运行所需的程序，不能用来打开工程。

1. 官方版本页 https://unity.com/releases/editor/whats-new/6000.3.29f1 。本工程按 Unity 6.3 的 6000.3.29f1 准备。使用 Unity Hub 时可在设置中指定 D 盘的编辑器安装目录。仅做电脑预览可以先省去 Android、iOS 等可选平台模块。
2. 打开 Unity Hub，在 Projects 中选 Add 或 Add project from disk，选择解压后的 Studio 文件夹。这个目录内应同时有 Assets、Packages、ProjectSettings 和 SourceData。不要只选 Assets。首次导入需要解析官方 URP 等依赖，可能需要联网并等待编译。
3. 首次导入会执行本工程的编辑器脚本。它读取 SourceData/Portrait.bin，创建网格、三套材质和十个动作，在独立的 Generated 文件夹保存场景。脚本会为这个独立工程设置通用渲染管线。请直接打开 Studio，不要把整套 Editor 脚本复制进已有游戏工程。
4. 在 Project 面板内进入 Assets → Yukina → Generated，双击 YukinaStage.unity，点击顶部三角形 Play，再切到 Game 视图。若首次导入没有生成场景，等编译完成，在顶部菜单选择 Yukina → Create fresh stage。重复生成会创建带序号的新目录。若有红色报错，请先查看 Console 里第一条错误。
5. 在 Game 里用鼠标左键拖动旋转，滚轮变焦，双击复位。按钮 Idle 是待机，Hello 是打招呼，Blink 是眨眼，Smile 是微笑，Turn 是转头，Pout 是嘟嘴，Angry 是生气，Wink 是调皮，Blush 是脸红，Love 是爱心眼。
6. Unity 的人物着色器决定每个像素的颜色。本工程使用专门为雪奈生成的双面卡通着色器，脸和瞳孔有单独的贴图切换。它和浏览器的绘制算法有差别，颜色与阴影可能不同。

## 更换成可改编的人形模型

- FBX 是一种常见的模型和动作交换格式。将你有权修改的带骨架 FBX 拖进 Assets 里，选中后在 Inspector 面板的 Rig 页把 Animation Type 设为 Humanoid，再点 Apply。如有警告，在 Configure 检查手臂、脊柱和头部的骨骼对应。没有骨架的胸像不能直接变成全身角色。
- VRM 是虚拟人模型格式。如果只有 VRM，先按 https://vrm.dev/en/ 的说明导入与编辑器兼容的 UniVRM，再把生成的人形预制体用于下步。这个包没有内置 UniVRM、lilToon 或 Magica Cloth。外来模型所需的材质也要另行确认。
- 停止播放，选中 Hierarchy 里的 Yukina Studio。把角色预制体拖到 Humanoid Prefab。预制体应使用常规 Unity 米制比例，根节点放在脚下，建议先用无额外动作控制器的干净预制体。播放后会将整套胸像替换成该角色，不会自动把现有的脸缝到新身体上。
- Body Motion 留空时，Hello 会尝试抬右臂、挥手后收回。这个动作依赖人形骨架。肩膀、手掌方向和袖子碰撞需要针对实物调整。关闭 Pose Arms When No Clip 可停用手臂控制。
- 若已有动作 FBX，同样将 Rig 设为 Humanoid。点开资源左侧的小三角，把其中的 Animation Clip 拖给 Body Motion。播放后循环原地预览，外部动作会接管身体与头部，优先于内置动作。动作重定向是利用两套骨架中相对应的关节，把动作应用到另一个人形角色上。
- BlendShape 是对同一张网格上的顶点位置做连续形变。按 Blink、Smile、Pout、Angry、Wink、Blush、Love 的顺序，把 Face Channels 改成新模型对应的形变名称。没有的通道会跳过。自带的爱心瞳和腮红贴图只匹配雪奈的脸。
- 新角色的专业制作顺序建议先定正面和半侧面的头部轮廓，再定眼睑、嘴角和表情，最后做整身绑定、分离服装发型、物理和动作。Unity 负责组合与运行。改脸、重排面部网格、制作贴图通常在建模或绘图软件中进行。

## 体积与验证范围

精细版 84,694 个顶点、139,722 个三角面，轻量版 46,016 个三角面。两版都用一张 2048 × 2048 图集。精细版用于近景审稿，开放世界里的远景角色还需要更低精度和实际帧率测试。

浏览器已运行八项动作、两种精度导出和独立读回测试。C# 已检查语法、实际读取模型数据，另以独立测试核对 10 组动作的曲线绑定与关键帧。未在 Unity 编辑器执行导入、渲染、打包或实测第三方角色。工程内没有其他游戏的模型、动作、程序或素材。请保留外部模型与动作的使用条款，避免将仅限个人使用的源文件上传到公开仓库。

## 可选的模型与动作来源

- VRoid Studio 是免费的动漫角色制作工具。https://vroid.com/en/studio
- 基础模型、预设和自制素材的用途须分别核对。https://vroid.com/en/studio/guidelines
- Unity 商店的免费动作候选 Basic Character Animations FREE。https://assetstore.unity.com/packages/3d/animations/basic-character-animations-free-409552
- 原创工作流可参考的卡通着色器 lilToon。https://lilxyzw.github.io/lilToon/
- 这些第三方内容都没有打入本包。