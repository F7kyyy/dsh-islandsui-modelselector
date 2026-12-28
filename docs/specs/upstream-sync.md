# Upstream sync spec

Since 0.2.0 this repository is **the same repo** as the integrated plugin: the
complete Islands UI source is vendored in-tree (not a rewrite branch), and the
selector is in `src/selector.js`. Use this file when syncing either upstream or
DSH.

## Baselines

| Project | Baseline | License | Role |
|---|---|---|---|
| dsh-islands-ui | tag `v1.3.1`, commit `024758be8c117749ae92191965b737b2ed154b21`, https://github.com/DawnCHL/dsh-islands-ui | MIT, full source included | The whole skin + the old picker shell that was replaced |
| dsh-model-quick-selector | tag `v2.4.1`, commit `4e2cba27aac3ed7519da2f6ae37f0263260f183b`, https://github.com/Arrosam/dsh-model-quick-selector, plus the local 0.3.0-rc.2 compatibility fix in the parent workspace | MIT | the blue→violet gradient / energy math, the moving starfield, and the fake test harness. The quick-model UI itself was removed in 0.2.1. |
| DeepSeek Harness | `0.3.0-rc.2` and `0.4.0-rc.1` (`engines.dsh: >=0.3.0-rc.2 <0.5.0-0`) | — | slot `conversation.input.model`, `modelDirectories`, `useProjection`, `remote.agentTeams.setEnabled`, `ctx.shortcuts`, `configForms` `agent-team.defaultEnabled` (0.4 only, best-effort). Keep `'remote.agentTeams'` with `.` so `0.3.x` `ctx.inject` still resolves it (`0.4.x` normalizes `.` → `:` via P19). |

Full license texts are in `LICENSES/`; attribution is in
`THIRD_PARTY_NOTICES.md`. If a sync adds new copied code, update both files and
the commit hash.

## What maps where

- **Islands** `src/client.template.js` is the skeleton: build placeholders,
  host bridge, skin, settings, compatibility gate. Sync skin bug fixes from
  upstream as normal.
- **Islands** `src/client.template.js` `ModelPicker` (and `src/45-model-picker.css`)
  were **removed**; the fused `ModelPicker` lives in `src/selector.js` and
  `src/46-model-selector.css`. Do not re-add the upstream picker.
- **Islands** `conversation.input.model` override block now calls
  `createModelPickerSlot(scope, () => selectorTeamApi)`; the switch default is on
  and uses `dsh-island-codex:model-override`; the shortcut id/event and
  dictionary registration are the selector's.
- **Islands** skin preference keys stay `dsh-islands-ui:*` (intentional, for
  migration). Do not "fix" those to the new package name.
- **Quick Selector** colour/energy constants (`COLOR_*`, `ENERGY_*`,
  `energyFor`, `fillColorFor`, `fillBackgroundFor`) and the moving-starfield
  math remain in `src/selector.js`; `test/harness.mjs` → our
  `tests/harness.mjs` (adapted; see notice).
- **Quick Selector**'s `Config.quickModels`, quick-list layout helpers, settings
  dialog, settings gear icon and vertical-drag gesture were **removed in
  0.2.1**. Do not sync them back; the DOM bridge is likewise not part of this
  plugin.

## Non-negotiable divergences

1. **No trigger arrow.** The model-seat button must not render a chevron; only
   `aria-haspopup`/`aria-expanded` stay.
2. **No coloured effort outline.** No `boxShadow`/border/outline around the
   effort block. The frame lives on the outer `.isl-dim-menu` edge and follows
   the same energy alpha.
3. **Only live selector theme tokens** (see architecture.md). Do not reintroduce
   `--dsw-alias-label-tertiary`, `--dsw-alias-interactive-bg-hover`,
   `--dsw-alias-state-business-primary`, or `--dsw-focus-ring-*`.
4. **Model rows are single-select**: unselected rows have no empty checkbox;
   only the current model shows a check.
5. **Agent-team control stays reachable** in the override.
6. **Identity** is `dsh-island-codex` (package/module id),
   `dsh-island-codex` (row/locale), `isl-dim-` (picker CSS).
   No old `*-plus` or two-plugin names in manifests, ids, or docs.
7. **One bundle**: `client.js` must contain exactly one `__ModuleLoader__.load`
   and exactly one `conversation.input.model` registration (through
   `createModelPickerSlot`). Do not add a second parallel bundle.
8. **No quick-model feature** (0.2.1, user request): no sliders icon on the
   model row, no `Config.quickModels`, no `configForms` usage, no quick-model
   section, no settings dialog, no vertical-drag quick list. The model row
   keeps its chevron (that is how the model list opens).

## Checklist for a sync

1. Fetch both upstream repositories at their new tags and read the changelogs
   and diffs since the baselines. Fetch DSH release notes for the target
   runtime.
2. Islands sync: rebase the upstream files over this tree, then re-apply the
   deliberate diffs listed in `THIRD_PARTY_NOTICES.md` (module id, picker
   replacement, placeholder in build.mjs, settings copy, shortcut ids,
   dictionary registration, team API injection, `__internals`).
3. Quick-selector sync: only the gradient/energy math and starfield helpers
   are still relevant; diff them against `__internals` and port them without
   the removed quick-model UI or the old DOM bridge.
4. Re-run `Theme.listTokens` for the running DSH and replace any token that
   left the live alias list. Re-run the token assertion in
   `tests/suite.test.mjs` (it slices `46-model-selector.css` only).
5. Run `npm run check`. Then install the built package through `plugin_manager`,
   force client recomposition and verify in the real UI: skin renders, no
   trigger arrow, no row outline, model list, team switch, `⌘⇧M`, and no
   sliders/quick-model controls. Refresh screenshots if the UI changed.
6. Update `THIRD_PARTY_NOTICES.md` (new version/commit/files), `CHANGELOG.md`,
   `package.json` version and `docs/specs/` baselines. If npm was already
   published, publish the next patch version; then update the marketplace
   entry PR.

## Upstream baseline check commands

```sh
git ls-remote --tags https://github.com/DawnCHL/dsh-islands-ui.git
git ls-remote --tags https://github.com/Arrosam/dsh-model-quick-selector.git
```

Use `git show <commit>:<path>` to inspect the pinned upstream files rather than
relying on the moving default branch.
