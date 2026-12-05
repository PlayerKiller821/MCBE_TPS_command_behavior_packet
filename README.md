# MCBE_TPS_command_behavior_packet
用行为包实现在游戏内查询TPS，而非第三方插件加载器的插件。

# TPS 指令行为包

一个 Minecraft 基岩版（Bedrock）脚本 API 行为包，在聊天框输入 `/tps` 即可查看服务器当前 TPS（每秒 tick 数）与 MSPT（每 tick 毫秒数）。

## 功能

- 输入 `/tps`（也支持 `/tps:tps`）在聊天框显示当前 TPS 与 MSPT。
- TPS 采用 5 秒滚动窗口实时采样计算，服务器正常时为 `20.00`。
- 玩家使用时会直接回复该玩家；控制台 / 命令方块执行时会向全体玩家广播。

## Xbox 成就兼容性

本包**不会禁用 Xbox 成就**，因为：

1. 仅使用**稳定版** `@minecraft/server` API（`2.1.0`），**无需**开启「Beta APIs」实验性玩法。
2. 命令设置了 `cheatsRequired: false`，执行 `/tps` **无需开启作弊**。

> 注意：不要把依赖改为带 `-beta` 的版本，也不要手动为世界开启任何实验性玩法，否则会破坏成就。

## 需求

- Minecraft 基岩版 **1.21.100** 或更高版本。

## 安装方法

- **Windows / 手机端**：直接双击导入 `TPS-Command-Pack.mcpack`（或把整个 `tps-command-bp` 文件夹压缩成 zip 后导入）。
- **Windows 手动安装**：把 `tps-command-bp` 文件夹复制到
  `%LOCALAPPDATA%\Packages\Microsoft.MinecraftUWP_8wekyb3d8bbwe\LocalState\games\com.mojang\development_behavior_packs\`
  （若目录不存在请手动创建），然后在世界的「行为包」里启用本包。
- 世界内无需开启实验性玩法、无需开启作弊。

## 文件结构

```
tps-command-bp/
├── manifest.json        # 行为包清单（稳定版 @minecraft/server 2.1.0）
├── pack_icon.png        # 图标
└── scripts/
    └── main.js          # TPS 采样 + /tps 命令注册
```

## 自定义

- **权限**：默认 `CommandPermissionLevel.Any`（所有玩家可用）。如需仅管理员可用，可改为
  `CommandPermissionLevel.GameDirectors`。
- **采样窗口**：`scripts/main.js` 中的 `MAX_SAMPLES`（默认 100 tick ≈ 5 秒），可自行调整。
- **提示文字**：修改 `formatTpsMessage()` 中的文本与颜色代码（`§`）。
