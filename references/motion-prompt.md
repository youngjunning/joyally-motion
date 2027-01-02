# Motion Prompt 动作词典接入

## 结论

[Motion Prompt](https://github.com/showheyohtaki/motion-prompt) 适合收录为 Joyally Motion 的外部动作词典。它把常见的动态图形、镜头、UI 和网页效果编号，给出名称、含义、时间参数和可运行样例，解决“看得出效果但叫不出名字”的检索问题。

本次核对的上游版本是 [`258f5f3`](https://github.com/showheyohtaki/motion-prompt/tree/258f5f35016d1e2104aac9201f24df7a521cbe52)。该版本包含 11 组、264 个条目，仓库和样例代码使用 [MIT License](https://github.com/showheyohtaki/motion-prompt/blob/258f5f35016d1e2104aac9201f24df7a521cbe52/LICENSE)，作者为 Shohei Ohtaki。这里采用有机融合，不在 Joyally Motion 中复制上游卡片、图片、目录或运行时。

## 采用范围

- 用编号、名称、动作用途和时间规格帮助用户描述想要的运动。
- 用户不知道名称时，建议先打开 [Motion Prompt Gallery](https://showheyohtaki.github.io/motion-prompt/) 观察并选择，再回到当前项目确定实现。
- 用户给出编号或选中结果时，只把对应的运动路径、节奏和约束作为实现参考。项目自己的文字、素材、色彩、时钟和技术栈仍由 Joyally Motion 负责。
- 对需要移植的条目，读取上游 `get` 结果及其 `kit`，保留原始时间参数和依赖关系。若把上游代码放进项目，保留代码首行的 `Motion Prompt #ID`、MIT 和作者署名。
- 继续使用 Joyally Motion 的运动、视觉、交互、性能和跨媒介验收。词典样例能说明名称和大致节奏，不能代替真实项目验收。

## 不纳入范围

- 不把 264 个条目或上游 CLI 设为 Joyally Motion 的运行依赖，也不在本仓库维护一份平行目录。
- `photo`、`artstyle` 和 `diagram` 主要服务图像风格或文档图表。遇到这些条目时保留名称和链接，交给对应的图像、设计或文档能力，不把它们当作 Motion 的运动实现。
- 不从名称猜测代码。需要实现时必须读取指定编号的规格和代码，找不到编号就回报缺失并重新检索。

## 按场景映射

| Motion Prompt 词典 | Joyally Motion 入口 | 重点核对 |
| --- | --- | --- |
| `motion`、`motion2` | [动态图形](graphics.md)、[场景与运动](scene.md) | 起止状态、节拍、路径、文字可读性 |
| `camera`、`camera2` | [场景与运动](scene.md)、[跨媒介交付](delivery.md) | 相机与物体分离、镜头交接、帧号和时钟 |
| `ui` | [界面动画](ui.md)、[交互动画](interaction.md) | 中断、反向、焦点、键盘和减少动态效果 |
| `lp`、`lp2`、`lp3` | [界面动画](ui.md)、[交互动画](interaction.md)、[动态图形](graphics.md) | 触发事件、滚动边界、布局稳定和内容阅读顺序 |

## 推荐流程

1. 先写清目标场景、触发方式、持续时间和必须保留的内容。词典只负责给运动命名，不替代场景设计。
2. 用户能看浏览器时使用 Gallery 的 `Pick`。用户已经知道编号时直接读取对应条目。无人可看 Gallery 时，按场景关键词检索，再把候选名称和差异交回用户选择。
3. 把选中的运动放进现有项目的实现方式。保留路径和节奏，替换项目自己的内容与视觉，不把 Canvas 示例直接当成生产实现。
4. 检查首帧、关键接触、结束帧和循环接缝。交互还要检查重复输入、取消、反向、键盘和 `prefers-reduced-motion`。视频还要按[跨媒介交付](delivery.md)对齐帧率、起点和结束规则。
5. 回报条目编号、名称、落入的场景、实际改动和未验证边界，并附对应的 Demo 链接。

## 版本与维护

上游公开仓库会新增 pack，编号在发布后不应重排。再次使用时先回读 [README](https://github.com/showheyohtaki/motion-prompt/blob/258f5f35016d1e2104aac9201f24df7a521cbe52/README.md)、[Skill](https://github.com/showheyohtaki/motion-prompt/blob/258f5f35016d1e2104aac9201f24df7a521cbe52/skills/motion-prompt/SKILL.md) 和指定条目，记录实际版本。上游版本变化只影响词典名称和样例，不自动改变 Joyally Motion 的运动验收标准。
