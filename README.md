# DSH Island Codex

[![npm](https://img.shields.io/badge/npm-dsh--islandsui--modelselector-4d93f8)](https://www.npmjs.com/package/dsh-island-codex)
[![license](https://img.shields.io/badge/license-MIT-8b5cf6)](LICENSE)

**一个插件，装齐 Islands UI 整套浮岛式界面皮肤和仿照 Codex 的模型选择器。**

这个包把 [dsh-islands-ui](https://github.com/DawnCHL/dsh-islands-ui) v1.3.1 的**完整皮肤源码**
与本项目此前发布的模型选择器合进同一个 `client.js`、同一行 bundle patch。安装
`dsh-island-codex` 之后，**不需要**再安装 `dsh-islands-ui`、`dsh-model-quick-selector`，
也不要保留旧的 `dsh-island-codex@0.1.0`；它们会和本包抢占同一个模型席。

![Islands UI 主界面：左侧栏、会话区、右侧栏与底部面板](assets/all-panels.png)

## 一次装齐

### Islands UI 皮肤（完整包含）

- **浮岛布局**：圆角岛屿式的主会话区、工作区、右侧栏与底部面板，5px 画布间隙 + 1px 发丝边。
- **常驻左侧栏**：工作区和插件图标直接排列；图标可拖动排序、右键显隐，悬停显示名称气泡。
- **置顶聚合**：「新会话」与「工作区」标题之间聚合置顶会话；分类可折叠。
- **可调强调色**：默认品牌蓝，可选预设或任意取色；设置立即生效。
- **工作区图标**：右键工作区 →「更改图标…」，在 69 个精选 Lucide 图标中搜索选择；
  设置页还可一键把所有工作区改为 `folder`。
- **深色模式 / 平滑光标 / 桌面更新入口 / DSH Island Codex 设置页**。
- 原有的全部偏好开关、快捷键（`⌘B`、`⌥⌘B`、`⌘,` 等）和皮肤自定义都保留。

### 增强模型选择器

- **接管输入框的模型入口**：点开是插件自己的菜单；模型席**不画下拉箭头**，只显示模型名与推理等级。
- **可搜索的模型列表**：按 provider 分组；当前模型用强调色的柔和背景、内描边阴影和略粗字重标记选中（不再画对勾）。
- **推理等级**：蓝色 → 紫色的渐变滑条 + **横向移动**的白色星点能量层；轨道上每个等级位置有一个**灰点**，等级文字（`Off` 之外的档位）也跟随蓝 → 紫渐变取色，并加粗带轻微光晕。支持拖动、方向键、Home / End。
  滑条所在的行**没有变色框**；随能量变化的紫色描边与辉光改为包裹**整个选择弹窗的外围**。
- **智能体团队协作**：原有的团队开关、说明和关闭确认都保留；在 DSH 0.4 上还会同步新会话的默认团队开关（与原生选择器一致）。
- **键盘**：`⌘⇧M` / `Ctrl+Shift+M` 打开模型选择器；↑/↓ 在按钮间移动，Esc 逐级返回。
- **中文 / English**：跟随 DSH 语言设置。

## 安装

需要 DSH `0.3.0-rc.2` 及以上，覆盖 `0.3.x` 和 `0.4.x`（`engines.dsh: >=0.3.0-rc.2 <0.5.0-0`，已适配 `0.4.0-rc.1`）。

在 **设置 → 插件 → 添加插件** 里安装 `dsh-island-codex`（npm 上现在的最新版是 `0.3.2`）。
装好后客户端 bundle 由 DSH 的 HMR 载入；若仍显示旧内容，刷新页面或重开 DSH。

### 从旧版升级

之前分别装过 `dsh-islands-ui`、`dsh-model-quick-selector` 或 0.1.0 的独立选择器时，请先在
**设置 → 插件** 里把这三个都卸载/停用，再安装 `dsh-island-codex@0.3.2`。
同一个 `conversation.input.model` 槽位上只能有一个 priority `-1` 的占位者。
Islands 的已有偏好（强调色、侧栏顺序、工作区图标等）保存在浏览器本地，沿用原来的存储键，升级后仍然有效。

### 从本地源码

```sh
npm install
npm run build          # 生成 client.js（皮肤 + 选择器同一个 bundle）
npm run check          # 构建一致性 + CSS/部件门禁 + 全部测试 + 打包检查
```

然后到 **设置 → 插件 → 添加插件** 填这个目录的绝对路径，或使用 profile 的 CLI。

## 设置与开关

- **设置 → DSH Island Codex** 是统一的设置页：皮肤开关、强调色、**增强模型选择器**开关、平滑光标、
  工作区图标。
- **增强模型选择器默认开启**（localStorage `dsh-island-codex:model-override`）。
  关掉它会恢复 DSH 原生模型选择器；「启用 DSH Island Codex」总开关关掉则恢复宿主默认外观（皮肤和选择器一起退场）。
- 覆写 `conversation.input.model` 期间，其它第三方插件追加到
  `conversation.input.model.options` 的自定义行不会显示；官方内置的「智能体团队协作」已经在本插件里重新实现。
  需要其它原生 options 时，关掉「增强模型选择器」即可回到官方选择器。

## 开发与测试

```sh
npm install
npm run build             # node build.mjs → client.js
npm run check             # 全部门禁与测试
npm run test:selector     # 选择器行为测试（假 DOM / 有状态 React 桩）
npm run test:islands      # Islands 皮肤源码门禁与宿主运行时单测
npm pack --dry-run
```

目录结构：

| 路径 | 作用 |
|---|---|
| `src/client.template.js` | Islands 皮肤的浏览器半 + 插件装配（本包内联的工厂） |
| `src/selector.js` | 融合后的模型选择器（`ModelPicker`、能量/星点数学、可搜索模型列表、团队面板） |
| `src/*.css` | Islands 皮肤样式；`46-model-selector.css` 是选择器样式（`isl-dim-*` 前缀） |
| `src/host/*.js` | 宿主桥接、兼容门禁、光标、工作区图标等模块化控制器 |
| `build.mjs` | 把模板 + CSS + 控制器 + 选择器内联成唯一的 `client.js` |
| `index.js` | Host 半：bundle 审计 |
| `tests/` | 选择器行为测试与测试台（来自 dsh-model-quick-selector，MIT） |
| `test/` | Islands UI 原有源码门禁与单测 |
| `docs/specs/` | 行为、架构、上游同步规格 |

## 来源与许可

本项目以 MIT 许可发布。**本包完整包含了 dsh-islands-ui v1.3.1 的源码**（`src/`、`build.mjs`、
`scripts/`、`test/`、`assets/` 等），并保留了它的 MIT 许可证与版权声明；
模型选择器部分改写自 [dsh-model-quick-selector](https://github.com/Arrosam/dsh-model-quick-selector) v2.4.1。
作者、版本、commit、改动说明与许可证原文见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
与 `LICENSES/`。
