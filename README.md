# 段评 (duanping)

基于 Rainday 晋江段落评论二改的 SillyTavern 酒馆助手远程热更新脚本。

## 特性

- **远程热更新**：导入 `loader/duanping-loader.json` 即可使用，支持 Commit SHA 精准拉取、多 CDN 镜像竞速、IndexedDB 本地离线缓存，以及设置面板内一键「检查更新」。
- **独立 API 与柏宝书/柏宝绘渠道复用**：直接读取柏宝书（`baibai_book`）及柏宝系列已保存的副 API 渠道，经酒馆服务端代理发起请求，支持 **独立自动** / **独立手动** / **同次附带** 三种模式。
- **提示词可视化编辑与排序**：支持多预设管理、独立接口发送顺序自由上移/下移与角色切换（默认核心规则后置以吃满近因效应）、按需复用柏宝书破限词与正文清洗标签/世界书过滤规则，并支持实时预览最终发送内容。
- **克制融入原版 UI**：完整保留原版晋江段评卡片与多主题样式；入口仅注入魔法棒扩展菜单「段评」；楼层手动生成/重生成/清空按钮置于消息「更多」菜单，也可在设置面板按楼层号生成任意历史楼层（含被酒馆隐藏的楼层），自动跟随美化主题变化；生成状态只在段评面板内展示。
- **对外只读接口**：通过 `window.__DUANPING__` 查询哪些楼层已有段评，并提供变化事件，方便其它插件做标识（见下）。

## 安装

1. 下载或复制 `loader/duanping-loader.json`。
2. 在 SillyTavern 酒馆助手的**全局脚本库**导入并开启即可。
3. 点击聊天输入框左侧的**魔法棒菜单 -> 段评**打开设置面板。

## 对外接口（供其它插件调用）

酒馆顶层窗口（`window.parent`）会挂载 `window.__DUANPING__`，iframe 内同样可读。楼层号即消息 `mesid` / 头像旁 `#N`，与 SillyTavern 聊天数组下标一致（从 0 开始）。

```js
const dp = window.__DUANPING__;          // 顶层窗口；酒馆助手脚本里用 window.parent.__DUANPING__
dp?.ready;                                // 当前是否已启动
dp?.getSnapshot();                        // { chatId, floors: [...] }，整聊快照
dp?.listFloors();                         // 楼层数组
dp?.hasComments(37);                      // 第 37 楼是否已有段评 → true/false
dp?.floorsWithComments();                 // [12, 37, 48] 所有已有段评的楼层号
dp?.getFloor(37);                         // 单层详情，没有该楼返回 null
```

单个楼层对象：

```js
{
  index: 37,               // 楼层号（mesid）
  role: 'assistant',       // assistant / user / system
  hidden: false,           // 是否被酒馆「隐藏消息」隐藏（隐藏楼仍算角色正文）
  hasComments: true,       // 是否已有段评（用它来画标识）
  paragraphCount: 3,       // 有几段被评
  commentCount: 12,        // 主评总条数
  heat: 48,                // 该楼段评热度合计
  mode: 'independent-api', // same-response / independent-api
  createdAt: 1796674052715
}
```

> 酒馆的「隐藏消息」只是把消息标记为 `is_system`，正文仍是角色正文。段评会把这类楼层当作正常楼层处理（楼层列表中标为 `[隐藏]`），真正的系统提示（帮助、`/sys`、旁白等）仍会排除。

订阅变化（生成完成、清空、切换聊天、消息编辑后触发）：

```js
const off = window.__DUANPING__.onFloorsChanged(snapshot => {
  // snapshot 结构同 getSnapshot()
  const marked = snapshot.floors.filter(f => f.hasComments).map(f => f.index);
  console.log('已有段评的楼层', marked);
});
// 也可以直接监听事件：
window.addEventListener('duanping:floors-changed', e => { /* e.detail 同 snapshot */ });
off(); // 取消订阅
```

如果插件可能先于段评加载，可以等待就绪事件：

```js
window.addEventListener('duanping:ready', e => {
  const dp = e.detail;           // 同 window.__DUANPING__
  console.log('段评已就绪', dp.version);
});
```

说明：

- 接口是**只读**的，不会创建、修改或删除段评；需要触发生成请用面板或消息「更多」菜单。
- `hasComments` 依据当前楼层正文的哈希匹配记录；楼层被编辑或滑动后，旧记录不再匹配，状态会随之变化。
- 热更新后接口仍保留，`version` / `buildHash` 会更新。

