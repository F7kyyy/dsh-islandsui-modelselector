import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('the integrated model picker is on by default; only an explicit 0 opts out', async () => {
  const source = await read('src/client.template.js');

  assert.match(source, /const MODEL_OVERRIDE_KEY = 'dsh-islandsui-modelselector:model-override';/u);
  const reader = source.slice(
    source.indexOf('function readModelOverride()'),
    source.indexOf('function subscribeModelOverride'),
  );
  // A fresh profile gets the integrated selector without touching any switch.
  // An explicit '0' (set by the settings switch) is the only opt-out.
  assert.match(reader, /const stored = window\.localStorage\.getItem\(MODEL_OVERRIDE_KEY\);/u);
  assert.match(reader, /return stored === null \? true : stored === '1';/u);
  assert.ok(!reader.includes("return window.localStorage.getItem(MODEL_OVERRIDE_KEY) === '1';"));
});

test('the settings page exposes the selector switch in both locales', async () => {
  const source = await read('src/client.template.js');

  assert.match(source, /modelOverride: '增强模型选择器'/u);
  assert.match(source, /modelOverride: 'Enhanced model selector'/u);
  const page = source.slice(source.indexOf('function IslandsSettingsPage()'));
  assert.match(page, /const modelOverrideOn = useModelOverride\(\);/u);
  assert.match(page, /'aria-label': copy\.modelOverride/u);
  assert.match(page, /onClick: \(\) => setModelOverride\(!modelOverrideOn\)/u);
});

test('the slot occupant exists while the selector switch and the skin are on', async () => {
  const source = await read('src/client.template.js');
  const controller = source.slice(
    source.indexOf("ctx.inject(['slots', 'modelDirectories', 'shortcuts']"),
    source.indexOf("'dsh-islandsui-modelselector: model picker override'"),
  );

  // The switch and the skin's own attribute both gate the registration. The
  // attribute matters because a skin that stepped aside must hand the native
  // selector back instead of leaving an invisible occupant on the slot.
  assert.match(controller, /const active = modelOverride && document\.body\?\.hasAttribute\(ATTRIBUTE\) === true;/u);
  assert.match(controller, /const ModelPickerSlot = createModelPickerSlot\(scope, \(\) => selectorTeamApi\);/u);
  assert.match(controller, /scope\.slots\.register\(/u);
  assert.match(controller, /\{ name: 'conversation\.input\.model', priority: -1, locale: NS \}/u);
  assert.match(controller, /ModelPickerSlot,/u);
  // The switch and the skin on/off both re-run the decision, and unregistering
  // disposes the slot effect instead of only hiding the component.
  assert.match(controller, /subscribeModelOverride\(sync\)/u);
  assert.match(controller, /const offEnabled = subscribe\(sync\)/u);
  assert.match(controller, /off\(\);/u);
  // The shortcut belongs to the override; it shares the picker's event name
  // and shortcut id, so the merged picker owns a single shortcut registration.
  assert.match(controller, /id: SHORTCUT_ID/u);
  assert.match(controller, /new CustomEvent\(EVENT_OPEN\)/u);
});

test('the skin attribute change re-syncs the override', async () => {
  const source = await read('src/client.template.js');
  const sync = source.slice(source.indexOf('function syncAttribute()'), source.indexOf('function subscribe(listener)'));

  assert.match(sync, /syncModelPickerOverride\?\.\(\);/u);
});

test('the selector comes from the inlined selector module and is one occupant', async () => {
  const source = await read('src/client.template.js');
  const selector = await read('src/selector.js');

  assert.match(source, /\/\*__MODEL_SELECTOR__\*\//u);
  assert.match(source, /const ModelPickerSlot = createModelPickerSlot\(scope,/u);
  assert.match(selector, /function createModelPickerSlot\(scope, getTeamApi\)/u);
  assert.match(selector, /function ModelPicker\(props\)/u);
  // `conversation.input.model` is registered exactly once in the whole bundle:
  // the picker is not an extra plugin bolted next to the skin.
  assert.equal((source.match(/name: 'conversation\.input\.model'/g) ?? []).length, 1);
  assert.equal((selector.match(/slots\.register\(/g) ?? []).length, 0);
});
