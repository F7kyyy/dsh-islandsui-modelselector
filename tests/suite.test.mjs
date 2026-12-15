/**
 * Behaviour checks for dsh-islandsui-modelselector.
 *
 * The fake DOM / React harness in harness.mjs is adapted from the MIT-licensed
 * dsh-model-quick-selector test suite (see THIRD_PARTY_NOTICES.md). The
 * tests below exercise the new component through that harness, not a mock UI.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_MODEL, createDocument, createFakeHost, createFakeLocale, loadBundle, settle,
} from "./harness.mjs";

const BUNDLE = fileURLToPath(new URL("../client.js", import.meta.url));
const CODE = readFileSync(BUNDLE, "utf8");
// The build concatenates every stylesheet behind `/* ---- <file> ---- */`
// markers; the selector-specific token checks read just its own sheet.
const PICKER_CSS_START = CODE.indexOf("/* ---- 46-model-selector.css ---- */");
const PICKER_CSS_END = CODE.indexOf("/* ---- ", PICKER_CSS_START + 40);
const PICKER_CSS = CODE.slice(PICKER_CSS_START, PICKER_CSS_END > 0 ? PICKER_CSS_END : undefined);
const NS = "islandsui-modelselector";
const ENTRY = "islandsui-modelselector";

function allNodes(root, out = []) {
  if (!root) return out;
  out.push(root);
  for (const child of root.children ?? []) allNodes(child, out);
  return out;
}

function byClass(root, className) {
  return allNodes(root).filter((node) => String(node.className ?? "").split(/\s+/).includes(className));
}

function one(root, className) {
  const found = byClass(root, className);
  assert.equal(found.length, 1, `expected exactly one .${className}, got ${found.length}`);
  return found[0];
}

function createQuickForm(list = []) {
  let snapshot = { status: "ready", value: { quickModels: list }, revision: 1, writable: true };
  const sets = [];
  const listeners = new Set();
  return {
    sets,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async set(field, value) {
      sets.push([field, value]);
      snapshot = { ...snapshot, value: { ...snapshot.value, [field]: value }, revision: snapshot.revision + 1 };
      for (const listener of [...listeners]) listener();
      return true;
    },
  };
}

async function setup(options = {}) {
  const document = createDocument();
  const bundle = loadBundle(BUNDLE, document);
  const host = createFakeHost(options.host ?? {});
  let locale = null;
  if (options.locale !== false) {
    locale = createFakeLocale("zh");
    bundle.plugin.__internals.setLocaleService(locale);
  }
  let form = options.form ?? null;
  if (form !== null || options.withForm === true) {
    if (form === null) form = createQuickForm();
    host.ctx.configForms = { get: (id) => (id === ENTRY ? form : null) };
  }
  const teamApi = options.teamApi !== undefined ? options.teamApi : null;
  const internals = bundle.plugin.__internals;
  const Component = internals.createModelPickerSlot(host.ctx, () => teamApi);
  const props = { sessionId: "session-abcdef" };
  if (options.teamMode !== undefined || options.modelSelection !== undefined) {
    const team = options.teamMode;
    const selection = options.modelSelection;
    props.useProjection = (key) => (key === "agentTeam" ? team : key === "modelSelection" ? selection : undefined);
  }
  bundle.react.mount(Component, props, document.body);
  await settle();
  return { document, bundle, host, form, locale, props, internals, Component };
}

function triggerOf(ctx) {
  const trigger = one(ctx.document.body, "isl-dim-trigger");
  trigger.rect = { left: 700, top: 660, right: 1000, bottom: 688, width: 300, height: 28 };
  return trigger;
}

async function openMenu(ctx) {
  const trigger = triggerOf(ctx);
  trigger.fire("onClick", {});
  await settle();
  const menu = one(ctx.document.body, "isl-dim-menu");
  return { trigger, menu };
}

function buttonWithText(root, text) {
  const button = allNodes(root).find((node) => node.tagName === "BUTTON" && String(node.textContent).includes(text));
  assert.ok(button, `expected a button containing ${JSON.stringify(text)}`);
  return button;
}

test("bundle manifest surface: one integrated module, locale and slot wiring", async () => {
  const document = createDocument();
  const bundle = loadBundle(BUNDLE, document);
  assert.equal(bundle.registration.id, "dsh-islandsui-modelselector");
  const plugin = bundle.plugin;
  for (const name of ["slots", "locale", "layout"]) {
    assert.ok(plugin.inject.includes(name), `inject includes ${name}`);
  }
  assert.equal(typeof plugin.apply, "function");
  const I = plugin.__internals;
  assert.equal(typeof I.createModelPickerSlot, "function");
  assert.equal(typeof I.pickerTranslator, "function");
  // One module registration only: the picker and the Islands skin ship in the
  // same factory, never as two parallel ModuleLoader.load calls.
  assert.equal(CODE.match(/__ModuleLoader__\.load\(/g)?.length ?? 0, 1);
  // The override controller registers ONE occupant, on the same slot the
  // standalone picker used, priority -1, localized.
  assert.match(CODE, /scope\.slots\.register\(\s*\{ name: 'conversation\.input\.model', priority: -1, locale: NS \},\s*ModelPickerSlot,\s*\)/);
  assert.match(CODE, /createModelPickerSlot\(scope,/);
  // The Islands UI skin is the same bundle: its stylesheet, settings section
  // and token table are present alongside the picker CSS.
  for (const marker of ["isl-settingsPage", "isl-rail", "isl-dim-menu", "isl-dim-trigger"]) {
    assert.ok(I.CSS.includes(marker), `stylesheet carries ${marker}`);
  }
  // Both switchers default to on for a fresh profile.
  assert.match(CODE, /return stored === null \? true : stored === '1';/);
  // The picker no longer uses its own <style> injection path.
  assert.equal(typeof I.installStyles, "undefined");
});

test("the root menu is the fused picker: model row, gradient slider, moving stars, outer frame, no row outline", async () => {
  const ctx = await setup();
  const { menu, trigger } = await openMenu(ctx);
  assert.equal(byClass(trigger, "isl-dim-trigger-chevron").length, 0, "the trigger has no dropdown arrow");
  assert.ok(!CODE.includes("isl-dim-trigger-chevron"), "the removed arrow leaves no CSS/markup behind");
  assert.match(String(menu.textContent), /模型/);
  assert.match(String(menu.textContent), /DeepSeek-V41-Flash/);
  assert.match(String(menu.textContent), /推理等级/);
  assert.match(String(menu.textContent), /High/);

  const effort = one(menu, "isl-dim-effort");
  const ownStyle = JSON.stringify(effort.style ?? {});
  assert.ok(!/boxShadow|box-shadow|rgb\(168,85,247\)/i.test(ownStyle), "effort row has no coloured outline");
  assert.ok(!/inset 0 0 0 1px/.test(PICKER_CSS), "the old coloured-outline code is gone");
  const effortRule = (CODE.match(/\.isl-dim-effort\{[^}]*\}/) ?? [""])[0];
  assert.match(effortRule, /box-shadow:none/);
  assert.doesNotMatch(effortRule, /border:[^0;][^;]*;/);

  const track = one(menu, "isl-dim-track");
  assert.equal(track.getAttribute("role"), "slider");
  assert.equal(track.getAttribute("aria-valuemin"), "0");
  assert.equal(track.getAttribute("aria-valuemax"), "3");
  assert.equal(track.getAttribute("aria-valuenow"), "2");
  assert.equal(track.getAttribute("aria-valuetext"), "High");
  assert.ok(track.querySelectorAll("div").some((node) => node.className === "isl-dim-fill"));
  assert.ok(track.querySelectorAll("div").some((node) => node.className === "isl-dim-knob"));
  assert.ok(byClass(menu, "isl-dim-energy").length >= 1, "gradient energy layer present at high");
  const stars = byClass(menu, "isl-dim-star-track");
  assert.equal(stars.length, 11, "high (energy 0.5) shows 11 moving star tracks");
  assert.match(CODE, /animation-name:isl-dim-star-sweep/);
  assert.match(CODE, /@keyframes isl-dim-star-sweep\{0%\{transform:translate3d\(0,0,0\)/);
  assert.ok(stars.every((star) => /^\d+\.\d+s$/.test(String(star.style.animationDuration))), "each star has its own duration");
  assert.ok(stars.every((star) => parseFloat(String(star.style.animationDelay)) < 0), "stars are phase-spread with negative delays");
  assert.equal(byClass(menu, "isl-dim-star-dot").length, 11);

  assert.match(String(menu.style.borderColor), /^rgba\(168,85,247,/, "the coloured frame sits on the outer menu edge");
  assert.match(String(menu.style.boxShadow), /168,85,247/, "the outer menu frame gets the purple glow");
  assert.equal(effort.style.borderColor, undefined, "the effort row itself still has no border");

  const buttons = menu.querySelectorAll("button");
  assert.ok(buttons.length >= 2);
  assert.ok(buttons.some((button) => button.getAttribute("aria-label") === "选择快速模型"));

  // A second click on the trigger must close the menu (pointerdown on the
  // trigger must not be mistaken for an outside click).
  const triggerAgain = byClass(ctx.document.body, "isl-dim-trigger")[0];
  ctx.document.dispatch("pointerdown", { target: triggerAgain });
  triggerAgain.fire("onClick", {});
  await settle();
  assert.equal(byClass(ctx.document.body, "isl-dim-menu").length, 0, "clicking the trigger again closes the menu");
});

test("the settings gear opens the quick-model dialog and configForms persists the list", async () => {
  const form = createQuickForm([]);
  const ctx = await setup({ form });
  const { menu } = await openMenu(ctx);
  const gear = menu.querySelectorAll("button").find((button) => button.getAttribute("aria-label") === "选择快速模型");
  assert.ok(gear);
  gear.fire("onClick", {});
  await settle();
  assert.equal(byClass(ctx.document.body, "isl-dim-menu").length, 0);
  const modal = one(ctx.document.body, "isl-dim-modal");
  const card = one(modal, "isl-dim-card");
  assert.equal(card.getAttribute("role"), "dialog");
  assert.equal(card.getAttribute("aria-modal"), "true");
  assert.match(String(modal.textContent), /快速模型/);
  const choices = allNodes(modal).filter((node) => node.getAttribute("role") === "checkbox");
  assert.equal(choices.length, 1);
  assert.notEqual(choices[0].getAttribute("aria-checked"), "true");
  choices[0].fire("onClick", {});
  await settle();
  assert.deepEqual(form.sets.at(-1), ["quickModels", [{ provider: "deepseek", model: "deepseek-v41-flash" }]]);
  const updated = one(ctx.document.body, "isl-dim-modal");
  const chosen = byClass(updated, "isl-dim-chosen");
  assert.equal(chosen.length, 1);
  assert.match(String(chosen[0].textContent), /DeepSeek-V41-Flash/);
});

test("effort keyboard handling and pointer dragging commit through directory.select", async () => {
  const ctx = await setup();
  const { menu } = await openMenu(ctx);
  let track = one(menu, "isl-dim-track");
  let stopped = false;
  track.fire("onKeyDown", { key: "ArrowRight", stopPropagation() { stopped = true; } });
  await settle();
  assert.equal(stopped, true, "slider arrow keys must not bubble to the menu focus handler");
  assert.deepEqual(ctx.host.selects.at(-1), {
    provider: "deepseek", model: "deepseek-v41-flash", reasoningEffort: "max",
  });

  const ctx2 = await setup();
  const opened = await openMenu(ctx2);
  track = one(opened.menu, "isl-dim-track");
  track.rect = { left: 0, top: 0, right: 300, bottom: 28, width: 300, height: 28 };
  const before = ctx2.host.selects.length;
  track.fire("onPointerDown", { clientX: 286, pointerId: 1, button: 0 });
  await settle();
  assert.equal(ctx2.host.selects.length, before, "pointerdown only starts the drag");
  track = one(one(ctx2.document.body, "isl-dim-menu"), "isl-dim-track");
  track.fire("onPointerMove", { clientX: 286, pointerId: 1 });
  await settle();
  track = one(one(ctx2.document.body, "isl-dim-menu"), "isl-dim-track");
  track.fire("onPointerUp", { clientX: 286, pointerId: 1 });
  await settle();
  assert.deepEqual(ctx2.host.selects.at(-1), {
    provider: "deepseek", model: "deepseek-v41-flash", reasoningEffort: "max",
  });
});

test("quick models are shown in the model pane, are filterable, and work in the model list", async () => {
  const another = {
    id: "second-model",
    name: "Second Model",
    reasoning: { efforts: [{ id: "low", name: "Low" }, { id: "high", name: "High" }] },
  };
  const form = createQuickForm([
    { provider: "deepseek", model: "deepseek-v41-flash" },
    { provider: "deepseek", model: "second-model" },
  ]);
  const ctx = await setup({ form });
  ctx.host.store.set({
    ...ctx.host.store.getSnapshot(),
    groups: [{ id: "deepseek", name: "DeepSeek", models: [DEFAULT_MODEL, another] }],
  });
  await settle();
  const { menu } = await openMenu(ctx);
  const modelButton = buttonWithText(menu, "模型");
  modelButton.fire("onClick", {});
  await settle();
  const pane = one(one(ctx.document.body, "isl-dim-menu"), "isl-dim-pane");
  assert.match(String(pane.textContent), /快速模型/);
  assert.match(String(pane.textContent), /Second Model/);
  assert.match(String(pane.textContent), /全部模型/);
  const input = one(pane, "isl-dim-search");
  input.fire("onChange", { target: { value: "second" } });
  await settle();
  const filtered = one(one(ctx.document.body, "isl-dim-menu"), "isl-dim-pane");
  assert.match(String(filtered.textContent), /Second Model/);
  const options = filtered.querySelectorAll("button")
    .filter((button) => button.getAttribute("role") === "menuitemradio");
  assert.equal(options.length, 2, "one quick hit + one all-models hit");
  options[0].fire("onClick", {});
  await settle();
  assert.deepEqual(ctx.host.selects.at(-1), { provider: "deepseek", model: "second-model" });
});

test("vertical trigger drag picks a saved quick model and suppresses the click menu", async () => {
  const another = { id: "second-model", name: "Second Model", reasoning: { efforts: [{ id: "low", name: "Low" }, { id: "high", name: "High" }] } };
  const form = createQuickForm([
    { provider: "deepseek", model: "deepseek-v41-flash" },
    { provider: "deepseek", model: "second-model" },
  ]);
  const ctx = await setup({ form });
  ctx.host.store.set({ ...ctx.host.store.getSnapshot(), groups: [{ id: "deepseek", name: "DeepSeek", models: [DEFAULT_MODEL, another] }] });
  await settle();
  let trigger = triggerOf(ctx);
  trigger.fire("onPointerDown", { clientX: 500, clientY: 600, pointerId: 7, button: 0 });
  trigger = triggerOf(ctx);
  trigger.fire("onPointerMove", { clientX: 500, clientY: 570, pointerId: 7 });
  await settle();
  const quick = one(ctx.document.body, "isl-dim-quicklist");
  const rows = byClass(quick, "isl-dim-quick-row");
  assert.equal(rows.length, 2);
  const active = rows.find((row) => row.getAttribute("data-active") === "true");
  assert.ok(active);
  const layout = quick;
  const box = layout.style;
  // The top row is the current model; move onto the second row and release there.
  trigger = triggerOf(ctx);
  trigger.fire("onPointerMove", { clientX: 500, clientY: 602, pointerId: 7 });
  await settle();
  trigger = triggerOf(ctx);
  trigger.fire("onPointerUp", { clientX: 500, clientY: 602, pointerId: 7 });
  await settle();
  assert.deepEqual(ctx.host.selects.at(-1), { provider: "deepseek", model: "second-model" });
  trigger = triggerOf(ctx);
  trigger.fire("onClick", {});
  await settle();
  assert.equal(byClass(ctx.document.body, "isl-dim-menu").length, 0, "the post-drag click is swallowed");
});

test("agent-team row remains available in the override and uses the host's remote service", async () => {
  const calls = [];
  const teamApi = { async setEnabled(sessionId, enabled) { calls.push([sessionId, enabled]); return { ok: true }; } };
  const ctx = await setup({
    teamApi,
    teamMode: { enabled: false },
    modelSelection: { lastUsed: null },
  });
  const { menu } = await openMenu(ctx);
  const teamButton = buttonWithText(menu, "智能体团队协作");
  teamButton.fire("onClick", {});
  await settle();
  const pane = one(one(ctx.document.body, "isl-dim-menu"), "isl-dim-pane");
  const toggle = allNodes(pane).find((node) => node.getAttribute("role") === "switch");
  assert.ok(toggle);
  assert.equal(toggle.getAttribute("aria-checked"), "false");
  toggle.fire("onClick", {});
  await settle();
  assert.deepEqual(calls, [["session-abcdef", true]]);

  const ctx2 = await setup({
    teamApi,
    teamMode: { enabled: true },
    modelSelection: { lastUsed: { provider: "deepseek", model: "deepseek-v41-flash" } },
  });
  const opened = await openMenu(ctx2);
  buttonWithText(opened.menu, "智能体团队协作").fire("onClick", {});
  await settle();
  let pane2 = one(one(ctx2.document.body, "isl-dim-menu"), "isl-dim-pane");
  allNodes(pane2).find((node) => node.getAttribute("role") === "switch").fire("onClick", {});
  await settle();
  assert.equal(calls.length, 1, "disabling asks for confirmation first");
  pane2 = one(one(ctx2.document.body, "isl-dim-menu"), "isl-dim-pane");
  assert.match(String(pane2.textContent), /确认关闭智能体团队协作/);
  buttonWithText(pane2, "确认关闭").fire("onClick", {});
  await settle();
  assert.deepEqual(calls.at(-1), ["session-abcdef", false]);
});

test("pure helpers and no legacy purple-border pattern", () => {
  const ctxDoc = createDocument();
  const bundle = loadBundle(BUNDLE, ctxDoc);
  const I = bundle.plugin.__internals;
  const raw = [{ provider: "a", model: "b" }, { provider: "a", model: "b" }, { bad: true }, { provider: "a", model: "c" }];
  assert.deepEqual(I.normalizeQuickList(raw), [{ provider: "a", model: "b" }, { provider: "a", model: "c" }]);
  assert.equal(I.quickIndexOf(I.normalizeQuickList(raw), "a", "c"), 1);
  assert.deepEqual(I.toggleQuickModel([{ provider: "a", model: "b" }], "a", "c"), [{ provider: "a", model: "b" }, { provider: "a", model: "c" }]);
  assert.deepEqual(I.moveQuickModel([{ provider: "a", model: "b" }, { provider: "a", model: "c" }], 1, 0).map((x) => x.model), ["c", "b"]);
  assert.deepEqual(I.indexFromPct(0.99, 4), 3);
  assert.equal(I.pctFromIndex(2, 4), 2 / 3);
  assert.equal(I.energyFor(1), 1);
  const selectorText = readFileSync(BUNDLE, "utf8");
  assert.ok(selectorText.indexOf("inset 0 0 0 1px rgba(168,85,247") < 0, "no coloured inset outline remains");
  assert.match(PICKER_CSS, /\.isl-dim-option \.isl-dim-check\{border-color:transparent;border-radius:50%\}/,
    "unselected model rows have no checkbox affordance");
  for (const stale of [
    "--dsw-alias-label-tertiary",
    "--dsw-alias-interactive-bg-hover",
    "--dsw-alias-state-business-primary",
    "--dsw-focus-ring-width",
    "--dsw-focus-ring-color",
  ]) {
    assert.ok(!PICKER_CSS.includes(stale), `CSS should use a live DSH theme token, not ${stale}`);
  }
});
