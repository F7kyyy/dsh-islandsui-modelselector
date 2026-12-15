# Third-party notices

`dsh-islandsui-modelselector` is an MIT-licensed plugin. Since 0.2.0 it is an
**integrated distribution**: it includes the entire source tree of
`dsh-islands-ui` 1.3.1, and its model selector adapts code from
`dsh-model-quick-selector` 2.4.1. Both upstreams are MIT-licensed; their complete
license texts are kept verbatim in `LICENSES/` and are included in the published
npm package.

## dsh-islands-ui 1.3.1 — full source included

- Author: DawnCHL — https://github.com/DawnCHL
- Source: https://github.com/DawnCHL/dsh-islands-ui
- Reference revision: `024758be8c117749ae92191965b737b2ed154b21` (tag `v1.3.1`)
- License: MIT — `LICENSES/dsh-islands-ui.LICENSE`, Copyright (c) 2026 DawnCHL

**Included in this package (modified):** the complete Islands UI source tree —
`src/client.template.js`, `src/host/*.js`, `src/*.css`, `build.mjs`, `scripts/`,
`test/`, `assets/` (including its icon and screenshots), `skin.json`,
`docs/host-contracts.md`, and the upstream tests. `client.js` is the built output
of that tree plus the integrated selector. The complete license text and the
upstream copyright notice are retained.

Changes made while integrating (see `CHANGELOG.md` 0.2.0 for detail):

- the browser module id is now the package's own id `dsh-islandsui-modelselector`;
  the bundle patch row is `islandsui-modelselector` (package name
  `dsh-islandsui-modelselector`), and `skin.json` matches those ids;
- the upstream `ModelPicker` component and its `src/45-model-picker.css` were
  **replaced** by the fused selector in `src/selector.js` and
  `src/46-model-selector.css`; the old picker source is no longer included;
- the existing `conversation.input.model` priority-`-1` override controller now
  registers the fused picker (`createModelPickerSlot`), whose switch defaults to
  on and has its own `dsh-islandsui-modelselector:model-override` storage key;
- the selector shortcut/event ids became `islandsui-modelselector.open` and
  `islandsui-modelselector:open`; copy and the settings labels were updated;
- `build.mjs` gained one placeholder that inlines `src/selector.js`;
- the host half (`index.js`) gained the `Config.quickModels` volatile field and
  its bundle audit (from the old, separately-published selector).

The Islands UI skin itself — its tokens, layout styles, rail, pinned shelf,
workspace icons, caret, compatibility gate and settings page — is intentionally
carried over intact.

### Lucide icons (inside the included skin)

`src/host/lucide-icons.js` embeds a curated set of Lucide glyph paths (generated
from `lucide-react` 1.77.0) under the ISC License,
Copyright (c) Lucide Icons and Contributors — https://lucide.dev. Its full
license text is in the file header. Some glyphs derive from Feather (MIT,
Copyright (c) 2013-present Cole Bemis), also noted there.

## dsh-model-quick-selector 2.4.1

- Author: Arrosam — https://github.com/Arrosam
- Source: https://github.com/Arrosam/dsh-model-quick-selector
- Reference revision: `4e2cba27aac3ed7519da2f6ae37f0263260f183b` (tag `v2.4.1`)
- License: MIT — `LICENSES/dsh-model-quick-selector.LICENSE`
- Also referenced: the local, not-yet-upstreamed DSH `0.3.0-rc.2` compatibility
  fix recorded in the parent workspace's `dsh-model-quick-selector/CHANGELOG.md`
  (tolerates the extra `conversation.input.model.options` row in the root menu).

The selector in `src/selector.js` is a rewrite that uses the following from the
quick selector (no upstream source file is copied wholesale):

- the Host `Config.quickModels` volatile field pattern (`index.js`);
- quick-model storage helpers (`normalizeQuickList`, `quickIndexOf`,
  `toggleQuickModel`, `moveQuickModel`), the catalog helpers and the
  vertical-drag list layout math (`quickListLayout`, `quickRowAt`);
- the blue→violet energy gradient colour constants and `energyFor` /
  `fillColorFor` / `fillBackgroundFor` math, and the sliders settings glyph;
- the test harness (`tests/harness.mjs`) is adapted from the upstream test
  suite: the custom fake DOM/stateful React stub is kept, and the harness was
  extended for this bundle (locale snapshot, UI-primitives stub, `__internals`
  lookup);
- the `model-quick-selector` quick-list user flow (settings icon → pick models →
  vertical drag on the model seat).

The old DOM-bridge implementation is not bundled: `conversation.input.model` is
rendered by a real React slot component. The coloured outline that the original
plugin drew around the effort row was deliberately not carried over.

## DeepSeek Harness built-ins

The agent-team control is implemented against the public session projection
`agentTeam` and the `remote.agentTeams.setEnabled(sessionId, enabled)` remote
endpoint exposed by the running DSH `0.3.0-rc.2` client. Its behaviour (summary
row, explanatory pane, confirmation before disabling) was matched for parity.
No `@deepseek-ai/*` source file is bundled; the DSH packages are not
redistributed by this plugin.
