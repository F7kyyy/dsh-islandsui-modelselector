# Behaviour spec

IDs are referenced by `tests/suite.test.mjs` and by review comments.

## TRG — trigger and slot ownership

- **TRG-1** The plugin registers one occupant for the single
  `conversation.input.model` slot with `priority: -1`, `locale: "dsh-island-codex"`.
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
- **TRG-3** A plain click toggles the menu. In 0.2.1 the vertical-drag
  quick-model gesture was removed together with quick models; pointer moves on
  the trigger do nothing and pointer release does not open the menu.
- **TRG-4** `⌘⇧M` (macOS) / `Ctrl+Shift+M` (Windows/Linux) opens the menu
  through the DSH shortcut service (`dsh-island-codex.open` →
  `window` event `dsh-island-codex:open`).

## ROOT — root pane

- **ROOT-1** The root pane contains: Model row, Effort block when the current
  model exposes efforts, Agent teamwork row when the `agentTeam` projection is
  present, then any error strip.
- **ROOT-2** The Model row shows the label, current model and a chevron;
  clicking it switches to the model pane. There is **no** settings/sliders
  icon next to it and no quick-model dialog (both removed in 0.2.1).
- **ROOT-3** The Effort block is **borderless**: no outline, no box-shadow, no
  coloured inset frame around the row. The coloured frame belongs to the
  outer `.isl-dim-menu` edge instead: when `energy > 0`, `borderColor` is
  `rgba(168,85,247, 0.16 + 0.34*energy)` with a soft matching outer glow;
  at energy 0 the default `border-l1` edge is used. The value text starts at
  the normal secondary tone at the lowest step and is tinted above it (SLIDER-6).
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
  The knob is 28 px and the track is 28 px high. **0.2.2:** one grey 4 px dot
  per level sits on the track (`.isl-dim-effort-dots`, inset 14 px on both
  sides, evenly spaced, `aria-hidden`); there is no dot when only one level
  exists. With exactly one level there is no draggable slider: the track is a
  full-width bar in that level's colour with one centred grey dot
  (`.isl-dim-effort-dots.is-single`), no knob, no starfield, `aria-disabled=true`;
  its label still gets the coloured/glowing treatment (0.2.4 fix).
- **SLIDER-6** The effort value text (`.isl-dim-effort-value`) and the
  trigger's effort name (`.isl-dim-trigger-effort`) are tinted along the same
  blue→violet ramp (`effortColorFor(pct)` = 82 % `fillColor(pct)` mixed with
  white, i.e. the brighter tint). Above the lowest step both also get
  `.is-tinted` → `font-weight: 600` and a soft `text-shadow` glow. The
  first/off step (`pct = 0`) keeps the normal secondary label colour and
  weight. The trigger colour follows the committed effort, the in-menu value
  follows the previewed slider value.
- **SLIDER-5** The slider's row has no `boxShadow`, no border and no outline
  at any effort level. `prefers-reduced-motion` hides the sheen; the star
  tracks keep moving like the upstream quick-selector. Focus uses a 2 px
  `--dsw-alias-brand-primary` outline on the track only.

## MODEL — model pane

- **MODEL-1** Back button returns to root; the pane title is localized.
- **MODEL-2** Search input filters by model display name, model id, provider
  id, and provider display name (case-insensitive substring). Escape clears a
  non-empty query first, then returns to root.
- **MODEL-3** Models are grouped by provider. There is **no checkmark glyph**.
  The current model is marked by `aria-checked="true"` and by the selected-row
  shading (soft brand-tinted gradient background, inset 1 px ring, small
  shadow, heavier weight); unselected rows have no checkbox affordance. Rows
  are `role="menuitemradio"` with `aria-checked` `"true"`/`"false"`. Selecting a
  model stays in the selector and returns to the root pane so effort can be
  adjusted.
- **MODEL-4** No quick-model section is rendered; the pane contains only the
  provider groups (filtered by the query when one is typed).
- **MODEL-5** Empty/loading/error states are shown in-pane; no network request
  is made by this plugin.

## TEAM — agent teamwork

- **TEAM-1** The built-in agent-team control remains reachable in the override:
  root row shows label + on/off state; its pane shows a `role="switch"` and the
  explanatory text.
- **TEAM-2** Toggling calls `remote.agentTeams.setEnabled(sessionId, enabled)`.
  Disabling while `useProjection("modelSelection").lastUsed !== null` first
  shows an inline confirmation; Cancel leaves the mode untouched, Confirm
  calls the API with `false`. Errors are shown in the pane. When `configForms`
  is available **and** its served namespaces include `agent-team` (DSH 0.4), a
  successful switch also writes `defaultEnabled` via
  `configForms.get("agent-team").set("defaultEnabled", enabled)` to match the
  native selector's new-session default; unserved/missing `configForms` is a
  no-op, and a failed default write only warns (never fails the session switch).
- **TEAM-3** If the projection is absent no row is rendered. If the remote API
  is absent the row explains it is unavailable and the switch is disabled.

## A11Y / I18N / THEME

- **A11Y-1** All interactive controls are real `<button>`s or inputs. Focus
  returns to the trigger after closing the menu. Menu ArrowUp/ArrowDown moves
  focus between enabled buttons; Escape backs out one pane at a time.
- **I18N-1** Visible strings come from the `dsh-island-codex` locale namespace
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
- **FAIL-1** No directory/projection/remote means a no-op, null state or
  inline error; never throw out of a slot render or block the composer.
