# Upstream sync spec

This plugin is a rewrite, not a merge branch. Use this file when either
referenced project (or DSH) changes.

## Baselines

| Project | Baseline | License | Used for |
|---|---|---|---|
| dsh-islands-ui | tag `v1.3.1`, commit `024758be8c117749ae92191965b737b2ed154b21`, https://github.com/DawnCHL/dsh-islands-ui | MIT | `conversation.input.model` priority `-1` override, `ModelPicker` data flow (model pane / effort pane), shortcut registration, picker layout reference |
| dsh-model-quick-selector | tag `v2.4.1`, commit `4e2cba27aac3ed7519da2f6ae37f0263260f183b`, https://github.com/Arrosam/dsh-model-quick-selector, plus the local 0.3.0-rc.2 compatibility fix in the parent workspace's copy | MIT | `Config.quickModels`, quick-list normalization/layout helpers, energy/gradient math, sliders glyph, fake test harness |
| DeepSeek Harness | `0.3.0-rc.2` | — | slot `conversation.input.model`, `modelDirectories.directoryFor`, `directory.select/load`, `configForms`, `useProjection`, `remote.agentTeams.setEnabled`, `ctx.shortcuts` |

Full license texts are in `LICENSES/`; attribution is in
`THIRD_PARTY_NOTICES.md`. If a sync adds new copied code, update both files and
the commit hash.

## What maps where

- **Islands** `src/client.template.js` `ModelPicker` → our `ModelPicker`
  (same directory/store/load/select calls, but rewritten with the new menu and
  quick-model features). Islands `src/45-model-picker.css` is a visual
  reference only; all classes are now `dim-`.
- **Islands** `src/client.template.js` slot registration around
  `conversation.input.model` priority `-1` → our `apply` slot block.
- **Islands** shortcut registration around `ctx.shortcuts.register(...)` →
  our optional `islandsui-modelselector.open` registration.
- **Quick Selector** `lib/index.js` Config → our `lib/index.js`.
- **Quick Selector** `lib/client.js` helpers around
  `normalizeQuickList`/`quickListLayout`/`energyFor`/`fillColorFor` → same
  named functions in our `lib/client.js` and `__internals`.
- **Quick Selector** `test/harness.mjs` → our `tests/harness.mjs` (unchanged).
- **Quick Selector** `lib/client.js` DOM bridge (`createMenuBridge`,
  `effortRowIn`, `modelRowIn`, seat-drag, settings modal) is **not** part of
  this plugin. Do not sync it back in: it was replaced by the real slot
  component.

## Non-negotiable divergences

1. **No trigger arrow.** The model-seat button must not render a chevron.
   Only `aria-haspopup`/`aria-expanded` stay.
2. **No coloured effort outline.** No `boxShadow`/border/outline around the
   effort block. The removed coloured frame lives on the outer `.dim-menu`
   edge and follows the same energy alpha.
3. **Only live theme tokens** (see architecture.md). Do not reintroduce
   `--dsw-alias-label-tertiary`, `--dsw-alias-interactive-bg-hover`,
   `--dsw-alias-state-business-primary`, or `--dsw-focus-ring-*`.
4. **Model rows are single-select**: unselected rows have no empty checkbox;
   only the current model shows a check.
5. **Agent-team control stays reachable** in the override.
6. **Identity is `dsh-islandsui-modelselector` / `islandsui-modelselector` / `dim-`** — no old
   `*-plus` names in manifests, ids, docs, or CSS.

## Checklist for a sync

1. Fetch both upstream repositories at the new tags and read their changelogs
   and diffs since the baselines above. Fetch DSH release notes for the target
   runtime version.
2. For Islands changes: check `ModelPicker` data flow, slot registration,
   shortcut API and picker layout; port only the pieces that still match this
   plugin's component model.
3. For Quick Selector changes: diff the pure helpers and the gradient math
   against `exports.__internals`; port them without importing the old DOM
   bridge. If `quickModels` shape changes, update `Config` in `lib/index.js`,
   the normalization helper, settings dialog, and docs/specs together.
4. Re-check `Theme.listTokens` on the running DSH and replace any token that
   left the live alias list. Re-run the token assertion in
   `tests/suite.test.mjs`.
5. Run `npm run check`, then install the linked bundle with `plugin_manager`,
   toggle the plugin row (`set_plugin` off/on) to force client recomposition,
   and verify in the real DSH UI: no arrow, no outline, model list, quick
   settings save, team switch, `⌘⇧M`. Refresh screenshots if the UI changed.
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
