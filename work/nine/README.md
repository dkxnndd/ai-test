# 雪奈 · 0.9 全身动作试作

## 这一版先看什么

0.9 将 0.8 的双马尾换成分层银白披发，发尾落到腰部附近。保留银色猫耳、雪花发夹、侧辫和蓝紫瞳。三组后发与两组鬓发分别绑定，各有五个关节。头部转动时，下层发束会逐渐跟上。网页上的“发丝摆动”可以关闭附加的摆动和延迟，头部和身体仍会带动头发。

建议先选“半身”，点“转头”，观察侧辫和衣领。再点“打招呼”，观察肩膀与袖口。拖动到背面看发根和发尾，用“近看”检查眼睑与嘴角。0.8 保留用于对比。

## 最快看到效果

用 Chrome 或 Edge 双击单独提供的 Yukina-Snowfall-09.html。页面离线运行，首次载入需要几秒钟。先点“打招呼”，再点“近看”和“调皮”。拖动旋转，滚轮缩放，双击回到半身。空格暂停，H 隐藏界面，0 到 9 按页面顺序切换表情。点“导出 VRM”能保存当前版本的模型文件。导出的模型不包含页面中正在播放的动作。

## 压缩包里的文件

- Yukina-09.vrm 包含可编辑的全身网格、骨架、头发、贴图、面部形变和原有的 VRM 弹簧骨骼配置。角色在普通模型查看器里可能以手臂平举的绑定姿势出现。
- Yukina-Hello-09.glb 是把打招呼动作按每秒 24 帧记录在同一套三维网格上的版本。共 91 帧，时长 3.75 秒。它包含骨骼旋转、重心移动和面部形变，不含浏览器特有的爱心瞳和脸红着色。普通静态查看器不一定会播放动画。
- Studio 是 Unity 6.3 独立预览工程的源文件。模型和第三方插件均在工程目录之外，使用前需要完成下面的导入操作。

## 用 Blender 继续修改

1. 打开 Blender。选择文件 → 导入 → glTF 2.0，选 Yukina-Hello-09.glb。
2. 将时间线设为每秒 24 帧，先在第 1 到第 91 帧检查挥手。默认起始帧可能因 Blender 版本和导入选项有所不同。找到名为 Yukina_Hello 的动画，选中脸部网格后能查看形态键。形态键是同一套顶点在不同表情下的位置。
3. 如果要保留 VRM 的人形定义、表情分组和弹簧骨骼，使用 VRM Add-on for Blender 打开 Yukina-09.vrm。插件说明见 https://vrm-addon-for-blender.info/ 。修改前先另存 .blend。大幅调整脸型后需逐个复查嘴角、眼睑和颈部。
4. GLB 与 VRM 是用途不同的两份文件。请保持原件，避免把导入后的默认材质覆盖回原模型。

## 用 Unity 预览

1. 在 Windows 解压后，用 Unity Hub 添加 Studio 目录，目标编辑器为 6000.3.29f1。首次打开需要解析 Unity 包。下载和安装编辑器由本机完成。
2. 按 https://vrm.dev/en/univrm/ 安装支持 VRM 0.x 的 UniVRM。它把 VRM 转换成 Unity 可以识别的人形预制体。注意确认插件支持目标编辑器版本。
3. 将包内的 Yukina-09.vrm 拖进 Unity 的 Project 面板下的 Assets 文件夹。等导入完成，选择带 Animator 的角色预制体，点顶部 Yukina → Preview selected avatar。出现保存提示时保留当前场景的修改。
4. 点播放三角形，进入 Game 视图。角色仅在播放时生成。按 Hello 看挥手，拖动和滚轮可以检视不同角度。若要使用单独的人形动作，停止播放，选中 Yukina Studio，把已导入的 Humanoid 动作片段拖至 Body Motion 属性。
5. 这个工程使用程序控制的简化打招呼与表情映射。浏览器的指尖动作、发丝延迟、脸红和爱心效果未移植到 Unity。要查看逐帧保存的动作，请使用 GLB 文件。

## 版本与检查

底模取自 pixiv VRoid Studio 的 HairSample_Female，官方将这个样模列为 CC0。样模授权见 https://vroid.pixiv.help/hc/en-us/articles/4402614652569 。原始样模来源为 https://github.com/madjin/vrm-samples/blob/e16eb187100149a315ad92c3c9968f1d5baa6c7d/vroid/beta/HairSample_Female.vrm 。只使用这一款，不对同一目录中其他模型的许可做推断。

0.9 从 0.8 全身模型继续调整，使用脚本生成分层发束、绑定与动作。已用 Chrome 检查十种表情与动作组合、发丝开关、视线跟随、不同视角、导出和手机宽度。VRM 是绑定模型。GLB 包含 3.75 秒的招手动作，保存了发束的运动。

整个模型有 69,564 个三角面、54 个人形骨骼映射和 41 个面部形变。发丝用骨骼跟随来模拟惯性。待机、挥手和转头的上衣区域做了抽样检查。该检查只比较特定时刻的发束与上衣表面，不能覆盖所有动作，也不代表已实现完整的实时碰撞。转到背面时仍可见部分发束交界。

本次没有在 Unity 或 Blender 中实测。浏览器通过自有代码控制头发，VRM 中也写入了弹簧骨骼参数，具体程序中的表现可能不同。旧版卧室保留独立入口，0.9 尚未进入卧室。

## 从项目源码复现

先按 work/eight/README.md 生成 0.8 的 VRM。然后在仓库根目录依次运行下面的命令。测试使用 Playwright 和 Chrome。打包需要 PowerShell 7 和早期 Unity 预览源码。

node work/nine/build.cjs
node work/nine/clearance.cjs
node work/nine/page.cjs
node work/nine/animate.cjs
node work/nine/check.cjs
node work/nine/test.cjs
pwsh -File work/nine/package.ps1
