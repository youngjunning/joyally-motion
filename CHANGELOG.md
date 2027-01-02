# Joyally Motion 更新记录

## 未发布

新增 VibeCoding 交互指令参考，把悬浮放大、磁吸牵引、边缘流光、光学景深、涟漪波动和 3D 空间转向写成可复用的实现与验收约束。

补充 Motion Prompt 动作词典接入说明。它作为动作命名、样例检索和可选移植参考，不增加运行依赖，也不复制上游目录和素材。

## v0.2.0

官网回弹图新增参数、时间定位与指令联动。抓取实验支持保留落点和非拖动操作。补充物理校准、交互接管与减少动态效果的验收方法。

## v0.1.0

本仓开始独立发布。完整变更按版本保存在 [GitHub Releases](https://github.com/youngjunning/joyally-motion/releases)。同一仓库的技能共用仓库版本，许可与安装路径保持原约定。

`main` 校验通过后串行发布。沿用 [Joyally Skills 的版本规则](https://github.com/youngjunning/joyally-skills/tree/v9.2.0#版本与发布)，破坏性变更升主版本，`feat:` 升次版本，其他提交升补丁版本。若只有标签，重跑原工作流补发，不移动旧标签。统一目录可以继续选用已验证的旧版。
