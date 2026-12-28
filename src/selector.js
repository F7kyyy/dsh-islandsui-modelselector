/**
 * Islands UI model selector: the fused picker component.
 *
 * This file is inlined into the single client bundle by build.mjs (see the
 * MODEL_SELECTOR placeholder in client.template.js). It keeps the model-menu
 * ideas of dsh-islands-ui 1.3.1 and the gradient/starfield artwork adapted
 * from dsh-model-quick-selector 2.4.1, restyled for the Islands UI skin.
 * The quick-model list, its settings dialog and its vertical-drag gesture
 * were removed in 0.2.1. Only the picker's own classes (`isl-dim-*`) live
 * here; the skin styles are in the other `src/*.css` files.
 */
    var PACKAGE_ID = "dsh-island-codex";
    var NS = "dsh-island-codex";
    var SHORTCUT_ID = "dsh-island-codex.open";
    var EVENT_OPEN = "dsh-island-codex:open";

    var KNOB_SIZE = 28;
    var KNOB_RADIUS = KNOB_SIZE / 2;
    var TRACK_HEIGHT = 28;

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
        "model.all": "全部模型",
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
        "shortcut.label": "打开模型选择器",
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
        "model.all": "All models",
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
        "shortcut.label": "Open model selector",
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

    /** Label colour for an effort level: the same blue→violet ramp as the
        fill, mixed into the theme label colour so it stays readable in both
        light and dark themes. The first/off step keeps the normal label tone. */
    function effortColorFor(pct) {
      if (!(pct > 0)) return null;
      return "color-mix(in srgb, " + fillColorFor(pct) + " 82%, #ffffff)";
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

    /* ───────────────────────────── artwork ───────────────────────────── */

    var ICON_CHEVRON = "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M6 3.5 10.5 8 6 12.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    var ICON_BACK = "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M10 3.5 5.5 8 10 12.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    var ICON_CLOSE = "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m4 4 8 8M12 4l-8 8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></svg>";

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

    /* ════════════════════════════ component ════════════════════════════ */

    function ModelPicker(props) {
      var lang = useLocale() ?? "en";
      // `props.t` is the slot locale binding when the host supplies one; the
      // local dictionary keeps the picker independent of the locale service.
      var tt = typeof props.t === "function" ? makeTranslator(props.t) : pickerTranslator(lang);
      var sessionId = typeof props.sessionId === "string" && props.sessionId.length > 0 ? props.sessionId : null;
      var locked = props.locked === true;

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
      var teamPendingState = React.useState(false);
      var teamPending = teamPendingState[0];
      var setTeamPending = teamPendingState[1];
      var teamConfirmState = React.useState(false);
      var teamConfirm = teamConfirmState[0];
      var setTeamConfirm = teamConfirmState[1];

      var rootRef = React.useRef(null);
      var triggerRef = React.useRef(null);
      var panelRef = React.useRef(null);
      var searchRef = React.useRef(null);
      var trackRef = React.useRef(null);
      var effortPointerRef = React.useRef(null);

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
      var committedIndex = indexOfLevel(levels, effectiveId);
      var optimisticIndex = effortOpt === null ? -1 : indexOfLevel(levels, effortOpt.id);
      var shownIndex = dragEffort !== null ? dragEffort : optimisticIndex >= 0 ? optimisticIndex : committedIndex;
      if (shownIndex < 0) shownIndex = 0;
      if (levels.length > 0) shownIndex = Math.min(levels.length - 1, shownIndex);
      // A model with exactly one reasoning level is not a slider: there is
      // nothing to move. Show that level as a full, coloured, read-only bar
      // instead of an empty track with the knob parked at the far left.
      var singleEffort = levels.length === 1;
      var shownPct = pctFromIndex(shownIndex, levels.length);
      var visualPct = singleEffort ? 1 : shownPct;
      var committedPct = pctFromIndex(Math.max(0, committedIndex), levels.length);
      var energy = energyFor(visualPct);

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
        effortPointerRef.current = null;
        if (restoreFocus === true && triggerRef.current && typeof triggerRef.current.focus === "function") {
          try { triggerRef.current.focus(); } catch (error) {}
        }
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

      function requestTeam(enabled) {
        if (teamPending || locked) return;
        if (!enabled && modelSelection !== undefined && modelSelection !== null && modelSelection.lastUsed !== null) {
          setTeamConfirm(true);
          return;
        }
        applyTeam(enabled);
      }

      /* DSH 0.4's native model-menu team switch also persists the selection as
         `agent-team.defaultEnabled` (the default for new root sessions). Mirror
         that only when the Host serves the `agent-team` config namespace (0.4+);
         on 0.3.x or unserved deployments this is a no-op, and a failed default
         write only warns rather than undoing the session switch. */
      function persistTeamDefault(enabled) {
        var forms = null;
        try { forms = props.__getConfigForms ? props.__getConfigForms() : null; } catch (error) { forms = null; }
        if (!forms || typeof forms.get !== "function") return Promise.resolve();
        var namespaces = null;
        try {
          var snapshot = typeof forms.describe === "function" ? forms.describe().getSnapshot() : null;
          namespaces = snapshot && snapshot.view && Array.isArray(snapshot.view.namespaces)
            ? snapshot.view.namespaces
            : null;
        } catch (error) { namespaces = null; }
        if (namespaces === null) return Promise.resolve();
        var served = namespaces.some(function (entry) { return entry && entry.ns === "agent-team"; });
        if (!served) return Promise.resolve();
        var write;
        try {
          var settings = forms.get("agent-team");
          if (!settings || typeof settings.set !== "function") return Promise.resolve();
          write = settings.set("defaultEnabled", enabled);
        } catch (error) {
          if (typeof console !== "undefined" && console.warn) console.warn("[dsh-island-codex] could not persist default agent-team setting", error);
          return Promise.resolve();
        }
        return Promise.resolve(write).then(function (saved) {
          if (saved === false && typeof console !== "undefined" && console.warn) {
            console.warn("[dsh-island-codex] default agent-team setting was not saved");
          }
        }, function (error) {
          if (typeof console !== "undefined" && console.warn) console.warn("[dsh-island-codex] could not persist default agent-team setting", error);
        });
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
          if (response && response.ok === false) {
            setTeamPending(false);
            setError(tt("team.failed", { message: errorText(response.error) }));
            return;
          }
          persistTeamDefault(enabled).then(function () {
            setTeamPending(false);
            setTeamConfirm(false);
          });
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

      function onTriggerClick() {
        if (menuOpen) closeMenu(true);
        else openMenu();
      }

      function renderIconButton(html, label, onClick, extraClass, disabled) {
        return h("button", {
          type: "button",
          className: "isl-dim-iconbtn" + (extraClass ? " " + extraClass : ""),
          "aria-label": label,
          title: label,
          onClick: onClick,
          disabled: disabled === undefined ? locked : disabled,
          dangerouslySetInnerHTML: { __html: html },
        });
      }

      function renderEffort() {
        var fillWidth = singleEffort
          ? "100%"
          : "calc(" + KNOB_RADIUS + "px + (100% - " + KNOB_SIZE + "px) * " + shownPct + ")";
        var trackChildren = [
          h("div", {
            key: "fill",
            className: "isl-dim-fill",
            style: {
              width: fillWidth,
              background: fillBackgroundFor(visualPct),
            },
          }),
        ];
        if (energy > 0) {
          trackChildren.push(h("div", {
            key: "energy",
            className: "isl-dim-energy",
            "aria-hidden": "true",
            style: { width: fillWidth, opacity: String(energy) },
          }, h("div", { key: "sheen", className: "isl-dim-sheen", "aria-hidden": "true" })));
        }
        var starCount = singleEffort ? 0 : starCountFor(visualPct);
        if (starCount > 0) {
          var starNodes = [];
          var starSpeed = speedFor(visualPct);
          for (var s = 0; s < starCount; s += 1) {
            var brightness = starBrightnessFor(s);
            var duration = starDurationFor(s, starSpeed);
            starNodes.push(h("span", {
              key: "star-" + s,
              className: "isl-dim-star-track",
              "data-isl-dim-part": "star",
              "aria-hidden": "true",
              style: {
                top: PARTICLES[s].y + "%",
                animationDuration: duration.toFixed(3) + "s",
                animationDelay: starDelayFor(s, duration).toFixed(3) + "s",
              },
            }, h("span", {
              className: "isl-dim-star-dot",
              style: { "--isl-dim-b": brightness.toFixed(3) },
            })));
          }
          trackChildren.push(h("div", {
            key: "stars",
            className: "isl-dim-stars",
            "aria-hidden": "true",
            style: { width: fillWidth, opacity: starLayerOpacityFor(visualPct).toFixed(3) },
          }, starNodes));
        }
        var effortDots = [];
        for (var d = 0; d < levels.length; d += 1) {
          effortDots.push(h("span", {
            key: "dot-" + levels[d].id,
            className: "isl-dim-effort-dot",
          }));
        }
        trackChildren.push(h("div", {
          key: "dots",
          className: "isl-dim-effort-dots" + (singleEffort ? " is-single" : ""),
          "aria-hidden": "true",
        }, effortDots));
        if (!singleEffort) {
          trackChildren.push(h("div", {
            key: "knob",
            className: "isl-dim-knob",
            "aria-hidden": "true",
            style: { left: fillWidth },
          }));
        }
        var effortColor = effortColorFor(visualPct);
        return h("div", {
          className: "isl-dim-effort",
          "data-isl-dim-part": "effort",
        },
          h("div", { className: "isl-dim-effort-head" },
            h("span", { className: "isl-dim-effort-label" }, tt("menu.effort")),
            h("span", {
              className: "isl-dim-effort-value" + (effortColor === null ? "" : " is-tinted"),
              style: effortColor === null ? undefined : { color: effortColor },
            }, effortName === undefined ? "" : effortName)
          ),
          h("div", {
            ref: trackRef,
            className: "isl-dim-track",
            role: "slider",
            tabIndex: locked ? -1 : 0,
            "aria-label": tt("menu.effort"),
            "aria-valuemin": 0,
            "aria-valuemax": Math.max(0, levels.length - 1),
            "aria-valuenow": shownIndex,
            "aria-valuetext": levels.length > 0 ? levels[shownIndex].name : "",
            "aria-disabled": locked || busy || levels.length < 2 ? "true" : undefined,
            "data-single": singleEffort ? "true" : undefined,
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
        children.push(h("div", { className: "isl-dim-model-head", key: "model-row" },
          h("button", {
            type: "button",
            role: "menuitem",
            className: "isl-dim-row isl-dim-row-main",
            disabled: locked,
            onClick: function () { setPane("model"); setQuery(""); clearError(); },
          },
            h("span", { className: "isl-dim-row-label" }, tt("menu.label")),
            h("span", { className: "isl-dim-row-value" }, modelName),
            h("span", { className: "isl-dim-row-chevron", dangerouslySetInnerHTML: { __html: ICON_CHEVRON } })
          )
        ));
        if (current !== null && levels.length > 0) children.push(h(React.Fragment, { key: "effort" }, renderEffort()));
        if (teamMode !== undefined && teamMode !== null) {
          children.push(h("button", {
            key: "team",
            type: "button",
            role: "menuitem",
            className: "isl-dim-row",
            disabled: locked,
            onClick: function () { setPane("team"); setTeamConfirm(false); clearError(); },
          },
            h("span", { className: "isl-dim-row-label" }, tt("menu.team")),
            h("span", { className: "isl-dim-row-state" }, teamMode.enabled ? tt("team.on") : tt("team.off")),
            h("span", { className: "isl-dim-row-chevron", dangerouslySetInnerHTML: { __html: ICON_CHEVRON } })
          ));
        }
        if (error !== "") children.push(h("div", { key: "error", className: "isl-dim-error", role: "alert" }, error));
        return h("div", { className: "isl-dim-pane" }, children);
      }

      function renderModelOption(entry) {
        var selected = current !== null && current.provider === entry.provider && current.model === entry.model;
        return h("button", {
          key: entry.provider + "\u0000" + entry.model,
          type: "button",
          role: "menuitemradio",
          "aria-checked": selected ? "true" : "false",
          className: "isl-dim-option",
          disabled: locked || busy,
          onClick: function () { chooseModel(entry.provider, entry.model, true); },
        },
          h("span", { className: "isl-dim-option-name" }, entry.name)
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
        for (var b = 0; b < filteredGroups.length; b += 1) {
          var group = filteredGroups[b];
          content.push(h("div", { className: "isl-dim-group-name", key: "group-" + group.id }, group.name));
          for (var c = 0; c < group.models.length; c += 1) content.push(renderModelOption(group.models[c]));
        }
        if (content.length === 0) {
          content.push(h("div", { className: "isl-dim-empty", key: "empty" },
            state && state.status === "loading" ? tt("model.loading") : q !== "" ? tt("model.search.empty") : tt("model.empty")));
        }
        if (error !== "") content.push(h("div", { key: "error", className: "isl-dim-error", role: "alert" }, error));

        return h("div", { className: "isl-dim-pane", "data-isl-dim-pane": "model" },
          h("div", { className: "isl-dim-head" },
            renderIconButton(ICON_BACK, tt("model.back"), function () { setPane("root"); setQuery(""); clearError(); }),
            h("span", { className: "isl-dim-head-title" }, tt("model.title"))
          ),
          h("div", { className: "isl-dim-searchbox" },
            h("input", {
              ref: searchRef,
              className: "isl-dim-search",
              type: "text",
              value: query,
              placeholder: tt("model.search"),
              "aria-label": tt("model.search"),
              onChange: function (event) { setQuery(event.target.value); },
            }),
            query === "" ? null : h("button", {
              type: "button",
              className: "isl-dim-mini",
              "aria-label": tt("model.search.clear"),
              title: tt("model.search.clear"),
              onClick: function () { setQuery(""); if (searchRef.current) searchRef.current.focus(); },
              dangerouslySetInnerHTML: { __html: ICON_CLOSE },
            })
          ),
          h("div", { className: "isl-dim-scroll" }, content)
        );
      }

      function renderTeamPane() {
        var enabled = teamMode !== undefined && teamMode !== null && teamMode.enabled === true;
        var unavailable = !props.__getTeamApi || !props.__getTeamApi();
        var section = [];
        if (enabled && teamConfirm) {
          section.push(h("div", { className: "isl-dim-confirm", key: "confirm" },
            h("div", { className: "isl-dim-confirm-title" }, tt("team.confirm.title")),
            h("div", { className: "isl-dim-confirm-desc" }, tt("team.confirm.description")),
            h("div", { className: "isl-dim-confirm-actions" },
              h("button", { type: "button", className: "isl-dim-button", onClick: function () { setTeamConfirm(false); } }, tt("team.confirm.cancel")),
              h("button", { type: "button", className: "isl-dim-button", "data-primary": "true", onClick: function () { setTeamConfirm(false); applyTeam(false); }, disabled: teamPending || locked }, tt("team.confirm.confirm"))
            )
          ));
        }
        return h("div", { className: "isl-dim-pane", "data-isl-dim-pane": "team" },
          h("div", { className: "isl-dim-head" },
            renderIconButton(ICON_BACK, tt("model.back"), function () { setPane("root"); setTeamConfirm(false); clearError(); }),
            h("span", { className: "isl-dim-head-title" }, tt("menu.team"))
          ),
          h("div", { className: "isl-dim-team" },
            h("div", { className: "isl-dim-team-row" },
              h("span", { className: "isl-dim-team-label" }, tt("team.label")),
              h("button", {
                type: "button",
                role: "switch",
                className: "isl-dim-switch",
                "aria-checked": enabled ? "true" : "false",
                "aria-label": tt("team.label"),
                disabled: locked || teamPending || unavailable,
                onClick: function () { requestTeam(!enabled); },
              }, h("span", { className: "isl-dim-switch-knob", "aria-hidden": "true" }))
            ),
            h("p", { className: "isl-dim-team-desc" }, tt("team.description")),
            unavailable ? h("div", { className: "isl-dim-empty" }, tt("team.unavailable")) : null,
            section,
            error !== "" ? h("div", { className: "isl-dim-error", role: "alert" }, error) : null
          )
        );
      }

      var triggerEffortColor = effortColorFor(singleEffort ? 1 : committedPct);

      var trigger = h("button", {
        ref: triggerRef,
        type: "button",
        className: "isl-dim-trigger",
        "aria-haspopup": "menu",
        "aria-expanded": menuOpen,
        "aria-label": effortName === undefined
          ? tt("trigger.aria", { model: modelName })
          : tt("trigger.ariaEffort", { model: modelName, effort: effortName }),
        title: effortName === undefined ? modelName : modelName + " · " + effortName,
        disabled: locked || directory === null,
        onClick: onTriggerClick,
      },
        h("span", { className: "isl-dim-trigger-name" }, modelName),
        effortName === undefined ? null : h("span", {
          className: "isl-dim-trigger-effort" + (triggerEffortColor === null ? "" : " is-tinted"),
          style: triggerEffortColor === null ? undefined : { color: triggerEffortColor },
        }, effortName)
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
          className: "isl-dim-menu",
          role: "menu",
          tabIndex: -1,
          "aria-label": tt("menu.label"),
          "data-isl-dim-pane": pane,
          onKeyDown: onMenuKeyDown,
          style: menuStyle,
        }, pane === "model" ? renderModelPane() : pane === "team" ? renderTeamPane() : renderRootPane()), document.body);
      }

      return h("span", { className: "isl-dim-root", ref: rootRef }, trigger, menuUi);
    }

    /* ═══════════════════════ Islands UI integration ═══════════════════════ */

    /** Per-language lookup for the selector's own copy. */
    function pickerTranslator(lang) {
      var zh = String(lang || "en").toLowerCase().indexOf("zh") === 0;
      var table = zh ? TEXT.zh : TEXT.en;
      return function (key, vars) {
        var text = table[key];
        if (typeof text !== "string") text = TEXT.en[key];
        if (typeof text !== "string") text = key;
        if (vars) {
          text = text.replace(/\{(\w+)\}/g, function (match, name) {
            return vars[name] === undefined ? match : String(vars[name]);
          });
        }
        return text;
      };
    }

    /**
     * Slot occupant used by the Islands bundle. The slot passes the session
     * scope (sessionId, locked, useProjection, ...); this wrapper adds the
     * services the picker reads directly: the model directory and the
     * agent-team remote API.
     */
    function createModelPickerSlot(scope, getTeamApi) {
      return function ModelPickerSlot(props) {
        return h(ModelPicker, Object.assign({}, props, {
          __modelDirectories: scope.modelDirectories,
          __getTeamApi: getTeamApi || function () { return null; },
          __getConfigForms: function () {
            try { return typeof scope.get === "function" ? scope.get("configForms") : null; } catch (error) { return null; }
          },
        }));
      };
    }

    var selectorInternals = {
      CSS: CSS,
      TEXT: TEXT,
      PACKAGE_ID: PACKAGE_ID,
      NS: NS,
      EVENT_OPEN: EVENT_OPEN,
      KNOB_SIZE: KNOB_SIZE,
      TRACK_HEIGHT: TRACK_HEIGHT,
      catalogModels: catalogModels,
      levelsOf: levelsOf,
      modelOf: modelOf,
      effectiveEffortId: effectiveEffortId,
      indexOfLevel: indexOfLevel,
      pctFromIndex: pctFromIndex,
      indexFromPct: indexFromPct,
      energyFor: energyFor,
      fillColorFor: fillColorFor,
      fillBackgroundFor: fillBackgroundFor,
      effortColorFor: effortColorFor,
      makeTranslator: makeTranslator,
      pickerTranslator: pickerTranslator,
      createModelPickerSlot: createModelPickerSlot,
      setLocaleService: function (service) { localeService = service; },
      ModelPicker: ModelPicker,
      findCatalogEntry: findCatalogEntry,
    };
