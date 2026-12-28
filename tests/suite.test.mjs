/**
 * Behaviour checks for dsh-island-codex.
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
// The build embeds the stylesheet as a JSON string, so unescape it before
// writing CSS-text assertions (quotes and newlines become literal).
const PICKER_CSS = CODE.slice(PICKER_CSS_START, PICKER_CSS_END > 0 ? PICKER_CSS_END : undefined)
  .replace(/\\n/g, "\n").replace(/\\"/g, '"');
const NS = "dsh-island-codex";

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

async function setup(options = {}) {
  const document = createDocument();
  const bundle = loadBundle(BUNDLE, document);
  const host = createFakeHost(options.host ?? {});
  let locale = null;
  if (options.locale !== false) {
    locale = createFakeLocale("zh");
    bundle.plugin.__internals.setLocaleService(locale);
  }
  const teamApi = options.teamApi !== undefined ? options.teamApi : null;
  if (options.configForms !== undefined) {
    const baseGet = typeof host.ctx.get === "function" ? host.ctx.get.bind(host.ctx) : () => undefined;
    host.ctx.get = (name) => (name === "configForms" ? options.configForms : baseGet(name));
  }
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
  return { document, bundle, host, locale, props, internals, Component };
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
  assert.equal(bundle.registration.id, "dsh-island-codex");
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

  // Display name: dsh-island-codex, and the description says the selector is
  // modelled after Codex's. The settings section label is its own name too.
  const zh = JSON.parse(readFileSync(new URL("../locale/zh.json", import.meta.url), "utf8"));
  const en = JSON.parse(readFileSync(new URL("../locale/en.json", import.meta.url), "utf8"));
  assert.equal(zh.meta.title, "DSH Island Codex");
  assert.equal(en.meta.title, "DSH Island Codex");
  assert.match(zh.meta.description, /Codex/);
  assert.match(en.meta.description, /Codex/);
  assert.ok(CODE.includes("label: 'DSH Island Codex'"), "settings section uses its own name");
  assert.ok(!CODE.includes("label: 'Islands UI'"), "old Islands UI section label is gone");
});

test("accent swatches draw their selected ring in their own accent colour", () => {
  // Islands settings: a swatch passes its colour as --isl-swatch-accent and the
  // selected ring reads that variable instead of the old label/grey tone.
  assert.match(CODE, /--isl-swatch-accent/);
  assert.match(CODE, /'--isl-swatch-accent': color/);
  assert.match(CODE, /'--isl-swatch-accent': DEFAULT_ACCENT/);
  assert.match(CODE, /0 0 0 3\.5px var\(--isl-swatch-accent, var\(--dsw-alias-brand-primary\)\)/);
  assert.ok(!CODE.includes("0 0 0 3.5px var(--dsw-alias-label-primary)"), "old grey selection ring is gone");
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
  assert.ok(!/inset 0 0 0 1px rgba\(168,85,247/.test(PICKER_CSS), "the old coloured-outline code is gone");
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

  // 0.2.2: a dot per reasoning level on the track (4 in the fixture), and the
  // shown effort label picks up the blue→violet step colour.
  const dots = byClass(menu, "isl-dim-effort-dot");
  assert.equal(dots.length, 4, "one step dot per effort level");
  assert.equal(byClass(menu, "isl-dim-effort-dots").length, 1);
  assert.equal(byClass(menu, "isl-dim-effort-dots")[0].getAttribute("aria-hidden"), "true");
  const effortValue = one(menu, "isl-dim-effort-value");
  assert.match(String(effortValue.style.color), /color-mix|rgb\(/);
  const triggerEffort = one(trigger, "isl-dim-trigger-effort");
  assert.match(String(triggerEffort.style.color), /color-mix|rgb\(/);
  // 0.2.3: the tinted effort labels are bolder and carry a soft glow.
  assert.ok(String(effortValue.className).includes("is-tinted"));
  assert.ok(String(triggerEffort.className).includes("is-tinted"));
  assert.match(PICKER_CSS, /\.isl-dim-effort-value\.is-tinted\{[^}]*font-weight:600[^}]*text-shadow/);
  assert.match(PICKER_CSS, /\.isl-dim-trigger-effort\.is-tinted\{[^}]*font-weight:600[^}]*text-shadow/);

  // Selection is shading, not a checkmark: no check element exists and the
  // selected-row rule carries a soft inset ring plus shadow.
  assert.equal(byClass(menu, "isl-dim-check").length, 0);
  assert.match(PICKER_CSS, /\.isl-dim-option\[aria-checked="true"\][^{]*\{[^}]*box-shadow:[^}]*inset 0 0 0 1px/);

  assert.match(String(menu.style.borderColor), /^rgba\(168,85,247,/, "the coloured frame sits on the outer menu edge");
  assert.match(String(menu.style.boxShadow), /168,85,247/, "the outer menu frame gets the purple glow");
  assert.equal(effort.style.borderColor, undefined, "the effort row itself still has no border");

  const buttons = menu.querySelectorAll("button");
  assert.ok(buttons.length >= 1);
  // 0.2.1: the quick-model settings icon is gone from the model row; the
  // row chevron that opens the model list stays.
  assert.ok(!buttons.some((button) => /快速模型|quick model/i.test(String(button.getAttribute("aria-label") ?? ""))));
  assert.equal(byClass(menu, "isl-dim-iconbtn").length, 0, "the root pane has no icon buttons left");
  assert.ok(byClass(menu, "isl-dim-row-chevron").length >= 1, "the model row keeps its chevron");

  // The removed quick-model UI has no reachable trigger or leftovers.
  assert.ok(!CODE.includes("quickModels"), "quickModels config and helpers must be gone");
  assert.ok(!CODE.includes("isl-dim-quicklist") && !CODE.includes("isl-dim-modal") && !CODE.includes("isl-dim-card"));
  assert.equal(byClass(ctx.document.body, "isl-dim-quicklist").length, 0);
  assert.equal(byClass(ctx.document.body, "isl-dim-modal").length, 0);

  // A second click on the trigger must close the menu (pointerdown on the
  // trigger must not be mistaken for an outside click).
  const triggerAgain = byClass(ctx.document.body, "isl-dim-trigger")[0];
  ctx.document.dispatch("pointerdown", { target: triggerAgain });
  triggerAgain.fire("onClick", {});
  await settle();
  assert.equal(byClass(ctx.document.body, "isl-dim-menu").length, 0, "clicking the trigger again closes the menu");
});

test("a model with a single reasoning level shows a full read-only bar, not an empty slider", async () => {
  const only = {
    id: "only-model",
    name: "Only model",
    reasoning: { defaultEffort: "high", efforts: [{ id: "high", name: "High" }] },
  };
  const ctx = await setup();
  ctx.host.store.set({
    ...ctx.host.store.getSnapshot(),
    current: { provider: "deepseek", model: only.id, reasoningEffort: "high" },
    groups: [{ id: "deepseek", name: "DeepSeek", models: [only] }],
  });
  await settle();
  const { menu, trigger } = await openMenu(ctx);

  const track = one(menu, "isl-dim-track");
  assert.equal(track.getAttribute("data-single"), "true");
  assert.equal(track.getAttribute("aria-disabled"), "true", "nothing to adjust when only one level exists");
  const fill = one(track, "isl-dim-fill");
  assert.equal(fill.style.width, "100%", "the single level fills the whole track");
  assert.equal(byClass(track, "isl-dim-knob").length, 0, "no draggable knob for a fixed single level");
  assert.equal(byClass(track, "isl-dim-star-track").length, 0, "no moving stars on a non-adjustable bar");
  const dots = byClass(menu, "isl-dim-effort-dot");
  assert.equal(dots.length, 1);
  assert.ok(String(byClass(menu, "isl-dim-effort-dots")[0].className).includes("is-single"));
  assert.match(PICKER_CSS, /\.isl-dim-effort-dots\.is-single\{justify-content:center\}/);

  const value = one(menu, "isl-dim-effort-value");
  const triggerEffort = one(trigger, "isl-dim-trigger-effort");
  assert.match(String(value.className), /is-tinted/);
  assert.match(String(triggerEffort.className), /is-tinted/);
  assert.match(String(value.style.color), /color-mix/);
  assert.match(String(triggerEffort.style.color), /color-mix/);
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

test("the model list is provider-grouped, searchable, and a click commits that model", async () => {
  const another = {
    id: "second-model",
    name: "Second Model",
    reasoning: { efforts: [{ id: "low", name: "Low" }, { id: "high", name: "High" }] },
  };
  const ctx = await setup();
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
  assert.match(String(pane.textContent), /Second Model/);
  assert.match(String(pane.textContent), /DeepSeek/);
  assert.ok(!String(pane.textContent).includes("快速模型"), "the quick-model section is gone");
  const beforeOptions = pane.querySelectorAll("button")
    .filter((button) => button.getAttribute("role") === "menuitemradio");
  const selectedBefore = beforeOptions.find((button) => button.getAttribute("aria-checked") === "true");
  assert.ok(selectedBefore, "the current model is marked with aria-checked");
  assert.equal(byClass(selectedBefore, "isl-dim-check").length, 0, "no checkmark glyph on the selected row");
  assert.equal(allNodes(selectedBefore).filter((node) => node.tagName === "SVG").length, 0);
  const input = one(pane, "isl-dim-search");
  input.fire("onChange", { target: { value: "second" } });
  await settle();
  const filtered = one(one(ctx.document.body, "isl-dim-menu"), "isl-dim-pane");
  assert.match(String(filtered.textContent), /Second Model/);
  assert.ok(!String(filtered.textContent).includes("DeepSeek-V41-Flash"), "search filters the other model out");
  const options = filtered.querySelectorAll("button")
    .filter((button) => button.getAttribute("role") === "menuitemradio");
  assert.equal(options.length, 1);
  options[0].fire("onClick", {});
  await settle();
  assert.deepEqual(ctx.host.selects.at(-1), { provider: "deepseek", model: "second-model" });
});

test("the trigger has no quick-drag gesture; pointer release opens the normal click path", async () => {
  const ctx = await setup();
  const trigger = triggerOf(ctx);
  trigger.fire("onPointerDown", { clientX: 500, clientY: 600, pointerId: 7, button: 0 });
  trigger.fire("onPointerMove", { clientX: 500, clientY: 570, pointerId: 7 });
  await settle();
  assert.equal(byClass(ctx.document.body, "isl-dim-quicklist").length, 0, "no quick list is drawn");
  trigger.fire("onPointerUp", { clientX: 500, clientY: 570, pointerId: 7 });
  await settle();
  assert.equal(byClass(ctx.document.body, "isl-dim-menu").length, 0, "no menu is opened by pointer release either");
  // A plain click still opens the normal picker menu.
  triggerOf(ctx).fire("onClick", {});
  await settle();
  assert.equal(byClass(ctx.document.body, "isl-dim-menu").length, 1);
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

test("agent-team switch persists defaultEnabled when the Host serves agent-team (DSH 0.4)", async () => {
  const sessionCalls = [];
  const defaultWrites = [];
  const getCalls = [];
  const teamApi = { async setEnabled(sessionId, enabled) { sessionCalls.push([sessionId, enabled]); return { ok: true }; } };
  const configForms = {
    describe: () => ({ getSnapshot: () => ({ view: { namespaces: [{ ns: "shell" }, { ns: "agent-team" }] } }) }),
    get: (ns) => {
      getCalls.push(ns);
      return {
        async set(key, value) {
          defaultWrites.push([key, value]);
          // Simulate a non-persisted default warning on the second write: it
          // must never undo or fail the session-level switch.
          return value !== false;
        },
      };
    },
  };
  const ctx = await setup({
    teamApi,
    configForms,
    teamMode: { enabled: false },
    modelSelection: { lastUsed: { provider: "deepseek", model: "deepseek-flash" } },
  });
  const { menu } = await openMenu(ctx);
  buttonWithText(menu, "智能体团队协作").fire("onClick", {});
  await settle();
  const pane = one(one(ctx.document.body, "isl-dim-menu"), "isl-dim-pane");
  allNodes(pane).find((node) => node.getAttribute("role") === "switch").fire("onClick", {});
  await settle();
  assert.deepEqual(sessionCalls, [["session-abcdef", true]]);
  assert.deepEqual(defaultWrites, [["defaultEnabled", true]]);

  const ctx2 = await setup({
    teamApi,
    configForms,
    teamMode: { enabled: true },
    modelSelection: { lastUsed: { provider: "deepseek", model: "deepseek-flash" } },
  });
  const opened2 = await openMenu(ctx2);
  buttonWithText(opened2.menu, "智能体团队协作").fire("onClick", {});
  await settle();
  let pane2 = one(one(ctx2.document.body, "isl-dim-menu"), "isl-dim-pane");
  allNodes(pane2).find((node) => node.getAttribute("role") === "switch").fire("onClick", {});
  await settle();
  assert.equal(sessionCalls.length, 1, "disabling asks for confirmation first");
  pane2 = one(one(ctx2.document.body, "isl-dim-menu"), "isl-dim-pane");
  buttonWithText(pane2, "确认关闭").fire("onClick", {});
  await settle();
  assert.deepEqual(sessionCalls, [["session-abcdef", true], ["session-abcdef", false]]);
  assert.deepEqual(defaultWrites, [["defaultEnabled", true], ["defaultEnabled", false]]);
  assert.deepEqual(getCalls, ["agent-team", "agent-team"]);
  assert.equal(byClass(ctx2.document.body, "isl-dim-error").length, 0, "a failed default write must not surface as a session switch failure");
});

test("agent-team switch skips defaultEnabled persistence when unserved or without configForms (DSH 0.3)", async () => {
  const sessionCalls = [];
  let getCount = 0;
  const teamApi = { async setEnabled(sessionId, enabled) { sessionCalls.push([sessionId, enabled]); return { ok: true }; } };
  const unservedForms = {
    describe: () => ({ getSnapshot: () => ({ view: { namespaces: [{ ns: "shell" }] } }) }),
    get: () => { getCount += 1; return { set: async () => true }; },
  };
  const ctx = await setup({
    teamApi,
    configForms: unservedForms,
    teamMode: { enabled: false },
    modelSelection: { lastUsed: null },
  });
  const { menu } = await openMenu(ctx);
  buttonWithText(menu, "智能体团队协作").fire("onClick", {});
  await settle();
  const pane = one(one(ctx.document.body, "isl-dim-menu"), "isl-dim-pane");
  allNodes(pane).find((node) => node.getAttribute("role") === "switch").fire("onClick", {});
  await settle();
  assert.deepEqual(sessionCalls, [["session-abcdef", true]]);
  assert.equal(getCount, 0, "must not touch configForms when agent-team namespace is not served");

  // Without any configForms service (bare 0.3 host), toggling still works.
  const bare = await setup({
    teamApi,
    teamMode: { enabled: false },
    modelSelection: { lastUsed: null },
  });
  const openedBare = await openMenu(bare);
  buttonWithText(openedBare.menu, "智能体团队协作").fire("onClick", {});
  await settle();
  const barePane = one(one(bare.document.body, "isl-dim-menu"), "isl-dim-pane");
  allNodes(barePane).find((node) => node.getAttribute("role") === "switch").fire("onClick", {});
  await settle();
  assert.deepEqual(sessionCalls, [["session-abcdef", true], ["session-abcdef", true]]);
  assert.equal(byClass(bare.document.body, "isl-dim-error").length, 0);
});

test("pure helpers and no legacy purple-border pattern", () => {
  const ctxDoc = createDocument();
  const bundle = loadBundle(BUNDLE, ctxDoc);
  const I = bundle.plugin.__internals;
  assert.deepEqual(I.indexFromPct(0.99, 4), 3);
  for (const gone of ["normalizeQuickList", "quickIndexOf", "toggleQuickModel", "moveQuickModel", "quickListLayout", "quickRowAt", "quickEntries"]) {
    assert.equal(I[gone], undefined, `${gone} was part of the removed quick-model feature`);
  }
  assert.equal(I.TEXT.zh["model.quick"], undefined);
  assert.equal(I.TEXT.zh["gear.label"], undefined);
  assert.equal(I.pctFromIndex(2, 4), 2 / 3);
  assert.equal(I.energyFor(1), 1);
  assert.equal(I.effortColorFor(0), null);
  assert.match(I.effortColorFor(0.5), /color-mix\(in srgb, rgb\(/);
  assert.match(I.effortColorFor(1), /color-mix\(in srgb, rgb\(/);
  const selectorText = readFileSync(BUNDLE, "utf8");
  assert.ok(selectorText.indexOf("inset 0 0 0 1px rgba(168,85,247") < 0, "no coloured inset outline remains");
  assert.ok(!PICKER_CSS.includes("isl-dim-check"), "the checkmark affordance was removed");
  assert.match(PICKER_CSS, /\.isl-dim-option\[aria-checked="true"\][^{]*\{[^}]*box-shadow:[^}]*inset 0 0 0 1px/);
  assert.match(PICKER_CSS, /\.isl-dim-effort-dots\{/);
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
