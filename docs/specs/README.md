# Islands UI + model selector specs

These are the contracts to read before changing the integrated plugin or
syncing from an upstream project. They describe the shipped behaviour.

- [behavior.md](behavior.md) — user-visible requirements and edge cases for the
  model selector.
- [architecture.md](architecture.md) — the merged bundle, build, slots, state
  and lifecycle.
- [upstream-sync.md](upstream-sync.md) — exact upstream baselines, what was
  borrowed, what must not be copied back, and the update checklist.

The selector acceptance tests in `tests/suite.test.mjs` use the requirement IDs
in `behavior.md`; the integrated wiring source gates are in
`test/model-picker-override.test.mjs`. `tests/harness.mjs` is the
dsh-model-quick-selector fake DOM/React harness (adapted, see
`THIRD_PARTY_NOTICES.md`). Islands UI's original source gates live in `test/`.

## Identity

| Item | Value |
|---|---|
| npm package / module id | `dsh-island-codex` |
| Display name (locale meta title, settings section) | `DSH Island Codex` |
| Cordis row id / locale namespace | `dsh-island-codex` |
| Locale namespace | `dsh-island-codex` |
| Shortcut id | `dsh-island-codex.open` |
| Window event | `dsh-island-codex:open` |
| Selector CSS prefix | `isl-dim-` (skin classes use `isl-`) |
| Target runtime | DSH `0.3.0-rc.2` and `0.4.0-rc.1` (both lines); `engines.dsh: >=0.3.0-rc.2 <0.5.0-0` |

The display name is `DSH Island Codex` in both locale files and as the settings
section label/page title; descriptions state that the model selector is modelled
after Codex's. Do not rename the row id without updating `cordis.patch.yml`,
`skin.json` and the settings section routing. Do not rename the module id without updating
the `window.__ModuleLoader__.load({...})` id in `src/client.template.js` and the
host audit in `index.js`: the id must equal the package name. There is no
`Config` export and no `configForms` for this package's own settings (quick
models were removed in 0.2.1); `configForms` is only read best-effort to mirror
`agent-team.defaultEnabled` when that Host namespace is served (DSH 0.4).

## What this package is

One npm package. One `client.js`. One `window.__ModuleLoader__.load` factory.
The factory carries **both**:

1. the complete Islands UI v1.3.1 skin (`src/client.template.js`, `src/host/*`,
   all skin CSS except the replaced picker sheet, build/scripts/tests/assets);
2. the integrated model selector (`src/selector.js` + `src/46-model-selector.css`),
   which replaces Islands' old `ModelPicker` / `src/45-model-picker.css`.

There is exactly one `conversation.input.model` occupant registration, priority
`-1`, gated by the `modelOverride` setting (default on) and the skin attribute.
