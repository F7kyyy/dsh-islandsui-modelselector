# Third-party notices

`dsh-islandsui-modelselector` is a new MIT-licensed plugin. Its implementation is a
rewrite that combines ideas and code from the two community plugins below.
Both are MIT-licensed. Their complete license texts are kept verbatim in
`LICENSES/` and are included in the published npm package.

## dsh-islands-ui 1.3.1

- Author: DawnCHL — https://github.com/DawnCHL
- Source: https://github.com/DawnCHL/dsh-islands-ui
- Reference revision: `024758be8c117749ae92191965b737b2ed154b21` (tag `v1.3.1`)
- License: MIT (see `LICENSES/dsh-islands-ui.LICENSE`)

Used as the reference for:

- overriding the `conversation.input.model` single slot with priority `-1`
  while keeping the shipped selector intact as the fallback
  (`src/client.template.js`, model-picker registration around lines 3828–3915);
- the `ModelPicker` data flow (`directoryFor(sessionId)`,
  `directory.store.getSnapshot()`, `directory.select(...)`, `directory.load()`)
  and the model-list / effort-pane interaction model in
  `src/client.template.js` around `function ModelPicker`;
- the model-picker layout and spacing vocabulary in
  `src/45-model-picker.css` (trigger, anchored menu, model groups, effort
  slider, reset affordance);
- the global `⌘⇧M` / `Ctrl+Shift+M` shortcut registration pattern using
  `ctx.shortcuts.register(...)` and a `window` event.

This project restyles the component with DSH alias tokens, adds a searchable
quick-model section, a settings dialog, a custom effort track, an agent-team
control and a rewritten menu shell. No Islands skin files or assets are
bundled.

## dsh-model-quick-selector 2.4.1

- Author: Arrosam — https://github.com/Arrosam
- Source: https://github.com/Arrosam/dsh-model-quick-selector
- Reference revision: `4e2cba27aac3ed7519da2f6ae37f0263260f183b` (tag `v2.4.1`)
- License: MIT (see `LICENSES/dsh-model-quick-selector.LICENSE`)
- Also referenced: the local, not-yet-upstreamed DSH `0.3.0-rc.2` compatibility
  fix recorded in the parent workspace's `dsh-model-quick-selector/CHANGELOG.md`
  (tolerates the extra `conversation.input.model.options` row in the root menu).

Used as the reference for:

- the Host `Config.quickModels` volatile field pattern in `lib/index.js`;
- quick-model storage helpers (`normalizeQuickList`, `quickIndexOf`,
  `toggleQuickModel`, `moveQuickModel`), the catalog helpers and the
  vertical-drag list layout math (`quickListLayout`, `quickRowAt`) from
  `lib/client.js` (original lines around 1286–1410);
- the blue→violet energy gradient colour constants and `energyFor` /
  `fillColorFor` / `fillBackgroundFor` math, and the sliders settings glyph;
- the `test/harness.mjs` fake DOM/React harness is copied from the upstream
  test suite unchanged and redistributed as `tests/harness.mjs`;
- the `model-quick-selector` quick-list user flow (settings icon → pick models →
  vertical drag on the model seat).

The old DOM-bridge implementation is not bundled. The new plugin uses a real
React slot component instead. The coloured outline that the original plugin
drew around the effort row was deliberately not carried over.

## DeepSeek Harness built-ins

The agent-team control is implemented against the public session projection
`agentTeam` and the `remote.agentTeams.setEnabled(sessionId, enabled)` remote
endpoint exposed by the running DSH `0.3.0-rc.2` client. Its behaviour
(summary row, explanatory pane, confirmation before disabling) was matched
for parity. No `@deepseek-ai/*` source file is bundled; the DSH packages are
not redistributed by this plugin.
