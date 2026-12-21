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
    diffCtx: (lv) => ({
      lv,
      decay: [0.85, 0.82, 0.80, 0.78, 0.75, 0.72, 0.70][lv] || 0.80,
      promoteCost: lv >= 3 ? 4 : 3,
      layerPowPenalty: lv >= 4 ? 1 : 0,
      knownReverse: false,
      enemyQuantDelta: 0,
      enemyPollDelta: 0,
    }),
  };
  vm.createContext(ctx);
  vm.runInContext(
    coreSrc + '\nthis.__API__ = { RELIC_DB, CUSTOM_RELIC_DB, CUSTOM_OPERATOR_TRAITS, getOperatorTraits, hasTrait, maxAssistSlots, getActiveAssists, computeV04PoolAndBattle, rollRelicOffers, buildTacticalProposals };',
    ctx
  );
  const api = ctx.__API__;

  assert.ok(Object.keys(api.RELIC_DB).length >= 26, '内置奇物库应 ≥ 26 件');
  ok(`内置奇物库加载完成 (${Object.keys(api.RELIC_DB).length} 件)`);

  // 1a. 闭环人体工学指南 + 长尾特质
  assert.equal(api.hasTrait('陈', null, '长尾'), true, '陈应具长尾特质');
  assert.equal(api.hasTrait('铃兰', null, '长尾'), true, '铃兰应具长尾特质');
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
    $切片: { $active: true, $nodeData: { type: '作战' }, $当前时间点: 1098, $当前敌方: '陈', $上一节点年份: 1102 },
  };
  const rTail = api.computeV04PoolAndBattle(baseState, { chosenAxis: '现实', overdrive: false });
  assert.equal(rTail.enemy.effPoll.现实, 50, '长尾敌方现实抗性应 -25 (75->50)');
  assert.ok(rTail.scenes.some((s) => s.includes('尾羽闭环规程')), '应激活尾羽闭环反差场效');
  assert.ok(rTail.battle.breakTier === 2, '现实大幅压制应触发超额崩坏(tier=2)');
  assert.equal(rTail.battle.eq, 2, '超额崩坏敌方有效量化应 ×0.25 (8->2)');
  assert.equal(rTail.battle.folly, 0, '超额崩坏敌方有效痴愚应 -1 (1->0)');
  ok('闭环人体工学指南：[长尾]抗性 -25、底盘加算、超额崩坏 ×0.25 & 痴愚 -1 验证通过');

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

  // 1d. 强袭注入逆转未破防轴
  const odTest = JSON.parse(JSON.stringify(baseState));
  odTest.收藏品 = {};
  odTest.敌方库['陈'].污染 = { 未来: 85, 过往: 85, 现实: 85 };
  const rNoOd = api.computeV04PoolAndBattle(odTest, { chosenAxis: '现实', overdrive: false });
  const rWithOd = api.computeV04PoolAndBattle(odTest, { chosenAxis: '现实', overdrive: true });
  assert.equal(rNoOd.battle.breakTier, 0, '无强袭时现实轴应未破防');
  assert.equal(rWithOd.battle.breakTier, 2, '开启强袭(+20)破防后应直升超额崩坏');
  ok('强袭注入逆转未破防轴并直升超额崩坏验证通过');

  // 1e. 创意工坊自定义奇物与特质接入
  api.CUSTOM_OPERATOR_TRAITS['测试干员OC'] = ['测试特质'];
  api.CUSTOM_RELIC_DB['工坊奇物A'] = { 稀有度: '传世', 描述: '测', 效果: '测', 触发特质: '测试特质', 烙印: '工坊印记', 场效: '测试场效正文', flat: { 未来: 10, 过往: 10, 现实: 10 } };
  const ocState = JSON.parse(JSON.stringify(baseState));
  ocState.干员编队['测试干员OC'] = { 状态: '活化', 已晋升: true, 协战: true, 去量化: 6, 污染: { 未来: 60, 过往: 60, 现实: 60 } };
  ocState.收藏品 = { '工坊奇物A': { 描述: '测', 类型: '三维固定' } };
  const rOc = api.computeV04PoolAndBattle(ocState, {});
  assert.ok(rOc.scenes.some((s) => s.includes('测试场效正文')), '自定义奇物应命中自定义特质并激活场效');
  ok('创意工坊自定义奇物 + 自定义特质联动验证通过');

  // 1f. 发牌器排除 hiddenOnly
  for (let i = 0; i < 20; i++) {
    const offers = api.rollRelicOffers(baseState, 3, 'elite');
    assert.ok(offers.every((o) => !o.def.hiddenOnly), '常规发牌器绝不发 hiddenOnly 信物');
  }
  ok('智能奇物发牌器排除 hiddenOnly 隐藏信物验证通过');
}

console.log('\n=== [2/5] 三套 JS 脚本安全校验（无裸 </script>） ===');
for (const f of ['index_new.js', 'jczl_workshop.js', 'tutorial_v2.js']) {
  const code = fs.readFileSync(path.join(DIR, f), 'utf8');
  assert.ok(code.length > 50000, `${f} 内容过短`);
  assert.ok(!/<\/script>/i.test(code), `${f} 含有裸 </script>`);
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
