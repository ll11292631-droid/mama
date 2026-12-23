  // =========================================================================================
  // 【战术导览层 v0.4a】—— 独立沙盒操作指引
  //   文案规范：简明游戏系统提示文本（冷峻、清晰、直指界面交互与机制结果），不掺杂出戏口语或叙事渲染。
  // =========================================================================================

  const TUT_CSS = `
    #tut-overlay { position: fixed; inset: 0; z-index: 900000; cursor: pointer; }
    #tut-box { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%);
      width: min(880px, 94vw); max-height: 44vh; overflow: auto;
      background: rgba(8,12,20,.95); border: 1px solid rgba(255,210,92,.55);
      border-radius: 12px; padding: 12px 18px 10px; color: #eef2f8;
      box-shadow: 0 10px 32px rgba(0,0,0,.72); }
    #tut-top { display: flex; align-items: center; justify-content: space-between;
      font-size: 12px; color: #9fb0c9; margin-bottom: 6px; letter-spacing: .5px; }
    #tut-progress { opacity: .88; font-family: ui-monospace, Consolas, monospace; }
    #tut-ctl button { background: rgba(36,48,68,.92); color: #dbe4f0; border: 1px solid rgba(140,170,220,.35);
      border-radius: 6px; font-size: 12px; padding: 3px 11px; margin-left: 8px; cursor: pointer; }
    #tut-ctl button:hover { border-color: #ffd25c; color: #fff; }
    #tut-title { font-size: 18px; font-weight: 700; color: #ffd25c; margin: 2px 0 6px; letter-spacing: .6px; }
    #tut-body { font-size: 13.5px; line-height: 1.82; color: #e8eef7; }
    #tut-body b { color: #ffd25c; } #tut-body i { color: #8fd4ff; font-style: normal; }
    #tut-body .k { display: inline-block; padding: 0 6px; border-radius: 4px;
      background: rgba(120,150,210,.22); color: #cfe0f5; font-size: 12px; margin: 0 2px; }
    #tut-hint { margin-top: 8px; font-size: 11.5px; color: #8fa3c2; text-align: right; letter-spacing: 1px; }
    #tut-shade { position: fixed; z-index: 899999; pointer-events: none;
      border-radius: 12px; outline: 2px solid rgba(255,210,92,.9); outline-offset: 5px;
      box-shadow: 0 0 0 9999px rgba(2,4,8,.54); transition: left .24s, top .24s, width .24s, height .24s; }
    #tut-panel { position: fixed; right: 18px; top: 72px; width: min(344px, 31vw); max-height: 68vh;
      overflow: auto; z-index: 899998; pointer-events: none; background: rgba(10,14,22,.93);
      border: 1px solid rgba(120,150,210,.32); border-radius: 10px; padding: 12px 14px;
      font-size: 12.5px; line-height: 1.68; color: #dbe4f0; }
    #tut-panel h4 { margin: 0 0 6px; color: #ffd25c; font-size: 13.5px; letter-spacing: .5px; }
    #tut-panel h4:not(:first-child) { margin-top: 10px; }
    .tut-kv { display: grid; grid-template-columns: 76px 1fr; gap: 4px 8px; }
    .tut-kv .k { color: #ffd25c; } .tut-kv .v { color: #dbe4f0; }
    .tut-pill { display: inline-block; background: rgba(255,210,92,.13); color: #ffd25c;
      border: 1px solid rgba(255,210,92,.38); border-radius: 999px; padding: 1px 9px;
      margin: 2px 4px 2px 0; font-size: 11.5px; }
    .tut-li { margin: 2px 0 2px 2px; }
    #tut-body button {font:inherit;color:#b6eaff;border:1px solid #5598bc;background:#183349;border-radius:5px;padding:5px 10px;margin:5px 2px;cursor:pointer}
    #tut-body button:hover,#tut-body button:focus {background:#265a74;color:white}
    #drill-answer {color:#ffd25c}
    @media(max-width:760px){#tut-panel{display:none}#tut-box{bottom:8px;max-height:56vh}}
    .tut-note { color: #8fd4ff; font-size: 11.5px; margin-top: 6px; }
    .tut-warn { color: #ff9f43; font-size: 11.5px; margin-top: 6px; }
  `;

  const TutPanel = {
    _kv(rows) {
      return '<div class="tut-kv">'
        + rows.map((r) => '<div class="k">' + r[0] + '</div><div class="v">' + r[1] + '</div>').join('')
        + '</div>';
    },
    _list(items) { return items.map((t) => '<div class="tut-li">· ' + t + '</div>').join(''); },

    topBar() {
      return '<h4>顶栏索引</h4>' + this._kv([
        ['核心生命', '归零时当前探索直接宣告失败'],
        ['淫堕源石', '高阶资源，用于干员晋升与特殊交易'],
        ['精液', '常规通货，用于行商采购与强袭注入'],
        ['中区页签', '收藏品库 / 干员编队 / 出战编组 / 时间轴'],
        ['右区指令', '全屏切换 / 紧急熔断 / 退出终端'],
      ]);
    },

    home() {
      return '<h4>终端入口</h4>' + this._kv([
        ['出门探索', '开启新一轮集成战略航线'],
        ['探索难度', '出发前设定，入局后锁定'],
        ['短对局', '精简航线，仅停靠第 1 / 3 / 5 层'],
        ['干员开关', '管理本局允许登场的角色名单'],
        ['标本室', '查阅历次通关归档干员与剧情重演'],
      ]);
    },

    squads() {
      return '<h4>五大战术分队</h4>' + this._kv([
        ['后勤分队', '起始资源补给，携《源石理财存折》离场生息'],
        ['指挥分队', '紧急或首领胜利回 1，至开局上限，层间三轴衰减减缓 5%'],
        ['集群分队', '协战席位 +1，节点变奏豁免所知增长'],
        ['矛头分队', '生命锁为 2，全队战力 +2，携《诸王的冠冕》'],
        ['我已启动分队', '主战干员开局直接活化，携随机纪元奇物'],
      ]);
    },

    nodes() {
      return '<h4>节点类型</h4>' + this._kv([
        ['作战', '常规遭遇战，获胜可收服目标'],
        ['紧急作战', '高强度遭遇战，落败生命损耗增加'],
        ['险路恶敌', '层末首领战，必须完成交锋方可推进'],
        ['不期而遇', '随机事件，可和平交互或主动发起特殊战斗'],
        ['闲暇娱乐', '概率博弈事件，不限参与轮次'],
        ['安全屋', '提供一次性整备补给与编队休整'],
        ['诡意行商', '消耗资源采购奇物、补给或招募名额'],
      ]);
    },

    inspect() {
      return '<h4>快捷检视与编组台</h4>' + this._list([
        '<b>舞台立绘</b>：悬停或点击弹出<b>战术状态卡</b>（查看三轴抗性、特质、生效烙印；非作战期可直达出战编组台）',
        '<b>三轴雷达</b>：悬停或点击弹出<b>四区数值构成表</b>（主战底盘 / 协战支援 / 层间沉淀 / 奇物与密文加成）',
        '<b>出战编组台</b>：顶栏「出战编组」统一管理主战席与协战席；<b>作战中主目标收服前全面锁定</b>',
      ]);
    },

    eraShift() {
      return '<h4>盲押时序拨动与密文板</h4>' + this._kv([
        ['所知观测', '所知 ≥ 1 探明区间风险特征；所知 ≥ 3 额外感知目标特质（不剧透原年份）'],
        ['盲押 ±3/6年', '第一档 ±3 年免费（不改所知），第二档 ±6 年所知 +1；出发前可回拨退还，进场按目标真实年代结算'],
        ['越界惩罚', '押早跌破下限扣 1 生命（拒改回滚）；押晚超上限扣 8 精液；多段角色跨段无损跳变'],
        ['密文板宣告', '出发前可选贴 1~2 块一次性高反差密文（行政规训套可贴 3 块），单场生效即消耗'],
      ]) + '<div class="tut-note">长生种区间极宽容错高；极窄单点角色敢拨即必炸，请先观测风险再下手。</div>';
    },

    send() {
      return '<h4>指令提交规则</h4>' + this._list([
        '<b>行动选项</b>：采用二次点击确认（首次点选高亮，再次点击提交）',
        '<b>图文合并</b>：点击选项提交时，底部输入框内的文本将一并附带发送',
        '<b>单独发送</b>：点击输入框右侧「发送」仅提交自由文本，不触发选项推进',
      ]) + '<div class="tut-warn">请勿在输入框内手写“离开节点”等伪造系统指令，节点流转仅以界面功能卡为准。</div>';
    },

    battle() {
      return '<h4>三档破防、图鉴盲选与干涉栏</h4>' + this._kv([
        ['未击穿', '所选轴未达到敌方抗性，敌方维持原量化战力'],
        ['常规破防', '达标轴压制敌方抗性 → 敌方有效量化 ×0.75（削弱 25%）'],
        ['超额崩坏', '达标且领先至少 40 点 → 敌方有效量化 ×0.50（减半），有效痴愚 -1'],
        ['图鉴盲选', '未解锁过图鉴的角色在敌方时隐藏三轴抗性；解锁「侵蚀」提示最弱轴，解锁「活化」或已归档则显示完整三轴与雷达红线叠图'],
        ['自由定向', '底部选轴仅用于自由输入发言，与右侧行动选项互斥；强袭注入（15 精液，干涉轴 +20）可独立开关'],
      ]) + '<div class="tut-note">难度 5、6 需两轴达标。强袭只打通一轴时保底常规破防；左上角大号数字代表当前「所知」值（负值进入软性攻略）。</div>';
    },

    fail() {
      return '<h4>战败与熔断</h4>' + this._list([
        '战力对比落败或选择放弃抵抗时，以吞噬目标收场并扣除核心生命',
        '生命损耗随节点烈度递增：作战 < 紧急作战 < 险路恶敌',
        '核心生命归零则本轮探索失败，未归档进度全部清空',
      ]);
    },

    shop() {
      return '<h4>诡意行商结算</h4>' + this._list([
        '行商右侧商品卡为<b>复选模式</b>，单击勾选或取消',
        '选定全部所需货品后，点击右下角<b>「确认购买」</b>统一结算',
        '购买招募或指定服务时，可在底部输入框补充具体目标名称',
      ]);
    },

    promote() {
      return '<h4>干员晋升</h4>' + this._kv([
        ['操作路径', '顶栏「干员编队」→ 选定干员 →「⬆ 晋升」'],
        ['资源消耗', '消耗淫堕源石（具体数额随难度与奇物浮动）'],
        ['晋升效果', '状态升格为「活化」，去量化与主轴上限提升，通关后可永久归入标本库'],
      ]);
    },

    summaryKeep() {
      return '<h4>终局归档规则</h4>' + this._kv([
        ['永久保留', '处于「活化」态的编队干员（归入标本库）'],
        ['永久保留', '已解锁的跨局蚀刻章与CG图鉴记录'],
        ['当局重置', '本局货币、未活化编队、航线图与临时奇物'],
      ]);
    },
  };

  const TUT_STEPS = [
    { jt: '战术导览沙盒', f: '#root',
      tb: '挑一名主战，带队打到第五层。遇见想带走的人，先想办法破防，再赢下交锋。<br>接下来试选一次。这里不会发消息，也不会改动存档。<br>'
        + '<i>点击画面任意位置推进下一步；右上角可随时回退或退出导览。</i>',
      p: '<h4>导览操作</h4>' + TutPanel._list([
        '点击任意空白处推进步骤',
        '右侧面板提供当前模块机制速查',
        '点击「退出教程」立即关闭沙盒且不留痕迹',
      ]) },

    { jt: '顶栏资源与档案页', f: '#dev-hp',
      tb: '顶栏左侧实时显示三项核心资源：<b>核心生命</b>、<b>淫堕源石</b>、<b>精液</b>。<br>'
        + '中部四项常驻档案页可随时调阅：<b>收藏品库 / 干员编队 / 出战编组 / 时间轴</b>。<br>'
        + '右侧提供<b>全屏切换 / 紧急熔断</b>（主动结算放弃本局）<b>/ 退出终端</b>。',
      p: TutPanel.topBar() },

    { jt: '试一手　／　哪条路能破防？', f: '#root',
      tb: '你要改写一场决斗。左边是你的能力，右边是她的抗性。<b>左边不小于右边，就能破防。</b><br>'
        + '<button data-drill="旧">过往　72 / 80</button> <button data-drill="今">现实　55 / 30</button> <button data-drill="后">未来　36 / 45</button>'
        + '<div id="drill-answer">选一条试试。答错可以再选。</div>',
      p: '<h4>同一场决斗，三种改法</h4>过往　改写当年的约定<br>现实　更换眼前的规则<br>未来　指定决斗的结局' },
    { jt: '再试一手　／　强袭留给哪一轴？', f: '#root',
      tb: '这次想打出<b>崩坏</b>。领先 40 点才够，强袭花 15 精液，给选中的轴加 20。<br>'
        + '<button data-drill="甲">过往　85 / 75</button> <button data-drill="乙">现实　52 / 30</button> <button data-drill="丙">未来　64 / 50</button>'
        + '<div id="drill-answer">选一轴发动强袭。先比较差值。</div>',
      p: '<h4>破防之后还要比战力</h4>常规破防削去对方四分之一量化。崩坏削去一半，痴愚再减一。看最后的胜、平、负。' },
    { jt: '初见　／　看不到抗性时', f: '#root',
      tb: '第一次见面，<b>▲</b> 标出你的强项，<b>？</b> 表示对方抗性未知。没把握就先试自己的强项，熟悉她也可以押别的轴。<br>解锁侵蚀图鉴后，<b>✦</b> 标出她的弱点。活化后能看到每轴差值和胜负。敌人最弱的一轴，未必是你领先最多的一轴。',p:'' },

    { jt: '终端首页配置', f: '#home-go',
      tb: '先试<b>难度 0</b>，生命 10，出击不限次，生命耗尽仍会失败。短对局只走第 1、3、5 层。<br>想体验轮换，从难度 1 开始。难度 3 为标准局，5 和 6 要两轴达标。',
      p: TutPanel.home() },

    { jt: '演练航线概览', f: '#root',
      tb: '本轮沙盒演练采用<b>双层六节点</b>浓缩航线：<br>'
        + '<b>第 1 层</b>：作战 → 不期而遇 → 诡意行商<br>'
        + '<b>第 2 层</b>：闲暇娱乐 → 安全屋 → 险路恶敌',
      p: TutPanel.nodes() },

    { jt: '编组阶段：五大战术分队', f: '.sq-card[data-k="后勤分队"]',
      act: function () { try { this.R.switchView('preparation'); } catch (e) {} },
      tb: '进入探索整备后，首先择定<b>战术分队</b>。<br>'
        + 'v0.4a 现已完整开放五大分队：<b>后勤分队 / 指挥分队 / 集群分队 / 矛头分队 / 我已启动分队</b>，各具专属构筑流派与起始奇物。',
      p: TutPanel.squads() },

    { jt:'留谁打首领？', f:'#root',
      tb:'<b>●●● 满额　　●●○ 九折　　●○○ 八折　　○○○ 休整</b><br>难度 1 起，主战和协战每场都用一次。手里只剩一格的主力，这仗打完就不能再上。想留给首领，先换上刚入队的新人。换层全员恢复。<br>点「出战编组 → 按状态编队」可以快速换人。',
      p:'<h4>谁在贡献战力</h4>出战者最高战力 ＋ 协战支援 ＋ 奇物与分队加成（合计最多 3）− 层间磨蚀。<br>主战决定三轴底盘。休整时不提供战力。' },

    { jt: '编组阶段：主战干员', f: '#prep-spec',
      act: function () { State.pendingSquad = '后勤分队'; const b = this.$$('#sq-next'); if (b) b.click(); },
      tb: '第二步选定<b>主战干员</b>，其三轴数值将作为全队初始底盘。<br>'
        + '可通过「🎲 抽一名干员」随机征召，或从「🫙 标本库」调遣历次通关归档的活化干员。探索途中通过顶栏<b>「出战编组」</b>进入<b>出战编组台</b>统一调整主战与协战席位（「干员编队」专用于检视档案与晋升）。',
      p: '<h4>底盘与支援</h4>' + TutPanel._list([
        '主战干员：按出击状态提供三轴底盘',
        '协战干员：按阶段提供主轴/副轴与战力加成',
        '非战斗期可随时在出战编组台调整；开打后锁定',
      ]) },

    { jt: '整备完成与出发', f: '#prep-start',
      act: function () { const r = this.$$('#prep-random'); if (r) r.click(); this.delay(120, () => { const s = this.$$('#prep-start'); if (s) s.click(); }); },
      tb: '沙盒已自动完成干员抽取并发起探索：后勤分队起始补给与奇物<b>《源石理财存折》</b>已同步入账。<br>'
        + '出发操作仅初始化航线与面板状态，进入首个地图节点时才会生成首段遭遇战报。',
      p: '<h4>后勤分队起始配置</h4>' + TutPanel._kv([
        ['10', '核心生命'],
        ['2', '淫堕源石'],
        ['25', '精液'],
        ['奇物', '《源石理财存折》（离开节点生息）'],
      ]) },

    { jt: '层间航线图与协战挂载', f: '.map-node',
      act: function () {
        State.currentLayer = 1;
        writeVars(this.win, (d) => {
          if (d['玩家资源']) d['玩家资源'].所知 = 3;
          const bag = d['干员编队'] = d['干员编队'] || {};
          if (!bag['提丰']) {
            const op = bag['提丰'] = this._sampleOp('提丰', true);
            op.协战 = true;
          }
        });
        try { this.R._recomputeLongPool(); this.R.refreshStats(); this.R.switchView('map_navigation'); } catch (e) {}
      },
      tb: '航线图自左向右逐列解锁。为便于演示，沙盒已将一名活化干员挂载至<b>协战席</b>，并将<b>所知</b>调整为 3。<br>'
        + '点击任意可用节点将滑出右侧<b>战术确认栏</b>，再次确认后方可正式进场。',
      p: TutPanel.nodes() },

    { jt: '确认栏：盲押时序与密文板宣告', f: '#node-confirm',
      act: function () { const n = this.$$('.map-node:not(.locked):not(.passed)'); if (n) n.click(); },
      tb: '右侧确认栏整合了出战席位速览、<b>盲押 3 年时序拨动</b>与<b>一次性密文板宣告</b>：<br>'
        + '· <b>所知 ≥ 1</b> 探明区间风险，<b>所知 ≥ 3</b> 额外感知目标特质；第一档 <b>±3 年免费</b>，第二档 <b>±6 年所知 +1</b>，出发前可回拨退还（进场按目标真实年代结算，越界拒改回滚并惩罚）。<br>'
        + '· 持有<b>密文板</b>时可在此贴入 1~2 块，仅对本场生效的高反差规则会在进场瞬间消耗激活。',
      p: TutPanel.eraShift() },

    { jt: '作战进场与面板对比', f: '#node-hud',
      act: function () { const b = this.$id('nc-go'); if (b) b.click(); },
      tb: '进入作战节点后，系统会先呈现<b>初见开场</b>与敌方建档数值；<b>完整中文战报</b>将在你进入节点后的<b>第一次发言或点击选项时自动随消息附加</b>，无论采取何种通关方式都能准确接住。<br>'
        + '顶部状态条标示当前节点类型、所处泰拉历年份及交锋目标。',
      p: TutPanel.battle() },

    { jt: '快捷检视：雷达构成与立绘状态卡', f: '#radar-panel',
      act: function () { try { this.R._showRadarBreakdown(true); } catch (e) {} },
      tb: '<b>悬停或点击右下角三轴雷达</b>，即可呼出<b>四区数值构成表</b>，直观查阅主战底盘、协战支援、层间沉淀与奇物加成明细。<br>'
        + '同理，<b>悬停或点击舞台上的角色立绘</b>会弹出<b>角色战术状态卡</b>，显示三轴压制差值、特质与生效奇物烙印，并支持一键切换主战/协战。',
      p: TutPanel.inspect() },

    { jt: '剧情视窗与翻页', f: '#gal-box',
      act: function () {
        try { this.R._hideAllV04Pops(); } catch (e) {}
        this.delay(350, () => {
          try {
            this.R._tutMsg('ai', '系统演示', '<阿米娅>\n（此处显示当前节点的叙事正文。舞台立绘随正文提及的角色姓名标签自动调度切换。）\n\n（阅读完毕后，点击对话框本体或右下角翻页键推进段落。）');
          } catch (e) {}
        });
      },
      tb: '中央对话框承载节点剧情演出，单击对话框本体即可翻至下一页；右上角气泡保留上一条已提交的玩家行动记录。',
      p: '<h4>视窗交互</h4>' + TutPanel._list([
        '单击对话框：推进至下一分页',
        '左下 ◀ / 右下 ▶：前后翻阅分页',
        '立绘区悬停/点击：检视在场角色战术状态',
      ]) },

    { jt: '指令输入栏', f: '#chat-input',
      tb: '底部输入栏左侧可指定对话目标，中部输入具体战术细节或台词，右侧提供单独发送、重掷与中止指令。<br>'
        + '窄屏与移动端环境下，底部折叠为「展开输入」竖条，点击后呼出完整输入面板。',
      p: TutPanel.send() },

    { jt: '行动选项与图文合并', f: '#option-rail',
      act: function () {
        try {
          this.R._tutMsg('ai', '系统演示', '（演示选项已就绪。）\n\n<action_options>\n1:【观察阵地动向】\n简介：暂缓交火，确认周边掩体\n2:【压前逼近】\n简介：正面施压试探反应\n</action_options>', true);
        } catch (e) {}
      },
      tb: '右侧选项栏遵循<b>二次点击确认</b>逻辑（首次选中，再次点击正式发送）。<br>'
        + '若先在底部输入框填写自定义描述、再点击选项确认，系统会自动将你的自定义意图与所选选项合并为同一条指令提交。',
      p: TutPanel.send() },

    { jt: '自由定向、推荐选项、强袭与隐藏三轴', f: '#tactical-bar',
      act: function () {
        try {
          this.R._tutMsg('ai', '系统演示', '（进入交锋决策阶段。）\n\n<action_options>\n1:【改写往昔履历】\n简介：过往轴 · 篡改历史\n2:【重构当下规程】\n简介：现实轴 · 修改现实\n3:【锚定宿命终局】\n简介：未来轴 · 指定未来\n4:【放弃常识干涉，正面交锋】\n简介：正面直战\n</action_options>', true);
          this.R._refreshTacticalBar();
        } catch (e) {}
      },
      tb: '交锋决策分为两种互斥路径：<br>'
        + '· <b>输入框上方三轴胶囊（自由定向）</b>：当你打算在输入框<b>自己自由发言</b>时，点选对应轴附加给本次行动；<br>'
        + '· <b>右侧行动选项</b>：不想自己编剧情时直接按推荐行动走。<b>两者互斥，点选其一会自动取消另一边</b>。<br>'
        + '· 强袭花 15 精液给所选轴加 20。看胜负再决定是否值得用。<br>'
        + '· <b>隐藏三轴（图鉴盲选）</b>：正式对局中，从未解锁过图鉴的敌人会<b>隐藏三轴抗性</b>需盲猜弱点；解锁过「侵蚀」立绘后提示最弱轴，解锁「活化」立绘或归入标本库后才会显示完整三轴与雷达红蓝叠图。',
      p: TutPanel.battle() },

    { jt: '战败代价与生命损耗', f: '#radar-panel',
      tb: '若最终有效战力仍低于敌方，或主动选择放弃抵抗，战斗将以强行吞噬目标收场，并按节点烈度扣除<b>核心生命</b>。<br>'
        + '核心生命归零将直接触发本轮探索失败。',
      p: TutPanel.fail() },

    { jt: '脱离当前节点', f: '.opt-card[data-leave-card]',
      act: function () {
        try {
          writeVars(this.win, (d) => {
            if (!d['干员编队']) d['干员编队'] = {};
            if (!d['干员编队']['阿米娅']) d['干员编队']['阿米娅'] = this._sampleOp('阿米娅', false);
            if (!d['行动']) d['行动'] = { 额外探索: false, 原定目标: '阿米娅' };
            d['行动'].原定目标 = '阿米娅';
          });
          this.R._recomputeLongPool();
          this.R.refreshStats();
          this.R._syncLeaveCard();
        } catch (e) {}
      },
      tb: '每层前两场作战收服后可选一件奇物，首领另算。离场时结算源石和通货。战败但生还仍能带走角色，收益会少一些。',

      p: '<h4>离场自动结算</h4>' + TutPanel._list([
        '指挥分队：紧急或首领胜利回 1，至开局上限',
        '《源石理财存折》：战斗离场生息，最多 3',
        '《卡西米尔赞助商贴纸》等：按破防档位发放分红',
      ]) },

    { jt: '不期而遇与主动交战', f: '#option-rail',
      act: function () {
        try {
          writeVars(this.win, (d) => { if (d['$切片']) d['$切片'].$已领奇物 = true; });
          const rw = this.$id('v04-reward-ov'); if (rw) rw.remove();
          this.R._leaveNode();
        } catch (e) {}
        this.delay(220, () => {
          try { this.R._enterNode('不期而遇', 1, 0); } catch (e) {}
          this.delay(240, () => {
            try {
              this.R._tutMsg('ai', '系统演示', '<铃兰>\n（偶遇事件正文演示。）\n\n<action_options>\n1:【交换沿途补给】\n简介：和平交互获取收益\n2:【发起突袭拦截】\n简介：进入一场特殊的战斗\n3:【擦肩离开】\n</action_options>', true);
            } catch (e) {}
          });
        });
      },
      tb: '<b>不期而遇</b>默认属于非战斗事件，多数分支提供正面资源或奇物。<br>'
        + '当现场存在角色且点选带有<b>「进入一场特殊的战斗」</b>标记的选项时，系统将即时接入标准三轴作战与收服判定；在特定前置条件下，此类节点还会触发隐藏世界线信物事件。',
      p: TutPanel.nodes() },

    { jt: '诡意行商：复选采购', f: '#shop-buy-btn',
      act: function () {
        try { this.R._leaveNode(); } catch (e) {}
        this.delay(280, () => {
          try {
            this.R._enterNode('诡意行商', 2, 0);
            this.R._tutMsg('ai', '系统演示', '（行商货架已展开。）\n\n<action_options>\n1:【闭环人体工学指南】\n简介：精液 14 · 现实底盘 +16%，[长尾]特质联动\n2:【应急源石补给】\n简介：精液 6 · 回复 3 点核心生命\n3:【干员招募券】\n简介：源石 4\n</action_options>', true);
          } catch (e) {}
          this.delay(240, () => { const c = this.$$('#option-rail .opt-card'); if (c) c.click(); });
        });
      },
      tb: '<b>诡意行商</b>采用独立的<b>复选购物车</b>交互：单击右侧商品卡勾选或取消，确认总价无误后点击右下角<b>「确认购买」</b>一次性提交订单。',
      p: TutPanel.shop() },

    { jt: '跨层推进与三轴沉淀', f: '.map-node',
      act: function () { try { this.R._leaveNode(); } catch (e) {} },
      tb: '离开层末节点后自动进入第 2 层。<br>'
        + '每深入一层，基础底盘三轴将经历一次<b>层间沉淀衰减</b>，而奇物的<b>乘算初始底盘加成</b>与固定加成可有效对冲深层衰减——及时将货币转化为奇物与干员晋升是稳固战线的关键。',
      p: TutPanel.inspect() },

    { jt: '闲暇娱乐与安全屋晋升', f: '#node-hud',
      act: function () {
        State.currentLayer = 2;
        try { this.R._enterNode('闲暇娱乐', 0, 0); } catch (e) {}
        this.delay(260, () => {
          try { this.R._leaveNode(); } catch (e) {}
          this.delay(260, () => { try { this.R._enterNode('安全屋', 1, 0); } catch (e) {} });
        });
      },
      tb: '<b>闲暇娱乐</b>提供无轮次上限的押注博弈；<b>安全屋</b>则提供一次性免费休整收益。<br>'
        + '非交战状态下，随时可打开顶栏<b>「干员编队」</b>调整主战/协战席位，或消耗淫堕源石执行<b>「⬆ 晋升」</b>将干员升格为活化态。',
      p: TutPanel.promote() },

    { jt: '险路恶敌与终局归档', f: '#root',
      act: function () {
        try { this.R._leaveNode(); } catch (e) {}
        this.delay(260, () => {
          try { this.R._enterNode('险路恶敌', 2, 0); } catch (e) {}
          this.delay(320, () => {
            try {
              const v = readVars(this.win);
              const nd = ((v['$切片'] && v['$切片'].$nodeData) || {});
              const nm = (nd.encounter && nd.encounter.name) || '泥岩';
              writeVars(this.win, (d) => {
                if (!d['干员编队']) d['干员编队'] = {};
                d['干员编队'][nm] = this._sampleOp(nm, true);
                if (!d['行动']) d['行动'] = { 额外探索: false, 原定目标: '' };
                d['行动'].原定目标 = nm;
                if (d['$切片']) d['$切片'].$已领奇物 = true;
              });
              this.R.refreshStats();
              this.R._recomputeLongPool();
            } catch (e) {}
            this.delay(320, () => { try { this.R._leaveNode(); } catch (e) {} });
          });
        });
      },
      tb: '击败并收服终层<b>险路恶敌</b>后脱离节点，本轮探索即告通关。<br>'
        + '系统将自动把本局编队内所有处于<b>「活化」</b>态的干员连同当局时间线日志一并归入永久<b>标本库</b>，随后重置临时探索状态并返回首页。',
      p: TutPanel.summaryKeep() },

    { jt: '奇物联动、标本重演与工坊', f: '.top-bar-center',
      tb: '正式探索中还可通过以下模块拓展构筑深度：<br>'
        + '· <b>收藏品库</b>：查阅奇物稀有度、套装激活进度（如《家电联姻》《王权绝境》）与角色特质联动状态。<br>'
        + '· <b>标本室</b>：开启对应时间线右侧开关即可进入纯剧情重演模式。<br>'
        + '· <b>创意工坊脚本</b>：支持自定义新角色、角色特质标签与专属反差奇物。',
      p: TutPanel.summaryKeep() },

    { jt: '导览完成', f: '#tut-ctl',
      tb: '战术导览已全部演练完毕。点击右上角<b>「退出教程」</b>关闭沙盒窗口，即可开启正式探索。',
      p: TutPanel.summaryKeep() },
  ];

  const Tut = {
    win: null, R: null, i: -1, cleared: false,
    _timers: [], _curFocus: '', _shadeEl: null,

    $$(sel) { return this.win ? this.win.document.querySelector(sel) : null; },
    $id(id) { return this.win ? this.win.document.getElementById(id) : null; },
    delay(ms, fn) { const t = setTimeout(() => { try { fn && fn(); } catch (e) {} }, ms); this._timers.push(t); return t; },
    steps() { return TUT_STEPS; },

    start(win, Router) {
      this.win = win; this.R = Router; this.cleared = false;
      localStat = JSON.parse(JSON.stringify(CORE_VARS));
      localStat.玩家资源 = { 核心生命: 10, 淫堕源石: 0, 精液: 0, 所知: 0, 已晋升干员: [] };
      localStat.$难度 = { 档位: 0, 分队: '后勤分队' };
      localStat.$衰减档 = 0.8;
      if (localStat._全局资产) localStat._全局资产.首次通关标记 = false;
      localStat.标本库 = { '2101': { '铃兰2101': this._sampleOp('铃兰', true) }, '2102': { '阿米娅2102': this._sampleOp('阿米娅', false) } };
      tutorialLog = [];
      tutorialMsgSeq = 0;
      State.pendingDifficulty = 0;
      State.pendingSquad = '后勤分队';
      this._mount();
      try { Router.switchView('out_of_game'); } catch (e) {}
      this.go(0);
    },

    _sampleOp(name, promoted) {
      const clean = cleanName(name);
      const p = POOL_BY_NAME[clean];
      const rev = (p && p.rev) ? p.rev : [55, 50, 60];
      return {
        状态: promoted ? '活化' : '侵蚀',
        外貌特征: { 年龄: '示例档案', 身体特征: '示例档案', 服装描述: '示例档案' },
        色情设定: { 敏感部位: '示例档案', 名器特点: '示例档案', 淫化表现: '示例档案' },
        经历记录: { 导览: '沙盒演练档案' },
        对玩家的态度: '信赖',
        已晋升: !!promoted,
        协战: false,
        特质: typeof getOperatorTraits === 'function' ? getOperatorTraits(clean, null) : [],
        烙印: '',
        去量化: (p && p.quant) || 5, 量化: 0, 痴愚: 0,
        污染: { 未来: rev[0], 过往: rev[1], 现实: rev[2] },
      };
    },

    _mount() {
      const doc = this.win.document;
      if (!doc.getElementById('tut-style')) {
        const style = doc.createElement('style');
        style.id = 'tut-style';
        style.textContent = TUT_CSS;
        doc.head.appendChild(style);
      }
      const oldOv = doc.getElementById('tut-overlay'); if (oldOv) oldOv.remove();
      const overlay = doc.createElement('div');
      overlay.id = 'tut-overlay';
      overlay.innerHTML = '<div id="tut-box">'
        + '<div id="tut-top"><span id="tut-progress"></span><span id="tut-ctl">'
        + '<button id="tut-back">◀ 回退</button><button id="tut-quit">退出教程</button></span></div>'
        + '<div id="tut-title"></div><div id="tut-body"></div>'
        + '<div id="tut-hint">▸ 点击任意处继续</div></div>';
      overlay.onclick = (e) => {
        const b=e.target.closest?.('[data-drill]');
        if(b){
          e.stopPropagation();
          const answers={旧:'还差 8。你的最高值也可能撞上她最强的防线。',今:'对了！55 − 30 = 25，现实轴能破防。',后:'还差 9，换条路试试。',甲:'强袭后领先 30，还差 10。',乙:'对了！52 + 20 − 30 = 42，打出崩坏。',丙:'强袭后领先 34，还差 6。'};
          this.$id('drill-answer').textContent=answers[b.dataset.drill];
          return;
        }
        if (e.target && e.target.closest && e.target.closest('#tut-ctl')) return;
        this.advance();
      };
      doc.body.appendChild(overlay);
      const oldSh = doc.getElementById('tut-shade'); if (oldSh) oldSh.remove();
      const shade = doc.createElement('div');
      shade.id = 'tut-shade';
      doc.body.appendChild(shade);
      this._shadeEl = shade;
      const oldP = doc.getElementById('tut-panel'); if (oldP) oldP.remove();
      const panel = doc.createElement('div');
      panel.id = 'tut-panel';
      doc.body.appendChild(panel);
      const back = this.$id('tut-back');
      if (back) back.onclick = (e) => { e.stopPropagation(); this.go(Math.max(0, this.i - 1)); };
      const quit = this.$id('tut-quit');
      if (quit) quit.onclick = (e) => { e.stopPropagation(); try { closeGame(); } catch (err) {} };
      if (this.win.addEventListener) {
        this.win.addEventListener('resize', () => { if (this._curFocus) this.focus(this._curFocus); });
      }
    },

    focus(sel) {
      this._curFocus = sel || '';
      const sh = this._shadeEl;
      if (!sh) return;
      if (!sel) { sh.style.display = 'none'; return; }
      const el = this.$$(sel);
      if (!el) { sh.style.display = 'none'; return; }
      const r = el.getBoundingClientRect();
      if (!r || !r.width || !r.height) { sh.style.display = 'none'; return; }
      sh.style.display = 'block';
      sh.style.left = (r.left - 8) + 'px';
      sh.style.top = (r.top - 8) + 'px';
      sh.style.width = (r.width + 16) + 'px';
      sh.style.height = (r.height + 16) + 'px';
      try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    },

    say(jt, tb, f, p) {
      const t = this.$id('tut-title'), b = this.$id('tut-body');
      if(this.$id('tut-box')) this.$id('tut-box').scrollTop=0;
      if (t) t.textContent = jt || '';
      if (b) b.innerHTML = tb || '';
      const panel = this.$id('tut-panel');
      if (panel) panel.innerHTML = p || '';
      this.focus(f);
      const pr = this.$id('tut-progress');
      if (pr) pr.textContent = 'STEP ' + (this.i + 1) + ' / ' + this.steps().length;
    },

    go(i) {
      const st = this.steps()[i];
      if (!st) { this._end(); return; }
      this.i = i;
      // 推进步骤前自动清理上一步遗留的战利品/编组/检视浮窗，绝不挡住后续导览
      try {
        ['v04-reward-ov', 'v04-deploy-ov', 'ps-inspect-pop', 'radar-bd-pop'].forEach((id) => {
          const el = this.$id(id);
          if (el) el.remove();
        });
      } catch (e) {}
      try { if (st.act) st.act.call(this); } catch (e) { console.warn('[战术导览] 步骤执行异常', i, e && e.message); }
      this.say(st.jt, st.tb, st.f, st.p);
      this.delay(160, () => { if (this.i === i && st.f) this.focus(st.f); });
    },

    advance() { this.go(this.i + 1); },

    onGameCleared() {
      this.cleared = true;
      try { this._timers.forEach((t) => clearTimeout(t)); this._timers = []; } catch (e) {}
    },

    _end() {
      const t = this.$id('tut-title'), b = this.$id('tut-body');
      if (t) t.textContent = '导览完成';
      if (b) b.innerHTML = '点击右上角「退出教程」关闭沙盒窗口，即可开启正式对局。';
      this.focus('');
    },
  };

  Object.assign(Router, {
    _syncChatClean() {
      State.chatClean = tutorialLog.map((m) => ({
        role: m.role === 'assistant' ? 'ai' : m.role,
        name: m.name || '…',
        text: (m.text && String(m.text).trim()) ? String(m.text).trim() : '◇',
        id: m.id,
        isStructured: !!m.isStructured,
      }));
      return State.chatClean;
    },

    _tutMsg(role, name, raw, withOptions) {
      const self = this;
      let text = String(raw || '');
      let isStructured = false;
      if (role === 'ai' || role === 'assistant') {
        try {
          const cleaned = self._cleanRawTextForDisplay([{ role: 'assistant', name: name || '她', message: String(raw || '') }]);
          const c0 = cleaned && cleaned[0];
          text = c0 ? c0.text : '◇';
          isStructured = !!(c0 && c0.isStructured);
        } catch (e) { text = '◇'; }
        if (withOptions && /<action_options>/i.test(String(raw || ''))) {
          try { self._parseActionOptions(String(raw || '')); } catch (e) {}
        }
      } else {
        try { text = self._stripEventp(self._stripHiddenTags(text)).trim() || '◇'; } catch (e) {}
      }
      tutorialMsgSeq++;
      const id = tutorialMsgSeq;
      tutorialLog.push({ role: role === 'assistant' ? 'ai' : role, name: name || (role === 'user' ? '<user>' : '她'), text, id, isStructured });
      self._syncChatClean();
      try { self.appendChat(role === 'assistant' ? 'ai' : role, name || (role === 'user' ? '<user>' : '她'), text, id, isStructured); } catch (e) {}
      return id;
    },
  });
