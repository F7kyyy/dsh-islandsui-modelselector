# IslandsUI Model Selector

A single, polished model selector for DeepSeek Harness (DSH): model, reasoning effort and agent teamwork in one menu.

It combines the model-selector override idea of [dsh-islands-ui](https://github.com/DawnCHL/dsh-islands-ui) with the quick-model flow and gradient effort track of [dsh-model-quick-selector](https://github.com/Arrosam/dsh-model-quick-selector), and deliberately drops the coloured outline around the effort row.

![IslandsUI Model Selector menu](screenshots/01-selector-menu.png)

## Features

- **Owns the composer model slot**: a chip-style trigger opens a portal menu instead of the shipped two-level menu.
- **No trigger arrow**: the model seat shows only the model name and effort; `aria-haspopup` / `aria-expanded` stay for assistive tech.
- **Model row**: shows the current model and drills into a searchable, provider-grouped model list.
- **Reasoning effort**: a blue→violet gradient track with white star dots that travel across it — and **no coloured box around this row**. The colour-shifting frame now wraps the outer edge of the whole selector popup. Drag it, or use arrow keys / Home / End.
- **Quick models**: the sliders icon on the Model row opens a dialog where models can be ticked, removed and reordered with arrow buttons. Saved through the Host `Config.quickModels` volatile field.
  - Configured models get a “Quick models” section in the model list.
  - Drag vertically on the model seat to open a quick list centred on the pointer and pick on release; a normal click still just toggles the menu.
- **Agent teamwork** stays available in the override: state summary, settings pane and confirmation before disabling.
- **Keyboard**: `⌘⇧M` / `Ctrl+Shift+M` opens the selector; ↑/↓ moves between buttons; Esc backs out one pane at a time.
- **Chinese / English**, registered through the DSH locale service and live-switching with the language setting.
- **No network requests**: only the current session's model directory, Host config and built-in DSH services are used.

![Model list](screenshots/02-model-list.png)

![Quick models](screenshots/03-quick-models.png)

## Install

Requires DSH `0.3.0-rc.2` (`engines.dsh: ^0.3.0-rc.2`).

From npm, use **Settings → Plugins → Add plugin** and enter `dsh-islandsui-modelselector`. For a local checkout, run `npm install`, then add this directory's absolute path in the same dialog (or `dsh plugin --profile <profile> add link:/absolute/path`). The client bundle is loaded by DSH's HMR; refresh or reopen DSH if an old page does not pick it up.

## Coexistence

- **Islands UI**: this package does not include Islands' skin and can be installed beside it. Turn **Settings → Islands UI → Override model selector** off (its default); the skin switch may stay on. Both plugins cannot own `conversation.input.model` at once.
- **dsh-model-quick-selector** overlaps with this plugin; disable or uninstall it so two sets of gestures do not attach to the same model seat.
- This plugin overrides the `conversation.input.model` single slot. While active, custom rows other plugins append to `conversation.input.model.options` are not rendered; the built-in agent-team control is reimplemented here. Disable this plugin to return to the shipped selector if you need other native options.

## Settings

The quick-model list is stored in this row's `config.quickModels` inside the profile's `cordis.patch.yml`, written through DSH's `configForms` service. It is an ordered array of `{ provider, model }`. It is not stored in localStorage and is not synced across machines.

## Development

There is no build step: `lib/client.js` is the browser artifact loaded by `window.__ModuleLoader__.load`.

```sh
npm test          # node --test, fake DOM / React tests
npm run check     # syntax checks + tests
npm pack --dry-run
```

The fake DOM/React harness in `tests/harness.mjs` is from dsh-model-quick-selector (MIT) with its original copyright notice; the new behaviour tests are in `tests/suite.test.mjs`.

Implementation contracts and upstream-sync notes live in [docs/specs/](docs/specs/README.md): [behaviour](docs/specs/behavior.md), [architecture](docs/specs/architecture.md), and [upstream sync](docs/specs/upstream-sync.md).

## Source and license

This is a new MIT-licensed plugin. It adapts and references source from two MIT community plugins; the exact authors, versions, commits, files and full license texts are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and `LICENSES/`:

- [dsh-islands-ui](https://github.com/DawnCHL/dsh-islands-ui) v1.3.1 — DawnCHL — slot override, model-picker structure and shortcut registration.
- [dsh-model-quick-selector](https://github.com/Arrosam/dsh-model-quick-selector) v2.4.1 — Arrosam — quick-model storage/layout, gradient energy math, test harness; also the local DSH 0.3.0-rc.2 compatibility fix.

This project's own code is released under MIT, see [LICENSE](LICENSE).
