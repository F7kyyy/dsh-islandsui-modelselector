# IslandsUI Model Selector specs

These are the contracts to read before changing the plugin or syncing from an
upstream project. They describe the shipped behaviour, not aspirations.

- [behavior.md](behavior.md) — user-visible requirements and edge cases.
- [architecture.md](architecture.md) — slots, data flow, state, styling and
  lifecycle.
- [upstream-sync.md](upstream-sync.md) — exact upstream baselines, what was
  borrowed, what must not be copied back, and the update checklist.

The acceptance tests in `tests/suite.test.mjs` are named to match the
requirement IDs used in `behavior.md`. `tests/harness.mjs` is the upstream
fake DOM/React test harness (see `THIRD_PARTY_NOTICES.md`).

## Identity

| Item | Value |
|---|---|
| npm package / module id | `dsh-islandsui-modelselector` |
| Cordis row / Config form id | `islandsui-modelselector` |
| Locale namespace | `islandsui-modelselector` |
| Shortcut id | `islandsui-modelselector.open` |
| Window event | `islandsui-modelselector:open` |
| CSS prefix | `dim-` |
| Target runtime | DSH `0.3.0-rc.2`; `engines.dsh: ^0.3.0-rc.2` |

Do not rename the row id without changing `CONFIG_ENTRY` in `lib/client.js`:
`configForms.get("islandsui-modelselector")` is how the browser reads/writes
`quickModels`.
