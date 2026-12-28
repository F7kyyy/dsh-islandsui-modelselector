# Changelog

## 0.3.3 — 2026-12-28

### Changed

- Release-pipeline verification only: enables npm Trusted Publishing (OIDC)
  from GitHub Actions and publishes provenance attestations. Plugin code,
  styles, and the DSH compatibility range (`>=0.3.0-rc.2 <0.5.0-0`) are
  identical to `0.3.2`.

## 0.3.2 — 2026-12-28

### Changed — DeepSeek Harness `0.4.0-rc.1` compatibility

- Widen `engines.dsh`, `dsh.engines.dsh` and `dsh.compatibility.dsh` from
  `>=0.3.0-rc.2 <0.4.0-0` to `>=0.3.0-rc.2 <0.5.0-0`. DSH `0.4.0-rc.1` previously
  refused installation and activation (`incompatible-version`) because of the
  `<0.4.0-0` upper bound; both the `0.3.x` (`>=0.3.0-rc.2`) and `0.4.x` lines are
  now accepted, while `0.5.0` prereleases remain out of scope.
- Audited the skin and selector against `0.4.0-rc.1` host sources and upgrade
  guides (`v0.3.0-rc.2` → `v0.4.0-rc.1`): shell slot anchors (`[data-slot="root"]`,
  `[data-slot="sidebar"]`), composer/header/sidebar/settings `data-*` hooks,
  CSS-module local names mapped by `src/host/runtime.js`, theme `--dsw-alias-*`
  tokens, the 14 `ui-primitives` icons, `conversation.input.model` slot props,
  `modelDirectories` (`store`/`load`/`select`), `contextMenus`, `shortcuts` and
  `dshDesktop.updates` are unchanged. InputBar's new `div.model` wrapper uses
  `display: contents` and only feeds CSS variables native text compaction reads,
  so the override trigger renders as before.
- Kept `ctx.inject(['remote', 'remote.agentTeams'])` (dot key) intentionally:
  `0.3.x` Cordis registers the service under `.`, and `0.4.x` normalizes `.` to `:`
  via compatibility patch P19. A colon-only key would break `0.3.x`. Added a source
  gate so this is not "modernized" into a `0.4`-only key.
- Agent-team switch: after `remote.agentTeams.setEnabled(sessionId, enabled)`
  succeeds, also persist `agent-team.defaultEnabled` through `configForms` when the
  Host serves the `agent-team` namespace (DSH 0.4 behaviour: new root sessions
  inherit the toggle). On DSH 0.3 (or deployments without that namespace served)
  this is skipped. A failed default write logs a console warning and never fails
  or reverts the session switch.
- Tests: added coverage for `defaultEnabled` persistence, unserved/absent
  `configForms` fallback, and the cross-version service-key/manifest range gates.

## 0.3.1 — 2026-12-16

### Fixed

- The GitHub repository rename was skipped for now, so `repository`, `bugs` and `homepage`
  in `package.json` point back at the existing `F7kyyy/dsh-islandsui-modelselector` repository
  instead of the not-yet-created `dsh-island-codex` URL. Package name, display name and all
  runtime identifiers remain `dsh-island-codex` / `DSH Island Codex`.

## 0.3.0 — 2026-12-16

### Changed — the whole package renamed to DSH Island Codex

- New npm/GitHub name: **`dsh-island-codex`** (was `dsh-islandsui-modelselector`). The old package
  remains published at 0.2.4 but is superseded by this release.
- Display name (proper capitalization) is **`DSH Island Codex`** everywhere user-facing: plugin
  metadata title (zh/en), settings section label/page heading, settings jump targets, aria labels,
  workspace-icon dialog badge, README titles, skin metadata.
- Identifiers follow the new name: browser module id `dsh-island-codex`, Cordis row id
  `dsh-island-codex`, locale namespace `dsh-island-codex`, shortcut `dsh-island-codex.open`, window
  event `dsh-island-codex:open`, override storage key `dsh-island-codex:model-override`, skin id.
  Preferences still under the old `dsh-islands-ui:*` keys are intentionally kept (upstream Islands
  UI storage keys) for migration.
- Descriptions keep the note that the selector is modelled after Codex's; upstream attribution and
  the islands CSS/DOM prefix (`isl-*`, `islands-ui` attributes) remain unchanged for compatibility.
- Same features as 0.2.4: complete Islands UI skin, searchable model list with shaded selection,
  gradient effort bar with level dots and coloured glowing labels, single-level read-only bar.
- 101 tests pass; build and package checks updated for the new name.

## 0.2.4 — 2026-12-16

### Changed — own name: dsh-island-codex

- Plugin display title (zh & en locale metadata) is now **`dsh-island-codex`**.
  Descriptions state the model selector is modelled after Codex's.
- The settings page stopped using the upstream skin's name: the settings section
  label, page heading, open-settings aria labels, workspace-icon dialog badge and
  `openSettings({ section: ... })` targets now all read `dsh-island-codex`; user-facing
  skin copy no longer calls itself Islands UI (upstream attribution stays in the
  license/notices and repository docs).
- `skin.json` name, README titles/intro, `package.json` description and the marketplace
  draft description follow the new display name and Codex reference.
- The settings section slot id stays `islands-ui` for stability (not user-visible).
- Fixed the single-level reasoning case (e.g. a model offering only `High`): instead of
  an empty grey track with a knob parked on the left, the bar is now fully filled in
  that level's colour, read-only, with one centred grey dot and a coloured glowing
  `High` label. Multi-level models keep the normal slider, dots and moving stars.

## 0.2.3 — 2026-12-16

### Changed — accent ring and effort-label polish

- The Islands **accent swatch selection ring now uses the swatch's own accent
  colour** (`--isl-swatch-accent`, default swatch falls back to `DEFAULT_ACCENT`)
  instead of `--dsw-alias-label-primary`, which read as a grey/black ring.
- The tinted **effort level labels are brighter, bolder and glow**: the colour is
  `color-mix(fillColor(pct) 82%, white)`; the trigger effort name and the menu
  effort value get `.is-tinted` with `font-weight: 600` and a soft
  `text-shadow` glow (Off keeps the normal secondary tone and weight).
- Tests updated: tinted class/glow assertion and an accent-ring source test.

## 0.2.2 — 2026-12-16

### Changed — selector polish from user feedback

- **Model selection shading instead of a checkmark.** Removed the check glyph and its
  CSS from model rows. The current model is now marked by a soft brand-tinted gradient
  background, an inset 1 px ring, a small drop shadow and heavier text weight
  (keeps `aria-checked="true"/"false"` for accessibility). Unselected rows stay plain.
- **Level dots on the effort track.** One grey 4 px dot per reasoning level is laid out
  evenly across the 28 px track (14 px inset), so the number of levels is visible at a
  glance. Hidden when there is only one level.
- **Effort labels follow the level colour.** The effort name in the trigger and the
  value in the effort header are tinted blue → violet using the same `fillColorFor(pct)`
  ramp; `Off` (pct 0) keeps the normal secondary colour. `effortColorFor` is exported
  on `__internals` and tested.
- Updated README (zh/en), behaviour/architecture specs, and tests.

## 0.2.1 — 2026-12-16

### Removed — quick models, per user request

- Removed the sliders/settings icon from the model row. It opened the quick-model
  dialog; the row now shows only the model label, its value and the chevron that
  opens the searchable model list.
- Removed the entire quick-model feature: the "Quick models" section in the model
  list, the quick-model settings dialog (tick / remove / reorder), the
  vertical-drag quick list on the trigger, and all related locale strings and CSS.
- Removed the Host `Config.quickModels` field (and the `@deepseek-ai/schemastery`
  dependency); `index.js` now only audits the client bundle. `configForms` is no
  longer read or written.
- Removed the obsolete selector screenshots and their entries from
  `screenshots.json` / README until fresh screenshots of the simplified menu are
  available. The Islands UI screenshots remain.
- Updated README (zh/en), specs, THIRD_PARTY_NOTICES and tests for the simplified
  selector.

## 0.2.0 — 2026-12-16

### Changed — this is now the integrated package

- **Full Islands UI 1.3.1 skin bundled.** `src/`, `build.mjs`, `scripts/`, `test/`, `assets/` and the
  settings page from DawnCHL's MIT-licensed `dsh-islands-ui` are now part of this package and built into
  the same single `client.js` factory. There is one module registration (`dsh-islandsui-modelselector`)
  and one bundle patch row (`islandsui-modelselector`).
- **One plugin install gives both halves.** The separate `dsh-islands-ui` and `dsh-model-quick-selector`
  packages are no longer needed (and must not be installed alongside); the old 0.1.0 standalone selector is
  superseded by this release.
- **The enhanced model selector is on by default.** It still follows the Islands UI master switch and has
  its own **Enhanced model selector** setting (`dsh-islandsui-modelselector:model-override`, default on).
  It uses a new localStorage key so an old Islands "override off" value cannot silently disable it.
- Replaced Islands UI's model picker implementation: removed `src/45-model-picker.css` and the old
  `ModelPicker`; the fused picker lives in `src/selector.js` and `src/46-model-selector.css`, with
  `isl-dim-*` classes. `conversation.input.model` is still shadowed with priority `-1` (locale namespace
  `islandsui-modelselector`).
- Kept Islands' skin preferences under their existing localStorage keys so accent, rail order, workspace
  icons and the skin switch survive the migration.
- The selector shortcut is `islandsui-modelselector.open` and its window event is
  `islandsui-modelselector:open`, matching the picker's single registration.
- Host half now exports the volatile `quickModels` Config field together with the client bundle audit.
- Rewrote README (zh/en), architecture/behavior/upstream-sync specs and the third-party notices for the
  integrated package; the package now also carries `THIRD_PARTY_NOTICES.md`, `LICENSES/`, `src/` and
  the upstream test tree in the npm tarball.
- `check:package` now asserts there is exactly one `__ModuleLoader__.load()` call in `client.js`, that
  the bundle carries both the Islands settings/skin markers and the `conversation.input.model` occupant.

### Added — selector behaviour (carried from 0.1.0)

- Searchable provider-grouped model list, quick models before "All models", and a settings dialog that
  edits `Config.quickModels` (tick, remove, reorder, unavailable rows).
- Vertical drag on the model seat opens a pointer-centred quick list and selects on release.
- Blue → violet gradient reasoning slider with moving white stars; outer colour-changing frame; no
  trigger arrow; borderless effort row.
- Agent-team control with confirmation before disabling, `⌘⇧M` shortcut, Chinese/English dictionaries.

## 0.1.0 — 2026-12-15

First independent model-selector-only release (superseded by 0.2.0, which contains the full Islands UI
skin as well).

### Added

- New `conversation.input.model` slot override with a chip trigger and a portal-rendered menu.
- The trigger intentionally has no dropdown arrow; only the model and effort names are shown (ARIA state remains).
- Root menu with the current model, an unboxed gradient reasoning-effort slider, quick-model settings and the agent-team control.
- Searchable, provider-grouped model list; quick models appear in their own ordered section.
- Quick-model dialog backed by the Host `Config.quickModels` volatile field.
- Vertical drag on the trigger opens the saved quick-model list and selects on release; `⌘⇧M` / `Ctrl+Shift+M` opens the selector.
- Initial Chinese and English dictionaries, package metadata, icon, screenshots, third-party notices and tests.
- Behaviour, architecture and upstream-sync specs in `docs/specs/`.

### Changed from the referenced projects

- Removed the coloured outline around the reasoning-effort row; the row is now borderless and uses only the gradient track as its visual accent. The colour-shifting frame now wraps the outer edge of the whole selector popup.
- Restored the quick-selector moving starfield: each white dot travels across the gradient on its own duration/negative phase instead of sitting still.
- Replaced the DOM-bridge slider from dsh-model-quick-selector with a native React component in the overridden model slot.
- Kept the agent-team control available in the overridden menu.
