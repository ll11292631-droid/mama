// 全链路自动化验证套件：引擎算值/奇物联动/反膨胀 + 脚本安全 + 世界书审计 + PNG 双块 CRC 往返 + 原版无污染校验
//   node src/jczl_v04/_verify_v04_all.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const DIR = path.join('src', 'jczl_v04');
const ST_WB_V04 = 'D:\\SillyT\\SillyTavern\\data\\default-user\\worlds\\妓程战略v0.4_实验版.json';
const ST_WB_V03 = 'D:\\SillyT\\SillyTavern\\data\\default-user\\worlds\\妓程战略v0.3.json';
const ST_CARD_V04 = 'D:\\SillyT\\SillyTavern\\data\\default-user\\characters\\集批的非线性存在v0.4_实验版.png';
const ST_CARD_V03 = 'D:\\SillyT\\SillyTavern\\data\\default-user\\characters\\集批的非线性存在.png';

const passed = [];
const ok = (name) => { passed.push(name); console.log('  ✓ ' + name); };

console.log('=== [1/5] v0.4 核心算值、三档破防、特质与反差奇物引擎测试 ===');
{
  const coreSrc = fs.readFileSync(path.join(DIR, '_v04_core_data.js'), 'utf8');
  const ctx = {
    Math, Number, String, Array, Object, Set, Map, JSON, Date, console, isFinite,
    COMBAT_NODE_TYPES: ['作战', '紧急作战', '险路恶敌'],
    FULL_LAYERS: [1, 2, 3, 4, 5],
    SHORT_LAYERS: [1, 3, 5],
    HIDDEN_LAYER: 6,
    State: { nodeType: '作战', currentLayer: 2 },
    cleanName: (s) => String(s || '').replace(/\d{4}$/, '').trim(),
    hasNamed: (bag, kw) => {
      if (!bag || typeof bag !== 'object' || !kw) return false;
      return Object.keys(bag).some((k) => String(k || '').includes(kw));
    },
    YOUTH_WEAKNESS_EXEMPT: new Set(['凯尔希', '令', '水月']),
    eraRanges: (nm) => {
      const m = {
        '洁尔佩塔': [[1333, 1333]],
        '丰川祥子': [[1099, 1099]],
        '铃兰': [[1097, 1108]],
        '水月': [[1097, 1108], [1296, 2325]],
        '凯尔希': [[-10000, -5700], [15, 16], [896, 898], [1031, 1090], [1091, 1108]],
      };
      return m[nm] || [[1094, 1108]];
    },
    diffCtx: (lv) => ({
      lv,
      decay: [0.85, 0.82, 0.80, 0.78, 0.75, 0.72, 0.70][lv] || 0.80,
      promoteCost: lv >= 3 ? 4 : 3,
      layerPowPenalty: lv >= 4 ? 1 : 0,
      needAxes: lv >= 5 ? 2 : 1,
      knownReverse: false,
      enemyQuantDelta: 0,
      enemyPollDelta: 0,
    }),
  };
  vm.createContext(ctx);
  vm.runInContext(
    coreSrc + '\nthis.__API__ = { OPERATOR_TRAITS, RELIC_DB, CIPHER_DB, MEDAL_DB, CP_PAIRS, CUSTOM_RELIC_DB, CUSTOM_OPERATOR_TRAITS, V04_OPERATOR_AXES_OVERRIDE, V04_OFFICIAL_FALLBACK_SET, normalizeSquadName, getOperatorTraits, hasTrait, getEnemyIntelLevel, maxAssistSlots, maxCipherSlots, getActiveAssists, resolveTimeShift, eraRiskLabel, findActiveCpPairs, computeV04PoolAndBattle, rollRelicOffers, buildTacticalProposals, buildReadableBattleReport };',
    ctx
  );
  const api = ctx.__API__;

  assert.equal(Object.keys(api.RELIC_DB).length, 34, '内置奇物库应为 34 件');
  assert.equal(Object.keys(api.CIPHER_DB).length, 12, '一次性密文板库应为 12 块');
  assert.equal(Object.keys(api.MEDAL_DB).length, 12, '跨局蚀刻章库应为 12 枚');
  assert.equal(api.CP_PAIRS.length, 12, '轻量 CP 侧写表应为 12 组');
  // 校验内置池全员 100% 覆盖干员特质且每人 ≥ 3 个标签
  const baseSrcForPool = fs.readFileSync(path.join(DIR, '_index_v03_base.js'), 'utf8');
  const ignoreNames = new Set(['打开集成战略', '关闭集成战略', '内部爱', '灭世圣女-救世魔王']);
  const poolNames = [...new Set([...baseSrcForPool.matchAll(/name:\s*'([^']+)'/g)].map((m) => m[1]))].filter((x) => x && x.length <= 12 && !ignoreNames.has(x));
  const missingTraits = poolNames.filter((n) => !api.OPERATOR_TRAITS[n] || api.OPERATOR_TRAITS[n].length < 3);
  assert.equal(missingTraits.length, 0, '以下干员缺少或不足 3 个特质标签：' + missingTraits.join('、'));
  ok(`核心内容库加载完成：奇物 ${Object.keys(api.RELIC_DB).length} 件 / 密文板 ${Object.keys(api.CIPHER_DB).length} 块 / 蚀刻章 ${Object.keys(api.MEDAL_DB).length} 枚 / CP 侧写 ${api.CP_PAIRS.length} 组 / 干员特质全覆盖 ${poolNames.length}/${poolNames.length}`);

  // 1a. 收窄后的「长尾」（25 位皮质/鳞质/实心尾，含厄尔苏拉，剔除毛尾/羽尾/无尾血魔）+ 密文·闭环人体工学 + 新破防倍率(-25%/-50%)
  const longTailOps = Object.keys(api.OPERATOR_TRAITS).filter((n) => api.hasTrait(n, null, '长尾'));
  assert.equal(longTailOps.length, 25, '长尾特质应精准收窄为 25 位实心/皮质/鳞质尾干员，实得 ' + longTailOps.length);
  assert.equal(api.hasTrait('陈', null, '长尾'), true, '陈应具长尾特质');
  assert.equal(api.hasTrait('厄尔苏拉', null, '长尾'), true, '厄尔苏拉应具长尾特质');
  assert.equal(api.hasTrait('妮芙', null, '长尾'), true, '妮芙(笞心魔)应具长尾特质');
  assert.equal(api.hasTrait('铃兰', null, '长尾'), false, '铃兰(毛尾狐)不应标长尾');
  assert.equal(api.hasTrait('华法琳', null, '长尾'), false, '华法琳(血魔无尾)不应标长尾');

  // 1a0. 全 123 干员三轴重校平衡与 12 位无图角色官方全身图占位校验
  const axKeys = Object.keys(api.V04_OPERATOR_AXES_OVERRIDE);
  assert.equal(axKeys.length, poolNames.length, '三轴重校表应覆盖全部 ' + poolNames.length + ' 位内置池干员');
  const avgF = axKeys.reduce((s, n) => s + api.V04_OPERATOR_AXES_OVERRIDE[n][0], 0) / axKeys.length;
  const avgP = axKeys.reduce((s, n) => s + api.V04_OPERATOR_AXES_OVERRIDE[n][1], 0) / axKeys.length;
  const avgR = axKeys.reduce((s, n) => s + api.V04_OPERATOR_AXES_OVERRIDE[n][2], 0) / axKeys.length;
  assert.ok(avgF >= 48 && avgF <= 60 && avgP >= 48 && avgP <= 60 && avgR >= 48 && avgR <= 60,
    `全池三轴均值应均衡落在 [48,60]，实得 未=${avgF.toFixed(1)} 过=${avgP.toFixed(1)} 现=${avgR.toFixed(1)}`);
  assert.equal(api.V04_OFFICIAL_FALLBACK_SET.size, 12, '无图角色官方全身图占位集合应为 12 位');
  // 校验五大分队名归一化（后勤/指挥/集群/矛头/我已启动分队，并兼容旧名）
  assert.equal(api.normalizeSquadName('物尽其用'), '后勤分队');
  assert.equal(api.normalizeSquadName('心胜于物'), '指挥分队');
  assert.equal(api.normalizeSquadName('众念相谐'), '集群分队');
  assert.equal(api.normalizeSquadName('向死而生'), '矛头分队');
  assert.equal(api.normalizeSquadName('刹那铭刻'), '我已启动分队');
  assert.equal(api.normalizeSquadName('突击战术分队'), '我已启动分队');
  assert.equal(api.normalizeSquadName('我已启动分队'), '我已启动分队');

  // 1a0b. 渐进图鉴盲选（0=全盲 / 1=侵蚀弱点 / 2=活化直通全显，不依赖是否先解锁侵蚀）
  ctx.dexRead = () => ({
    '陈': { 立绘: { '0a': true } },
    '塔露拉': { 立绘: { '0b': true } },
    '阿米娅': { 立绘: { '0c': true } }, // 初始干员直接活化，未解锁 b 也必须直通 2 级
  });
  ctx.specFind = () => null;
  assert.equal(api.getEnemyIntelLevel({}, {}, '陈'), 0, '仅解锁正常立绘应为 0 级全盲');
  assert.equal(api.getEnemyIntelLevel({}, {}, '塔露拉'), 1, '解锁侵蚀立绘应为 1 级弱点提示');
  assert.equal(api.getEnemyIntelLevel({}, {}, '阿米娅'), 2, '仅解锁活化立绘也应直通 2 级完整三轴');

  const baseState = {
    干员编队: {
      '阿米娅': { 状态: '活化', 已晋升: true, 协战: false, 去量化: 6, 污染: { 未来: 70, 过往: 65, 现实: 70 } },
      '铃兰': { 状态: '活化', 已晋升: true, 协战: true, 去量化: 5, 污染: { 未来: 60, 过往: 55, 现实: 80 } },
    },
    敌方库: {
      '陈': { 状态: '正常', 量化: 8, 痴愚: 1, 污染: { 未来: 70, 过往: 70, 现实: 75 } },
    },
    收藏品: { '闭环人体工学指南': { 描述: 'x', 类型: '三维固定' } },
    玩家资源: { 核心生命: 8, 淫堕源石: 2, 精液: 25, 所知: 2 },
    _探索进程: { $当前层数: 2, $基底干员: '阿米娅' },
    $难度: { 档位: 1, 分队: '后勤分队' },
    $衰减档: 0.82,
    $切片: { $active: true, $nodeData: { type: '作战' }, $当前时间点: 1098, $当前敌方: '陈', $上一节点年份: 1102, $本场密文: ['密文·闭环人体工学'] },
  };
  const rTail = api.computeV04PoolAndBattle(baseState, { chosenAxis: '现实', overdrive: false });
  assert.equal(rTail.enemy.effPoll.现实, 25, '长尾养护册(-25) + 密文闭环(-25) 应削现实抗性至 25');
  assert.ok(rTail.scenes.some((s) => s.includes('尾羽闭环规程')), '应激活一次性密文·尾羽闭环规程');
  assert.ok(rTail.battle.breakTier === 2, '现实大幅压制应触发超额崩坏(tier=2)');
  assert.equal(rTail.battle.eq, 4, '超额崩坏敌方有效量化应 ×0.50 (8->4)');
  assert.equal(rTail.battle.folly, 0, '超额崩坏敌方有效痴愚应 -1 (1->0)');
  ok(`长尾收窄(25人含厄尔苏拉) + 全池三轴重校(均值 ${avgF.toFixed(1)}/${avgP.toFixed(1)}/${avgR.toFixed(1)}) + 渐进盲选 + 超额崩坏 ×0.50 验证通过`);

  // 1a2. 盲押 3 年时序拨动判定：单点必炸 / 押早电击回滚 / 押晚溢出回滚 / 多段无损跨段
  const rEarlyLoli = api.resolveTimeShift('铃兰', 1098, -2); // 1098 - 6 = 1092 < 1097
  assert.equal(rEarlyLoli.status, 'overflow_early');
  assert.equal(rEarlyLoli.finalYear, 1098, '押早越界必须拒绝修改并回退至原定年份 1098');
  assert.equal(rEarlyLoli.penalty.hpLoss, 1);
  assert.ok(rEarlyLoli.penalty.msg.includes('我电死你个萝莉控'));

  const rLate = api.resolveTimeShift('铃兰', 1107, 1); // 1107 + 3 = 1110 > 1108
  assert.equal(rLate.status, 'overflow_late');
  assert.equal(rLate.finalYear, 1107, '押晚越界必须拒绝修改并回退至原定年份 1107');
  assert.equal(rLate.penalty.moneyLoss, 8);

  const rSingle1 = api.resolveTimeShift('洁尔佩塔', 1333, -1);
  const rSingle2 = api.resolveTimeShift('丰川祥子', 1099, 1);
  assert.equal(rSingle1.status, 'overflow_early', '洁尔佩塔单点敢拨早必炸');
  assert.equal(rSingle2.status, 'overflow_late', '丰川祥子单点敢拨晚必炸');

  const rSegJump = api.resolveTimeShift('水月', 1107, 1); // 1107+3=1110 落在 [1097,1108] 与 [1296,2325] 空隙 -> 无损跳至 1296
  assert.equal(rSegJump.status, 'segment_jump', '多段角色水月跨段不得挨打，应触发无损跳变');
  assert.equal(rSegJump.finalYear, 1296);
  assert.equal(rSegJump.penalty, null);
  ok('盲押 3 年时序拨动：单点必炸 / 押早高压电击回滚 / 押晚数据溢出回滚 / 多段跨段无损跳变全部通过');

  // 1a3. 行政规训 2 件套扩充密文槽至 3 + 密文·被划掉的资深标签 + 轻量 CP 侧写
  const cpState = JSON.parse(JSON.stringify(baseState));
  cpState.干员编队['星熊'] = { 状态: '活化', 已晋升: true, 协战: true, 去量化: 7, 污染: { 未来: 60, 过往: 60, 现实: 60 } };
  cpState.收藏品 = {
    '移动城市违停罚单': { 描述: 'x', 类型: '三维固定' },
    '人事部保密协议复印件': { 描述: 'x', 类型: '三维固定' },
  };
  cpState.$切片.$本场密文 = ['密文·被划掉的资深标签'];
  assert.equal(api.maxCipherSlots(cpState), 3, '行政规训 2 件套应把单场密文槽扩至 3');
  const rCp = api.computeV04PoolAndBattle(cpState, {});
  assert.equal(rCp.enemy.rawQuant, 7, '密文·被划掉的资深标签应使敌方量化 -1 (8->7)');
  assert.ok(rCp.scenes.some((s) => s.includes('可选侧写·切忌硬凑') && s.includes('<陈>与<星熊>')), '陈×星熊同场应触发轻量可选 CP 侧写');
  ok('行政规训 2 件套(3密文槽) + 密文·被划掉的资深标签 + 陈×星熊轻量可选 CP 侧写验证通过');

  // 1b. 家电联姻单件 & 两件套（提丰 × 莱伊）
  const washerOnly = JSON.parse(JSON.stringify(baseState));
  washerOnly.收藏品 = { '滚筒洗衣机': { 描述: 'x', 类型: '三维固定', 三维: { 未来: 0, 过往: 0, 现实: 14 } } };
  const rW1 = api.computeV04PoolAndBattle(washerOnly, {});
  assert.ok(rW1.scenes.some((s) => s.includes('滚筒护衣规程')), '单件滚筒洗衣机应触发轻反差场效');

  const marryState = JSON.parse(JSON.stringify(baseState));
  marryState.干员编队['提丰'] = { 状态: '活化', 已晋升: true, 协战: true, 去量化: 7, 污染: { 未来: 75, 过往: 65, 现实: 80 } };
  marryState.收藏品 = {
    '滚筒洗衣机': { 描述: 'x', 类型: '三维固定' },
    '大功率吹风机': { 描述: 'x', 类型: '三维固定' },
  };
  const rMarry = api.computeV04PoolAndBattle(marryState, {});
  assert.ok(rMarry.scenes.some((s) => s.includes('排期联姻')), '两件套应触发提丰×莱伊排期联姻场效');
  assert.ok(rMarry.breakdown.finalMul >= 1.22, '家电联姻两件套终乘倍率应生效');
  ok('家电联姻：单件轻反差与 2 件套（提丰×莱伊）终乘/场效验证通过');

  // 1c. 防膨胀终乘上限验证（叠加全部终乘奇物也不超过 1.65）
  const maxStack = JSON.parse(JSON.stringify(marryState));
  maxStack.玩家资源.核心生命 = 2;
  maxStack.收藏品['诸王的冠冕'] = { 描述: 'x', 类型: '三维固定' };
  maxStack.收藏品['逆时序车票'] = { 描述: 'x', 类型: '三维固定' };
  const rCap = api.computeV04PoolAndBattle(maxStack, {});
  assert.ok(rCap.breakdown.finalMul <= 1.65, '终乘区必须严格封顶 ≤ 1.65，实得 ' + rCap.breakdown.finalMul);
  ok(`四区防膨胀终乘上限封顶验证通过 (finalMul=${rCap.breakdown.finalMul} ≤ 1.65)`);

  // 1d. 强袭注入逆转未破防轴 + 难度 5 (needAxes=2) 强袭与常规破防联动
  const odTest = JSON.parse(JSON.stringify(baseState));
  odTest.收藏品 = {};
  odTest.$切片.$本场密文 = [];
  odTest.敌方库['陈'].污染 = { 未来: 85, 过往: 85, 现实: 85 };
  const rNoOd = api.computeV04PoolAndBattle(odTest, { chosenAxis: '现实', overdrive: false });
  const rWithOd = api.computeV04PoolAndBattle(odTest, { chosenAxis: '现实', overdrive: true });
  assert.equal(rNoOd.battle.breakTier, 0, '无强袭时现实轴应未破防');
  assert.equal(rWithOd.battle.breakTier, 2, '常规难度下开启强袭(+20)破防后应直升超额崩坏');
  assert.equal(rWithOd.battle.eq, 4, '超额崩坏敌量化应减半 (8->4)');

  const d5Test = JSON.parse(JSON.stringify(odTest));
  d5Test.$难度 = { 档位: 5, 分队: '后勤分队' };
  const rD5Od = api.computeV04PoolAndBattle(d5Test, { chosenAxis: '现实', overdrive: true });
  assert.equal(rD5Od.battle.breakTier, 1, '难度 5 下仅靠强袭单轴突破时应只触发常规破防(tier=1, -25%)而非直接超额');
  assert.equal(rD5Od.battle.eq, 6, '常规破防敌量化应 ×0.75 (8->6)');
  ok('强袭注入逆转未破防轴 + 难度 5 (needAxes=2) 强袭降档联动验证通过');

  // 1e. 创意工坊自定义奇物与特质接入
  api.CUSTOM_OPERATOR_TRAITS['测试干员OC'] = ['测试特质'];
  api.CUSTOM_RELIC_DB['工坊奇物A'] = { 稀有度: '传世', 描述: '测', 效果: '测', 触发特质: '测试特质', 烙印: '工坊印记', 场效: '测试场效正文', flat: { 未来: 10, 过往: 10, 现实: 10 } };
  const ocState = JSON.parse(JSON.stringify(baseState));
  ocState.干员编队['测试干员OC'] = { 状态: '活化', 已晋升: true, 协战: true, 去量化: 6, 污染: { 未来: 60, 过往: 60, 现实: 60 } };
  ocState.收藏品 = { '工坊奇物A': { 描述: '测', 类型: '三维固定' } };
  const rOc = api.computeV04PoolAndBattle(ocState, {});
  assert.ok(rOc.scenes.some((s) => s.includes('测试场效正文')), '自定义奇物应命中自定义特质并激活场效');
  ok('创意工坊自定义奇物 + 自定义特质联动验证通过');

  // 1f. 发牌器排除 hiddenOnly & 通顺中文战报生成
  for (let i = 0; i < 20; i++) {
    const offers = api.rollRelicOffers(baseState, 3, 'elite');
    assert.ok(offers.every((o) => !o.def.hiddenOnly), '常规发牌器绝不发 hiddenOnly 信物');
  }
  const readable = api.buildReadableBattleReport('陈', rTail, '作战', 2);
  assert.ok(readable.includes('【本场战报】') && readable.includes('我方当前面板') && readable.includes('综合判定'), '应生成语句通顺的完整中文战报');
  ok('智能奇物发牌器排除 hiddenOnly 与通顺中文战报生成验证通过');
}

console.log('\n=== [2/5] 三套 JS 脚本安全校验（无裸 </script>） ===');
for (const f of ['index_new.js', 'jczl_workshop.js', 'tutorial_v2.js']) {
  const code = fs.readFileSync(path.join(DIR, f), 'utf8');
  assert.ok(code.length > 50000, `${f} 内容过短`);
  assert.ok(!/<\/script>/i.test(code), `${f} 含有裸 </script>`);
  if (f === 'index_new.js') {
    assert.ok(!code.includes('异象·海嗣灭世'), '不应渲染隐藏世界线提醒徽标');
    assert.ok(!code.includes('◈ 锚定：海嗣灭世'), '收藏品卡片不应剧透隐藏世界线锚定标签');
    assert.ok(!code.includes('$池构成: z.any()'), '不应再将 $池构成 注册为 z.any() 导致 MVU expected object schema 报错');
    assert.ok(!/\$本场密文:\s*z\.any\(/.test(code) && !/\$生效场效:\s*z\.any\(/.test(code) && !/\$候选奇物:\s*z\.any\(/.test(code), '新增字符串数组字段不得使用 z.any()');
    assert.ok(!/特质:\s*z\.any\(/.test(code) && !/持有:\s*z\.any\(/.test(code), '特质与密文持有字段不得使用 z.any()');
    assert.ok(code.includes('Avg_avg_npc_1800_1-1%241.png'), '安多恩立绘应使用新 URL Avg_avg_npc_1800_1-1%241.png');
    assert.ok(code.includes('marker_outer'), '应包含 </game> 壳外选项补捞容错通道');
    assert.ok(!code.includes('不要再把选项包进尖括号标签'), '不应在战报里残留易误导模型把选项写到 </game> 外的尖括号提示');
  }
  ok(`${f} (${code.length} 字节) 安全校验通过`);
}

console.log('\n=== [3/5] 实验版世界书结构与提示词审计 ===');
{
  const wbLocal = JSON.parse(fs.readFileSync(path.join(DIR, '妓程战略v0.4_实验版.json'), 'utf8'));
  const wbSt = JSON.parse(fs.readFileSync(ST_WB_V04, 'utf8'));
  assert.equal(Object.keys(wbLocal.entries).length, 179);
  assert.equal(Object.keys(wbSt.entries).length, 179);
  const list = Object.values(wbSt.entries);
  assert.equal(list.filter((e) => !e.excludeRecursion || !e.preventRecursion).length, 0, '双防递归应 100% 覆盖');
  assert.equal(list.filter((e) => !e.disable && Number(e.position) === 4 && Number(e.depth) >= 1).length, 0, 'D1+ 禁区应为 0');
  assert.equal(wbSt.entries['74'].position, 1, '世界线ejs 应在 pos=1');
  assert.equal(wbSt.entries['90'].disable, true, '节点释义_作战 应由 EJS 动态调用');
  assert.equal(wbSt.entries['178'].comment, '奇物场效ejs', '应含新增 奇物场效ejs');
  ok('实验版世界书 179 条目结构、双防递归、D1 零违规与 EJS 位置全检通过');
}

console.log('\n=== [4/5] 实验版 V3 PNG 角色卡 CRC32 与双块往返解码校验 ===');
{
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  const crc32 = (b) => {
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const buf = fs.readFileSync(ST_CARD_V04);
  assert.deepEqual(buf.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), 'PNG 文件头非法');
  let pos = 8;
  const decoded = {};
  let chunkCount = 0;
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString('ascii');
    const data = buf.subarray(pos + 8, pos + 8 + len);
    const storedCrc = buf.readUInt32BE(pos + 8 + len);
    const calcCrc = crc32(buf.subarray(pos + 4, pos + 8 + len));
    assert.equal(storedCrc, calcCrc, `PNG chunk ${type} CRC32 校验失败`);
    if (type === 'tEXt') {
      const z = data.indexOf(0);
      const k = data.subarray(0, z).toString('latin1');
      decoded[k] = JSON.parse(Buffer.from(data.subarray(z + 1).toString('ascii'), 'base64').toString('utf8'));
    }
    chunkCount++;
    pos += 12 + len;
  }
  assert.ok(decoded.chara && decoded.ccv3, '必须同时包含 chara 与 ccv3 块');
  assert.deepEqual(decoded.chara, decoded.ccv3, 'chara 与 ccv3 必须完全同步一致');
  assert.equal(decoded.ccv3.data.name, '集批的非线性存在v0.4_实验版');
  assert.equal(decoded.ccv3.data.extensions.world, '妓程战略v0.4_实验版');
  assert.equal(decoded.ccv3.data.character_book.entries.length, 179);
  assert.equal(decoded.ccv3.data.extensions.tavern_helper.scripts.length, 5);
  for (const sc of decoded.ccv3.data.extensions.tavern_helper.scripts) {
    assert.ok(!/<\/script>/i.test(String(sc.content || '')), `内嵌脚本 ${sc.name} 含裸 </script>`);
  }
  ok(`PNG 角色卡 (${chunkCount} 块 CRC32 全部通过，chara===ccv3，179 内嵌世界书条目，5 个脚本安全无误)`);
}

console.log('\n=== [5/5] 原版 v0.3 隔离与完好性确认 ===');
{
  const wb03 = JSON.parse(fs.readFileSync(ST_WB_V03, 'utf8'));
  assert.equal(Object.keys(wb03.entries).length, 178, '原版 v0.3 世界书条目数应保持 178 不变');
  const buf03 = fs.readFileSync(ST_CARD_V03);
  let pos = 8, c03 = null;
  while (pos < buf03.length) {
    const len = buf03.readUInt32BE(pos);
    const type = buf03.subarray(pos + 4, pos + 8).toString('ascii');
    if (type === 'tEXt') {
      const data = buf03.subarray(pos + 8, pos + 8 + len);
      const z = data.indexOf(0);
      if (data.subarray(0, z).toString('latin1') === 'ccv3') {
        c03 = JSON.parse(Buffer.from(data.subarray(z + 1).toString('ascii'), 'base64').toString('utf8'));
      }
    }
    pos += 12 + len;
  }
  assert.equal(c03.data.name, '集批的非线性存在');
  assert.equal(c03.data.extensions.world, '妓程战略v0.3');
  ok('原版 v0.3 世界书与原版角色卡 100% 未受影响');
}

console.log(`\n🎉 全链路自检 ${passed.length} 项全部通过！`);
