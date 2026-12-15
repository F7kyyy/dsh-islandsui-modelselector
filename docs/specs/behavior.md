# Behaviour spec

IDs are referenced by `tests/suite.test.mjs` and by review comments.

## TRG — trigger and slot ownership

- **TRG-1** The plugin registers one occupant for the single
  `conversation.input.model` slot with `priority: -1`, `locale: "islandsui-modelselector"`.
  The shipped selector (priority 0) stays registered as the fallback and is not
  rendered while this occupant is active. The occupant only exists while the
  `modelOverride` setting is on (default on) and the Islands UI skin attribute
  is present: turning the skin off restores the native selector too.
  The whole package ships one `client.js` / one module registration; do not
  register the picker from a second bundle.
- **TRG-2** The trigger replaces the composer's model seat in place. It shows
  the current model name, then the current effort name when the model has one.
  It must **not** draw a dropdown arrow/chevron. `aria-haspopup="menu"` and
  `aria-expanded` remain for assistive tech.
- **TRG-3** A plain click toggles the menu. A pointer drag of at least 6 px
  that is mostly vertical opens the saved quick-model list instead; releasing
  on a row selects that model and the following click is swallowed. Releasing
  outside the list cancels. If the quick list is empty the drag is ignored and
  click still works.
- **TRG-4** `⌘⇧M` (macOS) / `Ctrl+Shift+M` (Windows/Linux) opens the menu
  through the DSH shortcut service (`islandsui-modelselector.open` →
  `window` event `islandsui-modelselector:open`).

## ROOT — root pane

- **ROOT-1** The root pane contains: Model row, Effort block when the current
  model exposes efforts, Agent teamwork row when the `agentTeam` projection is
  present, then any error strip.
- **ROOT-2** The Model row shows the label and current model; clicking it
  switches to the model pane. The adjacent settings icon (sliders glyph) opens
  the quick-model dialog. It must be a sibling button, never nested in the
  Model button.
- **ROOT-3** The Effort block is **borderless**: no outline, no box-shadow, no
  coloured inset frame around the row. The coloured frame belongs to the
  outer `.isl-dim-menu` edge instead: when `energy > 0`, `borderColor` is
  `rgba(168,85,247, 0.16 + 0.34*energy)` with a soft matching outer glow;
  at energy 0 the default `border-l1` edge is used. The value text is
  `label-secondary`.
- **ROOT-4** Selecting another effort or model calls
  `directory.select(...)`; a failure stays visible in the menu and an
  optimistic effort is rolled back. Pending requests are guarded by a ref so
  rapid interactions cannot double-submit.

## SLIDER — reasoning effort

- **SLIDER-1** The track is a `role="slider"` with
  `aria-valuemin=0`, `aria-valuemax=levels.length-1`, `aria-valuenow`, and
  `aria-valuetext` equal to the level name. It is keyboard reachable unless
  locked.
- **SLIDER-2** Pointer mapping uses the knob-centre inset:
  `pct = clamp((x - left - 14) / (width - 28))`; index is the nearest of
  `levels.length - 1` steps. Pointerdown only previews; pointerup commits.
  Pointercancel restores the real value. Keyboard: Left/Down decrement,
  Right/Up increment, Home=first, End=last.
- **SLIDER-3** Slider key handling stops propagation so arrow keys do not also
  move focus through the menu buttons.
- **SLIDER-4** With N>1 levels, index `i` maps to `pct=i/(N-1)`. Fill width and
  knob centre are `calc(14px + (100% - 28px) * pct)`. The fill is
  `linear-gradient(90deg, rgb(77,147,248), fillColor(pct))`, with the
  blue→violet→deep-violet stops copied from dsh-model-quick-selector.
  `energy = clamp((pct - 1/3) / (2/3))`; energy above zero renders the
  animated sheen and `round(energy*22)` moving star tracks. Each star track
  translates from `translate3d(0,0,0)` to `translate3d(-100%,0,0)` with its
  own inline duration and negative phase (ported from quick-selector), so
  the white dots travel continuously even when the knob is stationary.
  The knob is 28 px and the track is 28 px high.
- **SLIDER-5** The slider's row has no `boxShadow`, no border and no outline
  at any effort level. `prefers-reduced-motion` hides the sheen; the star
  tracks keep moving like the upstream quick-selector. Focus uses a 2 px
  `--dsw-alias-brand-primary` outline on the track only.

## MODEL — model pane

- **MODEL-1** Back button returns to root; the pane title is localized.
- **MODEL-2** Search input filters by model display name, model id, provider
  id, and provider display name (case-insensitive substring). Escape clears a
  non-empty query first, then returns to root.
- **MODEL-3** Models are grouped by provider. Only the current model gets a
  check affordance; unselected rows have **no empty checkbox**. Rows are
  `role="menuitemradio"` with `aria-checked`. Selecting a model stays in the
  selector and returns to the root pane so effort can be adjusted.
- **MODEL-4** If quick models are configured and match the query they appear in
  a "Quick models" section before "All models", in user order.
- **MODEL-5** Empty/loading/error states are shown in-pane; no network request
  is made by this plugin.

## QUICK — quick models and settings

- **QUICK-1** `Config.quickModels` is an ordered array of
  `{provider, model}` strings. It is a volatile Host Config field on the
  `islandsui-modelselector` row, read/written via `configForms`.
  Stored malformed entries and duplicates are ignored; order is preserved.
- **QUICK-2** The settings dialog opens from the root settings icon, closes on
  X, Escape, or backdrop click, traps Tab, and returns focus to the trigger.
  It lists selected rows with up/down/remove controls and all catalog models
  as checkboxes. Changes save immediately; missing configForms shows an inline
  error rather than throwing.
- **QUICK-3** A saved model that is temporarily absent from the catalog stays
  in the stored list (and is marked unavailable in settings), but does not
  appear in the live quick list. Ordering uses the stored indexes.
- **QUICK-4** The vertical-drag list is centred on the pointer with the
  current model row under the pointer, clamped to the viewport. It contains
  only available quick models, shows no effort controls, and is pointer-events
  transparent (the trigger holds pointer capture).

## TEAM — agent teamwork

- **TEAM-1** The built-in agent-team control remains reachable in the override:
  root row shows label + on/off state; its pane shows a `role="switch"` and the
  explanatory text.
- **TEAM-2** Toggling calls `remote.agentTeams.setEnabled(sessionId, enabled)`.
  Disabling while `useProjection("modelSelection").lastUsed !== null` first
  shows an inline confirmation; Cancel leaves the mode untouched, Confirm
  calls the API with `false`. Errors are shown in the pane.
- **TEAM-3** If the projection is absent no row is rendered. If the remote API
  is absent the row explains it is unavailable and the switch is disabled.

## A11Y / I18N / THEME

- **A11Y-1** All interactive controls are real `<button>`s or inputs. Focus
  returns to the trigger after closing the menu/settings dialog. Menu
  ArrowUp/ArrowDown moves focus between enabled buttons; Escape backs out one
  pane at a time.
- **I18N-1** Visible strings come from the `islandsui-modelselector` locale namespace
  (`zh` and `en` dictionaries in `src/selector.js`, registered through
  `ctx.locale.register`; package metadata in `locale/*.json`). No visible Chinese
  is hard-coded outside dictionaries. `useLocale()` drives live language switches.
- **THEME-1** The selector stylesheet (`src/46-model-selector.css`) reads only
  the live DSH alias tokens listed by the
  `Theme.listTokens` client inspect for 0.3.0-rc.2:
  `bg-base`, `bg-layer-2`, `bg-overlay`, `border-l1`, `border-l2`,
  `brand-primary`, `label-primary`, `label-secondary`,
  `state-error-primary`. Do not reintroduce removed token names. (Islands skin
  styles additionally use their own `--isl-*` tokens derived from `--dsw-*`.)
- **FAIL-1** No directory/config/projection/remote means a no-op, null state or
  inline error; never throw out of a slot render or block the composer.
