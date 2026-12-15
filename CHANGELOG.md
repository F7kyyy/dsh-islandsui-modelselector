# Changelog

## 0.1.0 — 2026-12-15

### Added

- New `conversation.input.model` slot override with a chip trigger and a
  portal-rendered menu.
- The trigger intentionally has no dropdown arrow; only the model and effort
  names are shown (ARIA state remains).
- Root menu with the current model, an unboxed gradient reasoning-effort
  slider, quick-model settings and the agent-team control.
- Searchable, provider-grouped model list; quick models appear in their own
  ordered section.
- Quick-model dialog backed by the Host `Config.quickModels` volatile field.
- Vertical drag on the trigger opens the saved quick-model list and selects
  on release; `⌘⇧M` / `Ctrl+Shift+M` opens the selector.
- Initial Chinese and English dictionaries, package metadata, icon, real
  screenshots, third-party notices and tests.
- Behaviour, architecture and upstream-sync specs in `docs/specs/`.

### Changed from the referenced projects

- Removed the coloured outline around the reasoning-effort row; the row is
  now borderless and uses only the gradient track as its visual accent. The
  colour-shifting frame now wraps the outer edge of the whole selector popup.
- Restored the quick-selector moving starfield: each white dot travels across
  the gradient on its own duration/negative phase instead of sitting still.
- Replaced the DOM-bridge slider from dsh-model-quick-selector with a native
  React component in the overridden model slot.
- Kept the agent-team control available in the overridden menu.
