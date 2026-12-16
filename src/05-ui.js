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
