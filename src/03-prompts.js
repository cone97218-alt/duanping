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
