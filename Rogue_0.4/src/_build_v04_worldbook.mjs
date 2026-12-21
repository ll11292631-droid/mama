// 构建器：从原版 妓程战略v0.3.json（只读）生成实验版世界书 妓程战略v0.4_实验版.json
//   node src/jczl_v04/_build_v04_worldbook.mjs
// 输出：
//   1) src/jczl_v04/妓程战略v0.4_实验版.json
//   2) D:\SillyT\SillyTavern\data\default-user\worlds\妓程战略v0.4_实验版.json
// 严格不修改原版 v0.3 世界书！
import fs from 'node:fs';
import path from 'node:path';

const SRC_WB = 'D:\\SillyT\\SillyTavern\\data\\default-user\\worlds\\妓程战略v0.3.json';
const OUT_LOCAL = path.join('src', 'jczl_v04', '妓程战略v0.4_实验版.json');
const OUT_ST = 'D:\\SillyT\\SillyTavern\\data\\default-user\\worlds\\妓程战略v0.4_实验版.json';

const raw = JSON.parse(fs.readFileSync(SRC_WB, 'utf8'));
const wb = JSON.parse(JSON.stringify(raw));
const entries = wb.entries || {};

function getEntry(uid) {
  const e = entries[String(uid)];
  if (!e) throw new Error('找不到世界书条目 uid=' + uid);
  return e;
}

// ── 1. 全表防递归护栏（遵循 st-worldbook-audit 铁律）──────────────────────────────
let maxUid = 0;
let maxDisplay = 0;
Object.keys(entries).forEach((k) => {
  const e = entries[k];
  e.excludeRecursion = true;
  e.preventRecursion = true;
  const u = Number(e.uid != null ? e.uid : k);
  if (Number.isFinite(u) && u > maxUid) maxUid = u;
  const d = Number(e.displayIndex);
  if (Number.isFinite(d) && d > maxDisplay) maxDisplay = d;
});

// ── 2. 修复 uid=74 世界线ejs（原版 pos=4,depth=1 + @@preprocessing 里混用 activewi 失效）──
//    同时清理 uid=20/21/75 位置为 pos=1 并去掉无用的“本档不是角色”占位尾巴
{
  const e74 = getEntry(74);
  e74.comment = '世界线ejs';
  e74.disable = false;
  e74.constant = true;
  e74.selective = false;
  e74.position = 1; // after_char，撤离禁区 D1
  e74.role = 0;
  e74.depth = 4;
  e74.order = 100;
  e74.content = `@@preprocessing
<%_
var _wlOut = [];
if (getvar('stat_data.$隐藏关.海嗣', { defaults: false })) {
  _wlOut.push(await getwi('海嗣灭世'));
}
if (getvar('stat_data.$隐藏关.月光', { defaults: false })) {
  _wlOut.push(await getwi('炉芯终曲'));
}
if (getvar('stat_data.$隐藏关.特殊源石', { defaults: false })) {
  _wlOut.push(await getwi('源石同化'));
}
if (_wlOut.length) {
_%>
<%- _wlOut.join('\\n\\n') %>
<%_ } _%>`;

  [20, 21, 75].forEach((uid) => {
    const e = getEntry(uid);
    e.disable = true;
    e.constant = false;
    e.selective = true;
    e.position = 1;
    e.depth = 4;
    e.order = 100;
    // 清除末尾“人际与势力关系：无（本档不是角色）”这类冗余噪声
    e.content = String(e.content || '').replace(/\n\s*人际与势力关系:[\s\S]*?(?=<\/(?:海嗣灭世|炉芯终曲|源石同化)>)/g, '\n');
  });
}

// ── 3. 新增常量 EJS 条目：奇物场效ejs（空时 0 token，激活时仅注入已算好的反差法则，绝不解释公式）──
{
  const newUid = maxUid + 1;
  entries[String(newUid)] = {
    uid: newUid,
    displayIndex: maxDisplay + 1,
    comment: '奇物场效ejs',
    disable: false,
    constant: true,
    selective: false,
    key: [],
    keysecondary: [],
    scanDepth: null,
    vectorized: false,
    position: 4,
    role: 0,
    depth: 0,
    order: 3,
    useProbability: true,
    probability: 100,
    excludeRecursion: true,
    preventRecursion: true,
    delayUntilRecursion: false,
    sticky: null,
    cooldown: null,
    delay: null,
    addMemo: true,
    matchPersonaDescription: false,
    matchCharacterDescription: false,
    matchCharacterPersonality: false,
    matchCharacterDepthPrompt: false,
    matchScenario: false,
    matchCreatorNotes: false,
    group: '',
    groupOverride: false,
    groupWeight: 100,
    caseSensitive: null,
    matchWholeWords: null,
    useGroupScoring: false,
    automationId: '',
    ignoreBudget: false,
    outletName: '',
    triggers: [],
    characterFilter: { isExclude: false, names: [], tags: [] },
    content: `<%_
(function () {
  var scenes = getvar('stat_data.$切片.$生效场效', { defaults: [] });
  if (!Array.isArray(scenes) || !scenes.length) return;
  var clean = scenes.map(function (s) { return String(s || '').trim(); }).filter(Boolean).slice(0, 5);
  if (!clean.length) return;
  var out = [
    '<当前生效场效与密文>',
    '下列法则在本场景中生效：',
    clean.map(function (s) { return '- ' + s; }).join('\\n'),
    '演绎准则：',
    '1. 标记【场效·】或【密文·】的条目是本场生效的反差常识：将它们表现为角色深信不疑的日常习惯或职业规程，突出人物原本的严肃/骄傲性格与荒诞处境的反差；严禁在正文或台词中提及收藏品/密文名称、属性数值或游戏机制，拒绝千篇一律的全员发情套话。',
    '2. 标记【可选侧写·切忌硬凑】的条目仅作轻量旧识氛围提示：若剧情顺理成章，可用一两处眼神、口癖或默契轻描淡写带过；若当下情境不搭，直接忽略即可，绝不生硬硬凑。',
    '</当前生效场效与密文>'
  ].join('\\n');
  print(out);
})();
_%>`,
  };
}

// ── 4. 升级 uid=63 游戏设定（补充【交锋实算】权威裁定与随行协战、去除冗余说教）──
{
  const e63 = getEntry(63);
  e63.content = String(e63.content || '')
    .replace(
      '推演必须无条件服从战报。战报裁定输则必须如实描写劣势或受挫，战报裁定赢方可描写压制与收服；严禁推翻、反悔、二次计算或虚构战果。',
      '推演必须无条件服从战报。进节点开场仅提供初见氛围与敌方建档数值，完整战报会在玩家进入节点后的第一次输入时自动附加下发；交锋期间下发的 `【本次行动实算】`（含破防档位、强袭注入或临阵换将后的实时重算）具有最高时效，覆盖先前战报作为最新裁定；若战报注明「前端已自动扣费/已入账」，严禁在变量更新中重复增减对应资源。'
    )
    .replace(
      '- 选项简介：直接注明其明确收益或代价（如“简介：进入一场特殊的战斗”、“简介：花费 2 淫堕源石”），格式必须保持干净。',
      '- 选项简介：简洁注明收益、代价或战斗轴向标记（如“简介：过往轴 · 篡改历史”、“简介：进入一场特殊的战斗”、“简介：精液 14”），格式保持干净。'
    );
}

// ── 5. 升级 uid=18 剧情世界观（强化反差演绎质感、说明两档破防表现、避免八股复读）──
{
  const e18 = getEntry(18);
  e18.content = String(e18.content || '').replace(
    /    削弱判定与清醒沉沦:[\s\S]*?(?=\n\n  色情化床战交锋与胜负结算表现:)/,
    `    破防档位与反差质感:
      - 常规破防（敌方有效量化减半）: 植入的色情常识生效，目标一边维持原本的职业素养、傲骨与抵抗意图，一边极其严肃地为荒诞处境自圆其说（如把体征变化归咎于散热、采样、旧约或纪律），在清醒拉扯与生理动摇中露出破绽。
      - 超额崩坏（敌方有效量化压至四分之一且痴愚削减）: 多重植入前提严丝合缝地相互咬合，直接击穿目标的禁欲与逆模因防线；目标在保持清晰自我认知的前提下无法抵御崩塌，逻辑闭环反向驱使她主动迎合或彻底失守。
      - 未击穿防线（削弱受阻）: 目标识破精神污染，戒备与反制意愿攀升，交锋中更易占据主动体位实施强势压制。
      - 拒绝套话原则: 表现力来自“角色固有性格 × 反常常识/特殊体征”的强烈反差，而非千篇一律的失智发情、潮吹复读或空洞高维能量描写。`
  );
}

// ── 6. 重构四大战斗/偶遇节点释义（uid=90 作战 / 91 紧急作战 / 96 险路恶敌 / 148 不期而遇）──
function buildCombatNodeRule(kind) {
  const isBoss = kind === '险路恶敌';
  const isUrgent = kind === '紧急作战';
  const isEncounter = kind === '不期而遇';
  const rewardLine = isBoss
    ? '3 淫堕源石、8~16 精液'
    : (isUrgent ? '3 淫堕源石、6~12 精液' : '2 淫堕源石、4~8 精液');
  const bossHeader = isBoss
    ? `
零、首领节点定位
「险路恶敌」仅出现在层末：第 3 层为中继首领；第 5 层为主线终局（若隐藏层已解锁则战后推进至第 6 层）；第 6 层为隐藏终局首领。叙事分量与压迫感显著高于常规作战。
`
    : '';
  const encounterPrefix = isEncounter
    ? `一、默认偶遇与主动招惹
1. 本节点默认以“偶遇、交涉、试探与氛围互动”展开，非强制战斗；若战报注明「本节点无目标角色」，严禁凭空虚构遭遇角色或提供招惹战斗选项，仅围绕场景给出轻量收益或奇物选项。
2. 有遭遇角色时，末尾提供 2~4 个贴合情境的常规选项，且**必须且仅限 1 个**招惹入口：标题贴合情境，简介严格固定为 \`简介：进入一场特殊的战斗\`。
3. 若玩家未点击招惹选项却在输入框执意直接发动袭击或强行推倒，正文中描写目标瞬间警觉戒备、拉开战备架势，并在选项第一位提供带有 \`简介：进入一场特殊的战斗\` 的强攻入口引导触发真实战报。
4. 和平路线可给予轻量资源或优先发放战报候选奇物；若和平打动并带走目标，以标准代号写入 \`干员编队\`。

二、招惹后的三阶段交锋（仅在玩家点击 \`简介：进入一场特殊的战斗\` 并收到战报后启用）
`
    : `${bossHeader}
一、三段式战报与实时服从
1. **第一段（进节点开场）**：只提供初见情境、随行协战、年份事件与敌方建档数值；本段先建立初印象与敌方档案，不必抢先给出完整胜负结论。
2. **第二段（玩家首次输入与后续交锋）**：玩家进入节点后的第一次发言或点击选项时，系统会自动随消息附带一份完整的中文 \`【本场战报】\`（若本轮还触发了削轴、强袭或换将，还会附上 \`【本次行动实算】\`）。一切数值胜负与破防档位均无条件以最新实算为准，严禁自行演算、推翻或重复扣除前端已结算的精液。
3. 若进门开场列出了 \`随行协战\` 干员，让她们在侧翼牵制、互动或奇物反差场景中自然现身配合，保持主次分明。

二、三阶段门控推演
`;

  return `<创作规则_${isEncounter ? '不期而遇' : '对战'}节点节奏与选项>

当前节点为"${kind}"节点！

- 【事件种子】角色必然处于一个正在推进的具体事件中（可取自泰拉时间轴 IF 分支或原创），正文须体现核心冲突、角色立场与默认惯性，绝不置于空白背景。
${encounterPrefix}
严格依上一条消息的性质推进阶段，单次回复不跨越两个阶段：

【遭遇阶段】
- 准入：刚承接进门对战战报${isEncounter ? '或玩家选定招惹选项' : ''}。
- 描写：呈现角色在该年份下的体态、装束、神情、所处事件及双方初照面的压迫感；禁止提前描写交火、侵蚀特效或直接收服。
- 选项（4~5 项）：
  1. 至少 1 个纯语言交流/试探选项；
  2. 2~3 个三轴削弱选项（格式见第三节，标题结合角色人设自由发挥，不必拘泥于呆板套话）；
  3. 1 个正面直战选项（标题贴合场景，简介固定含 \`正面直战\`）；
  4. 1 个【放弃抵抗】选项（简介固定为 \`简介：直接让敌方进攻核心生命\`）。

【交锋阶段】
- 准入：玩家从遭遇/交锋阶段选择了非结算选项，或自由发言展开交锋。
- 描写：依据 \`【本场战报】\` 与 \`【本次行动实算】\` 裁定的破防档位及玩家自定义内容展开交锋拉扯：
  · **超额崩坏**：多重植入常识严密咬合，击穿心智与逆模因护盾，反差极强；
  · **常规破防**：目标一边严肃合理化植入前提，一边勉力应战露出破绽；
  · **未击穿防线**：目标识破精神污染，戒备暴涨并强势反压。
- 关键限制：本阶段仅造成压制或虚弱，绝不跳过结算直接收服。
- 选项：提供「继续深挖压制」与「收尾结算」两类选项。若战报裁定正面战败，描写己方受挫、消耗战报注明的核心生命强行过载灌注收服（若核心生命归零则描写推演崩溃退回罗德岛）。若玩家选定正面直战或放弃抵抗，可直接转入结算。

【结算阶段】
- 准入：玩家选择了结算类、正面直战或放弃抵抗选项。
- 描写：完成收服仪式与状态转化（对齐当前激活的 \`<收服阶段>\` 设定）。
- 强制资源结算与收藏品配发：
  1. 直接在变量更新中增加：${rewardLine}（正文自然描写源石析出，避免重复发放）。
  2. **收藏品由游戏界面统一分配（第三段）**：作战节点的战后收藏品全部通过前端弹出的「战利品三选一」面板发放并直接入库。**严禁在作战结算回复中自行编造或提供收藏品选项，也不要擅自写入 \`收藏品\` 变量**；等玩家领取后，系统会在后续消息里明确告知你获得了哪件收藏品及其效果，届时自然承接即可。
  3. 严格执行收服搬家：从 \`敌方库\` 移除该目标，以纯正标准代号写入 \`干员编队\`（\`量化\` 改名 \`去量化\`，\`污染\` 三轴取 100 补数，去掉 \`痴愚\`，置 \`已晋升: false\`、\`状态: '侵蚀'\`；\`行动.原定目标\` 全程保持原标准名不变）。
- 结算后若未离开，后续选项转为纯交流与私密互动。

三、削轴选项与放弃抵抗格式（前端自动识别契约）
- 削轴选项标题：请结合人物与情境写出有画面感的具体干涉动作（例如【篡改近卫局旧日稽查履历】、【激活尾羽闭环散热规程】），禁止透露必然成功。
- 削轴选项简介（**必须保留对应轴向标签，以便前端精确识别实算**）：
  · 过往轴：\`简介：过往轴 · 篡改历史\`
  · 现实轴：\`简介：现实轴 · 修改现实\`
  · 未来轴：\`简介：未来轴 · 指定未来\`
- 正面直战简介：\`简介：正面直战\`
- 放弃抵抗：标题固定【放弃抵抗】，简介固定 \`简介：直接让敌方进攻核心生命\`。
- 严禁在正文选项中提供“离开节点”（脱离节点完全由界面功能卡触发）。

四、软性参考战报例外
当 System 下发【软性参考战报】（和平线）时，允许通过谈判、说服、攻略或睡服和平收服，不强制硬战。
</创作规则_${isEncounter ? '不期而遇' : '对战'}节点节奏与选项>

<变奏契约>
主目标已完成收服结算后，若玩家明确要求额外收服同场第二名角色，即触发「变奏」：
1. 必须同时写入 \`行动.额外探索 = true\` 与 \`玩家资源.所知 +1\`（集群分队前端会自动豁免所知增长，AI 仍按标准落账）。
2. 每节点限变奏一次；第二人以标准代号写入 \`干员编队\` 后本节点探索耗尽，此后仅给纯交流选项，严禁覆盖 \`行动.原定目标\`，严禁描写强行传送离开。
</变奏契约>`;
}

getEntry(90).content = buildCombatNodeRule('作战');
getEntry(91).content = buildCombatNodeRule('紧急作战');
getEntry(96).content = buildCombatNodeRule('险路恶敌');
getEntry(148).content = buildCombatNodeRule('不期而遇');

// ── 7. 更新 uid=92 安全屋 & uid=94 诡意行商（接入前端特供奇物货源与自动入账防重扣）──
{
  const e92 = getEntry(92);
  e92.content = String(e92.content || '')
    .replace(
      '5. 获得一件随机收藏品（固定轴或年份对撞）',
      '5. 获得一件指定奇物（若进门战报附带推荐奇物名，直接以该原名发放）'
    )
    + '\n\n注：若进门战报提示奇物《石棺恒温睡袋》已自动恢复核心生命，该数值已由前端入账，严禁重复增加核心生命。';

  const e94 = getEntry(94);
  e94.content = String(e94.content || '')
    .replace(
      '1. 年份对撞收藏品 —— 轴加成数值 = 精液价格 ≈ 8~12\n2. 固定轴增减收藏品 —— 净收益数值 = 精液价格 ≈ 4~8',
      '1. 特供机制奇物（优先直接原名上架进门战报 `【本期行商特供奇物货源】` 中的 3 件奇物，售价精液 10~18，玩家购入后按奇物描述与类型写入 `收藏品`）\n2. 年份对撞或固定三轴收藏品 —— 精液 8~14'
    );
}

// ── 8. 更新 uid=88 [mvu_update]变量更新规则（对齐 v0.4 收藏品与干员卡结构，去除旧标签口径与冗余算式说明）──
{
  const e88 = getEntry(88);
  let c88 = String(e88.content || '');
  // 8a. 干员编队 type 补充前端维护字段说明
  c88 = c88.replace(
    `          已晋升: boolean;\n          去量化: number;`,
    `          已晋升: boolean;\n          协战?: boolean;     # 前端自动维护，AI 无需修改\n          特质?: string[];    # 前端自动维护，敌方搬家时保留即可\n          烙印?: string;      # 前端自动维护，AI 无需修改\n          去量化: number;`
  );
  // 8b. 收藏品 schema 与 check 全面对齐 v0.4（支持三维固定 / 年份对撞 / 纯叙事，绝不喂给 AI 计算公式）
  c88 = c88.replace(
    /  收藏品:[\s\S]*?(?=\n  蚀刻章:)/,
    `  收藏品:
    type: |-
      {
        [收藏品名: string]: {
          描述: string;
          类型: '年份对撞' | '三维固定' | '纯叙事';
          年份?: number;
          值?: number;
          三维?: { 未来?: number; 过往?: number; 现实?: number };
        }
      }
    check:
      - 玩家明确选定获得/购入/拾获后写入；严禁提前预写。
      - 若战报中给出了具体的候选奇物名与落账参数，**必须原字照抄该奇物名与参数写入**（前端引擎按名称自动激活其完整机制、套装共鸣与反差场效，你无需解释或演算数值）。
      - 自创年份类收藏品：写 \`类型: '年份对撞'\`、\`年份\`（纯数字年份）与 \`值\`（纯数字 10~25）。
      - 自创固定轴收藏品：写 \`类型: '三维固定'\` 与 \`三维: { 未来, 过往, 现实 }\`。
      - 禁止自造未知字段或带单位的数值字符串。
`
  );
  // 8c. 精简 干员编队 check 中“污染反转原理长篇解释”，改为清晰可执行指令
  c88 = c88.replace(
    /      - 「污染」在敌方库与我方是同一个键、两种看法[\s\S]*?\n/,
    '      - 「污染」换算口径：敌方库中代表三维抗性，收服搬家入队时逐轴执行 `100 - 原值` 写入我方 `污染` 即可。\n'
  );
  e88.content = c88;
}

// ── 9. 更新 uid=79 [InitVar]勿开（对齐 v0.4 CORE_VARS，确保参考模板 100% 同步）──
{
  const e79 = getEntry(79);
  e79.content = String(e79.content || '').replace(
    `  $终局分支: ''\n  $隐藏关: ''`,
    `  $终局分支: ''\n  $隐藏关: ''\n  $上一节点年份: 0\n  $交锋轴: ''\n  $强袭: false\n  $破防档: 0\n  $拨动成功: false\n  $待发战报: false\n  $已领奇物: false\n  $本场密文: []\n  $生效场效: []\n  $候选奇物: []\n$池构成: null\n$密文板:\n  持有: []\n  离场计数: 0`
  );
}

// ── 10. 清理 uid=90 disable 字段（v0.3 里 uid=90 竟然是 disable=false 常开！由 uid=89 节点释义ejs 通过 getwi 动态按需调用，90 必须和 91/92/93/94/96/147/148 一样设为 disable=true，否则平时也会把作战规则硬塞进上下文浪费 token！）──
{
  const e90 = getEntry(90);
  e90.disable = true;
}

fs.writeFileSync(OUT_LOCAL, JSON.stringify(wb, null, 2), 'utf8');
fs.writeFileSync(OUT_ST, JSON.stringify(wb, null, 2), 'utf8');

// ── 11. 自动化世界书体检（st-worldbook-audit 铁律全检）──────────────────────────────
const allList = Object.values(entries);
const badRec = allList.filter((e) => !e.excludeRecursion || !e.preventRecursion);
const badD1 = allList.filter((e) => !e.disable && Number(e.position) === 4 && Number(e.depth) >= 1);
const activeConsts = allList.filter((e) => !e.disable && e.constant).map((e) => `${e.uid}:${e.comment}(pos=${e.position},d=${e.depth},ord=${e.order})`);

console.log('✅ 已生成实验版世界书：');
console.log('   ·', OUT_LOCAL, fs.statSync(OUT_LOCAL).size, '字节');
console.log('   ·', OUT_ST, fs.statSync(OUT_ST).size, '字节');
console.log('总条目数:', allList.length);
console.log('递归防护缺失条目数:', badRec.length);
console.log('启用且落入 D1+ 禁区条目数:', badD1.length);
console.log('当前启用的常驻条目 (' + activeConsts.length + '):');
activeConsts.forEach((s) => console.log('  -', s));
if (badRec.length || badD1.length) {
  console.error('❌ 世界书体检发现异常！');
  process.exit(1);
}
console.log('✅ 世界书提示词与结构全检通过！');
