# Joyally Animation

网页里的按钮、湖边的水轮、视频中的同一滴水，都可以从触发条件、运动约束和可观察结果入手。这个仓库独立维护 [joyally-animation](SKILL.md)。可以单独用于动效设计、实现、排障和评审，也可与视觉设计和视频制作配合。

## 八组正反例

打开[潮间带运动实验室](assets/index.html)，选择类别，用同一时间轴检查左侧反例和右侧修正。默认静止，点击播放，拖时间可暂停。先试沙鸟步幅，再试抓住色块边缘横向拖动。无需安装运行依赖或启动服务。浏览器从本地磁盘打开 HTML，GitHub 文件页仅显示源码。

[原理与感知](references/foundations.md) · [专项入口](SKILL.md) · [技术选型与旧版来源](references/tool-matrix.md) · [验收和视频导出](references/delivery-contract.md)

八组实验共用[按时间取样的模型](scripts/scenes.js)。例如在仓库根目录运行 `node -p "require('./scripts/scenes').pose('physics',1.32,65)"`，可核对首次回弹的最高点。旧版 joyally-motion 的工具与交付经验在此维护。相邻仓库和其他 Skill 都是可选项。

## 从单个动作开始

在本地浏览器打开 [轮缘上的一滴水](assets/lab.html)，可直接使用文件地址，无需联网或构建。连续切换轨迹观察滑块反向，拖动时间轴比较半程、触水和波纹。实验从静止画面开始，按播放才启动。网页和 Node 使用同一份运动函数。

- [网页与应用](references/interaction.md) · “抽屉关闭到一半时重新打开会跳帧，请修好，并验收键盘和减少动态效果。”
- [动态插画与场景](references/scene.md) · “让小鹿的脚掌踩实，解释怎么检查滑步。”
- [跨媒介交付](references/delivery.md) · “让网页预览和视频第 12 帧的水滴落在同一位置。”

## 维护

仓库根目录即 Skill。将整个目录链接到宿主的技能目录，保留脚本和参考资料的相对位置。有相邻工具时按名称协作，运行示例不依赖其他 Skill。不要将试验中的画面参数当作所有项目的默认值。

用 Node.js 22 在根目录执行 `node --test tests/*.test.js`。交互、画面与真实成片仍需分别验证。提交共享样例前检查来源与使用范围，不纳入业务截图、内部素材或本机配置。
