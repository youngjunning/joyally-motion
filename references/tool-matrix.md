# 工具选择与工程接入

沿用 [joyally-motion 选型资料](https://github.com/youngjunning/joyally-skills/tree/a92778fd6294deb611408768f0ae5830963c185a/skills/design/joyally-motion)，保留[许可声明](motion-license.txt)。旧表的 14 项许可为上游 2026-11-21 记录。采用前重新核对锁定版本、插件、导出限制、字体、模型、资产和服务条款。工具入表只表示适用场景，不表示已安装或已逐项运行。

## 选型顺序

1. 先按输出分类，覆盖产品 UI、网页动态图形、交互角色资产或实时交互场景。
2. 再选时间模型，考虑状态驱动、wall clock、物理积分或可拖动的交互进度。
3. 最后选实现。优先沿用现有栈。新增工具必须解决明确缺口。相邻工具可以做概念验证，但生产链路只保留必要角色。

## Web、UI 与动态图形

| 工具 | 最适合 | 选择信号 | 边界 | 旧版记录的许可 |
| --- | --- | --- | --- | --- |
| [Anime.js](https://github.com/juliangarnier/anime) | DOM、SVG、对象属性的通用时间线 | 需要轻量 timeline、stagger、路径或多目标编排 | 不负责 React 状态模型 | MIT |
| [Motion](https://github.com/motiondivision/motion) | React 与 JavaScript 的产品动效、手势和 layout animation | React 产品需要声明式状态、presence、drag 或共享布局 | 不因项目使用 React 就自动替换已有 motion 栈 | MIT |
| [React Spring](https://github.com/pmndrs/react-spring) | 由物理感驱动、可中断的 React 状态动画 | 连续输入、拖拽或状态变化需要 spring 响应 | 精确进度回放通常需要额外时间控制 | MIT |
| [mo.js](https://github.com/mojs/mojs) | Web motion graphics、burst、shape 和短促反馈 | 需要图形化爆发、粒子式强调和自定义 easing | 高频产品 UI 不应被装饰性爆发淹没 | MIT |
| [Flubber](https://github.com/veltman/flubber) | SVG path 与形状间平滑插值 | 输入是不同拓扑的 SVG 形状，需要可靠 morph | 只解决形状插值，不是完整动画系统 | MIT |
| [KUTE.js](https://github.com/thednp/kute.js) | 浏览器 tween 与 SVG morph | 需要模块化 tween、路径、颜色和 transform 插值 | 与主 timeline engine 能力重叠时不重复引入 | MIT |
| [AnimXYZ](https://github.com/ingram-projects/animxyz) | 基于 CSS utilities 的组合式进入退出 | 内容站或组件库需要低成本一致预设 | 复杂 choreography 与物理交互不是其主场 | MIT |
| [Lottie Web](https://github.com/airbnb/lottie-web) | 播放 After Effects 导出的矢量 timeline | 设计师交付 JSON 资产，runtime 只需播放、seek 和事件 | After Effects 特性并非全部可导出。资产本身另行授权 | MIT |
| [Rive Web Runtime](https://github.com/rive-app/rive-wasm) | 带状态机、输入和交互的矢量动画 | 资产需要在 runtime 根据 hover、数值或业务状态响应 | runtime 开源不等于 authoring 服务、文件和字体自动获权 | MIT |

## 交互角色资产

| 工具 | 最适合 | 选择信号 | 边界 | 旧版记录的许可 |
| --- | --- | --- | --- | --- |
| [Inochi2D](https://github.com/Inochi2D/inochi2d) | 分层 2D 角色绑定和实时 puppet | 已有分层插画，需要参数、网格和实时表情动作 | 需要专门的分层资产与 rig。模型文件另行授权 | BSD-2-Clause |

## 实时 2D、3D、物理与粒子

| 工具 | 最适合 | 选择信号 | 边界 | 旧版记录的许可 |
| --- | --- | --- | --- | --- |
| [Three.js](https://github.com/mrdoob/three.js) | Web 3D、相机、材质、shader 和后处理 | 浏览器场景需要真实深度、光照或 GPU 效果 | 需要自行管理场景、资源、时钟、性能和输入 | MIT |
| [Godot](https://github.com/godotengine/godot) | 完整 2D/3D 游戏与交互应用 | 需要场景树、物理、脚本、编辑器和跨平台导出 | 对单个网页微交互过重。导出平台与第三方组件另查 | MIT |
| [Matter.js](https://github.com/liabru/matter-js) | 浏览器 2D 刚体物理 | 动画必须由碰撞、约束、重力或连续模拟产生 | 物理真实不等于视觉反馈正确。可回放需固定步长和 seed | MIT |
| [tsParticles](https://github.com/tsparticles/tsparticles) | 可配置粒子、烟花、confetti 和背景效果 | 需要成熟粒子系统及框架适配 | 控制粒子量、交互监听和后台运行。不替代主叙事 | MIT |

## 组合建议

1. 产品 UI 优先现有平台能力或 Motion / React Spring 作为主状态动画。Flubber 或 KUTE.js 只补形状插值。Lottie / Rive 作为独立资产 runtime。
2. 数据叙事可用主 timeline 加 SVG/Canvas。只有真实深度需要 Three.js，只有真实碰撞需要 Matter.js，只有大量粒子需要 tsParticles。
3. 交互角色采用 Inochi2D 或 Rive 取决于输入资产和交互需求。没有分层源稿或 rig 计划时不承诺实时角色。
4. 游戏与沉浸式体验可用 Godot 负责完整应用。Three.js 负责浏览器场景。两者互换通常意味着重做运行时，而不是替换一个依赖。

## 从效果反推工具

| 约束 | 首选试作与升级信号 | 首次接入的验证 |
| --- | --- | --- |
| 浏览器原生状态 | 离散属性用 CSS，需暂停、逆向或对齐进度用 [Web Animations](https://developer.mozilla.org/en-US/docs/Web/API/Animation/currentTime)。复杂编排才考虑工程已有 GSAP 或 Anime.js | 暂停后写入毫秒时间，检查中途反向与卸载。别同时让 CSS 过渡和 JS 写同一属性 |
| 2D 动态插画 | 少量可点击元素试 SVG，需要统一逐帧绘制试 Canvas。大量精灵先量绘制提交，再评估 PixiJS 批处理 | 从逻辑坐标映射到像素和命中区。高像素比上限制离屏缓冲尺寸，文字和键盘入口留给 DOM |
| 角色绑定 | 参数驱动的平面角色用上表绑定工具。转身露出背面或多镜头复用时由 Joyally 3D 在 Blender 做骨架、蒙皮和 IK，实时交付可烘焙为 glTF 动画 | 导出前检查骨轴、权重和根运动。导入后逐姿态比对，约束或驱动器可能需要烘焙。独立保留可编辑工程 |
| 真实空间 | 浏览器已有渲染循环时可用 Three.js，复杂布料、水体或离线光照可交 Joyally 3D 在 Blender 烘焙成缓存、序列帧或视频 | 记录上轴、米制缩放、透视、色彩空间、深度与透明排序。验证相机极值、遮挡和近裁剪。共享资源最后一个使用者退出后释放几何、纹理、材质和渲染目标 |
| 真实碰撞 | 可解轨迹优先解析式。任意形状堆叠用 2D 刚体或 [Rapier](https://rapier.rs/docs/user_guides/javascript/rigid_body_ccd/) 等 2D/3D 引擎。高速薄墙场景评估连续碰撞检测 | 独立固定步进，单独显示碰撞体。检查休眠、摩擦、质量、关节限位。CCD 有额外开销，两个高速目标仍须回放极端相对速度 |
| 视频镜头内动作 | 先看现有 Remotion、HyperFrames 或 DCC 时间线能否按帧采样。复杂模拟先固定种子并缓存 | 显式交接局部帧号、遮罩、色彩、预乘透明和接触帧。[交付指南](delivery.md)规定谁负责最终剪辑与声画 |

### 两条接入路径

- 交互组件先在原生按钮上切状态，选一个属性写入者。暂停 Web Animation 后按进度设 currentTime。布局变化要先测量新边界，再重映射进度。取消时让组件状态接管最终值，销毁时移除动画和监听器。
- 三维场景让物理世界持有动态刚体的位置和四元数。输入只更新运动学目标或施加冲量。先推进物理，再在相邻快照间插值渲染，旋转用最短弧球面插值。若模型原点偏离质心，用子节点做固定偏移。切镜只动相机。重放检查同一接触事件是否重复触发。

### 维护边界

旧入口的交互、工具、编辑资产和交付要求分别落在[交互](interaction.md)、本表和[验收](delivery-contract.md)。旧版对整类视频的排除仅适用于旧入口。这里维护跨媒介的运动逻辑，整片叙事、音轨和导出由 joyally-video 统筹。Motion 库与旧 Skill 名称分开识别。
