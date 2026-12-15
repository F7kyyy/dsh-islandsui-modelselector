# IslandsUI 模型选择器

[![npm](https://img.shields.io/badge/npm-dsh--islandsui--modelselector-4d93f8)](https://www.npmjs.com/package/dsh-islandsui-modelselector)
[![license](https://img.shields.io/badge/license-MIT-8b5cf6)](LICENSE)

给 DeepSeek Harness（DSH）用的模型选择器：**一块菜单里放完模型、推理等级和智能体团队协作**。

它把 [dsh-islands-ui](https://github.com/DawnCHL/dsh-islands-ui) 的「覆写模型选择器」思路和
[dsh-model-quick-selector](https://github.com/Arrosam/dsh-model-quick-selector) 的快速选模型、渐变滑条
合成一个新插件，并把「推理等级」那一圈的变色描边去掉了。

![IslandsUI 模型选择器 菜单](screenshots/01-selector-menu.png)

## 功能

- **整块接管输入框的模型入口**：模型席仍是原来的位置，点开后是插件自己的菜单，不再经过官方两级菜单。
- **模型席不画下拉箭头**：只显示模型名和推理等级；`aria-haspopup` / `aria-expanded` 仍保留给辅助技术。
- **模型行**：显示当前模型；点击进入可搜索的模型列表，按 provider 分组。
- **推理等级**：蓝 → 紫的渐变滑条 + 会横穿的白色星点能量层，**没有包围这一行的变色边框**；
  那圈变色框移到了整个选择弹窗的外围。支持拖动、方向键、Home / End。
- **快速模型**：点 Model 行右侧的滑杆图标，在弹窗里勾选、移除、用上下箭头排序。保存走
  Host `Config.quickModels`（volatile，随 profile 持久化）。
  - 配好后模型列表顶部会出现「快速模型」区；
  - 在模型席上**竖向拖动**，会以指针为中心展开快速模型列表，松手切换；普通点击仍只开关菜单。
- **智能体团队协作**：覆写后仍然保留这个入口（显示开关状态，进入后可切换；关闭前会确认）。
- **键盘**：`⌘⇧M` / `Ctrl+Shift+M` 打开；菜单内 ↑/↓ 在按钮间移动，Esc 逐级返回。
- **中文 / English**：文案注册到 DSH 的 locale 服务，跟随设置里的语言即时切换。
- **不联网**：不发送请求，只使用当前会话的模型目录、Host 配置和 DSH 自带的服务。

![模型列表](screenshots/02-model-list.png)

![快速模型设置](screenshots/03-quick-models.png)

## 安装

需要 DSH `0.3.0-rc.2`（`engines.dsh: ^0.3.0-rc.2`）。

### 从 npm

在 **设置 → 插件 → 添加插件** 里安装 `dsh-islandsui-modelselector`。装好后客户端 bundle 由
DSH 的 HMR 载入；若页面仍显示旧内容，刷新一次页面或重开 DSH 即可。

### 从本地源码

```sh
npm install
```

然后到 **设置 → 插件 → 添加插件** 填这个目录的绝对路径，或者在受支持的 profile 里使用
`dsh plugin --profile <profile> add link:/absolute/path/to/dsh-islandsui-modelselector`。

## 和 Islands 界面 / dsh-model-quick-selector 的关系

- **Islands 界面**：本插件**不包含** Islands 的皮肤，二者可以同时安装。请在
  **设置 → Islands UI** 把「覆写模型选择器」关掉（默认就是关的）；Islands 的皮肤开关可以继续开。
  两个插件同时占用 `conversation.input.model` 时只能有一个生效。
- **dsh-model-quick-selector**：它和本插件的功能重叠，请禁用或卸载它，避免两套手势和菜单同时挂到
  同一个模型席上。
- 本插件覆写的是 `conversation.input.model` 这个 single slot。覆写期间，其它第三方插件追加到
  `conversation.input.model.options` 的**自定义行不会显示**（官方内置的「智能体团队协作」已在本插件里
  重新实现）。如果你依赖其它原生 options，先停用本插件即可回到官方选择器。

## 设置存在哪里

快速模型列表保存在当前 profile 的 `cordis.patch.yml` 中本插件那一行的
`config.quickModels` 里，由 DSH 的 `configForms` 写入。格式为
`{ provider, model }` 的数组，顺序就是快速列表的显示顺序。不存在 localStorage 中，也不跨机器同步。

## 开发与测试

无构建步骤：`lib/client.js` 是直接交给 `window.__ModuleLoader__.load` 的发布产物。

```sh
npm test          # node --test，假 DOM / React 测试
npm run check     # 语法检查 + 测试
npm pack --dry-run
```

测试台 `tests/harness.mjs` 来自 dsh-model-quick-selector（MIT）并保持原版权声明；新增的行为测试在
`tests/suite.test.mjs`。

实现契约与上游同步说明在 [docs/specs/](docs/specs/README.md)：[行为规格](docs/specs/behavior.md)、
[架构规格](docs/specs/architecture.md)、[上游同步规格](docs/specs/upstream-sync.md)。

## 来源与许可

本项目是 MIT 许可的**新插件**。它改写并引用了两个 MIT 社区插件的源码，完整的作者、版本、提交号、
使用的文件和许可证原文见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 `LICENSES/`：

- [dsh-islands-ui](https://github.com/DawnCHL/dsh-islands-ui) v1.3.1 — DawnCHL — slot 覆写、模型
  picker 结构与快捷键注册的参考。
- [dsh-model-quick-selector](https://github.com/Arrosam/dsh-model-quick-selector) v2.4.1 — Arrosam —
  快速模型存储与布局、渐变能量层数学、测试台；同时参考了本工作区的 DSH 0.3.0-rc.2 兼容补丁。

本项目自己的代码同样以 MIT 发布，见 [LICENSE](LICENSE)。
