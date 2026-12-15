/**
 * dsh-islandsui-modelselector — browser half.
 *
 * A self-contained, dependency-free client bundle (the package has no build
 * step). It replaces `conversation.input.model` with a polished picker that
 * keeps the good parts of two MIT-licensed community plugins:
 *
 *  - dsh-islands-ui (DawnCHL, v1.3.1): the slot-override architecture, chip
 *    trigger, model pane and keyboard shortcut;
 *  - dsh-model-quick-selector (Arrosam, 2.4.1 + the local DSH 0.3.0-rc.2
 *    menu compatibility fix): quick-model storage, quick-list layout helpers,
 *    blue→violet energy gradient and the settings-icon flow.
 *
 * In this rewrite the effort row has NO coloured outline. All UI copy is
 * registered through the host locale service. See THIRD_PARTY_NOTICES.md.
 */
window.__ModuleLoader__.load({
  id: "dsh-islandsui-modelselector",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;

    var React = require("react");
    var ReactDOM = require("react-dom");
    var h = React.createElement;

    var PACKAGE_ID = "dsh-islandsui-modelselector";
    var NS = "islandsui-modelselector";
    var CONFIG_ENTRY = "islandsui-modelselector";
    var QUICK_FIELD = "quickModels";
    var SHORTCUT_ID = "islandsui-modelselector.open";
    var EVENT_OPEN = "islandsui-modelselector:open";
    var STYLE_MARKER = PACKAGE_ID;

    var KNOB_SIZE = 28;
    var KNOB_RADIUS = KNOB_SIZE / 2;
    var TRACK_HEIGHT = 28;
    var QUICK_ROW_PX = 32;
    var QUICK_LIST_WIDTH_PX = 360;
    var QUICK_LIST_PAD_PX = 4;
    var QUICK_MARGIN_PX = 8;
    var DRAG_SLOP_PX = 6;
    var CLICK_SUPPRESS_MS = 450;

    /* Colours used for the gradient artwork (the same values as the
       quick-selector effort track; literal colours are allowed for artwork). */
    var COLOR_BLUE = [77, 147, 248];
    var COLOR_VIOLET = [147, 51, 234];
    var COLOR_DEEP = [76, 29, 149];
    var ENERGY_START = 1 / 3;
    var ENERGY_END = 2 / 3;
    var STARFIELD_DURATION_MEAN = 1.5;
    var STARFIELD_DURATION_SPREAD = 0.08;
    var STARFIELD_MIN = 0.5;
    var GOLDEN_RATIO = 0.6180339887498949;
    var MAX_SPEED_FACTOR = 2;
    var MIN_HEIGHT_SLOTS = 3;

    /* ────────────────────────────── locale ───────────────────────────── */

    var TEXT = {
      zh: {
        "trigger.fallback": "请选择模型",
        "trigger.loading": "正在加载模型…",
        "trigger.aria": "选择模型，当前 {model}",
        "trigger.ariaEffort": "选择模型，当前 {model}，推理等级 {effort}",
        "menu.label": "模型",
        "menu.effort": "推理等级",
        "menu.team": "智能体团队协作",
        "model.title": "选择模型",
        "model.back": "返回",
        "model.search": "搜索模型…",
        "model.search.clear": "清除搜索",
        "model.search.empty": "没有匹配的模型",
        "model.empty": "暂无可用模型",
        "model.loading": "正在加载模型…",
        "model.quick": "快速模型",
        "model.all": "全部模型",
        "gear.label": "选择快速模型",
        "settings.title": "快速模型",
        "settings.description": "勾选要出现在快速选择里的模型，用上下箭头调整顺序。",
        "settings.selected": "已选（可排序）",
        "settings.none": "还没有选择模型 — 在下面勾选。",
        "settings.all": "全部模型",
        "settings.close": "关闭",
        "settings.up": "上移 {name}",
        "settings.down": "下移 {name}",
        "settings.remove": "移除 {name}",
        "settings.unavailable": "不可用",
        "settings.error.noForm": "设置服务不可用，无法保存快速模型",
        "settings.error.rejected": "保存被拒绝",
        "error.noDirectory": "模型目录不可用",
        "error.model": "模型切换失败：{message}",
        "error.effort": "推理等级切换失败：{message}",
        "team.on": "开启",
        "team.off": "关闭",
        "team.label": "启用智能体团队协作",
        "team.description": "通过共享任务板协调多个智能体的分工与进度，复杂任务表现更佳，token 开销也相应更高。",
        "team.confirm.title": "确认关闭智能体团队协作？",
        "team.confirm.description": "对话过程中关闭智能体团队协作，将停止共享任务工具和团队协调指令，并可能增加后续 token 用量。",
        "team.confirm.cancel": "取消",
        "team.confirm.confirm": "确认关闭",
        "team.failed": "无法保存智能体团队协作设置：{message}",
        "team.unavailable": "当前会话不能修改智能体团队协作设置",
        "quick.label": "快速模型",
      },
      en: {
        "trigger.fallback": "Select model",
        "trigger.loading": "Loading models…",
        "trigger.aria": "Select model, current {model}",
        "trigger.ariaEffort": "Select model, current {model}, reasoning effort {effort}",
        "menu.label": "Model",
        "menu.effort": "Effort",
        "menu.team": "Agent teamwork",
        "model.title": "Select a model",
        "model.back": "Back",
        "model.search": "Search models…",
        "model.search.clear": "Clear search",
        "model.search.empty": "No matching models",
        "model.empty": "No models available",
        "model.loading": "Loading models…",
        "model.quick": "Quick models",
        "model.all": "All models",
        "gear.label": "Choose quick models",
        "settings.title": "Quick models",
        "settings.description": "Tick the models that should appear in quick selection, then use the arrows to order them.",
        "settings.selected": "Selected (reorder)",
        "settings.none": "No models selected yet — tick some below.",
        "settings.all": "All models",
        "settings.close": "Close",
        "settings.up": "Move {name} up",
        "settings.down": "Move {name} down",
        "settings.remove": "Remove {name}",
        "settings.unavailable": "unavailable",
        "settings.error.noForm": "Settings service unavailable — quick models cannot be saved",
        "settings.error.rejected": "Save rejected",
        "error.noDirectory": "Model directory unavailable",
        "error.model": "Could not switch model: {message}",
        "error.effort": "Could not change effort: {message}",
        "team.on": "On",
        "team.off": "Off",
        "team.label": "Enable agent teamwork",
        "team.description": "Coordinate work and progress across agents with a shared task board for better results on complex tasks, with correspondingly higher token costs.",
        "team.confirm.title": "Disable agent teamwork?",
        "team.confirm.description": "Disabling agent teamwork during a conversation stops shared task tools and team coordination instructions and may increase subsequent token usage.",
        "team.confirm.cancel": "Cancel",
        "team.confirm.confirm": "Disable",
        "team.failed": "Could not save the agent teamwork setting: {message}",
        "team.unavailable": "Agent teamwork cannot be changed in this session",
        "quick.label": "Quick models",
      },
    };

    /** Small fallback translator for tests / callers without the locale seat. */
    function makeTranslator(t) {
      return function (key, vars) {
        var text;
        if (typeof t === "function") {
          try {
            text = t(key, vars);
          } catch (error) {
            text = undefined;
          }
        }
        if (typeof text !== "string") text = TEXT.en[key] !== undefined ? TEXT.en[key] : key;
        if (vars) {
          text = text.replace(/\{(\w+)\}/g, function (match, name) {
            return vars[name] === undefined ? match : String(vars[name]);
          });
        }
        return text;
      };
    }

    /* ───────────────────────────── helpers ───────────────────────────── */

    function errorText(error) {
      if (error === null || error === undefined) return "unknown error";
      if (typeof error === "string") return error;
      if (typeof error.message === "string") return error.message;
      try { return JSON.stringify(error); } catch (e) { return String(error); }
    }

    function quickKey(provider, model) {
      return String(provider) + "\u0000" + String(model);
    }

    /** Normalize the persisted `quickModels` value to [{provider, model}]. */
    function normalizeQuickList(raw) {
      var out = [];
      var seen = {};
      var list = Object.prototype.toString.call(raw) === "[object Array]" ? raw : [];
      for (var i = 0; i < list.length; i += 1) {
        var item = list[i];
        if (!item || typeof item.provider !== "string" || typeof item.model !== "string") continue;
        if (item.provider.length === 0 || item.model.length === 0) continue;
        var key = quickKey(item.provider, item.model);
        if (seen[key] === true) continue;
        seen[key] = true;
        out.push({ provider: item.provider, model: item.model });
      }
      return out;
    }

    function quickIndexOf(list, provider, model) {
      for (var i = 0; i < list.length; i += 1) {
        if (list[i].provider === provider && list[i].model === model) return i;
      }
      return -1;
    }

    function toggleQuickModel(list, provider, model) {
      var at = quickIndexOf(list, provider, model);
      if (at >= 0) return list.slice(0, at).concat(list.slice(at + 1));
      return list.concat([{ provider: provider, model: model }]);
    }

    function moveQuickModel(list, from, to) {
      if (!(from >= 0 && from < list.length)) return list.slice();
      var target = Math.max(0, Math.min(list.length - 1, to));
      var copy = list.slice();
      var moved = copy.splice(from, 1)[0];
      copy.splice(target, 0, moved);
      return copy;
    }

    function levelsOfModel(model) {
      var efforts = model && model.reasoning && Array.isArray(model.reasoning.efforts) ? model.reasoning.efforts : [];
      var out = [];
      for (var i = 0; i < efforts.length; i += 1) {
        var effort = efforts[i];
        if (!effort || typeof effort.id !== "string" || effort.id.length === 0) continue;
        out.push({
          id: effort.id,
          name: typeof effort.name === "string" && effort.name.length > 0 ? effort.name : effort.id,
        });
      }
      return out;
    }

    function modelOf(state) {
      var current = state && state.current;
      if (!current || typeof current.provider !== "string" || typeof current.model !== "string") return null;
      var groups = state && Array.isArray(state.groups) ? state.groups : [];
      for (var i = 0; i < groups.length; i += 1) {
        var group = groups[i];
        if (!group || group.id !== current.provider) continue;
        var models = Array.isArray(group.models) ? group.models : [];
        for (var j = 0; j < models.length; j += 1) {
          if (models[j] && models[j].id === current.model) return models[j];
        }
      }
      return null;
    }

    function levelsOf(state) {
      return levelsOfModel(modelOf(state));
    }

    function effectiveEffortId(state) {
      var current = state && state.current;
      if (current && typeof current.reasoningEffort === "string" && current.reasoningEffort.length > 0) {
        return current.reasoningEffort;
      }
      var model = modelOf(state);
      var fallback = model && model.reasoning && model.reasoning.defaultEffort;
      return typeof fallback === "string" && fallback.length > 0 ? fallback : null;
    }

    function indexOfLevel(levels, id) {
      if (typeof id !== "string") return -1;
      for (var i = 0; i < levels.length; i += 1) if (levels[i].id === id) return i;
      return -1;
    }

    function clamp01(value) {
      if (!(value > 0)) return 0;
      return value > 1 ? 1 : value;
    }

    function pctFromIndex(index, count) {
      if (!(count > 1)) return 0;
      return Math.max(0, Math.min(1, index / (count - 1)));
    }

    function indexFromPct(pct, count) {
      if (!(count > 1)) return 0;
      return Math.round(clamp01(pct) * (count - 1));
    }

    function mixColor(from, to, t) {
      var k = clamp01(t);
      return [
        Math.round(from[0] + (to[0] - from[0]) * k),
        Math.round(from[1] + (to[1] - from[1]) * k),
        Math.round(from[2] + (to[2] - from[2]) * k),
      ];
    }

    function rgbOf(color) {
      return "rgb(" + color[0] + "," + color[1] + "," + color[2] + ")";
    }

    function energyFor(pct) {
      return clamp01((clamp01(pct) - ENERGY_START) / (1 - ENERGY_START));
    }

    function fillColorFor(pct) {
      var t = clamp01(pct);
      if (t <= ENERGY_START) return rgbOf(COLOR_BLUE);
      if (t <= ENERGY_END) return rgbOf(mixColor(COLOR_BLUE, COLOR_VIOLET, (t - ENERGY_START) / (ENERGY_END - ENERGY_START)));
      return rgbOf(mixColor(COLOR_VIOLET, COLOR_DEEP, (t - ENERGY_END) / (1 - ENERGY_END)));
    }

    function fillBackgroundFor(pct) {
      return "linear-gradient(90deg, " + rgbOf(COLOR_BLUE) + ", " + fillColorFor(pct) + ")";
    }

    /** Flatten the directory's provider groups into rows. */
    function catalogModels(state) {
      var out = [];
      var groups = state && Array.isArray(state.groups) ? state.groups : [];
      for (var i = 0; i < groups.length; i += 1) {
        var group = groups[i];
        if (!group || typeof group.id !== "string") continue;
        var models = Array.isArray(group.models) ? group.models : [];
        for (var j = 0; j < models.length; j += 1) {
          var model = models[j];
          if (!model || typeof model.id !== "string") continue;
          out.push({
            provider: group.id,
            providerName: typeof group.name === "string" && group.name.length > 0 ? group.name : group.id,
            model: model.id,
            name: typeof model.name === "string" && model.name.length > 0 ? model.name : model.id,
          });
        }
      }
      return out;
    }

    /** The saved quick list restricted to models the catalog currently offers. */
    function quickEntries(list, catalog) {
      var out = [];
      for (var i = 0; i < list.length; i += 1) {
        for (var j = 0; j < catalog.length; j += 1) {
          if (catalog[j].provider === list[i].provider && catalog[j].model === list[i].model) {
            out.push(catalog[j]);
            break;
          }
        }
      }
      return out;
    }

    function quickListLayout(pointerX, pointerY, currentRow, count, viewport) {
      var width = QUICK_LIST_WIDTH_PX;
      var height = 2 * QUICK_LIST_PAD_PX + count * QUICK_ROW_PX;
      var row = Math.max(0, Math.min(count - 1, currentRow));
      var top = pointerY - QUICK_LIST_PAD_PX - row * QUICK_ROW_PX - QUICK_ROW_PX / 2;
      var maxTop = viewport.height - height - QUICK_MARGIN_PX;
      top = Math.max(QUICK_MARGIN_PX, Math.min(top, maxTop));
      var maxLeft = viewport.width - width - QUICK_MARGIN_PX;
      var left = Math.max(QUICK_MARGIN_PX, Math.min(pointerX - width / 2, maxLeft));
      return { left: Math.round(left), top: Math.round(top), width: width, height: height };
    }

    function quickRowAt(x, y, layout, count) {
      if (!(count > 0) || !layout) return -1;
      if (!(x >= layout.left && x < layout.left + layout.width)) return -1;
      var offset = y - layout.top - QUICK_LIST_PAD_PX;
      if (!(offset >= 0 && offset < count * QUICK_ROW_PX)) return -1;
      return Math.floor(offset / QUICK_ROW_PX);
    }

    function quickFormOf(ctx) {
      try {
        var forms = ctx && typeof ctx.get === "function" ? ctx.get("configForms") : (ctx ? ctx.configForms : null);
        if (!forms || typeof forms.get !== "function") return null;
        var form = forms.get(CONFIG_ENTRY);
        return form && typeof form.getSnapshot === "function" && typeof form.subscribe === "function" ? form : null;
      } catch (error) {
        return null;
      }
    }

    /* ───────────────────────────── artwork ───────────────────────────── */

    var ICON_CHEVRON = "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M6 3.5 10.5 8 6 12.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    var ICON_BACK = "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M10 3.5 5.5 8 10 12.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    var ICON_CHECK = "<svg viewBox=\"0 0 16 16\" width=\"15\" height=\"15\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m3.2 8.4 3 3 6.6-6.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    var ICON_CLOSE = "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m4 4 8 8M12 4l-8 8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></svg>";
    var ICON_UP = "<svg viewBox=\"0 0 16 16\" width=\"13\" height=\"13\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M8 12.5V3.5M3.7 7.5 8 3.2l4.3 4.3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    var ICON_DOWN = "<svg viewBox=\"0 0 16 16\" width=\"13\" height=\"13\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M8 3.5v9M3.7 8.5 8 12.8l4.3-4.3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    /* The slider/gear glyph is adapted from dsh-model-quick-selector's original artwork. */
    var ICON_GEAR = "<svg viewBox=\"0 0 16 16\" width=\"16\" height=\"16\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M2 5h12M2 11h12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\"/><circle cx=\"6\" cy=\"5\" r=\"2.1\" fill=\"currentColor\"/><circle cx=\"10.5\" cy=\"11\" r=\"2.1\" fill=\"currentColor\"/></svg>";

    /* Deterministic moving starfield, ported from dsh-model-quick-selector
       2.4.1 (see THIRD_PARTY_NOTICES.md). Each particle is a full-width track
       that translates from the right edge to the left, so the white dots keep
       travelling while the effort stays put. */
    function starHash01(index, salt) {
      var value = (index + 1) * salt * 2654435761 % 4294967296;
      return ((value >>> 8) % 1000) / 1000;
    }

    var PARTICLES = (function buildParticles() {
      var count = 22;
      var out = [];
      var i;
      for (i = 0; i < count; i += 1) {
        out.push({ y: 0, phase: (i + 1) * GOLDEN_RATIO % 1 });
      }
      var byPhase = [];
      for (i = 0; i < count; i += 1) byPhase.push(i);
      byPhase.sort(function (a, b) { return out[a].phase - out[b].phase; });
      var slots = null;
      for (var salt = 71; salt < 4000 && slots === null; salt += 1) {
        var candidate = [];
        for (i = 0; i < count; i += 1) candidate.push(i);
        candidate.sort(function (a, b) {
          var ha = starHash01(a, salt);
          var hb = starHash01(b, salt);
          return ha === hb ? a - b : ha - hb;
        });
        var ok = true;
        for (var k = 1; k < count && ok; k += 1) {
          if (Math.abs(candidate[k] - candidate[k - 1]) < MIN_HEIGHT_SLOTS) ok = false;
        }
        if (ok) slots = candidate;
      }
      if (slots === null) {
        slots = [];
        for (i = 0; i < count; i += 1) slots.push(i * 5 % count);
      }
      for (var rank = 0; rank < count; rank += 1) {
        out[byPhase[rank]].y = 8 + (slots[rank] / (count - 1)) * 84;
      }
      return out;
    })();

    function speedFor(pct) {
      return Math.min(MAX_SPEED_FACTOR, Math.max(0.35, 3 * clamp01(pct) - 1));
    }

    function starBrightnessFor(index) {
      return STARFIELD_MIN + (1 - STARFIELD_MIN) * starHash01(index, 61);
    }

    function starDurationFor(index, speedFactor) {
      var speed = Math.min(MAX_SPEED_FACTOR, Math.max(0.35, typeof speedFactor === "number" ? speedFactor : MAX_SPEED_FACTOR));
      var spread = 1 - STARFIELD_DURATION_SPREAD + 2 * STARFIELD_DURATION_SPREAD * starHash01(index, 29);
      return STARFIELD_DURATION_MEAN * MAX_SPEED_FACTOR / speed * spread;
    }

    function starDelayFor(index, duration) {
      var particle = PARTICLES[index];
      var phase = particle && typeof particle.phase === "number" ? particle.phase : 0;
      var jitter = starHash01(index, 53) * 0.03;
      return -((phase + jitter) % 1) * duration;
    }

    function starCountFor(pct) {
      return Math.round(energyFor(pct) * PARTICLES.length);
    }

    function starLayerOpacityFor(pct) {
      return 0.6 + 0.4 * energyFor(pct);
    }

    var CSS = `
.dim-root{display:inline-flex;align-items:center;min-width:0}
.dim-trigger{box-sizing:border-box;display:inline-flex;align-items:center;gap:5px;max-width:320px;height:28px;padding:0 7px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-primary,#1b1c20);font:inherit;font-size:13px;line-height:20px;cursor:pointer;white-space:nowrap}
.dim-trigger:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.12))}
.dim-trigger:disabled{opacity:.55;cursor:default}
.dim-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d93f8);outline-offset:1px}
.dim-trigger-name{min-width:0;overflow:hidden;text-overflow:ellipsis}
.dim-trigger-effort{flex-shrink:1000;min-width:0;color:var(--dsw-alias-label-secondary,#5c5f66);overflow:hidden;text-overflow:ellipsis}
.dim-menu{position:fixed;z-index:1200;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;max-height:min(540px,calc(100vh - 16px));border-radius:16px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.26));background:var(--dsw-alias-bg-overlay,#fff);color:var(--dsw-alias-label-primary,#1b1c20);box-shadow:0 12px 38px rgba(0,0,0,.24),0 2px 8px rgba(0,0,0,.08);font:400 13px/20px system-ui,-apple-system,'Segoe UI',sans-serif;outline:none;overflow:hidden;transition:border-color .2s ease,box-shadow .2s ease}
.dim-menu *{box-sizing:border-box}
.dim-pane{display:flex;flex-direction:column;min-height:0;gap:1px}
.dim-head{display:flex;align-items:center;gap:6px;padding:7px 8px 3px}
.dim-head-title{min-width:0;flex:1;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#8a8f99)}
.dim-iconbtn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,#5c5f66);cursor:pointer}
.dim-iconbtn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.13));color:var(--dsw-alias-label-primary,#1b1c20)}
.dim-iconbtn:disabled{opacity:.4;cursor:default}
.dim-iconbtn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d93f8);outline-offset:1px}
.dim-iconbtn svg{display:block}
.dim-model-head{display:flex;align-items:center;gap:2px;padding:0 2px}
.dim-row{display:flex;align-items:center;gap:8px;width:100%;min-width:0;min-height:36px;padding:7px 9px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.dim-row:hover:not(:disabled),.dim-row:focus-visible{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.12));outline:none}
.dim-row:disabled{opacity:.5;cursor:default}
.dim-row-main{flex:1;min-width:0}
.dim-row-label{flex:none;color:var(--dsw-alias-label-primary,#1b1c20)}
.dim-row-value{margin-left:auto;min-width:0;max-width:62%;color:var(--dsw-alias-label-secondary,#5c5f66);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dim-row-state{flex:none;color:var(--dsw-alias-label-secondary,#8a8f99)}
.dim-row-chevron{display:inline-flex;flex:none;color:var(--dsw-alias-label-secondary,#8a8f99)}
.dim-effort{padding:2px 11px 9px;margin:0 2px;border:0;background:transparent;box-shadow:none;outline:none}
.dim-effort-head{display:flex;align-items:center;gap:8px;padding:2px 0 5px}
.dim-effort-label{flex:1;min-width:0;color:var(--dsw-alias-label-primary,#1b1c20)}
.dim-effort-value{flex:none;font-weight:500;color:var(--dsw-alias-label-secondary,#5c5f66)}
.dim-track{position:relative;box-sizing:border-box;width:100%;height:${TRACK_HEIGHT}px;border:0;border-radius:999px;background:var(--dsw-alias-border-l1,rgba(15,17,21,.09));cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;outline:none}
.dim-track:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d93f8);outline-offset:2px}
.dim-track[aria-disabled="true"]{cursor:default;opacity:.62}
.dim-fill{position:absolute;left:0;top:0;bottom:0;border-radius:${KNOB_RADIUS}px 0 0 ${KNOB_RADIUS}px;pointer-events:none;overflow:hidden}
.dim-energy{position:absolute;left:0;top:0;bottom:0;border-radius:${KNOB_RADIUS}px 0 0 ${KNOB_RADIUS}px;overflow:hidden;pointer-events:none;background:linear-gradient(90deg,#3b1178 0%,#6d28d9 32%,#9333ea 64%,#c084fc 100%)}
.dim-sheen{position:absolute;inset:0;background:linear-gradient(100deg,transparent 18%,rgba(255,255,255,.3) 50%,transparent 82%);transform:translateX(-100%);animation:dim-sheen 2.8s linear infinite}
.dim-stars{position:absolute;left:0;top:0;bottom:0;border-radius:${KNOB_RADIUS}px 0 0 ${KNOB_RADIUS}px;overflow:hidden;pointer-events:none;transition:opacity .2s ease}
.dim-star-track{position:absolute;left:0;right:0;height:3px;pointer-events:none;animation-name:dim-star-sweep;animation-timing-function:linear;animation-iteration-count:infinite}
.dim-star-dot{position:absolute;left:100%;top:0;width:3px;height:3px;margin-left:-1.5px;border-radius:50%;background:#fff;box-shadow:0 0 4px rgba(255,255,255,.85);opacity:var(--dim-b,1);transform:scale(var(--dim-b,1))}
.dim-knob{position:absolute;top:50%;width:${KNOB_SIZE}px;height:${KNOB_SIZE}px;margin:-${KNOB_RADIUS}px 0 0 -${KNOB_RADIUS}px;border-radius:50%;background:#fff;box-shadow:0 1px 5px rgba(0,0,0,.34),0 0 0 .5px rgba(0,0,0,.06);pointer-events:none}
@keyframes dim-sheen{to{transform:translateX(100%)}}
@keyframes dim-star-sweep{0%{transform:translate3d(0,0,0);opacity:0}6%{opacity:1}94%{opacity:1}100%{transform:translate3d(-100%,0,0);opacity:0}}
@media (prefers-reduced-motion:reduce){.dim-sheen{animation:none;display:none}}
.dim-error{margin:5px 8px 4px;padding:6px 8px;border-radius:8px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.1));color:var(--dsw-alias-state-error-primary,#e5484d);font-size:12px;line-height:17px}
.dim-empty{padding:10px 8px;color:var(--dsw-alias-label-secondary,#8a8f99);font-size:12px;line-height:18px}
.dim-searchbox{display:flex;align-items:center;gap:6px;margin:0 6px 4px;padding:0 8px;min-height:32px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.26));border-radius:9px;background:transparent}
.dim-searchbox:focus-within{border-color:var(--dsw-alias-brand-primary,#4d93f8)}
.dim-search{flex:1;min-width:0;height:30px;padding:0;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary,#1b1c20);font:inherit}
.dim-search::placeholder{color:var(--dsw-alias-label-secondary,#8a8f99)}
.dim-scroll{min-height:0;overflow-y:auto;padding:0 6px 6px;scrollbar-width:thin}
.dim-section{margin:5px 5px 3px;padding:0 3px;color:var(--dsw-alias-label-secondary,#8a8f99);font-size:11px;line-height:17px;font-weight:500}
.dim-option{display:flex;align-items:center;gap:8px;width:100%;min-height:34px;padding:6px 8px;border:0;border-radius:9px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.dim-option:hover:not(:disabled),.dim-option:focus-visible{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.12));outline:none}
.dim-option[aria-checked="true"]{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.1))}
.dim-option:disabled{opacity:.5;cursor:default}
.dim-option-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dim-provider{flex:none;max-width:38%;color:var(--dsw-alias-label-secondary,#8a8f99);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dim-check{display:inline-flex;align-items:center;justify-content:center;flex:none;width:16px;height:16px;border:1.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.5));border-radius:4px;color:transparent}
.dim-option .dim-check{border-color:transparent;border-radius:50%}
.dim-option[aria-checked="true"] .dim-check,.dim-choice[aria-checked="true"] .dim-check{background:var(--dsw-alias-brand-primary,#4d93f8);border-color:var(--dsw-alias-brand-primary,#4d93f8);color:#fff}
.dim-group-name{margin:8px 5px 2px;padding:0 3px;color:var(--dsw-alias-label-secondary,#8a8f99);font-size:11px;line-height:17px}
.dim-team{padding:8px 10px 10px}
.dim-team-row{display:flex;align-items:center;gap:10px;min-height:36px}
.dim-team-label{flex:1;min-width:0}
.dim-switch{display:inline-flex;align-items:center;flex:none;width:38px;height:22px;padding:2px;border:0;border-radius:999px;background:var(--dsw-alias-border-l2,rgba(127,127,127,.45));cursor:pointer;transition:background-color .15s ease}
.dim-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary,#4d93f8)}
.dim-switch:disabled{opacity:.45;cursor:default}
.dim-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d93f8);outline-offset:2px}
.dim-switch-knob{display:block;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s ease}
.dim-switch[aria-checked="true"] .dim-switch-knob{transform:translateX(16px)}
.dim-team-desc{margin:2px 0 0;color:var(--dsw-alias-label-secondary,#5c5f66);font-size:12px;line-height:18px}
.dim-confirm{margin-top:10px;padding:10px 11px;border-radius:10px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.1))}
.dim-confirm-title{font-weight:600;margin-bottom:4px}
.dim-confirm-desc{color:var(--dsw-alias-label-secondary,#5c5f66);font-size:12px;line-height:18px}
.dim-confirm-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}
.dim-button{min-height:28px;padding:3px 10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.4));border-radius:8px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.dim-button:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.13))}
.dim-button[data-primary="true"]{border-color:var(--dsw-alias-state-error-primary,#e5484d);color:var(--dsw-alias-state-error-primary,#e5484d)}
.dim-button:disabled{opacity:.5;cursor:default}
.dim-modal{position:fixed;inset:0;z-index:1400;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.38)}
.dim-card{display:flex;flex-direction:column;width:min(560px,100%);max-height:min(640px,calc(100vh - 48px));border-radius:16px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.26));background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1b1c20);box-shadow:0 16px 48px rgba(0,0,0,.3);font:400 13px/20px system-ui,-apple-system,'Segoe UI',sans-serif;outline:none}
.dim-card-head{display:flex;align-items:center;gap:10px;padding:14px 16px 4px 20px}
.dim-card-title{flex:1;min-width:0;font-size:15px;font-weight:600;line-height:22px}
.dim-card-note{margin:0;padding:0 20px 6px;color:var(--dsw-alias-label-secondary,#5c5f66);font-size:12px;line-height:18px}
.dim-card-body{min-height:0;overflow-y:auto;padding:0 20px 18px}
.dim-choice{display:flex;align-items:center;gap:9px;width:100%;min-height:32px;padding:4px 6px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.dim-choice:hover:not(:disabled),.dim-choice:focus-visible{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.12));outline:none}
.dim-choice:disabled{opacity:.5;cursor:default}
.dim-choice-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dim-chosen{display:flex;align-items:center;gap:4px;min-height:32px;padding:2px 0}
.dim-chosen-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dim-mini{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary,#5c5f66);cursor:pointer}
.dim-mini:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.13));color:var(--dsw-alias-label-primary,#1b1c20)}
.dim-mini:disabled{opacity:.3;cursor:default}
.dim-mini:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d93f8);outline-offset:1px}
.dim-chosen-section{margin:4px 0 4px}
.dim-quicklist{position:fixed;z-index:1400;box-sizing:border-box;padding:${QUICK_LIST_PAD_PX}px;border-radius:12px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.26));background:var(--dsw-alias-bg-overlay,#fff);color:var(--dsw-alias-label-primary,#1b1c20);box-shadow:0 10px 30px rgba(0,0,0,.22);font:400 13px/20px system-ui,-apple-system,'Segoe UI',sans-serif;pointer-events:none;user-select:none;-webkit-user-select:none}
.dim-quick-row{box-sizing:border-box;height:${QUICK_ROW_PX}px;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 10px;border-radius:8px;white-space:nowrap;color:var(--dsw-alias-label-secondary,#5c5f66)}
.dim-quick-row[data-active="true"]{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.14));color:var(--dsw-alias-label-primary,#1b1c20)}
.dim-quick-row[data-current="true"]{font-weight:600;color:var(--dsw-alias-label-primary,#1b1c20)}
.dim-quick-name{min-width:0;overflow:hidden;text-overflow:ellipsis}
`;

    function installStyles() {
      try {
        if (typeof document === "undefined" || !document.head) return null;
        var existing = document.querySelector('style[data-plugin-css="' + STYLE_MARKER + '"]');
        if (existing) {
          // HMR recomposition can leave the previous <style> in place. Keep its
          // text in sync so CSS-only edits reach an already-open page too.
          if (existing.textContent !== CSS) existing.textContent = CSS;
          return existing;
        }
        var style = document.createElement("style");
        style.setAttribute("data-plugin-css", STYLE_MARKER);
        style.textContent = CSS;
        document.head.appendChild(style);
        return style;
      } catch (error) {
        return null;
      }
    }

    var EMPTY_STATE = Object.freeze({
      current: null,
      groups: [],
      failures: [],
      status: "idle",
      pending: null,
      error: null,
      retainedEffort: undefined,
    });

    function findCatalogEntry(catalog, provider, model) {
      for (var i = 0; i < catalog.length; i += 1) {
        if (catalog[i].provider === provider && catalog[i].model === model) return catalog[i];
      }
      return null;
    }

    function catalogName(catalog, item) {
      var entry = findCatalogEntry(catalog, item.provider, item.model);
      return entry === null ? item.model : entry.name;
    }

    /* ════════════════════════════ component ════════════════════════════ */

    function ModelPicker(props) {
      var tt = makeTranslator(props.t);
      var sessionId = typeof props.sessionId === "string" && props.sessionId.length > 0 ? props.sessionId : null;
      var locked = props.locked === true;
      var ctx = props.__ctx || null;

      var directory = React.useMemo(function () {
        try {
          var service = props.__modelDirectories;
          if (service === null || service === undefined || typeof service.directoryFor !== "function" || sessionId === null) return null;
          return service.directoryFor(sessionId);
        } catch (error) {
          return null;
        }
      }, [sessionId, props.__modelDirectories]);

      var subscribe = React.useCallback(function (listener) {
        return directory === null ? function () {} : directory.store.subscribe(listener);
      }, [directory]);
      var getSnapshot = React.useCallback(function () {
        return directory === null ? EMPTY_STATE : directory.store.getSnapshot();
      }, [directory]);
      var state = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

      var quickForm = React.useMemo(function () { return quickFormOf(ctx); }, [ctx]);
      var quickSubscribe = React.useCallback(function (listener) {
        return quickForm === null ? function () {} : quickForm.subscribe(listener);
      }, [quickForm]);
      var quickGetSnapshot = React.useCallback(function () {
        return quickForm === null ? null : quickForm.getSnapshot();
      }, [quickForm]);
      var quickSnapshot = React.useSyncExternalStore(quickSubscribe, quickGetSnapshot, quickGetSnapshot);

      var teamMode;
      var modelSelection;
      try {
        var useProjection = props.useProjection;
        teamMode = typeof useProjection === "function" ? useProjection("agentTeam") : undefined;
        modelSelection = typeof useProjection === "function" ? useProjection("modelSelection") : undefined;
      } catch (error) {
        teamMode = undefined;
        modelSelection = undefined;
      }

      var menuOpenState = React.useState(false);
      var menuOpen = menuOpenState[0];
      var setMenuOpen = menuOpenState[1];
      var paneState = React.useState("root");
      var pane = paneState[0];
      var setPane = paneState[1];
      var posState = React.useState(null);
      var menuPos = posState[0];
      var setMenuPos = posState[1];
      var queryState = React.useState("");
      var query = queryState[0];
      var setQuery = queryState[1];
      var errorState = React.useState("");
      var error = errorState[0];
      var setError = errorState[1];
      var busyState = React.useState(false);
      var busy = busyState[0];
      var setBusy = busyState[1];
      var busyRef = React.useRef(false);
      var effortOptState = React.useState(null);
      var effortOpt = effortOptState[0];
      var setEffortOpt = effortOptState[1];
      var dragEffortState = React.useState(null);
      var dragEffort = dragEffortState[0];
      var setDragEffort = dragEffortState[1];
      var dragQuickState = React.useState(null);
      var dragQuick = dragQuickState[0];
      var setDragQuick = dragQuickState[1];
      var settingsState = React.useState(false);
      var settingsOpen = settingsState[0];
      var setSettingsOpen = settingsState[1];
      var quickDraftState = React.useState(null);
      var quickDraft = quickDraftState[0];
      var setQuickDraft = quickDraftState[1];
      var teamPendingState = React.useState(false);
      var teamPending = teamPendingState[0];
      var setTeamPending = teamPendingState[1];
      var teamConfirmState = React.useState(false);
      var teamConfirm = teamConfirmState[0];
      var setTeamConfirm = teamConfirmState[1];

      var rootRef = React.useRef(null);
      var triggerRef = React.useRef(null);
      var panelRef = React.useRef(null);
      var cardRef = React.useRef(null);
      var searchRef = React.useRef(null);
      var trackRef = React.useRef(null);
      var effortPointerRef = React.useRef(null);
      var quickDragRef = React.useRef(null);
      var suppressClickRef = React.useRef(false);

      var current = state && state.current ? state.current : null;
      var groups = state && Array.isArray(state.groups) ? state.groups : [];
      var catalog = catalogModels(state);
      var levels = levelsOf(state);
      var effectiveId = effectiveEffortId(state);
      var currentEntry = current === null ? null : findCatalogEntry(catalog, current.provider, current.model);
      var modelName = current === null
        ? state && state.status === "loading" ? tt("trigger.loading") : tt("trigger.fallback")
        : currentEntry === null ? current.model : currentEntry.name;
      var effortName = levels.length > 0
        ? levels[Math.max(0, indexOfLevel(levels, effectiveId))].name
        : undefined;
      var storedQuick = normalizeQuickList(quickSnapshot && quickSnapshot.value ? quickSnapshot.value[QUICK_FIELD] : null);
      var quickList = quickDraft !== null ? quickDraft : storedQuick;
      var quickVisible = quickEntries(quickList, catalog);
      var quickCurrentRow = current === null ? -1 : quickIndexOf(quickVisible, current.provider, current.model);

      var committedIndex = indexOfLevel(levels, effectiveId);
      var optimisticIndex = effortOpt === null ? -1 : indexOfLevel(levels, effortOpt.id);
      var shownIndex = dragEffort !== null ? dragEffort : optimisticIndex >= 0 ? optimisticIndex : committedIndex;
      if (shownIndex < 0) shownIndex = 0;
      if (levels.length > 0) shownIndex = Math.min(levels.length - 1, shownIndex);
      var shownPct = pctFromIndex(shownIndex, levels.length);
      var energy = energyFor(shownPct);

      function endBusy() {
        busyRef.current = false;
        setBusy(false);
      }

      function beginBusy() {
        if (busyRef.current) return false;
        busyRef.current = true;
        setBusy(true);
        return true;
      }

      function clearError() {
        setError("");
      }

      function updateMenuPosition() {
        var trigger = triggerRef.current;
        if (!trigger || typeof trigger.getBoundingClientRect !== "function") return;
        var rect = trigger.getBoundingClientRect();
        var viewportWidth = typeof window !== "undefined" && window.innerWidth ? window.innerWidth : 1024;
        var viewportHeight = typeof window !== "undefined" && window.innerHeight ? window.innerHeight : 768;
        var width = Math.max(260, Math.min(380, viewportWidth - 16));
        var left = Math.max(8, Math.min(rect.right - width, viewportWidth - width - 8));
        var bottom = Math.max(8, viewportHeight - rect.top + 8);
        var maxHeight = Math.max(220, Math.min(540, rect.top - 16));
        setMenuPos({
          left: Math.round(left),
          bottom: Math.round(bottom),
          width: Math.round(width),
          maxHeight: Math.round(maxHeight),
        });
      }

      function openMenu() {
        if (locked || directory === null) return;
        updateMenuPosition();
        setPane("root");
        setQuery("");
        clearError();
        setTeamConfirm(false);
        setMenuOpen(true);
        try {
          var loaded = directory.load();
          if (loaded && typeof loaded.catch === "function") loaded.catch(function () {});
        } catch (error) {}
      }

      function closeMenu(restoreFocus) {
        setMenuOpen(false);
        setPane("root");
        setQuery("");
        clearError();
        setTeamConfirm(false);
        setDragEffort(null);
        setDragQuick(null);
        quickDragRef.current = null;
        effortPointerRef.current = null;
        if (restoreFocus === true && triggerRef.current && typeof triggerRef.current.focus === "function") {
          try { triggerRef.current.focus(); } catch (error) {}
        }
      }

      function openSettings() {
        clearError();
        setMenuOpen(false);
        setPane("root");
        setQuery("");
        setSettingsOpen(true);
      }

      function closeSettings() {
        setSettingsOpen(false);
        clearError();
        // The dialog is portaled outside the composer; hand focus back to the
        // selector trigger after the modal has been removed from the tree.
        setTimeout(function () {
          if (triggerRef.current && typeof triggerRef.current.focus === "function") {
            try { triggerRef.current.focus({ preventScroll: true }); } catch (error) {}
          }
        }, 0);
      }

      function selectWith(selection, errorKey, onSuccess, onFailure) {
        if (directory === null) { setError(tt("error.noDirectory")); return; }
        if (!beginBusy()) return;
        clearError();
        var pending;
        try {
          pending = directory.select(selection);
        } catch (error) {
          endBusy();
          setError(tt(errorKey, { message: errorText(error) }));
          if (typeof onFailure === "function") onFailure();
          return;
        }
        Promise.resolve(pending).then(function (result) {
          endBusy();
          if (result && result.ok === false) {
            setError(tt(errorKey, { message: errorText(result.error) }));
            if (typeof onFailure === "function") onFailure();
            return;
          }
          onSuccess();
        }, function (failure) {
          endBusy();
          setError(tt(errorKey, { message: errorText(failure) }));
          if (typeof onFailure === "function") onFailure();
        });
      }

      function chooseModel(provider, model, keepOpen) {
        if (directory === null) { setError(tt("error.noDirectory")); return; }
        if (locked || busyRef.current) return;
        if (current !== null && current.provider === provider && current.model === model) {
          if (keepOpen) { setPane("root"); setQuery(""); }
          else closeMenu(true);
          return;
        }
        selectWith({ provider: provider, model: model }, "error.model", function () {
          if (keepOpen) { setPane("root"); setQuery(""); }
          else closeMenu(true);
        });
      }

      function chooseEffort(index) {
        if (directory === null) { setError(tt("error.noDirectory")); return; }
        if (locked || current === null || levels.length < 2) return;
        var level = levels[index];
        if (!level) return;
        if (level.id === effectiveId) { setEffortOpt(null); return; }
        if (busyRef.current) return;
        setEffortOpt({ id: level.id });
        selectWith({ provider: current.provider, model: current.model, reasoningEffort: level.id }, "error.effort", function () {
          /* The optimistic index remains until the directory reports the new effort. */
        }, function () {
          setEffortOpt(null);
        });
      }

      function saveQuickList(next) {
        if (quickForm === null) { setError(tt("settings.error.noForm")); return; }
        setQuickDraft(next);
        clearError();
        Promise.resolve(quickForm.set(QUICK_FIELD, next)).then(function (accepted) {
          setQuickDraft(function (draftNow) { return draftNow === next ? null : draftNow; });
          if (accepted === false) setError(tt("settings.error.rejected"));
        }, function (failure) {
          setQuickDraft(function (draftNow) { return draftNow === next ? null : draftNow; });
          setError(errorText(failure));
        });
      }

      function requestTeam(enabled) {
        if (teamPending || locked) return;
        if (!enabled && modelSelection !== undefined && modelSelection !== null && modelSelection.lastUsed !== null) {
          setTeamConfirm(true);
          return;
        }
        applyTeam(enabled);
      }

      function applyTeam(enabled) {
        var api = null;
        try { api = props.__getTeamApi ? props.__getTeamApi() : null; } catch (error) { api = null; }
        if (!api || typeof api.setEnabled !== "function" || sessionId === null) {
          setError(tt("team.unavailable"));
          return;
        }
        setTeamPending(true);
        clearError();
        Promise.resolve(api.setEnabled(sessionId, enabled)).then(function (response) {
          setTeamPending(false);
          if (response && response.ok === false) {
            setError(tt("team.failed", { message: errorText(response.error) }));
            return;
          }
          setTeamConfirm(false);
        }, function (failure) {
          setTeamPending(false);
          setError(tt("team.failed", { message: errorText(failure) }));
        });
      }

      /* Clear the optimistic effort when the host reports the requested id. */
      React.useEffect(function () {
        if (effortOpt !== null && effectiveId === effortOpt.id) setEffortOpt(null);
      }, [effortOpt, effectiveId]);

      /* Load the shared model directory and retry when the scope changes. */
      React.useEffect(function () {
        if (directory === null) return;
        try {
          var loaded = directory.load();
          if (loaded && typeof loaded.catch === "function") loaded.catch(function () {});
        } catch (error) {}
      }, [directory]);

      /* Global shortcut: the picker owns its listener for its own lifetime. */
      React.useEffect(function () {
        if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
        var onOpen = function () { openMenu(); };
        window.addEventListener(EVENT_OPEN, onOpen);
        return function () { window.removeEventListener(EVENT_OPEN, onOpen); };
      }, [locked, directory]);

      /* Move the fixed panel with its trigger. */
      React.useEffect(function () {
        if (!menuOpen) return;
        var update = function () { updateMenuPosition(); };
        window.addEventListener("resize", update);
        window.addEventListener("scroll", update, true);
        return function () {
          window.removeEventListener("resize", update);
          window.removeEventListener("scroll", update, true);
        };
      }, [menuOpen]);

      /* Click outside closes the menu; clicks in the portaled panel do not. */
      React.useEffect(function () {
        if (!menuOpen) return;
        var onPointerDown = function (event) {
          var target = event.target;
          if (triggerRef.current && typeof triggerRef.current.contains === "function" && triggerRef.current.contains(target)) return;
          if (rootRef.current && typeof rootRef.current.contains === "function" && rootRef.current.contains(target)) return;
          if (panelRef.current && typeof panelRef.current.contains === "function" && panelRef.current.contains(target)) return;
          closeMenu(false);
        };
        document.addEventListener("pointerdown", onPointerDown, true);
        return function () { document.removeEventListener("pointerdown", onPointerDown, true); };
      }, [menuOpen]);

      /* Escape returns one pane at a time, then closes the menu. */
      React.useEffect(function () {
        if (!menuOpen) return;
        var onKey = function (event) {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          if (pane === "model" && query !== "") { setQuery(""); return; }
          if (pane !== "root") { setPane("root"); setQuery(""); return; }
          closeMenu(true);
        };
        document.addEventListener("keydown", onKey, true);
        return function () { document.removeEventListener("keydown", onKey, true); };
      }, [menuOpen, pane, query]);

      React.useEffect(function () {
        if (!menuOpen) return;
        var panel = panelRef.current;
        if (panel && typeof panel.focus === "function") {
          try { panel.focus({ preventScroll: true }); } catch (error) { try { panel.focus(); } catch (x) {} }
        }
      }, [menuOpen, pane]);

      React.useEffect(function () {
        if (!menuOpen || pane !== "model") return;
        var search = searchRef.current;
        if (search && typeof search.focus === "function") {
          try { search.focus({ preventScroll: true }); } catch (error) { try { search.focus(); } catch (x) {} }
        }
      }, [menuOpen, pane]);

      React.useEffect(function () {
        if (!settingsOpen) return;
        var card = cardRef.current;
        if (card && typeof card.focus === "function") {
          try { card.focus({ preventScroll: true }); } catch (error) { try { card.focus(); } catch (x) {} }
        }
        var onKey = function (event) {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          closeSettings();
        };
        document.addEventListener("keydown", onKey, true);
        return function () { document.removeEventListener("keydown", onKey, true); };
      }, [settingsOpen]);

      function onModalKeyDown(event) {
        if (event.key !== "Tab") return;
        var card = cardRef.current;
        if (!card || typeof card.querySelectorAll !== "function") return;
        var nodes = card.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (nodes.length === 0) return;
        var first = nodes[0];
        var last = nodes[nodes.length - 1];
        if (event.shiftKey) {
          if (document.activeElement === first || document.activeElement === card) { event.preventDefault(); last.focus(); }
        } else if (document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }

      function onMenuKeyDown(event) {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        var panel = panelRef.current;
        if (!panel || typeof panel.querySelectorAll !== "function") return;
        var nodes = panel.querySelectorAll('button:not([disabled])');
        if (nodes.length === 0) return;
        var index = Array.prototype.indexOf.call(nodes, document.activeElement);
        var delta = event.key === "ArrowDown" ? 1 : -1;
        var next = index < 0 ? (delta > 0 ? 0 : nodes.length - 1) : (index + delta + nodes.length) % nodes.length;
        event.preventDefault();
        try { nodes[next].focus(); } catch (error) {}
      }

      function pointerToEffort(event) {
        var track = trackRef.current;
        if (!track || typeof track.getBoundingClientRect !== "function") return 0;
        var rect = track.getBoundingClientRect();
        var inner = Math.max(1, rect.width - KNOB_SIZE);
        var x = (typeof event.clientX === "number" ? event.clientX : rect.left) - rect.left;
        return clamp01((x - KNOB_RADIUS) / inner);
      }

      function onTrackPointerDown(event) {
        if (locked || levels.length < 2) return;
        if (typeof event.button === "number" && event.button !== 0) return;
        if (typeof event.pointerId !== "number") return;
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) {}
        effortPointerRef.current = event.pointerId;
        setDragEffort(indexFromPct(pointerToEffort(event), levels.length));
      }

      function onTrackPointerMove(event) {
        if (effortPointerRef.current === null || effortPointerRef.current !== event.pointerId) return;
        var next = indexFromPct(pointerToEffort(event), levels.length);
        setDragEffort(next);
      }

      function onTrackPointerUp(event) {
        if (effortPointerRef.current === null || effortPointerRef.current !== event.pointerId) return;
        effortPointerRef.current = null;
        try { event.currentTarget.releasePointerCapture(event.pointerId); } catch (error) {}
        var next = indexFromPct(pointerToEffort(event), levels.length);
        setDragEffort(null);
        chooseEffort(next);
      }

      function onTrackPointerCancel(event) {
        if (effortPointerRef.current === null || effortPointerRef.current !== event.pointerId) return;
        effortPointerRef.current = null;
        setDragEffort(null);
      }

      function onTrackKeyDown(event) {
        if (locked || levels.length < 2) return;
        var base = shownIndex;
        var next = base;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(levels.length - 1, base + 1);
        else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(0, base - 1);
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = levels.length - 1;
        else return;
        event.preventDefault();
        if (typeof event.stopPropagation === "function") event.stopPropagation();
        if (next !== base) chooseEffort(next);
      }

      function onTriggerPointerDown(event) {
        if (locked || directory === null) return;
        if (typeof event.button === "number" && event.button !== 0) return;
        if (typeof event.pointerId !== "number") return;
        quickDragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          active: false,
          voided: false,
        };
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) {}
      }

      function onTriggerPointerMove(event) {
        var g = quickDragRef.current;
        if (!g || g.pointerId !== event.pointerId || g.voided) return;
        var dx = event.clientX - g.startX;
        var dy = event.clientY - g.startY;
        if (!g.active) {
          if (Math.abs(dx) < DRAG_SLOP_PX && Math.abs(dy) < DRAG_SLOP_PX) return;
          if (Math.abs(dy) > Math.abs(dx)) {
            if (quickVisible.length === 0) { g.voided = true; return; }
            var viewport = {
              width: typeof window !== "undefined" && window.innerWidth ? window.innerWidth : 1024,
              height: typeof window !== "undefined" && window.innerHeight ? window.innerHeight : 768,
            };
            var layout = quickListLayout(event.clientX, event.clientY, quickCurrentRow < 0 ? 0 : quickCurrentRow, quickVisible.length, viewport);
            g.active = true;
            g.layout = layout;
            g.entries = quickVisible;
            setDragQuick({ layout: layout, entries: quickVisible, index: quickRowAt(event.clientX, event.clientY, layout, quickVisible.length) });
            return;
          }
          g.voided = true;
          return;
        }
        setDragQuick({
          layout: g.layout,
          entries: g.entries,
          index: quickRowAt(event.clientX, event.clientY, g.layout, g.entries.length),
        });
      }

      function onTriggerPointerUp(event) {
        var g = quickDragRef.current;
        if (!g || g.pointerId !== event.pointerId) return;
        quickDragRef.current = null;
        try { event.currentTarget.releasePointerCapture(event.pointerId); } catch (error) {}
        if (!g.active) { setDragQuick(null); return; }
        suppressClickRef.current = true;
        setTimeout(function () { suppressClickRef.current = false; }, CLICK_SUPPRESS_MS);
        var index = quickRowAt(event.clientX, event.clientY, g.layout, g.entries.length);
        var picked = index >= 0 ? g.entries[index] : null;
        setDragQuick(null);
        if (picked !== null) chooseModel(picked.provider, picked.model, false);
      }

      function onTriggerPointerCancel() {
        quickDragRef.current = null;
        setDragQuick(null);
      }

      function onTriggerClick(event) {
        if (suppressClickRef.current) {
          suppressClickRef.current = false;
          if (event && typeof event.preventDefault === "function") event.preventDefault();
          return;
        }
        if (menuOpen) closeMenu(true);
        else openMenu();
      }

      function renderIconButton(html, label, onClick, extraClass, disabled) {
        return h("button", {
          type: "button",
          className: "dim-iconbtn" + (extraClass ? " " + extraClass : ""),
          "aria-label": label,
          title: label,
          onClick: onClick,
          disabled: disabled === undefined ? locked : disabled,
          dangerouslySetInnerHTML: { __html: html },
        });
      }

      function renderEffort() {
        var fillWidth = "calc(" + KNOB_RADIUS + "px + (100% - " + KNOB_SIZE + "px) * " + shownPct + ")";
        var trackChildren = [
          h("div", {
            key: "fill",
            className: "dim-fill",
            style: {
              width: fillWidth,
              background: fillBackgroundFor(shownPct),
            },
          }),
        ];
        if (energy > 0) {
          trackChildren.push(h("div", {
            key: "energy",
            className: "dim-energy",
            "aria-hidden": "true",
            style: { width: fillWidth, opacity: String(energy) },
          }, h("div", { key: "sheen", className: "dim-sheen", "aria-hidden": "true" })));
        }
        var starCount = starCountFor(shownPct);
        if (starCount > 0) {
          var starNodes = [];
          var starSpeed = speedFor(shownPct);
          for (var s = 0; s < starCount; s += 1) {
            var brightness = starBrightnessFor(s);
            var duration = starDurationFor(s, starSpeed);
            starNodes.push(h("span", {
              key: "star-" + s,
              className: "dim-star-track",
              "data-dim-part": "star",
              "aria-hidden": "true",
              style: {
                top: PARTICLES[s].y + "%",
                animationDuration: duration.toFixed(3) + "s",
                animationDelay: starDelayFor(s, duration).toFixed(3) + "s",
              },
            }, h("span", {
              className: "dim-star-dot",
              style: { "--dim-b": brightness.toFixed(3) },
            })));
          }
          trackChildren.push(h("div", {
            key: "stars",
            className: "dim-stars",
            "aria-hidden": "true",
            style: { width: fillWidth, opacity: starLayerOpacityFor(shownPct).toFixed(3) },
          }, starNodes));
        }
        trackChildren.push(h("div", {
          key: "knob",
          className: "dim-knob",
          "aria-hidden": "true",
          style: { left: fillWidth },
        }));
        return h("div", {
          className: "dim-effort",
          "data-dim-part": "effort",
        },
          h("div", { className: "dim-effort-head" },
            h("span", { className: "dim-effort-label" }, tt("menu.effort")),
            h("span", { className: "dim-effort-value" }, effortName === undefined ? "" : effortName)
          ),
          h("div", {
            ref: trackRef,
            className: "dim-track",
            role: "slider",
            tabIndex: locked ? -1 : 0,
            "aria-label": tt("menu.effort"),
            "aria-valuemin": 0,
            "aria-valuemax": Math.max(0, levels.length - 1),
            "aria-valuenow": shownIndex,
            "aria-valuetext": levels.length > 0 ? levels[shownIndex].name : "",
            "aria-disabled": locked || busy || levels.length < 2 ? "true" : undefined,
            onPointerDown: onTrackPointerDown,
            onPointerMove: onTrackPointerMove,
            onPointerUp: onTrackPointerUp,
            onPointerCancel: onTrackPointerCancel,
            onKeyDown: onTrackKeyDown,
          }, trackChildren)
        );
      }

      function renderRootPane() {
        var children = [];
        children.push(h("div", { className: "dim-model-head", key: "model-row" },
          h("button", {
            type: "button",
            role: "menuitem",
            className: "dim-row dim-row-main",
            disabled: locked,
            onClick: function () { setPane("model"); setQuery(""); clearError(); },
          },
            h("span", { className: "dim-row-label" }, tt("menu.label")),
            h("span", { className: "dim-row-value" }, modelName),
            h("span", { className: "dim-row-chevron", dangerouslySetInnerHTML: { __html: ICON_CHEVRON } })
          ),
          renderIconButton(ICON_GEAR, tt("gear.label"), openSettings)
        ));
        if (current !== null && levels.length > 0) children.push(h(React.Fragment, { key: "effort" }, renderEffort()));
        if (teamMode !== undefined && teamMode !== null) {
          children.push(h("button", {
            key: "team",
            type: "button",
            role: "menuitem",
            className: "dim-row",
            disabled: locked,
            onClick: function () { setPane("team"); setTeamConfirm(false); clearError(); },
          },
            h("span", { className: "dim-row-label" }, tt("menu.team")),
            h("span", { className: "dim-row-state" }, teamMode.enabled ? tt("team.on") : tt("team.off")),
            h("span", { className: "dim-row-chevron", dangerouslySetInnerHTML: { __html: ICON_CHEVRON } })
          ));
        }
        if (error !== "") children.push(h("div", { key: "error", className: "dim-error", role: "alert" }, error));
        return h("div", { className: "dim-pane" }, children);
      }

      function renderModelOption(entry, showProvider) {
        var selected = current !== null && current.provider === entry.provider && current.model === entry.model;
        return h("button", {
          key: quickKey(entry.provider, entry.model),
          type: "button",
          role: "menuitemradio",
          "aria-checked": selected,
          className: "dim-option",
          disabled: locked || busy,
          onClick: function () { chooseModel(entry.provider, entry.model, true); },
        },
          h("span", { className: "dim-check", dangerouslySetInnerHTML: { __html: selected ? ICON_CHECK : "" } }),
          h("span", { className: "dim-option-name" }, entry.name),
          showProvider ? h("span", { className: "dim-provider" }, entry.providerName) : null
        );
      }

      function matchesQuery(entry, q) {
        if (q === "") return true;
        return String(entry.name).toLowerCase().indexOf(q) >= 0
          || String(entry.model).toLowerCase().indexOf(q) >= 0
          || String(entry.provider).toLowerCase().indexOf(q) >= 0
          || String(entry.providerName).toLowerCase().indexOf(q) >= 0;
      }

      function renderModelPane() {
        var q = query.trim().toLowerCase();
        var filteredQuick = quickVisible.filter(function (entry) { return matchesQuery(entry, q); });
        var filteredGroups = groups.map(function (group) {
          var models = Array.isArray(group.models) ? group.models : [];
          var filtered = models.filter(function (model) {
            return q === ""
              || String(model.name || model.id).toLowerCase().indexOf(q) >= 0
              || String(model.id).toLowerCase().indexOf(q) >= 0
              || String(group.name || group.id).toLowerCase().indexOf(q) >= 0
              || String(group.id).toLowerCase().indexOf(q) >= 0;
          }).map(function (model) {
            return {
              provider: group.id,
              providerName: typeof group.name === "string" && group.name.length > 0 ? group.name : group.id,
              model: model.id,
              name: typeof model.name === "string" && model.name.length > 0 ? model.name : model.id,
            };
          });
          return { id: group.id, name: typeof group.name === "string" && group.name.length > 0 ? group.name : group.id, models: filtered };
        }).filter(function (group) { return group.models.length > 0; });

        var content = [];
        if (filteredQuick.length > 0) {
          content.push(h("div", { className: "dim-section", key: "quick-title" }, tt("model.quick")));
          for (var a = 0; a < filteredQuick.length; a += 1) content.push(renderModelOption(filteredQuick[a], true));
        }
        if (filteredGroups.length > 0) content.push(h("div", { className: "dim-section", key: "all-title" }, tt("model.all")));
        for (var b = 0; b < filteredGroups.length; b += 1) {
          var group = filteredGroups[b];
          content.push(h("div", { className: "dim-group-name", key: "group-" + group.id }, group.name));
          for (var c = 0; c < group.models.length; c += 1) content.push(renderModelOption(group.models[c], false));
        }
        if (content.length === 0) {
          content.push(h("div", { className: "dim-empty", key: "empty" },
            state && state.status === "loading" ? tt("model.loading") : q !== "" ? tt("model.search.empty") : tt("model.empty")));
        }
        if (error !== "") content.push(h("div", { key: "error", className: "dim-error", role: "alert" }, error));

        return h("div", { className: "dim-pane", "data-dim-pane": "model" },
          h("div", { className: "dim-head" },
            renderIconButton(ICON_BACK, tt("model.back"), function () { setPane("root"); setQuery(""); clearError(); }),
            h("span", { className: "dim-head-title" }, tt("model.title"))
          ),
          h("div", { className: "dim-searchbox" },
            h("input", {
              ref: searchRef,
              className: "dim-search",
              type: "text",
              value: query,
              placeholder: tt("model.search"),
              "aria-label": tt("model.search"),
              onChange: function (event) { setQuery(event.target.value); },
            }),
            query === "" ? null : h("button", {
              type: "button",
              className: "dim-mini",
              "aria-label": tt("model.search.clear"),
              title: tt("model.search.clear"),
              onClick: function () { setQuery(""); if (searchRef.current) searchRef.current.focus(); },
              dangerouslySetInnerHTML: { __html: ICON_CLOSE },
            })
          ),
          h("div", { className: "dim-scroll" }, content)
        );
      }

      function renderTeamPane() {
        var enabled = teamMode !== undefined && teamMode !== null && teamMode.enabled === true;
        var unavailable = !props.__getTeamApi || !props.__getTeamApi();
        var section = [];
        if (enabled && teamConfirm) {
          section.push(h("div", { className: "dim-confirm", key: "confirm" },
            h("div", { className: "dim-confirm-title" }, tt("team.confirm.title")),
            h("div", { className: "dim-confirm-desc" }, tt("team.confirm.description")),
            h("div", { className: "dim-confirm-actions" },
              h("button", { type: "button", className: "dim-button", onClick: function () { setTeamConfirm(false); } }, tt("team.confirm.cancel")),
              h("button", { type: "button", className: "dim-button", "data-primary": "true", onClick: function () { setTeamConfirm(false); applyTeam(false); }, disabled: teamPending || locked }, tt("team.confirm.confirm"))
            )
          ));
        }
        return h("div", { className: "dim-pane", "data-dim-pane": "team" },
          h("div", { className: "dim-head" },
            renderIconButton(ICON_BACK, tt("model.back"), function () { setPane("root"); setTeamConfirm(false); clearError(); }),
            h("span", { className: "dim-head-title" }, tt("menu.team"))
          ),
          h("div", { className: "dim-team" },
            h("div", { className: "dim-team-row" },
              h("span", { className: "dim-team-label" }, tt("team.label")),
              h("button", {
                type: "button",
                role: "switch",
                className: "dim-switch",
                "aria-checked": enabled ? "true" : "false",
                "aria-label": tt("team.label"),
                disabled: locked || teamPending || unavailable,
                onClick: function () { requestTeam(!enabled); },
              }, h("span", { className: "dim-switch-knob", "aria-hidden": "true" }))
            ),
            h("p", { className: "dim-team-desc" }, tt("team.description")),
            unavailable ? h("div", { className: "dim-empty" }, tt("team.unavailable")) : null,
            section,
            error !== "" ? h("div", { className: "dim-error", role: "alert" }, error) : null
          )
        );
      }

      function renderSettingsModal() {
        var selectedRows = [];
        for (var i = 0; i < quickList.length; i += 1) {
          var item = quickList[i];
          var name = catalogName(catalog, item);
          var entry = findCatalogEntry(catalog, item.provider, item.model);
          selectedRows.push(h("div", { className: "dim-chosen", key: quickKey(item.provider, item.model) },
            h("span", { className: "dim-chosen-name", title: name }, name,
              entry === null ? h("span", { className: "dim-provider" }, " · " + tt("settings.unavailable")) : null),
            h("button", {
              type: "button", className: "dim-mini", disabled: i === 0,
              "aria-label": tt("settings.up", { name: name }), title: tt("settings.up", { name: name }),
              onClick: function (index) { return function () { saveQuickList(moveQuickModel(quickList, index, index - 1)); }; }(i),
              dangerouslySetInnerHTML: { __html: ICON_UP },
            }),
            h("button", {
              type: "button", className: "dim-mini", disabled: i === quickList.length - 1,
              "aria-label": tt("settings.down", { name: name }), title: tt("settings.down", { name: name }),
              onClick: function (index) { return function () { saveQuickList(moveQuickModel(quickList, index, index + 1)); }; }(i),
              dangerouslySetInnerHTML: { __html: ICON_DOWN },
            }),
            h("button", {
              type: "button", className: "dim-mini",
              "aria-label": tt("settings.remove", { name: name }), title: tt("settings.remove", { name: name }),
              onClick: function (index) { return function () { saveQuickList(quickList.slice(0, index).concat(quickList.slice(index + 1))); }; }(i),
              dangerouslySetInnerHTML: { __html: ICON_CLOSE },
            })
          ));
        }
        var allGroups = [];
        for (var g = 0; g < groups.length; g += 1) {
          var group = groups[g];
          var models = Array.isArray(group.models) ? group.models : [];
          if (models.length === 0) continue;
          var rows = [];
          for (var m = 0; m < models.length; m += 1) {
            var model = models[m];
            var checked = quickIndexOf(quickList, group.id, model.id) >= 0;
            rows.push(h("button", {
              type: "button", role: "checkbox", className: "dim-choice", "aria-checked": checked,
              key: group.id + "\u0000" + model.id,
              onClick: function (provider, id) { return function () { saveQuickList(toggleQuickModel(quickList, provider, id)); }; }(group.id, model.id),
            },
              h("span", { className: "dim-check", dangerouslySetInnerHTML: { __html: checked ? ICON_CHECK : "" } }),
              h("span", { className: "dim-choice-name" }, typeof model.name === "string" && model.name.length > 0 ? model.name : model.id),
              h("span", { className: "dim-provider" }, typeof group.name === "string" && group.name.length > 0 ? group.name : group.id)
            ));
          }
          allGroups.push(h("div", { key: "settings-group-" + group.id },
            h("div", { className: "dim-group-name" }, typeof group.name === "string" && group.name.length > 0 ? group.name : group.id),
            rows));
        }

        return h("div", { className: "dim-modal", onMouseDown: function (event) { if (event.target === event.currentTarget) closeSettings(); }, onClick: function (event) { if (event.target === event.currentTarget) closeSettings(); } },
          h("div", {
            ref: cardRef,
            className: "dim-card",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": tt("settings.title"),
            tabIndex: -1,
            onKeyDown: onModalKeyDown,
          },
            h("div", { className: "dim-card-head" },
              h("div", { className: "dim-card-title" }, tt("settings.title")),
              renderIconButton(ICON_CLOSE, tt("settings.close"), closeSettings, undefined, false)
            ),
            h("p", { className: "dim-card-note" }, tt("settings.description")),
            h("div", { className: "dim-card-body" },
              error !== "" ? h("div", { className: "dim-error", role: "alert" }, error) : null,
              h("div", { className: "dim-section" }, tt("settings.selected")),
              quickList.length === 0 ? h("div", { className: "dim-empty" }, tt("settings.none")) : h("div", { className: "dim-chosen-section" }, selectedRows),
              h("div", { className: "dim-section" }, tt("settings.all")),
              allGroups
            )
          )
        );
      }

      var trigger = h("button", {
        ref: triggerRef,
        type: "button",
        className: "dim-trigger",
        "aria-haspopup": "menu",
        "aria-expanded": menuOpen,
        "aria-label": effortName === undefined
          ? tt("trigger.aria", { model: modelName })
          : tt("trigger.ariaEffort", { model: modelName, effort: effortName }),
        title: effortName === undefined ? modelName : modelName + " · " + effortName,
        disabled: locked || directory === null,
        onClick: onTriggerClick,
        onPointerDown: onTriggerPointerDown,
        onPointerMove: onTriggerPointerMove,
        onPointerUp: onTriggerPointerUp,
        onPointerCancel: onTriggerPointerCancel,
        style: { touchAction: "pan-y" },
      },
        h("span", { className: "dim-trigger-name" }, modelName),
        effortName === undefined ? null : h("span", { className: "dim-trigger-effort" }, effortName)
      );

      var menuUi = null;
      if (menuOpen && menuPos !== null && typeof document !== "undefined") {
        var menuStyle = {
          left: menuPos.left + "px",
          bottom: menuPos.bottom + "px",
          width: menuPos.width + "px",
          maxHeight: menuPos.maxHeight + "px",
        };
        if (energy > 0) {
          var frameAlpha = 0.16 + 0.34 * energy;
          menuStyle.borderColor = "rgba(168,85,247," + frameAlpha.toFixed(2) + ")";
          menuStyle.boxShadow = "0 0 22px rgba(168,85,247," + (0.18 * energy).toFixed(2) + "), 0 12px 38px rgba(0,0,0,.24), 0 2px 8px rgba(0,0,0,.08)";
        }
        menuUi = ReactDOM.createPortal(h("div", {
          ref: panelRef,
          className: "dim-menu",
          role: "menu",
          tabIndex: -1,
          "aria-label": tt("menu.label"),
          "data-dim-pane": pane,
          onKeyDown: onMenuKeyDown,
          style: menuStyle,
        }, pane === "model" ? renderModelPane() : pane === "team" ? renderTeamPane() : renderRootPane()), document.body);
      }

      var dragQuickUi = null;
      if (dragQuick !== null && typeof document !== "undefined") {
        var quickRows = [];
        for (var qi = 0; qi < dragQuick.entries.length; qi += 1) {
          var qe = dragQuick.entries[qi];
          quickRows.push(h("div", {
            key: quickKey(qe.provider, qe.model),
            className: "dim-quick-row",
            role: "option",
            "aria-selected": dragQuick.index === qi ? "true" : "false",
            "data-active": dragQuick.index === qi ? "true" : "false",
            "data-current": current !== null && current.provider === qe.provider && current.model === qe.model ? "true" : "false",
          }, h("span", { className: "dim-quick-name" }, qe.name)));
        }
        dragQuickUi = ReactDOM.createPortal(h("div", {
          className: "dim-quicklist",
          role: "listbox",
          "aria-label": tt("quick.label"),
          style: {
            left: dragQuick.layout.left + "px",
            top: dragQuick.layout.top + "px",
            width: dragQuick.layout.width + "px",
            height: dragQuick.layout.height + "px",
          },
        }, quickRows), document.body);
      }

      var settingsUi = settingsOpen && typeof document !== "undefined"
        ? ReactDOM.createPortal(renderSettingsModal(), document.body)
        : null;

      return h("span", { className: "dim-root", ref: rootRef }, trigger, menuUi, dragQuickUi, settingsUi);
    }

    /* ════════════════════════════ wiring ════════════════════════════ */

    function apply(ctx) {
      installStyles();
      try {
        if (ctx && ctx.locale && typeof ctx.locale.register === "function") {
          ctx.effect(function () {
            return ctx.locale.register(NS, { zh: TEXT.zh, en: TEXT.en });
          }, "islandsui-modelselector: dictionaries");
        }
      } catch (error) { /* locale registration failure only affects wording */ }

      var teamApi = null;
      try {
        ctx.inject(["remote", "remote.agentTeams"], function (scope) {
          teamApi = scope.remote && scope.remote.agentTeams ? scope.remote.agentTeams : null;
        });
      } catch (error) { teamApi = null; }

      try {
        ctx.slots.inject("conversation.input.model", function () {
          return ctx.slots.register({
            name: "conversation.input.model",
            priority: -1,
            locale: NS,
          }, function ModelPickerSlot(props) {
            return h(ModelPicker, Object.assign({}, props, {
              __ctx: ctx,
              __modelDirectories: ctx.modelDirectories,
              __getTeamApi: function () { return teamApi; },
            }));
          });
        });
      } catch (error) {
        try { console.error("[islandsui-modelselector] model selector registration failed", error); } catch (e) {}
      }

      try {
        ctx.inject(["shortcuts"], function (scope) {
          scope.effect(function () {
            return scope.shortcuts.register({
              id: SHORTCUT_ID,
              label: function () { return "Model selector"; },
              aliases: [],
              defaults: {
                "desktop:macos": { code: "KeyM", modifiers: ["primary", "shift"] },
                "desktop:windows": { code: "KeyM", modifiers: ["primary", "shift"] },
                "desktop:linux": { code: "KeyM", modifiers: ["primary", "shift"] },
              },
              regions: ["page", "editable"],
              modals: [],
              resolve: function () {
                return {
                  status: "handled",
                  run: function () {
                    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
                      window.dispatchEvent(new CustomEvent(EVENT_OPEN));
                    }
                  },
                };
              },
            });
          }, "islandsui-modelselector: open shortcut");
        });
      } catch (error) { /* the shortcut is optional; the selector still works */ }
    }

    exports.inject = ["slots", "sessions", "modelDirectories", "remote", "remote.session", "locale"];
    exports.apply = apply;
    exports.__internals = {
      CSS: CSS,
      TEXT: TEXT,
      PACKAGE_ID: PACKAGE_ID,
      NS: NS,
      CONFIG_ENTRY: CONFIG_ENTRY,
      EVENT_OPEN: EVENT_OPEN,
      KNOB_SIZE: KNOB_SIZE,
      TRACK_HEIGHT: TRACK_HEIGHT,
      QUICK_LIST_WIDTH_PX: QUICK_LIST_WIDTH_PX,
      QUICK_ROW_PX: QUICK_ROW_PX,
      normalizeQuickList: normalizeQuickList,
      quickIndexOf: quickIndexOf,
      toggleQuickModel: toggleQuickModel,
      moveQuickModel: moveQuickModel,
      catalogModels: catalogModels,
      quickEntries: quickEntries,
      quickListLayout: quickListLayout,
      quickRowAt: quickRowAt,
      levelsOf: levelsOf,
      modelOf: modelOf,
      effectiveEffortId: effectiveEffortId,
      indexOfLevel: indexOfLevel,
      pctFromIndex: pctFromIndex,
      indexFromPct: indexFromPct,
      energyFor: energyFor,
      fillColorFor: fillColorFor,
      fillBackgroundFor: fillBackgroundFor,
      makeTranslator: makeTranslator,
      installStyles: installStyles,
      ModelPicker: ModelPicker,
      apply: apply,
      findCatalogEntry: findCatalogEntry,
    };

    return module.exports;
  },
});
