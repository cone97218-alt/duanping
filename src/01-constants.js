/* 01-constants.js — 元信息、默认设置与内置提示词模板 */
const DP_META = Object.freeze({
  NAME: '段评',
  VERSION: '2.0.0',
  REPO: 'cone97218-alt/duanping',
  BRANCH: 'main',
  BUILD_HASH: '__BUILD_HASH__',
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
  overrideTemp: null,
  overrideMaxTokens: null,
  customApi: Object.freeze({
    url: '',
    key: '',
    model: '',
    temperature: 1.0,
    maxTokens: 4096,
    stream: false,
    prefill: true,
  }),
  contextFloors: 2,
  includeWorldInfo: false,
  reuseBaibaiJailbreak: true,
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
