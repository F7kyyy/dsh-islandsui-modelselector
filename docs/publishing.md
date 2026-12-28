# 发布与商店收录

本仓库发布的是整合后的 `dsh-island-codex`（Islands UI 整套皮肤 + 模型选择器）。
发布前先在仓库根执行完整校验：

```bash
npm install
npm run check
npm pack --dry-run
```

`npm run check` 会检查构建是否最新、CSS/部件门禁、Islands 与选择器的全部测试、包名/row name、
`skin.json`、截图、图标以及 `files[]` 是否遗漏关键文件。`check:package` 还会断言
`client.js` 只有一次 `__ModuleLoader__.load()`，且同时带有 Islands 皮肤与选择器标记。

## 1. 发布到 npm

```bash
npm publish --access public
```

`publishConfig.registry` 已固定为 `https://registry.npmjs.org/`；npm 账号需要 `dsh-island-codex`
包的发布权限。发布后确认：

```bash
npm view dsh-island-codex version dist-tags
npm view dsh-island-codex dist.tarball
```

`prepublishOnly` 会重新跑 `npm run check` 与 `node build.mjs`。npm 不允许覆盖同版本；发错了就发更高版本。

仓库的 `.github/workflows/publish.yml` 可以在推送 `v0.3.2` 形式的 tag 或手动触发时通过
npm Trusted Publishing（OIDC）发布；需先在 npm 包设置里登记这个 GitHub 仓库
（`.github/workflows/publish.yml`）。若尚未在 npm 登记 Trusted Publisher 且本机已 `npm login`，
直接在根目录运行 `npm publish --access public` 即可。

## 2. 本地安装验证

不发布时也可以用 `npm pack` 产物验证：

```bash
npm pack                       # 生成 dsh-island-codex-0.3.2.tgz
# 在 DSH 的 设置 → 插件 → 添加插件 中填 tarball 的绝对路径
```

安装后刷新页面，确认：Islands 皮肤、常规设置开关、增强模型选择器（开关默认开启）都出现；
侧栏、置顶聚合、工作区图标、强调色、模型列表、团队开关和 `⌘⇧M` 均正常；
刷新 / 重启后仍然生效。别忘了在安装前卸载 `dsh-islands-ui`、`dsh-model-quick-selector` 和
0.1.0 的独立选择器，它们不能与本包共存于同一个模型席。

## 3. 插件市场（awesome-dsh-plugin）

dsh-market 的目录读取 <https://awesome-dsh-plugin.com>，收录方式是在
[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 提一个只新增一个文件的 PR：

```text
data/plugins/F7kyyy__dsh-island-codex.yml
```

条目备份在 `market-submission/F7kyyy__dsh-island-codex.yml`（工作区内，不随 npm 包发布），内容：

- 文件名必须是 `<owner>__<repo>.yml`；
- `url` 必须与 GitHub 仓库完全一致；
- `category: ui`（同时涵盖皮肤与模型选择器；皮肤类也可用 `theme`）；
- `description.en` 必填，英文冒号加空格时要给整段加引号；
- 不要在 yml 里写 `npm:` 字段，目录会从 registry 自动关联；
- 仓库要加 GitHub topic `dsh-plugin`，且**创建满 1 天**；ci 拒绝后可在满足条件后重新触发；
- 截图已在仓库根的 `screenshots.json` 声明，不需要往 awesome 仓库另交截图。

本仓库的 fork: `F7kyyy/awesome-dsh-plugin`，分支 `add-dsh-island-codex`。

## 4. 版本与回滚

后续发版：改 `package.json` 的 `version`，在 `CHANGELOG.md` 记录，重复 `npm run check` 和发布；
再更新市场分支里的描述。如果某版有问题，发一个更高的补丁版本，或在 DSH 插件页回退/卸载后重装上一版。
