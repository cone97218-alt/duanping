/* 段评 v2.4.0 (cb25ee1517e8) — Built at 2026-12-16T08:34:00.036Z */
(() => {
'use strict';
/* 01-constants.js — 元信息、默认设置与内置提示词模板 */
const DP_META = Object.freeze({
  NAME: '段评',
  VERSION: '2.4.0',
  REPO: 'cone97218-alt/duanping',
  BRANCH: 'main',
  BUILD_HASH: 'cb25ee1517e8',
  RUNTIME_KEY: Symbol.for('duanping-runtime'),
  LEGACY_SLOT: '__raindayIndependentParagraphCommentsV1__',
  NS: 'rainday_paragraph_comments_v1',
  SETTINGS_KEY: 'rainday_paragraph_comments_settings_v1',
  PROMPT_KEY: 'rdpc_same_response_v2',
  FILTER_ID: 'rdpc-auxiliary-display-filter-v2',
  FILTER_SLOT: '__rdpc_formatter_slot_v2',
});

const DP_COLOR_KEYS = Object.freeze(['paper', 'ink', 'muted', 'accent', 'soft', 'reply']);
const DP_DEFAULT_COLORS = Object.freeze({
  paper: '#ffffff',
  ink: '#2d2d2d',
  muted: '#aeaeae',
  accent: '#2a9c8f',
  soft: '#f4fafa',
  reply: '#ebebeb',
});
const DP_THEME_SET = new Set(['jinjiang', 'auto', 'blue', 'pink', 'green', 'day', 'night', 'glass', 'custom']);
const DP_MODE_SET = new Set(['api-auto', 'api-manual', 'same']);
const DP_APPEARANCE_REVISION = 2;
const DP_COUNT_MAX = 12;

const DP_DEFAULT_API_PROMPT = [
  '【任务：为给定小说正文生成晋江风格段落评论】',
  '你是正在追更这部小说的读者群体模拟器。只负责为【本楼目标正文】输出段落评论，严禁续写、改写或复述正文，不要输出任何正文、开场白、解释或代码围栏，只输出合法 JSON。',
  '输出格式：{"paragraphs":[{"quote":"本楼目标正文中可唯一定位的原文片段","occurrence":1,"heat":26,"comments":[{"name":"读者网名","text":"评论","likes":18,"downvotes":0,"replies":[{"name":"另一位读者","text":"接这条主评的话","likes":3,"downvotes":0}]}]}]}。以上仅为字段示意，实际数量严格按下一行范围。',
  '【数量范围，包含两端】每楼段评点数：{{pointMin}}–{{pointMax}}处；每处主评条数：{{commentMin}}–{{commentMax}}条。paragraphs数量不少于{{pointMin}}且不超过{{pointMax}}；每个comments数量不少于{{commentMin}}且不超过{{commentMax}}，replies不计入主评条数。按剧情密度在范围内变化，不把最少数当固定数，也不每处都给同样条数。只有本楼可评论自然段总数不足下限时，选实际存在的段落；不能编段落或重复锚点。',
  '【先选读者会停下来接话的瞬间】先通读本楼目标正文比较所有候选，优先选“有具体可接的话或动作、会引出不同反应、情绪或关系发生变化”的段落。按原文顺序输出，quote锚在笑点、刺痛点或信息真正落地的那段末尾；铺垫与接话相邻时选接话落点。同一件事相邻几段优先合为一个点，不均匀撒点、不固定选末段、不见引号就选。环境描写、普通走路倒水、重复解释和纯过渡优先级低，除非里面藏着确切反差或伏笔。',
  '优先留意：①嘴上否认身体却很诚实、嘴硬找补、前后自己打脸；②对话里的称呼变化、吃醋、试探、没说完的话、误会和有依据的双关；③反击补刀、装逼翻车、社死、出乎预料的接话；④一个物件/动作/旧话突然回扣、身份或动机当场露出线索；⑤忍着不说的委屈、被接住的脆弱、边界与选择，让读者想代入或争两句。悬疑、日常、痛苦的段落各按自身情绪接话，不把每个故事都变成嗑CP大会。',
  'quote必须逐字复制【本楼目标正文】中所选段末尾连续12到40个字的可见文本，保留标点，不加省略号，不含Markdown或HTML格式符；短段复制整段。片段应能在本楼唯一定位，确有重复时occurrence为匹配段落从1开始的序号。严禁从【前文已公开正文】或【世界背景参考】里截取quote。',
  '【读者记得已经读过的前文】读者是一路追读到当前段的人，可以联系【前文已公开正文】里的故事事实：有自然呼应时，偶尔拿前文一句嘴硬、一次拒绝、一个承诺、曾经的习惯或旧物与眼前行动对照，抓打脸、真香、立场反转或旧话重提。callback要短而贴当前情境，不写前情提要，不反复套“还记得第几章吗”；没有合适呼应就正常接当前这一段。',
  '【像旁边有人正在看，不像一排解说员】整组评论明确贴住本段，但不要求每条重新交代剧情。大多数一句或半句，长短、标点和语气不齐；少数细节党可以多说一句。允许个别短评只重复一个词、拖长称呼、问号、表情或笑声，借同组上下文成立；别为了每条有信息量把现场反应补成完整解释。不显示身份或类型标签。',
  '同一个梗可以几个人接着玩：有人代角色喊冤，有人对着角色拆台，有人只在旁边笑。只要语气、说话对象或推进方向不同就不算重复；避免同一意思换近义词写满一组。可有CP粉、角色粉、吃瓜党、细节党、边骂边追的人，也可有人没反应过来或有根据地不买账；不强制凑齐、不全员懂王、不凭空制造分歧。',
  '称呼突然变亲近、嘴上装无事动作却露馅时，可抓原文刚出现的称呼，用波浪号、停顿、重复和拉长音起哄；只抓真有变化的词，不凭空制造亲昵称呼，不每条都拉长音。允许“角色名：一句话”式代言，替角色喊冤、嘴硬、自我安慰或装镇定；用本故事已公开的姓名或现成称呼，不搬其他作品外号。',
  '口吻可以嘴欠、阴阳怪气、自然爆粗、发疯、口语省略，成年人暧昧场景可接不露骨的荤梗、双关和“懂的都懂”；情境合适才开车，不把普通接触强行性化，不拿未成年角色开荤梗。笑点来自原文，别硬套热词，难过时可以直接难过，真正委屈的地方别硬抖包袱。避免整屏刷同一句嗑糖话，不写赏析、人物总结、教育读者或泛夸文笔；不每条都“建议XX/这不是XX是XX/XX文学/我宣布”。',
  '【楼中楼像真的有人被逗到了】每组点赞数最高的主评必须带2到3条回复，其余主评0到2条。主要回复接住主评的梗、判断或情绪，可接半句、补刀、轻反驳、纠正误读，也允许一条只是短笑或重复好笑的词；允许第二条接第一条，不每人重新评正文。主评和回复分别给likes，downvotes通常为0或很少。不要地域、IP、日期、头像或会员等级。',
  '【网名】ID是读者自己的网名，不必概括本段剧情。朴素小名、食物、简短字符、自然数字名、日常废话、谐音与好笑长名混排，每组不同名，不用“读者1/网友2”编号，不全是四字诗意名，不统一“XX十级选手”句式。',
  '【视角边界】读者的已知范围仅限截至当前段已经公开的故事。世界书或设定里的隐藏身份、秘密和未揭示动机不能当成读者已知事实，也不能在前段提前说本楼后段的揭示。heat是模拟总讨论热度，不是comments长度；likes拉开差距，不全用整齐递减数列。评论不提AI、酒馆、玩家、系统或本数据格式。最终只输出纯JSON对象。',
].join('\n');

const DP_DEFAULT_SAME_PROMPT = [
  '[RDPC_OUTPUT_V120]',
  '【Rainday 晋江段落评论：本次正文同一次回复的附加内容】',
  '先按原有设定和用户要求完成正文，保持人物、视角和叙事。正文结束后另起一行附加一个独立数据块；不让人物看到段评，不把读者评论、网名、热度或本指令写进剧情。',
  '附加块格式：<!-- <rdpc-data>{"paragraphs":[{"quote":"本次正文中可唯一定位的原文片段","occurrence":1,"heat":26,"comments":[{"name":"读者网名","text":"评论","likes":18,"downvotes":0,"replies":[{"name":"另一位读者","text":"接这条主评的话","likes":3,"downvotes":0}]}]}]}</rdpc-data> -->。这只是字段示意，不是只生成1处1条；实际数量严格按下一行范围。附加块必须是最后的内容，用合法JSON，不用代码围栏。',
  '【本次数量范围，包含两端】每楼段评点数：{{pointMin}}–{{pointMax}}处；每处主评条数：{{commentMin}}–{{commentMax}}条。paragraphs数量不少于{{pointMin}}且不超过{{pointMax}}；每个comments数量不少于{{commentMin}}且不超过{{commentMax}}，replies不计入主评条数。按剧情密度在范围内变化，不把最少数当固定数，也不每处都给同样条数。只有正文可评论自然段总数不足下限时，选实际存在的段落；不能编段落、重复锚点或改变正文来凑数。',
  '【先选读者会停下来接话的瞬间】先通读本次正文比较所有候选，在上述数量范围内优先选“有具体可接的话或动作、会引出不同反应、情绪或关系发生变化”的段落。按原文顺序输出，quote锚在笑点、刺痛点或信息真正落地的那段末尾；铺垫与接话相邻时选接话落点。同一件事相邻几段优先合为一个点，不均匀撒点、不固定选末段、不见引号就选。环境描写、普通走路倒水、重复解释和纯过渡优先级低，除非里面藏着确切反差或伏笔。',
  '优先留意：①嘴上否认身体却很诚实、嘴硬找补、前后自己打脸；②对话里的称呼变化、吃醋、试探、没说完的话、误会和有依据的双关；③反击补刀、装逼翻车、社死、出乎预料的接话；④一个物件/动作/旧话突然回扣、身份或动机当场露出线索；⑤忍着不说的委屈、被接住的脆弱、边界与选择，让读者想代入或争两句。悬疑、日常、痛苦的段落各按自身情绪接话，不把每个故事都变成嗑CP大会。',
  'quote逐字复制所选段末尾连续12到40个字的可见文本，保留标点，不加省略号，不含Markdown/HTML格式符；短段复制整段。片段应能在本楼唯一定位，确有重复时occurrence为匹配段落从1开始的序号。只选已有故事正文，不选思考、状态栏或辅助说明，不能为了安放段评添改故事。选点判断留在内部，不输出打分、分类、解释或分析过程。',
  '【读者记得已经读过的前文】读者是一路追读到当前段的人，不会每楼清空记忆。评论可以联系当前请求中实际可见的历史楼层正文、明确记录已发生剧情的摘要，以及本楼当前段之前的情节；气泡的quote仍只锚定本次正文。有自然呼应时偶尔翻旧账对照打脸或真香，callback要短而贴当前情境，不写前情提要，不剧透未来。',
  '数据块必须实际写在最终回复文本中，不要只在思考里计划或输出。正文有<content>或<story>等外层标签时，先正常闭合正文，再另起一行输出数据块；不改变原本正文格式。不要把数据块放进think、thinking、analysis或reasoning标签，不要省略数据块。',
  '【像旁边有人正在看，不像一排解说员】整组评论明确贴住本段，但不要求每条重新交代剧情。大多数一句或半句，长短、标点和语气不齐；允许个别短评只重复一个词、拖长称呼、问号、表情或笑声。同一个梗可以几个人接着玩，不写赏析、人物总结、教育读者或泛夸文笔。',
  '【楼中楼像真的有人被逗到了】每组点赞数最高的主评必须带2到3条回复，其余主评0到2条。回复接住主评的梗、判断或情绪，不每人重新评正文。ID自然混排，不用“读者1/网友2”编号。heat是模拟总讨论热度，likes拉开差距，评论不提AI、酒馆、玩家、系统或本数据格式。',
  '[/RDPC_OUTPUT_V120]',
].join('\n');

const DP_DEFAULT_PROMPT_BLOCKS = Object.freeze([
  Object.freeze({ id: 'jailbreak', label: '破限指令', role: 'system', enabled: true }),
  Object.freeze({ id: 'input', label: '本次输入', role: 'user', enabled: true }),
  Object.freeze({ id: 'core', label: '核心规则', role: 'user', enabled: true }),
  Object.freeze({ id: 'prefill', label: '结尾预填充', role: 'assistant', enabled: false }),
]);

const DP_DEFAULT_PRESETS = Object.freeze([
  Object.freeze({
    id: 'builtin-jinjiang',
    name: '晋江原味',
    builtin: true,
    apiPrompt: DP_DEFAULT_API_PROMPT,
    samePrompt: DP_DEFAULT_SAME_PROMPT,
    jailbreak: '',
    prefill: '',
  }),
]);

const DP_DEFAULTS = Object.freeze({
  mode: 'api-auto',
  channelKey: '',
  model: '',
  overrideTemp: null,
  overrideMaxTokens: null,
  stream: true,
  prefill: true,
  contextFloors: 2,
  includeWorldInfo: false,
  historySource: 'floors',
  reuseBaibaiStripTags: true,
  customStripTags: '',
  activePresetId: 'builtin-jinjiang',
  promptPresets: DP_DEFAULT_PRESETS,
  promptBlocks: DP_DEFAULT_PROMPT_BLOCKS,
  pointRange: Object.freeze({ min: 3, max: 6 }),
  commentRange: Object.freeze({ min: 2, max: 5 }),
  markerScale: 64,
  theme: 'jinjiang',
  glassBlur: 12,
  glassEnabled: false,
  customColors: DP_DEFAULT_COLORS,
  panelScale: 100,
  panelPosition: null,
  panelSize: null,
});

/* 02-api.js — 只读 ST-API (apiVault) 渠道、ST 服务端代理请求、世界书与正文清洗 */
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
    if (/\/chat\/completions$/i.test(u)) return u.replace(/\/chat\/completions$/i, '');
    if (/^https?:\/\/[^/?#]+$/i.test(u)) return u + '/v1';
    return u;
  }

  /**
   * 只读读取 ST-API（apiVault）保存的渠道列表
   * 来源：ctx.extensionSettings['apiVault'].profiles
   */
  function discoverChannels(ctx = getContextSafe()) {
    const raw = ctx?.extensionSettings?.apiVault?.profiles;
    if (!Array.isArray(raw)) return [];
    const results = [];
    const seen = new Set();
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const id = String(item.id || '').trim();
      const url = String(item.url || '').trim();
      if (!id || !url || seen.has(id)) continue;
      seen.add(id);
      const models = Array.isArray(item.models)
        ? Array.from(new Set(item.models.filter(m => typeof m === 'string' && m.trim()).map(m => m.trim())))
        : [];
      const model = String(item.model || '').trim() || models[0] || '';
      results.push({
        key: id,
        id,
        sourceKey: 'apiVault',
        sourceLabel: 'ST-API',
        name: String(item.name || url || '未命名渠道').trim(),
        url,
        apiKey: String(item.key || '').trim(),
        model,
        models,
        temperature: 1.0,
        maxTokens: 4096,
        stream: false,
        prefill: true,
        excludeParams: [],
      });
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
    const msg = data?.choices?.[0]?.message;
    const content = String(
      msg?.content ??
      data?.choices?.[0]?.text ??
      data?.content ??
      ''
    ).trim();
    if (content) return content;
    return String(msg?.reasoning ?? msg?.reasoning_content ?? msg?.thinking ?? '').trim();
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
    let reasoningOut = '';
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
          const choice = json?.choices?.[0];
          const src = choice?.delta ?? choice?.message;
          const delta = src?.content ?? choice?.text;
          if (typeof delta === 'string') out += delta;
          const rDelta = src?.reasoning ?? src?.reasoning_content ?? src?.thinking;
          if (typeof rDelta === 'string') reasoningOut += rDelta;
        } catch (err) {
          if (err && err.message && err.message !== 'Unexpected end of JSON input' && !/JSON/i.test(err.message)) {
            throw err;
          }
        }
      }
    }
    return out.trim() || reasoningOut.trim();
  }

  /** 解析当前应使用的 ST-API 渠道配置（优先读取 ST-API「拓展」路由） */
  function resolveActiveChannel(settings, ctx = getContextSafe()) {
    const route = ctx?.extensionSettings?.apiVault?.extensionRoutes?.duanping;
    const routePid = typeof route?.profileId === 'string' ? route.profileId.trim() : '';
    const routeModel = typeof route?.model === 'string' ? route.model.trim() : '';
    const key = routePid || String(settings?.channelKey || '').trim();
    const channels = discoverChannels(ctx);
    const found = channels.find(ch => ch.key === key) || channels[0] || null;
    if (!found) return null;
    const pickedModel = routeModel || String(settings?.model || '').trim() || found.model || found.models?.[0] || '';
    return {
      kind: 'proxy',
      ...found,
      model: pickedModel,
      temperature: settings?.overrideTemp != null ? settings.overrideTemp : 1.0,
      maxTokens: settings?.overrideMaxTokens != null ? settings.overrideMaxTokens : 4096,
      stream: Boolean(settings?.stream),
      prefill: settings?.prefill !== false,
    };
  }

  /** 发起补全请求（统一经 ST 服务端代理转发至所选 ST-API 渠道） */
  async function requestCompletion(channel, messages, { signal } = {}) {
    const ctx = getContextSafe();
    if (!ctx) throw new Error('SillyTavern 上下文不可用');
    if (!channel) throw new Error('未找到可用的 ST-API 渠道，请先在 ST-API 中添加渠道');

    if (!channel.url || !channel.model) {
      throw new Error('所选 ST-API 渠道缺少地址或模型，请在段评设置或 ST-API 中选择模型');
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
      stream: channel.stream !== false,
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
      const keyHint = resp.status === 401 && !channel.apiKey ? '（该 ST-API 渠道缺少明文密钥，请在 ST-API 中补填）' : '';
      throw new Error(`接口请求失败 ${resp.status}${keyHint}：${errText.slice(0, 240)}`);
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

/* 03-prompts.js — 提示词模板渲染、顺序组装与预设管理 */
function makeDPPrompts({ api }) {
  function getActivePreset(settings) {
    const list = Array.isArray(settings?.promptPresets) && settings.promptPresets.length
      ? settings.promptPresets
      : DP_DEFAULT_PRESETS;
    return list.find(p => p.id === settings?.activePresetId) || list[0];
  }

  function interpolate(template, settings) {
    const pr = settings?.pointRange || DP_DEFAULTS.pointRange;
    const cr = settings?.commentRange || DP_DEFAULTS.commentRange;
    return String(template || '')
      .replace(/\{\{\s*pointMin\s*\}\}/g, String(pr.min))
      .replace(/\{\{\s*pointMax\s*\}\}/g, String(pr.max))
      .replace(/\{\{\s*commentMin\s*\}\}/g, String(cr.min))
      .replace(/\{\{\s*commentMax\s*\}\}/g, String(cr.max));
  }

  /** 同次回复模式使用的提示词 */
  function buildSameResponsePrompt(settings, ctx = null) {
    const preset = getActivePreset(settings);
    const tpl = (preset?.samePrompt && preset.samePrompt.trim()) ? preset.samePrompt : DP_DEFAULT_SAME_PROMPT;
    return api.resolveMacros(interpolate(tpl, settings), ctx);
  }

  /** 构造本次输入（世界书 -> 前文 -> 本楼目标正文） */
  function buildInputContent({ worldInfo, historyFloors, historyText, targetText }) {
    const sections = [];
    if (worldInfo && worldInfo.trim()) {
      sections.push('【世界背景参考（仅供理解专有名词，不可剧透未公开设定，严禁在此处选点）】\n' + worldInfo.trim());
    }
    if (historyText && historyText.trim()) {
      sections.push('【前文剧情摘要（仅用于读者记忆呼应，严禁在此处选点或截取 quote）】\n' + historyText.trim());
    }
    if (Array.isArray(historyFloors) && historyFloors.length) {
      const formatted = historyFloors
        .map(item => `--- 前文 第 ${item.floor} 楼（${item.speaker || '角色'}）---\n${item.text}`)
        .join('\n\n');
      const heading = historyText && historyText.trim()
        ? '【近期未摘要前文（仅用于读者记忆呼应，严禁在此处选点或截取 quote）】'
        : '【前文已公开正文（仅用于读者记忆呼应，严禁在此处选点或截取 quote）】';
      sections.push(heading + '\n' + formatted);
    }
    sections.push('【本楼目标正文（请严格仅针对以下内容选点并输出段评 JSON）】\n' + String(targetText || '').trim());
    return sections.join('\n\n');
  }

  /**
   * 按 settings.promptBlocks 顺序组装发给独立 API 的 messages 数组
   * 返回 { messages, prefillText }
   */
  function buildApiMessages(settings, { worldInfo = '', historyFloors = [], historyText = '', targetText = '' }, ctx = null) {
    const preset = getActivePreset(settings);
    const blocks = Array.isArray(settings?.promptBlocks) && settings.promptBlocks.length
      ? settings.promptBlocks
      : DP_DEFAULT_PROMPT_BLOCKS;

    const jailbreakText = api.resolveMacros(String(preset?.jailbreak || '').trim(), ctx);
    const coreText = api.resolveMacros(
      interpolate(
        (preset?.apiPrompt && preset.apiPrompt.trim()) ? preset.apiPrompt : DP_DEFAULT_API_PROMPT,
        settings
      ),
      ctx
    );
    const inputText = buildInputContent({ worldInfo, historyFloors, historyText, targetText });
    const prefillText = api.resolveMacros(String(preset?.prefill || '').trim(), ctx);

    const messages = [];
    let appliedPrefill = '';

    for (const block of blocks) {
      if (!block || block.enabled === false) continue;
      const role = block.role === 'system' || block.role === 'assistant' ? block.role : 'user';
      if (block.id === 'jailbreak') {
        if (jailbreakText) messages.push({ role, content: jailbreakText });
      } else if (block.id === 'input') {
        messages.push({ role: role === 'assistant' ? 'user' : role, content: inputText });
      } else if (block.id === 'core') {
        if (coreText) messages.push({ role, content: coreText });
      } else if (block.id === 'prefill') {
        if (prefillText) {
          messages.push({ role: 'assistant', content: prefillText });
          appliedPrefill = prefillText;
        }
      }
    }

    // 兜底：至少要包含核心规则和本次输入
    if (!messages.length) {
      messages.push({ role: 'user', content: inputText });
      messages.push({ role: 'user', content: coreText });
    }
    return { messages, prefillText: appliedPrefill };
  }

  return {
    getActivePreset,
    interpolate,
    buildSameResponsePrompt,
    buildApiMessages,
  };
}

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

/* 05-ui.js — 保持原版 Rainday 视觉风格，融入常规/接口/提示词/外观四分页 */
function makeDPUI({ win, doc }) {
  const MARKER_CSS = `
:is(button.rdpc-marker,#chat .mes .mes_text button.rdpc-marker) {
  all: unset !important;
  box-sizing: border-box !important;
  position: relative !important;
  display: inline-block !important;
  vertical-align: .22em !important;
  width: auto !important;
  min-width: 0 !important;
  max-width: none !important;
  height: calc(var(--rdpc-marker-size,11px) * 1.32) !important;
  min-height: 0 !important;
  max-height: none !important;
  margin: 0 2px 0 6px !important;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  color: inherit !important;
  -webkit-text-fill-color: currentColor !important;
  -webkit-text-stroke: 0 !important;
  font-family: -apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif !important;
  font-size: var(--rdpc-marker-size,11px) !important;
  font-weight: 400 !important;
  font-style: normal !important;
  font-variant: tabular-nums !important;
  line-height: 1 !important;
  letter-spacing: 0 !important;
  text-indent: 0 !important;
  text-align: center !important;
  text-transform: none !important;
  text-decoration: none !important;
  text-shadow: none !important;
  background: transparent !important;
  box-shadow: none !important;
  filter: none !important;
  transform: none !important;
  opacity: .72 !important;
  visibility: visible !important;
  overflow: visible !important;
  pointer-events: auto !important;
  cursor: pointer !important;
  touch-action: manipulation !important;
  white-space: nowrap !important;
  -webkit-tap-highlight-color: transparent !important;
}
:is(button.rdpc-marker,#chat .mes .mes_text button.rdpc-marker)::before {
  content: '' !important;
  position: absolute !important;
  inset: -10px -5px !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  pointer-events: auto !important;
}
:is(button.rdpc-marker,#chat .mes .mes_text button.rdpc-marker)::after {
  content: none !important;
}
:is(button.rdpc-marker,#chat .mes .mes_text button.rdpc-marker):focus-visible {
  outline: 1px solid currentColor !important;
  outline-offset: 5px !important;
  opacity: 1 !important;
}
:is(button.rdpc-marker,#chat .mes .mes_text button.rdpc-marker) > .rdpc-bubble {
  all: unset !important;
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-sizing: border-box !important;
  width: auto !important;
  min-width: 1.45em !important;
  max-width: none !important;
  height: calc(var(--rdpc-marker-size,11px) * 1.32) !important;
  min-height: 0 !important;
  max-height: none !important;
  padding: 0 .32em !important;
  margin: 0 !important;
  border: .75px solid currentColor !important;
  border-left: 0 !important;
  border-radius: 2px !important;
  background: transparent !important;
  color: inherit !important;
  -webkit-text-fill-color: currentColor !important;
  -webkit-text-stroke: 0 !important;
  font: inherit !important;
  font-size: var(--rdpc-marker-size,11px) !important;
  line-height: 1 !important;
  letter-spacing: 0 !important;
  text-indent: 0 !important;
  text-shadow: none !important;
  box-shadow: none !important;
  transform: none !important;
  pointer-events: none !important;
}
:is(button.rdpc-marker,#chat .mes .mes_text button.rdpc-marker) > .rdpc-bubble::before {
  content: '' !important;
  position: absolute !important;
  inset: -.75px auto -.75px 0 !important;
  width: .75px !important;
  height: auto !important;
  background: linear-gradient(to bottom,currentColor 0,currentColor calc(50% - 2.5px),transparent calc(50% - 2.5px),transparent calc(50% + 2.5px),currentColor calc(50% + 2.5px),currentColor 100%) !important;
  color: inherit !important;
  border: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  transform: none !important;
  opacity: 1 !important;
  pointer-events: none !important;
}
:is(button.rdpc-marker,#chat .mes .mes_text button.rdpc-marker) > .rdpc-bubble::after {
  content: '' !important;
  position: absolute !important;
  box-sizing: border-box !important;
  inset: 50% auto auto -2px !important;
  width: 4px !important;
  height: 4px !important;
  padding: 0 !important;
  margin: 0 !important;
  border: 0 !important;
  border-left: .75px solid currentColor !important;
  border-bottom: .75px solid currentColor !important;
  border-radius: 0 !important;
  background: transparent !important;
  color: inherit !important;
  box-shadow: none !important;
  transform: translateY(-50%) rotate(45deg) !important;
  opacity: 1 !important;
  pointer-events: none !important;
}
:is(button.rdpc-marker,#chat .mes .mes_text button.rdpc-marker) .rdpc-count {
  all: unset !important;
  display: inline !important;
  color: inherit !important;
  -webkit-text-fill-color: currentColor !important;
  -webkit-text-stroke: 0 !important;
  font: inherit !important;
  font-size: var(--rdpc-marker-size,11px) !important;
  line-height: 1 !important;
  letter-spacing: 0 !important;
  text-shadow: none !important;
  opacity: 1 !important;
  pointer-events: none !important;
}
[data-rdpc-ui]::backdrop { background: transparent !important; pointer-events: none !important; }
`;

  const UI_CSS = `
:host { all: initial; --paper:#ffffff; --ink:#2d2d2d; --muted:#aeaeae; --accent:#2a9c8f; --soft:#f4fafa; --reply:#ebebeb; --line:rgba(80,100,90,.12); --shadow:rgba(32,44,38,.12); --rdpc-backdrop:none; font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif; }
* { box-sizing:border-box; }
[hidden] { display:none!important; }
button,input,textarea,select { font:inherit; }
button { color:inherit; cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
button:disabled { opacity:.45; cursor:default; }
button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible { outline:1px solid var(--accent); outline-offset:2px; }
.rdpc-overlay { position:absolute; inset:0; pointer-events:auto; touch-action:none; background:rgba(12,20,17,.035); }
.rdpc-card { position:absolute; pointer-events:auto; left:0; top:0; bottom:auto; transform-origin:0 0; transform:translate(8px,8px) scale(1); width:min(480px,calc(100% - 16px)); max-height:min(63vh,calc(var(--rdpc-visible-height,100vh) - 20px)); max-height:min(63dvh,calc(var(--rdpc-visible-height,100vh) - 20px)); display:flex; flex-direction:column; padding:3px 14px 18px; border:1px solid var(--line); border-radius:15px; background:var(--paper); color:var(--ink); box-shadow:0 9px 34px var(--shadow); backdrop-filter:var(--rdpc-backdrop); -webkit-backdrop-filter:var(--rdpc-backdrop); font-size:14px; line-height:1.65; overflow:hidden; text-align:left; }
.rdpc-settings { max-height:min(82vh,calc(var(--rdpc-visible-height,100vh) - 20px)); max-height:min(82dvh,calc(var(--rdpc-visible-height,100vh) - 20px)); }
.rdpc-head { position:relative; display:grid; grid-template-columns:72px minmax(0,1fr) 72px; align-items:center; flex-shrink:0; min-height:44px; cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; }
.rdpc-heading { grid-column:2; margin:0; text-align:center; font-size:15px; line-height:1.4; font-weight:500; white-space:nowrap; }
.rdpc-head-actions { cursor:default; touch-action:manipulation; grid-column:3; display:flex; justify-content:flex-end; align-items:center; gap:0; margin-right:-5px; }
.rdpc-icon-button { display:inline-flex; align-items:center; justify-content:center; width:36px; height:42px; border:0; padding:0; color:var(--muted); background:transparent; }
.rdpc-icon { width:20px; height:20px; flex:none; fill:none; stroke:currentColor; stroke-width:1.35; stroke-linecap:round; stroke-linejoin:round; pointer-events:none; }
.rdpc-close .rdpc-icon { width:18px; height:18px; }
.rdpc-settings-link .rdpc-icon { width:17px; height:17px; }
.rdpc-handle { position:relative; cursor:grab; touch-action:none; width:23px; height:3px; border-radius:3px; flex-shrink:0; margin:0 auto 8px; background:var(--accent); opacity:.85; }
.rdpc-handle::before { content:''; position:absolute; inset:-5px -22px; }
.rdpc-card[data-gesture='move'] .rdpc-head,.rdpc-card[data-gesture='move'] .rdpc-handle { cursor:grabbing; }
.rdpc-resize-handle { position:absolute; right:0; bottom:0; width:28px; height:24px; padding:5px; display:flex; align-items:center; justify-content:center; border:0; background:transparent; color:var(--muted); cursor:nwse-resize; touch-action:none; }
.rdpc-resize-handle .rdpc-icon { width:13px; height:13px; }
.rdpc-resize-edge { position:absolute; z-index:1; padding:0; border:0; background:transparent; color:var(--muted); touch-action:none; }
.rdpc-resize-x { right:0; top:58px; bottom:28px; width:12px; cursor:ew-resize; }
.rdpc-resize-y { bottom:0; left:12px; right:28px; height:12px; cursor:ns-resize; }
.rdpc-resize-edge::after { content:''; position:absolute; border-radius:2px; background:currentColor; opacity:.4; }
.rdpc-resize-x::after { width:2px; height:22px; top:50%; right:3px; transform:translateY(-50%); }
.rdpc-resize-y::after { width:24px; height:2px; left:50%; bottom:3px; transform:translateX(-50%); }
.rdpc-tools { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px 12px; flex-shrink:0; margin:0 0 6px; min-height:30px; color:var(--accent); font-size:12px; line-height:1.5; pointer-events:none; cursor:default; }
.rdpc-tool-item,.rdpc-tool-group { display:inline-flex; align-items:center; gap:5px; white-space:nowrap; }
.rdpc-tool-group { gap:9px; flex-wrap:wrap; margin-left:auto; }
.rdpc-tool-item .rdpc-icon { width:15px; height:15px; }
.rdpc-quote { flex-shrink:0; margin:0 0 8px; padding:9px 11px; border-radius:5px; background:var(--soft); color:var(--ink); font-size:12px; line-height:1.65; }
.rdpc-quote-text { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:3; overflow:hidden; white-space:pre-wrap; overflow-wrap:anywhere; }
.rdpc-quote-label { color:var(--accent); margin-right:7px; }
.rdpc-list { overflow-y:auto; overscroll-behavior:contain; min-height:0; flex:1; scrollbar-width:thin; scrollbar-color:var(--line) transparent; }
.rdpc-comment { padding:12px 0 5px; }
.rdpc-comment + .rdpc-comment { border-top:1px solid var(--line); margin-top:5px; }
.rdpc-name,.rdpc-reply-name { margin:0 0 7px; color:var(--muted); font-size:14px; line-height:1.65; font-weight:400; overflow-wrap:anywhere; }
.rdpc-text,.rdpc-reply-text { margin:0; color:var(--ink); font-size:14px; line-height:1.75; font-weight:400; white-space:pre-wrap; overflow-wrap:anywhere; }
.rdpc-actions { display:flex; align-items:center; justify-content:flex-end; gap:13px; min-height:42px; margin:3px 0 0; color:var(--muted); font-size:12px; }
.rdpc-vote,.rdpc-reply-toggle { display:inline-flex; align-items:center; justify-content:center; gap:5px; min-width:34px; min-height:38px; border:0; padding:0 2px; color:var(--muted); background:transparent; font-size:12px; line-height:1; font-variant-numeric:tabular-nums; }
.rdpc-vote .rdpc-icon,.rdpc-reply-toggle .rdpc-icon { width:20px; height:20px; }
.rdpc-vote[aria-pressed='true'] { color:var(--accent); }
.rdpc-vote[aria-pressed='true'] .rdpc-icon { fill:currentColor; fill-opacity:1; }
.rdpc-reply-box { background:var(--reply); border-radius:6px; padding:10px 11px 4px; margin:1px 0 8px; }
.rdpc-reply { padding:5px 0 0; }
.rdpc-reply + .rdpc-reply { border-top:1px solid var(--line); padding-top:12px; margin-top:2px; }
.rdpc-reply .rdpc-actions { min-height:36px; margin-top:0; }
.rdpc-reply .rdpc-vote { min-height:34px; }
.rdpc-reply .rdpc-icon { width:18px; height:18px; }
.rdpc-empty { color:var(--muted); margin:16px 0; font-size:13px; }
.rdpc-reply-empty { margin:4px 0 10px; color:var(--muted); font-size:12px; }
.rdpc-form { display:flex; flex-shrink:0; align-items:center; gap:9px; border-top:1px solid var(--line); margin-top:6px; padding-top:9px; }
.rdpc-input { min-width:0; width:0; flex:1; height:40px; padding:0 10px; border:1px solid var(--line); border-radius:7px; color:var(--ink); background:var(--soft); font-size:15px; }
.rdpc-input::placeholder { color:var(--muted); font-size:13px; }
.rdpc-send { min-width:40px; min-height:42px; border:0; padding:0; background:transparent; color:var(--accent); font-size:13px; }

/* 设置分页与表单组件（严格沿用原版配色变量） */
.rdpc-tabs { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; flex-shrink:0; margin:0 0 10px; padding:3px; border-radius:9px; background:var(--soft); border:1px solid var(--line); }
.rdpc-tab { min-height:32px; border:0; border-radius:7px; background:transparent; color:var(--muted); font-size:12px; font-weight:500; padding:4px 6px; transition:background .15s,color .15s; }
.rdpc-tab[aria-selected='true'] { background:var(--paper); color:var(--accent); box-shadow:0 1px 4px var(--shadow); }
.rdpc-settings-scroll { min-height:0; flex:1; overflow-y:auto; overscroll-behavior:contain; padding:0 1px 4px; scrollbar-width:thin; }
.rdpc-group { border:1px solid var(--line); border-radius:9px; margin:0 0 8px; overflow:hidden; }
.rdpc-group-head { display:flex; align-items:center; gap:8px; width:100%; min-height:38px; padding:0 11px; border:0; background:var(--soft); color:var(--ink); font-size:13px; font-weight:500; text-align:left; }
.rdpc-group-title { flex-shrink:0; white-space:nowrap; }
.rdpc-group-hint { flex:1; min-width:0; text-align:right; color:var(--muted); font-size:11px; font-weight:400; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.rdpc-group-chev { flex-shrink:0; width:7px; height:7px; margin:0 3px 3px 2px; border-right:1.5px solid var(--muted); border-bottom:1.5px solid var(--muted); transform:rotate(45deg); transition:transform .15s; }
.rdpc-group-head[aria-expanded='true'] .rdpc-group-chev { transform:rotate(-135deg); margin-bottom:-2px; }
.rdpc-group-body { padding:2px 11px 8px; }
.rdpc-group-body > .rdpc-setting:last-child { border-bottom:0; }
.rdpc-section-title { margin:12px 0 8px; color:var(--muted); font-size:12px; line-height:1.5; font-weight:400; }
.rdpc-section-title:first-child { margin-top:2px; }
.rdpc-status-card { padding:10px 12px; border-radius:9px; background:var(--soft); border:1px solid var(--line); margin-bottom:10px; }
.rdpc-status-text { font-size:12px; line-height:1.6; color:var(--ink); white-space:pre-line; overflow-wrap:anywhere; }
.rdpc-status-bar { display:flex; flex-wrap:wrap; align-items:center; gap:7px; margin-top:8px; }
.rdpc-status-floor { display:flex; align-items:center; gap:7px; margin-top:8px; }
.rdpc-status-floor > span { flex-shrink:0; font-size:11px; color:var(--muted); }
.rdpc-status-floor select { flex:1; min-width:0; min-height:28px; padding:2px 6px; border:1px solid var(--line); border-radius:6px; background:var(--paper); color:var(--ink); font-size:11px; }
.rdpc-status-floor select:disabled { opacity:.6; }
.rdpc-floor-hint { margin:6px 0 0; font-size:10px; line-height:1.5; color:var(--muted); }
.rdpc-seg { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; margin:4px 0 8px; }
.rdpc-seg-btn { white-space:nowrap; min-height:34px; border:1px solid var(--line); border-radius:7px; background:transparent; color:var(--muted); font-size:12px; padding:4px 6px; }
.rdpc-seg-btn[aria-pressed='true'] { color:var(--accent); border-color:var(--accent); background:var(--soft); font-weight:500; }
.rdpc-themes { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin-bottom:12px; }
.rdpc-theme-card { min-width:0; display:flex; flex-direction:column; align-items:center; gap:6px; border:1px solid var(--line); border-radius:8px; padding:8px 5px 6px; background:transparent; color:var(--muted); font-size:11px; line-height:1.4; }
.rdpc-theme-card[aria-pressed='true'] { color:var(--accent); border-color:var(--accent); box-shadow:inset 0 0 0 .3px var(--accent); }
.rdpc-theme-preview { display:block; position:relative; width:38px; height:23px; border:1px solid rgba(70,90,80,.12); border-radius:4px; background:var(--preview-paper); overflow:hidden; }
.rdpc-theme-preview::before,.rdpc-theme-preview::after { content:''; position:absolute; left:7px; height:2px; border-radius:2px; background:var(--preview-ink); opacity:.65; }
.rdpc-theme-preview::before { top:7px; width:22px; }.rdpc-theme-preview::after { top:13px; width:15px; background:var(--preview-accent); }
.rdpc-setting { display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:44px; border-bottom:1px solid var(--line); padding:5px 0; }
.rdpc-setting label,.rdpc-setting-label { flex:1; font-size:13px; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.rdpc-setting input[type='number'] { width:72px; min-height:34px; border:1px solid var(--line); border-radius:7px; padding:4px 6px; background:var(--soft); color:var(--ink); font-size:14px; }
.rdpc-setting input[type='text'],.rdpc-setting input[type='password'],.rdpc-setting select { min-width:0; flex:1; max-width:240px; min-height:34px; border:1px solid var(--line); border-radius:7px; padding:4px 8px; background:var(--soft); color:var(--ink); font-size:13px; }
.rdpc-setting input[type='checkbox'] { width:18px; height:18px; margin:0 2px 0 0; accent-color:var(--accent); flex-shrink:0; }
.rdpc-field { display:flex; flex-direction:column; gap:5px; padding:7px 0; border-bottom:1px solid var(--line); }
.rdpc-field-head { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.rdpc-field-label { font-size:12px; color:var(--muted); }
.rdpc-textarea { width:100%; min-height:96px; resize:vertical; padding:8px 10px; border:1px solid var(--line); border-radius:8px; background:var(--soft); color:var(--ink); font-size:12px; line-height:1.6; }
.rdpc-textarea.rdpc-tall { min-height:165px; }
.rdpc-textarea.rdpc-short { min-height:56px; }
.rdpc-inline-row { display:flex; align-items:center; gap:6px; flex-wrap:nowrap; min-width:0; }
.rdpc-inline-row select,.rdpc-inline-row input[type='text'] { flex:1; min-width:0; min-height:34px; border:1px solid var(--line); border-radius:7px; padding:4px 8px; background:var(--soft); color:var(--ink); font-size:12px; }
.rdpc-block-list { display:flex; flex-direction:column; gap:6px; margin:6px 0 10px; }
.rdpc-block-row { display:flex; align-items:center; flex-wrap:nowrap; gap:5px; padding:7px 9px; border:1px solid var(--line); border-radius:8px; background:var(--soft); font-size:12px; }
.rdpc-block-name { flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--ink); font-weight:500; }
.rdpc-chip-row { display:flex; flex-wrap:nowrap; gap:5px; overflow-x:auto; scrollbar-width:none; margin-bottom:6px; }
.rdpc-chip-row::-webkit-scrollbar { display:none; }
.rdpc-chip { flex-shrink:0; white-space:nowrap; border:1px solid var(--line); border-radius:6px; padding:2px 7px; background:var(--paper); color:var(--accent); font-size:11px; }
.rdpc-mini-btn { flex-shrink:0; min-height:28px; padding:2px 8px; border:1px solid var(--line); border-radius:6px; background:var(--paper); color:var(--ink); font-size:11px; white-space:nowrap; }
.rdpc-mini-btn.rdpc-accent { color:var(--accent); border-color:var(--accent); }
.rdpc-mini-btn.rdpc-danger { color:#c05656; }
.rdpc-inline-box { display:flex; align-items:center; gap:6px; padding:8px; margin:6px 0; border:1px solid var(--accent); border-radius:8px; background:var(--soft); }
.rdpc-inline-box input { flex:1; min-width:0; min-height:30px; padding:3px 8px; border:1px solid var(--line); border-radius:6px; background:var(--paper); color:var(--ink); font-size:12px; }
.rdpc-preview-box { margin:8px 0; padding:9px 10px; border:1px solid var(--line); border-radius:8px; background:var(--soft); font-size:11px; line-height:1.55; max-height:220px; overflow:auto; white-space:pre-wrap; overflow-wrap:anywhere; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; }
.rdpc-range-setting { display:block; padding:8px 0; }
.rdpc-range-inputs { display:flex; align-items:center; justify-content:flex-end; gap:8px; margin-top:6px; color:var(--muted); font-size:12px; }
.rdpc-range-inputs input[type='number'] { width:62px; }
.rdpc-color-input { width:40px; height:28px; padding:1px; border:1px solid var(--line); border-radius:5px; background:transparent; cursor:pointer; }
.rdpc-color-input::-webkit-color-swatch-wrapper { padding:1px; }.rdpc-color-input::-webkit-color-swatch { border:0; border-radius:3px; }
.rdpc-range { display:grid; grid-template-columns:minmax(62px,1fr) minmax(65px,1.4fr) 35px; gap:6px; }
.rdpc-range input { min-width:0; width:100%; height:32px; margin:0; accent-color:var(--accent); touch-action:pan-y; }
.rdpc-range output { color:var(--muted); text-align:right; font-size:12px; }
.rdpc-color-section { border-top:1px solid var(--line); margin-top:4px; }
.rdpc-help { color:var(--muted); font-size:11px; line-height:1.65; margin:7px 0; }
.rdpc-setting-actions { display:flex; flex-shrink:0; justify-content:space-between; align-items:center; gap:8px; padding-top:10px; border-top:1px solid var(--line); margin-top:6px; }
.rdpc-button { min-height:36px; padding:6px 12px; border:1px solid var(--line); border-radius:7px; background:var(--soft); color:var(--ink); font-size:12px; white-space:nowrap; }
.rdpc-primary { background:var(--accent); color:var(--button-ink,#fff); border-color:transparent; }
.rdpc-toast { position:absolute; pointer-events:none; top:calc(18px + env(safe-area-inset-top,0px)); left:50%; transform:translateX(-50%); width:max-content; max-width:calc(100% - 32px); padding:9px 14px; border:1px solid var(--line); border-radius:10px; box-shadow:0 5px 22px var(--shadow); background:var(--paper); color:var(--ink); backdrop-filter:var(--rdpc-backdrop); -webkit-backdrop-filter:var(--rdpc-backdrop); font-size:13px; line-height:1.6; white-space:pre-wrap; overflow-wrap:anywhere; }
.rdpc-live { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
.rdpc-card[data-rdpc-compact='true'] .rdpc-quote,.rdpc-card[data-rdpc-compact='true'] .rdpc-tools { display:none; }
:host([data-rdpc-keyboard='true']) .rdpc-card { max-height:calc(var(--rdpc-visible-height,100vh) - 20px); }
@media(max-width:340px) { .rdpc-card { padding-left:11px; padding-right:11px; }.rdpc-head { grid-template-columns:66px minmax(0,1fr) 66px; }.rdpc-icon-button { width:33px; }.rdpc-themes { gap:6px; } }
@media(max-height:470px) { .rdpc-card { max-height:calc(var(--rdpc-visible-height,100vh) - 20px); }.rdpc-quote-text { -webkit-line-clamp:1; } }
`;

  const PALETTES = Object.freeze({
    jinjiang: { paper: '#ffffff', ink: '#2d2d2d', muted: '#aeaeae', accent: '#2a9c8f', soft: '#f4fafa', reply: '#ebebeb' },
    day: { paper: '#fbfbf8', ink: '#343b3c', muted: '#89928e', accent: '#7b9b8b', soft: '#f0f3ee' },
    night: { paper: '#232725', ink: '#dce3dc', muted: '#93a397', accent: '#a8b8a7', soft: '#2c342e' },
    blue: { paper: '#f3f7fa', ink: '#384651', muted: '#8193a0', accent: '#7b9bab', soft: '#e9f0f5' },
    pink: { paper: '#fbf6f7', ink: '#57484d', muted: '#a18d94', accent: '#b08e9b', soft: '#f3e9ee' },
    green: { paper: '#f5f7f1', ink: '#414c43', muted: '#8a9786', accent: '#90a184', soft: '#eaf0e4' },
  });
  const DEFAULT_COLORS = Object.freeze({ ...PALETTES.jinjiang });
  const THEMES = [['jinjiang', '晋江原皮'], ['auto', '跟随页面'], ['blue', '浅蓝'], ['pink', '浅粉'], ['green', '浅绿'], ['day', '日间'], ['night', '夜间'], ['glass', '透明玻璃'], ['custom', '自定义']];
  const COLOR_FIELDS = [['paper', '背景'], ['ink', '文字'], ['muted', '读者名'], ['accent', '强调色'], ['soft', '原文框底色'], ['reply', '展开回复底色']];
  const TABS = [['general', '常规'], ['api', '接口'], ['prompt', '提示词'], ['appearance', '外观']];

  let controller = null, activeRecord = null, activeSave = null, card = null, list = null;
  let commentInput = null, sendButton = null, settingsReturn = null;
  let activeSettingsTab = 'general';
  let restoreFocus = null, themeAnchor = null, watchedAncestors = [], themeFrame = 0, refreshSheets = false;
  let disposed = false, toastTimer = 0, inTopLayer = false, state = { busy: false, status: '', apiJob: null };
  let prefs = normalizePrefs({}), confirmedPrefs = normalizePrefs({}), prefsLoaded = false;
  let settingsView = null, preferenceTimer = 0, preferenceBusy = false, lastPageDark = false, lastJobRunning = false;
  let geometryFrame = 0, geometry = null, gesture = null, cardResizeObserver = null;
  const preferenceOps = [], expandedComments = new Set(), pendingRecords = new WeakSet();

  const style = doc.createElement('style');
  style.dataset.rdpcUiStyle = 'true'; style.textContent = MARKER_CSS;
  (doc.head || doc.documentElement).append(style);

  const host = doc.createElement('div'); host.dataset.rdpcUi = 'true';
  host.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;transform:none!important;translate:none!important;rotate:none!important;scale:none!important;filter:none!important;perspective:none!important;contain:none!important;overflow:visible!important;z-index:2147483647!important;pointer-events:none!important;box-sizing:border-box!important;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif!important;font-size:14px!important;line-height:1.55!important;text-align:left!important;-webkit-text-fill-color:currentColor!important;';
  const shadow = host.attachShadow({ mode: 'open' }), localStyle = doc.createElement('style');
  localStyle.textContent = UI_CSS; shadow.append(localStyle);

  const overlay = node('div', 'rdpc-overlay'); overlay.hidden = true;
  // 防止点击遮罩关闭弹窗时冒泡触发 ST 顶栏扩展抽屉收起
  for (const ev of ['pointerdown', 'mousedown', 'touchstart']) {
    overlay.addEventListener(ev, event => event.stopPropagation());
  }
  overlay.addEventListener('click', event => { event.stopPropagation(); close(); });

  const toast = node('div', 'rdpc-toast'); toast.hidden = true; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
  const live = node('div', 'rdpc-live'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  const safeAreaProbe = node('div'); safeAreaProbe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
  shadow.append(overlay, toast, live, safeAreaProbe);
  (doc.body || doc.documentElement).append(host);

  function node(tag, className, text) {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = String(text);
    return el;
  }
  function number(value, fallback = 0) { const n = Number(value); return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback; }
  function bounded(value, min, max, fallback) { if (value === null || value === undefined || typeof value === 'boolean' || value === '') return fallback; const n = Number(value); return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback; }
  function isHex(value) { return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value); }
  function normalizeRange(value, fallback) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...fallback };
    const min = bounded(value.min, 1, 12, fallback.min), max = bounded(value.max, 1, 12, fallback.max);
    return min <= max ? { min, max } : { ...fallback };
  }
  function normalizeSize(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.width !== 'number' || !Number.isFinite(value.width) || typeof value.height !== 'number' || !Number.isFinite(value.height)) return null;
    return { width: bounded(value.width, 240, 1200, 480), height: bounded(value.height, 180, 1600, 520) };
  }
  function normalizePrefs(raw) {
    const value = raw && typeof raw === 'object' ? raw : {};
    const colors = { ...DEFAULT_COLORS };
    for (const key of Object.keys(colors)) if (isHex(value.customColors?.[key])) colors[key] = value.customColors[key].toLowerCase();
    if (!isHex(value.customColors?.reply) && isHex(value.customColors?.soft)) colors.reply = value.customColors.soft.toLowerCase();
    const position = value.panelPosition, validPosition = position && typeof position === 'object' && typeof position.x === 'number' && Number.isFinite(position.x) && typeof position.y === 'number' && Number.isFinite(position.y);
    const presets = Array.isArray(value.promptPresets) && value.promptPresets.length ? value.promptPresets.map(p => ({ ...p })) : DP_DEFAULT_PRESETS.map(p => ({ ...p }));
    const blocks = Array.isArray(value.promptBlocks) && value.promptBlocks.length ? value.promptBlocks.map(b => ({ ...b })) : DP_DEFAULT_PROMPT_BLOCKS.map(b => ({ ...b }));
    return {
      mode: DP_MODE_SET.has(value.mode) ? value.mode : DP_DEFAULTS.mode,
      channelKey: typeof value.channelKey === 'string' ? value.channelKey : '',
      model: typeof value.model === 'string' ? value.model : '',
      overrideTemp: value.overrideTemp ?? null,
      overrideMaxTokens: value.overrideMaxTokens ?? null,
      stream: Boolean(value.stream),
      prefill: value.prefill !== false,
      contextFloors: bounded(value.contextFloors, 0, 10, DP_DEFAULTS.contextFloors),
      includeWorldInfo: value.includeWorldInfo === true,
      historySource: value.historySource === 'baibai' ? 'baibai' : 'floors',
      reuseBaibaiStripTags: value.reuseBaibaiStripTags !== false,
      customStripTags: typeof value.customStripTags === 'string' ? value.customStripTags : '',
      activePresetId: presets.some(p => p.id === value.activePresetId) ? value.activePresetId : presets[0].id,
      promptPresets: presets,
      promptBlocks: blocks,
      appearanceRevision: 2,
      pointRange: normalizeRange(value.pointRange, { min: 3, max: 6 }),
      commentRange: normalizeRange(value.commentRange, { min: 2, max: 5 }),
      markerScale: bounded(value.markerScale, 55, 75, 64),
      theme: THEMES.some(([key]) => key === value.theme) ? value.theme : 'jinjiang',
      glassEnabled: value.glassEnabled === true,
      glassBlur: bounded(value.glassBlur, 0, 40, 12),
      customColors: colors,
      panelScale: bounded(value.panelScale, 60, 140, 100),
      panelSize: normalizeSize(value.panelSize),
      panelPosition: validPosition ? { x: Math.max(0, Math.min(1, position.x)), y: Math.max(0, Math.min(1, position.y)) } : null,
    };
  }
  function mergePatch(base, patch) {
    const next = { ...base, ...patch };
    for (const key of ['customColors', 'pointRange', 'commentRange', 'panelSize', 'panelPosition']) {
      if (base[key] && patch[key]) next[key] = { ...base[key], ...patch[key] };
    }
    return next;
  }
  function mergePrefs(base, patch) { return normalizePrefs(mergePatch(base, patch)); }
  function readPreferences() {
    if (preferenceOps.length || preferenceBusy) return;
    try {
      if (controller?.getSettings) {
        confirmedPrefs = normalizePrefs(controller.getSettings());
        prefs = normalizePrefs(confirmedPrefs);
        prefsLoaded = true;
      }
    } catch (_) {}
  }
  function recomputePreview() {
    prefs = preferenceOps.reduce((value, op) => mergePrefs(value, op.patch), confirmedPrefs);
    safeAppearance(); refreshSettingsView(); queueGeometry();
  }
  function queuePreferencePatch(patch) {
    if (disposed || !controller?.setSettings) return Promise.resolve(false);
    if (!prefsLoaded) readPreferences();
    let tail = preferenceOps[preferenceOps.length - 1];
    if (!tail || tail.started) { tail = { patch: {}, started: false, waiters: [] }; preferenceOps.push(tail); }
    tail.patch = mergePatch(tail.patch, patch);
    const promise = new Promise(resolve => tail.waiters.push(resolve));
    recomputePreview();
    if (!preferenceBusy && !preferenceTimer) preferenceTimer = win.setTimeout(() => { preferenceTimer = 0; void flushPreferenceOps(); }, 100);
    return promise;
  }
  async function flushPreferenceOps() {
    if (preferenceBusy || disposed) return; preferenceBusy = true;
    try {
      while (preferenceOps.length && !disposed) {
        const op = preferenceOps[0], currentController = controller; op.started = true; let ok = false;
        try {
          if (!currentController?.setSettings) throw new Error('设置尚未就绪');
          const result = await currentController.setSettings(op.patch);
          if (result === false) throw new Error('设置未保存');
          confirmedPrefs = normalizePrefs(result && typeof result === 'object' ? result : currentController.getSettings?.() || mergePrefs(confirmedPrefs, op.patch));
          ok = true;
        } catch (_) { if (!disposed) notice('设置未能保存，已恢复上次设置', true); }
        const index = preferenceOps.indexOf(op); if (index >= 0) preferenceOps.splice(index, 1);
        if (!disposed) { recomputePreview(); if (ok) currentController?.refreshMarkers?.(); }
        op.waiters.forEach(resolve => resolve(ok));
      }
    } finally { preferenceBusy = false; }
  }

  function glassOn(value = prefs) { return value.theme === 'glass' || value.glassEnabled === true; }
  function basePalette(value = prefs, dark = lastPageDark) {
    if (value.theme === 'custom') return { ...value.customColors };
    const palette = PALETTES[value.theme] || PALETTES[dark ? 'night' : 'day'];
    return { ...palette, reply: palette.reply || palette.soft };
  }
  function rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); }
  function rgba(hex, alpha) { return 'rgba(' + rgb(hex).join(',') + ',' + alpha + ')'; }
  function luminance(color) { return color[0] * .2126 + color[1] * .7152 + color[2] * .0722; }
  function applyPalette(dark) {
    lastPageDark = Boolean(dark);
    const palette = basePalette(), glass = glassOn(), surfaceDark = luminance(rgb(palette.paper)) < 135;
    host.dataset.rdpcTheme = surfaceDark ? 'dark' : 'light';
    host.dataset.rdpcPalette = prefs.theme;
    host.dataset.rdpcGlass = String(glass);
    for (const key of Object.keys(DEFAULT_COLORS)) {
      host.style.setProperty('--' + key, glass && (key === 'paper' || key === 'soft' || key === 'reply')
        ? rgba(palette[key], key === 'paper' ? (surfaceDark ? .34 : .32) : (surfaceDark ? .28 : .24))
        : palette[key]);
    }
    host.style.setProperty('--line', rgba(palette.ink, surfaceDark ? .12 : .11));
    host.style.setProperty('--shadow', surfaceDark ? 'rgba(0,0,0,.32)' : 'rgba(34,45,39,.13)');
    host.style.setProperty('--button-ink', luminance(rgb(palette.accent)) > 165 ? '#29332d' : '#ffffff');
    host.style.setProperty('--rdpc-glass-blur', prefs.glassBlur + 'px');
    host.style.setProperty('--rdpc-backdrop', glass ? 'blur(' + prefs.glassBlur + 'px) saturate(108%)' : 'none');
    host.style.setProperty('color-scheme', surfaceDark ? 'dark' : 'light', 'important');
  }

  function icon(name) {
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'rdpc-icon'); svg.setAttribute('aria-hidden', 'true');
    const paths = {
      up: ['M7 10v11H3V10h4Z', 'M7 10l4.5-7c.8-1.2 2.5-.7 2.5.8V8h5.1c1.3 0 2.2 1.2 1.9 2.4l-1.8 8.5c-.3 1.2-1.3 2.1-2.6 2.1H7Z'],
      down: ['M7 14V3H3v11h4Z', 'M7 14l4.5 7c.8 1.2 2.5.7 2.5-.8V16h5.1c1.3 0 2.2-1.2 1.9-2.4l-1.8-8.5C18.9 3.9 17.9 3 16.6 3H7Z'],
      reply: ['M19.5 4.5h-15A2 2 0 0 0 2.5 6.5v10a2 2 0 0 0 2 2h10l4 3v-3h1a2 2 0 0 0 2-2v-10a2 2 0 0 0-2-2Z', 'M7 11.5h.01M12 11.5h.01M17 11.5h.01'],
      close: ['M6 6l12 12M18 6 6 18'],
      settings: ['M4 7h7M15 7h5M4 17h3M11 17h9', 'M11 4v6M7 14v6'],
      resize: ['M8 20 20 8M14 20l6-6M20 20h.01'],
      help: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M9.5 8a2.5 2.5 0 0 1 5 .4c0 1.8-2.5 2-2.5 4M12 17h.01'],
      refresh: ['M20 7a9 9 0 0 0-16 2M20 3v4h-4', 'M4 17a9 9 0 0 0 16-2M4 21v-4h4'],
      grid: ['M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'],
    };
    for (const d of paths[name] || paths.reply) {
      const p = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d); svg.append(p);
    }
    return svg;
  }

  function showSurface() { if (disposed || inTopLayer || typeof host.showPopover !== 'function') return; try { host.setAttribute('popover', 'manual'); host.showPopover(); inTopLayer = true; } catch (_) { host.removeAttribute('popover'); inTopLayer = false; } }
  function releaseSurface() { if (card || !toast.hidden) return; if (inTopLayer) try { host.hidePopover(); } catch (_) {} host.removeAttribute('popover'); inTopLayer = false; }

  function cssColor(value) {
    const source = String(value || '').trim().toLowerCase();
    if (source === 'transparent') return [0, 0, 0, 0];
    const match = source.match(/^rgba?\(([^)]+)\)$/);
    const wide = source.match(/^color\((?:srgb|display-p3)\s+([^)]+)\)$/);
    if (!match && !wide) return null;
    const parts = (match ? match[1] : wide[1]).split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const cl = (n, max) => Math.min(max, Math.max(0, n));
    const c = parts.slice(0, 3).map(part => { const n = parseFloat(part); return cl(part.endsWith('%') ? n * 2.55 : wide ? n * 255 : n, 255); });
    const a = parts[3] === undefined ? 1 : cl(parseFloat(parts[3]) / (parts[3].endsWith('%') ? 100 : 1), 1);
    return c.every(Number.isFinite) && Number.isFinite(a) ? [...c, a] : null;
  }
  function themeToken(value) {
    const text = String(value || '').trim().toLowerCase();
    if (/(?:^|[\s_-])(?:dark|night)(?:$|[\s_-])/.test(text) || /夜间|深色|暗色/.test(text)) return true;
    if (/(?:^|[\s_-])(?:light|day)(?:$|[\s_-])/.test(text) || /日间|浅色|亮色/.test(text)) return false;
    return null;
  }
  function explicitTheme(el) {
    for (const attr of Array.from(el.attributes || [])) {
      if (!/(?:theme|mode|scheme|appearance)/i.test(attr.name) || attr.name === 'class' || attr.name === 'style') continue;
      const result = themeToken(attr.value);
      if (result !== null) return result;
    }
    for (const value of Array.from(el.classList || [])) {
      if (/(?:^|[-_])(?:text|font|border|icon|button|btn|bg)(?:$|[-_])/.test(value)) continue;
      const result = themeToken(value);
      if (result !== null) return result;
    }
    return null;
  }
  function resolveAnchor(candidate) {
    if (candidate && candidate.nodeType === 3) candidate = candidate.parentElement;
    const usable = el => el && el.nodeType === 1 && el.isConnected && el !== host && el.getRootNode() !== shadow;
    if (usable(candidate)) return candidate;
    if (usable(themeAnchor)) return themeAnchor;
    const focused = doc.activeElement;
    if (usable(focused) && focused.closest && focused.closest('.rdpc-marker')) return focused;
    return doc.querySelector('#chat .mes.last_mes .mes_text') || doc.querySelector('#chat .mes:last-child .mes_text') || doc.getElementById('chat') || doc.body || doc.documentElement;
  }
  function ancestorChain(anchor) {
    const result = [], seen = new Set();
    for (let el = anchor; el && result.length < 64 && !seen.has(el);) {
      if (el.nodeType !== 1) break;
      seen.add(el); result.push(el);
      const root = el.getRootNode && el.getRootNode();
      el = el.parentElement || (root && root.host) || null;
    }
    return result;
  }
  function watchAppearance() {
    if (disposed || (!card && toast.hidden)) return;
    const chain = ancestorChain(resolveAnchor(themeAnchor));
    if (!refreshSheets && chain.length === watchedAncestors.length && chain.every((el, i) => el === watchedAncestors[i])) return;
    refreshSheets = false;
    themeObserver.disconnect(); sheetObserver.disconnect();
    watchedAncestors = chain;
    for (const el of chain) themeObserver.observe(el, { attributes: true, childList: true });
    if (doc.head) sheetObserver.observe(doc.head, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['media', 'href', 'disabled', 'rel', 'type'] });
  }
  function stopAppearanceWatch() {
    if (card || !toast.hidden) return;
    themeObserver.disconnect(); sheetObserver.disconnect(); watchedAncestors = [];
    if (themeFrame) { win.cancelAnimationFrame(themeFrame); themeFrame = 0; }
  }
  function queueAppearance() {
    if (disposed || themeFrame || (!card && toast.hidden)) return;
    themeFrame = win.requestAnimationFrame(() => {
      themeFrame = 0;
      if (disposed || (!card && toast.hidden)) return;
      safeAppearance(); refreshSettingsView(); watchAppearance();
    });
  }
  function safeAppearance() {
    try { syncAppearance(); }
    catch (_) { let dark = false; try { dark = Boolean(win.matchMedia?.('(prefers-color-scheme: dark)')?.matches); } catch (_) {} applyPalette(dark); }
  }
  function syncAppearance() {
    if (disposed) return;
    themeAnchor = resolveAnchor(themeAnchor);
    const chain = ancestorChain(themeAnchor);
    let dark = null, background = null, hasImage = false, inheritedScheme = null;
    const foreground = cssColor((themeAnchor.ownerDocument.defaultView || win).getComputedStyle(themeAnchor).color);
    const sampled = [];
    for (const el of chain) { const explicit = explicitTheme(el); if (explicit !== null) { dark = explicit; break; } }
    for (const el of chain) {
      if (dark !== null) break;
      const computed = (el.ownerDocument.defaultView || win).getComputedStyle(el);
      const color = cssColor(computed.backgroundColor);
      sampled.push(color);
      if (computed.backgroundImage && computed.backgroundImage !== 'none') hasImage = true;
      if (inheritedScheme === null && /^(?:dark|light)$/.test(computed.colorScheme)) inheritedScheme = computed.colorScheme === 'dark';
      if (color && color[3] >= .98) { background = color.slice(0, 3); break; }
    }
    if (dark === null) {
      if (hasImage && foreground && (luminance(foreground) > 180 || luminance(foreground) < 65)) dark = luminance(foreground) > 180;
      else if (background) {
        const opaqueIndex = sampled.findIndex(color => color && color[3] >= .98);
        for (let i = opaqueIndex - 1; i >= 0; i--) {
          const color = sampled[i];
          if (color && color[3]) background = background.map((channel, j) => color[j] * color[3] + channel * (1 - color[3]));
        }
        dark = luminance(background) < 135;
      } else if (foreground && (luminance(foreground) > 170 || luminance(foreground) < 85)) dark = luminance(foreground) > 170;
      else dark = inheritedScheme !== null ? inheritedScheme : Boolean(win.matchMedia && win.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    applyPalette(dark);
  }

  function viewportBounds() {
    const vv = win.visualViewport;
    const positive = (value, fallback) => Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : fallback;
    const width = positive(vv?.width, positive(win.innerWidth, doc.documentElement.clientWidth || 800));
    const height = positive(vv?.height, positive(win.innerHeight, doc.documentElement.clientHeight || 600));
    let insets = {}; try { insets = win.getComputedStyle(safeAreaProbe); } catch (_) {}
    const inset = key => Math.max(0, parseFloat(insets[key]) || 0);
    const left = (Number(vv?.offsetLeft) || 0) + 8 + inset('paddingLeft');
    const top = (Number(vv?.offsetTop) || 0) + 8 + inset('paddingTop');
    return { left, top, width: Math.max(1, width - 16 - inset('paddingLeft') - inset('paddingRight')), height: Math.max(1, height - 16 - inset('paddingTop') - inset('paddingBottom')), visibleHeight: height };
  }

  function refreshScaleView() {
    if (!settingsView?.scaleInput) return;
    const max = Math.max(60, Math.min(140, Math.floor((geometry?.maxScale || 1.4) * 100)));
    settingsView.scaleInput.max = String(max);
    settingsView.scaleInput.value = String(Math.min(max, gesture?.scale ?? prefs.panelScale));
    settingsView.scaleOutput.textContent = Math.round((geometry?.scale || Math.min(prefs.panelScale, max) / 100) * 100) + '%';
    const size = gesture?.size || prefs.panelSize || { width: geometry?.baseWidth || 480, height: geometry?.baseHeight || 520 };
    for (const key of ['width', 'height']) {
      const input = settingsView.size?.[key];
      if (input && shadow.activeElement !== input) input.value = String(Math.round(size[key]));
    }
  }

  function applyPanelGeometry() {
    if (disposed || !card) return null;
    const bounds = viewportBounds(), size = gesture?.size || prefs.panelSize;
    const wantedWidth = size?.width || Math.min(480, bounds.width);
    const fittedWidth = Math.min(size ? 240 : wantedWidth, bounds.width);
    const maxScale = Math.min(1.4, bounds.width / fittedWidth), requested = (gesture?.scale ?? prefs.panelScale) / 100;
    const scale = Math.max(.6, Math.min(maxScale, requested));
    const baseWidth = Math.min(wantedWidth, bounds.width / scale);
    const heightRatio = host.dataset.rdpcKeyboard === 'true' || bounds.visibleHeight < 470 ? 1 : (card.classList.contains('rdpc-settings') ? .82 : .63);
    const logicalMax = Math.max(1, Math.min(size?.height || bounds.visibleHeight * heightRatio, bounds.height / scale));
    card.style.width = baseWidth + 'px'; card.style.maxHeight = logicalMax + 'px'; card.style.height = size ? logicalMax + 'px' : ''; card.dataset.rdpcCompact = String(logicalMax < 270);
    const baseHeight = size ? logicalMax : Math.max(1, Math.min(card.offsetHeight || card.scrollHeight || logicalMax, logicalMax));
    const width = baseWidth * scale, height = baseHeight * scale, travelX = Math.max(0, bounds.width - width), travelY = Math.max(0, bounds.height - height);
    let position = gesture?.position || prefs.panelPosition || { x: .5, y: 1 };
    let left = bounds.left + travelX * position.x, top = bounds.top + travelY * position.y;
    if (gesture?.mode.startsWith('resize')) {
      left = Math.max(bounds.left, Math.min(bounds.left + travelX, gesture.anchor.left));
      top = Math.max(bounds.top, Math.min(bounds.top + travelY, gesture.anchor.top));
      position = { x: travelX ? (left - bounds.left) / travelX : .5, y: travelY ? (top - bounds.top) / travelY : 1 };
      gesture.position = position;
    }
    card.style.transform = 'translate(' + left.toFixed(2) + 'px,' + top.toFixed(2) + 'px) scale(' + scale.toFixed(4) + ')';
    card.dataset.rdpcScale = String(Math.round(scale * 100));
    geometry = { bounds, baseWidth, baseHeight, width, height, travelX, travelY, left, top, scale, maxScale, position: { ...position }, size: size ? { ...size } : null };
    refreshScaleView(); return geometry;
  }

  function queueGeometry() {
    if (disposed || !card || geometryFrame) return;
    geometryFrame = win.requestAnimationFrame(() => { geometryFrame = 0; applyPanelGeometry(); });
  }
  function detachGestureListeners() {
    win.removeEventListener('pointermove', onGestureMove, true);
    win.removeEventListener('pointerup', onGestureUp, true);
    win.removeEventListener('pointercancel', onGestureCancel, true);
    win.removeEventListener('lostpointercapture', onLostPointerCapture, true);
    win.removeEventListener('blur', onGestureCancel, true);
  }
  function cancelGesture(redraw = true) {
    const previous = gesture; gesture = null; detachGestureListeners();
    if (card) delete card.dataset.gesture;
    if (previous) try { previous.capture.releasePointerCapture?.(previous.pointerId); } catch (_) {}
    if (redraw) applyPanelGeometry();
  }
  function beginGesture(event, mode, capture) {
    if (disposed || !card || gesture || event.isPrimary === false || (event.button !== undefined && event.button !== 0)) return;
    if (mode === 'move' && event.target?.closest?.('button,input,textarea,select,a,[contenteditable="true"]')) return;
    const measured = applyPanelGeometry(); if (!measured) return;
    event.preventDefault(); event.stopPropagation();
    gesture = { mode, capture, pointerId: event.pointerId, startX: Number(event.clientX) || 0, startY: Number(event.clientY) || 0, start: { ...measured }, anchor: { left: measured.left, top: measured.top }, position: { ...measured.position }, scale: Math.round(measured.scale * 100), size: mode === 'move' ? null : { width: prefs.panelSize?.width || measured.baseWidth, height: prefs.panelSize?.height || measured.baseHeight }, moved: false };
    card.dataset.gesture = mode;
    try { capture.setPointerCapture?.(event.pointerId); } catch (_) {}
    win.addEventListener('pointermove', onGestureMove, { capture: true, passive: false });
    win.addEventListener('pointerup', onGestureUp, true);
    win.addEventListener('pointercancel', onGestureCancel, true);
    win.addEventListener('lostpointercapture', onLostPointerCapture, true);
    win.addEventListener('blur', onGestureCancel, true);
  }
  function onGestureMove(event) {
    const current = gesture; if (!current || event.pointerId !== current.pointerId) return;
    const dx = (Number(event.clientX) || 0) - current.startX, dy = (Number(event.clientY) || 0) - current.startY;
    if (!current.moved && Math.hypot(dx, dy) < 4) return;
    current.moved = true; event.preventDefault(); event.stopPropagation();
    if (current.mode === 'move') {
      const start = current.start;
      current.position = { x: start.travelX ? Math.max(0, Math.min(1, (start.left + dx - start.bounds.left) / start.travelX)) : .5, y: start.travelY ? Math.max(0, Math.min(1, (start.top + dy - start.bounds.top) / start.travelY)) : 1 };
    } else {
      const start = current.start;
      if (current.mode === 'resize-x' || current.mode === 'resize-both') current.size.width = bounded(start.baseWidth + dx / start.scale, 240, 1200, start.baseWidth);
      if (current.mode === 'resize-y' || current.mode === 'resize-both') current.size.height = bounded(start.baseHeight + dy / start.scale, 180, 1600, start.baseHeight);
    }
    applyPanelGeometry();
  }
  function onGestureUp(event) {
    const current = gesture; if (!current || event.pointerId !== current.pointerId) return;
    if (current.moved) { event.preventDefault(); event.stopPropagation(); }
    const patch = current.mode.startsWith('resize') ? { panelSize: { ...current.size }, panelScale: current.scale, panelPosition: { ...current.position } } : { panelPosition: { ...current.position } };
    cancelGesture(false);
    if (current.moved) void queuePreferencePatch(patch); else applyPanelGeometry();
  }
  function onGestureCancel(event) { if (gesture && (event.type === 'blur' || event.pointerId === gesture.pointerId)) cancelGesture(); }
  function onLostPointerCapture(event) { if (gesture && event.pointerId === gesture.pointerId && event.target === gesture.capture) cancelGesture(); }
  function syncViewport() {
    const viewport = win.visualViewport, visibleHeight = viewport?.height || win.innerHeight || 600;
    const keyboard = viewport ? Math.max(0, (win.innerHeight || visibleHeight) - visibleHeight - (viewport.offsetTop || 0)) : 0;
    host.dataset.rdpcKeyboard = keyboard > 80 ? 'true' : 'false';
    host.style.setProperty('--rdpc-visible-height', Math.max(1, visibleHeight) + 'px');
    host.style.setProperty('--rdpc-keyboard', keyboard + 'px');
    if (gesture) cancelGesture(false); queueGeometry();
  }
  function notice(message, error = false) {
    if (disposed) return; safeAppearance(); showSurface(); win.clearTimeout(toastTimer);
    toast.setAttribute('role', error ? 'alert' : 'status'); toast.textContent = String(message || ''); toast.hidden = !message; watchAppearance();
    toastTimer = win.setTimeout(() => { toast.hidden = true; stopAppearanceWatch(); releaseSurface(); }, error ? 6000 : 3000);
  }
  function close(restore = true) {
    cancelGesture(false); if (geometryFrame) { win.cancelAnimationFrame(geometryFrame); geometryFrame = 0; }
    if (cardResizeObserver) { cardResizeObserver.disconnect(); cardResizeObserver = null; } geometry = null;
    if (card) card.remove(); card = list = commentInput = sendButton = null; settingsView = null; settingsReturn = null; activeRecord = activeSave = null; expandedComments.clear(); overlay.hidden = true;
    if (restore && restoreFocus?.isConnected && !/^(INPUT|TEXTAREA)$/.test(restoreFocus.tagName)) try { restoreFocus.focus({ preventScroll: true }); } catch (_) {}
    restoreFocus = null; stopAppearanceWatch(); releaseSurface();
  }

  function makeCard(title, mode) {
    const previous = restoreFocus || doc.activeElement; close(false); restoreFocus = previous;
    readPreferences(); safeAppearance(); syncViewport(); showSurface(); overlay.hidden = false;
    card = node('section', 'rdpc-card' + (mode === 'settings' ? ' rdpc-settings' : ''));
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'rdpc-dialog-title');
    for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) {
      card.addEventListener(ev, event => event.stopPropagation());
    }
    const head = node('header', 'rdpc-head'), heading = node('h2', 'rdpc-heading', title), actions = node('div', 'rdpc-head-actions'); heading.id = 'rdpc-dialog-title';
    if (mode === 'comments') {
      const settingsButton = node('button', 'rdpc-icon-button rdpc-settings-link'); settingsButton.type = 'button'; settingsButton.setAttribute('aria-label', '段评设置'); settingsButton.append(icon('settings'));
      settingsButton.addEventListener('click', () => { const back = activeRecord && activeSave ? { record: activeRecord, save: activeSave, anchor: themeAnchor } : null; openSettings(back); });
      actions.append(settingsButton);
    }
    const exit = node('button', 'rdpc-icon-button rdpc-close'); exit.type = 'button'; exit.setAttribute('aria-label', '关闭'); exit.append(icon('close')); exit.addEventListener('click', () => close()); actions.append(exit);
    const handle = node('div', 'rdpc-handle');
    head.title = '拖动移动面板'; handle.title = '拖动移动面板';
    head.addEventListener('pointerdown', event => beginGesture(event, 'move', head));
    handle.addEventListener('pointerdown', event => beginGesture(event, 'move', handle));
    const resizeControls = [];
    for (const [axis, label, className] of [['x', '调整宽度', 'rdpc-resize-edge rdpc-resize-x'], ['y', '调整高度', 'rdpc-resize-edge rdpc-resize-y'], ['both', '调整宽高', 'rdpc-resize-handle']]) {
      const resize = node('button', className); resize.type = 'button'; resize.title = label; resize.dataset.resizeAxis = axis;
      if (axis === 'both') resize.append(icon('resize'));
      resize.addEventListener('pointerdown', event => beginGesture(event, 'resize-' + axis, resize));
      resizeControls.push(resize);
    }
    head.append(heading, actions); card.append(head, handle, ...resizeControls); shadow.append(card); watchAppearance();
    if (typeof win.ResizeObserver === 'function') { cardResizeObserver = new win.ResizeObserver(queueGeometry); cardResizeObserver.observe(card); }
    queueGeometry();
    try { exit.focus({ preventScroll: true }); } catch (_) {}
    return card;
  }

  function truth(value) { return value === true || value === 1 || value === 'true'; }
  function normalizeVote(item) {
    item.likes = number(item.likes ?? item.likeCount ?? item.upvotes);
    item.downvotes = number(item.downvotes ?? item.dislikes ?? item.dislikeCount);
    const hasVote = item.vote === 1 || item.vote === 'up' || item.vote === 'like' || item.vote === -1 || item.vote === 'down' || item.vote === 'dislike';
    let liked = truth(item.liked), disliked = truth(item.disliked);
    if (hasVote) { liked = item.vote === 1 || item.vote === 'up' || item.vote === 'like'; disliked = !liked; }
    if (liked && disliked) { disliked = false; item.downvotes = Math.max(0, item.downvotes - 1); }
    item.liked = liked; item.disliked = disliked; item.vote = liked ? 1 : disliked ? -1 : 0;
    return item;
  }
  function normalizeRecord(record) {
    const firstText = (...values) => values.find(value => typeof value === 'string' && value.length) || '';
    if (typeof record.text !== 'string') record.text = firstText(record.quote, record.originalText, record.original, record.paragraph);
    if (!Number.isFinite(Number(record.heat))) record.heat = number(record.popularity ?? record.count);
    if (!Array.isArray(record.comments)) record.comments = Array.isArray(record.reviews) ? record.reviews : [];
    record.comments = record.comments.filter(value => value !== null && value !== undefined).map((raw, index) => {
      const comment = typeof raw === 'object' ? raw : { text: String(raw) };
      comment.id = String(comment.id || 'legacy-' + index);
      comment.name = firstText(comment.name, comment.nickname, comment.username, typeof comment.author === 'object' ? comment.author?.name : comment.author) || '路过的读者';
      if (typeof comment.text !== 'string') comment.text = firstText(comment.content, comment.body);
      normalizeVote(comment); comment.own = truth(comment.own) || truth(comment.isOwn) || truth(comment.is_mine);
      const replies = Array.isArray(comment.replies) ? comment.replies : Array.isArray(comment.responses) ? comment.responses : [];
      comment.replies = replies.filter(value => value !== null && value !== undefined).map((value, replyIndex) => {
        const reply = typeof value === 'object' ? value : { text: String(value) };
        reply.id = String(reply.id || comment.id + '-reply-' + replyIndex);
        reply.name = firstText(reply.name, reply.nickname, reply.username) || '路过的读者';
        if (typeof reply.text !== 'string') reply.text = firstText(reply.content, reply.body);
        normalizeVote(reply); return reply;
      });
      return comment;
    });
    return record;
  }

  async function change(record, saver, mutate, rollback, { keepDom = false } = {}) {
    if (pendingRecords.has(record) || disposed) return false;
    pendingRecords.add(record); mutate();
    // keepDom=true 时只更新局部控件（点赞/点踩），不整块重绘评论列表
    if (!keepDom && activeRecord === record) renderComments(record, saver);
    let savedOk = false;
    try {
      const saved = await saver();
      if (saved === false) { rollback(); if (activeRecord === record) close(); notice('正文或聊天已变化，请重新打开这一段', true); return false; }
      savedOk = true;
      return true;
    } catch (_) { rollback(); notice('评论未能保存，请稍后重试', true); return false; }
    finally {
      pendingRecords.delete(record);
      // 失败回滚后重绘一次，恢复旧状态；成功时保留已绘制的界面，避免二次重绘
      if (!savedOk && activeRecord === record) renderComments(record, saver);
      if (sendButton && commentInput && activeRecord === record) sendButton.disabled = pendingRecords.has(record) || !commentInput.value.trim();
    }
  }

  /** 只刷新一组按钮的选中态与计数，避免整块列表 replaceChildren 造成的闪烁 */
  function syncVoteButtons(container, item) {
    if (!container) return;
    container.querySelectorAll('.rdpc-vote').forEach(button => {
      const up = button.dataset.vote === 'up';
      const selected = up ? item.liked : item.disliked;
      const count = up ? number(item.likes) : number(item.downvotes);
      button.setAttribute('aria-pressed', String(Boolean(selected)));
      let counter = button.querySelector('.rdpc-vote-count');
      if (up || count > 0) {
        if (!counter) { counter = node('span', 'rdpc-vote-count'); button.append(counter); }
        if (counter.textContent !== String(count)) counter.textContent = String(count);
      } else if (counter) {
        counter.remove();
      }
    });
  }

  function voteButton(record, saver, item, direction) {
    const up = direction === 'up', selected = up ? item.liked : item.disliked, count = up ? number(item.likes) : number(item.downvotes);
    const button = node('button', 'rdpc-vote'); button.type = 'button'; button.dataset.vote = direction; button.disabled = pendingRecords.has(record); button.setAttribute('aria-pressed', String(Boolean(selected)));
    button.append(icon(direction));
    if (up || count > 0) button.append(node('span', 'rdpc-vote-count', count));
    button.addEventListener('click', async () => {
      const before = { likes: number(item.likes), downvotes: number(item.downvotes), liked: Boolean(item.liked), disliked: Boolean(item.disliked), vote: item.vote };
      const row = button.parentElement;
      const ok = await change(record, saver, () => {
        const wasSelected = up ? before.liked : before.disliked;
        item.likes = Math.max(0, before.likes - (before.liked ? 1 : 0)); item.downvotes = Math.max(0, before.downvotes - (before.disliked ? 1 : 0));
        item.liked = up && !wasSelected; item.disliked = !up && !wasSelected;
        if (item.liked) item.likes++; if (item.disliked) item.downvotes++; item.vote = item.liked ? 1 : item.disliked ? -1 : 0;
        syncVoteButtons(row, item);
      }, () => { Object.assign(item, before); syncVoteButtons(row, item); }, { keepDom: true });
      if (ok) live.textContent = item.liked ? '已点赞' : item.disliked ? '已踩' : '已取消评价';
    });
    return button;
  }

  function renderComments(record, saver) {
    if (activeRecord !== record || !list || disposed) return;
    const oldScroll = list.scrollTop; list.replaceChildren();
    const comments = Array.isArray(record.comments) ? record.comments : [];
    const sorted = comments.map((comment, index) => ({ comment, index })).sort((a, b) => Number(Boolean(a.comment.own)) - Number(Boolean(b.comment.own)) || number(b.comment.likes) - number(a.comment.likes) || a.index - b.index);
    if (!sorted.length) list.append(node('p', 'rdpc-empty', '这里还没有评论，可以先写下你的想法'));
    for (const { comment, index } of sorted) {
      const id = String(comment.id || index), row = node('article', 'rdpc-comment'); row.dataset.commentId = id;
      row.append(node('div', 'rdpc-name', comment.name || '路过的读者'), node('p', 'rdpc-text', comment.text || ''));
      const actions = node('div', 'rdpc-actions'); actions.append(voteButton(record, saver, comment, 'up'), voteButton(record, saver, comment, 'down'));
      const replies = Array.isArray(comment.replies) ? comment.replies : [], replyButton = node('button', 'rdpc-reply-toggle'), replyBox = node('div', 'rdpc-reply-box');
      replyButton.type = 'button'; replyButton.append(icon('reply'), node('span', 'rdpc-reply-count', replies.length));
      replyBox.id = 'rdpc-replies-' + index; replyBox.dataset.commentId = id; replyBox.hidden = !expandedComments.has(id);
      replyButton.setAttribute('aria-expanded', String(!replyBox.hidden));
      replyButton.addEventListener('click', () => {
        if (expandedComments.has(id)) expandedComments.delete(id); else expandedComments.add(id);
        replyBox.hidden = !expandedComments.has(id); replyButton.setAttribute('aria-expanded', String(!replyBox.hidden)); queueGeometry();
      });
      actions.append(replyButton); row.append(actions);
      if (!replies.length) replyBox.append(node('p', 'rdpc-reply-empty', '还没有回复'));
      for (const reply of replies) {
        const item = node('article', 'rdpc-reply'); item.dataset.replyId = String(reply.id || '');
        item.append(node('div', 'rdpc-reply-name', reply.name || '路过的读者'), node('p', 'rdpc-reply-text', reply.text || ''));
        const votes = node('div', 'rdpc-actions'); votes.append(voteButton(record, saver, reply, 'up'), voteButton(record, saver, reply, 'down'));
        item.append(votes); replyBox.append(item);
      }
      row.append(replyBox); list.append(row);
    }
    list.scrollTop = oldScroll;
    if (sendButton && commentInput) sendButton.disabled = pendingRecords.has(record) || !commentInput.value.trim();
    queueGeometry();
  }

  function decorativeTools() {
    const row = node('div', 'rdpc-tools');
    const rules = node('span', 'rdpc-tool-item'); rules.append(doc.createTextNode('段评规则'), icon('help'));
    const group = node('span', 'rdpc-tool-group'), refresh = node('span', 'rdpc-tool-item'), sort = node('span', 'rdpc-tool-item');
    refresh.append(icon('refresh'), doc.createTextNode('刷新段评')); sort.append(icon('grid'), doc.createTextNode('按回复时间倒序'));
    group.append(refresh, sort); row.append(rules, group); return row;
  }

  function open(record, saveMutation, anchorElement) {
    if (disposed || !record || typeof record !== 'object' || typeof saveMutation !== 'function') return;
    normalizeRecord(record); themeAnchor = resolveAnchor(anchorElement);
    const panel = makeCard('段落评价', 'comments'); activeRecord = record; activeSave = saveMutation;
    if (anchorElement?.nodeType === 1 && anchorElement.isConnected) restoreFocus = anchorElement;
    const quote = node('div', 'rdpc-quote'), quoteText = node('div', 'rdpc-quote-text');
    quoteText.append(node('span', 'rdpc-quote-label', '原文：'), doc.createTextNode(String(record.text || '')));
    quote.append(quoteText); panel.append(quote, decorativeTools());
    list = node('div', 'rdpc-list'); list.setAttribute('aria-label', '段落评价'); panel.append(list);
    const form = node('form', 'rdpc-form');
    commentInput = node('input', 'rdpc-input'); commentInput.type = 'text'; commentInput.maxLength = 400; commentInput.placeholder = '写下你的评论…'; commentInput.autocomplete = 'off';
    sendButton = node('button', 'rdpc-send', '发送'); sendButton.type = 'submit'; sendButton.disabled = true;
    const localInput = commentInput;
    localInput.addEventListener('input', () => { if (activeRecord === record && sendButton) sendButton.disabled = pendingRecords.has(record) || !localInput.value.trim(); });
    form.addEventListener('submit', async event => {
      event.preventDefault(); const value = localInput.value.trim(); if (!value || pendingRecords.has(record)) return;
      const comment = { id: 'reader-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7), name: '我', text: value, likes: 0, downvotes: 0, liked: false, disliked: false, vote: 0, replies: [], own: true };
      const previousHeat = number(record.heat);
      const ok = await change(record, saveMutation, () => { record.comments.push(comment); record.heat = previousHeat + 1; }, () => { const idx = record.comments.indexOf(comment); if (idx >= 0) record.comments.splice(idx, 1); record.heat = previousHeat; });
      if (ok && activeRecord === record && sendButton && list) { localInput.value = ''; sendButton.disabled = true; list.scrollTop = list.scrollHeight; live.textContent = '评论已保存'; }
    });
    form.append(commentInput, sendButton); panel.append(form); renderComments(record, saveMutation);
  }

  /* ==================== 设置面板（四分页：常规 / 接口 / 提示词 / 外观） ==================== */

  function refreshStatusArea() {
    if (!settingsView?.statusTextEl || !settingsView?.statusBarEl) return;
    const job = state.apiJob || controller?.getApiJob?.() || {};
    settingsView.statusTextEl.textContent = (preferenceOps.length ? '正在保存设置…\n' : '') + (state.status || controller?.getStatus?.() || '段评已就绪');
    const bar = settingsView.statusBarEl;
    bar.replaceChildren();
    if (job.running) {
      const stopBtn = node('button', 'rdpc-mini-btn rdpc-danger', '停止');
      stopBtn.type = 'button';
      stopBtn.addEventListener('click', () => controller?.stopGeneration?.());
      bar.append(stopBtn);
    } else {
      const genBtn = node('button', 'rdpc-mini-btn rdpc-accent', '生成最新楼');
      genBtn.type = 'button';
      genBtn.addEventListener('click', () => void controller?.generateLatest?.({ force: true }));
      bar.append(genBtn);
      if (job.error) {
        const retryBtn = node('button', 'rdpc-mini-btn', '重试');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', () => void controller?.retryLastGeneration?.());
        bar.append(retryBtn);
      }
      if (job.lastRaw) {
        const rawBtn = node('button', 'rdpc-mini-btn', '原文');
        rawBtn.type = 'button';
        rawBtn.addEventListener('click', () => {
          if (!settingsView?.rawBox) return;
          settingsView.rawBox.hidden = !settingsView.rawBox.hidden;
          settingsView.rawBox.textContent = job.lastRaw;
          queueGeometry();
        });
        bar.append(rawBtn);
      }
    }
    const running = Boolean(job.running);
    if (settingsView.floorGenBtn) {
      settingsView.floorGenBtn.disabled = running || !settingsView.floorSelect?.value;
    }
    if (lastJobRunning && !running && settingsView.refreshFloorOptions) settingsView.refreshFloorOptions();
    lastJobRunning = running;
  }

  function refreshSettingsView() {
    const view = settingsView; if (!view) return;
    refreshStatusArea();
    if (view.themeButtons) {
      const palette = basePalette(), isGlass = glassOn();
      for (const [key, button] of view.themeButtons) button.setAttribute('aria-pressed', String(prefs.theme === key));
      for (const [key, input] of Object.entries(view.colors || {})) if (input.value.toLowerCase() !== palette[key].toLowerCase()) input.value = palette[key];
      if (view.glassInput) view.glassInput.checked = isGlass;
      if (view.blurRow) view.blurRow.hidden = !isGlass;
      if (view.blurInput) view.blurInput.value = String(prefs.glassBlur);
      if (view.blurOutput) view.blurOutput.textContent = String(prefs.glassBlur);
      const custom = view.themeButtons.get('custom')?.querySelector('.rdpc-theme-preview');
      if (custom) {
        custom.style.setProperty('--preview-paper', prefs.customColors.paper);
        custom.style.setProperty('--preview-ink', prefs.customColors.ink);
        custom.style.setProperty('--preview-accent', prefs.customColors.accent);
      }
      refreshScaleView();
    }
    if (view.modeButtons) {
      for (const [m, btn] of view.modeButtons) btn.setAttribute('aria-pressed', String(prefs.mode === m));
    }
  }

  const groupState = new Map();
  function group(scroll, key, title, defaultOpen = false, hint = '') {
    const wrap = node('section', 'rdpc-group');
    const head = node('button', 'rdpc-group-head'); head.type = 'button';
    const titleEl = node('span', 'rdpc-group-title', title);
    const hintEl = node('span', 'rdpc-group-hint', hint);
    const chev = node('span', 'rdpc-group-chev'); chev.setAttribute('aria-hidden', 'true');
    head.append(titleEl, hintEl, chev);
    const body = node('div', 'rdpc-group-body');
    const gk = activeSettingsTab + ':' + key;
    const isOpen = () => groupState.has(gk) ? groupState.get(gk) : defaultOpen;
    const apply = () => { const o = isOpen(); body.hidden = !o; head.setAttribute('aria-expanded', String(o)); };
    head.addEventListener('click', () => { groupState.set(gk, !isOpen()); apply(); queueGeometry(); });
    apply();
    wrap.append(head, body); scroll.append(wrap);
    return { body, setTitle: t => { titleEl.textContent = t; }, setHint: t => { hintEl.textContent = t; } };
  }
  function settingRow(label, control) {
    const row = node('div', 'rdpc-setting');
    row.append(node('label', '', label), control);
    return row;
  }

  function renderGeneralTab(scroll, view) {
    const statusCard = node('div', 'rdpc-status-card');
    const statusTextEl = node('div', 'rdpc-status-text', '');
    const statusBarEl = node('div', 'rdpc-status-bar');
    const rawBox = node('pre', 'rdpc-preview-box');
    rawBox.hidden = true;

    // 手动指定楼层：不依赖消息「更多」菜单，任何历史楼层都能直接生成
    const floorRow = node('div', 'rdpc-status-floor');
    const floorLabel = node('span', '', '楼层');
    const floorSelect = node('select');
    floorSelect.className = 'rdpc-floor-select';
    floorSelect.setAttribute('aria-label', '选择要生成段评的楼层');
    const floorGenBtn = node('button', 'rdpc-mini-btn rdpc-accent', '生成段评');
    floorGenBtn.type = 'button';
    const floorRefreshBtn = node('button', 'rdpc-mini-btn', '刷新');
    floorRefreshBtn.type = 'button';
    floorRow.append(floorLabel, floorSelect, floorGenBtn, floorRefreshBtn);
    const floorHint = node('p', 'rdpc-floor-hint', '可选任意角色楼层（含历史楼层与被隐藏的楼层），#N 为消息头像旁的编号，✓ 表示该楼已有段评。这里生成不依赖消息「更多」菜单。');

    statusCard.append(statusTextEl, statusBarEl, floorRow, floorHint, rawBox);
    scroll.append(statusCard);
    Object.assign(view, { statusTextEl, statusBarEl, rawBox, floorSelect, floorGenBtn });

    function refreshFloorOptions() {
      const floors = controller?.listAiFloors?.() || [];
      const previous = floorSelect.value;
      floorSelect.replaceChildren();
      if (!floors.length) {
        const opt = node('option', '', '当前没有角色正文楼层');
        opt.value = '';
        floorSelect.append(opt);
        floorSelect.disabled = true;
        floorGenBtn.disabled = true;
        return;
      }
      floorSelect.disabled = false;
      floorGenBtn.disabled = Boolean(state.apiJob?.running);
      for (const f of floors.slice().reverse()) {
        const opt = node('option');
        opt.value = String(f.index);
        const preview = (f.preview || f.name || '').slice(0, 24);
        opt.textContent = '#' + f.index + (f.hidden ? ' [隐藏]' : '') + (f.hasRecord ? ' ✓' : '') + (preview ? ' · ' + preview : '');
        floorSelect.append(opt);
      }
      floorSelect.value = floors.some(f => String(f.index) === previous)
        ? previous
        : String(floors[floors.length - 1].index);
    }

    floorGenBtn.addEventListener('click', async () => {
      const idx = Number(floorSelect.value);
      if (!floorSelect.value || !Number.isInteger(idx) || idx < 0) { notice('请选择一个有效的角色楼层', true); return; }
      const job = state.apiJob || controller?.getApiJob?.() || {};
      if (job.running) { notice('正在生成中，请稍候', true); return; }
      floorGenBtn.disabled = true;
      try {
        await controller?.generateForFloor?.(idx, { force: true });
      } catch (err) {
        notice(err?.message || '生成失败', true);
      } finally {
        refreshFloorOptions();
      }
    });
    floorRefreshBtn.addEventListener('click', () => refreshFloorOptions());
    refreshFloorOptions();
    view.refreshFloorOptions = refreshFloorOptions;

    const modeNames = { 'api-auto': '独立自动', 'api-manual': '独立手动', same: '同次附带' };
    const g1 = group(scroll, 'mode', '生成模式', true, modeNames[prefs.mode]);
    const seg = node('div', 'rdpc-seg');
    view.modeButtons = new Map();
    for (const [key, label] of Object.entries(modeNames)) {
      const btn = node('button', 'rdpc-seg-btn', label); btn.type = 'button';
      btn.setAttribute('aria-pressed', String(prefs.mode === key));
      btn.addEventListener('click', () => { g1.setHint(label); void queuePreferencePatch({ mode: key }); });
      view.modeButtons.set(key, btn); seg.append(btn);
    }
    g1.body.append(seg, node('p', 'rdpc-help', '自动在正文结束后调用独立接口；手动可从消息「更多」菜单或下方楼层列表触发；同次附带随正文一起输出。'));

    const g2 = group(scroll, 'count', '数量与气泡', false);
    view.ranges = {};
    for (const [key, label, unit] of [['pointRange', '段评点数', '处'], ['commentRange', '主评条数', '条']]) {
      const row = node('div', 'rdpc-setting'), inputs = node('div', 'rdpc-range-inputs'); inputs.style.margin = '0';
      view.ranges[key] = {};
      for (const edge of ['min', 'max']) {
        if (edge === 'max') inputs.append(node('span', '', '至'));
        const input = node('input'); input.type = 'number'; input.min = '1'; input.max = '12'; input.step = '1'; input.inputMode = 'numeric';
        input.value = String(prefs[key][edge]); inputs.append(input); view.ranges[key][edge] = input;
      }
      inputs.append(node('span', '', unit)); row.append(node('label', '', label), inputs); g2.body.append(row);
    }
    const scaleInput = node('input'); scaleInput.type = 'number'; scaleInput.min = '55'; scaleInput.max = '75'; scaleInput.step = '1'; scaleInput.inputMode = 'numeric'; scaleInput.value = String(prefs.markerScale);
    g2.body.append(settingRow('气泡字号', scaleInput));

    const g3 = group(scroll, 'ver', '版本更新', false, DP_META.VERSION);
    const verRow = node('div', 'rdpc-setting');
    const verText = DP_META.VERSION + (DP_META.BUILD_HASH && !DP_META.BUILD_HASH.startsWith('__') ? ' · ' + DP_META.BUILD_HASH.slice(0, 7) : '');
    const updBtn = node('button', 'rdpc-button', '检查更新'); updBtn.type = 'button';
    updBtn.addEventListener('click', async () => {
      updBtn.disabled = true;
      try { await controller?.checkHotUpdate?.(); } finally { updBtn.disabled = false; }
    });
    verRow.append(node('span', 'rdpc-setting-label', '版本 ' + verText), updBtn);
    g3.body.append(verRow);

    view.saveHandler = async () => {
      const patch = {};
      for (const [key, label] of [['pointRange', '段评点数'], ['commentRange', '主评条数']]) {
        const inputs = view.ranges[key], range = {};
        for (const edge of ['min', 'max']) {
          const v = Number(inputs[edge].value);
          if (!inputs[edge].value || !Number.isInteger(v) || v < 1 || v > 12) { inputs[edge].focus(); notice(label + '请填 1 至 12 的整数', true); return false; }
          range[edge] = v;
        }
        if (range.min > range.max) { inputs.min.focus(); notice(label + '最少不能大于最多', true); return false; }
        patch[key] = range;
      }
      const ms = Number(scaleInput.value);
      if (!scaleInput.value || !Number.isInteger(ms) || ms < 55 || ms > 75) { scaleInput.focus(); notice('气泡字号请填 55 至 75', true); return false; }
      patch.markerScale = ms;
      const ok = await queuePreferencePatch(patch);
      if (ok) notice('已保存');
      return ok;
    };
  }

  function renderApiTab(scroll, view) {
    const g1 = group(scroll, 'channel', 'ST-API 渠道', true);
    const chRow = node('div', 'rdpc-inline-row');
    const chSelect = node('select');
    const refreshBtn = node('button', 'rdpc-mini-btn', '刷新'); refreshBtn.type = 'button';
    const testBtn = node('button', 'rdpc-mini-btn rdpc-accent', '测试'); testBtn.type = 'button';

    const modelInput = node('input');
    modelInput.type = 'text';
    modelInput.placeholder = '留空跟随 ST-API 渠道默认模型';
    modelInput.value = prefs.model || '';
    const fetchBtn = node('button', 'rdpc-mini-btn', '拉取'); fetchBtn.type = 'button';
    const modelDatalist = node('datalist'); modelDatalist.id = 'dp-stapi-models';
    modelInput.setAttribute('list', 'dp-stapi-models');

    let latestChannels = [];
    function currentChannelObj() {
      return latestChannels.find(ch => ch.key === chSelect.value) || latestChannels[0] || null;
    }
    function syncModelDatalist() {
      const ch = currentChannelObj();
      modelDatalist.replaceChildren();
      const list = Array.isArray(ch?.models) ? ch.models : [];
      for (const m of list) {
        const o = node('option'); o.value = m; modelDatalist.append(o);
      }
      modelInput.placeholder = ch?.model ? `留空默认：${ch.model}` : '选择或输入模型名';
    }
    function populateChannels() {
      latestChannels = controller?.listChannels?.() || [];
      const currentKey = chSelect.value || prefs.channelKey;
      chSelect.replaceChildren();
      if (!latestChannels.length) {
        const emptyOpt = node('option', '', '未检测到 ST-API 渠道（请先在 ST-API 中添加）');
        emptyOpt.value = '';
        chSelect.append(emptyOpt);
        chSelect.value = '';
        g1.setHint('无渠道');
      } else {
        for (const ch of latestChannels) {
          const label = ch.model ? `${ch.name} · ${ch.model}` : ch.name;
          const opt = node('option', '', label); opt.value = ch.key; chSelect.append(opt);
        }
        if (latestChannels.some(ch => ch.key === currentKey)) chSelect.value = currentKey;
        else chSelect.value = latestChannels[0].key;
        g1.setHint('ST-API ' + latestChannels.length + ' 个');
      }
      syncModelDatalist();
      queueGeometry();
    }

    fetchBtn.addEventListener('click', async () => {
      const ch = currentChannelObj();
      if (!ch) { notice('请先在 ST-API 中添加渠道', true); return; }
      fetchBtn.disabled = true;
      try {
        const list = await controller.fetchCustomModels(ch.url, ch.apiKey);
        modelDatalist.replaceChildren();
        for (const m of list) { const o = node('option'); o.value = m; modelDatalist.append(o); }
        if (list.length && !modelInput.value.trim()) modelInput.value = list[0];
        notice('已拉取 ' + list.length + ' 个模型');
      } catch (err) { notice(err?.message || '拉取失败', true); }
      finally { fetchBtn.disabled = false; }
    });

    chSelect.addEventListener('change', syncModelDatalist);
    refreshBtn.addEventListener('click', () => { populateChannels(); notice('已刷新 ST-API 渠道'); });
    testBtn.addEventListener('click', async () => {
      testBtn.disabled = true;
      try {
        await view.saveHandler(true);
        const res = await controller.testActiveChannel();
        notice(res.message, !res.ok);
      } catch (err) { notice(err?.message || '测试失败', true); }
      finally { testBtn.disabled = false; }
    });

    const mWrap = node('div', 'rdpc-inline-row'); mWrap.style.cssText = 'flex:1;min-width:0;justify-content:flex-end'; mWrap.append(modelInput, fetchBtn, modelDatalist);
    const modelRow = node('div', 'rdpc-setting'); modelRow.append(node('label', '', '模型'), mWrap);
    chRow.append(chSelect, refreshBtn, testBtn);
    g1.body.append(chRow, modelRow, node('p', 'rdpc-help', '仅读取 ST-API 渠道，请求经酒馆服务端代理。'));
    populateChannels();

    const g2 = group(scroll, 'param', '参数微调', false);
    const tempInput = node('input'); tempInput.type = 'number'; tempInput.min = '0'; tempInput.max = '2'; tempInput.step = '0.05'; tempInput.placeholder = '1.0';
    tempInput.value = prefs.overrideTemp != null ? String(prefs.overrideTemp) : '';
    const tokInput = node('input'); tokInput.type = 'number'; tokInput.min = '256'; tokInput.max = '32768'; tokInput.step = '256'; tokInput.placeholder = '4096';
    tokInput.value = prefs.overrideMaxTokens != null ? String(prefs.overrideMaxTokens) : '';
    const streamInput = node('input'); streamInput.type = 'checkbox'; streamInput.checked = Boolean(prefs.stream);
    const prefillInput = node('input'); prefillInput.type = 'checkbox'; prefillInput.checked = prefs.prefill !== false;
    g2.body.append(settingRow('温度', tempInput), settingRow('输出上限', tokInput), settingRow('流式输出', streamInput), settingRow('结尾预填充', prefillInput), node('p', 'rdpc-help', '留空沿用默认值。'));

    view.saveHandler = async (silent = false) => {
      const ok = await queuePreferencePatch({
        channelKey: chSelect.value,
        model: modelInput.value.trim(),
        overrideTemp: tempInput.value.trim() === '' ? null : Number(tempInput.value),
        overrideMaxTokens: tokInput.value.trim() === '' ? null : Number(tokInput.value),
        stream: streamInput.checked,
        prefill: prefillInput.checked,
      });
      if (ok && !silent) notice('已保存');
      return ok;
    };
  }

  function renderPromptTab(scroll, view) {
    let presets = prefs.promptPresets.map(p => ({ ...p }));
    let activeId = prefs.activePresetId;
    let blocks = prefs.promptBlocks.map(b => ({ ...b }));
    const currentPreset = () => presets.find(p => p.id === activeId) || presets[0];
    const sameMode = prefs.mode === 'same';

    // 预设
    const gp = group(scroll, 'preset', '预设', true);
    const presetRow = node('div', 'rdpc-inline-row');
    const presetSelect = node('select');
    const addBtn = node('button', 'rdpc-mini-btn', '新建'); addBtn.type = 'button';
    const renBtn = node('button', 'rdpc-mini-btn', '改名'); renBtn.type = 'button';
    const delBtn = node('button', 'rdpc-mini-btn rdpc-danger', '删除'); delBtn.type = 'button';
    const resetBtn = node('button', 'rdpc-mini-btn', '重置'); resetBtn.type = 'button';
    const inlineHost = node('div');
    presetRow.append(presetSelect, addBtn, renBtn, delBtn, resetBtn);
    gp.body.append(presetRow, inlineHost);

    // 发送顺序
    const gb = group(scroll, 'order', '发送顺序', true, sameMode ? '同次附带不适用' : '');
    const blockListEl = node('div', 'rdpc-block-list');
    gb.body.append(blockListEl, node('p', 'rdpc-help', '从上到下依次发送；点角色名可在 system 与 user 间切换。'));
    function renderBlocks() {
      blockListEl.replaceChildren();
      blocks.forEach((blk, idx) => {
        const row = node('div', 'rdpc-block-row');
        const fixed = blk.id === 'input' || blk.id === 'core';
        const toggle = node('input'); toggle.type = 'checkbox'; toggle.checked = fixed ? true : blk.enabled !== false; toggle.disabled = fixed;
        toggle.addEventListener('change', () => { blk.enabled = toggle.checked; });
        const nameEl = node('span', 'rdpc-block-name', blk.label);
        const roleBtn = node('button', 'rdpc-mini-btn', blk.role); roleBtn.type = 'button';
        if (blk.id === 'prefill') roleBtn.disabled = true;
        roleBtn.addEventListener('click', () => { blk.role = blk.role === 'system' ? 'user' : 'system'; roleBtn.textContent = blk.role; });
        const upBtn = node('button', 'rdpc-mini-btn', '上'); upBtn.type = 'button'; upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', () => { if (idx > 0) { [blocks[idx - 1], blocks[idx]] = [blocks[idx], blocks[idx - 1]]; renderBlocks(); } });
        const downBtn = node('button', 'rdpc-mini-btn', '下'); downBtn.type = 'button'; downBtn.disabled = idx === blocks.length - 1;
        downBtn.addEventListener('click', () => { if (idx < blocks.length - 1) { [blocks[idx], blocks[idx + 1]] = [blocks[idx + 1], blocks[idx]]; renderBlocks(); } });
        row.append(toggle, nameEl, roleBtn, upBtn, downBtn); blockListEl.append(row);
      });
    }
    renderBlocks();

    // 本次输入
    const gi = group(scroll, 'input', '本次输入', true, '前文 ' + prefs.contextFloors + ' 楼');
    const ctxInput = node('input'); ctxInput.type = 'number'; ctxInput.min = '0'; ctxInput.max = '10'; ctxInput.step = '1'; ctxInput.inputMode = 'numeric'; ctxInput.value = String(prefs.contextFloors);
    ctxInput.addEventListener('input', () => { if (srcSelect.value !== 'baibai') gi.setHint('前文 ' + ctxInput.value + ' 楼'); });
    const bbOk = Boolean(controller?.baibaiAvailable?.());
    const srcSelect = node('select');
    for (const [v, t] of [['floors', '楼层正文'], ['baibai', bbOk ? '柏宝书摘要' : '柏宝书摘要 未检测到']]) {
      const o = node('option', '', t); o.value = v; srcSelect.append(o);
    }
    srcSelect.value = prefs.historySource === 'baibai' ? 'baibai' : 'floors';
    const ctxRow = settingRow('前文楼数', ctxInput);
    const syncSrc = () => {
      const bb = srcSelect.value === 'baibai';
      ctxRow.hidden = bb;
      gi.setHint(bb ? '柏宝书摘要' : '前文 ' + ctxInput.value + ' 楼');
      queueGeometry();
    };
    srcSelect.addEventListener('change', syncSrc);
    const wiInput = node('input'); wiInput.type = 'checkbox'; wiInput.checked = prefs.includeWorldInfo === true;
    const bbStripInput = node('input'); bbStripInput.type = 'checkbox'; bbStripInput.checked = prefs.reuseBaibaiStripTags !== false;
    const stripInput = node('input'); stripInput.type = 'text'; stripInput.placeholder = 'status, snow'; stripInput.value = prefs.customStripTags || '';
    gi.body.append(
      settingRow('前文来源', srcSelect), ctxRow, settingRow('附带世界书', wiInput),
      settingRow('柏宝书清洗', bbStripInput), settingRow('额外清洗', stripInput),
      node('p', 'rdpc-help', '选柏宝书摘要时默认发送目标楼之前的全部摘要，尾部尚未摘要的楼层自动补原文；无摘要时退回楼层正文。世界书按角色前、角色后、@D 深度升序排列，D0 在最后。'));
    syncSrc();

    // 文本
    const gj = group(scroll, 'jb', '破限指令', false);
    const jbArea = node('textarea', 'rdpc-textarea rdpc-short'); jbArea.placeholder = '选填，留空则不发送';
    gj.body.append(jbArea);

    const gc = group(scroll, 'core', sameMode ? '同次规则' : '核心规则', true);
    const coreArea = node('textarea', 'rdpc-textarea rdpc-tall');
    const chipRow = node('div', 'rdpc-chip-row');
    for (const v of ['{{pointMin}}', '{{pointMax}}', '{{commentMin}}', '{{commentMax}}']) {
      const chip = node('button', 'rdpc-chip', v); chip.type = 'button';
      chip.addEventListener('click', () => {
        const s = coreArea.selectionStart ?? coreArea.value.length, e = coreArea.selectionEnd ?? coreArea.value.length;
        coreArea.value = coreArea.value.slice(0, s) + v + coreArea.value.slice(e);
        coreArea.focus(); coreArea.setSelectionRange(s + v.length, s + v.length);
      });
      chipRow.append(chip);
    }
    gc.body.append(chipRow, coreArea);

    const gf = group(scroll, 'prefill', '结尾预填充', false);
    const pfArea = node('textarea', 'rdpc-textarea rdpc-short'); pfArea.placeholder = '如 {"paragraphs":[ ，需在发送顺序里勾选';
    gf.body.append(pfArea);

    // 预览
    const gv = group(scroll, 'preview', '预览', false);
    const previewBtn = node('button', 'rdpc-mini-btn rdpc-accent', '生成预览'); previewBtn.type = 'button';
    const previewNote = node('p', 'rdpc-help', '');
    const previewBox = node('pre', 'rdpc-preview-box'); previewBox.hidden = true;
    gv.body.append(previewBtn, previewNote, previewBox);

    function commitDraftToPreset() {
      const p = currentPreset(); if (!p) return;
      if (sameMode) p.samePrompt = coreArea.value; else p.apiPrompt = coreArea.value;
      p.jailbreak = jbArea.value; p.prefill = pfArea.value;
    }
    function readInputFields() {
      const cf = Number(ctxInput.value);
      return {
        contextFloors: Number.isInteger(cf) && cf >= 0 && cf <= 10 ? cf : prefs.contextFloors,
        historySource: srcSelect.value,
        includeWorldInfo: wiInput.checked,
        reuseBaibaiStripTags: bbStripInput.checked,
        customStripTags: stripInput.value.trim(),
      };
    }
    function loadPresetToFields() {
      presetSelect.replaceChildren();
      for (const p of presets) { const opt = node('option', '', p.name); opt.value = p.id; presetSelect.append(opt); }
      presetSelect.value = activeId;
      const p = currentPreset();
      coreArea.value = sameMode ? (p.samePrompt || '') : (p.apiPrompt || '');
      jbArea.value = p.jailbreak || ''; pfArea.value = p.prefill || '';
      delBtn.disabled = presets.length <= 1;
    }
    function openInlinePrompt(placeholder, initial, onConfirm) {
      inlineHost.replaceChildren();
      const box = node('div', 'rdpc-inline-box');
      const inp = node('input'); inp.type = 'text'; inp.placeholder = placeholder; inp.value = initial || ''; inp.maxLength = 24;
      const okBtn = node('button', 'rdpc-mini-btn rdpc-accent', '确定'); okBtn.type = 'button';
      const cancelBtn = node('button', 'rdpc-mini-btn', '取消'); cancelBtn.type = 'button';
      const finish = () => { const val = inp.value.trim(); if (!val) return; inlineHost.replaceChildren(); onConfirm(val); queueGeometry(); };
      okBtn.addEventListener('click', finish);
      cancelBtn.addEventListener('click', () => { inlineHost.replaceChildren(); queueGeometry(); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); finish(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); inlineHost.replaceChildren(); } });
      box.append(inp, okBtn, cancelBtn); inlineHost.append(box); inp.focus(); queueGeometry();
    }
    function openInlineConfirm(text, onConfirm) {
      inlineHost.replaceChildren();
      const box = node('div', 'rdpc-inline-box');
      const msg = node('span', '', text); msg.style.cssText = 'flex:1;font-size:12px;min-width:0';
      const okBtn = node('button', 'rdpc-mini-btn rdpc-danger', '确认'); okBtn.type = 'button';
      const cancelBtn = node('button', 'rdpc-mini-btn', '取消'); cancelBtn.type = 'button';
      okBtn.addEventListener('click', () => { inlineHost.replaceChildren(); onConfirm(); queueGeometry(); });
      cancelBtn.addEventListener('click', () => { inlineHost.replaceChildren(); queueGeometry(); });
      box.append(msg, okBtn, cancelBtn); inlineHost.append(box); queueGeometry();
    }
    presetSelect.addEventListener('change', () => { commitDraftToPreset(); activeId = presetSelect.value; loadPresetToFields(); });
    addBtn.addEventListener('click', () => {
      commitDraftToPreset();
      openInlinePrompt('预设名', '', name => {
        const base = currentPreset(), id = 'preset-' + Date.now().toString(36);
        presets.push({ id, name, builtin: false, apiPrompt: base.apiPrompt, samePrompt: base.samePrompt, jailbreak: base.jailbreak, prefill: base.prefill });
        activeId = id; loadPresetToFields(); notice('已新建，记得保存');
      });
    });
    renBtn.addEventListener('click', () => { const p = currentPreset(); openInlinePrompt('预设名', p.name, name => { p.name = name; loadPresetToFields(); }); });
    delBtn.addEventListener('click', () => {
      if (presets.length <= 1) return;
      const p = currentPreset();
      openInlineConfirm('删除「' + p.name + '」？', () => { presets = presets.filter(item => item.id !== p.id); activeId = presets[0].id; loadPresetToFields(); });
    });
    resetBtn.addEventListener('click', () => {
      openInlineConfirm('重置当前预设与顺序？', () => {
        const p = currentPreset();
        p.apiPrompt = DP_DEFAULT_API_PROMPT; p.samePrompt = DP_DEFAULT_SAME_PROMPT; p.jailbreak = ''; p.prefill = '';
        blocks = DP_DEFAULT_PROMPT_BLOCKS.map(b => ({ ...b }));
        loadPresetToFields(); renderBlocks(); notice('已重置，记得保存');
      });
    });
    previewBtn.addEventListener('click', async () => {
      commitDraftToPreset();
      const draft = { ...prefs, ...readInputFields(), promptPresets: presets, activePresetId: activeId, promptBlocks: blocks };
      previewBtn.disabled = true;
      try {
        const res = await controller.previewPromptMessages(draft);
        previewNote.textContent = (res.notes || []).join(' · ');
        previewBox.textContent = res.mode === 'same'
          ? res.samePrompt
          : res.messages.map((m, i) => '#' + (i + 1) + ' [' + m.role + ']\n' + m.content).join('\n\n' + '─'.repeat(24) + '\n\n');
        previewBox.hidden = false; queueGeometry();
      } catch (err) { notice(err?.message || '预览失败', true); }
      finally { previewBtn.disabled = false; }
    });
    loadPresetToFields();

    view.saveHandler = async () => {
      const cf = Number(ctxInput.value);
      if (ctxInput.value === '' || !Number.isInteger(cf) || cf < 0 || cf > 10) { ctxInput.focus(); notice('前文楼数请填 0 至 10', true); return false; }
      commitDraftToPreset();
      const ok = await queuePreferencePatch({ promptPresets: presets, activePresetId: activeId, promptBlocks: blocks, ...readInputFields() });
      if (ok) notice('已保存');
      return ok;
    };
  }

  function renderAppearanceTab(scroll, view) {
    view.themeButtons = new Map(); view.colors = {}; view.size = {};

    const gl = group(scroll, 'layout', '位置大小', false);
    for (const [key, label, min, max] of [['width', '宽度', 240, 1200], ['height', '高度', 180, 1600]]) {
      const input = node('input'); input.type = 'number'; input.min = String(min); input.max = String(max); input.step = '1'; input.inputMode = 'numeric';
      input.addEventListener('change', () => {
        const value = Number(input.value);
        if (!input.value || !Number.isInteger(value) || value < min || value > max) { notice(label + '请填 ' + min + ' 至 ' + max, true); refreshScaleView(); return; }
        const measured = applyPanelGeometry(), size = { width: prefs.panelSize?.width || measured?.baseWidth || 480, height: prefs.panelSize?.height || measured?.baseHeight || 520 };
        size[key] = value; void queuePreferencePatch({ panelSize: size });
      });
      gl.body.append(settingRow(label, input)); view.size[key] = input;
    }
    const scaleRow = node('div', 'rdpc-setting rdpc-range'), scaleInput = node('input'), scaleOutput = node('output');
    scaleInput.type = 'range'; scaleInput.min = '60'; scaleInput.max = '140'; scaleInput.step = '1';
    scaleInput.addEventListener('input', () => void queuePreferencePatch({ panelScale: bounded(scaleInput.value, 60, 140, 100) }));
    scaleRow.append(node('label', '', '缩放'), scaleInput, scaleOutput); gl.body.append(scaleRow);
    Object.assign(view, { scaleInput, scaleOutput });
    const reset = node('button', 'rdpc-button', '重置'); reset.type = 'button';
    reset.addEventListener('click', () => { cancelGesture(false); void queuePreferencePatch({ panelSize: null, panelScale: 100, panelPosition: null }); });
    const resetRow = node('div', 'rdpc-setting'); resetRow.append(node('span', 'rdpc-setting-label', '恢复默认布局'), reset); gl.body.append(resetRow);

    const gt = group(scroll, 'theme', '主题', true);
    const themes = node('div', 'rdpc-themes');
    for (const [key, label] of THEMES) {
      const button = node('button', 'rdpc-theme-card'); button.type = 'button'; button.dataset.theme = key; button.setAttribute('aria-pressed', String(prefs.theme === key));
      const preview = node('span', 'rdpc-theme-preview'); preview.setAttribute('aria-hidden', 'true');
      const palette = key === 'custom' ? prefs.customColors : PALETTES[key] || PALETTES.day;
      preview.style.setProperty('--preview-paper', key === 'auto' ? 'linear-gradient(130deg,#f7f8f4 51%,#354139 51%)' : key === 'glass' ? 'linear-gradient(135deg,#edf2efcc,#c9d6d0a0)' : palette.paper);
      preview.style.setProperty('--preview-ink', palette.ink); preview.style.setProperty('--preview-accent', palette.accent);
      button.append(preview, node('span', '', label));
      button.addEventListener('click', () => void queuePreferencePatch({ theme: key, glassEnabled: key === 'glass' || (key === 'custom' && glassOn()) }));
      view.themeButtons.set(key, button); themes.append(button);
    }
    gt.body.append(themes);

    const gg = group(scroll, 'glass', '玻璃效果', false);
    const glassInput = node('input'); glassInput.type = 'checkbox';
    glassInput.addEventListener('change', () => { const enabled = glassInput.checked; void queuePreferencePatch({ glassEnabled: enabled, ...(!enabled && prefs.theme === 'glass' ? { theme: 'jinjiang' } : {}) }); });
    gg.body.append(settingRow('透明玻璃', glassInput)); view.glassInput = glassInput;
    const blurRow = node('div', 'rdpc-setting rdpc-range'), blurInput = node('input'), blurOutput = node('output');
    blurInput.type = 'range'; blurInput.min = '0'; blurInput.max = '40'; blurInput.step = '1';
    blurInput.addEventListener('input', () => { const value = bounded(blurInput.value, 0, 40, 12); blurOutput.textContent = String(value); void queuePreferencePatch({ glassBlur: value }); });
    blurRow.append(node('label', '', '模糊'), blurInput, blurOutput); gg.body.append(blurRow);
    Object.assign(view, { blurRow, blurInput, blurOutput });

    const gk = group(scroll, 'colors', '颜色', false);
    for (const [key, label] of COLOR_FIELDS) {
      const input = node('input', 'rdpc-color-input'); input.type = 'color';
      input.addEventListener('input', () => { if (!isHex(input.value)) return; const current = basePalette(); void queuePreferencePatch({ theme: 'custom', glassEnabled: glassOn(), customColors: { ...current, [key]: input.value } }); });
      gk.body.append(settingRow(label, input)); view.colors[key] = input;
    }
  }

  function openSettings(back = null, tab = activeSettingsTab) {
    if (disposed) return;
    if (!controller) { notice('段评正在初始化'); return; }
    activeSettingsTab = TABS.some(([k]) => k === tab) ? tab : 'general';
    readPreferences();
    const panel = makeCard('段评设置', 'settings');
    settingsReturn = back;

    const tabBar = node('div', 'rdpc-tabs');
    tabBar.setAttribute('role', 'tablist');
    const scroll = node('div', 'rdpc-settings-scroll');
    const actions = node('div', 'rdpc-setting-actions');

    const tabButtons = new Map();
    for (const [key, label] of TABS) {
      const btn = node('button', 'rdpc-tab', label);
      btn.type = 'button'; btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeSettingsTab === key));
      btn.addEventListener('click', () => {
        if (activeSettingsTab === key) return;
        activeSettingsTab = key;
        renderActiveTab();
      });
      tabButtons.set(key, btn);
      tabBar.append(btn);
    }

    panel.append(tabBar, scroll, actions);

    function renderActiveTab() {
      readPreferences();
      for (const [key, btn] of tabButtons) btn.setAttribute('aria-selected', String(activeSettingsTab === key));
      scroll.replaceChildren();
      actions.replaceChildren();
      const view = { saveHandler: null };
      settingsView = view;

      if (activeSettingsTab === 'general') renderGeneralTab(scroll, view);
      else if (activeSettingsTab === 'api') renderApiTab(scroll, view);
      else if (activeSettingsTab === 'prompt') renderPromptTab(scroll, view);
      else renderAppearanceTab(scroll, view);

      if (settingsReturn) {
        const backBtn = node('button', 'rdpc-button', '返回评论'); backBtn.type = 'button';
        backBtn.addEventListener('click', () => { const target = settingsReturn; if (target) open(target.record, target.save, target.anchor); });
        actions.append(backBtn);
      } else {
        actions.append(node('span'));
      }

      if (view.saveHandler) {
        const saveBtn = node('button', 'rdpc-button rdpc-primary', '保存'); saveBtn.type = 'button';
        saveBtn.addEventListener('click', async () => {
          saveBtn.disabled = true;
          try { await view.saveHandler(); } finally { saveBtn.disabled = false; }
        });
        actions.append(saveBtn);
      }
      refreshSettingsView();
      queueGeometry();
    }

    renderActiveTab();
  }

  function setState(next) {
    state = { ...state, ...next };
    if (next && (next.close || next.visible === false)) close();
    readPreferences(); safeAppearance(); refreshSettingsView(); queueGeometry();
  }

  function isSettingsOpen() {
    return Boolean(card && card.classList.contains('rdpc-settings'));
  }

  function onKeyDown(event) {
    if (!card) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
  }
  function containsStyles(el) { return Boolean(el && el.nodeType === 1 && (el.tagName === 'STYLE' || el.tagName === 'LINK' || el.querySelector?.('style,link[rel="stylesheet"]'))); }
  function changedStyles(record) { const target = record.target.nodeType === 3 ? record.target.parentElement : record.target; if (target && (target.tagName === 'STYLE' || target.tagName === 'LINK')) return true; return record.type === 'childList' && [...record.addedNodes, ...record.removedNodes].some(containsStyles); }
  const themeObserver = new win.MutationObserver(records => {
    if (disposed || (!card && toast.hidden)) return;
    let changed = themeAnchor && !themeAnchor.isConnected;
    for (const record of records) {
      if (record.type === 'attributes' && /^(?:class|style)$|theme|mode|scheme|appearance|dark|light/i.test(record.attributeName)) changed = true;
      if (changedStyles(record)) { refreshSheets = true; changed = true; }
    }
    if (changed) queueAppearance();
  });
  const sheetObserver = new win.MutationObserver(records => { if (records.some(changedStyles)) queueAppearance(); });
  function onStyleLoad(event) { if (event.target?.tagName === 'LINK') queueAppearance(); }
  function onThemeTransition(event) { if (watchedAncestors.includes(event.target) && /color|background/i.test(event.propertyName || '')) queueAppearance(); }

  const listenerAc = new (win.AbortController || AbortController)();
  doc.addEventListener('keydown', onKeyDown, { capture: true, signal: listenerAc.signal });
  win.addEventListener('resize', syncViewport, { signal: listenerAc.signal });
  if (win.visualViewport) {
    win.visualViewport.addEventListener('resize', syncViewport, { signal: listenerAc.signal });
    win.visualViewport.addEventListener('scroll', syncViewport, { signal: listenerAc.signal });
  }
  doc.addEventListener('click', queueAppearance, { capture: true, signal: listenerAc.signal });
  doc.addEventListener('change', queueAppearance, { capture: true, signal: listenerAc.signal });
  doc.addEventListener('load', onStyleLoad, { capture: true, signal: listenerAc.signal });
  doc.addEventListener('transitionend', onThemeTransition, { capture: true, signal: listenerAc.signal });
  const media = win.matchMedia ? win.matchMedia('(prefers-color-scheme: dark)') : null;
  if (media?.addEventListener) media.addEventListener('change', queueAppearance, { signal: listenerAc.signal });

  safeAppearance(); syncViewport();

  return {
    open, close, openSettings, isSettingsOpen, setState, notice,
    getActiveTab: () => activeSettingsTab,
    bindController(core) { controller = core; readPreferences(); safeAppearance(); },
    destroy() {
      if (disposed) return; disposed = true; close(false);
      win.clearTimeout(toastTimer); win.clearTimeout(preferenceTimer); preferenceTimer = 0;
      for (const op of preferenceOps.splice(0)) op.waiters.forEach(resolve => resolve(false));
      themeObserver.disconnect(); sheetObserver.disconnect();
      if (themeFrame) { win.cancelAnimationFrame(themeFrame); themeFrame = 0; }
      listenerAc.abort();
      if (inTopLayer) try { host.hidePopover(); } catch (_) {}
      host.removeAttribute('popover'); inTopLayer = false; style.remove(); host.remove(); controller = null;
    },
  };
}

/* 06-boot.js — 宿主桥接、幂等热重载清理与启动 */
function bootDuanping() {
  const frame = window;
  let host = null;
  let candidate = frame;
  for (let depth = 0; candidate && depth < 8; depth++) {
    try {
      if (candidate.SillyTavern && typeof candidate.SillyTavern.getContext === 'function' && candidate.document) host = candidate;
      if (candidate.parent === candidate) break;
      candidate = candidate.parent;
    } catch (_) { break; }
  }
  if (!host) {
    console.error('[段评] 未找到 SillyTavern 宿主环境');
    return;
  }

  const helper = {};
  for (const name of ['tavern_events']) {
    for (const source of [frame, frame.TavernHelper, host.TavernHelper, host]) {
      if (source && source[name]) { helper[name] = source[name]; break; }
    }
  }

  // 记录旧实例面板状态以便热重载后无感恢复
  let wasSettingsOpen = false;
  let previousTab = 'general';
  const prevRuntime = host[DP_META.RUNTIME_KEY];
  if (prevRuntime) {
    try {
      wasSettingsOpen = Boolean(prevRuntime.ui?.isSettingsOpen?.());
      previousTab = prevRuntime.ui?.getActiveTab?.() || 'general';
      prevRuntime.destroy();
    } catch (_) {}
  }
  // 清理原版 Rainday 残留实例
  try { host[DP_META.LEGACY_SLOT]?.destroy?.(); } catch (_) {}

  const doc = host.document;
  doc.querySelectorAll('[data-rdpc-ui],[data-rdpc-ui-style],.rdpc-marker,.dp-floor-btn,#duanping-menu-item').forEach(el => el.remove());

  const api = makeDPApi({ win: host });
  const prompts = makeDPPrompts({ api });

  let ui;
  try {
    ui = makeDPUI({ win: host, doc });
  } catch (error) {
    console.error('[段评] 初始化界面失败', error);
    host.toastr?.error?.('段评界面初始化失败：' + (error?.message || ''));
    return;
  }

  const core = makeDPCore({
    win: host, doc, helper, api, prompts,
    onState(next) { ui.setState(next); },
    onOpen(record, saveMutation, anchorElement) { ui.open(record, saveMutation, anchorElement); },
    onOpenSettings() { ui.openSettings(); },
    onNotice(message, error) { ui.notice(message, error); },
  });
  ui.bindController(core);

  let destroyed = false;
  let monitor = 0;
  const instance = {
    version: DP_META.VERSION,
    buildHash: DP_META.BUILD_HASH,
    core, ui, api, prompts,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (monitor) host.clearInterval(monitor);
      try { core.destroy(); } catch (_) {}
      try { ui.destroy(); } catch (_) {}
      frame.removeEventListener('pagehide', onPageHide);
      frame.removeEventListener('unload', onUnload);
      if (host[DP_META.RUNTIME_KEY] === instance) delete host[DP_META.RUNTIME_KEY];
    },
  };

  function onPageHide(event) { if (!event.persisted) instance.destroy(); }
  function onUnload() { instance.destroy(); }

  host[DP_META.RUNTIME_KEY] = instance;
  frame.addEventListener('pagehide', onPageHide);
  frame.addEventListener('unload', onUnload);

  // ===== 对外只读接口：供其它插件查询 / 标识哪些楼层已有段评 =====
  const runtimeCore = () => host[DP_META.RUNTIME_KEY]?.core || null;
  const publicApi = {
    version: DP_META.VERSION,
    eventName: 'duanping:floors-changed',
    get buildHash() { return host[DP_META.RUNTIME_KEY]?.buildHash || DP_META.BUILD_HASH; },
    get ready() { return Boolean(runtimeCore()?.isLive?.()); },
    /** 当前聊天全部楼层的段评状态：{ chatId, floors: [...] } */
    getSnapshot() {
      const core = runtimeCore();
      return core?.getFloorsSnapshot?.() || { chatId: null, floors: [] };
    },
    /** 楼层数组，字段：index / role / hasComments / paragraphCount / commentCount / heat / mode / createdAt */
    listFloors() {
      return runtimeCore()?.listFloors?.() || [];
    },
    /** 单层详情，没有该楼层时返回 null */
    getFloor(index) {
      return runtimeCore()?.getFloorInfo?.(index) || null;
    },
    /** 该楼层是否已有段评（index 即消息 mesid / 头像旁 #编号） */
    hasComments(index) {
      const info = runtimeCore()?.getFloorInfo?.(index);
      return Boolean(info && info.hasComments);
    },
    /** 所有已有段评的楼层号 */
    floorsWithComments() {
      return (runtimeCore()?.listFloors?.() || []).filter(item => item.hasComments).map(item => item.index);
    },
    /** 订阅变化；回调参数同 getSnapshot()。返回取消订阅函数 */
    onFloorsChanged(callback) {
      return runtimeCore()?.onFloorsChanged?.(callback) || (() => {});
    },
    /** 立即重算并广播一次，返回最新快照 */
    refresh() {
      runtimeCore()?.notifyFloorsChanged?.(true);
      return publicApi.getSnapshot();
    },
  };
  try { host.__DUANPING__ = publicApi; } catch (_) {}
  try { if (frame !== host) frame.__DUANPING__ = publicApi; } catch (_) {}
  try { host.dispatchEvent(new host.CustomEvent('duanping:ready', { detail: publicApi })); } catch (_) {}

  try {
    const owner = frame.frameElement;
    if (owner && frame !== host) {
      monitor = host.setInterval(() => {
        if (!owner.isConnected) instance.destroy();
      }, 800);
    }
  } catch (_) {}

  Promise.resolve().then(() => {
    if (destroyed) return;
    core.start();
    if (wasSettingsOpen) ui.openSettings(null, previousTab);
  }).catch(error => {
    console.error('[段评] 启动失败', error);
    if (!destroyed) ui.notice(error?.message || '段评未能启动', true);
  });
}

bootDuanping();
})();
