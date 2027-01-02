# Joyally Motion

[独立版本与更新记录](CHANGELOG.md) · [统一技能目录](https://github.com/youngjunning/joyally-skills)

网页里的按钮、湖边的水轮、视频中的同一滴水，都可以从触发条件、运动约束和可观察结果入手。这个仓库独立维护 [joyally-motion](SKILL.md)。可以单独用于动效设计、实现、排障和评审，也可与视觉设计和视频制作配合。

## 安装

```sh
npx skills add youngjunning/joyally-motion --skill joyally-motion
```

按提示选择宿主与安装范围。安装后可直接用 `$joyally-motion` 评审交互动效或设计物体运动。也可由 [Joyally Skills](https://github.com/youngjunning/joyally-skills) 按任务需要找到本技能。只做网页反馈或运动设计时无需安装视频工具。

## [技能指南](https://motion.youngjunning.com/#skills)

在[官网](site/index.html)按专项和任务选择指令。讲解看原理，设计看时间安排，实现要可运行的效果，排障要复现与修复，评审要问题依据。把指令和实际材料交给装有技能的助手。例如[角色滑步排障](https://motion.youngjunning.com/#skill-character-fix)需要角色原画、发生滑步的时间和可运行入口。网站提供使用示例与验收方法，复制指令本身不会安装或运行技能。

首页的专项名称与正反例共用同一份目录，[回弹图](https://motion.youngjunning.com/#bounce)可以调整恢复系数、定位首次触地与峰值，带入对比实验或生成含校准值的指令。抓取实验支持保留落点、取消恢复、单击移动和键盘定位。技能源码和私人配置不随静态站发布。

## [运动实验室](https://motion.youngjunning.com/lab.html)

打开[中华绿头鸭群游](https://motion.youngjunning.com/lab.html#ducks)、[小界从远处走来](https://motion.youngjunning.com/lab.html#walk)或[梅花鹿散步](https://motion.youngjunning.com/lab.html#deer)。每段 12 秒，可暂停、变速、逐帧和显示辅助线。系统要求减少动态效果时从静止画面开始。直接打开 [site/lab.html](site/lab.html) 也能离线演示。

- [模型](site/model.js)按绝对秒数求值。[绘制](site/art.js)将[湖畔场景与角色图集](site/plates)分层。插画由 AI 参考用户提供的湖畔画面重新绘制，保留银蓝发、蓝星发饰和青绿绣衣，补画正面走姿。发布包不含原始截图或业务仓库文件。
- 鸭群参考[绿头鸭的羽色特征](https://www.allaboutbirds.org/guide/Mallard/id/)，头颈绕领口转动，倒影随姿态变化，尾迹取样自先前的划水位置。小界用固定相机投影双腿，最后两步减速并脚。梅花鹿以三段腿骨和支撑期锁足行走。动作由程序驱动二维分层插画，水波是视觉近似，未模拟完整流体或布料。
- 角色的橙点标支撑，白点标摆动。手机端跟随鹿群和鸭群裁切画面，量滑移时应相对地面参照。播放依赖浏览器绘制时钟，逐帧以 1/24 秒取样，高低帧率可共享相同时刻。
- 运行 `node scripts/site-build.js` 重建可发布的 dist 目录。它只包括技能首页、场景实验、八组基础实验、旧水轮单项演示和静态站点配置。不要上传整个仓库。可在根目录运行 `python3 -m http.server 4357 --bind 127.0.0.1 --directory dist`，另一个终端按[检查环境](references/delivery-contract.md)准备 Chrome 和 playwright-core，运行 `node scripts/site-check.js`。发布后再以站点 URL 作为第一个参数回验。
- 发布时在 dist 目录确认 Vercel 项目 motion-youngjunning-com。按项目与域名核对部署，避免混用其他子站配置。GitHub Actions 检查模型和构建，网站另行部署。

## 八组正反例

打开[潮间带运动实验室](assets/index.html)，选择类别，用同一时间轴检查左侧反例和右侧修正。默认静止，点击播放，拖时间可暂停。先试沙鸟步幅，再试抓住色块边缘横向拖动。无需安装运行依赖或启动服务。浏览器从本地磁盘打开 HTML，GitHub 文件页仅显示源码。

[原理与感知](references/foundations.md) · [专项入口](SKILL.md) · [VibeCoding 交互指令](references/vibe-coding-interactions.md) · [Motion Prompt 动作词典接入](references/motion-prompt.md) · [技术选型与旧版来源](references/tool-matrix.md) · [验收和视频导出](references/delivery-contract.md)

八组实验共用[按时间取样的模型](scripts/scenes.js)。例如在仓库根目录运行 `node -p "require('./scripts/scenes').pose('physics',1.32,65)"`，可核对首次回弹的最高点。旧版 joyally-motion 的工具与交付经验在此维护。相邻仓库和其他 Skill 都是可选项。

## 从单个动作开始

在本地浏览器打开 [轮缘上的一滴水](assets/lab.html)，可直接使用文件地址，无需联网或构建。连续切换轨迹观察滑块反向，拖动时间轴比较半程、触水和波纹。实验从静止画面开始，按播放才启动。网页和 Node 使用同一份运动函数。

- [网页与应用](references/interaction.md) · “抽屉关闭到一半时重新打开会跳帧，请修好，并验收键盘和减少动态效果。”
- [VibeCoding 交互指令](references/vibe-coding-interactions.md) · “实现距离驱动的悬浮放大、磁吸牵引、边缘流光、光学景深、涟漪波动和 3D 空间转向，并把参数和验收写清楚。”
- [动态插画与场景](references/scene.md) · “让小鹿的脚掌踩实，解释怎么检查滑步。”
- [跨媒介交付](references/delivery.md) · “让网页预览和视频第 12 帧的水滴落在同一位置。”

## 维护

仓库根目录即 Skill。将整个目录链接到宿主的技能目录，保留脚本和参考资料的相对位置。有相邻工具时按名称协作，运行示例不依赖其他 Skill。不要将试验中的画面参数当作所有项目的默认值。

用 Node.js 22 在根目录执行 `node --test tests/*.test.js`。交互、画面与真实成片仍需分别验证。提交共享样例前检查来源与使用范围，不纳入业务截图、内部素材或本机配置。
