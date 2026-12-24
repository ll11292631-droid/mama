// 构建器：从原版 index_new.js 基底 + _v04_core_data.js + _v04_ui_and_router.js 装配出 v0.4 单文件 index_new.js
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join('src', 'jczl_v04');
const BASE_COPY = path.join(DIR, '_index_v03_base.js');
const SRC_V03 = path.join('src', 'jczl', 'index_new.js');
const CORE_MOD = path.join(DIR, '_v04_core_data.js');
const UI_MOD = path.join(DIR, '_v04_ui_and_router.js');
const OUT = path.join(DIR, 'index_new.js');

if (!fs.existsSync(BASE_COPY)) {
  fs.copyFileSync(SRC_V03, BASE_COPY);
}

let src = fs.readFileSync(BASE_COPY, 'utf8').replace(/\r\n/g, '\n');
const coreCode = fs.readFileSync(CORE_MOD, 'utf8').replace(/\r\n/g, '\n');
const uiCode = fs.readFileSync(UI_MOD, 'utf8').replace(/\r\n/g, '\n');

function repOnce(anchor, replacement, label) {
  const a = anchor.replace(/\r\n/g, '\n');
  const r = replacement.replace(/\r\n/g, '\n');
  const n = src.split(a).length - 1;
  if (n !== 1) throw new Error(`[${label}] 锚点命中次数=${n}（应为 1）：${a.slice(0, 80)}`);
  src = src.replace(a, () => r);
  console.log('✓ ' + label);
}

function repAllCount(anchor, replacement, expectedCount, label) {
  const a = anchor.replace(/\r\n/g, '\n');
  const r = replacement.replace(/\r\n/g, '\n');
  const n = src.split(a).length - 1;
  if (n !== expectedCount) throw new Error(`[${label}] 锚点命中次数=${n}（应为 ${expectedCount}）`);
  src = src.split(a).join(r);
  console.log(`✓ ${label} (×${n})`);
}

// 1. Schema 干员卡三处（干员编队 / 敌方库 / 标本库）补充 协战、特质、烙印（使用严格 z.array(z.string()) 对齐 MVU）
repAllCount(
  `已晋升: z.boolean().catch(false).prefault(false),`,
  `已晋升: z.boolean().catch(false).prefault(false),
                协战: z.boolean().catch(false).prefault(false),
                特质: z.array(z.string()).prefault(() => []),
                烙印: z.string().catch('').prefault(''),`,
  3,
  '① Schema 三处干员结构追加 协战/特质/烙印'
);

// 2. Schema $切片 与 $密文板 补充（彻底移除 z.any() 避免 MVU expected object schema but got any 报错；$池构成 改为纯内存缓存）
repOnce(
  `$隐藏关: z.string().prefault(''),             // 本节点命中的隐藏关 id（''=没命中）；离节点即清空
          }).prefault(() => ({})),`,
  `$隐藏关: z.string().prefault(''),             // 本节点命中的隐藏关 id（''=没命中）；离节点即清空
            $上一节点年份: z.coerce.number().prefault(0),
            $交锋轴: z.string().prefault(''),
            $强袭: z.boolean().prefault(false),
            $破防档: z.coerce.number().prefault(0),
            $拨动成功: z.boolean().prefault(false),
            $待发战报: z.boolean().prefault(false),
            $已领奇物: z.boolean().prefault(false),
            $本场密文: z.array(z.string()).prefault(() => []),
            $生效场效: z.array(z.string()).prefault(() => []),
            $候选奇物: z.array(z.string()).prefault(() => []),
          }).prefault(() => ({})),
          $密文板: z.object({
            持有: z.array(z.string()).prefault(() => []),
            离场计数: z.coerce.number().prefault(0),
          }).prefault(() => ({ 持有: [], 离场计数: 0 })),`,
  '② Schema $切片与$密文板扩充（零新增 z.any()）'
);

// 3. 五大主题分队全员激活（弃用原作职业占位名，改用贴合题材的哲学/主题四字分队名）
repOnce(
  `  const OPT_FORMAT_HINT = '正文末尾另起一行写「【选项】」，其下每个选项一行（\`1: 标题\`，需要说明时再跟一行「简介：……」），'
    + '不要再把选项包进尖括号标签。';`,
  `  const OPT_FORMAT_HINT = '';`,
  '③0 清除战报末尾易误导模型把选项写到 </game> 外的尖括号提示'
);

repOnce(
  `  const SQUADS = [
    {
      key: '后勤分队', 名: '后勤分队', enabled: true, 图标: 'triangle',
      标语: '补给先行', 描述: '初始源石 +2，精液 +20',
      done: true,
    },
    {
      key: '指挥分队', 名: '指挥分队', enabled: true, 图标: 'diamond',
      标语: '以战养战', 描述: '每离开一个作战节点（作战 / 紧急作战 / 险路恶敌）：核心生命 +1',
      done: true,
    },
    { key: '集群分队',  名: '集群分队',   enabled: false, 图标: 'walls',    标语: '可携带干员 +2',  描述: '可携带干员 +2，同时部署人数 +2' },
    { key: '矛头分队',  名: '矛头分队',   enabled: false, 图标: 'crosshair', 标语: '目标生命变为 1', 描述: '目标生命变为 1，所有干员攻击力 +15%，生命 +15%' },
    { key: '突击战术分队', 名: '突击战术分队', enabled: false, 图标: 'shards',  标语: '高级干员开局',  描述: '开局获得 1 名高级干员，并获得额外增益' },
  ];`,
  `  const SQUADS = [
    {
      key: '后勤分队', 名: '后勤分队', enabled: true, 图标: 'triangle',
      标语: '资信复利', 描述: '初始源石 +2，精液 +25，携奇物「源石理财存折」',
      done: true,
    },
    {
      key: '指挥分队', 名: '指挥分队', enabled: true, 图标: 'diamond',
      标语: '稳固战线', 描述: '每离开一个作战节点核心生命 +1；层间三轴衰减减缓 5%',
      done: true,
    },
    {
      key: '集群分队', 名: '集群分队', enabled: true, 图标: 'walls',
      标语: '多席协战', 描述: '协战干员槽位 +1，初始精液 +10；节点变奏免除「所知」增长',
      done: true,
    },
    {
      key: '矛头分队', 名: '矛头分队', enabled: true, 图标: 'crosshair',
      标语: '濒危王权', 描述: '开局核心生命锁为 2，全队去量化 +2，携奇物「诸王的冠冕」',
      done: true,
    },
    {
      key: '我已启动分队', 名: '我已启动分队', enabled: true, 图标: 'shards',
      标语: '瞬时活化', 描述: '开局主战干员直接升为「活化」态，随机携 1 件纪元奇物',
      done: true,
    },
  ];`,
  '③ SQUADS 五大分队全员启用'
);

repOnce(
  `        if (String(((v['$难度'] || {}).分队) || '') !== '指挥分队') return 0;`,
  `        if (normalizeSquadName((v['$难度'] || {}).分队 || '') !== '指挥分队') return 0;`,
  '③a _commandSquadLeaveBonus 适配「指挥分队」并兼容过渡名'
);

repOnce(
  `      const saved = (v['$难度'] || {}).分队 || '后勤分队';
      let pick = State.pendingSquad || (SQUADS.some((s) => s.key === saved && s.enabled) ? saved : '后勤分队');`,
  `      const saved = normalizeSquadName((v['$难度'] || {}).分队 || '后勤分队');
      const pend = State.pendingSquad ? normalizeSquadName(State.pendingSquad) : '';
      let pick = (pend && SQUADS.some((s) => s.key === pend && s.enabled)) ? pend : (SQUADS.some((s) => s.key === saved && s.enabled) ? saved : '后勤分队');`,
  '③a3 选牌界面默认分队归一化兼容过渡名'
);

// 3.5 无图 12 位角色官方全身立绘占位：沿用 OFFICIAL_BODY_SCALE(1.4x) 下半身出屏比例，同时按 0a/0b/0c 三种图独立记图鉴
repOnce(
  `    return {
      url: usedSuffix ? e[usedSuffix] : '', base: base, bucket: usedBucket, suffix: usedSuffix,
      official: false, size: _portraitSizeOf(base),
    };`,
  `    const isFallbackOff = (typeof V04_OFFICIAL_FALLBACK_SET !== 'undefined' && V04_OFFICIAL_FALLBACK_SET.has(base));
    return {
      url: usedSuffix ? e[usedSuffix] : '', base: base, bucket: usedBucket, suffix: usedSuffix,
      official: isFallbackOff, allowDex: isFallbackOff, size: _portraitSizeOf(base),
    };`,
  '③b _portraitResolve 12 位官方全身占位走 1.4x 比例并保留三阶段图鉴'
);

repOnce(
  `    if (r.url && r.base && r.suffix && !r.official) { try { Dex.mark(win, r.base, r.bucket, r.suffix); } catch (e) {} }
    return r;`,
  `    if (r.url && r.base && r.suffix && (!r.official || r.allowDex)) { try { Dex.mark(win, r.base, r.bucket, r.suffix); } catch (e) {} }
    if (typeof resolveV04NoBhUrl === 'function') {
      const nb = resolveV04NoBhUrl(win, r);
      if (nb && nb !== r.url) { r.fallbackUrl = r.url; r.url = nb; }
    }
    return r;`,
  '③c _portraitShow 允许 12 位官方全身占位解锁 0a/0b/0c 图鉴并接入侵蚀无黑洞切换'
);

repOnce(
  `        const entry = {
          key: nameKey, url,
          large: res.size === 'large', small: res.size === 'small',
          official: !!res.official,       // 官方初始全身立绘：1.4 倍画幅 + 腿脚出框（见 _setSlot / CSS）
        };`,
  `        const entry = {
          key: nameKey, url, fallbackUrl: res.fallbackUrl || '',
          large: res.size === 'large', small: res.size === 'small',
          official: !!res.official,       // 官方初始全身立绘：1.4 倍画幅 + 腿脚出框（见 _setSlot / CSS）
        };`,
  '③d PortraitStage.add 透传 fallbackUrl 保障无黑洞缺图静默回退'
);

// 4. 在 rebuildAllDerived() 后注入 _v04_core_data.js，并在创意工坊 applyCustomPool 中合入自定义特质与奇物
repOnce(
  `  rebuildAllDerived();`,
  `  rebuildAllDerived();\n\n${coreCode}`,
  '④ 注入 v0.4 核心特质/奇物/四区算值模块'
);

repOnce(
  `    cleanCustomArtTables();

    const src = (raw && typeof raw === 'object' && Array.isArray(raw.chars)) ? raw : null;
    let added = 0, replaced = 0;
    const stats = { chars: 0, story: 0, added: 0, replaced: 0, art: 0, cg: 0, official: 0 };
    if (src) {`,
  `    cleanCustomArtTables();
    Object.keys(CUSTOM_RELIC_DB).forEach((k) => { delete CUSTOM_RELIC_DB[k]; });
    Object.keys(CUSTOM_OPERATOR_TRAITS).forEach((k) => { delete CUSTOM_OPERATOR_TRAITS[k]; });

    if (raw && typeof raw === 'object' && Array.isArray(raw.relics)) {
      raw.relics.forEach((r) => {
        if (!r || r.启用 === false) return;
        const rName = String(r.名 || r.name || '').trim();
        if (!rName) return;
        CUSTOM_RELIC_DB[rName] = {
          稀有度: ['妙想', '珍奇', '传世', '异闻'].indexOf(r.稀有度) >= 0 ? r.稀有度 : '珍奇',
          分类: String(r.分类 || '工坊奇物').trim(),
          描述: String(r.描述 || '').trim(),
          效果: String(r.效果 || '').trim(),
          flat: (r.三维 && typeof r.三维 === 'object') ? { 未来: Number(r.三维.未来) || 0, 过往: Number(r.三维.过往) || 0, 现实: Number(r.三维.现实) || 0 } : undefined,
          basePct: (r.底盘比例 && typeof r.底盘比例 === 'object') ? { 未来: (Number(r.底盘比例.未来) || 0) / 100, 过往: (Number(r.底盘比例.过往) || 0) / 100, 现实: (Number(r.底盘比例.现实) || 0) / 100 } : undefined,
          deq: Number(r.去量化) || 0,
          year: (r.年份 != null && String(r.年份).trim() !== '' && Number(r.年份) !== 0) ? Number(r.年份) : undefined,
          yearVal: Number(r.对撞值) || 0,
          场效: String(r.场效 || '').trim(),
          触发特质: String(r.触发特质 || '').trim(),
          烙印: String(r.烙印 || '').trim(),
        };
      });
    }
    if (raw && typeof raw === 'object' && Array.isArray(raw.chars)) {
      raw.chars.forEach((ch) => {
        if (!ch || ch.启用 === false) return;
        const nm = String(ch.name || '').trim();
        const tr = Array.isArray(ch.特质) ? ch.特质.map((x) => String(x || '').trim()).filter(Boolean) : [];
        if (nm && tr.length) CUSTOM_OPERATOR_TRAITS[nm] = tr;
      });
    }

    const src = (raw && typeof raw === 'object' && Array.isArray(raw.chars)) ? raw : null;
    let added = 0, replaced = 0;
    const stats = { chars: 0, story: 0, added: 0, replaced: 0, art: 0, cg: 0, official: 0, relics: Object.keys(CUSTOM_RELIC_DB).length };
    if (src) {`,
  '⑤ 创意工坊还原并合入自定义奇物与自定义干员特质'
);

repOnce(
  `    const hasVar = !!(raw && typeof raw === 'object' && Array.isArray(raw.chars));`,
  `    const hasVar = !!(raw && typeof raw === 'object' && (Array.isArray(raw.chars) || Array.isArray(raw.relics)));`,
  '⑤c mergeCustomPoolsFromVars 识别 relics'
);

// 5. CORE_VARS、LEGACY_DROP、_resetRunScopedDraft、_persistNodeSlice 同步新隐藏字段（$池构成 加入 LEGACY_DROP 自动清洗老 v0.4 存档）
repOnce(
  `    '局内干员库', '局内剧情日志', '节点界面', '_节点界面', '$开局基线', '$开局修正'];`,
  `    '局内干员库', '局内剧情日志', '节点界面', '_节点界面', '$开局基线', '$开局修正', '$池构成'];`,
  '⑥0 LEGACY_DROP 自动清理旧版 $池构成'
);

repOnce(
  `    $切片: { $active: false, $status: 'out_of_game', $nodeData: null, $当前时间点: 1094, $当前敌方: '', $软硬: '硬', $原定角色: '', $收服基线: [], $额外收服完成: false, $变奏用尽: false, $锁定: false, $待定: false, $终局分支: '', $隐藏关: '' },`,
  `    $切片: { $active: false, $status: 'out_of_game', $nodeData: null, $当前时间点: 1094, $当前敌方: '', $软硬: '硬', $原定角色: '', $收服基线: [], $额外收服完成: false, $变奏用尽: false, $锁定: false, $待定: false, $终局分支: '', $隐藏关: '', $上一节点年份: 0, $交锋轴: '', $强袭: false, $破防档: 0, $拨动成功: false, $待发战报: false, $已领奇物: false, $本场密文: [], $生效场效: [], $候选奇物: [] },
    $密文板: { 持有: [], 离场计数: 0 },`,
  '⑥a CORE_VARS 扩充'
);

repOnce(
  `      d['$切片'] = { $active: false, $status: 'out_of_game', $nodeData: null, $当前时间点: 1094, $当前敌方: '', $软硬: '硬', $原定角色: '', $收服基线: [], $额外收服完成: false, $变奏用尽: false, $锁定: false, $待定: false, $终局分支: '', $隐藏关: '' };`,
  `      d['$切片'] = { $active: false, $status: 'out_of_game', $nodeData: null, $当前时间点: 1094, $当前敌方: '', $软硬: '硬', $原定角色: '', $收服基线: [], $额外收服完成: false, $变奏用尽: false, $锁定: false, $待定: false, $终局分支: '', $隐藏关: '', $上一节点年份: 0, $交锋轴: '', $强袭: false, $破防档: 0, $拨动成功: false, $待发战报: false, $已领奇物: false, $本场密文: [], $生效场效: [], $候选奇物: [] };
      d['$密文板'] = { 持有: [], 离场计数: 0 };`,
  '⑥b _resetRunScopedDraft 扩充'
);

repOnce(
  `          S.$隐藏关 = '';   // 隐藏关标记是"本节点"的：离开即失效（随机已在进节点时用过一次）`,
  `          S.$隐藏关 = '';   // 隐藏关标记是"本节点"的：离开即失效（随机已在进节点时用过一次）
          S.$交锋轴 = '';
          S.$强袭 = false;
          S.$破防档 = 0;
          S.$拨动成功 = false;
          S.$待发战报 = false;
          S.$已领奇物 = false;
          S.$本场密文 = [];
          S.$生效场效 = [];
          S.$候选奇物 = [];`,
  '⑥c _persistNodeSlice 离开节点复位'
);

// 6. makeEmptyOperator 携带默认 协战/特质/烙印
repOnce(
  `      已晋升: false,
      // 【图鉴前瞻】背景图变体键留位（'$' 前缀 → AI 不可见）。本版只留位不分配，见 图鉴与CG_前瞻.yaml。
      $cg: '',`,
  `      已晋升: false,
      协战: false,
      特质: [],
      烙印: '',
      // 【图鉴前瞻】背景图变体键留位（'$' 前缀 → AI 不可见）。本版只留位不分配，见 图鉴与CG_前瞻.yaml。
      $cg: '',`,
  '⑦ makeEmptyOperator 新字段默认兜底'
);

// 6d. Engine._sendAsUser 在 createChatMessages 后同步防丢 $切片（根治首战新楼层尚未继承 $切片 导致的浮窗敌方档案缺失与 EJS 漏读）
repOnce(
  `      // 触发回复前持久化（战斗/按钮行动都会先落盘）
      Router._persistGameState(win);
      // 乐观回显：让这条"进节点/战报 user 消息"立即出现在聊天气泡，不用等 createChatMessages 或 AI 回复。
      // 显示文本剥离 eventp/隐藏标签；若剥空则给 ◇ 占位。
      try {
        const show = Router._stripEventp(Router._stripHiddenTags(combined));
        Router.appendChat('user', _userName || '你', (show && show.trim()) ? show.trim() : '◇', null);
        try { Router.renderLastUserBubble(show); } catch (e3) {}
      } catch (e) {}
      try {
        if (win.createChatMessages) {
          await win.createChatMessages([{ role: 'user', name: getUserName(), message: combined }]);
        } else if (win.triggerSlash) {
          await win.triggerSlash(\`/send \${combined}\`).catch(() => {});
        }`,
  `      // 触发回复前持久化（战斗/按钮行动都会先落盘）
      Router._persistGameState(win);
      // 保留一份发送前的 $切片 快照：createChatMessages 会追加新楼层，若新楼层 stat_data 尚未继承 $切片，立刻补回
      let _sliceSnapBeforeSend = null;
      try {
        const _slNow = (readVars(win) || {})['$切片'];
        if (_slNow && typeof _slNow === 'object' && _slNow.$active) {
          _sliceSnapBeforeSend = JSON.parse(JSON.stringify(_slNow));
        }
      } catch (e) {}
      // 乐观回显：让这条"进节点/战报 user 消息"立即出现在聊天气泡，不用等 createChatMessages 或 AI 回复。
      // 显示文本剥离 eventp/隐藏标签；若剥空则给 ◇ 占位。
      try {
        const show = Router._stripEventp(Router._stripHiddenTags(combined));
        Router.appendChat('user', _userName || '你', (show && show.trim()) ? show.trim() : '◇', null);
        try { Router.renderLastUserBubble(show); } catch (e3) {}
      } catch (e) {}
      try {
        if (win.createChatMessages) {
          await win.createChatMessages([{ role: 'user', name: getUserName(), message: combined }]);
        } else if (win.triggerSlash) {
          await win.triggerSlash(\`/send \${combined}\`).catch(() => {});
        }
        // 同步防丢：$切片 若在新建 user 楼层上丢失（常见于开局首战），立刻写回最新消息供 EJS 与浮窗读取
        if (_sliceSnapBeforeSend && win.updateVariablesWith) {
          try {
            const _after = (readVars(win) || {})['$切片'];
            if (!_after || !_after.$active || (_sliceSnapBeforeSend.$nodeData && !_after.$nodeData)) {
              writeVars(win, (d) => { d['$切片'] = _sliceSnapBeforeSend; });
            }
          } catch (e) {}
        }`,
  '⑥d Engine._sendAsUser $切片 跨楼层防丢同步'
);

// 7. 文件尾注入 UI & Router 扩展并立即安装
const tailIdx = src.lastIndexOf('\n});');
if (tailIdx < 0) throw new Error('找不到末尾 });');
src = src.slice(0, tailIdx)
  + '\n\n' + uiCode + '\n  installV04Enhancements();\n  console.info("[集成战略] v0.4 实验突破版机制与战术检视层已挂载");'
  + src.slice(tailIdx);
console.log('✓ ⑧ 注入 UI 浮窗与 Router v0.4 增强层');

fs.writeFileSync(OUT, src, 'utf8');
console.log(`\n构建成功：${OUT} (${fs.statSync(OUT).size} 字节)`);
