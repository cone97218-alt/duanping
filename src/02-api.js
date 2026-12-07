/* 02-api.js — 柏宝书/柏宝绘渠道复用、ST 服务端代理请求、世界书与正文清洗 */
function makeDPApi({ win }) {
  const GENERATE_URL = '/api/backends/chat-completions/generate';
  const STATUS_URL = '/api/backends/chat-completions/status';

  function getContextSafe() {
    const api = win.SillyTavern;
    if (!api || typeof api.getContext !== 'function') return null;
    try { return api.getContext(); } catch (_) { return null; }
  }

  function normalizeBaseUrl(url) {
    let u = String(url || '').trim().replace(/\/+$/, '');
    if (!u) return '';
    if (!/\/v\d+$/.test(u) && !/\/chat\/completions$/.test(u)) u += '/v1';
    return u.replace(/\/chat\/completions$/, '');
  }

  function labelForExtensionKey(key) {
    const lower = String(key || '').toLowerCase();
    if (lower === 'baibai_book') return '柏宝书';
    if (lower.includes('draw') || lower.includes('paint') || lower.includes('hui') || lower.includes('art')) return '柏宝绘';
    if (lower.includes('baibai')) return '柏宝系列';
    return key;
  }

  /**
   * 自动发现柏宝书 / 柏宝绘已保存的副 API 渠道
   * 主来源：ctx.extensionSettings['baibai_book'].channels
   * 兼容扫描所有含 channels 数组的 baibai* 扩展设置
   */
  function discoverChannels(ctx = getContextSafe()) {
    const ext = ctx?.extensionSettings;
    if (!ext || typeof ext !== 'object') return [];
    const results = [];
    const seen = new Set();

    const keys = Object.keys(ext).sort((a, b) => {
      if (a === 'baibai_book') return -1;
      if (b === 'baibai_book') return 1;
      return a.localeCompare(b);
    });

    for (const key of keys) {
      if (!/baibai/i.test(key)) continue;
      const bucket = ext[key];
      const list = Array.isArray(bucket?.channels) ? bucket.channels : [];
      const sourceLabel = labelForExtensionKey(key);
      for (const ch of list) {
        if (!ch || typeof ch !== 'object' || !ch.url || !ch.model) continue;
        const compositeKey = `${key}:${ch.id || `${ch.url}|${ch.model}`}`;
        if (seen.has(compositeKey)) continue;
        seen.add(compositeKey);
        results.push({
          key: compositeKey,
          id: String(ch.id || compositeKey),
          sourceKey: key,
          sourceLabel,
          name: String(ch.name || ch.model || '未命名渠道').trim(),
          url: String(ch.url || '').trim(),
          apiKey: String(ch.key || '').trim(),
          model: String(ch.model || '').trim(),
          temperature: Number.isFinite(Number(ch.temperature)) ? Number(ch.temperature) : 1.0,
          maxTokens: Number.isFinite(Number(ch.maxTokens)) ? Number(ch.maxTokens) : 4096,
          stream: Boolean(ch.stream),
          prefill: ch.prefill !== false,
          excludeParams: Array.isArray(ch.excludeParams) ? ch.excludeParams.map(String).filter(Boolean) : [],
        });
      }
    }
    return results;
  }

  /** 读取柏宝书的共享配置（破限词、自定义清洗标签、世界书排除规则） */
  function readBaibaiShared(ctx = getContextSafe()) {
    const bb = ctx?.extensionSettings?.baibai_book || {};
    return {
      customStripTags: Array.isArray(bb?.customStripTags) ? bb.customStripTags.filter(x => typeof x === 'string' && x.trim()) : [],
      excludedWorldNames: Array.isArray(bb?.excludedWorldNames) ? bb.excludedWorldNames.filter(x => typeof x === 'string' && x.trim()) : [],
      excludedWorldInfoPatterns: Array.isArray(bb?.excludedWorldInfoPatterns) ? bb.excludedWorldInfoPatterns.filter(x => typeof x === 'string' && x.trim()) : [],
    };
  }

  function sanitizeTagName(raw) {
    return String(raw || '')
      .trim()
      .replace(/^<\/?/, '')
      .replace(/>$/, '')
      .trim()
      .replace(/[<>/\\\s.*+?^${}()|[\]]/g, '');
  }

  /** 清洗正文中的思考块、段评残留块以及自定义清洗标签 */
  function cleanStoryText(rawText, settings, ctx = getContextSafe()) {
    let text = typeof rawText === 'string' ? rawText : '';
    if (!text) return '';
    // 清除段评同次数据块
    text = text.replace(/(?:<!--[\t \r\n]*)?<rdpc-data\b[\s\S]*?<\/rdpc-data\s*>(?:[\t \r\n]*-->)?/gi, '');
    // 清除常见思考标签
    const baseTags = ['think', 'thinking', 'thought', 'thoughts', 'reasoning', 'analysis'];
    const extraTags = [];
    if (settings?.reuseBaibaiStripTags !== false) {
      extraTags.push(...readBaibaiShared(ctx).customStripTags);
    }
    if (typeof settings?.customStripTags === 'string' && settings.customStripTags.trim()) {
      extraTags.push(...settings.customStripTags.split(/[,，\n\s]+/));
    }
    const allTags = Array.from(new Set([...baseTags, ...extraTags.map(sanitizeTagName).filter(Boolean)]));
    for (const tag of allTags) {
      try {
        const re = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, 'gi');
        text = text.replace(re, '');
      } catch (_) {}
    }
    return text.replace(/\n{3,}/g, '\n\n').trim();
  }

  /** 柏宝书公开接口：历史剧情压缩文本（楼层之前）及覆盖信息 */
  function baibaiAvailable() {
    return typeof win.STBaiBaiBook?.getHistory === 'function';
  }
  function getBaibaiHistory(beforeIndex) {
    try {
      const bb = win.STBaiBaiBook;
      if (!bb || typeof bb.getHistory !== 'function') return { text: '', lastCoveredFloor: -1, missingAiFloors: [] };
      const limit = Math.max(0, Number(beforeIndex) || 0);
      const h = bb.getHistory({ before: limit });
      const text = String(h?.relativeText || h?.text || '').trim();
      const missingAiFloors = Array.isArray(h?.coverage?.missingAiFloors)
        ? h.coverage.missingAiFloors.filter(n => Number.isInteger(n) && n >= 0 && n < limit).sort((a, b) => a - b)
        : [];
      let lastCoveredFloor = -1;
      if (Array.isArray(h?.nodes)) {
        for (const n of h.nodes) {
          if (!n || typeof n !== 'object') continue;
          const cand = [n.to, n.endFloor, n.endMesId, n.end, n.floor, n.mesid, Array.isArray(n.range) ? n.range[1] : null]
            .find(v => Number.isInteger(v) && v >= 0 && v < limit);
          if (cand !== undefined && cand > lastCoveredFloor) lastCoveredFloor = cand;
        }
      }
      return { text, lastCoveredFloor, missingAiFloors };
    } catch (_) {
      return { text: '', lastCoveredFloor: -1, missingAiFloors: [] };
    }
  }

  /** 解析 {{random:...}} / {{random::...}} / {{pick:...}} / {{pick::...}} 宏（支持嵌套与转义逗号） */
  function resolveRandomMacros(input) {
    let text = String(input == null ? '' : input);
    if (!text || !/\{\{\s*(?:random|pick)\s*:/i.test(text)) return text;

    function splitTopLevel(str, sep) {
      const parts = [];
      let cur = '';
      let depth = 0;
      for (let i = 0; i < str.length; i++) {
        if (str[i] === '{' && str[i + 1] === '{') {
          depth++;
          cur += '{{';
          i++;
          continue;
        }
        if (str[i] === '}' && str[i + 1] === '}' && depth > 0) {
          depth--;
          cur += '}}';
          i++;
          continue;
        }
        if (depth === 0) {
          if (sep === ',' && str[i] === '\\' && str[i + 1] === ',') {
            cur += ',';
            i++;
            continue;
          }
          if (sep === '::' && str[i] === '\\' && str[i + 1] === ':' && str[i + 2] === ':') {
            cur += '::';
            i += 2;
            continue;
          }
          if (sep === ',' && str[i] === ',') {
            parts.push(cur.trim());
            cur = '';
            continue;
          }
          if (sep === '::' && str[i] === ':' && str[i + 1] === ':') {
            parts.push(cur.trim());
            cur = '';
            i++;
            continue;
          }
        }
        cur += str[i];
      }
      parts.push(cur.trim());
      return parts;
    }

    for (let pass = 0; pass < 16; pass++) {
      let changed = false;
      let out = '';
      let i = 0;
      while (i < text.length) {
        if (text[i] === '{' && text[i + 1] === '{') {
          let depth = 1;
          let j = i + 2;
          while (j < text.length - 1 && depth > 0) {
            if (text[j] === '{' && text[j + 1] === '{') { depth++; j += 2; }
            else if (text[j] === '}' && text[j + 1] === '}') { depth--; if (depth === 0) break; j += 2; }
            else { j++; }
          }
          if (depth === 0) {
            const inner = text.slice(i + 2, j);
            const m = /^\s*(?:random|pick)\s*(::|:)([\s\S]*)$/i.exec(inner);
            if (m) {
              const sep = m[1] === '::' ? '::' : ',';
              const options = splitTopLevel(m[2], sep);
              const picked = options.length ? options[Math.floor(Math.random() * options.length)] : '';
              out += picked;
              i = j + 2;
              changed = true;
              continue;
            }
          }
        }
        out += text[i];
        i++;
      }
      text = out;
      if (!changed || !/\{\{\s*(?:random|pick)\s*:/i.test(text)) break;
    }
    return text;
  }

  /** 解析提示词与世界书中的 ST 宏（优先完整解析 Random/Pick，再交由酒馆 substituteParams 处理其余宏） */
  function resolveMacros(input, ctx = getContextSafe()) {
    let text = String(input == null ? '' : input);
    if (!text) return '';
    text = resolveRandomMacros(text);
    if (typeof ctx?.substituteParams === 'function') {
      try { text = String(ctx.substituteParams(text)); } catch (_) {}
    }
    text = resolveRandomMacros(text);
    return text;
  }

  /** 按需收集当前激活的世界书条目（自动复用柏宝书的排除规则） */
  async function collectActiveWorldInfo(ctx, scanTexts) {
    if (!ctx) return '';
    try {
      const shared = readBaibaiShared(ctx);
      const excludedBooks = new Set(shared.excludedWorldNames.map(s => s.toLowerCase()));
      const compiled = shared.excludedWorldInfoPatterns.map(pat => {
        try { return new RegExp(pat, 'i'); } catch (_) { return pat.toLowerCase(); }
      });
      const excluded = entry => {
        const book = String(entry?.world || entry?.book || '').toLowerCase();
        if (book && excludedBooks.has(book)) return true;
        const comment = String(entry?.comment || entry?.name || '');
        if (!comment) return false;
        return compiled.some(rule => rule instanceof RegExp ? rule.test(comment) : comment.toLowerCase().includes(rule));
      };
      // ST 的扫描文本按「最新在前」排列
      const chatArg = scanTexts.slice().reverse();
      const mod = await win.Function('p', 'return import(new URL(p, location.href).href)')('/scripts/world-info.js');

      if (typeof mod?.checkWorldInfo === 'function') {
        try {
          const res = await mod.checkWorldInfo(chatArg, 100000, true);
          const set = res?.allActivatedEntries;
          const entries = set ? Array.from(set instanceof Map ? set.values() : set) : [];
          // 排序：角色前 → 角色后 → 其他位置 → @D 深度条目（深度大的在前，D0 排最后）
          // 同位置/同深度内按 order 升序（数字小的在前，数字大的在后，与 ST 原生组装顺序一致）
          const rank = e => (e.position === 0 ? 0 : e.position === 1 ? 1 : e.position === 4 ? 3 : 2);
          const kept = entries
            .filter(e => e && !e.disable && typeof e.content === 'string' && e.content.trim() && !excluded(e))
            .map((e, i) => ({ e, i }))
            .sort((x, y) => {
              const rx = rank(x.e), ry = rank(y.e);
              if (rx !== ry) return rx - ry;
              if (rx === 3) {
                const dx = Number(x.e.depth) || 0, dy = Number(y.e.depth) || 0;
                if (dx !== dy) return dy - dx;
              }
              const ox = Number(x.e.order) || 0, oy = Number(y.e.order) || 0;
              if (ox !== oy) return ox - oy;
              return x.i - y.i;
            })
            .map(item => item.e)
            .map(e => (e.comment ? '[' + e.comment + '] ' + e.content.trim() : e.content.trim()));
          if (kept.length) return resolveMacros(kept.join('\n\n'), ctx).slice(0, 8000);
        } catch (_) {}
      }
      if (typeof mod?.getWorldInfoPrompt === 'function') {
        const wi = await mod.getWorldInfoPrompt(chatArg, 100000, true);
        const depthText = Array.isArray(wi?.worldInfoDepth)
          ? wi.worldInfoDepth.slice().sort((x, y) => (Number(y.depth) || 0) - (Number(x.depth) || 0))
              .map(d => (Array.isArray(d.entries) ? d.entries.join('\n') : '')).filter(Boolean).join('\n')
          : '';
        const base = String(wi?.worldInfoString || ((wi?.worldInfoBefore || '') + '\n' + (wi?.worldInfoAfter || ''))).trim();
        const text = (base + (depthText ? '\n' + depthText : '')).trim();
        if (text) return resolveMacros(text, ctx).slice(0, 8000);
      }
    } catch (_) {}
    return '';
  }

  function extractContent(data) {
    return String(
      data?.choices?.[0]?.message?.content ??
      data?.choices?.[0]?.text ??
      data?.content ??
      ''
    ).trim();
  }

  async function readSseContent(resp) {
    const reader = resp.body?.getReader?.();
    if (!reader) {
      const data = await resp.json().catch(() => null);
      return data ? extractContent(data) : '';
    }
    const decoder = new TextDecoder();
    let buf = '';
    let out = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() ?? '';
      for (const line of lines) {
        const t = line.trim();
        if (!t || !t.startsWith('data:')) continue;
        const payload = t.slice(5).trim();
        if (payload === '[DONE]') continue;
        try {
          const json = JSON.parse(payload);
          if (json?.error) throw new Error(json.error.message || '接口返回错误');
          const delta = json?.choices?.[0]?.delta?.content ?? json?.choices?.[0]?.message?.content ?? json?.choices?.[0]?.text;
          if (typeof delta === 'string') out += delta;
        } catch (err) {
          if (err && err.message && err.message !== 'Unexpected end of JSON input' && !/JSON/i.test(err.message)) {
            throw err;
          }
        }
      }
    }
    return out.trim();
  }

  /** 解析当前应使用的渠道配置 */
  function resolveActiveChannel(settings, ctx = getContextSafe()) {
    const key = String(settings?.channelKey || '');
    if (key === '__main__') {
      return { kind: 'main', name: '跟随主接口', prefill: false };
    }
    if (key === '__custom__') {
      const c = settings?.customApi || {};
      return {
        kind: 'proxy',
        name: c.model ? `自定义 · ${c.model}` : '自定义接口',
        url: String(c.url || '').trim(),
        apiKey: String(c.key || '').trim(),
        model: String(c.model || '').trim(),
        temperature: settings.overrideTemp != null ? settings.overrideTemp : (Number(c.temperature) || 1.0),
        maxTokens: settings.overrideMaxTokens != null ? settings.overrideMaxTokens : (Number(c.maxTokens) || 4096),
        stream: Boolean(c.stream),
        prefill: c.prefill !== false,
        excludeParams: [],
      };
    }
    const channels = discoverChannels(ctx);
    const found = channels.find(ch => ch.key === key) || channels[0] || null;
    if (found) {
      return {
        kind: 'proxy',
        ...found,
        temperature: settings.overrideTemp != null ? settings.overrideTemp : found.temperature,
        maxTokens: settings.overrideMaxTokens != null ? settings.overrideMaxTokens : found.maxTokens,
      };
    }
    return null;
  }

  /** 发起补全请求（走 ST 服务端代理或 generateRaw） */
  async function requestCompletion(channel, messages, { signal } = {}) {
    const ctx = getContextSafe();
    if (!ctx) throw new Error('SillyTavern 上下文不可用');
    if (!channel) throw new Error('未选择可用接口，请先在接口页配置或同步柏宝书渠道');

    if (channel.kind === 'main') {
      if (typeof ctx.generateRaw !== 'function') throw new Error('当前酒馆版本不支持跟随主接口');
      const content = String((await ctx.generateRaw({ prompt: messages, responseLength: 8192 })) || '').trim();
      if (!content) throw new Error('主接口返回空内容');
      return content;
    }

    if (!channel.url || !channel.model) {
      throw new Error('接口地址或模型未填写完整');
    }

    const outMessages = channel.prefill === false && messages[messages.length - 1]?.role === 'assistant'
      ? messages.slice(0, -1)
      : messages;

    const body = {
      chat_completion_source: 'openai',
      reverse_proxy: normalizeBaseUrl(channel.url),
      proxy_password: channel.apiKey || '',
      model: channel.model,
      messages: outMessages,
      temperature: Number.isFinite(Number(channel.temperature)) ? Number(channel.temperature) : 1.0,
      max_tokens: Number.isFinite(Number(channel.maxTokens)) ? Number(channel.maxTokens) : 4096,
      stream: Boolean(channel.stream),
      presence_penalty: 0,
      frequency_penalty: 0,
    };

    for (const p of channel.excludeParams || []) {
      const k = String(p || '').trim();
      if (k) delete body[k];
    }

    const fetchOpts = {
      method: 'POST',
      headers: typeof ctx.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    };
    if (signal) fetchOpts.signal = signal;

    const resp = await win.fetch(GENERATE_URL, fetchOpts);
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(`接口请求失败 ${resp.status}：${errText.slice(0, 240)}`);
    }

    if (body.stream) {
      const text = await readSseContent(resp);
      if (!text) throw new Error('流式接口返回空内容');
      return text;
    }

    const data = await resp.json().catch(() => null);
    if (data?.error) throw new Error(data.error.message || '接口返回错误');
    const content = extractContent(data);
    if (!content) throw new Error('接口返回空内容');
    return content;
  }

  async function testChannel(channel) {
    try {
      const reply = await requestCompletion(channel, [{ role: 'user', content: '请只回复 ok 两个字母。' }]);
      return { ok: true, message: '连通正常：' + reply.slice(0, 40) };
    } catch (err) {
      return { ok: false, message: err?.message || String(err) };
    }
  }

  async function fetchModels(url, apiKey) {
    const ctx = getContextSafe();
    if (!ctx) throw new Error('SillyTavern 上下文不可用');
    if (!url) throw new Error('请先填写接口地址');
    const resp = await win.fetch(STATUS_URL, {
      method: 'POST',
      headers: typeof ctx.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_completion_source: 'openai',
        reverse_proxy: normalizeBaseUrl(url),
        proxy_password: apiKey || '',
      }),
    });
    if (!resp.ok) {
      const text = await resp.text().catch(() => '');
      throw new Error(`拉取模型失败 ${resp.status}：${text.slice(0, 160)}`);
    }
    const data = await resp.json().catch(() => null);
    const list = data?.data ?? data?.models ?? [];
    if (!Array.isArray(list)) return [];
    return list.map(m => (typeof m === 'string' ? m : m?.id)).filter(Boolean).sort();
  }

  return {
    discoverChannels,
    readBaibaiShared,
    cleanStoryText,
    collectActiveWorldInfo,
    resolveMacros,
    baibaiAvailable,
    getBaibaiHistory,
    resolveActiveChannel,
    requestCompletion,
    testChannel,
    fetchModels,
  };
}
