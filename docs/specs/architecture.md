# Architecture spec

## Modules after the merge

| File | Responsibility |
|---|---|
| `index.js` | Host half: audits `client.js`, never blocks startup (no Config since 0.2.1). |
| `src/client.template.js` | Islands UI browser half + plugin assembly (one `__ModuleLoader__.load` factory for `dsh-islandsui-modelselector`). Inlines every in-tree module through build placeholders. |
| `src/selector.js` | The fused model selector: constants, locale TEXT, pure helpers, starfield math, `ModelPicker`, `createModelPickerSlot`, `selectorInternals` (test-only `__internals`). |
| `src/*.css` | Islands skin styles. `46-model-selector.css` is the selector (`isl-dim-*` classes); `45-model-picker.css` was removed with the old picker. |
| `src/host/*.js` | Islands host bridge/controllers (compat gate, caret, footer, icons, collapse/yield state machines). Inlined by build. |
| `build.mjs` | Concatenates CSS (filename order), strips `export`/`import` from host modules, inlines `src/selector.js` at the template placeholder, writes `client.js`; `--check` detects staleness. |
| `cordis.patch.yml` | Inserts row id `islandsui-modelselector`, name `dsh-islandsui-modelselector`. |
| `locale/{zh,en}.json` | Plugin Manager `meta.title` / `meta.description`. |
| `skin.json` | Skin metadata (`id`/`package`/`wiring.id` all match the new identity). |
| `tests/harness.mjs` | Fake DOM + stateful React stub + fake host (dsh-model-quick-selector, MIT), extended for this bundle (locale snapshot, primitives stub). |
| `tests/suite.test.mjs` | Selector acceptance tests; mounts `createModelPickerSlot`'s component directly through the harness. |
| `test/*.test.mjs` | Islands UI source gates and host runtime unit tests. |

## Bundle identity and assembly

- The loader id is the package name: `id: 'dsh-islandsui-modelselector'`.
- There is exactly one `__ModuleLoader__.load(...)` call in `client.js` (asserted by
  `scripts/check-package.mjs` and `tests/suite.test.mjs`). `src/selector.js` is
  textually inlined inside the same factory by `build.mjs`.
- The factory returns `{ inject: ['slots', 'locale', 'layout'], __internals, apply(ctx) }`.
  `__internals` exposes picker helpers/components for tests only.
- `__internals.CSS` is the complete inlined stylesheet; picker-specific token
  assertions slice the `46-model-selector.css` part (the Islands CSS uses its own
  skin tokens).

## Settings and state ownership

- `modelOverride` (localStorage `dsh-islandsui-modelselector:model-override`):
  default true. A `'0'` is an explicit opt-out. It has its own key and
  namespace (the previous `dsh-islands-ui:model-override` was often set to 0
  only to avoid colliding with the standalone 0.1.0 selector).
- `enabled` (localStorage `dsh-islands-ui:enabled`): Islands hero switch, default on.
  Kept with the old key so skin preferences survive the migration.
- The old Islands storage keys (accent, rail order/pins, workspace icons,
  pinned-collapsed, enabled, ...) are intentionally unchanged.
- **Quick models were removed in 0.2.1** at the user's request: no
  `Config.quickModels`, no `configForms` read/write, no settings dialog, no
  vertical-drag quick list. `index.js` no longer exports a `Config` schema and
  the package has no runtime dependency besides the host.

## Browser wiring (`apply`)

`apply(ctx)`:

1. Sets module-level services (`localeService`, `layoutService`, `slotsService`,
   `pluginCtx`) and applies the stored accent.
2. Registers the selector dictionaries under locale namespace `NS`:
   `ctx.effect(() => ctx.locale.register(NS, { zh: TEXT.zh, en: TEXT.en }))`.
3. Captures the agent-team API: `ctx.inject(['remote', 'remote.agentTeams'], ...)`
   → module-level `selectorTeamApi` (optional; selector still works without it).
4. Injects the Islands stylesheet (single `<style>` tag, data-plugin
   `dsh-islandsui-modelselector`), marks host parts and runs the compatibility
   gate. `activate()` sets `body[data-islands-ui]` and calls `registerSkinChrome`.
5. Inside `registerSkinChrome`, `ctx.inject(['slots', 'modelDirectories',
   'shortcuts'], scope => ...)` owns the selector registration:
   - `createModelPickerSlot(scope, () => selectorTeamApi)` returns the slot
     component that adds `__modelDirectories` and `__getTeamApi`;
   - `sync()` computes `active = modelOverride && document.body.hasAttribute(ATTRIBUTE)`;
     when active it calls `scope.slots.inject('conversation.input.model', () =>
     scope.slots.register({ name: 'conversation.input.model', priority: -1,
     locale: NS }, ModelPickerSlot))` and registers the shortcut
     `islandsui-modelselector.open` (default `KeyM` + primary + shift), which
     dispatches the `window` event `islandsui-modelselector:open`;
   - it re-runs on the model-override store and on the skin `enabled` store and
     unregisters the slot/shortcut when turned off;
   - the shortcut label is read through `pickerTranslator(locale active)`.
6. The settings page (`settings.section`, id `islands-ui`, visible label and page
   title `dsh-island-codex`) keeps the master switch, the "Enhanced model selector"
   switch, accent, smooth caret and workspace icon controls. `openSettings({
   section: 'dsh-island-codex' })` navigates to it; the workspace-icon dialog badge
   also reads `dsh-island-codex`.

## Component state (ModelPicker)

`ModelPicker` is a function component using only the host module table's
React/ReactDOM (`react`, `react-dom`; no `@deepseek-ai/*` module imports inside
the component). State groups:

- directory snapshot via `React.useSyncExternalStore(directory.store)`;
- active language via `useLocale()`; `tt = props.t ? makeTranslator(props.t) :
  pickerTranslator(lang)` (the local dictionary keeps the picker independent
  from the locale service in tests / missing hosts);
- menu: `menuOpen`, `pane` (`root`|`model`|`team`), `menuPos`, `query`,
  `error`, `busy` (+`busyRef`), `effortOpt` (optimistic id), `dragEffort`
  (draft index);
- team: pending / confirm.

The only portal node is `.isl-dim-menu` on `document.body`. Click-outside checks
the trigger and the menu; Escape is a document capture listener scoped by an
effect while open. Position is fixed, computed from the trigger rect, and
updated on resize and capture-phase scroll. Every listener/effect returns a
cleanup. The root pane has three parts: the Model row (label, name, chevron) —
**no settings/sliders icon** — the borderless effort block, and the agent-team
row.

## Data path

```
modelDirectories.directoryFor(sessionId)
  .store.getSnapshot()  -> { current:{provider,model,reasoningEffort?}, groups:[{id,name,models:[...]}], ...}
  .load()
  .select({provider,model,reasoningEffort?}) -> Promise<{ok:boolean,error?}>

props.useProjection('agentTeam') -> { enabled:boolean } | undefined
props.useProjection('modelSelection') -> { lastUsed: ... | null } | undefined
remote.agentTeams.setEnabled(sessionId, enabled) -> Promise<{ok:boolean,error?}>
```

No session events are appended and no network call is made.

## Pure helpers (exported on `__internals` for tests)

`catalogModels`, `levelsOf`, `modelOf`, `effectiveEffortId`, `indexOfLevel`,
`pctFromIndex`, `indexFromPct`, `energyFor`, `fillColorFor`,
`fillBackgroundFor`, `makeTranslator`, `pickerTranslator`,
`createModelPickerSlot`, `findCatalogEntry`, `setLocaleService`.

The quick-model helpers (`normalizeQuickList`, `quickIndexOf`,
`toggleQuickModel`, `moveQuickModel`, `quickListLayout`, `quickRowAt`,
`quickEntries`) were intentionally deleted in 0.2.1 and must not reappear.

## CSS / theme

The selector uses one `isl-dim-*` namespace inside the single Islands
stylesheet. Only live `--dsw-alias-*` tokens from the 0.3.0-rc.2 Theme inspect
are referenced: `bg-base`, `bg-layer-2`, `bg-overlay`, `border-l1`, `border-l2`,
`brand-primary`, `label-primary`, `label-secondary`,
`state-error-primary`. The literal blue→violet gradient is artwork, not UI
chrome. The skin has its own tokens (`--isl-*` derived from `--dsw-*`).

Kept selector invariants:

- the effort row has **no** border, box-shadow or outline;
- the energy frame lives on the outer `.isl-dim-menu` edge
  (`borderColor = rgba(168,85,247, 0.16+0.34*energy)` plus glow);
- the white starfield animates horizontally via `translate3d(-100%,0,0)` tracks
  with per-star duration and negative delay;
- the trigger has no chevron — only the label, effort and ARIA state;
- 0.2.2 polish: model rows are selected with shading (brand-tinted gradient +
  inset ring + shadow, no check glyph); the track carries one grey level dot
  per step (`.isl-dim-effort-dots`); the effort label and trigger effort text
  use `effortColorFor(pct)` (blue→violet ramp above the lowest step, mixed with
  white, plus `.is-tinted` bold text and a `text-shadow` glow). The
  single-level case uses `visualPct = 1` for fill/colour, hides the knob and
  starfield and marks the track `data-single="true"`.
- 0.2.3: the selected accent swatch ring reads its own `--isl-swatch-accent`
  colour (set inline by the swatch) instead of the old grey label tone.

`scripts/check-css.mjs` allows the selector's own data attributes
(`data-active`, `data-current`, `data-primary`) alongside the skin's list, and
its class gate accepts `isl-`, `is-`, `dsh-` names (the `isl-dim-*` namespace
falls under `isl-`).
