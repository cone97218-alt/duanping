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
