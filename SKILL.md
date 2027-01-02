---
name: joyally-motion
description: 设计、实现、调试和评审网页与 App 动效、交互过渡、动态图形、插画中的运动规律、角色步态、机械、环境、物理和特效动画。处理动画生硬、滑步、惯性、重力、穿模、循环跳帧等问题，支持实时界面与视频镜头中的物体运动。Use for UI animation, interaction animation, motion graphics, character, mechanical, environment, physics-based and FX animation.
metadata:
  author: 杨俊宁
  email: luozhu2021@gmail.com
---

# Joyally Motion

先判断用户要解释、设计方案、可运行实现、修复还是评审。只提问时直接解释。要求改动时从现有作品、运行入口和失败时刻开始，保留已认可的造型、构图与技术栈。用用户能观察的变化说明取舍。

[技能官网](https://motion.youngjunning.com/)提供八个专项的讲解、设计、实现、排障和评审指令。按任务选择方法，实验室用于验证具体的运动规律。

### 不知道动作名称时

可以把 [Motion Prompt 动作词典](references/motion-prompt.md)当作外部检索入口。它适合先看样例、确认名称和编号，再把选中的运动映射到当前项目。词典样例不是生产实现或验收证据，移植代码时必须读取指定条目的规格和 `kit`，并保留上游的 MIT 署名行。若用户只描述“想要类似这种效果”而没有选定条目，先让用户从 Gallery 选择，或列出按场景检索得到的候选，不要只凭名称猜代码。

### VibeCoding 交互指令

用户给出悬浮、磁吸、流光、景深、涟漪或 3D 转向等关键词时，使用 [VibeCoding 交互指令](references/vibe-coding-interactions.md)把视觉意图写成触发、状态、运动反馈、光影、空间层次和物理参数。它是实现任务的指令模板，不替代真实项目的运行验证。未知的第二种效果仍先取得画面、字幕或可运行入口，再补入词典。

## 按问题取用

交付整幅动态插画、选择实时或预渲染图层、组合视频与 Canvas 时，优先用 joyally-illust。单独调动作、相位、接触与节奏时留在 Motion。可交回带时刻的姿态、轨迹和验证样帧。

解释物理感、动画十二原则、运动学、动力学或视觉感知时查[原理与反例](references/foundations.md)。技术选择、旧 joyally-motion 能力和 2D、3D、物理引擎接入见[选型矩阵](references/tool-matrix.md)。定位任务后按需读专项指南。组合场景按因果链串联，例如水轮带水、脱离、碰撞、飞沫和水波。

| 专项 | 检查重点 | 可调正反例 |
| --- | --- | --- |
| [界面动画](references/ui.md) | 按钮、弹窗、导航与数字反馈 | [弹簧频率](assets/index.html#ui) |
| [交互动画](references/interaction.md) | 抓取、滚动、手势和跟随 | [抓取偏移](assets/index.html#interaction) |
| [VibeCoding 交互指令](references/vibe-coding-interactions.md) | 悬浮、磁吸、流光、景深、涟漪和 3D 转向 | [交互实验](assets/index.html#interaction) |
| [动态图形](references/graphics.md) | Logo、文字、图表与品牌节拍 | [入场间隔](assets/index.html#graphics) |
| [角色动画](references/character.md) | 骨架、重心、步态和滑步 | [沙鸟步幅](assets/index.html#character) |
| [机械动画](references/mechanical.md) | 枢轴、传动与限位 | [水轮转速](assets/index.html#mechanical) |
| [环境动画](references/environment.md) | 风场、水面、云雾与空间层级 | [苇岸风速](assets/index.html#environment) |
| [物理动画](references/physics.md) | 重力、惯性、碰撞、阻尼和流体 | [恢复系数](assets/index.html#physics) |
| [特效动画](references/fx.md) | 粒子、光影、烟雾和事件同步 | [飞沫数量](assets/index.html#fx) |

## 物理感与可用性

先判断物体受力还是用户接管。落地看接触时刻和高度比，按[回弹校准](references/physics.md#从观测反推参数)判断。抓取时验证偏移和边界，松手、取消、反向操作各有可复现的结果。按[交互验收](references/interaction.md)实测点按替代、键盘和减少动态效果。需要观众读懂的动作，把起因、接触与结果交给 joyally-illust 实际合成。

## 多角色场景

可在[本地运动实验室](site/lab.html)或[在线场景](https://motion.youngjunning.com/lab.html)查看三组场景，按[模型](site/model.js)与[绘制](site/art.js)分别排查。鸭群看相位、吃水和尾迹，小界走近看透视和落脚点，梅花鹿看前后肢关节与支撑脚。用时间轴或逐帧按钮回到可疑时刻，开启辅助线。窄屏会跟随群体裁切，测量前消除相机位移。按物种和视角重新标定，示例参数只用于演示。

## 分清谁在动

- 页面与 App 的按压、导航、布局、滚动、拖拽、手势和加载反馈由这里处理。按[交互动效](references/interaction.md)定义起止状态、中断、反向、焦点和减少动态效果。业务成功与失败以真实结果为准。
- 品牌主视觉、图标、标题和数据图形先确定阅读顺序和注意力，再用[场景与运动](references/scene.md)编排前后景、角色、机械、环境和特效。需要重力感时先检查约束、力和接触事件。
- 同一动作可在实时页面、游戏或预渲染镜头里使用。按[跨媒介交付](references/delivery.md)选择时钟、画面尺寸、渲染和验收方式。网页里的视频也可能需要同时检查播放器交互与片内动作。

## 从现象到可验证的动作

1. 找驱动。由输入、状态切换、时间、受力还是接触触发？定位实际控制该属性的组件、骨骼、时间线或画面层。静帧只能支持构图和姿态判断。
2. 找不变量。例子包括拖动时指针和把手的相对位置、着地的脚、轮轴、固定端、支架连接点。先修这些关系，再调速度、停顿和次级动作。
3. 先用代表动作做短样。保持同一构图和时间基准，只改变影响判断的变量。检查起动、关键接触、停止、中断或循环接缝。方向已明确时直接完成，不额外设置人工确认。
4. 按[验收指南](references/delivery-contract.md)选择运动、视觉、性能、交互与跨媒介证据。按需求交回可运行入口、源文件或成片。报告观察到的行为、已验证条件、未测边界。评审时给出复现动作或时间点、可见问题、原因证据和修正办法。

## 协作

按需使用宿主提供的相邻能力，缺少时仍可独立完成运动设计。

- joyally-design 定义视觉层级、静态构图、交互结构和反馈目的。这里决定状态之间如何运动、何时停止、怎样验证。在视频中也可复用视觉设计。
- joyally-image 提供姿态或分层素材。需要转身、透视或大幅遮挡变化时，准备足够视角、骨骼或几何体，避免用整张图的平移和扭曲冒充结构变化。
- joyally-video 决定分镜与运镜意图，统筹剪辑、声音与成片。这里交付镜头内可取帧的动作、接触事件与合成边界。相机和物体分开控制，避免二次缓动或重复缩放。
- Motion 给出运动规律、约束和可复核的采样结果。需要 Blender 时交给 Joyally 3D 做绑定、烘焙、相机与渲染。
- CSS、Motion、Canvas、Blender 等属于可选实现工具。优先复用工程已有能力，不因技能名称引入新运行依赖。

可用[离线实验](assets/lab.html)体验交互反向和重力轨迹，用[纯函数](scripts/motion.js)复核运动参数。示例数值只适用于该实验。
