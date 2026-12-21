// 构建器：从原版 集批的非线性存在.png（只读）打包全新实验版 V3 角色卡 集批的非线性存在v0.4_实验版.png
//   node src/jczl_v04/_build_v04_card.mjs
// 输出：
//   1) src/jczl_v04/集批的非线性存在v0.4_实验版.png
//   2) D:\SillyT\SillyTavern\data\default-user\characters\集批的非线性存在v0.4_实验版.png
// 严格不修改原版角色卡！
import fs from 'node:fs';
import path from 'node:path';

const SRC_PNG = 'D:\\SillyT\\SillyTavern\\data\\default-user\\characters\\集批的非线性存在.png';
const DIR = path.join('src', 'jczl_v04');
const WB_PATH = path.join(DIR, '妓程战略v0.4_实验版.json');
const GAME_JS = path.join(DIR, 'index_new.js');
const WS_JS = path.join(DIR, 'jczl_workshop.js');
const TUT_JS = path.join(DIR, 'tutorial_v2.js');

const OUT_LOCAL = path.join(DIR, '集批的非线性存在v0.4_实验版.png');
const OUT_ST = 'D:\\SillyT\\SillyTavern\\data\\default-user\\characters\\集批的非线性存在v0.4_实验版.png';

const CARD_NAME = '集批的非线性存在v0.4_实验版';
const WORLD_NAME = '妓程战略v0.4_实验版';

// ── PNG 块解析与 CRC32 ───────────────────────────────────────────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function makeTextChunk(keyword, text) {
  const kw = Buffer.from(keyword, 'latin1');
  const val = Buffer.from(text, 'latin1');
  const data = Buffer.concat([kw, Buffer.from([0]), val]);
  const type = Buffer.from('tEXt', 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([type, data])), 0);
  return Buffer.concat([len, type, data, crcBuf]);
}

function parsePngChunks(buf) {
  const sig = buf.subarray(0, 8);
  const chunks = [];
  let pos = 8;
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString('ascii');
    const data = buf.subarray(pos + 8, pos + 8 + len);
    const rawChunk = buf.subarray(pos, pos + 12 + len);
    chunks.push({ type, data, raw: rawChunk });
    pos += 12 + len;
  }
  return { sig, chunks };
}

/** 独立世界书条目（ST worlds/*.json）→ 角色卡内嵌 character_book.entries 格式转换 */
function convertWbToCharBook(wb) {
  const list = Object.values(wb.entries || {}).sort((a, b) => Number(a.uid) - Number(b.uid));
  return {
    name: WORLD_NAME,
    entries: list.map((e) => ({
      id: Number(e.uid),
      keys: Array.isArray(e.key) ? e.key : [],
      secondary_keys: Array.isArray(e.keysecondary) ? e.keysecondary : [],
      comment: String(e.comment || ''),
      content: String(e.content || ''),
      constant: !!e.constant,
      selective: e.selective !== false,
      insertion_order: Number(e.order != null ? e.order : 100),
      enabled: !e.disable,
      position: Number(e.position) === 0 ? 'before_char' : 'after_char',
      use_regex: true,
      extensions: {
        position: Number(e.position != null ? e.position : 0),
        exclude_recursion: e.excludeRecursion !== false,
        display_index: Number(e.displayIndex != null ? e.displayIndex : 0),
        probability: Number(e.probability != null ? e.probability : 100),
        useProbability: e.useProbability !== false,
        depth: Number(e.depth != null ? e.depth : 4),
        selectiveLogic: Number(e.selectiveLogic != null ? e.selectiveLogic : 0),
        outlet_name: String(e.outletName || ''),
        group: String(e.group || ''),
        group_override: !!e.groupOverride,
        group_weight: Number(e.groupWeight != null ? e.groupWeight : 100),
        prevent_recursion: e.preventRecursion !== false,
        delay_until_recursion: !!e.delayUntilRecursion,
        scan_depth: e.scanDepth != null ? e.scanDepth : null,
        match_whole_words: e.matchWholeWords != null ? e.matchWholeWords : null,
        use_group_scoring: !!e.useGroupScoring,
        case_sensitive: e.caseSensitive != null ? e.caseSensitive : null,
        automation_id: String(e.automationId || ''),
        role: Number(e.role != null ? e.role : 0),
        vectorized: !!e.vectorized,
        sticky: Number(e.sticky || 0),
        cooldown: Number(e.cooldown || 0),
        delay: Number(e.delay || 0),
        match_persona_description: !!e.matchPersonaDescription,
        match_character_description: !!e.matchCharacterDescription,
        match_character_personality: !!e.matchCharacterPersonality,
        match_character_depth_prompt: !!e.matchCharacterDepthPrompt,
        match_scenario: !!e.matchScenario,
        match_creator_notes: !!e.matchCreatorNotes,
        triggers: Array.isArray(e.triggers) ? e.triggers : [],
        ignore_budget: !!e.ignoreBudget,
      },
    })),
  };
}

// ── 读取源文件并校验脚本安全（严禁出现裸 </script>）─────────────────────────────────────────
const srcBuf = fs.readFileSync(SRC_PNG);
const { sig, chunks } = parsePngChunks(srcBuf);

let baseCard = null;
for (const c of chunks) {
  if (c.type === 'tEXt') {
    const z = c.data.indexOf(0);
    const k = c.data.subarray(0, z).toString('latin1');
    if (k === 'ccv3' || (!baseCard && k === 'chara')) {
      baseCard = JSON.parse(Buffer.from(c.data.subarray(z + 1).toString('ascii'), 'base64').toString('utf8'));
    }
  }
}
if (!baseCard) throw new Error('未能从原版 PNG 中解出角色卡 JSON');

const wb = JSON.parse(fs.readFileSync(WB_PATH, 'utf8'));
const gameCode = fs.readFileSync(GAME_JS, 'utf8');
const wsCode = fs.readFileSync(WS_JS, 'utf8');
const tutCode = fs.readFileSync(TUT_JS, 'utf8');

for (const [label, code] of [['index_new.js', gameCode], ['jczl_workshop.js', wsCode], ['tutorial_v2.js', tutCode]]) {
  if (/<\/script>/i.test(code)) {
    throw new Error(`安全校验失败：${label} 中存在裸 </script> 标签，请先转义再打包！`);
  }
}

// ── 组装 v0.4 实验版角色卡数据 ───────────────────────────────────────────────────────────
const card = JSON.parse(JSON.stringify(baseCard));
card.name = CARD_NAME;
card.data.name = CARD_NAME;
card.data.character_version = '0.4-exp';
card.data.extensions = card.data.extensions || {};
card.data.extensions.world = WORLD_NAME;
card.data.character_book = convertWbToCharBook(wb);

// 同步 alternate_greetings[0] 里的 <Initvar> 新增隐藏字段
if (Array.isArray(card.data.alternate_greetings) && card.data.alternate_greetings[0]) {
  card.data.alternate_greetings[0] = card.data.alternate_greetings[0].replace(
    /(\$终局分支:\s*''\r?\n\s*\$隐藏关:\s*'')/,
    `$1\n  $上一节点年份: 0\n  $交锋轴: ''\n  $强袭: false\n  $破防档: 0\n  $拨动成功: false\n  $待发战报: false\n  $已领奇物: false\n  $本场密文: []\n  $生效场效: []\n  $候选奇物: []\n$密文板:\n  持有: []\n  离场计数: 0`
  );
}

// 同步 tavern_helper.scripts（保留 MVU 状态栏脚本，替换并启用本地实验版 0.4 / 创意工坊 0.4 / 新手教程 0.4，并预置远端分支在线版 0.4）
const th = card.data.extensions.tavern_helper = card.data.extensions.tavern_helper || { scripts: [], variables: {} };
const origScripts = Array.isArray(th.scripts) ? th.scripts : [];
const mvuScript = origScripts.find((s) => /MVU/i.test(String(s.name || '')));
const onlineTpl = origScripts.find((s) => /在线/.test(String(s.name || ''))) || {};
const localTpl = origScripts.find((s) => /本地/.test(String(s.name || ''))) || {};
const wsTpl = origScripts.find((s) => /工坊/.test(String(s.name || ''))) || {};
const tutTpl = origScripts.find((s) => /教程/.test(String(s.name || ''))) || {};

const cloneScript = (tpl, patch) => Object.assign({
  type: 'script',
  enabled: true,
  name: '',
  id: '',
  content: '',
  info: '',
  button: { enabled: true, buttons: [] },
  data: {},
  export_with: true,
}, JSON.parse(JSON.stringify(tpl || {})), patch);

const nextScripts = [];
if (mvuScript) nextScripts.push(JSON.parse(JSON.stringify(mvuScript)));
nextScripts.push(cloneScript(localTpl, {
  name: '本地实验版0.4',
  id: 'v04-exp-local-game-0001',
  enabled: true,
  info: '妓程战略 v0.4 实验突破版（本地内嵌，即开即玩）',
  content: gameCode,
}));
nextScripts.push(cloneScript(onlineTpl, {
  name: '在线更新版本0.4（实验分支）',
  id: 'v04-exp-online-game-0002',
  enabled: false,
  info: '指向 GitHub mama@exp/rogue-0.4/Rogue_0.4/index_new.js，启用前请关闭本地实验版0.4',
  content: `import 'https://gcore.jsdelivr.net/gh/ll11292631-droid/mama@exp/rogue-0.4/Rogue_0.4/index_new.js';`,
}));
nextScripts.push(cloneScript(wsTpl, {
  name: '创意工坊0.4',
  id: 'v04-exp-workshop-0003',
  enabled: true,
  info: '自定义角色、特质标签与专属反差奇物工坊（v0.4）',
  content: wsCode,
}));
nextScripts.push(cloneScript(tutTpl, {
  name: '新手教程0.4',
  id: 'v04-exp-tutorial-0004',
  enabled: true,
  info: '独立沙盒战术导览（v0.4，不污染存档与聊天）',
  content: tutCode,
}));

th.scripts = nextScripts;

// ── 同步写入 chara 与 ccv3 双 tEXt 块，重建 PNG ───────────────────────────────────────────
const b64 = Buffer.from(JSON.stringify(card), 'utf8').toString('base64');
const charaChunk = makeTextChunk('chara', b64);
const ccv3Chunk = makeTextChunk('ccv3', b64);

const outParts = [sig];
for (const c of chunks) {
  if (c.type === 'tEXt') {
    const z = c.data.indexOf(0);
    const k = c.data.subarray(0, z).toString('latin1');
    if (k === 'chara' || k === 'ccv3') continue; // 用新版替换
  }
  if (c.type === 'IEND') {
    outParts.push(charaChunk, ccv3Chunk);
  }
  outParts.push(c.raw);
}

const outBuf = Buffer.concat(outParts);
fs.writeFileSync(OUT_LOCAL, outBuf);
fs.writeFileSync(OUT_ST, outBuf);

console.log('✅ 已打包实验版 V3 角色卡：');
console.log('   ·', OUT_LOCAL, outBuf.length, '字节');
console.log('   ·', OUT_ST, outBuf.length, '字节');
console.log('   · 绑定世界书:', WORLD_NAME, `(${card.data.character_book.entries.length} 条内嵌同步)`);
console.log('   · 内置脚本:', nextScripts.map((s) => `${s.name}[${s.enabled ? '开' : '关'}]`).join(' / '));
