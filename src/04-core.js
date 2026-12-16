/* 04-core.js — 段评核心引擎：同次附带 + 独立 API 自动/手动 + 楼层更多菜单 + 魔法棒入口 */
function makeDPCore({ win, doc, helper, api, prompts, onState = () => {}, onOpen = () => {}, onOpenSettings = () => {}, onNotice = () => {} }) {
  const { NS, SETTINGS_KEY, PROMPT_KEY, FILTER_ID, FILTER_SLOT } = DP_META;
  const SKIP = 'script,style,pre,code,textarea,button,input,select,option,iframe,svg,canvas,table,form,details:not([open]),summary,rdpc-data,think,thinking,analysis,reasoning,[hidden],[aria-hidden="true"],.rdpc-marker,.mes_reasoning,.mes_reasoning_details,.mes_reasoning_content,.mes_reasoning_header,.reasoning,.thoughts';
  const BLOCKS = new Set(['P', 'DIV', 'LI', 'BLOCKQUOTE', 'SECTION', 'ARTICLE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
  const AUX_PATTERN = '(^|\\r?\\n|>)[\\t ]*(?:<!--[\\t \\r\\n]*)?<rdpc-data\\b[^>]*(?:>|$)';
  const DISPLAY_PATTERN = String.raw`/(^|\r?\n|>)[\t ]*(?:<!--[\t \r\n]*)?<rdpc-data\b(?:[^>]*>(?:"(?:\\[\s\S]|[^"\\])*"|(?!<\/rdpc-data\s*>)[^"])*<\/rdpc-data\s*>(?:[\t \r\n]*-->)?|[^>]*>[\s\S]*?<\/rdpc-data\s*>(?:[\t \r\n]*-->)?|[\s\S]*$)/gi`;

  let live = false;
  let epoch = 0;
  let mainGenerating = false;
  let active = null;
  let currentIdentity = null;
  let observedChat = null;
  let observer = null;
  let renderTimer = 0;
  let finishTimer = 0;
  let autoApiTimer = 0;
  let settings = copySettings(DP_DEFAULTS);
  let saveQueue = Promise.resolve();
  let filterReady = false;
  let formatterSlot = null;
  let lastStatus = '段评已就绪';
  let lastProblem = '';
  let latestReceipt = null;
  let settingsRevision = 0;

  let apiAbort = null;
  let floorsTimer = 0;
  let lastAutoTriggeredKey = '';
  let apiJob = {
    running: false,
    floor: null,
    key: '',
    startedAt: 0,
    error: '',
    lastFloor: null,
    lastRaw: '',
    lastAt: 0,
  };

  const removers = [];
  const markers = new Set();

  const normal = value => String(value == null ? '' : value).replace(/[\u200b\u200c\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  const shortText = (value, max) => normal(typeof value === 'string' ? value : '').slice(0, max);
  const clamp = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Math.round(Number(value)))) : fallback;

  /**
   * 是否为「角色正文楼层」。
   * SillyTavern 的「隐藏消息」只是把 message.is_system 置为 true，正文仍是角色正文；
   * 真正的系统提示（帮助、/sys、旁白等）带有系统头像、系统名或 extra.type，需要排除。
   */
  function isNarrativeMessage(message) {
    if (!message || message.is_user) return false;
    if (message.extra?.type) return false;
    if (!message.is_system) return true;
    if (message.force_avatar) return false;
    if (message.name === 'SillyTavern System') return false;
    return true;
  }

  /** 真正的系统消息（非角色正文，也不是被隐藏的角色楼层） */
  function isTrueSystemMessage(message) {
    return Boolean(message?.is_system) && !isNarrativeMessage(message);
  }

  function hexColor(value, fallback) {
    if (typeof value !== 'string') return fallback;
    const color = value.trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(color)) return color;
    if (/^#[0-9a-f]{3}$/.test(color)) return '#' + Array.from(color.slice(1), ch => ch + ch).join('');
    return fallback;
  }

  function settingNumber(value, min, max, fallback) {
    if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return fallback;
    return clamp(value, min, max, fallback);
  }

  function optionalFloat(value, min, max) {
    if (value === null || value === undefined || value === '') return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return Math.max(min, Math.min(max, Math.round(n * 100) / 100));
  }

  function optionalInt(value, min, max) {
    if (value === null || value === undefined || value === '') return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function countRange(value, fallback) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...fallback };
    const integer = n => (typeof n === 'number' || (typeof n === 'string' && n.trim())) && Number.isInteger(Number(n));
    if (!integer(value.min) || !integer(value.max)) return { ...fallback };
    const min = Number(value.min), max = Number(value.max);
    return min >= 1 && max <= DP_COUNT_MAX && min <= max ? { min, max } : { ...fallback };
  }

  function checkedRange(value, label) {
    const parsed = countRange(value, { min: 0, max: 0 });
    if (!parsed.min) throw new Error(label + '请填写 1 至 ' + DP_COUNT_MAX + ' 之间的整数，最少不能大于最多');
    return parsed;
  }

  function panelPosition(value, fallback = null) {
    if (value === null) return null;
    if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback;
    if (typeof value.x !== 'number' || !Number.isFinite(value.x) || typeof value.y !== 'number' || !Number.isFinite(value.y)) return fallback;
    return { x: Math.max(0, Math.min(1, value.x)), y: Math.max(0, Math.min(1, value.y)) };
  }

  function panelSize(value, fallback = null) {
    if (value === null) return null;
    if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback;
    if (typeof value.width !== 'number' || !Number.isFinite(value.width) || typeof value.height !== 'number' || !Number.isFinite(value.height)) return fallback;
    return { width: clamp(value.width, 240, 1200, 480), height: clamp(value.height, 180, 1600, 520) };
  }

  function normalizePromptBlocks(raw) {
    const known = new Map(DP_DEFAULT_PROMPT_BLOCKS.map(b => [b.id, b]));
    const out = [];
    const seen = new Set();
    if (Array.isArray(raw)) {
      for (const item of raw) {
        if (!item || !known.has(item.id) || seen.has(item.id)) continue;
        const def = known.get(item.id);
        const role = item.id === 'prefill'
          ? 'assistant'
          : (item.role === 'system' || item.role === 'user' ? item.role : def.role);
        out.push({
          id: def.id,
          label: def.label,
          role,
          enabled: item.id === 'input' || item.id === 'core' ? true : item.enabled !== false,
        });
        seen.add(def.id);
      }
    }
    for (const def of DP_DEFAULT_PROMPT_BLOCKS) {
      if (!seen.has(def.id)) out.push({ ...def });
    }
    return out;
  }

  function normalizePromptPresets(raw) {
    const out = [];
    const seen = new Set();
    if (Array.isArray(raw)) {
      for (const item of raw) {
        if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !item.id.trim()) continue;
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        out.push({
          id: item.id.trim(),
          name: String(item.name || '未命名预设').trim().slice(0, 24) || '未命名预设',
          builtin: Boolean(item.builtin),
          apiPrompt: typeof item.apiPrompt === 'string' ? item.apiPrompt : DP_DEFAULT_API_PROMPT,
          samePrompt: typeof item.samePrompt === 'string' ? item.samePrompt : DP_DEFAULT_SAME_PROMPT,
          jailbreak: typeof item.jailbreak === 'string' ? item.jailbreak : '',
          prefill: typeof item.prefill === 'string' ? item.prefill : '',
        });
      }
    }
    if (!out.length) {
      return DP_DEFAULT_PRESETS.map(p => ({ ...p }));
    }
    return out;
  }

  function copySettings(value) {
    return {
      ...value,
      pointRange: { ...(value.pointRange || DP_DEFAULTS.pointRange) },
      commentRange: { ...(value.commentRange || DP_DEFAULTS.commentRange) },
      customColors: { ...(value.customColors || DP_DEFAULT_COLORS) },
      panelPosition: value.panelPosition ? { ...value.panelPosition } : null,
      panelSize: value.panelSize ? { ...value.panelSize } : null,
      promptBlocks: (value.promptBlocks || DP_DEFAULT_PROMPT_BLOCKS).map(b => ({ ...b })),
      promptPresets: (value.promptPresets || DP_DEFAULT_PRESETS).map(p => ({ ...p })),
    };
  }

  function hash(value) {
    const text = String(value);
    let a = 2166136261, b = 5381;
    for (let i = 0; i < text.length; i++) {
      a = Math.imul(a ^ text.charCodeAt(i), 16777619);
      b = Math.imul(b, 33) ^ text.charCodeAt(i);
    }
    return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36) + '-' + text.length.toString(36);
  }

  function context() {
    const st = win.SillyTavern || helper?.SillyTavern;
    if (!st || typeof st.getContext !== 'function') throw new Error('未找到 SillyTavern 上下文，请将脚本导入酒馆助手全局脚本库');
    return st.getContext();
  }

  function identity(ctx) {
    const id = ctx.chatId ?? (typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : null);
    if (id === undefined || id === null || id === '' || !Array.isArray(ctx.chat) || !ctx.chatMetadata) return null;
    const owner = ctx.groupId != null && ctx.groupId !== ''
      ? 'group:' + String(ctx.groupId)
      : 'character:' + String(ctx.characters?.[ctx.characterId]?.avatar ?? ctx.characterId ?? '');
    return owner + '|chat:' + String(id);
  }

  function settingsFor(ctx) {
    const saved = ctx.extensionSettings?.[SETTINGS_KEY] || {};
    const currentAppearance = Number(saved.appearanceRevision) >= DP_APPEARANCE_REVISION;
    const theme = currentAppearance && DP_THEME_SET.has(saved.theme) ? saved.theme : DP_DEFAULTS.theme;
    const legacyPoints = saved.maxPoints == null ? DP_DEFAULTS.pointRange : { min: 1, max: settingNumber(saved.maxPoints, 1, 6, 3) };
    const legacyComments = saved.commentsPerPoint == null ? DP_DEFAULTS.commentRange : { min: 3, max: settingNumber(saved.commentsPerPoint, 3, 8, 4) };
    const presets = normalizePromptPresets(saved.promptPresets);
    const activePresetId = presets.some(p => p.id === saved.activePresetId) ? saved.activePresetId : presets[0].id;
    return {
      mode: DP_MODE_SET.has(saved.mode) ? saved.mode : DP_DEFAULTS.mode,
      channelKey: typeof saved.channelKey === 'string' ? saved.channelKey : '',
      model: typeof saved.model === 'string' ? saved.model : '',
      overrideTemp: optionalFloat(saved.overrideTemp, 0, 2),
      overrideMaxTokens: optionalInt(saved.overrideMaxTokens, 256, 32768),
      stream: saved.stream !== false,
      prefill: saved.prefill !== false,
      contextFloors: settingNumber(saved.contextFloors, 0, 10, DP_DEFAULTS.contextFloors),
      includeWorldInfo: saved.includeWorldInfo === true,
      historySource: saved.historySource === 'baibai' ? 'baibai' : 'floors',
      reuseBaibaiStripTags: saved.reuseBaibaiStripTags !== false,
      customStripTags: typeof saved.customStripTags === 'string' ? saved.customStripTags : '',
      activePresetId,
      promptPresets: presets,
      promptBlocks: normalizePromptBlocks(saved.promptBlocks),
      pointRange: countRange(saved.pointRange, legacyPoints),
      commentRange: countRange(saved.commentRange, legacyComments),
      markerScale: clamp(saved.markerScale, 55, 75, DP_DEFAULTS.markerScale),
      theme,
      glassBlur: settingNumber(saved.glassBlur, 0, 40, DP_DEFAULTS.glassBlur),
      glassEnabled: currentAppearance && (theme === 'glass' || saved.glassEnabled === true),
      customColors: Object.fromEntries(DP_COLOR_KEYS.map(key => [
        key,
        hexColor(saved.customColors?.[key], key === 'reply' ? hexColor(saved.customColors?.soft, DP_DEFAULT_COLORS.reply) : DP_DEFAULT_COLORS[key]),
      ])),
      appearanceRevision: DP_APPEARANCE_REVISION,
      panelScale: settingNumber(saved.panelScale, 60, 140, DP_DEFAULTS.panelScale),
      panelPosition: panelPosition(saved.panelPosition),
      panelSize: panelSize(saved.panelSize),
    };
  }

  function storeFor(ctx, create = false) {
    if (!ctx.chatMetadata) return null;
    let store = ctx.chatMetadata[NS];
    if ((!store || store.version !== 1 || !store.records || typeof store.records !== 'object' || Array.isArray(store.records)) && create) {
      store = { version: 1, records: {} };
      ctx.chatMetadata[NS] = store;
    }
    return store && store.version === 1 && store.records && typeof store.records === 'object' && !Array.isArray(store.records) ? store : null;
  }

  function messagesFor(ctx) {
    const occurrences = new Map();
    return ctx.chat.map((message, index) => {
      const raw = typeof message?.mes === 'string' ? message.mes : '';
      const stamp = String(message?.send_date || '');
      const fallback = stamp ? '' : String(message?.swipes?.[0] || raw);
      const base = [message?.is_user ? 'user' : 'assistant', message?.name || '', stamp, fallback].join('\u001f');
      const number = occurrences.get(base) || 0;
      occurrences.set(base, number + 1);
      return { message, index, raw, sourceId: hash(base) + ':' + number, bodyHash: hash(raw) };
    });
  }

  function snapshotFor(ctx, entry) {
    return { chatId: identity(ctx), epoch, sourceId: entry.sourceId, bodyHash: entry.bodyHash, index: entry.index, key: entry.sourceId + '/' + entry.bodyHash };
  }

  function valid(snapshot) {
    if (!live || !snapshot.chatId || snapshot.epoch !== epoch) return null;
    const ctx = context();
    if (identity(ctx) !== snapshot.chatId) return null;
    const entry = messagesFor(ctx).find(item => item.sourceId === snapshot.sourceId);
    return entry && entry.bodyHash === snapshot.bodyHash ? { ctx, entry } : null;
  }

  function notify(message, error = false) {
    try { onNotice(message, error); } catch (_) {}
  }

  function modeLabel(mode) {
    if (mode === 'api-auto') return '独立自动';
    if (mode === 'api-manual') return '独立手动';
    return '同次附带';
  }

  function rangeSummary(options) {
    return options.pointRange.min + '–' + options.pointRange.max + '处段评，每处' + options.commentRange.min + '–' + options.commentRange.max + '条主评';
  }

  function statusText() {
    const lines = ['模式：' + modeLabel(settings.mode) + ' · ' + rangeSummary(settings)];
    if (apiJob.running) {
      lines.push('正在为第 ' + apiJob.floor + ' 楼生成段评…');
    } else if (apiJob.error) {
      lines.push('上次失败：' + apiJob.error);
    } else if (lastStatus) {
      lines.push(lastStatus);
    }
    return lines.join('\n');
  }

  function state(status, extra = {}) {
    if (typeof status === 'string' && status) lastStatus = status;
    try {
      onState({
        busy: mainGenerating || apiJob.running,
        visible: live,
        status: statusText(),
        apiJob: { ...apiJob },
        ...extra,
      });
    } catch (_) {}
  }

  function clearPrompt(ctx = context()) {
    if (ctx.extensionPrompts && Object.prototype.hasOwnProperty.call(ctx.extensionPrompts, PROMPT_KEY)) delete ctx.extensionPrompts[PROMPT_KEY];
    else if (typeof ctx.setExtensionPrompt === 'function') ctx.setExtensionPrompt(PROMPT_KEY, '', 1, 0, false, 0);
  }

  function stopGeneration(silent = false) {
    if (apiAbort) {
      try { apiAbort.abort(); } catch (_) {}
      apiAbort = null;
    }
    if (apiJob.running) {
      apiJob.running = false;
      apiJob.error = '';
      if (!silent) {
        lastStatus = '已停止生成';
        notify('已停止当前段评生成');
      }
      state();
    }
  }

  function refreshChat() {
    const ctx = context();
    const next = identity(ctx);
    if (next !== currentIdentity) {
      epoch++;
      currentIdentity = next;
      active = null;
      latestReceipt = null;
      mainGenerating = false;
      lastAutoTriggeredKey = '';
      stopGeneration(true);
      clearPrompt(ctx);
      eraseMarkers();
      state('', { close: true });
    }
    return ctx;
  }

  /** 移除独立的 <rdpc-data> 附加块 */
  function splitAuxiliary(value) {
    const raw = typeof value === 'string' ? value : '';
    const starts = new RegExp(AUX_PATTERN, 'gi');
    const payloads = [];
    let body = '', cursor = 0, found = false, incomplete = false, match;
    while ((match = starts.exec(raw))) {
      const start = match.index + match[1].length;
      const openingEnd = match.index + match[0].length;
      let closed = null, firstClosing = null, quoted = false, escaped = false;
      for (let i = openingEnd; i < raw.length; i++) {
        if (raw[i] === '<') {
          const tag = /^<\/rdpc-data\s*>/i.exec(raw.slice(i));
          if (tag) {
            const candidate = { index: i, length: tag[0].length };
            if (!firstClosing) firstClosing = candidate;
            if (!quoted) { closed = candidate; break; }
          }
        }
        if (escaped) { escaped = false; continue; }
        if (quoted && raw[i] === '\\') { escaped = true; continue; }
        if (raw[i] === '"') quoted = !quoted;
      }
      if (!closed) closed = firstClosing;
      found = true;
      body += raw.slice(cursor, start);
      if (!closed) { incomplete = true; cursor = raw.length; break; }
      payloads.push(raw.slice(openingEnd, closed.index).trim());
      cursor = closed.index + closed.length;
      if (match[0].includes('<!--')) {
        const commentEnd = /^[\t \r\n]*-->/.exec(raw.slice(cursor));
        if (commentEnd) cursor += commentEnd[0].length;
      }
      starts.lastIndex = cursor;
    }
    body += raw.slice(cursor);
    return { body, found, payload: payloads[payloads.length - 1] ?? null, payloads, complete: payloads.length > 0, incomplete };
  }

  function hideAuxiliary(value) {
    if (typeof value !== 'string') return value;
    return splitAuxiliary(value).body;
  }

  function removeTemporaryRegex(ctx) {
    if (Array.isArray(ctx.extensionSettings?.regex)) ctx.extensionSettings.regex = ctx.extensionSettings.regex.filter(rule => rule?.id !== FILTER_ID);
  }

  function installDisplayFilter(ctx) {
    const formatter = ctx.messageFormatter;
    if (formatter && typeof formatter.addHook === 'function' && formatter.stage?.BEFORE_REGEX !== undefined) {
      removeTemporaryRegex(ctx);
      let slot = win[FILTER_SLOT];
      if (!slot || slot.formatter !== formatter) {
        slot = { formatter, clean: null };
        const current = slot;
        formatter.addHook((text, info) => {
          if (!current.clean || info.isUser || info.isSystem || info.isReasoning) return text;
          return current.clean(text);
        }, { stage: formatter.stage.BEFORE_REGEX, order: formatter.order?.EARLIEST ?? 0 });
        win[FILTER_SLOT] = slot;
      }
      formatterSlot = slot;
      slot.clean = hideAuxiliary;
      return true;
    }
    if (!ctx.extensionSettings || ctx.extensionSettings.disabledExtensions?.includes('regex')) return false;
    const rules = Array.isArray(ctx.extensionSettings.regex) ? ctx.extensionSettings.regex : [];
    const retained = rules.filter(rule => rule?.id !== FILTER_ID);
    ctx.extensionSettings.regex = [{
      id: FILTER_ID, scriptName: '段评 · 隐藏同次回复附加数据', findRegex: DISPLAY_PATTERN, replaceString: '$1', trimStrings: [],
      placement: [2], disabled: false, markdownOnly: true, promptOnly: true, runOnEdit: true, substituteRegex: 0,
      minDepth: null, maxDepth: null,
    }, ...retained];
    return true;
  }

  /** 从独立 API 或同次回复中容错提取 JSON 字符串 */
  function extractJsonPayload(raw) {
    let text = String(raw || '').trim();
    if (!text) return '';
    // 剥离思考块
    text = text.replace(/<(?:think|thinking|thought|reasoning|analysis)\b[^>]*>[\s\S]*?<\/(?:think|thinking|thought|reasoning|analysis)\s*>/gi, '').trim();
    // 兼容 <rdpc-data> 包裹
    const aux = splitAuxiliary(text);
    if (aux.payload) text = aux.payload;
    // 剥离 markdown 代码围栏
    const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence && fence[1]) text = fence[1].trim();
    else text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    // 截取最外层 JSON 对象
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return text.slice(firstBrace, lastBrace + 1);
    }
    return text;
  }

  function parsePayload(raw, limits = null) {
    if (typeof raw !== 'string' || raw.length > 200000) throw new Error('段评数据不完整或过长');
    const pointsLimit = countRange(limits?.pointRange, { min: 1, max: DP_COUNT_MAX }).max;
    const commentsLimit = countRange(limits?.commentRange, { min: 1, max: DP_COUNT_MAX }).max;
    const text = extractJsonPayload(raw);
    let object;
    try { object = JSON.parse(text); } catch (_) { throw new Error('返回内容不是有效 JSON'); }
    if (!object || !Array.isArray(object.paragraphs)) throw new Error('返回内容缺少 paragraphs 列表');
    const used = new Set();
    const usedNames = new Set();
    const fallbackNames = ['阿困', '退堂鼓十级选手', '碗先别收', '橘子汽水', '嘴硬医保报销吗', '小周', '夜宵还没来', '已读但乱回', '芋泥', '被窝驻外大使', '这个班非上不可吗', '饭饭', '装死但在线', '三点半', '别管我我有病假', '咕咕'];
    function readerName(value) {
      const proposed = shortText(value, 28);
      if (proposed && !/^(?:路过的读者|读者|网友|用户|路人)[\d一二三四五六七八九十号\s]*$/.test(proposed)) {
        usedNames.add(proposed);
        return proposed;
      }
      const available = fallbackNames.find(name => !usedNames.has(name)) || '前排第' + (usedNames.size + 1) + '颗瓜子';
      usedNames.add(available);
      return available;
    }
    const result = [];
    for (const item of object.paragraphs) {
      if (result.length >= pointsLimit) break;
      if (!item || typeof item.quote !== 'string' || item.quote.length > 5000 || !Array.isArray(item.comments)) continue;
      const quote = normal(item.quote);
      const occurrence = Number.isInteger(item.occurrence) && item.occurrence >= 1 && item.occurrence <= 100 ? item.occurrence : null;
      if (!quote || quote.length < 2) continue;
      const anchorKey = quote + '\u001f' + (occurrence ?? 'unique');
      if (used.has(anchorKey)) continue;
      const comments = [];
      for (const comment of item.comments) {
        if (comments.length >= commentsLimit) break;
        const ctext = shortText(comment?.text, 280);
        if (!ctext) continue;
        const id = 'c-' + hash(anchorKey + '|' + comments.length + '|' + ctext);
        const name = readerName(comment.name);
        const replies = (Array.isArray(comment.replies) ? comment.replies : []).slice(0, 3).map((reply, replyIndex) => {
          const replyText = shortText(reply?.text, 220);
          return {
            id: 'r-' + hash(id + '|' + replyIndex + '|' + replyText),
            name: readerName(reply?.name), text: replyText,
            likes: clamp(reply?.likes, 0, 99999, 0), downvotes: clamp(reply?.downvotes, 0, 99999, 0),
            liked: false, disliked: false, vote: 0,
          };
        }).filter(reply => reply.text);
        comments.push({
          id, name, text: ctext,
          likes: clamp(comment.likes, 0, 99999, 0), downvotes: clamp(comment.downvotes, 0, 99999, 0),
          liked: false, disliked: false, vote: 0, replies,
        });
      }
      if (!comments.length) continue;
      comments.sort((a, b) => b.likes - a.likes);
      result.push({ id: 'q-' + hash(anchorKey), text: quote, quote, occurrence, heat: clamp(item.heat, comments.length, 9999, comments.length), comments });
      used.add(anchorKey);
    }
    return result;
  }

  function generationFor(index, entry, ctx) {
    if (!active?.injected || active.chatId !== identity(ctx)) return null;
    if (active.receivedIndexes.has(index) || index >= active.initialLength) return active;
    return index === active.initialLength - 1 && active.initialBodies.get(entry.sourceId) !== entry.bodyHash ? active : null;
  }

  function receiptFor(paragraphs, options = null) {
    const counts = paragraphs.map(paragraph => paragraph.comments.filter(comment => !comment.own).length);
    const issues = [];
    if (options && paragraphs.length < options.pointRange.min) issues.push('段评点数低于下限 ' + options.pointRange.min);
    if (options && counts.some(count => count < options.commentRange.min)) issues.push('部分主评低于下限 ' + options.commentRange.min);
    return { points: paragraphs.length, comments: counts, issues };
  }

  function receiptText(receipt, located = null) {
    const counts = receipt.comments.length ? receipt.comments.join('/') : '0';
    let text = '已收取 ' + receipt.points + ' 处段评，主评 ' + counts + ' 条';
    if (located !== null) text += ' · 定位 ' + located + ' 处气泡';
    if (receipt.issues.length) text += '\n' + receipt.issues.join('；');
    return text;
  }

  function keepOwnComments(next, previous) {
    if (!previous || !Array.isArray(previous.paragraphs)) return next;
    function sameComment(list, old) {
      const exact = list.find(item => item.id === old.id && item.text === old.text) ||
        list.find(item => item.name === old.name && item.text === old.text);
      if (exact) return exact;
      const matches = list.filter(item => item.text === old.text);
      return matches.length === 1 ? matches[0] : null;
    }
    function preserveVotes(target, old) {
      target.likes = clamp(old.likes, 0, 99999, target.likes || 0);
      target.downvotes = clamp(old.downvotes, 0, 99999, 0);
      target.liked = old.liked === true || old.liked === 1 || old.liked === 'true';
      target.disliked = !target.liked && (old.disliked === true || old.disliked === 1 || old.disliked === 'true');
      target.vote = target.liked ? 1 : target.disliked ? -1 : 0;
    }
    for (const old of previous.paragraphs) {
      const own = (old.comments || []).filter(comment => comment.own === true);
      let target = next.find(paragraph => paragraph.id === old.id && normal(paragraph.quote || paragraph.text) === normal(old.quote || old.text));
      if (!target) {
        const sameText = next.filter(paragraph => paragraph.text === old.text);
        if (sameText.length === 1 && (old.occurrence == null || sameText[0].occurrence == null || old.occurrence === sameText[0].occurrence)) target = sameText[0];
      }
      if (!target) {
        const quote = normal(old.quote || old.text);
        const matches = next.filter(paragraph => {
          if (old.occurrence != null && paragraph.occurrence != null && old.occurrence !== paragraph.occurrence) return false;
          const candidate = normal(paragraph.quote || paragraph.text);
          return quote.length >= 8 && candidate.length >= 8 && (quote.includes(candidate) || candidate.includes(quote));
        });
        if (matches.length === 1) target = matches[0];
      }
      if (!target && own.length) {
        target = { ...old, comments: [], heat: 0 };
        next.push(target);
      }
      if (!target) continue;
      for (const prior of old.comments || []) {
        const current = sameComment(target.comments, prior);
        if (!current) continue;
        preserveVotes(current, prior);
        for (const reply of prior.replies || []) {
          const matching = sameComment(current.replies || [], reply);
          if (matching) {
            if (typeof reply.id === 'string' && reply.id) matching.id = reply.id;
            preserveVotes(matching, reply);
          } else if (reply.own) {
            if (!Array.isArray(current.replies)) current.replies = [];
            current.replies.push(reply);
          }
        }
      }
      const existing = new Set(target.comments.map(comment => comment.id));
      const added = own.filter(comment => !existing.has(comment.id));
      target.comments.push(...added);
      target.heat = Math.max(target.heat + added.length, target.comments.length);
    }
    return next;
  }

  function cleanField(owner, key) {
    if (!owner || typeof owner[key] !== 'string') return null;
    const result = splitAuxiliary(owner[key]);
    if (result.found) owner[key] = result.body;
    return result.found ? result : null;
  }

  function consumeMessage(ctx, index, { quiet = false, rerender = true } = {}) {
    const message = ctx.chat[index];
    if (!message || !isNarrativeMessage(message)) return { changed: false, record: null };
    const parts = [];
    const primary = cleanField(message, 'mes');
    if (primary) parts.push(primary);
    const display = cleanField(message.extra, 'display_text');
    if (display) parts.push(display);
    const swipeId = Number.isInteger(message.swipe_id) ? message.swipe_id : 0;
    if (Array.isArray(message.swipes) && typeof message.swipes[swipeId] === 'string') {
      const swipe = cleanField(message.swipes, swipeId);
      if (swipe) parts.push(swipe);
      if (primary) message.swipes[swipeId] = message.mes;
    }
    const swipeDisplay = cleanField(message.swipe_info?.[swipeId]?.extra, 'display_text');
    if (swipeDisplay) parts.push(swipeDisplay);
    if (!parts.length) return { changed: false, record: null };
    let record = null;
    const payloads = parts.flatMap(part => part.payloads || []);
    const entry = messagesFor(ctx)[index];
    const snapshot = entry && snapshotFor(ctx, entry);
    const generation = entry && generationFor(index, entry, ctx);
    if (!quiet || generation) latestReceipt = null;
    if (payloads.length && snapshot?.chatId) {
      let lastError = null;
      for (const payload of payloads.slice().reverse()) {
        try {
          const generated = parsePayload(payload, generation?.options);
          const receipt = receiptFor(generated, generation?.options);
          const store = storeFor(ctx, true);
          const previous = store.records[snapshot.key];
          record = {
            version: 1, key: snapshot.key, chatId: snapshot.chatId, sourceId: snapshot.sourceId,
            bodyHash: snapshot.bodyHash, createdAt: Date.now(), mode: 'same-response', receipt,
            requestedRanges: generation ? { pointRange: { ...generation.options.pointRange }, commentRange: { ...generation.options.commentRange } } : null,
            paragraphs: keepOwnComments(generated, previous),
          };
          store.records[snapshot.key] = record;
          notifyFloorsChanged();
          if (!quiet || generation) {
            latestReceipt = { key: snapshot.key, chatId: snapshot.chatId, receipt, located: null };
            state(receiptText(receipt));
          }
          break;
        } catch (error) { lastError = error; }
      }
      if (!record && lastError) {
        lastProblem = lastError.message;
        state(lastProblem);
        if (!quiet) notify(lastProblem, true);
      }
    } else if (!quiet && parts.some(part => !part.complete)) {
      lastProblem = '段评数据未完整输出，正文已保留';
      state(lastProblem); notify(lastProblem);
    }
    if (generation) {
      generation.sawData = true;
      if (record) generation.points += record.receipt.points;
    }
    if (rerender && typeof ctx.updateMessageBlock === 'function' && doc.querySelector('.mes[mesid="' + index + '"]')) {
      ctx.updateMessageBlock(index, message);
    }
    return { changed: true, record, snapshot };
  }

  function consumeAll(ctx, options = {}) {
    let changed = false;
    for (let i = 0; i < ctx.chat.length; i++) if (consumeMessage(ctx, i, options).changed) changed = true;
    return changed;
  }

  function enqueueMetadataSave(chatId = currentIdentity) {
    const capturedEpoch = epoch;
    const operation = saveQueue.catch(() => {}).then(async () => {
      if (!live || capturedEpoch !== epoch) return false;
      const ctx = context();
      if (!chatId || identity(ctx) !== chatId) return false;
      if (typeof ctx.saveMetadata !== 'function') throw new Error('当前酒馆缺少聊天数据保存接口');
      await ctx.saveMetadata();
      return true;
    });
    saveQueue = operation;
    return operation;
  }

  function queueSave(snapshot, record) {
    const operation = saveQueue.catch(() => {}).then(async () => {
      const target = valid(snapshot);
      if (!target || storeFor(target.ctx)?.records[snapshot.key] !== record) return false;
      if (typeof target.ctx.saveMetadata !== 'function') throw new Error('当前酒馆缺少聊天数据保存接口');
      await target.ctx.saveMetadata();
      return true;
    });
    saveQueue = operation;
    return operation;
  }

  /** 收集某楼之前 N 条已清洗的历史上下文 */
  function collectHistoryFloors(ctx, targetIndex, limit) {
    if (!limit || limit <= 0) return [];
    const list = [];
    for (let i = targetIndex - 1; i >= 0 && list.length < limit; i--) {
      const msg = ctx.chat[i];
      if (!msg || isTrueSystemMessage(msg)) continue;
      const cleaned = api.cleanStoryText(msg.mes, settings, ctx);
      if (!cleaned) continue;
      list.push({ floor: i, speaker: msg.name || (msg.is_user ? '用户' : '角色'), text: cleaned });
    }
    return list.reverse();
  }

  /** 收集 [fromIndex, targetIndex) 范围内已清洗的楼层原文（最多 maxCount 条，取最新） */
  function collectFloorRange(ctx, fromIndex, targetIndex, maxCount = 10) {
    const start = Math.max(0, Number(fromIndex) || 0);
    const list = [];
    for (let i = targetIndex - 1; i >= start && list.length < maxCount; i--) {
      const msg = ctx.chat[i];
      if (!msg || isTrueSystemMessage(msg)) continue;
      const cleaned = api.cleanStoryText(msg.mes, settings, ctx);
      if (!cleaned) continue;
      list.push({ floor: i, speaker: msg.name || (msg.is_user ? '用户' : '角色'), text: cleaned });
    }
    return list.reverse();
  }

  /** 按设置收集前文：楼层正文，或柏宝书全量摘要 + 尾部未摘要楼层原文补齐 */
  function collectHistory(ctx, targetIndex) {
    if (settings.historySource === 'baibai' && api.baibaiAvailable()) {
      const bb = api.getBaibaiHistory(targetIndex);
      if (bb.text) {
        let tailFloors = [];
        if (bb.lastCoveredFloor >= 0 && bb.lastCoveredFloor < targetIndex - 1) {
          // 补齐最后一条摘要之后到目标楼之间的所有未摘要楼层
          tailFloors = collectFloorRange(ctx, bb.lastCoveredFloor + 1, targetIndex, 10);
        } else if (bb.missingAiFloors.length) {
          // 若节点未暴露结束楼号，仅补目标楼之前末尾连续未摘要的 AI 楼层及期间消息
          const missingSet = new Set(bb.missingAiFloors);
          let tailStart = targetIndex;
          for (let i = targetIndex - 1; i >= 0; i--) {
            const msg = ctx.chat[i];
            if (!msg || isTrueSystemMessage(msg)) continue;
            if (!msg.is_user) {
              if (missingSet.has(i)) tailStart = i;
              else break;
            } else if (tailStart < targetIndex) {
              tailStart = i;
            }
          }
          if (tailStart < targetIndex) tailFloors = collectFloorRange(ctx, tailStart, targetIndex, 10);
        }
        return { floors: tailFloors, text: bb.text };
      }
    }
    if (!settings.contextFloors || settings.contextFloors <= 0) return { floors: [], text: '' };
    return { floors: collectHistoryFloors(ctx, targetIndex, settings.contextFloors), text: '' };
  }

  /** 独立 API 为指定楼层生成段评 */
  async function generateForFloor(index, { force = false, quiet = false } = {}) {
    if (!live) return null;
    const ctx = refreshChat();
    const entries = messagesFor(ctx);
    const numeric = Number(index);
    const entry = Number.isInteger(numeric) ? entries[numeric] : null;
    if (!entry || !isNarrativeMessage(entry.message)) {
      if (!quiet) notify('请选择一条有效的角色正文楼层', true);
      return null;
    }

    const snap = snapshotFor(ctx, entry);
    if (!snap.chatId) {
      if (!quiet) notify('请先进入聊天后再生成段评', true);
      return null;
    }

    const existing = storeFor(ctx)?.records[snap.key];
    if (existing && !force) return existing;

    settings = settingsFor(ctx);
    const channel = api.resolveActiveChannel(settings, ctx);
    if (!channel) {
      const msg = '未检测到可用接口，请先在接口页同步柏宝书渠道或配置自定义接口';
      apiJob = { ...apiJob, running: false, error: msg, lastFloor: numeric };
      state(msg);
      if (!quiet) notify(msg, true);
      return null;
    }

    const targetText = api.cleanStoryText(entry.raw, settings, ctx);
    if (!targetText || targetText.length < 4) {
      if (!quiet) notify('该楼正文过短，无法生成段评', true);
      return null;
    }

    if (apiJob.running) {
      stopGeneration(true);
    }

    const capturedEpoch = epoch;
    const AbortCtor = win.AbortController || AbortController;
    const controller = new AbortCtor();
    apiAbort = controller;
    apiJob = {
      running: true,
      floor: numeric,
      key: snap.key,
      startedAt: Date.now(),
      error: '',
      lastFloor: numeric,
      lastRaw: '',
      lastAt: 0,
    };
    state('正在为第 ' + numeric + ' 楼生成段评');

    try {
      const hist = collectHistory(ctx, numeric);
      const historyFloors = hist.floors, historyText = hist.text;
      let worldInfo = '';
      if (settings.includeWorldInfo) {
        const scanTexts = [...(historyText ? [historyText] : []), ...historyFloors.map(h => h.text), targetText];
        worldInfo = await api.collectActiveWorldInfo(ctx, scanTexts);
      }
      if (controller.signal.aborted || !live || capturedEpoch !== epoch) return null;

      const { messages, prefillText } = prompts.buildApiMessages(settings, { worldInfo, historyFloors, historyText, targetText }, ctx);
      let rawOutput = await api.requestCompletion(channel, messages, { signal: controller.signal });
      if (controller.signal.aborted || !live || capturedEpoch !== epoch) return null;

      if (prefillText && channel.prefill !== false && !rawOutput.trim().startsWith(prefillText)) {
        rawOutput = prefillText + rawOutput;
      }
      apiJob.lastRaw = rawOutput;

      const generated = parsePayload(rawOutput, settings);
      if (!generated.length) throw new Error('未能解析出有效段评段落');

      const freshTarget = valid(snap);
      if (!freshTarget) throw new Error('正文或聊天已变更，本次结果已丢弃');

      const store = storeFor(freshTarget.ctx, true);
      const previous = store.records[snap.key];
      const receipt = receiptFor(generated, settings);
      const record = {
        version: 1,
        key: snap.key,
        chatId: snap.chatId,
        sourceId: snap.sourceId,
        bodyHash: snap.bodyHash,
        createdAt: Date.now(),
        mode: 'independent-api',
        channelName: channel.name,
        receipt,
        requestedRanges: { pointRange: { ...settings.pointRange }, commentRange: { ...settings.commentRange } },
        paragraphs: keepOwnComments(generated, previous),
      };
      store.records[snap.key] = record;
      latestReceipt = { key: snap.key, chatId: snap.chatId, receipt, located: null };
      notifyFloorsChanged();

      apiJob.running = false;
      apiJob.error = '';
      apiJob.lastAt = Date.now();
      apiAbort = null;

      await enqueueMetadataSave(snap.chatId);
      scheduleRender();
      state(receiptText(receipt));
      if (!quiet) notify('第 ' + numeric + ' 楼段评已生成');
      return record;
    } catch (err) {
      if (controller.signal.aborted) return null;
      const msg = err?.message || '独立接口生成失败';
      apiJob.running = false;
      apiJob.error = msg;
      apiJob.lastAt = Date.now();
      apiAbort = null;
      state(msg);
      if (!quiet) notify('第 ' + numeric + ' 楼段评失败：' + msg, true);
      return null;
    }
  }

  /** 列出所有角色正文楼层（供设置面板手动指定楼层） */
  function listAiFloors() {
    const ctx = refreshChat();
    const store = storeFor(ctx, false);
    return messagesFor(ctx)
      .filter(entry => isNarrativeMessage(entry.message))
      .map(entry => {
        const snap = snapshotFor(ctx, entry);
        const record = store?.records?.[snap.key];
        const plain = String(entry.raw || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        return {
          index: entry.index,
          name: entry.message.name || '',
          preview: plain.slice(0, 40),
          hidden: Boolean(entry.message.is_system),
          hasRecord: Boolean(record?.paragraphs?.length),
        };
      });
  }

  /** 对外只读快照：当前聊天全部楼层的段评状态（供其它插件查询/标识） */
  function floorsSnapshot() {
    if (!live) return { chatId: null, floors: [] };
    const ctx = context();
    const store = storeFor(ctx, false);
    const floors = messagesFor(ctx).map(entry => {
      const snap = snapshotFor(ctx, entry);
      const record = store?.records?.[snap.key];
      const paragraphs = Array.isArray(record?.paragraphs) ? record.paragraphs : [];
      let commentCount = 0, heat = 0;
      for (const paragraph of paragraphs) {
        commentCount += Array.isArray(paragraph.comments) ? paragraph.comments.length : 0;
        heat += Number(paragraph.heat) || 0;
      }
      return {
        index: entry.index,
        role: entry.message.is_user ? 'user' : isNarrativeMessage(entry.message) ? 'assistant' : 'system',
        hidden: Boolean(entry.message.is_system) && isNarrativeMessage(entry.message),
        hasComments: paragraphs.length > 0,
        paragraphCount: paragraphs.length,
        commentCount,
        heat,
        mode: typeof record?.mode === 'string' ? record.mode : '',
        createdAt: Number(record?.createdAt) || 0,
      };
    });
    return { chatId: identity(ctx), floors };
  }

  function listFloors() {
    return floorsSnapshot().floors;
  }

  function getFloorInfo(index) {
    const numeric = Number(index);
    if (!Number.isInteger(numeric)) return null;
    return floorsSnapshot().floors.find(item => item.index === numeric) || null;
  }

  function onFloorsChanged(callback) {
    if (typeof callback !== 'function') return () => {};
    const handler = event => {
      try { callback(event?.detail || { chatId: null, floors: [] }); } catch (_) {}
    };
    win.addEventListener('duanping:floors-changed', handler);
    return () => win.removeEventListener('duanping:floors-changed', handler);
  }

  /** 广播段评状态变化：供设置面板以外的插件刷新标识 */
  function notifyFloorsChanged(immediate = false) {
    if (!live) return;
    if (floorsTimer) win.clearTimeout(floorsTimer);
    const dispatch = () => {
      floorsTimer = 0;
      if (!live) return;
      let detail;
      try { detail = floorsSnapshot(); } catch (_) { return; }
      try { win.dispatchEvent(new win.CustomEvent('duanping:floors-changed', { detail })); } catch (_) {}
    };
    if (immediate) dispatch();
    else floorsTimer = win.setTimeout(dispatch, 30);
  }

  async function generateLatest({ force = true } = {}) {
    const ctx = refreshChat();
    const entries = messagesFor(ctx);
    const latest = entries.slice().reverse().find(item => isNarrativeMessage(item.message));
    if (!latest) {
      notify('当前聊天没有角色正文楼层', true);
      return null;
    }
    return generateForFloor(latest.index, { force });
  }

  async function retryLastGeneration() {
    if (apiJob.lastFloor == null) return generateLatest({ force: true });
    return generateForFloor(apiJob.lastFloor, { force: true });
  }

  async function clearForFloor(index) {
    if (!live) return false;
    const ctx = refreshChat();
    const entries = messagesFor(ctx);
    const entry = entries[Number(index)];
    if (!entry) return false;
    const snap = snapshotFor(ctx, entry);
    const store = storeFor(ctx, false);
    if (!store || !store.records[snap.key]) {
      notify('该楼暂无段评');
      return false;
    }
    delete store.records[snap.key];
    notifyFloorsChanged();
    await enqueueMetadataSave(snap.chatId);
    scheduleRender();
    state('已清空第 ' + index + ' 楼段评');
    notify('已清空第 ' + index + ' 楼段评');
    return true;
  }

  /** 生成实时 Prompt 预览数据（用于提示词可视化页） */
  async function previewPromptMessages(draftSettings = null) {
    const ctx = context();
    const useSettings = draftSettings || settingsFor(ctx);
    const saved = settings;
    settings = useSettings;
    try {
      const entries = messagesFor(ctx);
      const latest = entries.slice().reverse().find(item => isNarrativeMessage(item.message));
      const targetText = latest
        ? api.cleanStoryText(latest.raw, useSettings, ctx)
        : '“你以为我真的在意吗？”他把茶杯重重搁在桌上，指尖却微微发白。';
      const idx = latest ? latest.index : 0;
      const hist = collectHistory(ctx, idx);
      let worldInfo = '';
      if (useSettings.includeWorldInfo && latest) {
        worldInfo = await api.collectActiveWorldInfo(ctx, [...(hist.text ? [hist.text] : []), ...hist.floors.map(h => h.text), targetText]);
      }
      const notes = [];
      notes.push('目标楼：' + (latest ? '第 ' + idx + ' 楼' : '无（示例文本）'));
      if (hist.text && hist.floors.length) notes.push('前文：柏宝书摘要 + 近期 ' + hist.floors.length + ' 楼原文');
      else if (hist.text) notes.push('前文：柏宝书全部摘要');
      else if (hist.floors.length) notes.push('前文：' + hist.floors.length + ' 楼正文');
      else if (!useSettings.contextFloors && useSettings.historySource !== 'baibai') notes.push('前文：已关闭');
      else notes.push('前文：无可用内容' + (useSettings.historySource === 'baibai' ? '（柏宝书无摘要）' : '（目标楼之前没有正文）'));
      if (!useSettings.includeWorldInfo) notes.push('世界书：未开启');
      else notes.push(worldInfo ? '世界书：已附带' : '世界书：开启但没有激活条目');
      if (useSettings.mode === 'same') {
        return { mode: 'same', samePrompt: prompts.buildSameResponsePrompt(useSettings, ctx), messages: [], notes };
      }
      const built = prompts.buildApiMessages(useSettings, { worldInfo, historyFloors: hist.floors, historyText: hist.text, targetText }, ctx);
      return { mode: useSettings.mode, floor: latest ? latest.index : null, notes, ...built };
    } finally {
      settings = saved;
    }
  }

  function messageRoot(index) {
    const element = doc.querySelector('.mes[mesid="' + index + '"] .mes_text');
    if (!element || !element.isConnected) return null;
    for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
      const style = win.getComputedStyle(ancestor);
      if (ancestor.hidden || ancestor.getAttribute('aria-hidden') === 'true' || style.display === 'none' || style.visibility === 'hidden') return null;
    }
    return element;
  }

  function paragraphs(root) {
    const result = [];
    let buffer = '', endNode = null;
    function flush() {
      const text = normal(buffer);
      if (text && endNode) result.push({ text, endNode });
      buffer = ''; endNode = null;
    }
    function walk(node) {
      if (node.nodeType === 3) {
        buffer += node.nodeValue || '';
        if (normal(node.nodeValue)) endNode = node;
        return;
      }
      if (node.nodeType !== 1) return;
      if (node !== root && node.matches(SKIP)) return;
      if (node !== root) {
        const style = win.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden') return;
      }
      if (node.tagName === 'BR' || node.tagName === 'HR') { flush(); return; }
      const block = node !== root && BLOCKS.has(node.tagName);
      if (block) flush();
      Array.from(node.childNodes).forEach(walk);
      if (block) flush();
    }
    walk(root); flush();
    const duplicate = new Map();
    return result.map(item => {
      const number = duplicate.get(item.text) || 0;
      duplicate.set(item.text, number + 1);
      return { ...item, id: 'p-' + hash(item.text) + '-' + number, occurrence: number + 1 };
    });
  }

  function matchParagraph(stored, available) {
    if (typeof stored?.text !== 'string') return null;
    if (!stored.quote) return available.find(paragraph => paragraph.id === stored.id && paragraph.text === stored.text) || null;
    const quote = normal(stored.quote);
    let matches = available.filter(paragraph => paragraph.text === quote);
    if (!matches.length && quote.length >= 8) matches = available.filter(paragraph => paragraph.text.includes(quote));
    if (!matches.length && quote.length >= 8) {
      const compact = value => normal(value).replace(/\s+/g, '');
      const key = compact(quote);
      matches = available.filter(paragraph => compact(paragraph.text).includes(key));
    }
    if (stored.occurrence != null) return matches[stored.occurrence - 1] || null;
    return matches.length === 1 ? matches[0] : null;
  }

  function eraseMarkers() {
    for (const marker of markers) marker.remove();
    doc.querySelectorAll('.rdpc-marker').forEach(marker => marker.remove());
    markers.clear();
  }

  function eraseFloorButtons() {
    doc.querySelectorAll('.dp-floor-btn').forEach(el => el.remove());
  }

  function eraseMenuEntry() {
    doc.getElementById('duanping-menu-item')?.remove();
  }

  /** 注入魔法棒扩展菜单（唯一入口） */
  function ensureMenuEntry() {
    const menu = doc.getElementById('extensionsMenu');
    if (!menu) return;
    if (doc.getElementById('duanping-menu-item')) return;
    const item = doc.createElement('div');
    item.id = 'duanping-menu-item';
    item.className = 'list-group-item flex-container flexGap5 interactable';
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    const ic = doc.createElement('i');
    ic.className = 'fa-solid fa-comments extensionsMenuExtensionButton';
    const label = doc.createElement('span');
    label.textContent = '段评';
    item.append(ic, label);
    const trigger = (event) => {
      event.preventDefault();
      event.stopPropagation();
      try { onOpenSettings(); }
      catch (err) { notify('设置未能打开：' + (err?.message || ''), true); }
    };
    item.addEventListener('click', trigger);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') trigger(e);
    });
    menu.append(item);
  }

  /** 注入楼层消息「更多」菜单（.extraMesButtons），样式完全继承 ST 原生与美化主题 */
  function syncFloorButtons(mesEl, entry, hasRecord) {
    // 优先放进「更多」菜单；个别主题/前端会移除 extraMesButtons，退回原生按钮条，保证入口始终存在
    const extraBar = mesEl.querySelector('.extraMesButtons') || mesEl.querySelector('.mes_buttons');
    if (!extraBar) {
      if (!syncFloorButtons.warned) {
        syncFloorButtons.warned = true;
        console.warn('[段评] 未找到消息按钮容器，楼层段评按钮无法注入');
      }
      return;
    }

    let genBtn = extraBar.querySelector('.dp-floor-gen');
    if (!genBtn) {
      genBtn = doc.createElement('div');
      genBtn.className = 'mes_button fa-solid fa-comment-dots interactable dp-floor-btn dp-floor-gen';
      genBtn.tabIndex = 0;
      genBtn.dataset.dpAction = 'gen';
      extraBar.append(genBtn);
    }
    genBtn.dataset.dpFloor = String(entry.index);
    const genTitle = hasRecord ? '重生成段评' : '生成段评';
    if (genBtn.title !== genTitle) {
      genBtn.title = genTitle;
      genBtn.setAttribute('data-i18n', '[title]' + genTitle);
    }

    let clearBtn = extraBar.querySelector('.dp-floor-clear');
    if (hasRecord) {
      if (!clearBtn) {
        clearBtn = doc.createElement('div');
        clearBtn.className = 'mes_button fa-regular fa-trash-can interactable dp-floor-btn dp-floor-clear';
        clearBtn.tabIndex = 0;
        clearBtn.dataset.dpAction = 'clear';
        clearBtn.title = '清空段评';
        extraBar.append(clearBtn);
      }
      clearBtn.dataset.dpFloor = String(entry.index);
    } else if (clearBtn) {
      clearBtn.remove();
    }
  }

  function sizeMarker(marker) {
    marker.style.setProperty('--rdpc-marker-size', '1em');
    const critical = {
      'font-size': settings.markerScale + '%', 'line-height': '1', 'display': 'inline-block',
      'width': 'auto', 'height': '1.32em', 'min-width': '0', 'min-height': '0',
      'max-width': 'none', 'max-height': 'none', 'padding': '0', 'margin': '0 0 0 .55em',
      'pointer-events': 'auto', 'position': 'relative', 'vertical-align': '.22em',
      'float': 'none', 'text-indent': '0', 'transform': 'none', 'cursor': 'pointer',
      'font-weight': '400', 'box-sizing': 'border-box', 'touch-action': 'manipulation',
      '-webkit-text-size-adjust': '100%', 'text-size-adjust': '100%',
    };
    Object.entries(critical).forEach(([key, value]) => marker.style.setProperty(key, value, 'important'));
    marker.querySelectorAll('.rdpc-bubble,.rdpc-count').forEach(part => {
      part.style.setProperty('font-size', '1em', 'important');
      part.style.setProperty('line-height', '1', 'important');
      part.style.setProperty('font-weight', '400', 'important');
      part.style.setProperty('letter-spacing', '0', 'important');
    });
  }

  function updateMarkerSize() {
    doc.querySelectorAll('.rdpc-marker').forEach(marker => sizeMarker(marker));
  }

  function onDocClick(event) {
    if (!live) return;
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];

    // 1. 楼层「更多」菜单里的段评按钮
    const floorBtn = path.find(el => el?.nodeType === 1 && el.classList?.contains('dp-floor-btn')) ||
      event.target?.closest?.('.dp-floor-btn');
    if (floorBtn && doc.contains(floorBtn)) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      const idx = Number(floorBtn.dataset.dpFloor ?? floorBtn.closest('.mes')?.getAttribute('mesid'));
      const action = floorBtn.dataset.dpAction;
      if (action === 'gen') {
        void generateForFloor(idx, { force: true }).catch(err => notify(err?.message || '生成失败', true));
      } else if (action === 'clear') {
        void clearForFloor(idx).catch(err => notify(err?.message || '清空失败', true));
      }
      return;
    }

    // 2. 段评气泡点击
    const marker = path.find(el => el?.nodeType === 1 && el.matches?.('.rdpc-marker')) ||
      event.target?.closest?.('.rdpc-marker');
    if (!marker || !doc.contains(marker)) return;
    event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
    try {
      const ctx = refreshChat();
      const index = Number(marker.closest('.mes')?.getAttribute('mesid'));
      const entry = messagesFor(ctx)[index];
      const snap = entry && snapshotFor(ctx, entry);
      const record = snap && storeFor(ctx)?.records[snap.key];
      const paragraph = record?.paragraphs?.find(item => item.id === marker.dataset.rdpcRecord);
      if (!paragraph || !valid(snap)) {
        scheduleRender();
        notify('这一段刚刚发生了变化，正在刷新段评');
        return;
      }
      const saveMutation = () => queueSave(snap, record).then(saved => {
        if (saved) scheduleRender();
        return saved;
      });
      onOpen(paragraph, saveMutation, marker);
    } catch (error) {
      console.error('[段评] 打开评论失败', error);
      notify('段评未能打开：' + (error?.message || ''), true);
    }
  }

  function mount(root, entry, ctx) {
    const snap = snapshotFor(ctx, entry);
    const record = storeFor(ctx)?.records[snap.key];
    if (!record || record.chatId !== snap.chatId || !Array.isArray(record.paragraphs)) {
      root.querySelectorAll('.rdpc-marker').forEach(marker => { marker.remove(); markers.delete(marker); });
      return 0;
    }
    const available = paragraphs(root);
    const wanted = new Map();
    for (const stored of record.paragraphs) {
      const paragraph = matchParagraph(stored, available);
      if (paragraph && !wanted.has(paragraph.id)) {
        wanted.set(paragraph.id, { paragraph, stored });
        stored.text = paragraph.text;
      }
    }
    root.querySelectorAll('.rdpc-marker').forEach(marker => {
      if (marker.dataset.rdpcKey !== snap.key || !wanted.has(marker.dataset.rdpcParagraph)) {
        marker.remove(); markers.delete(marker);
      }
    });
    for (const [id, { paragraph, stored }] of wanted) {
      const existing = Array.from(root.querySelectorAll('.rdpc-marker')).find(marker => marker.dataset.rdpcKey === snap.key && marker.dataset.rdpcParagraph === id);
      if (existing) {
        const count = existing.querySelector('.rdpc-count');
        if (count && count.textContent !== String(stored.heat)) count.textContent = String(stored.heat);
        existing.dataset.rdpcRecord = stored.id;
        sizeMarker(existing);
        existing.setAttribute('aria-label', '查看本段热评，热度 ' + stored.heat);
        markers.add(existing);
        continue;
      }
      const button = doc.createElement('button');
      button.type = 'button'; button.className = 'rdpc-marker';
      button.dataset.rdpcKey = snap.key; button.dataset.rdpcParagraph = id;
      button.dataset.rdpcRecord = stored.id;
      button.setAttribute('aria-label', '查看本段热评，热度 ' + stored.heat);
      const bubble = doc.createElement('span'); bubble.className = 'rdpc-bubble';
      const number = doc.createElement('span'); number.className = 'rdpc-count'; number.textContent = String(stored.heat);
      bubble.append(number); button.append(bubble);
      const anchor = paragraph.endNode.parentElement?.closest('a');
      if (anchor && root.contains(anchor)) anchor.after(button);
      else paragraph.endNode.after(button);
      sizeMarker(button);
      markers.add(button);
    }
    return wanted.size;
  }

  function render() {
    renderTimer = 0;
    if (!live) return;
    ensureMenuEntry();
    const ctx = refreshChat();
    attachObserver();
    for (const marker of markers) if (!marker.isConnected) markers.delete(marker);
    if (!currentIdentity || mainGenerating) return;
    const entries = messagesFor(ctx);
    const store = storeFor(ctx, false);
    let receiptLocated = null;

    doc.querySelectorAll('.mes[mesid]').forEach(mesEl => {
      const index = Number(mesEl.getAttribute('mesid'));
      const entry = entries[index];
      const root = mesEl.querySelector('.mes_text');
      if (!entry || !isNarrativeMessage(entry.message)) {
        mesEl.querySelectorAll('.dp-floor-btn').forEach(b => b.remove());
        if (root) root.querySelectorAll('.rdpc-marker').forEach(marker => { marker.remove(); markers.delete(marker); });
        return;
      }
      const snap = snapshotFor(ctx, entry);
      const hasRecord = Boolean(store?.records?.[snap.key]?.paragraphs?.length);
      syncFloorButtons(mesEl, entry, hasRecord);

      if (root && messageRoot(index) === root) {
        const mounted = mount(root, entry, ctx);
        if (latestReceipt?.chatId === currentIdentity && latestReceipt.key === snap.key) receiptLocated = mounted;
      }
    });

    if (latestReceipt && receiptLocated !== null && latestReceipt.located !== receiptLocated) {
      latestReceipt.located = receiptLocated;
      state(receiptText(latestReceipt.receipt, receiptLocated));
    }
  }

  function scheduleRender() { if (live && !renderTimer) renderTimer = win.setTimeout(render, 100); }

  function ownMutation(mutation) {
    const node = mutation.target.nodeType === 1 ? mutation.target : mutation.target.parentElement;
    if (node?.closest('.rdpc-marker,.dp-floor-btn')) return true;
    if (mutation.type !== 'childList') return false;
    const changed = [...mutation.addedNodes, ...mutation.removedNodes];
    return changed.length > 0 && changed.every(child => child.nodeType === 1 && (child.classList.contains('rdpc-marker') || child.classList.contains('dp-floor-btn')));
  }

  function attachObserver() {
    const chat = doc.getElementById('chat');
    if (!chat || chat === observedChat) return;
    if (observer) observer.disconnect();
    observedChat = chat;
    observer = new win.MutationObserver(mutations => { if (mutations.some(mutation => !ownMutation(mutation))) scheduleRender(); });
    observer.observe(chat, { childList: true, subtree: true, characterData: true });
  }

  function listen(name, handler, first = false) {
    const ctx = context();
    const events = ctx.eventTypes || ctx.event_types || helper?.tavern_events;
    const event = events?.[name];
    if (!event) return false;
    if (ctx.eventSource && typeof ctx.eventSource.on === 'function') {
      if (first && typeof ctx.eventSource.makeFirst === 'function') ctx.eventSource.makeFirst(event, handler);
      else ctx.eventSource.on(event, handler);
      removers.push(() => ctx.eventSource.removeListener?.(event, handler));
      return true;
    }
    return false;
  }

  async function beforeGeneration(type, options, dryRun) {
    if (!live || dryRun === true || type === 'quiet' || type === 'impersonate') return;
    const ctx = refreshChat();
    const initialEpoch = epoch;
    clearPrompt(ctx);
    const changed = consumeAll(ctx, { quiet: true });
    if (changed) await enqueueMetadataSave(identity(ctx));
    if (!live || epoch !== initialEpoch || identity(context()) !== identity(ctx)) return;
    settings = settingsFor(ctx);
    filterReady = installDisplayFilter(ctx);
    lastProblem = '';
    latestReceipt = null;
    active = {
      chatId: identity(ctx), epoch, options: copySettings(settings),
      initialLength: ctx.chat.length,
      initialBodies: new Map(messagesFor(ctx).map(entry => [entry.sourceId, entry.bodyHash])),
      receivedIndexes: new Set(), received: false, sawData: false, points: 0, injected: false,
    };
    mainGenerating = true;
    if (settings.mode === 'same' && active.chatId) {
      const current = active;
      ctx.setExtensionPrompt(PROMPT_KEY, prompts.buildSameResponsePrompt(active.options, ctx), 1, 0, false, 0,
        () => live && active === current && identity(context()) === current.chatId);
      active.injected = true;
      state('段评要求已加入本次正文');
    } else {
      state();
    }
  }

  function cleanTextPrompt(value) {
    if (typeof value !== 'string') return value;
    const blocks = [];
    const held = value.replace(/\[RDPC_OUTPUT_V120\][\s\S]*?\[\/RDPC_OUTPUT_V120\]/g, block => {
      const key = '\u0001RDPC_INSTRUCTION_' + blocks.length + '\u0002';
      blocks.push(block);
      return key;
    });
    return splitAuxiliary(held).body.replace(/\u0001RDPC_INSTRUCTION_(\d+)\u0002/g,
      (key, index) => blocks[Number(index)] ?? key);
  }

  function cleanOutgoing(data) {
    if (!live) return;
    if (typeof data?.prompt === 'string') data.prompt = cleanTextPrompt(data.prompt);
    const messages = Array.isArray(data?.chat) ? data.chat : Array.isArray(data?.prompt) ? data.prompt : null;
    if (!messages) return;
    for (const message of messages) {
      if (message?.role !== 'assistant') continue;
      if (typeof message.content === 'string') message.content = splitAuxiliary(message.content).body;
      else if (Array.isArray(message.content)) for (const part of message.content) {
        if (part?.type === 'text' && typeof part.text === 'string') part.text = splitAuxiliary(part.text).body;
      }
    }
  }

  function scheduleAutoApiForFloor(index) {
    if (!live || settings.mode !== 'api-auto') return;
    if (autoApiTimer) win.clearTimeout(autoApiTimer);
    const capturedEpoch = epoch;
    autoApiTimer = win.setTimeout(() => {
      autoApiTimer = 0;
      if (!live || capturedEpoch !== epoch || mainGenerating) return;
      const ctx = refreshChat();
      const entries = messagesFor(ctx);
      const entry = entries[index];
      if (!entry || !isNarrativeMessage(entry.message)) return;
      const snap = snapshotFor(ctx, entry);
      if (!snap.chatId || snap.key === lastAutoTriggeredKey) return;
      if (storeFor(ctx)?.records?.[snap.key]) return;
      lastAutoTriggeredKey = snap.key;
      void generateForFloor(index, { force: false, quiet: false });
    }, 350);
  }

  async function receive(index) {
    if (!live) return;
    const ctx = refreshChat();
    const numeric = Number(index);
    if (!Number.isInteger(numeric) || numeric < 0 || numeric >= ctx.chat.length) return;
    const isAi = isNarrativeMessage(ctx.chat[numeric]);
    if (active && active.chatId === identity(ctx) && isAi) active.receivedIndexes.add(numeric);
    const result = consumeMessage(ctx, numeric);
    if (active && active.chatId === identity(ctx)) active.received = true;
    if (result.record?.receipt) state(receiptText(result.record.receipt));
    if (result.changed) await enqueueMetadataSave(identity(ctx));
    scheduleRender();
    if (isAi && settings.mode === 'api-auto' && !result.record) {
      scheduleAutoApiForFloor(numeric);
    }
  }

  function finishGeneration() {
    if (!live) return;
    mainGenerating = false;
    clearPrompt();
    const capturedEpoch = epoch, capturedIdentity = currentIdentity;
    const completedActive = active;
    if (finishTimer) win.clearTimeout(finishTimer);
    finishTimer = win.setTimeout(() => {
      finishTimer = 0;
      if (!live || mainGenerating || capturedEpoch !== epoch || identity(context()) !== capturedIdentity) return;
      const ctx = context();
      if (consumeAll(ctx, { quiet: false })) enqueueMetadataSave(capturedIdentity).catch(error => notify(error.message, true));
      if (completedActive?.injected && completedActive.points === 0) {
        const reason = lastProblem || '本次正文未收到同次段评数据';
        state(reason); notify(reason);
      }
      if (settings.mode === 'api-auto' && completedActive?.chatId === capturedIdentity) {
        const receivedList = Array.from(completedActive.receivedIndexes || []);
        const targetIdx = receivedList.length ? receivedList[receivedList.length - 1] : (ctx.chat.length - 1);
        if (targetIdx >= 0 && isNarrativeMessage(ctx.chat[targetIdx])) {
          scheduleAutoApiForFloor(targetIdx);
        }
      }
      active = null;
      scheduleRender(); state('');
    }, 50);
  }

  function invalidateView(index) {
    if (!live) return;
    const ctx = refreshChat();
    if (!mainGenerating) {
      const numeric = Number(index);
      const changed = Number.isInteger(numeric) && numeric >= 0 && numeric < ctx.chat.length
        ? consumeMessage(ctx, numeric, { quiet: true }).changed
        : consumeAll(ctx, { quiet: true });
      if (changed) enqueueMetadataSave(identity(ctx)).catch(error => notify(error.message, true));
    }
    state('', { close: true }); scheduleRender();
  }

  function start() {
    if (live) return;
    const ctx = context();
    const events = ctx.eventTypes || ctx.event_types || helper?.tavern_events;
    if (typeof ctx.eventSource?.on !== 'function') throw new Error('当前酒馆缺少事件监听接口');
    live = true; currentIdentity = identity(ctx); settings = settingsFor(ctx);
    filterReady = installDisplayFilter(ctx);
    clearPrompt(ctx);
    listen('GENERATION_STARTED', (type, options, dryRun) => {
      if (!live || dryRun === true) return;
      if (!mainGenerating || type === 'quiet' || type === 'impersonate') clearPrompt();
    }, true);
    listen('GENERATION_AFTER_COMMANDS', beforeGeneration, true);
    listen('CHAT_COMPLETION_PROMPT_READY', cleanOutgoing, true);
    listen('GENERATE_AFTER_COMBINE_PROMPTS', cleanOutgoing, true);
    listen('GENERATE_AFTER_DATA', cleanOutgoing, true);
    listen('MESSAGE_RECEIVED', receive, true);
    listen('CHARACTER_MESSAGE_RENDERED', () => scheduleRender());
    listen('GENERATION_ENDED', finishGeneration);
    listen('GENERATION_STOPPED', generationId => {
      if (typeof generationId !== 'string' || !generationId) finishGeneration();
    });
    listen('CHAT_CHANGED', () => {
      const c = refreshChat();
      if (consumeAll(c, { quiet: true })) enqueueMetadataSave(identity(c)).catch(error => notify(error.message, true));
      attachObserver(); scheduleRender();
      notifyFloorsChanged(true);
    });
    ['MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED', 'MESSAGE_SWIPED', 'MESSAGE_SWIPE_DELETED'].forEach(name => listen(name, invalidateView));
    listen('MORE_MESSAGES_LOADED', scheduleRender);
    listen('SETTINGS_UPDATED', () => {
      settings = settingsFor(context()); filterReady = installDisplayFilter(context()); updateMarkerSize();
      state(); scheduleRender();
    });
    const clickAc = new (win.AbortController || AbortController)();
    win.addEventListener('click', onDocClick, { capture: true, signal: clickAc.signal });
    win.addEventListener('resize', updateMarkerSize, { signal: clickAc.signal });
    removers.push(() => clickAc.abort());

    let syncingFromStApi = false;
    const syncDuanpingRouteToStApi = (curSettings, ctxObj) => {
      if (syncingFromStApi) return;
      const vault = ctxObj?.extensionSettings?.apiVault;
      if (!vault || typeof vault !== 'object') return;
      if (!vault.extensionRoutes || typeof vault.extensionRoutes !== 'object') vault.extensionRoutes = {};
      const pid = String(curSettings?.channelKey || '').trim();
      const mod = String(curSettings?.model || '').trim();
      const prev = vault.extensionRoutes.duanping;
      if (prev?.profileId === pid && prev?.model === mod) return;
      vault.extensionRoutes.duanping = { profileId: pid, model: mod };
      try {
        win.dispatchEvent(new CustomEvent('stapi:route-updated-from-ext', {
          detail: { extId: 'duanping', profileId: pid, model: mod },
        }));
      } catch (_) {}
    };
    const registerDuanpingConsumer = () => {
      const reg = (win.__STAPI_CONSUMERS__ ||= {});
      const entry = {
        id: 'duanping',
        name: '晋江段评',
        desc: '楼层弹幕 · 读者段评',
        icon: 'fa-comments',
        order: 30,
        getRoute: () => {
          const s = settingsFor(context());
          return { profileId: String(s.channelKey || '').trim(), model: String(s.model || '').trim() };
        },
        onRouteChange: (next) => {
          syncingFromStApi = true;
          Promise.resolve(setSettings({
            channelKey: typeof next?.profileId === 'string' ? next.profileId.trim() : '',
            model: typeof next?.model === 'string' ? next.model.trim() : '',
          })).catch(() => {}).finally(() => { syncingFromStApi = false; });
        },
      };
      reg.duanping = entry;
      try { win.dispatchEvent(new CustomEvent('stapi:consumers-changed')); } catch (_) {}
      removers.push(() => {
        if (win.__STAPI_CONSUMERS__?.duanping === entry) {
          delete win.__STAPI_CONSUMERS__.duanping;
          try { win.dispatchEvent(new CustomEvent('stapi:consumers-changed')); } catch (_) {}
        }
      });
    };
    // Expose sync helper on closure
    win.__rdpcSyncRouteToStApi = syncDuanpingRouteToStApi;
    removers.push(() => { if (win.__rdpcSyncRouteToStApi === syncDuanpingRouteToStApi) delete win.__rdpcSyncRouteToStApi; });
    registerDuanpingConsumer();

    if (consumeAll(ctx, { quiet: true })) enqueueMetadataSave(identity(ctx)).catch(error => notify(error.message, true));
    ensureMenuEntry();
    attachObserver(); render();
    state('段评已就绪');
    notifyFloorsChanged(true);
  }

  function destroy() {
    live = false; epoch++; mainGenerating = false; active = null;
    stopGeneration(true);
    if (renderTimer) win.clearTimeout(renderTimer);
    if (finishTimer) win.clearTimeout(finishTimer);
    if (autoApiTimer) win.clearTimeout(autoApiTimer);
    if (floorsTimer) win.clearTimeout(floorsTimer);
    if (observer) observer.disconnect();
    removers.splice(0).forEach(remove => { try { remove(); } catch (_) {} });
    eraseMarkers();
    eraseFloorButtons();
    eraseMenuEntry();
    try {
      const ctx = context(); clearPrompt(ctx);
      const hadRule = ctx.extensionSettings?.regex?.some(rule => rule?.id === FILTER_ID);
      removeTemporaryRegex(ctx);
      if (hadRule && typeof ctx.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
      if (formatterSlot?.clean === hideAuxiliary) formatterSlot.clean = null;
    } catch (_) {}
    state('', { close: true, visible: false });
  }

  async function setSettings(partial) {
    const ctx = context();
    if (!ctx.extensionSettings) throw new Error('当前酒馆无法保存段评设置');
    const input = partial && typeof partial === 'object' && !Array.isArray(partial) ? partial : {};
    const base = settingsFor(ctx);
    const next = copySettings(base);
    const has = key => Object.prototype.hasOwnProperty.call(input, key);

    if (has('mode') && DP_MODE_SET.has(input.mode)) next.mode = input.mode;
    if (has('channelKey') && typeof input.channelKey === 'string') next.channelKey = input.channelKey;
    if (has('model') && typeof input.model === 'string') next.model = input.model.trim();
    if (has('overrideTemp')) next.overrideTemp = optionalFloat(input.overrideTemp, 0, 2);
    if (has('overrideMaxTokens')) next.overrideMaxTokens = optionalInt(input.overrideMaxTokens, 256, 32768);
    if (has('stream') && typeof input.stream === 'boolean') next.stream = input.stream;
    if (has('prefill') && typeof input.prefill === 'boolean') next.prefill = input.prefill;
    if (has('contextFloors')) next.contextFloors = settingNumber(input.contextFloors, 0, 10, base.contextFloors);
    if (has('includeWorldInfo') && typeof input.includeWorldInfo === 'boolean') next.includeWorldInfo = input.includeWorldInfo;
    if (has('historySource')) next.historySource = input.historySource === 'baibai' ? 'baibai' : 'floors';
    if (has('reuseBaibaiStripTags') && typeof input.reuseBaibaiStripTags === 'boolean') next.reuseBaibaiStripTags = input.reuseBaibaiStripTags;
    if (has('customStripTags') && typeof input.customStripTags === 'string') next.customStripTags = input.customStripTags;
    if (has('promptPresets')) next.promptPresets = normalizePromptPresets(input.promptPresets);
    if (has('activePresetId') && typeof input.activePresetId === 'string') {
      next.activePresetId = next.promptPresets.some(p => p.id === input.activePresetId) ? input.activePresetId : next.promptPresets[0].id;
    }
    if (has('promptBlocks')) next.promptBlocks = normalizePromptBlocks(input.promptBlocks);
    if (has('pointRange')) next.pointRange = checkedRange(input.pointRange, '段评点数');
    if (has('commentRange')) next.commentRange = checkedRange(input.commentRange, '主评条数');
    if (has('markerScale')) next.markerScale = settingNumber(input.markerScale, 55, 75, base.markerScale);
    if (has('panelScale')) next.panelScale = settingNumber(input.panelScale, 60, 140, base.panelScale);
    if (has('panelPosition')) next.panelPosition = panelPosition(input.panelPosition, base.panelPosition);
    if (has('panelSize')) next.panelSize = panelSize(input.panelSize, base.panelSize);
    if (has('theme') && DP_THEME_SET.has(input.theme)) next.theme = input.theme;
    if (has('glassBlur')) next.glassBlur = settingNumber(input.glassBlur, 0, 40, base.glassBlur);
    if (has('glassEnabled') && typeof input.glassEnabled === 'boolean') {
      next.glassEnabled = input.glassEnabled;
      if (!next.glassEnabled && next.theme === 'glass') next.theme = 'jinjiang';
    }
    if (next.theme === 'glass') next.glassEnabled = true;
    for (const key of DP_COLOR_KEYS) {
      if (input.customColors && Object.prototype.hasOwnProperty.call(input.customColors, key)) {
        next.customColors[key] = hexColor(input.customColors[key], base.customColors[key]);
      }
    }

    const previous = ctx.extensionSettings[SETTINGS_KEY];
    const committed = copySettings(next);
    const revision = ++settingsRevision;
    ctx.extensionSettings[SETTINGS_KEY] = committed;
    settings = settingsFor(ctx);
    if (has('channelKey') || has('model')) {
      try { win.__rdpcSyncRouteToStApi?.(settings, ctx); } catch (_) {}
    }
    updateMarkerSize();
    state(); scheduleRender();
    try {
      if (typeof ctx.saveSettingsDebounced !== 'function') throw new Error('当前酒馆缺少设置保存接口');
      await ctx.saveSettingsDebounced();
      return copySettings(settingsFor(ctx));
    } catch (error) {
      if (settingsRevision === revision && ctx.extensionSettings[SETTINGS_KEY] === committed) {
        if (previous === undefined) delete ctx.extensionSettings[SETTINGS_KEY];
        else ctx.extensionSettings[SETTINGS_KEY] = previous;
      }
      settings = settingsFor(ctx); state(); scheduleRender();
      throw error;
    }
  }

  async function checkHotUpdate() {
    if (typeof win.__duanpingHotReload !== 'function') {
      notify('当前非热更新加载模式', true);
      return false;
    }
    notify('正在检查更新…');
    try {
      const res = await win.__duanpingHotReload(true);
      if (res === 'updated') {
        notify('已热更新到最新版');
        return true;
      }
      if (res === 'latest') {
        notify('当前已是最新版');
        return true;
      }
      notify('检查更新失败，请稍后重试', true);
      return false;
    } catch (err) {
      notify('更新失败：' + (err?.message || ''), true);
      return false;
    }
  }

  return {
    start, destroy,
    isLive() { return live; },
    getSettings() { settings = settingsFor(context()); return copySettings(settings); },
    setSettings,
    refreshMarkers() { updateMarkerSize(); scheduleRender(); },
    getStatus() { return statusText(); },
    getApiJob() { return { ...apiJob }; },
    listChannels() { return api.discoverChannels(context()); },
    readBaibaiShared() { return api.readBaibaiShared(context()); },
    baibaiAvailable() { return api.baibaiAvailable(); },
    testActiveChannel() { return api.testChannel(api.resolveActiveChannel(settingsFor(context()), context())); },
    fetchCustomModels(url, key) { return api.fetchModels(url, key); },
    generateForFloor,
    listAiFloors,
    listFloors,
    getFloorInfo,
    getFloorsSnapshot: floorsSnapshot,
    notifyFloorsChanged,
    onFloorsChanged,
    generateLatest,
    retryLastGeneration,
    stopGeneration,
    clearForFloor,
    previewPromptMessages,
    checkHotUpdate,
  };
}
