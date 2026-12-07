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
