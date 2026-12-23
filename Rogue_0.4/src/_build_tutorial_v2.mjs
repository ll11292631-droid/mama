// 构建器：从 v0.4a 游戏本体 index_new.js 生成完全隔离的独立新手教程脚本 tutorial_v2.js
//   node src/jczl_v04/_build_tutorial_v2.mjs
// 产物：src/jczl_v04/tutorial_v2.js
import fs from 'node:fs';
import path from 'node:path';

const DIR = '.';
const SRC = path.join(DIR, 'index_new.js');
const CONTENT = path.join('src', '_tutorial_v2_content.js');
const OUT = path.join(DIR, 'tutorial_v2.js');

let src = fs.readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n');
const log = [];
const say = (s) => log.push(s);

/** 整块替换（锚点必须恰好命中 1 次，使用函数替换防止 $' 等特殊序列展开） */
function rep(anchor, next, label) {
  const a = anchor.replace(/\r\n/g, '\n');
  const r = next.replace(/\r\n/g, '\n');
  const n = src.split(a).length - 1;
  if (n !== 1) throw new Error(`[${label}] 锚点命中 ${n} 次（应为 1）：${a.slice(0, 60)}`);
  src = src.replace(a, () => r);
  say(`✓ ${label}`);
}

/** 整段方法替换：从 "    name(" 起，到其后第一条 4 空格缩进的 "}," 止 */
function repMethod(sig, next, label) {
  const start = src.indexOf('\n    ' + sig);
  if (start < 0) throw new Error(`[${label}] 找不到方法签名 ${sig}`);
  const endRe = /\n {4}\},?\n/g;
  endRe.lastIndex = start + 1;
  const e = endRe.exec(src);
  if (!e) throw new Error(`[${label}] 找不到方法收尾 ${sig}`);
  src = src.slice(0, start) + '\n    ' + next.replace(/\r\n/g, '\n') + '\n' + src.slice(e.index + e[0].length);
  say(`✓ ${label}`);
}

// ① 文件头
rep(
`// =========================================================================================
// 集成战略 —— 酒馆助手脚本（宿主层 + 全屏画布 + 变量I/O + 状态机路由 + 开发者模式）`,
`// =========================================================================================
// 【战术导览 · 新手教程 v0.4a】集成战略 —— 酒馆助手独立脚本（内存沙盒隔离运行）
//
// 本文件由 src/jczl_v04/_build_tutorial_v2.mjs 从 v0.4a 游戏本体自动生成：
//   · TUTORIAL_MODE = true：所有变量读写绑定至内存沙盒 localStat，不注册 MVU Schema，不触碰真实存档；
//   · 不发送任何酒馆消息、不触发 AI 生成，演练日志仅存在于本地沙盒；
//   · 固定两层 6 节点教学航线与确定性教学对手，完整展示 v0.4a 五大分队、主战/协战、立绘检视卡、
//     四区雷达构成表、所知纪元观测与时序拨动、三档破防及底部战术干涉栏。
// =========================================================================================
// 集成战略 —— 酒馆助手脚本（宿主层 + 全屏画布 + 变量I/O + 状态机路由 + 开发者模式）`,
'① 文件头'
);

// ② 版本标记 + 教程全局变量声明
rep(
  `  console.info('[集成战略] galgame 翻页版 v14 已就绪（Shift+G 可查看窗口自检）');`,
  `  console.info('[战术导览] v0.4a 独立沙盒教程已加载');`,
  '② 版本标记 a'
);

rep(
  `  console.info('[集成战略] 窄屏改版 radar-html v16 已就绪（雷达=HTML 排版 · 输入竖条 · 时间线挑人）');`,
  `  console.info('[战术导览] radar-html v16 + v0.4a 战术检视层（沙盒模式）');

  const TUTORIAL_MODE = true;
  let localStat = null;
  let tutorialLog = [];
  let tutorialMsgSeq = 0;`,
  '② 版本标记 b + 教程变量'
);

// ③ 禁止构建/注册 MVU Schema
rep(
  `    if (typeof z !== 'undefined') {`,
  `    if (false) {   // [教程沙盒] 禁用 MVU Schema 注册，严防污染真实聊天`,
  '③ Schema 禁用'
);

// ④ 数据层重绑定（readVars / writeVars / ensureGameVars → localStat）
rep(
  `  const globalStyles = \``,
  `  if (TUTORIAL_MODE) {
    readVars = function (win, _type) {
      const out = JSON.parse(JSON.stringify(CORE_VARS));
      if (localStat && typeof localStat === 'object') {
        Object.keys(localStat).forEach((k) => { out[k] = JSON.parse(JSON.stringify(localStat[k])); });
      }
      return out;
    };
    writeVars = function (win, fn) {
      const draft = readVars(win);
      fn(draft);
      const next = {};
      Object.keys(draft).forEach((k) => {
        const v = (typeof draft[k] === 'undefined' || draft[k] === null) ? CORE_VARS[k] : draft[k];
        next[k] = (v === undefined || v === null) ? null : JSON.parse(JSON.stringify(v));
      });
      localStat = next;
    };
    ensureGameVars = function () {
      if (!localStat || typeof localStat !== 'object') localStat = JSON.parse(JSON.stringify(CORE_VARS));
      Object.keys(CORE_VARS).forEach((k) => { if (typeof localStat[k] === 'undefined') localStat[k] = JSON.parse(JSON.stringify(CORE_VARS[k])); });
      return localStat;
    };
  }

  const globalStyles = \``,
  '④ 数据层本地化'
);

// ⑤ 跳过全部酒馆事件监听
rep(
  `      // 监听 AI 新消息 → 重载历史 + 解析结构化选项
      setTimeout(() => {`,
  `      if (!TUTORIAL_MODE) setTimeout(() => {`,
  '⑤ 跳过酒馆事件'
);

// ⑤b 脚本按钮：单一「打开新手教程」
rep(
`  replaceScriptButtons([
    { name: '打开集成战略', visible: true },
    { name: '关闭集成战略', visible: false },
  ]);

  eventOn(getButtonEvent('打开集成战略'), openGame);
  eventOn(getButtonEvent('关闭集成战略'), closeGame);`,
`  replaceScriptButtons([
    { name: '打开新手教程', visible: true },
  ]);

  eventOn(getButtonEvent('打开新手教程'), openGame);`,
'⑤b 单一脚本按钮'
);

rep(
`  /** 切换脚本按钮为「打开」状态 */
  function syncOpenButton() {
    updateScriptButtonsWith((buttons) => {
      const b = buttons.filter((x) => x.name !== '关闭集成战略');
      if (!b.some((x) => x.name === '打开集成战略')) b.push({ name: '打开集成战略', visible: true });
      return b;
    });
  }

  /** 切换脚本按钮为「关闭」状态 */
  function syncCloseButton() {
    updateScriptButtonsWith((buttons) => {
      const b = buttons.filter((x) => x.name !== '打开集成战略');
      if (!b.some((x) => x.name === '关闭集成战略')) b.push({ name: '关闭集成战略', visible: true });
      return b;
    });
  }`,
`  function syncOpenButton() {
    updateScriptButtonsWith((buttons) => {
      const b = buttons.filter((x) => x.name !== '关闭集成战略' && x.name !== '打开集成战略');
      if (!b.some((x) => x.name === '打开新手教程')) b.push({ name: '打开新手教程', visible: true });
      return b;
    });
  }

  function syncCloseButton() { syncOpenButton(); }`,
'⑤c 按钮同步归一'
);

// ⑥ 聊天区数据源本地化
repMethod(
`loadHistoryChat() {`,
`loadHistoryChat() {
      const hist = this.win.document.getElementById('chat-history');
      if (!hist) return;
      hist.innerHTML = '';
      this._syncChatClean();
      State.chatVisible = Math.min(State.CHAT_PAGE, State.chatClean.length) || 0;
      this._renderChatWindow();
      try { this.loadChatTargets(); } catch (e) {}
    },`,
'⑥ loadHistoryChat 本地化'
);

// ⑦ 发送出口本地化
repMethod(
`async _sendAsUser(win, text, doTrigger = true) {`,
`async _sendAsUser(win, text, doTrigger = true) {
      let combined = text || '';
      let draft = '';
      try {
        const input = win.document && win.document.getElementById('chat-input');
        if (input) {
          draft = (input.value || '').trim();
          if (draft) combined = '(玩家输入: ' + draft + ')\\n' + combined;
          input.value = '';
        }
      } catch (e) {}
      let show = '';
      try { show = String(Router._stripEventp(Router._stripHiddenTags(combined)) || '').trim(); } catch (e) {}
      if (!show) return;
      try { Router._tutMsg('user', '<user>', show, false); } catch (e) {}
      try { Router.renderLastUserBubble(show); } catch (e) {}
    },`,
'⑦ _sendAsUser 本地化'
);

// ⑨ handleReroll 本地化
repMethod(
`handleReroll() {`,
`handleReroll() {
      this._uiAlert('当前处于离线教学沙盒，无在线生成记录可重掷。\\n正式对局中，该指令用于撤回上一条回复并重新生成。', '重掷说明').catch(() => {});
    },`,
'⑨ handleReroll 本地化'
);

// ⑩ 地图固定两层 6 节点
repMethod(
`_layerCols(layer) {`,
`_layerCols(layer) {
      if (TUTORIAL_MODE) return 3;
      const L = Number(layer) || 1;
      return L === 1 ? 4 : 5;
    },`,
'⑩a _layerCols 固定'
);

rep(
`    _genMap() {
      const layer = State.currentLayer;`,
`    _genMap() {
      if (TUTORIAL_MODE) {
        const L = Math.max(1, Number(State.currentLayer) || 1);
        const seq = (L === 1)
          ? ['作战', '不期而遇', '诡意行商']
          : ['闲暇娱乐', '安全屋', '险路恶敌'];
        return { 层数: L, 每列: seq.map((type, i) => [{ type, id: 'L' + L + 'C' + i + 'N0' }]), 解锁列数: 1, 当前列: 0 };
      }
      const layer = State.currentLayer;`,
'⑩b _genMap 固定'
);

// ⑪ 固定教学遭遇表（供 _ensureNodePreview 与 _enterNode 共用）
rep(
`    _enterNode(type, colIdx, nodeIdx) {
      if (State.busyPhase === 'generating') return;`,
`    _tutorialNodePreset(type, col, layer) {
      if (!TUTORIAL_MODE) return null;
      const L = Number(layer) || 1;
      const C = Number(col) || 0;
      if (L === 1 && C === 0 && type === '作战') return { name: '阿米娅', quant: 8, folly: 1, axes: [45, 80, 30] };
      if (L === 1 && C === 1 && type === '不期而遇') return { name: '铃兰', quant: 4, folly: 0, axes: [38, 38, 40] };
      if (L === 2 && C === 2 && type === '险路恶敌') return { name: '泥岩', quant: 8, folly: 2, axes: [68, 58, 75] };
      return null;
    },

    _enterNode(type, colIdx, nodeIdx) {
      if (State.busyPhase === 'generating') return;`,
'⑪ 教学遭遇表'
);

// ⑫ 启动教程驱动器
rep(
  `      this.switchView(resume);`,
  `      this.switchView(resume);
      if (TUTORIAL_MODE) { try { Tut.start(this.win, this); } catch (e) { console.warn('[战术导览] 启动异常', e && e.message); } }`,
  '⑫ 启动教程'
);

rep('        const allCarried = !!(preset && preset.__allCarried);\n        const wouldBeName = allCarried ? String(preset.name || \'\') : \'\';\n        const basePreset =',
    `        preset = this._tutorialNodePreset(type,colIdx,layer) || preset;
        const allCarried = !!(preset && preset.__allCarried);
        const wouldBeName = allCarried ? String(preset.name || '') : '';
        const basePreset =`, '教学地图固定对手');

// ⑬ 追加教程层（位于 installV04Enhancements() 之后，确保继承全部 v0.4a 增强特性）
const tail = src.lastIndexOf('\n});');
if (tail < 0) throw new Error('找不到文件末尾的 });');
const content = fs.readFileSync(CONTENT, 'utf8').replace(/\r\n/g, '\n');
src = src.slice(0, tail) + '\n\n' + content + src.slice(tail);
say('✓ ⑬ 追加 v0.4a 战术导览层');

fs.writeFileSync(OUT, src, 'utf8');
say('');
say(`产物：${OUT}（${fs.statSync(OUT).size} 字节）`);
console.log(log.join('\n'));
