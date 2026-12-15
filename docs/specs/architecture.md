# Architecture spec

## Modules

| File | Responsibility |
|---|---|
| `lib/index.js` | Host entry: exports `Config` with volatile `quickModels`, audits that `lib/client.js` exists, never blocks startup. |
| `lib/client.js` | The whole browser half in one `window.__ModuleLoader__.load` factory (no build step): locale dictionaries, pure helpers, CSS, `ModelPicker`, `apply`. |
| `cordis.patch.yml` | Inserts row id `islandsui-modelselector`, module name `dsh-islandsui-modelselector`. |
| `locale/{zh,en}.json` | Plugin Manager `meta.title` / `meta.description`. |
| `tests/harness.mjs` | MIT test harness adapted from dsh-model-quick-selector (fake DOM + stateful React stub + fake host). |
| `tests/suite.test.mjs` | Acceptance tests for the behaviours in `behavior.md`. |

## Browser wiring (`apply`)

`exports.inject = ["slots","sessions","modelDirectories","remote","remote.session","locale"]`.
`apply(ctx)`:

1. `installStyles()` inserts/updates one
   `style[data-plugin-css="dsh-islandsui-modelselector"]`; updating an existing style is
   required because a recomposition can leave the old style element.
2. Registers `{zh,en}` dictionaries in the `islandsui-modelselector` locale namespace.
3. `ctx.inject(["remote","remote.agentTeams"])` stores the agent-team API in a
   closure getter (optional; the selector works without it).
4. `ctx.slots.inject("conversation.input.model", () => ctx.slots.register({...priority:-1, locale:"islandsui-modelselector"}, Slot))`.
   The Slot wrapper passes `__ctx`, `__modelDirectories` and `__getTeamApi` into
   `ModelPicker`.
5. `ctx.inject(["shortcuts"])` registers `islandsui-modelselector.open` with default
   `KeyM` + `primary` + `shift` and dispatches the `islandsui-modelselector:open` window
   event. Optional; absence must not disable the slot.

The official selector's `conversation.input.model.options` and `.pane`
children are **not rendered** by an occupant that does not declare them.
Only the built-in agent-team control was reimplemented (public projection +
remote). This is the intentional tradeoff of overriding the single slot; the
official selector remains the fallback when the plugin is disabled.

## Component state

`ModelPicker` is a function component using only the host module table's
React/ReactDOM (no imports from `@deepseek-ai/*`). State groups:

- directory snapshot via `React.useSyncExternalStore(directory.store)`;
- quick-model snapshot via `configForms.get("islandsui-modelselector")` and a local
  optimistic draft;
- menu: `menuOpen`, `pane` (`root`|`model`|`team`), `menuPos`, `query`, `error`,
  `busy` (+ `busyRef` for synchronous re-entrancy), `effortOpt` (optimistic id),
  `dragEffort` (draft index), `dragQuick` (layout/entries/index);
- settings: `settingsOpen`, `quickDraft`, team pending/confirm.

Portal nodes go to `document.body`: `.dim-menu`, `.dim-quicklist`,
`.dim-modal`. Click-outside checks the root trigger, menu panel, and settings
overlay; Escape is a document capture listener scoped by an effect while open.
Position is fixed, computed from the trigger rect, and updated on resize and
capture-phase scroll. Every listener/effect returns a cleanup.

## Data path

```
modelDirectories.directoryFor(sessionId)
  .store.getSnapshot()  -> { current:{provider,model,reasoningEffort?}, groups:[{id,name,models:[...]}], ...}
  .load()
  .select({provider,model,reasoningEffort?}) -> Promise<{ok:boolean,error?}>

configForms.get("islandsui-modelselector")
  .getSnapshot() -> { value:{ quickModels:[{provider,model}] } }
  .subscribe(fn)
  .set("quickModels", next) -> Promise<boolean>

props.useProjection("agentTeam") -> { enabled:boolean } | undefined
props.useProjection("modelSelection") -> { lastUsed: ... | null } | undefined
remote.agentTeams.setEnabled(sessionId, enabled) -> Promise<{ok:boolean,error?}>
```

No session events are appended and no network call is made.

## Pure helpers (also exported on `exports.__internals` for tests)

`normalizeQuickList`, `quickIndexOf`, `toggleQuickModel`, `moveQuickModel`,
`catalogModels`, `quickEntries`, `quickListLayout`, `quickRowAt`,
`levelsOf`, `modelOf`, `effectiveEffortId`, `indexOfLevel`, `pctFromIndex`,
`indexFromPct`, `energyFor`, `fillColorFor`, `fillBackgroundFor`,
`makeTranslator`.

These are the shared/syncable seams: keep their names and input/output shapes
stable when updating from dsh-model-quick-selector.

## CSS / theme

All classes use the `dim-` prefix and a single injected `<style>`. Only live
`--dsw-alias-*` tokens from the 0.3.0-rc.2 Theme inspect are referenced:
`--dsw-alias-bg-base`, `--dsw-alias-bg-layer-2`, `--dsw-alias-bg-overlay`,
`--dsw-alias-border-l1`, `--dsw-alias-border-l2`,
`--dsw-alias-brand-primary`, `--dsw-alias-label-primary`,
`--dsw-alias-label-secondary`, `--dsw-alias-state-error-primary`.
The literal blue→violet gradient is artwork, not UI chrome.

The removed `boxShadow` on the effort row (its coloured frame now lives on
`.dim-menu` via the inline `borderColor`/`boxShadow` driven by `energy`) and the old
`--dsw-alias-{label-tertiary,interactive-bg-hover,state-business-primary}`
token names must not come back (see `tests/suite.test.mjs` last test).

## Upstream mapping (short form; full detail in `upstream-sync.md`)

- Islands UI: slot override, picker data flow, model/effort pane shape,
  shortcut registration, settings/sliders icon concept.
- Quick Selector: Config quickModels, normalization/layout math, gradient
  constants/energy helpers, test harness.
- DeepSeek Harness 0.3.0-rc.2: slot contract, `modelDirectories`, projection
  and agent-team remote (public runtime APIs only).
