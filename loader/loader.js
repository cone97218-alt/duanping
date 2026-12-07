// 段评 — 酒馆助手远程热更新加载器 (IndexedDB 抗爆仓缓存 + SHA 多节点竞速 + 一键原地热重载)
(async function () {
  'use strict';

  const REPO = 'cone97218-alt/duanping';
  const BRANCH = 'main';
  const BUNDLE_PATH = 'dist/duanping.bundle.js';
  const VERSION_PATH = 'dist/version.json';
  const IDB_NAME = 'duanping_hotloader_db';
  const IDB_STORE = 'cache';
  const LS_CODE_KEY = 'duanping:remote-bundle-code';
  const LS_HASH_KEY = 'duanping:remote-bundle-hash';

  const host = (window.parent && window.parent !== window) ? window.parent : window;
  let reloadInFlight = null;

  function runBundle(code) {
    if (!code || code.length < 500 || !code.includes('bootDuanping')) {
      throw new Error('无效的段评脚本内容');
    }
    const fn = new Function(code);
    fn();
  }

  // 无跨 iframe AbortSignal 的 Promise 超时竞速
  function fetchWithTimeout(url, ms = 8500) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = host.setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error('请求超时'));
        }
      }, ms);
      host.fetch(url, { method: 'GET', cache: 'no-store' }).then(res => {
        if (settled) return;
        settled = true;
        host.clearTimeout(timer);
        if (!res.ok) reject(new Error('HTTP ' + res.status));
        else resolve(res);
      }, err => {
        if (settled) return;
        settled = true;
        host.clearTimeout(timer);
        reject(err);
      });
    });
  }

  // 兼容旧版移动端 WebView 的 Promise.any 替代
  function firstFulfilled(promises) {
    return new Promise((resolve, reject) => {
      let pending = promises.length;
      if (!pending) return reject(new Error('无可用镜像'));
      const errors = [];
      promises.forEach((p, idx) => {
        Promise.resolve(p).then(resolve, err => {
          errors[idx] = err;
          if (--pending === 0) reject(errors[0] || new Error('所有镜像均失败'));
        });
      });
    });
  }

  function openIdb() {
    return new Promise((resolve, reject) => {
      if (!host.indexedDB) return reject(new Error('No IndexedDB'));
      const req = host.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function readCache() {
    try {
      const db = await openIdb();
      const val = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get('bundle');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (val?.code) return val;
    } catch (_) {}
    try {
      const code = host.localStorage?.getItem(LS_CODE_KEY) || '';
      const hash = host.localStorage?.getItem(LS_HASH_KEY) || '';
      if (code) return { code, hash };
    } catch (_) {}
    return null;
  }

  async function writeCache(code, hash) {
    try {
      const db = await openIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ code, hash, updatedAt: Date.now() }, 'bundle');
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
    try {
      host.localStorage?.setItem(LS_CODE_KEY, code);
      if (hash) host.localStorage?.setItem(LS_HASH_KEY, hash);
    } catch (_) {}
  }

  async function resolveRef() {
    try {
      const res = await fetchWithTimeout(`https://api.github.com/repos/${REPO}/commits/${BRANCH}?t=${Date.now()}`, 4000);
      const data = await res.json();
      if (data?.sha && /^[0-9a-f]{7,40}$/i.test(data.sha)) return { ref: data.sha, isSha: true };
    } catch (_) {}
    return { ref: BRANCH, isSha: false };
  }

  async function fetchFresh(subPath, refInfo) {
    const bust = 't=' + Date.now();
    if (refInfo.isSha) {
      const urls = [
        `https://fastly.jsdelivr.net/gh/${REPO}@${refInfo.ref}/${subPath}`,
        `https://gcore.jsdelivr.net/gh/${REPO}@${refInfo.ref}/${subPath}`,
        `https://testingcf.jsdelivr.net/gh/${REPO}@${refInfo.ref}/${subPath}`,
        `https://cdn.jsdelivr.net/gh/${REPO}@${refInfo.ref}/${subPath}`,
        `https://raw.githubusercontent.com/${REPO}/${refInfo.ref}/${subPath}`,
      ];
      return firstFulfilled(urls.map(u => fetchWithTimeout(u, 8500)));
    }
    try {
      return await fetchWithTimeout(`https://raw.githubusercontent.com/${REPO}/${BRANCH}/${subPath}?${bust}`, 5000);
    } catch (_) {}
    // 后台静默 purge 并并发竞速 4 个 jsDelivr 镜像节点
    fetchWithTimeout(`https://purge.jsdelivr.net/gh/${REPO}@${BRANCH}/${subPath}`, 3000).catch(() => {});
    const mirrors = [
      `https://fastly.jsdelivr.net/gh/${REPO}@${BRANCH}/${subPath}?${bust}`,
      `https://gcore.jsdelivr.net/gh/${REPO}@${BRANCH}/${subPath}?${bust}`,
      `https://testingcf.jsdelivr.net/gh/${REPO}@${BRANCH}/${subPath}?${bust}`,
      `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/${subPath}?${bust}`,
    ];
    return firstFulfilled(mirrors.map(u => fetchWithTimeout(u, 8500)));
  }

  async function hotReload(force = false) {
    if (reloadInFlight) return reloadInFlight;
    reloadInFlight = (async () => {
      const cached = await readCache();
      const cachedHash = cached?.hash || '';
      const refInfo = await resolveRef();
      let remoteHash = '';
      let needDownload = force || !cached?.code;

      try {
        const verRes = await fetchFresh(VERSION_PATH, refInfo);
        const ver = await verRes.json();
        remoteHash = ver?.buildHash || '';
        if (remoteHash && remoteHash !== cachedHash) needDownload = true;
      } catch (_) {
        if (!cached?.code) needDownload = true;
      }

      if (!needDownload && remoteHash && remoteHash === cachedHash) {
        return 'latest';
      }

      const res = await fetchFresh(BUNDLE_PATH, refInfo);
      const code = await res.text();
      const match = code.match(/BUILD_HASH:\s*['"]([a-f0-9]+)['"]/i);
      const finalHash = remoteHash || match?.[1] || '';

      // 先执行再异步写缓存，缓存失败绝不阻断运行
      runBundle(code);
      void writeCache(code, finalHash);
      return finalHash && finalHash === cachedHash && !force ? 'latest' : 'updated';
    })().finally(() => {
      reloadInFlight = null;
    });
    return reloadInFlight;
  }

  host.__duanpingHotReload = hotReload;
  window.__duanpingHotReload = hotReload;

  // 1. 优先从本地缓存秒开
  let bootedFromCache = false;
  try {
    const initial = await readCache();
    if (initial?.code) {
      runBundle(initial.code);
      bootedFromCache = true;
    }
  } catch (err) {
    console.warn('[段评 Loader] 缓存启动跳过:', err);
  }

  // 2. 后台检查并无缝热更新
  try {
    await hotReload(!bootedFromCache);
  } catch (err) {
    console.error('[段评 Loader] 远程加载失败:', err);
    if (!bootedFromCache) {
      host.toastr?.error?.('段评远程加载失败：' + (err?.message || '请检查网络连接'), '段评');
    }
  }
})();
