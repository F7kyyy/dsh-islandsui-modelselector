# Islands UI + Model Selector

[![npm](https://img.shields.io/badge/npm-dsh--islandsui--modelselector-4d93f8)](https://www.npmjs.com/package/dsh-islandsui-modelselector)
[![license](https://img.shields.io/badge/license-MIT-8b5cf6)](LICENSE)

**One plugin that installs the complete Islands UI floating-island skin *and* the enhanced composer model selector.**

This package folds the full source of [dsh-islands-ui](https://github.com/DawnCHL/dsh-islands-ui) v1.3.1 and the
model selector from this project into one `client.js` and one bundle patch row. Installing
`dsh-islandsui-modelselector` replaces `dsh-islands-ui`, `dsh-model-quick-selector` and the separate
`dsh-islandsui-modelselector@0.1.0` selector — do not keep them installed alongside it, as they fight over
the same model seat.

![Islands UI main layout](assets/all-panels.png)

## One install, both halves

### The complete Islands UI skin

- **Floating-island layout**: rounded main conversation, workspaces, right panel and bottom panel separated by
  5px canvas gaps and hairline borders.
- **Persistent left rail**: workspace and plugin icons in one rail; drag to reorder, right-click to show/hide,
  hover tooltips.
- **Pinned shelf**: pinned sessions are aggregated between "New session" and "Workspaces"; sections collapse.
- **Adjustable accent colour**: presets or any custom colour, applied immediately.
- **Workspace icons**: right-click a workspace → "Change icon…" to pick from 69 searchable Lucide glyphs;
  the settings page can reset every workspace to `folder`.
- Dark mode, smooth composer caret, the desktop update entry and the Islands UI settings page are all included,
  with the original preferences and shortcuts (`⌘B`, `⌥⌘B`, `⌘,`).

### The enhanced model selector

- Owns the composer model entry; the trigger has **no dropdown arrow** and shows the model name and effort only.
- **Searchable, provider-grouped model list**: only the current model shows a check; other rows have no empty checkbox.
- **Reasoning effort**: blue → violet gradient track with **moving** white star dots. There is **no coloured
  box around the effort row**; the energy-driven purple border and glow wrap the **outer edge of the whole
  selector popup** instead. Drag, arrow keys, Home / End.
- **Quick models**: the sliders icon on the Model row opens a dialog to tick, remove and reorder quick models,
  saved to the profile's `Config.quickModels` volatile field. They get their own section at the top of the
  model list; drag vertically on the model seat to open a pointer-centred quick list and release to switch.
- **Agent teamwork**: switch, explanation and confirmation-before-disable are preserved.
- **Keyboard**: `⌘⇧M` / `Ctrl+Shift+M`; ↑/↓ moves between buttons, Esc backs out one pane at a time.
- Chinese / English follows the DSH language setting.

![Selector menu](screenshots/01-selector-menu.png)

![Model list](screenshots/02-model-list.png)

![Quick-model settings](screenshots/03-quick-models.png)

## Install

Requires DSH `0.3.0-rc.2` or newer (`engines.dsh: >=0.3.0-rc.2 <0.4.0-0`).

Use **Settings → Plugins → Add plugin** and install `dsh-islandsui-modelselector` (npm latest is `0.2.0`).
The client bundle loads through DSH's client HMR; refresh the page if the old UI is still shown.

### Upgrading from the old plugins

If you previously installed `dsh-islands-ui`, `dsh-model-quick-selector` or the standalone 0.1.0 selector,
remove/disable all three in **Settings → Plugins**, then install `dsh-islandsui-modelselector@0.2.0`.
Only one priority `-1` occupant may shadow `conversation.input.model`.
Existing Islands preferences (accent, rail order, workspace icons) stay in place because they keep the original
localStorage keys.

### From source

```sh
npm install
npm run build          # writes client.js: skin + selector in one bundle
npm run check          # build, CSS/part gates, all tests, package check
```

Then use **Settings → Plugins → Add plugin** with this directory's absolute path.

## Settings

- **Settings → Islands UI** is the shared page: skin switch, accent colour, **Enhanced model selector** switch,
  smooth caret and workspace icons.
- The enhanced selector is **on by default** (`dsh-islandsui-modelselector:model-override`). Turning it off
  restores the native selector. Turning the Islands UI master switch off restores the host's default
  appearance and takes the selector off the slot too.
- Quick models live in the current profile's `cordis.patch.yml`, on this plugin's row, as
  `config.quickModels` (an ordered `{ provider, model }` array) written through `configForms`.
- While the override is active, other plugins' rows appended to `conversation.input.model.options` are not
  rendered. The built-in agent-team control is reimplemented inside the picker. Disable the switch to get
  the native options back.

## Development and tests

```sh
npm install
npm run build             # node build.mjs → client.js
npm run check             # all gates and tests
npm run test:selector     # selector behaviour tests (fake DOM / stateful React stub)
npm run test:islands      # Islands source gates and host runtime unit tests
npm pack --dry-run
```

| Path | Role |
|---|---|
| `src/client.template.js` | Islands browser half + plugin assembly (the factory in this bundle) |
| `src/selector.js` | Fused model selector (`ModelPicker`, quick models, energy/star math) |
| `src/*.css` | Islands skin styles; `46-model-selector.css` is the selector (`isl-dim-*` prefix) |
| `src/host/*.js` | Host bridge, compatibility gate, caret, workspace icons and other controllers |
| `build.mjs` | Inlines template + CSS + controllers + selector into the single `client.js` |
| `index.js` | Host half: `Config.quickModels` and the bundle audit |
| `tests/` | Selector behaviour tests and harness (adapted from dsh-model-quick-selector, MIT) |
| `test/` | Islands UI source gates and unit tests |
| `docs/specs/` | Behaviour, architecture and upstream-sync specs |

## Source and license

MIT. **This package includes the complete dsh-islands-ui v1.3.1 source** (`src/`, `build.mjs`, `scripts/`,
`test/`, `assets/`, …) and keeps its MIT licence and copyright notice. The model selector is adapted from
[dsh-model-quick-selector](https://github.com/Arrosam/dsh-model-quick-selector) v2.4.1. Authors, versions,
commits, modification notes and the full licence texts are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
and `LICENSES/`.
