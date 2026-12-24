// =========================================================================================
// 【模块 3.9 · v0.4a 界面美化与深度交互扩展】
//   包含：
//     1. V04_CSS：立绘战术检视浮窗、三轴雷达构成明细卡、升级版奇物卡/干员特质胶囊、
//        底部作战干涉轴&强袭条、地图确认栏「所知」纪元观测与拨动时序按钮。
//     2. Router 混入覆盖与扩展：
//        - 四区算值接管 _recomputeLongPool / _computeNodeAxes / _evalBattle / _battleVerdictText
//        - 五大分队开局落盘（含初始奇物、矛头压血、突击免费活化、集群变奏免所知、存折节点生息）
//        - 奇物自动补全与战利品/行商候选注入、交锋选轴&强袭实时算伤拦截
//        - 立绘悬停/轻点检视浮窗、雷达拆解浮窗、编队协战开关、地图「所知」拨时序交互
// =========================================================================================

  const V04_CSS = `
    /* =========================================================================
       【v0.4a 明日方舟集成战略 · 工业战术视觉与布局修复层】
       1. 彻底消除聊天框(#gal-layer/#gal-box)与底部输入区(#chat-input-area/#tactical-bar)的缝隙
       2. 彻底修复右侧选项卡(#option-rail)选中向左探出被裁切的问题，真正越界遮挡右侧边缘
       3. 全面统一明日方舟集成战略（工业45°倒角、暗金/战术青/警报红细线、四角取景框、菱形底座）
       ========================================================================= */

    /* ── 1. 聊天框与输入框严丝合缝一体化底座 ── */
    #chat-container:not(.expanded) { background: transparent !important; border-top: none !important; border-image: none !important; }
    #gal-layer { bottom: var(--dock-h, 58px) !important; }
    body.ui-compact:not(.in-chat-left) #gal-layer { bottom: 0 !important; }
    #gal-box { padding: 0 0 10px !important; border-radius: 6px 6px 0 0 !important;
      background: linear-gradient(to top,
        rgba(8,11,17,.96) 0%, rgba(8,11,17,.90) 42%, rgba(9,13,20,.64) 74%,
        rgba(9,13,20,.14) 92%, rgba(9,13,20,0) 100%) !important;
      border-top: 1px solid rgba(212,182,118,.34) !important;
      box-shadow: inset 0 1px 0 rgba(255,226,160,.10) !important; }
    #gal-name { clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
      border-radius: 0 !important; padding: 4px 20px !important;
      background: linear-gradient(180deg, rgba(34,42,58,.98), rgba(14,19,29,.98)) !important;
      border: 1px solid rgba(255,210,92,.56) !important;
      box-shadow: 0 4px 16px rgba(0,0,0,.68), inset 0 1px 0 rgba(255,232,168,.22) !important; }
    #gal-avatar { border-radius: 4px !important; border-color: rgba(212,182,118,.48) !important;
      clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%); }
    #chat-input-area { padding: 9px 14px !important;
      background: linear-gradient(180deg, rgba(8,11,17,.96) 0%, rgba(5,7,12,.99) 100%) !important;
      border-top: 1px solid rgba(155,180,220,.16) !important; }
    #chat-input { background: rgba(14,18,26,.94) !important; border-color: rgba(130,158,200,.32) !important;
      border-radius: 4px !important; }
    #chat-input:focus { border-color: rgba(255,210,92,.68) !important; box-shadow: 0 0 0 1px rgba(255,210,92,.22); }
    #chat-send { background: linear-gradient(135deg, #2b639c, #1f4875) !important; border-radius: 4px !important;
      border: 1px solid rgba(135,195,255,.35) !important; letter-spacing: 1px; }
    #chat-send:hover { filter: brightness(1.12); border-color: rgba(255,210,92,.65) !important; }

    /* ── 2. 右侧选项卡栏：留出透明探出缓冲带，选中向左真探出且永不截断 ── */
    #option-rail { --card-w: 248px; --card-exp: 332px;
      width: calc(var(--card-exp) + 28px) !important;
      top: max(15%, calc(var(--bar-h) + 14px));
      bottom: max(calc(var(--vh) * 28 + 14px), 232px);
      padding: 10px 0 10px 28px !important;
      z-index: 225 !important;
      pointer-events: none !important;
      overflow-y: auto; overflow-x: hidden; }
    body.in-chat-left #option-rail { top: max(14%, calc(var(--bar-h) + 12px)); }
    body.ui-compact #option-rail {
      --card-w: calc(var(--right-col) - 6px);
      --card-exp: calc(var(--right-col) + 52px);
      width: calc(var(--card-exp) + 18px) !important;
      padding: 6px 0 6px 18px !important; }
    @media (max-width: 760px) {
      #option-rail { --card-w: 204px; --card-exp: 268px;
        width: calc(var(--card-exp) + 20px) !important;
        padding: 8px 0 8px 20px !important; }
    }
    .opt-card { pointer-events: auto !important;
      width: var(--card-w) !important; max-width: none !important;
      clip-path: polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px);
      background-color: rgba(16,21,31,.94) !important;
      background-image: linear-gradient(108deg, rgba(28,36,52,.94) 0%, rgba(16,21,31,.97) 58%, rgba(11,15,23,.99) 100%) !important;
      border: 1px solid rgba(155,180,220,.34) !important; border-right: none !important;
      border-left: 2px solid rgba(140,175,230,.5) !important;
      box-shadow: -4px 4px 16px rgba(0,0,0,.48);
      transition: width .18s cubic-bezier(.22,.8,.32,1), border-color .16s, background .16s, box-shadow .18s !important; }
    .opt-card:hover { width: calc(var(--card-w) + 16px) !important;
      border-color: rgba(255,210,92,.72) !important; border-left-color: #ffd25c !important;
      box-shadow: -8px 6px 22px rgba(0,0,0,.6); }
    .opt-card.expanded { width: var(--card-exp) !important; z-index: 230 !important;
      border-color: #ffd25c !important; border-left: 3px solid #ffd25c !important;
      background-color: rgba(26,31,44,.99) !important;
      background-image: linear-gradient(105deg, rgba(64,52,24,.96) 0%, rgba(24,31,46,.98) 34%, rgba(15,20,31,.99) 100%) !important;
      box-shadow: -12px 10px 28px rgba(0,0,0,.74), 0 0 18px rgba(255,210,92,.20) !important;
      padding-bottom: 20px !important; }
    .opt-card.expanded::after { content: '▸ 再次点击确认执行'; position: absolute; right: 14px; bottom: 4px;
      font-size: 10px; font-weight: 600; letter-spacing: 1px; color: #ffd980; opacity: .92; pointer-events: none; }
    .opt-card.shop-picked { width: var(--card-exp) !important; z-index: 230 !important;
      border-color: #7bd88f !important; border-left: 3px solid #7bd88f !important;
      box-shadow: -10px 8px 24px rgba(0,0,0,.68), 0 0 14px rgba(123,216,143,.18) !important; }

    /* ── 3. 明日方舟集成战略工业装饰（雷达/地图/卡片/节点确认抽屉）── */
    .radar-panel, #radar-panel { pointer-events: auto !important; cursor: pointer !important;
      background:
        linear-gradient(160deg, rgba(16,22,34,.94) 0%, rgba(8,11,18,.97) 100%),
        repeating-linear-gradient(135deg, rgba(255,255,255,.018) 0 2px, transparent 2px 10px) !important;
      border: 1px solid rgba(150,180,225,.34) !important; border-radius: 4px !important;
      box-shadow: inset 0 0 0 1px rgba(255,255,255,.04), 0 8px 24px rgba(0,0,0,.55) !important;
      transition: border-color .18s ease, box-shadow .18s ease !important; }
    #radar-panel::before { content: ''; position: absolute; top: 0; left: 0; width: 10px; height: 10px;
      border-top: 2px solid rgba(255,210,92,.65); border-left: 2px solid rgba(255,210,92,.65); pointer-events: none; }
    #radar-panel::after { content: '检视 ◈'; position: absolute; top: 4px; right: 6px;
      font-size: 9.5px; letter-spacing: .5px; color: rgba(255,214,120,.65); pointer-events: none; }
    body.ui-compact #radar-panel::after { display: none; }
    #radar-panel:hover { border-color: rgba(255,210,92,.72) !important;
      box-shadow: 0 0 18px rgba(122,200,255,.20), inset 0 0 12px rgba(255,210,92,.06) !important; }
    .rp-cp { display: flex; flex-direction: column; align-items: stretch; width: 100%; }
    .rp-cp-top { display: flex; align-items: baseline; justify-content: center; gap: 5px; line-height: 1.15; }
    .rp-cp-mid { display: flex; align-items: flex-end; justify-content: center; gap: 4px; }
    .rp-cp-chart { flex: 0 0 auto; line-height: 0; }
    body:not(.ui-compact) .rp-cp-chart svg { width: 92px; height: 80px; }
    .rp-cp-l, .rp-cp-r { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; line-height: 1.15; }
    .rp-cp-l { align-items: flex-end; }
    .rp-cp-r { align-items: flex-start; }

    .map-node.selected { filter: brightness(1.22) drop-shadow(0 0 16px rgba(255,210,92,.45)) !important; }
    .map-node.selected::after { content: ''; position: absolute; inset: 10px; pointer-events: none;
      border: 1.5px solid rgba(255,212,102,.78); border-radius: 6px; transform: rotate(45deg) scale(.76);
      box-shadow: 0 0 14px rgba(255,210,92,.25); animation: v04NodePulse 2s ease-in-out infinite; }
    @keyframes v04NodePulse { 0%,100% { opacity: .65; transform: rotate(45deg) scale(.75); } 50% { opacity: 1; transform: rotate(45deg) scale(.8); } }

    #node-confirm { z-index: 245 !important; border-left: 2px solid rgba(var(--nc-c), .55);
      box-shadow: -16px 0 40px rgba(0,0,0,.72); backdrop-filter: blur(8px); }
    .nc-band { background:
      repeating-linear-gradient(-45deg, rgba(255,255,255,.10) 0 4px, transparent 4px 10px),
      linear-gradient(to right, rgba(var(--nc-c), .94) 0%, rgba(var(--nc-c), .75) 30%, rgba(var(--nc-c), .24) 68%, rgba(var(--nc-c), 0) 100%) !important; }
    .nc-go { clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px); }

    .cc-card { position: relative; border-radius: 4px !important;
      background: linear-gradient(150deg, rgba(24,30,42,.95), rgba(15,19,27,.98)) !important;
      border: 1px solid rgba(130,155,195,.24) !important; overflow: hidden; }
    .cc-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
      background: rgba(140,185,235,.45); }
    .cc-card.r-珍奇 { border-color: rgba(255,196,76,.48) !important; }
    .cc-card.r-珍奇::before { background: linear-gradient(90deg, #ffd25c, rgba(255,210,92,.15)); }
    .cc-card.r-传世 { border-color: rgba(226,120,255,.58) !important; box-shadow: inset 0 0 18px rgba(190,90,255,.14); }
    .cc-card.r-传世::before { background: linear-gradient(90deg, #e278ff, #ffd25c); }
    .cc-card.r-异闻 { border-color: rgba(72,214,198,.58) !important; box-shadow: inset 0 0 16px rgba(72,214,198,.12); }
    .cc-card.r-异闻::before { background: linear-gradient(90deg, #48d6c6, #8ef2f8); }
    .cc-icon { clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); border-radius: 0 !important; font-weight: 900; }
    .cc-eff { display: block; font-size: 11px; color: #9ad4ff; margin-top: 3px; line-height: 1.45; }
    .cc-tag.active-on { background: rgba(78,214,150,.2); color: #86f5c2; border-color: rgba(78,214,150,.45); }
    .cc-tag.set-on { background: rgba(255,196,76,.22); color: #ffd97d; border-color: rgba(255,196,76,.55); }
    .cc-tag.world-on { background: rgba(72,214,198,.2); color: #8ef5eb; border-color: rgba(72,214,198,.55); }

    .du-card { border-radius: 4px !important; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
    .sq-card { border-radius: 4px !important; clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)); }

    /* ── 3.5 全屏时序越界惩罚特效层（电击熔断 / 数据溢出）── */
    #v04-penalty-fx { position: fixed; inset: 0; z-index: 980; display: flex; align-items: center; justify-content: center;
      pointer-events: auto; animation: v04FxFadeIn .12s ease-out both; }
    #v04-penalty-fx.electric {
      background: radial-gradient(circle at 50% 45%, rgba(82,196,255,.32), rgba(18,12,48,.88) 70%);
      box-shadow: inset 0 0 90px rgba(80,220,255,.85), inset 0 0 24px #fff;
      animation: v04ElecShake .38s linear 2; }
    #v04-penalty-fx.overflow {
      background:
        repeating-linear-gradient(0deg, rgba(255,70,90,.09) 0 2px, transparent 2px 6px),
        radial-gradient(circle at 50% 45%, rgba(220,48,68,.26), rgba(14,8,14,.86) 72%);
      box-shadow: inset 0 0 70px rgba(255,76,92,.65); }
    .v04-pfx-card { width: min(460px, 90vw); padding: 20px 24px; text-align: center;
      background: linear-gradient(160deg, rgba(12,18,32,.97), rgba(7,10,18,.98));
      border: 2px solid #5cd4ff; clip-path: polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px);
      box-shadow: 0 20px 60px rgba(0,0,0,.85), 0 0 36px rgba(92,212,255,.45); }
    #v04-penalty-fx.overflow .v04-pfx-card { border-color: #ff6b7a; box-shadow: 0 20px 60px rgba(0,0,0,.85), 0 0 30px rgba(255,90,108,.4); }
    .v04-pfx-tag { font-size: 12px; font-weight: 700; letter-spacing: 2px; color: #7ae8ff; margin-bottom: 6px; }
    #v04-penalty-fx.overflow .v04-pfx-tag { color: #ff8e99; }
    .v04-pfx-main { font-size: 24px; font-weight: 900; color: #fff; letter-spacing: 1px;
      text-shadow: 0 0 18px rgba(100,220,255,.85); margin: 4px 0 10px; }
    #v04-penalty-fx.overflow .v04-pfx-main { color: #ffd6da; text-shadow: 0 0 14px rgba(255,80,96,.7); font-size: 20px; }
    .v04-pfx-sub { font-size: 12.5px; color: #c7d9f0; line-height: 1.65; }
    .v04-pfx-cost { margin-top: 10px; display: inline-block; padding: 3px 12px; border-radius: 3px;
      font-size: 12px; font-weight: 700; background: rgba(255,82,92,.22); border: 1px solid rgba(255,105,115,.6); color: #ffb3ba; }
    @keyframes v04FxFadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes v04ElecShake {
      0%,100% { transform: translate(0,0); }
      20% { transform: translate(-5px, 3px); filter: brightness(1.35); }
      40% { transform: translate(6px, -4px); filter: brightness(1.0); }
      60% { transform: translate(-4px, -2px); filter: brightness(1.4); }
      80% { transform: translate(4px, 3px); filter: brightness(1.05); }
    }

    /* ── 3.6 明日方舟风格蚀刻章解锁横幅 ── */
    #v04-medal-banner { position: fixed; top: calc(var(--bar-h, 48px) + 12px); left: 50%; transform: translateX(-50%);
      z-index: 990; display: flex; align-items: center; gap: 12px; padding: 10px 18px; min-width: 280px; max-width: min(440px, 92vw);
      background: linear-gradient(105deg, rgba(28,34,48,.97), rgba(14,18,28,.98));
      border: 1px solid rgba(255,210,92,.72); border-left: 4px solid #ffd25c;
      clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
      box-shadow: 0 14px 36px rgba(0,0,0,.78), 0 0 22px rgba(255,210,92,.22);
      cursor: pointer; animation: v04MedalSlide .26s cubic-bezier(.22,.8,.32,1) both; }
    @keyframes v04MedalSlide { from { opacity: 0; transform: translate(-50%, -18px); } to { opacity: 1; transform: translate(-50%, 0); } }
    .v04-mb-ico { width: 38px; height: 38px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
      font-size: 18px; font-weight: 900; color: #1a1204;
      background: linear-gradient(135deg, #ffe28a, #d99b26);
      clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); }
    .v04-mb-txt { flex: 1; min-width: 0; }
    .v04-mb-k { font-size: 10px; letter-spacing: 1.5px; color: #ffd97d; font-weight: 700; }
    .v04-mb-nm { font-size: 14px; font-weight: 800; color: #fff; margin: 1px 0; }
    .v04-mb-d { font-size: 11px; color: #b5c6de; line-height: 1.4; }

    /* ── 3.7 全新「出战编组台」（统一主战 + 协战部署面板）── */
    #v04-deploy-ov { position: fixed; inset: 0; z-index: 520; background: rgba(6,9,15,.74); backdrop-filter: blur(6px);
      display: flex; align-items: center; justify-content: center; padding: 14px; }
    #v04-deploy-modal { width: min(860px, 96vw); max-height: min(86vh, 720px); display: flex; flex-direction: column;
      background: linear-gradient(165deg, rgba(16,22,34,.98), rgba(9,13,21,.99));
      border: 1px solid rgba(160,192,238,.42); border-top: 2px solid #ffd25c;
      clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px));
      box-shadow: 0 24px 64px rgba(0,0,0,.86); color: #e8f0fa; overflow: hidden; }
    .dp-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 18px;
      background: linear-gradient(90deg, rgba(255,210,92,.14), transparent 55%);
      border-bottom: 1px solid rgba(145,175,220,.22); }
    .dp-head-t { font-size: 16px; font-weight: 800; letter-spacing: 1px; color: #fff; }
    .dp-head-t small { font-size: 11px; font-weight: 500; color: #9db4d4; margin-left: 8px; letter-spacing: 0; }
    .dp-top { display: grid; grid-template-columns: 1.15fr 1.35fr 1fr; gap: 10px; padding: 12px 16px;
      background: rgba(8,12,20,.72); border-bottom: 1px solid rgba(145,175,220,.18); }
    @media (max-width: 720px) { .dp-top { grid-template-columns: 1fr; } }
    .dp-box { background: rgba(22,30,45,.86); border: 1px solid rgba(140,175,230,.26); border-radius: 4px; padding: 9px 11px; }
    .dp-box.main-seat { border-color: rgba(255,210,92,.55); border-left: 3px solid #ffd25c; }
    .dp-box.ast-seat { border-color: rgba(78,200,255,.45); border-left: 3px solid #5ac8ff; }
    .dp-cap { font-size: 10.5px; font-weight: 700; letter-spacing: 1px; color: #9ab5d8; margin-bottom: 6px;
      display: flex; justify-content: space-between; align-items: center; }
    .dp-box.main-seat .dp-cap { color: #ffd97d; }
    .dp-box.ast-seat .dp-cap { color: #8be0ff; }
    .dp-main-row { display: flex; align-items: center; gap: 10px; }
    .dp-main-row img { width: 48px; height: 48px; border-radius: 4px; object-fit: cover; border: 1px solid rgba(255,210,92,.6); flex-shrink: 0; }
    .dp-ast-slots { display: flex; flex-wrap: wrap; gap: 6px; }
    .dp-ast-chip { display: inline-flex; align-items: center; gap: 6px; padding: 3px 7px 3px 4px; border-radius: 3px;
      background: rgba(46,72,102,.68); border: 1px solid rgba(90,200,255,.45); font-size: 11.5px; color: #e8f4ff; }
    .dp-ast-chip img { width: 26px; height: 26px; border-radius: 3px; object-fit: cover; }
    .dp-ast-chip button { background: none; border: none; color: #ff9c9c; cursor: pointer; font-size: 12px; padding: 0 2px; }
    .dp-ast-empty { display: inline-flex; align-items: center; justify-content: center; height: 34px; padding: 0 10px;
      border: 1px dashed rgba(130,165,215,.35); border-radius: 3px; font-size: 11px; color: #758ba8; }
    .dp-stat-line { display: flex; justify-content: space-between; font-size: 12px; margin: 2px 0; font-variant-numeric: tabular-nums; }
    .dp-stat-line b { color: #ffd875; }
    .dp-grid { flex: 1; overflow-y: auto; padding: 12px 16px; display: grid;
      grid-template-columns: repeat(auto-fill, minmax(242px, 1fr)); gap: 10px; align-content: start; }
    .dp-card { display: flex; flex-direction: column; gap: 6px; padding: 9px 10px; border-radius: 4px;
      background: linear-gradient(150deg, rgba(24,32,48,.94), rgba(14,19,29,.97));
      border: 1px solid rgba(135,168,218,.26); transition: border-color .15s, box-shadow .15s; }
    .dp-card.is-base { border-color: rgba(255,210,92,.78); box-shadow: inset 0 0 18px rgba(255,210,92,.12); }
    .dp-card.is-ast { border-color: rgba(90,200,255,.72); box-shadow: inset 0 0 16px rgba(90,200,255,.10); }
    .dp-card-top { display: flex; align-items: center; gap: 9px; }
    .dp-card-top img { width: 46px; height: 46px; border-radius: 4px; object-fit: cover; border: 1px solid rgba(160,190,235,.35); flex-shrink: 0; }
    .dp-card-nm { font-size: 13.5px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .dp-card-nums { font-size: 11px; color: #a7bddb; font-variant-numeric: tabular-nums; margin-top: 2px; }
    .dp-card-nums b { color: #ffd875; }
    .dp-card-acts { display: flex; gap: 6px; margin-top: 2px; }
    .dp-btn { flex: 1; padding: 4px 6px; border-radius: 3px; font-size: 11px; font-weight: 600; cursor: pointer;
      background: rgba(38,52,76,.85); color: #dce8f8; border: 1px solid rgba(140,175,230,.36); transition: .14s; }
    .dp-btn:hover:not(:disabled) { border-color: #ffd25c; color: #ffd875; }
    .dp-btn.on-base { background: rgba(255,204,76,.22); color: #ffd875; border-color: #ffd25c; cursor: default; }
    .dp-btn.on-ast { background: rgba(78,196,255,.22); color: #8fe4ff; border-color: #5ac8ff; }
    .dp-btn:disabled { opacity: .45; cursor: not-allowed; }
    .dp-foot { display: flex; justify-content: space-between; align-items: center; padding: 10px 18px;
      border-top: 1px solid rgba(145,175,220,.2); background: rgba(8,12,20,.88); font-size: 11.5px; color: #9db4d4; }

    /* ── 3.8 密文板宣告选条（#node-confirm 内）& 收藏品库密文卡/未解锁蚀刻章 ── */
    .nc-cipher-box { background: rgba(14,19,31,.86); border: 1px solid rgba(176,140,245,.34);
      border-left: 2px solid #b88cff; border-radius: 4px; padding: 7px 9px; margin-top: 5px; font-size: 11px; color: #d8d0f5; }
    .nc-cipher-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; font-weight: 700; color: #d6b8ff; }
    .nc-cipher-list { display: flex; flex-wrap: wrap; gap: 5px; }
    .nc-cipher-pill { padding: 3px 8px; border-radius: 3px; font-size: 10.5px; cursor: pointer;
      background: rgba(42,32,68,.78); color: #d8c8ff; border: 1px solid rgba(176,140,245,.36); transition: .14s; }
    .nc-cipher-pill:hover { border-color: #ffd25c; color: #fff; }
    .nc-cipher-pill.on { background: linear-gradient(120deg, rgba(168,108,255,.42), rgba(255,200,90,.24));
      border-color: #ffd25c; color: #fff; font-weight: 700; box-shadow: 0 0 10px rgba(176,120,255,.32); }
    .cc-card.cipher { border-color: rgba(182,130,255,.52) !important; box-shadow: inset 0 0 16px rgba(154,96,255,.14); }
    .cc-card.cipher::before { background: linear-gradient(90deg, #b884ff, #ffd25c); }
    .cc-card.medal-locked { opacity: .52; filter: grayscale(.65); border-style: dashed !important; }
    .nc-assists { cursor: pointer; transition: border-color .15s; }
    .nc-assists:hover { border-color: rgba(255,210,92,.65); }

    /* ── 3.9 战利品配发 · 奇物三选一弹窗（仅由前端分配，点击直入收藏品栏并告知 AI）── */
    #v04-reward-ov { position: fixed; inset: 0; z-index: 540; background: rgba(5,8,14,.78); backdrop-filter: blur(7px);
      display: flex; align-items: center; justify-content: center; padding: 14px; animation: v04FxFadeIn .16s ease-out both; }
    #v04-reward-modal { width: min(820px, 96vw); max-height: min(86vh, 660px); display: flex; flex-direction: column;
      background: linear-gradient(165deg, rgba(18,24,38,.98), rgba(9,13,22,.99));
      border: 1px solid rgba(255,210,92,.58); border-top: 3px solid #ffd25c;
      clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px));
      box-shadow: 0 24px 64px rgba(0,0,0,.86), 0 0 28px rgba(255,210,92,.14); color: #eef4fc; overflow: hidden; }
    .rw-grid { flex: 1; overflow-y: auto; padding: 14px 16px; display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
    @media (max-width: 720px) { .rw-grid { grid-template-columns: 1fr; } }
    .rw-card { display: flex; flex-direction: column; gap: 7px; padding: 13px 13px 12px; border-radius: 4px;
      background: linear-gradient(160deg, rgba(26,34,52,.96), rgba(14,19,30,.98));
      border: 1px solid rgba(140,175,230,.34); cursor: pointer; position: relative;
      transition: transform .16s ease, border-color .16s ease, box-shadow .16s ease; }
    .rw-card:hover { transform: translateY(-3px); border-color: #ffd25c;
      box-shadow: 0 10px 26px rgba(0,0,0,.55), 0 0 16px rgba(255,210,92,.22); }
    .rw-card.r-珍奇 { border-color: rgba(255,196,76,.55); }
    .rw-card.r-传世 { border-color: rgba(226,120,255,.62); box-shadow: inset 0 0 22px rgba(190,90,255,.14); }
    .rw-top { display: flex; align-items: center; gap: 9px; }
    .rw-ico { width: 34px; height: 34px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
      font-weight: 900; color: #161106; background: linear-gradient(135deg, #ffe28a, #d89b26);
      clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); }
    .rw-card.r-传世 .rw-ico { background: linear-gradient(135deg, #ef9eff, #ffd25c); }
    .rw-nm { font-size: 14.5px; font-weight: 800; color: #fff; line-height: 1.25; }
    .rw-desc { font-size: 11.5px; color: #a9bcd6; line-height: 1.5; }
    .rw-eff { font-size: 11.5px; color: #9ad4ff; line-height: 1.55; flex: 1;
      background: rgba(255,255,255,.035); border-left: 2px solid rgba(154,212,255,.55); padding: 5px 8px; border-radius: 2px; }
    .rw-pick { margin-top: 4px; padding: 6px 10px; text-align: center; font-size: 12px; font-weight: 700;
      border-radius: 3px; background: rgba(255,204,76,.18); color: #ffd97d; border: 1px solid rgba(255,204,76,.52); }
    .rw-card:hover .rw-pick { background: #ffd25c; color: #161004; }
    .opt-card.v04-reward-btn { border-left: 3px solid #ffd25c !important; border-color: rgba(255,210,92,.78) !important;
      color: #ffe08a !important; background-image: linear-gradient(105deg, rgba(66,50,18,.96), rgba(22,26,38,.98)) !important; }

    /* ── 4. 立绘精准命中与检视微光 ── */
    .ps-slot.on img.ps-main { pointer-events: auto; cursor: pointer;
      transition: filter .22s ease, transform .22s ease; }
    .ps-slot.on img.ps-main:hover { filter: brightness(1.06) drop-shadow(0 0 12px rgba(255,210,92,.32)); }
    #gal-nobh-toggle.on { border-color: rgba(255,210,92,.78) !important; color: #ffd875 !important;
      background: rgba(68,54,22,.88) !important; box-shadow: 0 0 10px rgba(255,210,92,.22); }

    /* ── 5. 通用战术浮窗底座（立绘检视卡 & 雷达构成明细卡）── */
    .v04-pop { position: fixed; z-index: 485; width: min(342px, 88vw);
      background: linear-gradient(165deg, rgba(13,18,28,.97), rgba(7,10,16,.98));
      border: 1px solid rgba(165,195,240,.42); border-top: 2px solid rgba(255,210,92,.72);
      border-radius: 4px; clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
      padding: 11px 13px; color: #e6edf7; font-size: 12px; line-height: 1.55;
      font-variant-numeric: tabular-nums;
      box-shadow: 0 16px 40px rgba(0,0,0,.78), inset 0 1px 0 rgba(255,255,255,.07);
      backdrop-filter: blur(10px); pointer-events: auto;
      animation: v04PopIn .15s ease-out both; }
    @keyframes v04PopIn { from { opacity: 0; transform: translateY(5px) scale(.98); } to { opacity: 1; transform: none; } }
    .v04-pop-head { display: flex; align-items: center; gap: 9px; padding-bottom: 8px;
      border-bottom: 1px solid rgba(140,170,220,.20); margin-bottom: 7px; }
    .v04-pop-ava { width: 42px; height: 42px; border-radius: 4px; object-fit: cover;
      background: rgba(255,255,255,.05); border: 1px solid rgba(255,210,92,.45); flex-shrink: 0; }
    .v04-pop-title { flex: 1; min-width: 0; }
    .v04-pop-nm { font-size: 14px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .v04-pop-sub { font-size: 11px; color: #9ab0cf; display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin-top: 2px; }
    .v04-badge { display: inline-block; padding: 0 6px; border-radius: 3px; font-size: 10.5px; line-height: 1.55;
      background: rgba(110,145,205,.2); color: #bfd6f8; border: 1px solid rgba(130,165,225,.3); }
    .v04-badge.gold { background: rgba(255,205,82,.18); color: #ffd875; border-color: rgba(255,205,82,.5); }
    .v04-badge.red { background: rgba(235,82,82,.2); color: #ff9c9c; border-color: rgba(235,82,82,.45); }
    .v04-badge.cyan { background: rgba(72,208,216,.18); color: #8ef2f8; border-color: rgba(72,208,216,.45); }
    .v04-tags { display: flex; flex-wrap: wrap; gap: 4px; margin: 5px 0 7px; }
    .v04-tag { display: inline-block; padding: 1px 6px; border-radius: 3px; font-size: 10.5px;
      background: rgba(255,255,255,.06); color: #c7d4e6; border: 1px solid rgba(255,255,255,.12); }
    .v04-tag.brand { background: rgba(255,176,64,.16); color: #ffcc7a; border-color: rgba(255,176,64,.48); }
    .v04-stat-row { display: flex; justify-content: space-between; align-items: center;
      background: rgba(255,255,255,.04); border-left: 2px solid rgba(255,210,92,.55);
      border-radius: 3px; padding: 4px 8px; margin-bottom: 6px; font-size: 11.5px; }
    .v04-stat-row b { color: #ffd875; }
    .v04-ax-row { display: grid; grid-template-columns: 36px 1fr auto; align-items: center; gap: 6px; margin: 3px 0; font-size: 11.5px; }
    .v04-ax-bar { height: 6px; border-radius: 2px; background: rgba(255,255,255,.09); overflow: hidden; position: relative; }
    .v04-ax-bar > i { display: block; height: 100%; background: linear-gradient(90deg, #4daeff, #8ce0ff); }
    .v04-ax-bar.enemy > i { background: linear-gradient(90deg, #e85555, #ff9675); }
    .v04-ax-st { font-size: 10.5px; color: #9ab0cf; white-space: nowrap; }
    .v04-ax-st.win { color: #7ef0c8; }
    .v04-ax-st.crush { color: #ffd875; font-weight: 700; }
    .v04-pop-note { font-size: 11px; color: #a9bad1; border-top: 1px dashed rgba(140,170,220,.22);
      padding-top: 6px; margin-top: 6px; max-height: 62px; overflow: hidden; text-overflow: ellipsis; }
    .v04-pop-acts { display: flex; gap: 6px; margin-top: 8px; }
    .v04-act-btn { flex: 1; padding: 5px 8px; border-radius: 3px; font-size: 11.5px; cursor: pointer;
      background: rgba(46,62,88,.82); color: #e4ecf7; border: 1px solid rgba(140,175,230,.38); transition: .15s; }
    .v04-act-btn:hover { border-color: #ffd25c; color: #ffd875; }
    .v04-act-btn.on { background: rgba(255,202,75,.22); color: #ffd875; border-color: rgba(255,202,75,.65); }
    .v04-pop-close { background: none; border: none; color: #879ab8; font-size: 14px; cursor: pointer; padding: 0 3px; }
    .v04-pop-close:hover { color: #fff; }

    /* ── 6. 雷达构成明细表 ── */
    .v04-bd-tbl { width: 100%; border-collapse: collapse; font-size: 11px; margin: 4px 0 6px; font-variant-numeric: tabular-nums; }
    .v04-bd-tbl th, .v04-bd-tbl td { padding: 2.5px 4px; text-align: right; border-bottom: 1px solid rgba(255,255,255,.06); }
    .v04-bd-tbl th:first-child, .v04-bd-tbl td:first-child { text-align: left; color: #9fb2cc; }
    .v04-bd-tbl th { color: #8fd4ff; font-weight: 600; }
    .v04-bd-tbl tr.tot td { color: #ffd875; font-weight: 700; border-top: 1px solid rgba(255,210,92,.4); border-bottom: none; }

    /* ── 7. 作战底部「三轴战术情报 & 强袭注入」无缝条 ── */
    #tactical-bar { display: none; align-items: center; flex-wrap: wrap; gap: 5px;
      padding: 5px 14px; background: rgba(8,11,17,.96); border-top: 1px solid rgba(155,180,220,.16);
      font-size: 11.5px; color: #b5c6de; font-variant-numeric: tabular-nums; }
    #tactical-bar.on { display: flex; }
    .tb-cap { color: #90a6c6; font-size: 10.5px; letter-spacing: .6px; margin-right: 2px; }
    .tb-pill { padding: 2px 9px; border-radius: 3px; cursor: pointer; font-size: 11px;
      background: rgba(28,37,54,.84); color: #cbd8ea; border: 1px solid rgba(130,160,210,.28);
      transition: .14s; display: inline-flex; align-items: center; gap: 4px; }
    .tb-pill:hover { border-color: rgba(255,210,92,.65); color: #fff; }
    .tb-pill.active { background: rgba(74,158,255,.26); color: #a8e8ff; border-color: #6cc4ff; font-weight: 700;
      box-shadow: inset 0 0 0 1px rgba(108,196,255,.35); }
    .tb-pill.win { border-color: rgba(110,235,190,.4); }
    .tb-pill.win i { color: #7ef0c8; font-style: normal; font-size: 10px; font-weight: 600; }
    .tb-pill.crush { border-color: rgba(255,210,92,.5); }
    .tb-pill.crush i { color: #ffd875; font-style: normal; font-size: 10px; font-weight: 700; }
    .tb-pill.overdrive { margin-left: auto; background: rgba(84,32,46,.82); border-color: rgba(255,120,120,.42); color: #ffc0c0; }
    .tb-pill.overdrive.can-clutch { border-color: #ff9c54; color: #ffe49c;
      animation: v04Clutch 1.6s ease-in-out infinite; }
    @keyframes v04Clutch { 0%,100% { box-shadow: 0 0 6px rgba(255,156,84,.25); } 50% { box-shadow: 0 0 14px rgba(255,180,84,.62); } }
    .tb-pill.overdrive.active { background: rgba(225,68,68,.36); border-color: #ff7a7a; color: #ffe8a3;
      box-shadow: 0 0 12px rgba(255,90,90,.4); animation: none; }
    /* 手机/窄屏触控优化：取消对鼠标悬停的依赖，保证触控热区舒适 */
    #tactical-bar .tb-pill {font-size:12px;min-height:30px;line-height:1.3;}
    #tactical-bar .tb-pill i {font-style:normal;font-size:11px}
    #tactical-bar .tb-pill.active {outline:2px solid #8bd3ff; outline-offset:1px}
    #tactical-bar .tb-pill.crush i {color:#ffdb83}
    #tactical-bar .tb-pill.win i {color:#86eac5}
    @media (max-width: 760px) {
      #tactical-bar { padding: 6px 10px; gap: 6px; }
      .tb-pill { padding: 5px 10px; font-size: 11.5px; min-height: 28px; }
      .tb-pill.overdrive { margin-left: 0; }
      #v04-deploy-ov, #v04-reward-ov { padding: 8px; }
      .dp-btn, .nc-shift-btn, .nc-cipher-pill { min-height: 32px; padding: 6px 8px; }
    }

    /* ── 8. 地图确认栏「所知」纪元观测、奇物共鸣与时序拨动 ── */
    .nc-era-box { background: rgba(12,17,27,.82); border: 1px solid rgba(140,175,230,.28);
      border-left: 2px solid rgba(var(--nc-accent), .65);
      border-radius: 4px; padding: 8px 10px; margin-top: 4px; font-size: 11.5px; color: #d4e0f0;
      font-variant-numeric: tabular-nums; }
    .nc-era-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
    .nc-era-yr { font-weight: 700; color: #ffd875; font-size: 12.5px; }
    .nc-era-tag { font-size: 10.5px; color: #96b4dc; }
    .nc-era-traits { font-size: 11px; color: #9fd8ff; margin-top: 3px; }
    .nc-era-axes { font-size: 11px; color: #b6c8e0; margin-top: 4px; }
    .nc-era-axes b { color: #fff; }
    .nc-era-hit { margin-top: 4px; padding: 2px 6px; border-radius: 3px; font-size: 10.5px;
      background: rgba(255,208,90,.14); border: 1px solid rgba(255,208,90,.38); color: #ffe08a; }
    .nc-shift-row { display: flex; gap: 6px; margin-top: 7px; }
    .nc-shift-btn { flex: 1; padding: 4px 6px; border-radius: 3px; font-size: 11px; cursor: pointer;
      background: rgba(38,52,76,.86); color: #dce7f7; border: 1px solid rgba(140,175,230,.34); transition: .15s; }
    .nc-shift-btn:hover:not(:disabled) { border-color: #ffd25c; color: #ffd875; }
    .nc-shift-btn:disabled { opacity: .38; cursor: not-allowed; }
    .nc-assists { display: flex; align-items: center; gap: 5px; margin-top: 4px; padding: 5px 7px;
      background: rgba(255,255,255,.04); border: 1px solid rgba(140,170,220,.18); border-radius: 4px; font-size: 11px; color: #a7b9d1; }
    .nc-assists img { width: 22px; height: 22px; border-radius: 3px; object-fit: cover; border: 1px solid rgba(255,210,92,.45); }

    .du-assist-mark { position: absolute; top: 26px; left: 6px; z-index: 3;
      padding: 1px 6px; border-radius: 2px; font-size: 10px; font-weight: 700;
      background: rgba(72,188,255,.92); color: #06101c; box-shadow: 0 2px 6px rgba(0,0,0,.45); }
    .du-base-mark { position: absolute; top: 26px; left: 6px; z-index: 3;
      padding: 1px 6px; border-radius: 2px; font-size: 10px; font-weight: 700;
      background: rgba(255,206,84,.94); color: #1a1204; box-shadow: 0 2px 6px rgba(0,0,0,.45); }
    .du-traits-mini { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 3px; }
    .du-traits-mini em { font-style: normal; font-size: 10px; padding: 0 5px; border-radius: 2px;
      background: rgba(140,175,230,.16); color: #b9d0f0; }
  `;

  function installV04Enhancements() {
    // ── 1. 扩展 PortraitStage：给立绘槽绑定悬停/点击战术检视浮窗 ──
    const origSetSlot = PortraitStage._setSlot.bind(PortraitStage);
    PortraitStage._setSlot = function (slotEl, entry, lit) {
      origSetSlot(slotEl, entry, lit);
      if (!slotEl) return;
      const img = slotEl.querySelector('img.ps-main') || slotEl.querySelector('img');
      if (!img) return;
      if (!entry || !entry.key) {
        img.onmouseenter = null;
        img.onmouseleave = null;
        img.onclick = null;
        return;
      }
      const roleKey = entry.key;
      img.onmouseenter = () => {
        try {
          if (this.win && this.win.matchMedia && this.win.matchMedia('(hover: hover)').matches) {
            Router._showPortraitInspect(roleKey, slotEl, false);
          }
        } catch (e) {}
      };
      img.onmouseleave = () => {
        try { Router._scheduleHideInspect(220); } catch (e) {}
      };
      img.onclick = (ev) => {
        ev.stopPropagation();
        try { Router._showPortraitInspect(roleKey, slotEl, true); } catch (e) {}
      };
    };

    // ── 2. 注入 CSS 与战术输入栏钩子 ──
    let switching=false;
    Router._paintErosionMode=function(){
      const doc=this.win.document, on=!!erosionMode;
      for(const b of doc.querySelectorAll('#gal-nobh-toggle,#dex-nobh-toggle')){
        b.disabled=switching;
        b.classList.toggle('on',on);
        b.textContent=(b.id==='dex-nobh-toggle'?'侵蚀 · ':'')+(on?'无洞':'黑洞');
        b.title=on?'切回原版立绘与叙事':'切换无黑洞版立绘与催眠叙事';
        b.setAttribute('aria-label',b.title);
        b.setAttribute('aria-pressed',String(on));
        b.onclick=ev=>{ev.stopPropagation();this._syncErosionMode(true);};
      }
      // 只换图片地址，不重画图鉴或改变解锁标记、滚动位置。
      const detail=doc.getElementById('dex-detail');
      for(const img of detail?.querySelectorAll('img[data-erosion]')||[]){
        const original=img.dataset.erosion;
        const alt=resolveV04NoBhUrl(this.win,{base:detail.dataset.base,bucket:img.dataset.bucket,suffix:'b',url:original});
        const target=alt||original;
        if(img.getAttribute('src')===target)continue;
        img.onerror=()=>{img.onerror=null;if(alt)img.src=original;};
        img.src=target;
      }
    };
    Router._syncErosionMode=async function(toggle=false){
      if(switching)return;
      switching=true;
      this._paintErosionMode();
      try{
        const current=toggle&&erosionMode===undefined?await erosionBook():erosionMode;
        erosionMode=await erosionBook(toggle?!current:undefined);
        PortraitStage.refresh(this.win);
        if(toggle)this._toast(erosionMode?'侵蚀 · 催眠暗示':'侵蚀 · 原版');
      }catch(err){
        console.warn('[0.4a] 侵蚀设定同步失败',err);
        if(toggle)this._toast('切换失败，请检查 0.4a 主世界书和酒馆助手');
      }finally{
        switching=false;
        this._paintErosionMode();
      }
    };

    const origRenderBaseUI = Router.renderBaseUI.bind(Router);
    Router.renderBaseUI = function () {
      origRenderBaseUI();
      try {
        const doc = this.win.document;
        if (!doc.getElementById('v04-style')) {
          const st = doc.createElement('style');
          st.id = 'v04-style';
          st.textContent = V04_CSS;
          doc.head.appendChild(st);
        }
        // 在聊天框左上角「看画工具」追加「侵蚀无黑洞」开关按钮（仅切换 b 阶段，自由/活化不变）
        const cgTools = doc.getElementById('gal-cg-tools');
        if (cgTools && !doc.getElementById('gal-nobh-toggle')) {
          const nbBtn = doc.createElement('button');
          nbBtn.id = 'gal-nobh-toggle';
          nbBtn.type = 'button';
          nbBtn.className = 'gal-cg-btn';
          cgTools.appendChild(nbBtn);
        }
        this._syncErosionMode();
        // 在 #chat-input-area 前插入作战战术选轴&强袭胶囊栏
        const area = doc.getElementById('chat-input-area');
        if (area && area.parentNode && !doc.getElementById('tactical-bar')) {
          const bar = doc.createElement('div');
          bar.id = 'tactical-bar';
          area.parentNode.insertBefore(bar, area);
        }
        // 点空白处关闭检视浮窗 + 右侧选项与自由定向轴双向互斥（捕获阶段监听，不受 opt-card stopPropagation 影响）
        if (!doc.body.dataset.v04ClickBound) {
          doc.body.dataset.v04ClickBound = '1';
          doc.addEventListener('click', (e) => {
            const t = e.target;
            if (t && t.closest) {
              const optCard = t.closest('#option-rail .opt-card:not([data-reward-card]):not([data-leave-card])');
              if (optCard && this._v04ChosenAxis) {
                this._v04ChosenAxis = '';
                this._refreshTacticalBar();
              }
            }
          }, true);
          doc.addEventListener('click', (e) => {
            const t = e.target;
            if (t && t.closest && t.closest('#ps-inspect-pop, #radar-bd-pop, .ps-slot img.ps-main, #radar-panel')) return;
            this._hideAllV04Pops();
          });
        }
        // 实时测量输入区与战术条总高度，驱动 --dock-h，使 #gal-box 底边与输入区顶边 0px 严丝合缝
        if (area && typeof this.win.ResizeObserver === 'function' && !this._v04DockObs) {
          this._v04DockObs = new this.win.ResizeObserver(() => this._syncBottomDock());
          this._v04DockObs.observe(area);
          const tbEl = doc.getElementById('tactical-bar');
          if (tbEl) this._v04DockObs.observe(tbEl);
        }
        if (this.win.addEventListener && !doc.body.dataset.v04ResizeBound) {
          doc.body.dataset.v04ResizeBound = '1';
          this.win.addEventListener('resize', () => this._syncBottomDock());
        }
        this._refreshTacticalBar();
        this._syncBottomDock();
      } catch (e) {}
    };

    // ── 3. 覆盖与扩展 Router 核心方法 ──
    const origSetBaseOperator = Router._setBaseOperator ? Router._setBaseOperator.bind(Router) : null;
    const origRefreshStats = Router.refreshStats ? Router.refreshStats.bind(Router) : null;
    const origEnsureLeaveCard = Router._ensureLeaveCard ? Router._ensureLeaveCard.bind(Router) : null;
    const origUpdateNodeLeaveGate = Router._updateNodeLeaveGate ? Router._updateNodeLeaveGate.bind(Router) : null;
    const origExtractBodyAndOptions = Router._extractBodyAndOptions ? Router._extractBodyAndOptions.bind(Router) : null;

    Object.assign(Router, {
      /** 容错覆写：若 AI 把「【选项】」或编号选项写到 </game> / </content> 外面（变量更新指令之前），自动向壳外补捞 */
      _extractBodyAndOptions(raw) {
        const res = origExtractBodyAndOptions ? origExtractBodyAndOptions(raw) : { body: '', items: [], channel: '' };
        try {
          if (res && (!res.items || !res.items.length)) {
            const noThink = this._stripThinkingBlocks(String(raw == null ? '' : raw)).text;
            const cutA = this._cutLegacyOptions(noThink);
            const src = String(cutA.text || '');
            // 寻找最后一个 </game> 或 </content> 的闭合位置
            const closeRe = /<\/(?:game|content)\s*>/gi;
            let lastEnd = -1;
            let cm;
            while ((cm = closeRe.exec(src)) !== null) {
              lastEnd = cm.index + cm[0].length;
            }
            if (lastEnd >= 0 && lastEnd < src.length) {
              let tail = src.slice(lastEnd);
              // 截断变量更新、摘要与旁白区块，只保留壳外到变量更新之前的纯净区域
              let cutIdx = tail.length;
              ['<updatevariable', '<jsonpatch', '<summary', '<comment', '<background', '```json', '```yaml'].forEach((needle) => {
                const idxs = this._findAllCI(tail, needle);
                if (idxs.length && idxs[0] < cutIdx) cutIdx = idxs[0];
              });
              tail = tail.slice(0, cutIdx).trim();
              if (tail) {
                const cutB = this._cutMarkerOptions(tail);
                if (cutB.block != null) {
                  const its = this._parseOptionLines(cutB.block, true);
                  if (its.length) return { body: res.body, items: its, channel: 'marker_outer' };
                }
                const cutC = this._cutNumberedTail(tail);
                if (cutC.block != null) {
                  const its = this._parseOptionLines(cutC.block, false);
                  if (its.length) return { body: res.body, items: its, channel: 'numbered_outer' };
                }
              }
            }
          }
        } catch (e) {}
        return res;
      },
      _v04ChosenAxis: '',
      _v04Overdrive: false,
      _v04InspectTimer: null,
      _v04NodePreviews: {}, // key -> { preset, year, allCarried, wouldBeName, hiddenEv }
      _v04ManualUnassigned: new Set(), // 玩家主动撤下的协战键，自动补位时予以尊重
      _v04RosterChangedInNode: false,  // 战斗中途调配过主战/协战 → 下轮强制附带最新实算覆盖旧报
      _v04PendingRelicNote: '',        // 玩家在战利品三选一中选完奇物后，待附带告知 AI 的说明
      _v04RewardShownKey: '',          // 本节点是否已自动弹出过一次奇物三选一
      _v04NodeRelicOffers: [],         // 内存兜底保存本节点预抽的 3 件候选奇物，防止 MVU 缺失时无法弹窗

      /** 返回敌方最低抗性轴名（用于图鉴 1 级渐进情报「弱点提示」） */
      _weakestAxisOf(poll) {
        const p = poll || {};
        let best = '未来';
        let minV = Number(p.未来);
        if (!isFinite(minV)) minV = 999;
        ['过往', '现实'].forEach((ax) => {
          const val = Number(p[ax]);
          if (isFinite(val) && val < minV) { minV = val; best = ax; }
        });
        return best;
      },

      /** 覆写进节点数值叠加浮窗：若 message_id:-1 尚未同步 $切片 则直接回退 State.currentNodeData，彻底根治「敌方档案缺失」误报 */
      _showNodeStackOverlay() {
        if (State.loadingActive) { State.pendingStack = true; return; }
        try {
          const v = readVars(this.win);
          const ni = v['$切片'] || {};
          const ndVar = (ni.$nodeData && typeof ni.$nodeData === 'object') ? ni.$nodeData : null;
          const ndMem = (State.currentNodeData && typeof State.currentNodeData === 'object') ? State.currentNodeData : null;
          const nd = (ndVar && (ndVar.preset || ndVar.type)) ? ndVar : (ndMem || {});
          const type = nd.type || State.nodeType || '';
          const combat = COMBAT_NODE_TYPES.indexOf(type) >= 0;

          const enemyName = String(ni.$当前敌方 || (nd.encounter && nd.encounter.name) || (nd.preset && nd.preset.name) || '');
          let enemy = null;
          const card = enemyName ? (v['敌方库'] || {})[enemyName] : null;
          const fallbackPreset = nd.preset || (ndMem && ndMem.preset) || null;
          if (card && card.量化 != null) {
            enemy = { name: enemyName, 量化: card.量化, 痴愚: card.痴愚, 污染: card.污染 || {}, fromCard: true, rec: card };
          } else if (fallbackPreset) {
            const p = fallbackPreset;
            enemy = { name: p.name || enemyName, 量化: p.quant, 痴愚: p.folly, 污染: { 未来: p.axes[0], 过往: p.axes[1], 现实: p.axes[2] }, fromCard: false, rec: {} };
          }

          const calc = computeV04PoolAndBattle(v, {
            yearOverride: Number(ni.$当前时间点) || undefined,
            enemyOverride: enemy || undefined,
          });
          const year = calc.year;
          const t = calc.nodeAxes;
          const applied = calc.applied || [];
          const doc = this.win.document;
          const chronUp = doc.getElementById('chron-overlay');
          if (chronUp) chronUp.remove();
          const old = doc.getElementById('stack-overlay');
          if (old) old.remove();
          const el = doc.createElement('div');
          el.id = 'stack-overlay';
          el.className = 'stack-overlay';
          let i = 0;
          const rowDelay = () => (0.28 + i * 0.18).toFixed(2);
          const rowsHtml = [];
          rowsHtml.push('<div class="stack-row" style="animation-delay:' + rowDelay() + 's">节点年份：<b>' + year + '</b></div>'); i++;
          if (applied.length) {
            applied.slice(0, 4).forEach((a) => {
              const nm = a.名 || a.name || '';
              const tp = a.类型 || a.axis || '';
              const rawVal = a.值 != null ? a.值 : a.delta;
              const valStr = rawVal != null && rawVal !== '' ? (' <b>' + this._esc(typeof rawVal === 'number' ? ((rawVal >= 0 ? '+' : '') + this._num(rawVal)) : String(rawVal)) + '</b>') : '';
              rowsHtml.push('<div class="stack-row" style="animation-delay:' + rowDelay() + 's">' + this._esc(tp) + ' · ' + this._esc(nm) + valStr + '</div>'); i++;
            });
          } else {
            rowsHtml.push('<div class="stack-row" style="animation-delay:' + rowDelay() + 's">本节点无额外纪元叠加</div>'); i++;
          }
          rowsHtml.push('<div class="stack-row" style="animation-delay:' + rowDelay() + 's">我方三轴：未来 <b>' + this._num(t.未来) + '</b> / 过往 <b>' + this._num(t.过往) + '</b> / 现实 <b>' + this._num(t.现实) + '</b>　去量化 <b>' + this._num(calc.deq) + '</b></div>'); i++;
          if (combat && calc.enemy && calc.battle) {
            const ce = calc.enemy;
            const bt = calc.battle;
            const intel = getEnemyIntelLevel(this.win, v, ce.name || enemyName);
            if (intel >= 2) {
              rowsHtml.push('<div class="stack-row" style="animation-delay:' + rowDelay() + 's">敌方「' + this._esc(ce.name || enemyName) + '」：量化 <b>' + this._num(ce.rawQuant) + '</b> · 痴愚 <b>' + this._num(ce.rawFolly) + '</b> · 抗性 <b>' + this._num(ce.effPoll.未来) + '</b>/<b>' + this._num(ce.effPoll.过往) + '</b>/<b>' + this._num(ce.effPoll.现实) + '</b></div>'); i++;
              const adv = !bt.advantage ? '未破防' : (bt.crushAxes && bt.crushAxes.length) ? ('超额 ' + bt.crushAxes.join('/')) : ((bt.winAxes && bt.winAxes.length) ? ('破防 ' + bt.winAxes.join('/')) : '无优势轴');
              rowsHtml.push('<div class="stack-row" style="animation-delay:' + rowDelay() + 's">' + this._esc(adv) + '　判定：<b>' + this._esc(bt.verdict) + '</b></div>'); i++;
            } else if (intel === 1) {
              const wk = this._weakestAxisOf(ce.effPoll);
              rowsHtml.push('<div class="stack-row" style="animation-delay:' + rowDelay() + 's">敌方「' + this._esc(ce.name || enemyName) + '」：量化 <b>' + this._num(ce.rawQuant) + '</b> · 痴愚 <b>' + this._num(ce.rawFolly) + '</b> · 弱点 <b>' + wk + '轴</b></div>'); i++;
            } else {
              rowsHtml.push('<div class="stack-row" style="animation-delay:' + rowDelay() + 's">敌方「' + this._esc(ce.name || enemyName) + '」：量化 <b>' + this._num(ce.rawQuant) + '</b> · 痴愚 <b>' + this._num(ce.rawFolly) + '</b> · 三轴未知</div>'); i++;
            }
          }
          el.innerHTML = '<div class="stack-box">'
            + '<div class="stack-title stack-row" style="animation-delay:.06s">进入「' + this._esc(type || '节点') + '」</div>'
            + (combat && !enemy && !nd.已通关 ? '<div class="stack-row" style="animation-delay:.2s;color:#ffb4a0">敌方档案缺失</div>' : '')
            + (nd.已通关 ? '<div class="stack-row" style="animation-delay:.2s">本节点已通关　<b>无遭遇目标</b></div>' : '')
            + rowsHtml.join('')
            + '</div>';
          doc.body.appendChild(el);
          setTimeout(() => { const n = doc.getElementById('stack-overlay'); if (n) n.classList.add('hide'); }, 3600);
          setTimeout(() => { const n = doc.getElementById('stack-overlay'); if (n) n.remove(); }, 4300);
        } catch (e) {}
      },

      /** 当前节点是否有待领取的战利品奇物（仅作战类胜后配发；即使 $候选奇物 丢失也兜底放行） */
      _hasUnclaimedCombatReward() {
        try {
          if (State.currentStatus !== 'event_node' || this._replayOn()) return false;
          if (!this._nodeCanLeave()) return false;
          const v = readVars(this.win);
          const sl = v['$切片'] || {};
          if (sl.$已领奇物 === true) return false;
          const nd = (sl.$nodeData && typeof sl.$nodeData === 'object') ? sl.$nodeData : (State.currentNodeData || {});
          const type = String(nd.type || State.nodeType || '');
          if (COMBAT_NODE_TYPES.indexOf(type) < 0 || nd.已通关) return false;
          if (type !== '险路恶敌' && !sorties(v).quota) return false;
          return true;
        } catch (e) { return false; }
      },

      /** 打开「战利品配发 · 奇物三选一」弹窗（三级兜底：变量 $候选奇物 → 内存缓存 → 现场重抽） */
      _openRelicRewardModal(fromLeaveAttempt) {
        try {
          const doc = this.win && this.win.document;
          if (!doc || !doc.body) return;
          const old = doc.getElementById('v04-reward-ov');
          if (old) old.remove();
          const v = readVars(this.win);
          const sl = v['$切片'] || {};
          const nd = (sl.$nodeData && typeof sl.$nodeData === 'object') ? sl.$nodeData : (State.currentNodeData || {});
          const type = String(nd.type || State.nodeType || '');
          let offers = (Array.isArray(sl.$候选奇物) ? sl.$候选奇物 : []).filter(Boolean).slice(0, 3);
          if (!offers.length && Array.isArray(this._v04NodeRelicOffers) && this._v04NodeRelicOffers.length) {
            offers = this._v04NodeRelicOffers.slice(0, 3);
          }
          if (!offers.length) {
            const offerTier = (type === '险路恶敌' || type === '紧急作战') ? 'elite' : 'normal';
            const rolled = rollRelicOffers(v, 3, offerTier);
            offers = rolled.map((r) => r.name);
            this._v04NodeRelicOffers = offers.slice();
            if (offers.length) {
              writeVars(this.win, (d) => {
                const s = d['$切片'] = d['$切片'] || {};
                s.$候选奇物 = offers.slice();
              });
            }
          }
          if (!offers.length) {
            if (fromLeaveAttempt) this._leaveNode();
            return;
          }
          const cds = v['收藏品'] || {};
          const cardsHTML = offers.map((nm) => {
            const def = getRelicDef(nm) || { 稀有度: '妙想', 描述: '', 效果: '' };
            const rCls = 'r-' + (def.稀有度 || '妙想');
            let setHint = '';
            if (def.套装 === '家电联姻') {
              const other = nm === '滚筒洗衣机' ? '大功率吹风机' : '滚筒洗衣机';
              setHint = hasRelicInBag(cds, other) ? '<span class="v04-badge gold">★ 立即凑齐 家电联姻 2/2</span>' : '<span class="v04-badge">套装 家电联姻 1/2</span>';
            } else if (def.套装 === '王权绝境') {
              const other = nm === '诸王的冠冕' ? '国王的新枪' : '诸王的冠冕';
              setHint = hasRelicInBag(cds, other) ? '<span class="v04-badge gold">★ 立即凑齐 王权绝境 2/2</span>' : '<span class="v04-badge">套装 王权绝境 1/2</span>';
            } else if (def.套装 === '行政规训') {
              const other = nm === '移动城市违停罚单' ? '人事部保密协议复印件' : '移动城市违停罚单';
              setHint = hasRelicInBag(cds, other) ? '<span class="v04-badge gold">★ 立即凑齐 行政规训 2/2</span>' : '<span class="v04-badge">套装 行政规训 1/2</span>';
            }
            return '<div class="rw-card ' + rCls + '" data-rw-nm="' + this._esc(nm) + '">'
              + '<div class="rw-top"><span class="rw-ico">◆</span><div>'
              + '<div class="rw-nm">' + this._esc(nm) + '</div>'
              + '<div style="margin-top:2px;display:flex;gap:4px;flex-wrap:wrap">'
              + '<span class="v04-badge">' + this._esc(def.稀有度 || '妙想') + '</span>' + setHint
              + '</div></div></div>'
              + (def.描述 ? '<div class="rw-desc">' + this._esc(def.描述) + '</div>' : '')
              + '<div class="rw-eff">' + this._esc(def.效果 || '无额外规则词条') + '</div>'
              + '<div class="rw-pick">点击领取</div>'
              + '</div>';
          }).join('');

          const ov = doc.createElement('div');
          ov.id = 'v04-reward-ov';
          ov.innerHTML = '<div id="v04-reward-modal">'
            + '<div class="dp-head"><div class="dp-head-t">◆ 战利品配发 <small>择一收纳</small></div>'
            + '<button type="button" class="v04-pop-close" id="rw-x" style="font-size:18px">✕</button></div>'
            + '<div class="rw-grid ds-scroll">' + cardsHTML + '</div>'
            + '<div class="dp-foot">'
            + '<span></span>'
            + '<button type="button" class="mini-btn gray" id="rw-skip">' + (fromLeaveAttempt ? '放弃并离开' : '稍后领取') + '</button>'
            + '</div></div>';
          doc.body.appendChild(ov);

          const closeOv = () => { if (ov.parentNode) ov.remove(); };
          const xBtn = ov.querySelector('#rw-x');
          const sBtn = ov.querySelector('#rw-skip');
          if (xBtn) xBtn.onclick = closeOv;
          if (sBtn) sBtn.onclick = () => {
            closeOv();
            if (fromLeaveAttempt) {
              writeVars(this.win, (d) => { if (d['$切片']) d['$切片'].$已领奇物 = true; });
              this._leaveNode();
            } else {
              this._ensureLeaveCard();
            }
          };
          ov.querySelectorAll('[data-rw-nm]').forEach((card) => {
            card.onclick = () => {
              const nm = card.getAttribute('data-rw-nm');
              closeOv();
              this._claimRelicReward(nm);
              if (fromLeaveAttempt) this._leaveNode();
            };
          });
        } catch (e) {}
      },

      /** 领取战利品奇物：前端直接写变量 + 标记已领 + 生成通顺中文通知待发给 AI */
      _claimRelicReward(nm) {
        if (!nm) return;
        const def = getRelicDef(nm) || { 描述: '', 效果: '' };
        const layer = Math.max(1, Number((readVars(this.win)['_探索进程'] || {}).$当前层数) || State.currentLayer || 1);
        writeVars(this.win, (d) => {
          const cds = d['收藏品'] = (d['收藏品'] && typeof d['收藏品'] === 'object') ? d['收藏品'] : {};
          const ld = d['$收藏品获得层'] = (d['$收藏品获得层'] && typeof d['$收藏品获得层'] === 'object') ? d['$收藏品获得层'] : {};
          const entry = { 描述: def.描述 || '', 类型: def.year ? '年份对撞' : '三维固定' };
          if (def.year) { entry.年份 = def.year; entry.值 = def.yearVal; }
          else if (def.flat) { entry.三维 = { 未来: def.flat.未来 || 0, 过往: def.flat.过往 || 0, 现实: def.flat.现实 || 0 }; }
          cds[nm] = entry;
          if (ld[nm] == null) ld[nm] = layer;
          const sl = d['$切片'] = d['$切片'] || {};
          sl.$已领奇物 = true;
        });
        this._v04PendingRelicNote = '战利品配发完成：你刚刚选择了收藏品「' + nm + '」（'
          + (def.描述 ? (def.描述 + '；') : '')
          + '效果：' + (def.效果 || '无额外词条') + '）。'
          + '该收藏品已由系统直接存入你的收藏品栏并生效，无需再向收藏品变量中重复写入。';
        this._recomputeLongPool();
        this._syncHiddenFlags();
        this.refreshStats();
        this._ensureLeaveCard();
        this._toast('已获得收藏品「' + nm + '」');
      },

      /** 扩展离开卡挂载：若战斗已胜利且奇物尚未领取，自动补一张「◆ 领取战利品奇物」按钮并首次自动弹出三选一 */
      _ensureLeaveCard() {
        if (origEnsureLeaveCard) origEnsureLeaveCard();
        try {
          const doc = this.win && this.win.document;
          const rail = doc && doc.getElementById('option-rail');
          const oldBtn = doc && doc.querySelector('[data-reward-card]');
          if (!this._hasUnclaimedCombatReward()) {
            if (oldBtn) oldBtn.remove();
            return;
          }
          if (rail && !oldBtn) {
            const b = doc.createElement('button');
            b.className = 'opt-card v04-reward-btn';
            b.setAttribute('data-reward-card', '1');
            b.innerHTML = '◆ 领取战利品奇物（3选1）';
            b.onclick = (e) => { e.stopPropagation(); this._openRelicRewardModal(false); };
            const leaveBtn = rail.querySelector('[data-leave-card]');
            if (leaveBtn) rail.insertBefore(b, leaveBtn);
            else rail.appendChild(b);
          }
          // 无论由 _updateNodeLeaveGate 还是 _ensureLeaveCard 触发通关，都确保首次自动弹出三选一
          const v = readVars(this.win);
          const nd = ((v['$切片'] || {}).$nodeData) || State.currentNodeData || {};
          const rKey = String(nd.节点编号 || '') + '|' + String(nd.type || '');
          if (rKey && this._v04RewardShownKey !== rKey) {
            this._v04RewardShownKey = rKey;
            setTimeout(() => {
              if (this._hasUnclaimedCombatReward()) this._openRelicRewardModal(false);
            }, 350);
          }
        } catch (e) {}
      },

      _clashEnded() {
        // 偶遇允许随时离场，不能据此推断已经交战。
        return this._isUnexpectedNode() ? this._mainTargetRecruited(State.currentNodeData) : this._nodeCanLeave();
      },

      _syncClash() {
        if(State.currentStatus!=='event_node'||this._replayOn())return;
        const v=readVars(this.win), sl=v.$切片||{};
        if(!COMBAT_NODE_TYPES.includes(sl.$nodeData?.type||State.nodeType)&&!sl.$出战?.length)return;
        const reply=v.行动?.干涉轴;
        // 只补记未被本地识别的实际行动，绝不追扣强袭或改写已有结果。
        if(!sl.$交锋轴 && [...RECRUIT_AXES,'直战'].includes(reply)){
          const bt=computeV04PoolAndBattle(v,{chosenAxis:reply}).battle;
          writeVars(this.win,d=>{
            if(d.$切片.$交锋轴)return;
            d.$切片.$交锋轴=reply;
            d.$切片.$强袭=false;
            d.$切片.$破防档=bt?.breakTier||0;
          });
          if(bt?.breakTier===2)this._grantMedal('超额崩坏大师');
        }
        const now=readVars(this.win), ax=now.$切片?.$交锋轴;
        if(!ax&&!this._clashEnded())return;
        this._v04ChosenAxis=''; this._v04Overdrive=false;
        this.win.document.querySelectorAll('#option-rail [data-clash]').forEach(b=>b.remove());
        this._refreshTacticalBar();
        const k=recruitKey(now);
        if(k){
          writeVars(this.win,d=>{applySpecialty(d);});
          this._toast(cleanName(k)+' 入队 · 出战时全队'+ax+' +5');
        }
      },

      _updateNodeLeaveGate() {
        this._syncClash();
        if (origUpdateNodeLeaveGate) origUpdateNodeLeaveGate();
        try {
          if (this._hasUnclaimedCombatReward()) {
            const v = readVars(this.win);
            const nd = ((v['$切片'] || {}).$nodeData) || State.currentNodeData || {};
            const rKey = String(nd.节点编号 || '') + '|' + String(nd.type || '');
            if (rKey && this._v04RewardShownKey !== rKey) {
              this._v04RewardShownKey = rKey;
              setTimeout(() => {
                if (this._hasUnclaimedCombatReward()) this._openRelicRewardModal(false);
              }, 350);
            }
          }
        } catch (e) {}
      },

      /** 实时同步底部输入区高度到 CSS 变量 --dock-h，彻底消除聊天框与输入框之间的缝隙 */
      _syncBottomDock() {
        try {
          const doc = this.win && this.win.document;
          if (!doc || !doc.documentElement) return;
          const compactHidden = doc.body.classList.contains('ui-compact') && !doc.body.classList.contains('in-chat-left');
          if (compactHidden) {
            doc.documentElement.style.setProperty('--dock-h', '0px');
            return;
          }
          const area = doc.getElementById('chat-input-area');
          const tbar = doc.getElementById('tactical-bar');
          const ah = area ? Math.round(area.getBoundingClientRect().height || area.offsetHeight || 0) : 0;
          const th = (tbar && tbar.classList.contains('on')) ? Math.round(tbar.getBoundingClientRect().height || tbar.offsetHeight || 0) : 0;
          const total = Math.max(44, ah + th);
          doc.documentElement.style.setProperty('--dock-h', total + 'px');
          // 同步「展开对话记录」小舌头(#chat-expand)严丝合缝贴在 #gal-box 上缘
          const expBtn = doc.getElementById('chat-expand');
          const chatC = doc.getElementById('chat-container');
          const galBox = doc.getElementById('gal-box');
          const galLayer = doc.getElementById('gal-layer');
          if (expBtn && chatC) {
            if (chatC.classList.contains('expanded')) {
              expBtn.style.top = '';
            } else if (galLayer && galLayer.classList.contains('on') && galBox) {
              const gr = galBox.getBoundingClientRect();
              const eh = expBtn.offsetHeight || 26;
              if (gr && gr.top > 60) {
                expBtn.style.top = Math.round(gr.top - eh + 1) + 'px';
              }
            } else {
              expBtn.style.top = '';
            }
          }
        } catch (e) {}
      },

      refreshStats() {
        if (origRefreshStats) origRefreshStats();
        try {
          const oldWrap = this.win && this.win.document && this.win.document.querySelector('.v04-anomaly-wrap');
          if (oldWrap) oldWrap.remove();
        } catch (e) {}
        this._syncBaseGateBtn();
        this._refreshTacticalBar();
        this._syncBottomDock();
      },

      /** 顶栏「主战干员」按钮同步战时锁死（作战中主目标收服前与弹窗完全同口径锁定） */
      _syncBaseGateBtn() {
        try {
          const btn = this.win.document.getElementById('drop-base');
          if (!btn) return;
          const replay = this._replayOn();
          const combatLocked = !replay && !this._nodeCanLeave();
          const locked = replay || combatLocked;
          btn.disabled = locked;
          btn.classList.toggle('gate-locked', locked);
          btn.removeAttribute('title');
        } catch (e) {}
      },

      /** 跨局自动解锁蚀刻章（幂等写入 stat_data.蚀刻章 并滑出明日方舟式解锁横幅） */
      _grantMedal(name) {
        try {
          if (!name || this._replayOn()) return false;
          const def = MEDAL_DB[name];
          if (!def) return false;
          const v = readVars(this.win);
          const owned = (v['蚀刻章'] && typeof v['蚀刻章'] === 'object') ? v['蚀刻章'] : {};
          if (hasNamed(owned, name)) return false;
          writeVars(this.win, (d) => {
            const m = d['蚀刻章'] = (d['蚀刻章'] && typeof d['蚀刻章'] === 'object') ? d['蚀刻章'] : {};
            if (!hasNamed(m, name)) {
              m[name] = { 描述: def.描述 || '', 标签: def.标签 || '' };
            }
          });
          this._showMedalBanner(name, def);
          return true;
        } catch (e) { return false; }
      },

      _showMedalBanner(name, def) {
        try {
          const doc = this.win && this.win.document;
          if (!doc || !doc.body) return;
          const old = doc.getElementById('v04-medal-banner');
          if (old) old.remove();
          const el = doc.createElement('div');
          el.id = 'v04-medal-banner';
          el.innerHTML = '<div class="v04-mb-ico">' + this._esc((def && def.图标) || '◈') + '</div>'
            + '<div class="v04-mb-txt">'
            + '<div class="v04-mb-k">ETCHED MEDAL UNLOCKED · 跨局蚀刻章解锁</div>'
            + '<div class="v04-mb-nm">' + this._esc(name) + '</div>'
            + '<div class="v04-mb-d">' + this._esc((def && def.描述) || '') + '</div>'
            + '</div>';
          el.onclick = () => el.remove();
          doc.body.appendChild(el);
          setTimeout(() => { try { if (el.parentNode) el.remove(); } catch (e) {} }, 4600);
        } catch (e) {}
      },

      /** 播放盲押时序越界惩罚全屏特效（electric = 高压电击防萝莉控 / overflow = 服务器数据溢出） */
      _playTimePenaltyFX(kind, shiftRes, targetName) {
        try {
          const doc = this.win && this.win.document;
          if (!doc || !doc.body) return;
          const old = doc.getElementById('v04-penalty-fx');
          if (old) old.remove();
          const isElec = kind === 'electric';
          const el = doc.createElement('div');
          el.id = 'v04-penalty-fx';
          el.className = isElec ? 'electric' : 'overflow';
          const who = targetName ? ('<' + cleanName(targetName) + '> ') : '';
          const detail = isElec
            ? (who + '原定 ' + shiftRes.baseYear + ' 年 → 盲押 ' + shiftRes.targetYear + ' 年跌破最早下限（' + shiftRes.minY + ' 年）<br>已拒绝修改并强制回退至原定 ' + shiftRes.baseYear + ' 年。')
            : (who + '原定 ' + shiftRes.baseYear + ' 年 → 盲押 ' + shiftRes.targetYear + ' 年超出最晚上限（' + shiftRes.maxY + ' 年）<br>已拒绝修改并强制回退至原定 ' + shiftRes.baseYear + ' 年。');
          el.innerHTML = '<div class="v04-pfx-card">'
            + '<div class="v04-pfx-tag">' + (isElec ? '⚡ [时序伦理熔断] · HIGH VOLTAGE' : '⚠ [泰拉服务器#0] · MEMORY OVERFLOW') + '</div>'
            + '<div class="v04-pfx-main">' + (isElec ? '我电死你个萝莉控！' : '时序数据溢出！') + '</div>'
            + '<div class="v04-pfx-sub">' + detail + '</div>'
            + '<div class="v04-pfx-cost">' + (isElec ? '惩罚：核心生命 -1（归零即电毙败北）' : '惩罚：精液 -8（数据修复手续费）') + '</div>'
            + '</div>';
          el.onclick = () => el.remove();
          doc.body.appendChild(el);
          setTimeout(() => { try { if (el.parentNode) el.remove(); } catch (e) {} }, isElec ? 3000 : 2500);
        } catch (e) {}
      },

      /** 升级版「出战编组台」：统一管理主战干员与协战席位，实时预览三轴与有效战力 */
      _openBasePicker() {
        if (State.busyPhase === 'generating' || State.failed) return;
        if (this._replayOn()) { this._toast('重玩模式下不可调整出战编组'); return; }
        if (!this._nodeCanLeave()) {
          this._toast('作战中已锁定：主目标收服前不可调整主战与协战编组');
          return;
        }
        const doc = this.win && this.win.document;
        if (!doc) return;
        const old = doc.getElementById('v04-deploy-ov');
        if (old) old.remove();

        const renderBody = (modal) => {
          const v = readVars(this.win);
          const roster = v['干员编队'] || {};
          const duty=sorties(v);
          const keys = Object.keys(roster).sort((a, b) => cleanName(a).localeCompare(cleanName(b), 'zh'));
          if (!keys.length) {
            const ov = doc.getElementById('v04-deploy-ov');
            if (ov) ov.remove();
            this._uiAlert('编队为空，先收编干员后再调整出战编组。', '出战编组台');
            return;
          }
          const baseKey = String((v._探索进程 && v._探索进程.$基底干员) || keys[0] || '');
          const assists = getActiveAssists(v);
          const cap = maxAssistSlots(v);
          const calc = computeV04PoolAndBattle(v, {});
          const baseOp = roster[baseKey] || {};
          const bp = calc.breakdown.mainAxes;

          const astChips = assists.map((ak) => '<span class="dp-ast-chip">'
            + '<img src="' + this._esc(opAva(ak)) + '" alt="">'
            + '<span>' + this._esc(cleanName(ak)) + '</span>'
            + '<button type="button" data-dp-rm="' + this._esc(ak) + '" title="撤下协战">✕</button>'
            + '</span>').join('');
          let emptySlots = '';
          for (let i = assists.length; i < cap; i++) emptySlots += '<span class="dp-ast-empty">+ 空协战席</span>';

          const cards = keys.map((k) => {
            const op = roster[k] || {};
            const p = Object.fromEntries(['未来','过往','现实'].map(a=>[a, (op.污染?.[a]||0)*duty.rate(k)]));
            const isBase = k === baseKey;
            const isAst = assists.indexOf(k) >= 0;
            const promoted = !!(op.已晋升 || op.状态 === '活化');
            const trs = getOperatorTraits(k, op).slice(0, 3);
            return '<div class="dp-card' + (isBase ? ' is-base' : (isAst ? ' is-ast' : '')) + '">'
              + '<div class="dp-card-top">'
              + '<img src="' + this._esc(opAva(k)) + '" alt="">'
              + '<div style="flex:1;min-width:0">'
              + '<div class="dp-card-nm">' + this._esc(cleanName(k))
              + '<span class="v04-badge' + (promoted ? ' gold' : '') + '">' + (promoted ? '活化' : (op.状态 || '侵蚀')) + '</span>'
              + (isBase ? '<span class="v04-badge gold">主战</span>' : (isAst ? '<span class="v04-badge cyan">协战</span>' : ''))
              + '</div>'
              + '<div class="dp-card-nums" style="font-weight:700;color:'+ (duty.left(k)<=1?'#ffd27e':'#85e7cb')+'">'+duty.badge(k)+'</div>'
              + (RECRUIT_AXES.includes(op.专长轴)?'<div class="dp-card-nums" style="color:#92e4cf">专长 · '+op.专长轴+' +5</div>':'')
              + CP_PAIRS.filter(p=>[p.a,p.b].includes(cleanName(k))).map(p=>{
                  const other=p.a===cleanName(k)?p.b:p.a;
                  const on=[baseKey,...getActiveAssists(v),v.$切片?.$当前敌方||''].map(n=>cleanName(n||''));
                  return '<div class="dp-card-nums" style="color:'+(on.includes(other)&&on.includes(cleanName(k))?'#ffd875':'#a7bddb')+'">旧识 · '+other+' 同场全轴 +5</div>';
                }).join('')
              + '<div class="dp-card-nums">去量化 <b>' + this._num((op.去量化 || 0)*duty.rate(k)) + '</b> · 未' + this._num(p.未来) + '/过' + this._num(p.过往) + '/现' + this._num(p.现实) + '</div>'
              + (trs.length ? '<div class="du-traits-mini">' + trs.map((t) => '<em>' + this._esc(t) + '</em>').join('') + '</div>' : '')
              + '</div></div>'
              + '<div class="dp-card-acts">'
              + '<button type="button" class="dp-btn' + (isBase ? ' on-base' : '') + '" data-dp-base="' + this._esc(k) + '"' + (isBase || !duty.rate(k) ? ' disabled' : '') + '>'
              + (isBase ? '◈ 当前主战' : '◈ 设为主战') + '</button>'
              + '<button type="button" class="dp-btn' + (isAst ? ' on-ast' : '') + '" data-dp-ast="' + this._esc(k) + '"' + (isBase || !duty.left(k) ? ' disabled' : '') + '>'
              + (isBase ? '提供底盘' : (isAst ? '✓ 撤下协战' : '★ 挂入协战')) + '</button>'
              + '</div></div>';
          }).join('');

          modal.innerHTML = '<div class="dp-head">'
            + '<div class="dp-head-t">◈ 出战编组台 <small>0.4a　/　换层恢复</small></div>'
            + '<button type="button" class="v04-pop-close" id="dp-x" style="font-size:18px">✕</button>'
            + '</div>'
            + '<div class="dp-top">'
            + '<div class="dp-box main-seat">'
            + '<div class="dp-cap"><span>◈ 主战席</span><span>去量化 ' + this._num((baseOp.去量化||0)*duty.rate(baseKey)) + '</span></div>'
            + '<div class="dp-main-row">'
            + '<img src="' + this._esc(opAva(baseKey)) + '" alt="">'
            + '<div><div style="font-weight:700;font-size:14px;color:#fff">' + this._esc(cleanName(baseKey)) + '</div>'
            + '<div style="font-size:11px;color:#b8cbe4;margin-top:2px">未' + this._num(bp.未来) + ' / 过' + this._num(bp.过往) + ' / 现' + this._num(bp.现实) + '</div></div>'
            + '</div></div>'
            + '<div class="dp-box ast-seat">'
            + '<div class="dp-cap"><span>★ 协战席</span><span>' + assists.length + ' / ' + cap + '</span></div>'
            + '<div class="dp-ast-slots">' + astChips + emptySlots + '</div>'
            + '</div>'
            + '<div class="dp-box">'
            + '<div class="dp-cap"><span>◆ 本队战力</span><span>实时</span></div>'
            + '<div class="dp-stat-line"><span>有效去量化</span><b>' + this._num(calc.deq) + '</b></div>'
            + '<div class="dp-stat-line"><span style="white-space:nowrap">未 / 过 / 现</span><b style="white-space:nowrap">' + this._num(calc.longAxes.未来) + ' / ' + this._num(calc.longAxes.过往) + ' / ' + this._num(calc.longAxes.现实) + '</b></div>'
            + '</div></div>'
            + '<div class="dp-grid ds-scroll">' + cards + '</div>'
            + '<div class="dp-foot">'
            + '<button type="button" class="mini-btn" id="dp-auto">按状态编队</button>'
            + '<button type="button" class="mini-btn gold" id="dp-done">完成编组</button>'
            + '</div>';

          const closeFn = () => {
            const ov = doc.getElementById('v04-deploy-ov');
            if (ov) ov.remove();
            this._refreshNodeConfirmBase();
          };
          const xBtn = modal.querySelector('#dp-x');
          const dBtn = modal.querySelector('#dp-done');
          modal.querySelector('#dp-auto').onclick = () => {
            this._v04ManualUnassigned.clear();
            writeVars(this.win,d=>arrange(d,true));
            this._recomputeLongPool(); this.refreshStats(); renderBody(modal);
          };
          if (xBtn) xBtn.onclick = closeFn;
          if (dBtn) dBtn.onclick = closeFn;
          modal.querySelectorAll('[data-dp-base]').forEach((b) => {
            b.onclick = () => {
              this._setBaseOperator(b.getAttribute('data-dp-base'));
              renderBody(modal);
            };
          });
          modal.querySelectorAll('[data-dp-ast]').forEach((b) => {
            b.onclick = () => {
              this._toggleAssistOperator(b.getAttribute('data-dp-ast'));
              renderBody(modal);
            };
          });
          modal.querySelectorAll('[data-dp-rm]').forEach((b) => {
            b.onclick = () => {
              this._toggleAssistOperator(b.getAttribute('data-dp-rm'));
              renderBody(modal);
            };
          });
        };

        const ov = doc.createElement('div');
        ov.id = 'v04-deploy-ov';
        ov.onclick = (e) => { if (e.target === ov) { ov.remove(); this._refreshNodeConfirmBase(); } };
        const modal = doc.createElement('div');
        modal.id = 'v04-deploy-modal';
        ov.appendChild(modal);
        doc.body.appendChild(ov);
        renderBody(modal);
      },

      _setBaseOperator(key) {
        if (!sorties(readVars(this.win)).rate(key)) return this._toast('休整中 · 下层恢复');
        const res = origSetBaseOperator ? origSetBaseOperator(key) : undefined;
        if (State.currentStatus === 'event_node' && !this._nodeCanLeave()) {
          this._v04RosterChangedInNode = true;
        }
        this._recomputeLongPool();
        this.refreshStats();
        return res;
      },

      _hideAllV04Pops() {
        try {
          const doc = this.win && this.win.document;
          if (!doc) return;
          ['ps-inspect-pop', 'radar-bd-pop'].forEach((id) => {
            const el = doc.getElementById(id);
            if (el) el.remove();
          });
        } catch (e) {}
      },

      _scheduleHideInspect(ms) {
        clearTimeout(this._v04InspectTimer);
        this._v04InspectTimer = setTimeout(() => {
          try {
            const doc = this.win && this.win.document;
            const pop = doc && doc.getElementById('ps-inspect-pop');
            if (pop && pop.dataset.pinned === '1') return;
            if (pop) pop.remove();
          } catch (e) {}
        }, ms || 200);
      },

      /** 立绘悬停 / 点击呼出的「角色状态浮窗」（纯正游戏战术卡风格） */
      _showPortraitInspect(roleKey, slotEl, togglePin) {
        clearTimeout(this._v04InspectTimer);
        const doc = this.win && this.win.document;
        if (!doc || !roleKey) return;
        const existing = doc.getElementById('ps-inspect-pop');
        if (togglePin && existing && existing.dataset.key === roleKey && existing.dataset.pinned === '1') {
          existing.remove();
          return;
        }
        if (existing) existing.remove();

        const v = readVars(this.win);
        const calc = computeV04PoolAndBattle(v, {
          chosenAxis: this._v04ChosenAxis || '',
          overdrive: !!this._v04Overdrive,
        });
        const roster = v['干员编队'] || {};
        const enemies = v['敌方库'] || {};
        const baseKey = String((v['_探索进程'] || {}).$基底干员 || '');
        const assists = getActiveAssists(v);
        const ni = v['$切片'] || {};
        const pure = cleanName(roleKey);

        // 定位角色数据源：我方编队 > 敌方库/当前遭遇 > 标本库
        let side = 'other';
        let op = null;
        if (roster[roleKey]) { side = 'ally'; op = roster[roleKey]; }
        else {
          const rk = Object.keys(roster).find((k) => cleanName(k) === pure);
          if (rk && rk === roleKey) { side = 'ally'; op = roster[rk]; }
        }
        if (!op && (enemies[roleKey] || enemies[pure] || cleanName(ni.$当前敌方 || '') === pure)) {
          side = 'enemy';
          op = enemies[roleKey] || enemies[pure] || {};
        }
        if (!op) {
          const sp = specFind(v, roleKey);
          if (sp && sp.rec) { side = 'spec'; op = sp.rec; }
        }
        op = op || {};

        const traits = getOperatorTraits(roleKey, op);
        const rawBrands = (calc.brands && (calc.brands[roleKey] || calc.brands[pure])) || [];
        const brands = rawBrands.slice();
        if (op.烙印) {
          String(op.烙印).split(/\s*·\s*/).map((s) => s.trim()).filter(Boolean).forEach((s) => {
            if (brands.indexOf(s) < 0) brands.push(s);
          });
        }

        let roleBadge = '<span class="v04-badge">在场角色</span>';
        if (side === 'enemy') roleBadge = '<span class="v04-badge red">当前敌方</span>';
        else if (side === 'ally' && roleKey === baseKey) roleBadge = '<span class="v04-badge gold">◈ 主战干员</span>';
        else if (side === 'ally' && assists.indexOf(roleKey) >= 0) roleBadge = '<span class="v04-badge cyan">★ 协战干员</span>';
        else if (side === 'ally') roleBadge = '<span class="v04-badge">待命编队</span>';
        else if (side === 'spec') roleBadge = '<span class="v04-badge">标本档案</span>';

        const stageStr = (op.已晋升 || op.状态 === '活化') ? '活化' : (op.状态 || (side === 'enemy' ? '正常' : '侵蚀'));
        const ageStr = (op.外貌特征 && op.外貌特征.年龄 && op.外貌特征.年龄 !== '待发掘' && op.外貌特征.年龄 !== '待初始化')
          ? op.外貌特征.年龄
          : ((op.年龄 && op.年龄 !== '待发掘') ? op.年龄 : '');

        let bodyHTML = '';
        if (side === 'enemy' && calc.enemy) {
          const ce = calc.enemy;
          const bt = calc.battle;
          const intel = getEnemyIntelLevel(this.win, v, ce.name || roleKey);
          bodyHTML += '<div class="v04-stat-row">'
            + '<span>量化 <b>' + this._num(intel >= 2 ? ce.effQuant : ce.rawQuant) + '</b>'
            + (intel >= 2 && ce.effQuant !== ce.rawQuant ? ' <small style="color:#9ab0cf">(原 ' + this._num(ce.rawQuant) + ')</small>' : '') + '</span>'
            + '<span>痴愚 <b>' + this._num(intel >= 2 ? ce.effFolly : ce.rawFolly) + '</b>'
            + (intel >= 2 && ce.effFolly !== ce.rawFolly ? ' <small style="color:#9ab0cf">(原 ' + this._num(ce.rawFolly) + ')</small>' : '') + '</span>'
            + '</div>';
          if (intel >= 2) {
            ['未来', '过往', '现实'].forEach((ax) => {
              const ev = ce.effPoll[ax];
              const rv = ce.rawPoll[ax];
              const myV = calc.nodeAxes[ax];
              const dl = Math.round((myV - ev) * 10) / 10;
              const isCrush = bt?.advantage && bt.crushAxes.includes(ax);
              const isWin = bt?.advantage && bt.winAxes.includes(ax);
              const stCls = isCrush ? 'crush' : (isWin ? 'win' : '');
              const stTxt = isCrush ? ('超额 +' + dl) : (isWin ? ('优势 +' + dl) : dl>=0?'缺第二轴':('差 ' + Math.abs(dl)));
              const pct = Math.max(4, Math.min(100, Math.round(ev)));
              bodyHTML += '<div class="v04-ax-row">'
                + '<span>' + ax + '</span>'
                + '<div class="v04-ax-bar enemy"><i style="width:' + pct + '%"></i></div>'
                + '<span class="v04-ax-st ' + stCls + '">' + this._num(ev)
                + (ev !== rv ? '(' + (ev - rv) + ')' : '') + ' · ' + stTxt + '</span>'
                + '</div>';
            });
            if (ce.notes && ce.notes.length) {
              bodyHTML += '<div style="font-size:10.5px;color:#8ef2f8;margin-top:4px">▸ ' + this._esc(ce.notes.join(' ｜ ')) + '</div>';
            }
            if (bt) {
              const tierName = bt.breakTier === 2 ? '超额崩坏 (-50% · 痴愚-1)' : (bt.breakTier === 1 ? '常规破防 (-25%)' : '未破防');
              bodyHTML += '<div style="font-size:11px;color:#ffd875;margin-top:4px">态势：' + tierName + ' → <b>' + bt.verdict + '</b></div>';
            }
          } else if (intel === 1) {
            const wk = this._weakestAxisOf(ce.effPoll);
            ['未来', '过往', '现实'].forEach((ax) => {
              const isWk = ax === wk;
              bodyHTML += '<div class="v04-ax-row">'
                + '<span>' + ax + '</span>'
                + '<div class="v04-ax-bar enemy"><i style="width:' + (isWk ? 24 : 50) + '%;opacity:.35"></i></div>'
                + '<span class="v04-ax-st ' + (isWk ? 'win' : '') + '">' + (isWk ? '✦ 弱点' : '???') + '</span>'
                + '</div>';
            });
          } else {
            ['未来', '过往', '现实'].forEach((ax) => {
              bodyHTML += '<div class="v04-ax-row">'
                + '<span>' + ax + '</span>'
                + '<div class="v04-ax-bar enemy"><i style="width:0%"></i></div>'
                + '<span class="v04-ax-st">???</span>'
                + '</div>';
            });
          }
        } else {
          const p = op.污染 || { 未来: 50, 过往: 50, 现实: 50 };
          const aInfo = (calc.breakdown.assists || []).find((a) => a.key === roleKey);
          bodyHTML += '<div class="v04-stat-row">'
            + '<span>去量化 <b>' + this._num(op.去量化 || 5) + '</b></span>'
            + (aInfo
              ? '<span>协战提供 <b>+' + aInfo.deq + '战力 / ' + aInfo.topAx + '+' + this._num(aInfo.add[aInfo.topAx]) + '</b></span>'
              : (roleKey === baseKey ? '<span>当前提供<b>全队三轴底盘</b></span>' : '<span>未上阵协战</span>'))
            + '</div>';
          ['未来', '过往', '现实'].forEach((ax) => {
            const val = Number(p[ax]) || 0;
            const pct = Math.max(4, Math.min(100, Math.round(val)));
            bodyHTML += '<div class="v04-ax-row">'
              + '<span>' + ax + '</span>'
              + '<div class="v04-ax-bar"><i style="width:' + pct + '%"></i></div>'
              + '<span class="v04-ax-st">' + this._num(val) + '</span>'
              + '</div>';
          });
        }

        const tagsHTML = (traits.length || brands.length)
          ? '<div class="v04-tags">'
            + brands.map((b) => '<span class="v04-tag brand">◈ ' + this._esc(b) + '</span>').join('')
            + traits.map((t) => '<span class="v04-tag">' + this._esc(t) + '</span>').join('')
            + '</div>'
          : '';

        const cloth = (op.外貌特征 && op.外貌特征.服装描述 && !/待发掘|待初始化/.test(op.外貌特征.服装描述)) ? op.外貌特征.服装描述 : '';
        const att = (op.对玩家的态度 && !/未知|待初始化/.test(op.对玩家的态度)) ? op.对玩家的态度 : '';
        const noteLine = [att ? ('态度：' + att) : '', cloth ? ('着装：' + cloth) : ''].filter(Boolean).join(' ｜ ');

        let actsHTML = '';
        if (side === 'ally' && !this._replayOn() && State.busyPhase !== 'generating') {
          if (!this._nodeCanLeave()) {
            actsHTML = '<div class="v04-pop-acts"><button type="button" class="v04-act-btn" disabled style="opacity:.52;cursor:not-allowed">🔒 战时出战编组已锁定</button></div>';
          } else {
            actsHTML = '<div class="v04-pop-acts"><button type="button" class="v04-act-btn" data-act="open-deploy">◈ 前往出战编组台调整席位</button></div>';
          }
        }

        const pop = doc.createElement('div');
        pop.id = 'ps-inspect-pop';
        pop.className = 'v04-pop';
        pop.dataset.key = roleKey;
        pop.dataset.pinned = togglePin ? '1' : '0';
        pop.innerHTML = '<div class="v04-pop-head">'
          + '<img class="v04-pop-ava" src="' + this._esc(opAva(roleKey)) + '" alt="">'
          + '<div class="v04-pop-title">'
          + '<div class="v04-pop-nm">' + this._esc(roleKey) + '</div>'
          + '<div class="v04-pop-sub">' + roleBadge
          + '<span class="v04-badge">' + this._esc(stageStr) + '</span>'
          + (ageStr ? '<span>' + this._esc(ageStr) + '</span>' : '')
          + '</div></div>'
          + '<button type="button" class="v04-pop-close" title="关闭">✕</button>'
          + '</div>'
          + tagsHTML
          + bodyHTML
          + (noteLine ? '<div class="v04-pop-note">' + this._esc(noteLine) + '</div>' : '')
          + actsHTML;

        pop.onmouseenter = () => clearTimeout(this._v04InspectTimer);
        pop.onmouseleave = () => { if (pop.dataset.pinned !== '1') this._scheduleHideInspect(180); };
        const clsBtn = pop.querySelector('.v04-pop-close');
        if (clsBtn) clsBtn.onclick = (e) => { e.stopPropagation(); pop.remove(); };
        pop.querySelectorAll('[data-act]').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const act = btn.dataset.act;
            if (act === 'open-deploy') {
              pop.remove();
              this._openBasePicker();
            }
          };
        });

        doc.body.appendChild(pop);
        // 贴靠立绘侧边定位，自动防出屏
        try {
          const sr = slotEl ? slotEl.getBoundingClientRect() : { left: 80, right: 260, top: 80 };
          const pr = pop.getBoundingClientRect();
          const vw = doc.documentElement.clientWidth || this.win.innerWidth || 800;
          const vh = doc.documentElement.clientHeight || this.win.innerHeight || 600;
          let left = sr.right - 24;
          if (left + pr.width > vw - 16) left = Math.max(12, sr.left - pr.width + 24);
          if (left < 12) left = 12;
          let top = Math.max(56, sr.top + 18);
          if (top + pr.height > vh - 16) top = Math.max(52, vh - pr.height - 16);
          pop.style.left = Math.round(left) + 'px';
          pop.style.top = Math.round(top) + 'px';
        } catch (e) {}
      },

      /** 切换干员协战席位（战时锁定 + 上限校验 + 实时重算长期池） */
      _toggleAssistOperator(key) {
        if (!key || State.busyPhase === 'generating' || State.failed) return false;
        if (!this._replayOn() && !this._nodeCanLeave()) {
          this._toast('作战中已锁定：主目标收服前不可调整协战席位');
          return false;
        }
        const v = readVars(this.win);
        if (!sorties(v).left(key)) { this._toast('休整中 · 下层恢复'); return false; }
        const roster = v['干员编队'] || {};
        const baseKey = String((v['_探索进程'] || {}).$基底干员 || '');
        if (!roster[key]) return false;
        if (key === baseKey) {
          this._toast('主战干员已直接提供全队底盘，无需重复挂入协战');
          return false;
        }
        const curAssists = getActiveAssists(v);
        const cap = maxAssistSlots(v);
        const already = curAssists.indexOf(key) >= 0;
        if (!already && curAssists.length >= cap) {
          this._toast('协战槽位已满（' + cap + '/' + cap + '），请先取消一名协战干员');
          return false;
        }
        writeVars(this.win, (d) => {
          const op = (d['干员编队'] || {})[key];
          if (op) op.协战 = !already;
        });
        if (already) this._v04ManualUnassigned.add(key);
        else this._v04ManualUnassigned.delete(key);
        this._recomputeLongPool();
        this.refreshStats();
        this._refreshNodeConfirmBase();
        if (!already && (curAssists.length + 1) >= 3) this._grantMedal('百变编组官');
        this._toast((!already ? '已挂入协战：' : '已撤下协战：') + cleanName(key));
        return true;
      },

      /** 三轴雷达「池值构成明细」浮窗 */
      _showRadarBreakdown(togglePin) {
        const doc = this.win && this.win.document;
        if (!doc) return;
        const existing = doc.getElementById('radar-bd-pop');
        if (togglePin && existing && existing.dataset.pinned === '1') {
          existing.remove();
          return;
        }
        if (existing) existing.remove();

        const v = readVars(this.win);
        const inNode = State.currentStatus === 'event_node';
        const calc = computeV04PoolAndBattle(v, {
          chosenAxis: this._v04ChosenAxis || '',
          overdrive: !!this._v04Overdrive,
        });
        const bd = calc.breakdown;
        const fmtSign = (n) => { const x = this._num(n); return x > 0 ? ('+' + x) : String(x); };

        let rows = '';
        rows += '<tr><td>主战底盘' + (bd.baseKey ? (' · ' + this._esc(cleanName(bd.baseKey))) : '') + '</td>'
          + '<td>' + this._num(bd.mainAxes.未来) + '</td><td>' + this._num(bd.mainAxes.过往) + '</td><td>' + this._num(bd.mainAxes.现实) + '</td></tr>';
        rows += '<tr><td>协战支援 (' + bd.assists.length + '/' + bd.assistCap + ')</td>'
          + '<td>' + fmtSign(bd.assistAxes.未来) + '</td><td>' + fmtSign(bd.assistAxes.过往) + '</td><td>' + fmtSign(bd.assistAxes.现实) + '</td></tr>';
        if (bd.steps > 1) {
          rows += '<tr><td>层间沉淀 (×' + bd.effDecay + '^' + (bd.steps - 1) + ')</td>'
            + '<td>' + this._num(bd.decayedAxes.未来) + '</td><td>' + this._num(bd.decayedAxes.过往) + '</td><td>' + this._num(bd.decayedAxes.现实) + '</td></tr>';
        }
        if (bd.pctSum.未来 || bd.pctSum.过往 || bd.pctSum.现实) {
          rows += '<tr><td>奇物乘底盘加成</td>'
            + '<td>' + fmtSign(bd.pctBonusAxes.未来) + '</td><td>' + fmtSign(bd.pctBonusAxes.过往) + '</td><td>' + fmtSign(bd.pctBonusAxes.现实) + '</td></tr>';
        }
        if (bd.flatSum.未来 || bd.flatSum.过往 || bd.flatSum.现实) {
          rows += '<tr><td>常驻奇物固定值</td>'
            + '<td>' + fmtSign(bd.flatSum.未来) + '</td><td>' + fmtSign(bd.flatSum.过往) + '</td><td>' + fmtSign(bd.flatSum.现实) + '</td></tr>';
        }
        if (inNode && (bd.yearDelta.未来 || bd.yearDelta.过往 || bd.yearDelta.现实 || bd.nodeFlat.未来 || bd.nodeFlat.过往 || bd.nodeFlat.现实)) {
          rows += '<tr><td>本节点时序 (' + calc.year + '年)</td>'
            + '<td>' + fmtSign(bd.yearDelta.未来 + bd.nodeFlat.未来) + '</td>'
            + '<td>' + fmtSign(bd.yearDelta.过往 + bd.nodeFlat.过往) + '</td>'
            + '<td>' + fmtSign(bd.yearDelta.现实 + bd.nodeFlat.现实) + '</td></tr>';
        }
        if (bd.finalMul !== 1) {
          rows += '<tr><td>终乘区倍率</td><td colspan="3">×' + bd.finalMul + '（独立终乘）</td></tr>';
        }
        const finalShow = inNode ? calc.nodeAxes : calc.longAxes;
        rows += '<tr class="tot"><td>' + (inNode ? '节点最终三轴' : '地图长期总池') + '</td>'
          + '<td>' + this._num(finalShow.未来) + '</td><td>' + this._num(finalShow.过往) + '</td><td>' + this._num(finalShow.现实) + '</td></tr>';

        const dp = bd.deqParts;
        const deqFormula = '出战最高 ' + dp.maxQ
          + (dp.assistDeq ? (' + 协战 ' + dp.assistDeq) : '')
          + (dp.relicDeq ? (' + 奇物/分队（上限3） ' + dp.relicDeq) : '')
          + (dp.penalty ? (' − 层磨蚀 ' + dp.penalty) : '')
          + ' = <b>' + calc.deq + '</b>';

        const notesHTML = (bd.relicNotes && bd.relicNotes.length)
          ? '<div class="v04-pop-note">' + bd.relicNotes.map((r) => '· <b>' + this._esc(r.名) + '</b>：' + this._esc(r.效果)).join('<br>') + '</div>'
          : '';

        const pop = doc.createElement('div');
        pop.id = 'radar-bd-pop';
        pop.className = 'v04-pop';
        pop.dataset.pinned = togglePin ? '1' : '0';
        pop.innerHTML = '<div class="v04-pop-head">'
          + '<div class="v04-pop-title"><div class="v04-pop-nm">三轴与战力构成</div></div>'
          + '<button type="button" class="v04-pop-close">✕</button></div>'
          + '<table class="v04-bd-tbl"><thead><tr><th>构成项</th><th>未来</th><th>过往</th><th>现实</th></tr></thead><tbody>'
          + rows + '</tbody></table>'
          + '<div class="v04-stat-row"><span>去量化战力</span><span>' + deqFormula + '</span></div>'
          + notesHTML;

        const cls = pop.querySelector('.v04-pop-close');
        if (cls) cls.onclick = (e) => { e.stopPropagation(); pop.remove(); };
        doc.body.appendChild(pop);

        try {
          const radar = doc.getElementById('radar-panel');
          const rr = radar ? radar.getBoundingClientRect() : { left: 600, top: 400 };
          const pr = pop.getBoundingClientRect();
          let left = rr.left - pr.width - 10;
          if (left < 10) left = Math.max(10, rr.left);
          let top = Math.min((doc.documentElement.clientHeight || 600) - pr.height - 12, Math.max(54, rr.top - 40));
          pop.style.left = Math.round(left) + 'px';
          pop.style.top = Math.round(top) + 'px';
        } catch (e) {}
      },

      /** 同比例三轴雷达 SVG（我方蓝三角 + 敌方红三角共享 scaleMax，避免破百时缩放失真） */
      _radarChartSVG(pollArr, enemyArr) {
        const CX = 60, CY = 64, R = 38;
        const vals = [Number(pollArr && pollArr[0]) || 0, Number(pollArr && pollArr[1]) || 0, Number(pollArr && pollArr[2]) || 0];
        const hasE = Array.isArray(enemyArr) && enemyArr.length === 3;
        const evals = hasE ? [Number(enemyArr[0]) || 0, Number(enemyArr[1]) || 0, Number(enemyArr[2]) || 0] : [0, 0, 0];
        const scaleMax = Math.max(100, vals[0], vals[1], vals[2], evals[0], evals[1], evals[2]);
        const px = (i, r) => {
          const a = Math.PI / 2 + i * 2 * Math.PI / 3;
          return (CX + Math.cos(a) * r).toFixed(1) + ',' + (CY - Math.sin(a) * r).toFixed(1);
        };
        const ring = (r) => [0, 1, 2].map((i) => px(i, r)).join(' ');
        const data = [0, 1, 2].map((i) => px(i, R * vals[i] / scaleMax)).join(' ');
        let enemyPoly = '';
        if (hasE) {
          const edata = [0, 1, 2].map((i) => px(i, R * evals[i] / scaleMax)).join(' ');
          enemyPoly = '<polygon points="' + edata + '" fill="rgba(255,92,92,.18)" stroke="#ff6a6a" stroke-width="1.6"/>';
        }
        const BW = R * 2 * Math.cos(Math.PI / 6);
        const BH = R * 1.5;
        const X0 = Math.round(CX - BW / 2) - 1;
        const Y0 = Math.round(CY - R) - 1;
        const W = Math.round(BW) + 2;
        const H = Math.round(BH) + 2;
        return '<svg width="' + W + '" height="' + H + '" viewBox="' + X0 + ' ' + Y0 + ' ' + W + ' ' + H + '"'
          + ' preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">'
          + '<polygon points="' + ring(R) + '" fill="none" stroke="#3a3f4a"/>'
          + '<polygon points="' + ring(R / 2) + '" fill="none" stroke="#2a2e38"/>'
          + enemyPoly
          + '<polygon points="' + data + '" fill="rgba(122,200,255,.22)" stroke="#7ac8ff" stroke-width="1.6"/>'
          + '</svg>';
      },

      /** 升级版三轴雷达 HTML：按渐进图鉴情报同步敌方红三角叠图与盲选隐藏 */
      _radarPanelHTML() {
        const v = readVars(this.win);
        const inNode = State.currentStatus === 'event_node';
        const calc = computeV04PoolAndBattle(v, {
          chosenAxis: this._v04ChosenAxis || '',
          overdrive: !!this._v04Overdrive,
        });
        const axes = inNode ? calc.nodeAxes : calc.longAxes;
        const deq = inNode ? calc.deq : calc.longDeq;
        const known = Number((v['玩家资源'] || {}).所知) || 0;

        let enemyArr = null;
        let enemyTxt = '';
        if (inNode && calc.enemy) {
          const intel = getEnemyIntelLevel(this.win, v, calc.enemy.name);
          const ep = calc.enemy.effPoll;
          const rp = calc.enemy.rawPoll;
          if (intel >= 2) {
            enemyArr = [ep.未来, ep.过往, ep.现实];
            const fmtE = (k) => (ep[k] < rp[k]
              ? ('<b style="color:#7ef0c8">' + this._num(ep[k]) + '↓</b>')
              : this._num(ep[k]));
            enemyTxt = '<div class="rp-enemy">敌抗 ' + fmtE('未来') + ' / ' + fmtE('过往') + ' / ' + fmtE('现实') + '</div>';
          } else if (intel === 1) {
            enemyTxt = '<div class="rp-enemy">弱点：<b>' + this._weakestAxisOf(ep) + '轴</b></div>';
          } else {
            enemyTxt = '<div class="rp-enemy" style="color:#859ab8">敌抗 未知</div>';
          }
        }

        const compact = this.body.classList.contains('ui-compact');
        const three = [axes.未来, axes.过往, axes.现实];
        const radarBlock = '<div class="rp-cp" style="' + (compact ? '' : 'width:100%;margin-top:2px') + '">'
          + '<div class="rp-cp-top" style="' + (compact ? '' : 'gap:5px;margin-bottom:2px') + '">'
          + '<i style="' + (compact ? '' : 'font-style:normal;color:#9fe3ff;font-size:11px') + '">未来</i>'
          + '<b style="' + (compact ? '' : 'color:#fff;font-size:12px') + '">' + this._num(three[0]) + '</b></div>'
          + '<div class="rp-cp-mid" style="' + (compact ? '' : 'gap:4px') + '">'
          + '<span class="rp-cp-l"><i style="' + (compact ? '' : 'font-style:normal;color:#9fe3ff;font-size:10.5px') + '">过往</i>'
          + '<b style="' + (compact ? '' : 'color:#fff;font-size:11.5px') + '">' + this._num(three[1]) + '</b></span>'
          + '<span class="rp-cp-chart" style="flex:0 0 auto;line-height:0">' + this._radarChartSVG(three, enemyArr) + '</span>'
          + '<span class="rp-cp-r"><i style="' + (compact ? '' : 'font-style:normal;color:#9fe3ff;font-size:10.5px') + '">现实</i>'
          + '<b style="' + (compact ? '' : 'color:#fff;font-size:11.5px') + '">' + this._num(three[2]) + '</b></span>'
          + '</div></div>';

        return '<div class="radar-panel" id="radar-panel">'
          + '<h4>' + (inNode ? '节点三轴雷达' : '长期总池雷达') + '</h4>'
          + radarBlock
          + '<div class="rp-nums">去量化 <b style="color:#ffd875">' + this._num(deq) + '</b>　所知 <b>' + this._num(known) + '</b></div>'
          + enemyTxt
          + '</div>';
      },

      /** 绑定雷达悬停与点击检视 */
      _ensureRadarPanel() {
        const doc = this.win.document;
        if (!doc) return;
        const show = State.currentStatus === 'map_navigation' || State.currentStatus === 'event_node';
        try { this.body.classList.toggle('radar-on', show); } catch (e) {}
        const old = doc.getElementById('radar-panel');
        if (!show) { if (old) old.remove(); this._refreshTacticalBar(); return; }
        const html = this._radarPanelHTML();
        if (old) { old.outerHTML = html; } else {
          const tmp = doc.createElement('div');
          tmp.innerHTML = html;
          const node = tmp.firstChild;
          if (node) doc.body.appendChild(node);
        }
        const cur = doc.getElementById('radar-panel');
        if (cur) {
          cur.removeAttribute('title');
          cur.onmouseenter = () => {
            try {
              if (this.win.matchMedia && this.win.matchMedia('(hover: hover)').matches) this._showRadarBreakdown(false);
            } catch (e) {}
          };
          cur.onmouseleave = () => {
            try {
              const p = doc.getElementById('radar-bd-pop');
              if (p && p.dataset.pinned !== '1') p.remove();
            } catch (e) {}
          };
          cur.onclick = (e) => { e.stopPropagation(); this._showRadarBreakdown(true); };
        }
        try { this._syncShopBuyBtnPos(); } catch (e) {}
        try { this._fitRadarPanel(); } catch (e) {}
        this._refreshTacticalBar();
      },

      /** 刷新底部作战「三轴战术情报 & 强袭注入」无缝条（新手直观读懂优势轴，同时支持自由发言锁轴） */
      _refreshTacticalBar() {
        try {
          const doc = this.win && this.win.document;
          const bar = doc && doc.getElementById('tactical-bar');
          if (!bar) return;
          const v = readVars(this.win);
          const ni = v['$切片'] || {};
          const nd = (ni.$nodeData && typeof ni.$nodeData === 'object') ? ni.$nodeData : {};
          const type = String((nd && nd.type) || State.nodeType || '');
          const show = State.currentStatus === 'event_node'
            && !this._replayOn()
            && !ni.$交锋轴 && !this._clashEnded()
            && (COMBAT_NODE_TYPES.indexOf(type) >= 0 || (type==='不期而遇'&&ni.$出战?.length))
            && !!(ni.$当前敌方);
          bar.classList.toggle('on', show);
          if (!show) {
            bar.innerHTML = '';
            this._syncBottomDock();
            return;
          }

          const calc = computeV04PoolAndBattle(v, {});
          const bt = calc.battle;
          const enemyNm = String((calc.enemy && calc.enemy.name) || ni.$当前敌方 || '');
          const intel = getEnemyIntelLevel(this.win, v, enemyNm);
          const wkAx = (intel === 1 && calc.enemy) ? this._weakestAxisOf(calc.enemy.effPoll) : '';
          const money = Number((v['玩家资源'] || {}).精液) || 0;
          const odOn = !!this._v04Overdrive && money >= 15;
          if(!odOn)this._v04Overdrive=false;
          const axes=['过往','现实','未来'];
          const display=odOn?computeV04PoolAndBattle({...v,玩家资源:{...v.玩家资源,精液:money-15}},{}):calc;
          const high=Math.max(...axes.map(k=>display.nodeAxes[k]));
          const pills=axes.map(k=>{
            const locked=this._v04ChosenAxis===k;
            const own=display.nodeAxes[k]+(odOn?20:0);
            let cls='tb-pill'+(locked?' active':'');
            let mark='？', sign=display.nodeAxes[k]===high?'▲ ':'';
            if(intel>=2 && bt){
              const paid=odOn?{...v,玩家资源:{...v.玩家资源,精液:money-15}}:v;
              const test=computeV04PoolAndBattle(paid,{chosenAxis:k,overdrive:odOn}).battle;
              const gap=test.deltas[k];
              cls+=['',' win',' crush'][test.breakTier];
              mark=(gap>=0?'+':'')+gap+' '+['未破','破防','崩坏'][test.breakTier]+' · '+(test.diff===0?'平':test.diff>0?'胜':'负');
              sign='';
            } else if(intel===1&&k===wkAx){mark='✦ 弱点';cls+=' win';}
            return '<button type="button" class="'+cls+'" data-ax="'+k+'" aria-pressed="'+locked+'">'+
              sign+k+' '+this._num(own)+' <i>'+mark+'</i><br><small style="color:#92e4cf">入队专长 · '+k+' +5</small></button>';
          }).join('');
          bar.innerHTML='<span class="tb-cap">'+(intel>=2?'我方 / 差值':intel===1?'▲我强　✦敌弱':'▲我强　？敌抗未知')+'</span>'+(calc.bonds.length?'<span style="color:#ffd875">旧识 '+calc.bonds.map(p=>p.a+'×'+p.b).join('、')+' · 全轴 +5</span>':'')+pills+
            '<button type="button" id="tb-od" class="tb-pill overdrive'+(odOn?' active':'')+'">'+
            (odOn?'⚡ 已开 +20 · −15':'⚡ 强袭 +20 · 15')+'</button>';

          bar.querySelectorAll('[data-ax]').forEach((b) => {
            b.onclick = (e) => {
              e.stopPropagation();
              const k = b.dataset.ax || '';
              this._v04ChosenAxis = (this._v04ChosenAxis === k) ? '' : k;
              // 双向互斥：选中自由定向轴时，自动取消右侧已展开的特定选项
              if (this._v04ChosenAxis) {
                try {
                  doc.querySelectorAll('#option-rail .opt-card.expanded').forEach((c) => c.classList.remove('expanded'));
                } catch (err) {}
              }
              this._refreshTacticalBar();
            };
          });
          const ob = bar.querySelector('#tb-od');
          if (ob) {
            ob.onclick = (e) => {
              e.stopPropagation();
              if (!this._v04Overdrive && money < 15) {
                this._toast('精液不足 15，无法开启强袭注入');
                return;
              }
              this._v04Overdrive = !this._v04Overdrive;
              this._refreshTacticalBar();
            };
          }
          this._syncBottomDock();
        } catch (e) {}
      },

      /** 奇物入库对齐与特质/场效同步（每次重算长期池自动执行） */
      _recomputeLongPool() {
        this._syncHiddenFlags();
        const v0 = readVars(this.win);
        const layer = Math.max(1, Number((v0._探索进程 && v0._探索进程.$当前层数) || 1) || 1);

        // 先对奇物描述/内置定义与干员特质做一次轻量幂等补全
        writeVars(this.win, (d) => {
          const cds = d['收藏品'] = (d['收藏品'] && typeof d['收藏品'] === 'object') ? d['收藏品'] : {};
          const ld = d['$收藏品获得层'] = (d['$收藏品获得层'] && typeof d['$收藏品获得层'] === 'object') ? d['$收藏品获得层'] : {};
          Object.keys(cds).forEach((nm) => {
            if (ld[nm] == null) ld[nm] = layer;
            const def = getRelicDef(nm);
            if (def && cds[nm] && typeof cds[nm] === 'object') {
              if (!cds[nm].描述 || cds[nm].描述 === '…') cds[nm].描述 = def.描述;
              if (def.year != null && !cds[nm].年份) { cds[nm].类型 = '年份对撞'; cds[nm].年份 = def.year; cds[nm].值 = def.yearVal; }
            }
          });
          // 干员主战与协战互斥归一化 + 自动补位空余协战席（新手无感享受到协战收益）+ 特质同步落卡
          const baseK = String((d['_探索进程'] || {}).$基底干员 || '');
          const roster = d['干员编队'] || {};
          const rKeys = Object.keys(roster).filter(k=>!k.startsWith("$"));
          rKeys.forEach((k) => {
            const op = roster[k];
            if (!op || typeof op !== 'object') return;
            if (k === baseK && op.协战) op.协战 = false;
            const trs = getOperatorTraits(k, op);
            if (trs.length && (!Array.isArray(op.特质) || op.特质.length !== trs.length)) op.特质 = trs;
          });
          if (!d.$切片?.$active || !d.$切片.$出战?.length) arrange(d,false,this._v04ManualUnassigned);

        });

        const v = readVars(this.win);
        const calc = computeV04PoolAndBattle(v, {
          chosenAxis: this._v04ChosenAxis || '',
          overdrive: !!this._v04Overdrive,
        });

        this._v04LastBreakdown = calc.breakdown;
        writeVars(this.win, (d) => {
          const lp = d['_长期总池'] = d['_长期总池'] || { 污染: { 未来: 0, 过往: 0, 现实: 0 }, 去量化: 0 };
          lp.污染 = { 未来: calc.longAxes.未来, 过往: calc.longAxes.过往, 现实: calc.longAxes.现实 };
          lp.去量化 = calc.longDeq;
          const sl = d['$切片'] = (d['$切片'] && typeof d['$切片'] === 'object') ? d['$切片'] : {};
          sl.$生效场效 = calc.scenes || [];
          // 把当前场效烙印同步到在场干员/敌方卡的 `烙印` 字段供检视
          const bMap = calc.brands || {};
          const rst = d['干员编队'] || {};
          Object.keys(rst).forEach((k) => {
            if (rst[k]) rst[k].烙印 = (bMap[k] || bMap[cleanName(k)] || []).join(' · ');
          });
          const enc = d['敌方库'] || {};
          Object.keys(enc).forEach((k) => {
            if (enc[k]) enc[k].烙印 = (bMap[k] || bMap[cleanName(k)] || []).join(' · ');
          });
        });
      },

      _computeNodeAxes() {
        const v = readVars(this.win);
        const calc = computeV04PoolAndBattle(v, {});
        return { year: calc.year, axes: calc.nodeAxes, applied: calc.applied, calc };
      },

      _evalBattle(t, deqBase, known, enemy, opts) {
        const v = readVars(this.win);
        const o = Object.assign({}, opts || {});
        if (enemy) o.enemyOverride = enemy;
        const calc = computeV04PoolAndBattle(v, o);
        if (calc.battle) return calc.battle;
        // 极端无敌方兜底
        return { winAxes: [], crushAxes: [], deq: deqBase, eq: 0, diff: deqBase, verdict: '胜', ePoll: { 未来: 0, 过往: 0, 现实: 0 }, advantage: true, breakTier: 1, need: 1, knownDelta: known };
      },

      /** 面向 AI 的精炼裁定文本（只陈述既定战果与破防档位，不解释任何公式与难度） */
      _battleVerdictText(b, deqBase, enemy, known) {
        const nodeType = (() => {
          try {
            const nd = ((readVars(this.win)['$切片'] || {}).$nodeData) || {};
            return (nd && nd.type) || State.nodeType || '作战';
          } catch (e) { return '作战'; }
        })();
        const sac = (() => {
          if (nodeType === '险路恶敌') return (Number(State.currentLayer) || 1) >= HIDDEN_LAYER ? 30 : 3;
          if (nodeType === '紧急作战') return 2;
          return 1;
        })();
        const lossTxt = '战败代价：核心生命 -' + sac + '（' + nodeType + '系数）；核心生命归零即本局失败。';
        const sacTxt = '正面战力不足以取胜：若未通过强袭或特殊手段逆转，将以献祭吞噬收场。' + lossTxt + 'ta仍会被收服。';
        const weakAxes = (b.winAxes && b.winAxes.length) ? b.winAxes.join('、') : '';
        const crushAxes = (b.crushAxes && b.crushAxes.length) ? b.crushAxes.join('、') : '';
        const head = '优势破防轴：' + (weakAxes || '无') + (crushAxes ? ('（其中超额崩坏轴：' + crushAxes + '）') : '') + '。';

        let judge = '';
        const dDirect = Number(b.directDiff != null ? b.directDiff : b.diff) || 0;
        if (b.advantage && dDirect > 0) {
          judge = '判定：可实施常识削弱（' + (b.breakTier === 2 ? '可打出超额崩坏，敌方战力减半且认知彻底重构' : '常规破防削弱敌方战力 25%') + '），且即便直接正面交锋亦可取胜。\n胜后收服。\n' + lossTxt;
        } else if (b.advantage && b.diff > 0) {
          judge = '判定：正面硬拼会败，但沿优势轴削弱后可以战胜（' + (b.breakTier === 2 ? '超额崩坏深层改写' : '削弱压制') + '）。\n先沿优势轴篡改常识削弱，再决胜收服。\n' + lossTxt;
        } else if (b.advantage && b.diff === 0) {
          judge = '判定：沿优势轴削弱后双方势均力敌，按相持博弈推进。\n' + lossTxt;
        } else if (b.advantage) {
          judge = '判定：虽可削弱，但常规削弱后战力仍处下风。\n' + sacTxt;
        } else if (dDirect > 0) {
          judge = '判定：三轴均未击穿抗性，但纯战力足以正面压制取胜。\n直接交锋即可，胜后收服。\n' + lossTxt;
        } else if (dDirect === 0) {
          judge = '判定：不可削弱，正面战力相持。\n' + lossTxt;
        } else {
          judge = '判定：常规三轴不可削弱，且正面战力落后。\n' + sacTxt;
        }
        return head + '\n' + judge;
      },

      /** 晋升费用：接入《人事部考勤打卡机》减 1 源石（下限 1） */
      _promoteCost() {
        let base = diffCtx(this._effDiff()).promoteCost;
        try {
          const cds = (readVars(this.win) || {})['收藏品'] || {};
          if (hasRelicInBag(cds, '人事部考勤打卡机')) base = Math.max(1, base - 1);
        } catch (e) {}
        return base;
      },

      _syncPromoteSentence() {
        try {
          let cost = diffCtx(this._diffLevel()).promoteCost;
          const v = readVars(this.win);
          if (hasRelicInBag(v['收藏品'] || {}, '人事部考勤打卡机')) cost = Math.max(1, cost - 1);
          const want = promoteSentence(cost);
          const prog = (v._探索进程) || {};
          const legacy = Object.prototype.hasOwnProperty.call(prog, '晋升说明');
          if (String(prog._晋升花费 || '') === want && !legacy) return false;
          writeVars(this.win, (d) => {
            const p = d['_探索进程'] = (d['_探索进程'] && typeof d['_探索进程'] === 'object') ? d['_探索进程'] : {};
            p._晋升花费 = want;
            if (Object.prototype.hasOwnProperty.call(p, '晋升说明')) delete p['晋升说明'];
          });
          return true;
        } catch (e) { return false; }
      },

      /** 五大分队开局经济与初始奇物/活化落盘 */
      _runDelta(lv, squad) {
        const sq = normalizeSquadName(squad);
        const ctx = diffCtx(lv);
        const d = { 核心生命: 0, 淫堕源石: 0, 精液: 0 };
        const notes = [];
        if (lv) { d.核心生命 -= ctx.hpPenalty; notes.push('难度' + lv + '：核心生命 −' + ctx.hpPenalty); }
        if (sq === '后勤分队') {
          d.淫堕源石 += 2; d.精液 += 25;
          notes.push('后勤分队：源石 +2、精液 +25、携《源石理财存折》');
        } else if (sq === '矛头分队') {
          notes.push('矛头分队：核心生命锁至 2、战力 +2、携《诸王的冠冕》');
        } else if (sq === '集群分队') {
          d.精液 += 10;
          notes.push('集群分队：协战槽 +1、变奏免增所知');
        } else if (sq === '我已启动分队') {
          notes.push('我已启动分队：主战干员直接活化，随机携 1 件纪元奇物');
        } else if (sq === '指挥分队') {
          notes.push('指挥分队：紧急 / 首领获胜后回 1，至开局上限，层间衰减减缓 5%');
        }
        return { delta: d, notes, ctx };
      },

      _applyRunDifficulty() {
        if (State.busyPhase === 'generating') return;
        const lv = Number.isFinite(State.pendingDifficulty) ? State.pendingDifficulty : this._effDiff();
        const squad = normalizeSquadName(State.pendingSquad || '后勤分队');
        const shortRun = (State.pendingShortRun != null) ? !!State.pendingShortRun : this._shortRunOn();
        const { delta, notes, ctx } = this._runDelta(lv, squad);
        this._v04NodePreviews = {};
        this._v04ChosenAxis = '';
        this._v04Overdrive = false;
        this._v04RosterChangedInNode = false;
        if (this._v04ManualUnassigned) this._v04ManualUnassigned.clear();

        writeVars(this.win, (d) => {
          (d._探索进程 ||= {}).$轮换 = { 层: 1, 战斗: {} };
          const diff = d['$难度'] = (d['$难度'] && typeof d['$难度'] === 'object') ? d['$难度'] : {};
          diff.档位 = lv;
          diff.分队 = squad;
          d['$衰减档'] = ctx.decay;
          d['$短对局'] = shortRun;

          const res = d['玩家资源'] = (d['玩家资源'] && typeof d['玩家资源'] === 'object') ? d['玩家资源'] : {};
          const num = (x) => Number(x) || 0;
          res.核心生命 = Math.max(1, num(res.核心生命) + num(delta.核心生命));
          res.淫堕源石 = Math.max(0, num(res.淫堕源石) + num(delta.淫堕源石));
          res.精液 = Math.max(0, num(res.精液) + num(delta.精液));

          const cds = d['收藏品'] = (d['收藏品'] && typeof d['收藏品'] === 'object') ? d['收藏品'] : {};
          const ld = d['$收藏品获得层'] = (d['$收藏品获得层'] && typeof d['$收藏品获得层'] === 'object') ? d['$收藏品获得层'] : {};
          const grantRelic = (rName) => {
            const rDef = getRelicDef(rName);
            if (!rDef) return;
            const entry = { 描述: rDef.描述, 类型: rDef.year ? '年份对撞' : '三维固定' };
            if (rDef.year) { entry.年份 = rDef.year; entry.值 = rDef.yearVal; }
            else if (rDef.flat) { entry.三维 = { 未来: rDef.flat.未来 || 0, 过往: rDef.flat.过往 || 0, 现实: rDef.flat.现实 || 0 }; }
            cds[rName] = entry;
            ld[rName] = 1;
          };

          if (squad === '后勤分队') {
            grantRelic('源石理财存折');
          } else if (squad === '矛头分队') {
            res.核心生命 = 2;
            grantRelic('诸王的冠冕');
          } else if (squad === '我已启动分队') {
            const eraRelics = ['切尔诺伯格旧校徽', '巴别塔残损棋子', '特里蒙弧光观测镜', '反击阵线配给券'];
            grantRelic(eraRelics[Math.floor(Math.random() * eraRelics.length)]);
            const baseK = String((d['_探索进程'] || {}).$基底干员 || '');
            const op = baseK && (d['干员编队'] || {})[baseK];
            if (op && !op.已晋升) {
              op.已晋升 = true;
              op.状态 = '活化';
              op.去量化 = (Number(op.去量化) || 5) + 2;
              const p = op.污染 = op.污染 || { 未来: 50, 过往: 50, 现实: 50 };
              let topAx = '未来';
              if ((Number(p.过往) || 0) > (Number(p[topAx]) || 0)) topAx = '过往';
              if ((Number(p.现实) || 0) > (Number(p[topAx]) || 0)) topAx = '现实';
              p[topAx] = Math.round(((Number(p[topAx]) || 50) + (100 - (Number(p[topAx]) || 50)) * 0.5) * 10) / 10;
              const pl = res.已晋升干员 = Array.isArray(res.已晋升干员) ? res.已晋升干员 : [];
              if (pl.indexOf(baseK) < 0) pl.push(baseK);
            }
          }

          const prog = d['_探索进程'] = (d['_探索进程'] && typeof d['_探索进程'] === 'object') ? d['_探索进程'] : {};
          let pCost = ctx.promoteCost;
          if (hasRelicInBag(cds, '人事部考勤打卡机')) pCost = Math.max(1, pCost - 1);
          prog._晋升花费 = promoteSentence(pCost);

          // 开局随机配发 1 块一次性密文板，供玩家在地图确认栏按需贴入节点
          const initCipher = rollRandomCipher([]);
          d['$密文板'] = { 持有: initCipher ? [initCipher] : [], 离场计数: 0 };
        });
        this._recomputeLongPool();
        return { 档位: lv, 分队: squad, 备注: notes, ctx, delta };
      },

      /** 升级版收藏品卡片渲染（展示稀有度色框、套装激活状态、清晰规则效果词条与当前生效徽标） */
      _colCardHTML(nm, c, isMedal) {
        let h = 0;
        for (let i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) % 360;
        const def = isMedal ? null : getRelicDef(nm);
        const rarity = def ? (def.稀有度 || '妙想') : '';
        const bg = 'linear-gradient(140deg,hsl(' + h + ',58%,62%),hsl(' + ((h + 42) % 360) + ',52%,42%))';
        const desc = (c && c.描述) ? c.描述 : (def ? def.描述 : '');
        const v = readVars(this.win);
        const cds = v['收藏品'] || {};

        let effLine = '';
        const tags = [];
        const mDef = isMedal ? MEDAL_DB[nm] : null;
        if (def) {
          effLine = def.效果 || '';
          tags.push('<em class="cc-tag">' + this._esc(rarity) + '</em>');
          if (def.套装 === '家电联姻') {
            const full = hasRelicInBag(cds, '滚筒洗衣机') && hasRelicInBag(cds, '大功率吹风机');
            tags.push('<em class="cc-tag' + (full ? ' set-on' : '') + '">家电联姻 ' + (full ? '2/2 已激活' : '1/2') + '</em>');
          } else if (def.套装 === '王权绝境') {
            const full = hasRelicInBag(cds, '诸王的冠冕') && hasRelicInBag(cds, '国王的新枪');
            tags.push('<em class="cc-tag' + (full ? ' set-on' : '') + '">王权绝境 ' + (full ? '2/2 已激活' : '1/2') + '</em>');
          } else if (def.套装 === '行政规训') {
            const full = hasRelicInBag(cds, '移动城市违停罚单') && hasRelicInBag(cds, '人事部保密协议复印件');
            tags.push('<em class="cc-tag' + (full ? ' set-on' : '') + '">行政规训 ' + (full ? '2/2 已激活' : '1/2') + '</em>');
          }
          const bd = this._v04LastBreakdown || computeV04PoolAndBattle(v, {}).breakdown || {};
          const hitNote = (bd.relicNotes || []).some((r) => r.名 === nm || (def.套装 && r.名.indexOf(def.套装) >= 0));
          if (hitNote) tags.push('<em class="cc-tag active-on">● 增益生效中</em>');
        } else if (!isMedal) {
          const val = (c && c.值 != null && c.值 !== '') ? String(c.值) : '';
          const yr = (c && c.年份) ? String(c.年份) : '';
          const tag = (c && c.标签 != null && c.标签 !== '') ? String(c.标签) : '';
          const ax3 = c && c.三维;
          if (yr && val) tags.push('<em class="cc-tag">纪元 ' + this._esc(yr) + '年 · 值 ' + this._esc(val) + '</em>');
          else if (ax3 && (ax3.未来 || ax3.过往 || ax3.现实)) {
            tags.push('<em class="cc-tag">未' + (ax3.未来 || 0) + ' / 过' + (ax3.过往 || 0) + ' / 现' + (ax3.现实 || 0) + '</em>');
          } else {
            if (val) tags.push('<em class="cc-tag">值 ' + this._esc(val) + '</em>');
            if (tag) tags.push('<em class="cc-tag">' + this._esc(tag) + '</em>');
          }
        } else {
          if (mDef && mDef.稀有) tags.push('<em class="cc-tag set-on">' + this._esc(mDef.稀有) + '</em>');
          if (c && c.标签) tags.push('<em class="cc-tag">' + this._esc(String(c.标签)) + '</em>');
          else if (mDef && mDef.标签) tags.push('<em class="cc-tag">' + this._esc(mDef.标签) + '</em>');
        }

        const iconChar = isMedal ? ((mDef && mDef.图标) || '◈') : '◆';
        const medalR = (isMedal && mDef && mDef.稀有) ? (' r-' + mDef.稀有) : '';
        return '<div class="cc-card' + (isMedal ? ' medal' : '') + (rarity ? (' r-' + rarity) : medalR) + '">'
          + '<span class="cc-icon" style="background:' + bg + '">' + iconChar + '</span>'
          + '<span class="cc-meta"><span class="cc-nm">' + this._esc(nm) + '</span>'
          + (desc ? '<span class="cc-desc">' + this._esc(desc) + '</span>' : '')
          + (effLine ? '<span class="cc-eff">' + this._esc(effLine) + '</span>' : '')
          + '<span class="cc-foot">' + tags.join('') + '</span></span></div>';
      },

      /** 升级版收藏品库页：收藏品（长期）+ 一次性密文板（单场贴入）+ 跨局蚀刻章图鉴（含未解锁目标） */
      _renderCollectPage() {
        const v = readVars(this.win);
        const cols = v['收藏品'] || {};
        const medals = v['蚀刻章'] || {};
        const cb = (v['$密文板'] && Array.isArray(v['$密文板'].持有)) ? v['$密文板'].持有 : [];
        const ck = Object.keys(cols);
        const mk = Object.keys(medals);
        const lockedMedals = Object.keys(MEDAL_DB).filter((nm) => !hasNamed(medals, nm));

        const cipherCards = cb.map((nm) => {
          const def = CIPHER_DB[nm];
          return '<div class="cc-card cipher">'
            + '<span class="cc-icon" style="background:linear-gradient(135deg,#b57cff,#58359e)">❖</span>'
            + '<span class="cc-meta"><span class="cc-nm">' + this._esc(nm) + '</span>'
            + (def ? '<span class="cc-eff">' + this._esc(def.简述) + '</span>' : '')
            + '<span class="cc-foot"><em class="cc-tag">' + this._esc((def && def.稀有度) || '妙想') + '</em>'
            + (def && def.标签 ? '<em class="cc-tag">' + this._esc(def.标签) + '</em>' : '')
            + '<em class="cc-tag active-on">出发前可选贴入 · 单场生效</em></span></span></div>';
        }).join('');

        const lockedCards = lockedMedals.map((nm) => {
          const def = MEDAL_DB[nm];
          return '<div class="cc-card medal medal-locked">'
            + '<span class="cc-icon" style="background:rgba(120,140,170,.35)">?</span>'
            + '<span class="cc-meta"><span class="cc-nm">' + this._esc(nm) + '</span>'
            + '<span class="cc-desc">' + this._esc(def.描述) + '</span>'
            + '<span class="cc-foot"><em class="cc-tag">' + this._esc(def.标签) + '</em><em class="cc-tag">未解锁</em></span></span></div>';
        }).join('');

        const body = '<div class="pg-sec">🧺 收藏品（本局常驻 · ' + ck.length + ' 件）</div>'
          + (ck.length
            ? '<div class="cc-grid">' + ck.map((nm) => this._colCardHTML(nm, cols[nm] || {}, false)).join('') + '</div>'
            : '<div class="pg-empty">本局暂无收藏品。</div>')
          + '<div class="pg-sec">📜 密文板（本局一次性 · 出发前往节点前按需贴入 · ' + cb.length + '/6 块）</div>'
          + (cb.length
            ? '<div class="cc-grid">' + cipherCards + '</div>'
            : '<div class="pg-empty">当前未持有密文板（通过作战、安全屋或险路恶敌获取）。</div>')
          + '<div class="pg-sec">◈ 蚀刻章（跨局永久保留 · 已解锁 ' + mk.length + ' 枚）</div>'
          + '<div class="cc-grid">'
          + mk.map((nm) => this._colCardHTML(nm, medals[nm] || {}, true)).join('')
          + lockedCards
          + '</div>';
        this._openPage(this._pageHeadHTML('◆ 收藏品库', '收藏品 ' + ck.length + ' 件　密文板 ' + cb.length + ' 块　蚀刻章 ' + mk.length + ' 枚', '')
          + '<div class="pg-body"><div class="pg-main ds-scroll">' + body + '</div></div>');
      },

      /** 升级版干员宽卡：叠加「主战 / ★协战」角标与特质微胶囊 */
      _opCardHTML(k, op, sel, showIdx) {
        const nm = String(k);
        const art = opArt(k, artEliteOf(op));
        const p = (op && op.污染) || {};
        const promoted = !!(op && op.已晋升);
        const stage = promoted ? '活化' : ((op && op.状态) || '—');
        const ribbonCls = promoted ? ' gold' : ((op && op.状态 === '正常') ? ' dim' : '');
        const v = readVars(this.win);
        const baseKey = String((v['_探索进程'] || {}).$基底干员 || '');
        const assists = getActiveAssists(v);
        const isBase = !showIdx && k === baseKey;
        const isAst = !showIdx && assists.indexOf(k) >= 0;
        const traits = getOperatorTraits(k, op).slice(0, 3);

        return '<div class="du-card' + (sel ? ' sel' : '') + '" data-k="' + this._esc(k) + '">'
          + '<span class="du-ribbon' + ribbonCls + '">' + this._esc(stage) + '</span>'
          + (isBase ? '<span class="du-base-mark">◈ 主战</span>' : (isAst ? '<span class="du-assist-mark">★ 协战</span>' : ''))
          + '<div class="du-art"><img src="' + art + '" alt=""></div>'
          + '<div class="du-meta">'
          + '<div class="du-nm">' + this._esc(nm) + '</div>'
          + (traits.length ? '<div class="du-traits-mini">' + traits.map((t) => '<em>' + this._esc(t) + '</em>').join('') + '</div>' : '')
          + '<div class="du-row">'
          + '<span class="du-radar">' + this._radarSVG([p.未来, p.过往, p.现实], 70) + '</span>'
          + '<span class="du-nums">'
          + '<i>去量化 <b>' + this._num(op && op.去量化) + '</b></i>'
          + '<i>未 <b>' + this._num(p.未来) + '</b> 过 <b>' + this._num(p.过往) + '</b> 现 <b>' + this._num(p.现实) + '</b></i>'
          + '</span></div></div>'
          + '<span class="du-lv">' + this._num(op && op.去量化) + '</span>'
          + '</div>';
      },

      /** 升级版干员详情左栏：整合「特质 / 场效烙印 / 主战与协战席位快捷切换」 */
      _opDetailHTML(k, source, mode) {
        if (!k) return '<div class="dt-empty">轻触右侧干员卡<br>查看她的数值、特质与协战席位</div>';
        const v = readVars(this.win);
        const isSpec = source === '标本库';
        const nm = String(k);
        const op = (isSpec ? ((specFind(v, k) || {}).rec || {}) : ((v[source] || {})[k] || {}));
        const p = op.污染 || {};
        const traits = getOperatorTraits(k, op);
        const brandStr = String(op.烙印 || '').trim();
        const expKeys = (obj) => (obj && typeof obj === 'object') ? Object.keys(obj) : [];

        const narr = '<div class="ins-sec"><b>外貌特征</b><br>' + this._esc(opFieldsText(op.外貌特征, ['年龄', '身体特征', '服装描述'])) + '</div>'
          + '<div class="ins-sec"><b>色情设定</b><br>' + this._esc(opFieldsText(op.色情设定, ['敏感部位', '名器特点', '淫化表现'])) + '</div>'
          + '<div class="ins-sec"><b>对玩家的态度</b><br>' + this._esc(op.对玩家的态度 || '未知') + '</div>'
          + '<div class="ins-sec"><b>经历记录</b><br>'
          + (expKeys(op.经历记录).map((t) => '· ' + this._esc(t) + '：' + this._esc(op.经历记录[t] || '')).join('<br>') || '暂无记录')
          + '</div>';

        const baseKey = String((v['_探索进程'] || {}).$基底干员 || '');
        const assists = getActiveAssists(v);
        const cap = maxAssistSlots(v);
        const isBase = !isSpec && k === baseKey;
        const isAst = !isSpec && assists.indexOf(k) >= 0;
        const promoted = !!(op.已晋升 || op.状态 === '活化');

        const seatHTML = (!isSpec && source === '干员编队' && !this._replayOn())
          ? '<div style="margin:6px 0 8px;padding:7px 9px;background:rgba(255,255,255,.04);border-radius:4px;font-size:11.5px;border-left:2px solid ' + (isBase ? '#ffd25c' : (isAst ? '#5ac8ff' : 'rgba(140,175,230,.3)')) + '">'
            + '<div style="color:#9fb6d6">出战席位：'
            + (isBase ? '<b style="color:#ffd875">主战</b>'
              : (isAst ? '<b style="color:#8ef2f8">协战（' + assists.length + '/' + cap + '）</b>'
                : '待命')) + '</div>'
            + '</div>'
          : '';

        const tagRow = (traits.length || brandStr)
          ? '<div class="v04-tags" style="justify-content:center;margin:4px 0 6px">'
            + (brandStr ? '<span class="v04-tag brand">◈ ' + this._esc(brandStr) + '</span>' : '')
            + traits.map((t) => '<span class="v04-tag">' + this._esc(t) + '</span>').join('')
            + '</div>'
          : '';

        const num = tagRow + seatHTML
          + '<div style="text-align:center;margin:2px 0 6px">'
          + '<span class="kv">去量化 <b>' + this._num(op.去量化) + '</b></span>'
          + (promoted ? '<span class="kv">阶段 <b style="color:#ffd875">活化</b></span>' : '<span class="kv">阶段 <b>' + this._esc(op.状态 || '侵蚀') + '</b></span>')
          + '</div>'
          + '<div style="text-align:center;margin:6px 0">' + this._radarSVGLabeled([p.未来, p.过往, p.现实]) + '</div>';

        return '<div class="dt-card">'
          + '<div class="dt-top"><img src="' + opArt(k, isSpec ? this._specElite : artEliteOf(op)) + '" alt="">'
          + '<span class="dt-id"><span class="dt-name">' + this._esc(nm) + '</span>'
          + '<span class="dt-state">状态 <b>' + this._esc(op.状态 || '?') + '</b>　已晋升 <b>' + (op.已晋升 ? '是' : '否') + '</b></span></span></div>'
          + (isSpec
            ? '<div class="dt-arts"><button class="dt-art' + (this._specElite ? '' : ' on') + '" data-e="0">精一胸像</button>'
              + '<button class="dt-art' + (this._specElite ? ' on' : '') + '" data-e="1">精二胸像</button>'
              + '<button class="dt-btn" data-sp-rename="' + this._esc(k) + '" title="改名字">✎ 改名</button></div>'
            : '')
          + '<div class="dt-tabs">'
          + '<div class="dt-tab' + (mode === 'narr' ? '' : ' on') + '" data-m="num">数值 / 席位</div>'
          + '<div class="dt-tab' + (mode === 'narr' ? ' on' : '') + '" data-m="narr">叙事档案</div></div>'
          + '<div class="dt-body">' + (mode === 'narr' ? narr : num) + '</div></div>';
      },

      /** 干员编队页绑定席位切换按钮 */
      _renderOpBrowser(source) {
        const v = readVars(this.win);
        const bag = v[source] || {};
        const keys = Object.keys(bag).sort((a, b) => cleanName(a).localeCompare(cleanName(b), 'zh'));
        const isReplayHome = this._replayOn();
        const promoteLocked = !isReplayHome && !this._nodeCanLeave();
        const assists = getActiveAssists(v);
        const cap = maxAssistSlots(v);
        const extra = isReplayHome ? ''
          : '<button class="mini-btn' + (promoteLocked ? ' gray gate-locked' : '') + '" id="pg-promote"'
            + (promoteLocked ? ' disabled' : '')
            + ' title="' + (promoteLocked ? '战斗未结算：主目标收服前不能临战晋升' : '晋升（一次最多 ' + PROMOTE_MAX + ' 人）') + '">⬆ 晋升</button>';
        const subOut = isReplayHome
          ? (keys.length ? ('在编 ' + keys.length + ' 位　重玩模式') : '重玩模式')
          : (keys.length ? ('在编 ' + keys.length + ' 位　协战席 ' + assists.length + '/' + cap) : '');
        const list = keys.length
          ? '<div class="du-grid">' + keys.map((k) => this._opCardHTML(k, bag[k] || {}, false, isSpecimenKey(k))).join('') + '</div>'
          : '<div class="pg-empty">编队为空。<br>出门探索时收服的干员会出现在这里。</div>';
        const pg = this._openPage(
          this._pageHeadHTML('▣ 干员编队', subOut, extra)
          + '<div class="pg-body">'
          + '<div class="pg-side ds-scroll" id="pg-side">' + this._opDetailHTML('', source, 'num') + '</div>'
          + '<div class="pg-main ds-scroll" id="pg-main">' + list + '</div>'
          + '</div>'
        );
        const side = pg.querySelector('#pg-side');
        let selKey = '';
        let selMode = 'num';
        const bindSideActions = () => {
          side.querySelectorAll('.dt-tab').forEach((t) => {
            t.onclick = () => { selMode = t.dataset.m === 'narr' ? 'narr' : 'num'; paintSide(); };
          });
        };
        const paintSide = () => { side.innerHTML = this._opDetailHTML(selKey, source, selMode); bindSideActions(); };
        pg.querySelectorAll('#pg-main .du-card').forEach((card) => {
          card.onclick = () => {
            selKey = (card.dataset.k === selKey) ? '' : card.dataset.k;
            pg.querySelectorAll('#pg-main .du-card').forEach((c) => c.classList.toggle('sel', c.dataset.k === selKey));
            paintSide();
          };
        });
        const pb = pg.querySelector('#pg-promote');
        if (pb) {
          pb.onclick = () => {
            if (!this._replayOn() && !this._nodeCanLeave()) {
              this._uiAlert('本节点还在战斗中：主目标收服之后才能晋升。', '晋升已锁定');
              return;
            }
            this._renderPromote();
          };
        }
      },

      /** 地图节点预生成切片（保证「所知」观测与「拨动时序」所见即进门真实遭遇） */
      _ensureNodePreview(type, colIdx, nodeIdx) {
        const layer = Math.max(1, Number((readVars(this.win)['_探索进程'] || {}).$当前层数) || State.currentLayer || 1);
        const pKey = 'L' + layer + 'C' + (colIdx || 0) + 'N' + (nodeIdx || 0) + '|' + type;
        if (this._v04NodePreviews && this._v04NodePreviews[pKey]) return this._v04NodePreviews[pKey];
        if (typeof TUTORIAL_MODE !== 'undefined' && TUTORIAL_MODE && typeof this._tutorialNodePreset === 'function') {
          const tp = this._tutorialNodePreset(type, colIdx || 0, layer);
          const snapTut = {
            pKey, type, layer, col: colIdx || 0, seq: nodeIdx || 0,
            basePreset: tp ? JSON.parse(JSON.stringify(tp)) : null,
            baseYear: 1098, shiftSteps: 0, year: 1098, allCarried: false, wouldBeName: '', hiddenEv: null,
          };
          if (!this._v04NodePreviews) this._v04NodePreviews = {};
          this._v04NodePreviews[pKey] = snapTut;
          return snapTut;
        }

        const v = readVars(this.win);
        const poolLayer = this._poolForLayer(layer);
        const carried = new Set(Object.keys(v['干员编队'] || {}));
        const pick = (list) => {
          const enabled = (list || []).filter((e) => isNameEnabled(e && e.name));
          if (!enabled.length) return null;
          const fresh = enabled.filter((e) => !carried.has(e && e.name));
          if (!fresh.length) {
            const w = enabled[Math.floor(Math.random() * enabled.length)];
            return { __allCarried: true, name: (w && w.name) || '' };
          }
          return fresh[Math.floor(Math.random() * fresh.length)];
        };
        const pickFirstReal = (lists) => {
          let marker = null;
          for (const l of lists) {
            const r = pick(l);
            if (r && !r.__allCarried) return r;
            if (r && r.__allCarried && !marker) marker = r;
          }
          return marker;
        };

        let hiddenEv = null;
        if (type === '不期而遇' && layer < HIDDEN_LAYER) {
          this._syncHiddenFlags();
          hiddenEv = this._rollHiddenEvent();
        }
        let preset = null;
        if (type === '安全屋' || type === '诡意行商') {
          preset = null;
        } else if (hiddenEv) {
          preset = pickFirstReal([poolLayer.非作战, poolLayer.作战]);
        } else if (type === '不期而遇' && Math.random() < 0.5) {
          preset = null;
        } else if (type === '作战' || type === '紧急作战') {
          preset = pick(poolLayer.作战);
        } else if (type === '险路恶敌') {
          preset = this._pickDanger(layer);
        } else {
          preset = pick(poolLayer.非作战);
        }

        // 家电联姻两件套引线：若齐套且两人皆未入队，作战/不期而遇优先牵引其中一人登场
        const cds = v['收藏品'] || {};
        if (!hiddenEv && preset && !preset.__allCarried && (type === '作战' || type === '紧急作战' || type === '不期而遇')) {
          if (hasRelicInBag(cds, '滚筒洗衣机') && hasRelicInBag(cds, '大功率吹风机')) {
            const hasT = carried.has('提丰'), hasR = carried.has('莱伊');
            if (!hasT && !hasR) {
              const targetNm = Math.random() < 0.5 ? '提丰' : '莱伊';
              if (isNameEnabled(targetNm) && POOL_BY_NAME[targetNm]) preset = POOL_BY_NAME[targetNm];
            }
          }
        }

        const allCarried = !!(preset && preset.__allCarried);
        const wouldBeName = allCarried ? String(preset.name || '') : '';
        const basePreset = allCarried ? null : (preset ? JSON.parse(JSON.stringify(preset)) : null);

        // 盲押机制：地图确认栏阶段不提前揭露原定年份，真正出发进场时再掷出 baseYear 并按目标分段区间结算拨动结果
        const snap = { pKey, type, layer, col: colIdx || 0, seq: nodeIdx || 0, basePreset, shiftSteps: 0, ciphers: [], allCarried, wouldBeName, hiddenEv };
        if (!this._v04NodePreviews) this._v04NodePreviews = {};
        this._v04NodePreviews[pKey] = snap;
        return snap;
      },

      /** 确认栏 HTML：整合「主战+协战速览」「盲押 3 年时序拨动」「一次性密文板宣告」 */
      _nodeConfirmHTML(type, colIdx, nodeIdx) {
        const t = String(type || '');
        const combat = isCombatNodeType(t);
        const en = NODE_TYPE_EN[t] || '';
        const info = NODE_INFO_TEXT[t] || '';
        const v = readVars(this.win);
        const known = Math.trunc(Number((v['玩家资源'] || {}).所知) || 0);
        const assists = getActiveAssists(v);
        const cap = maxAssistSlots(v);

        let assistBar = '';
        if (combat) {
          assistBar = '<div class="nc-assists" id="nc-assists">'
            + '<span>协战 (' + assists.length + '/' + cap + ')</span>'
            + (assists.length
              ? assists.map((k) => '<img src="' + this._esc(opAva(k)) + '" alt="' + this._esc(k) + '">').join('')
              : '<span style="color:#6f829e">未挂载 · 点此编组</span>')
            + '</div>';
        }

        let eraBox = '';
        let cipherBox = '';
        if (t !== '安全屋' && t !== '诡意行商') {
          const snap = this._ensureNodePreview(t, colIdx || 0, nodeIdx || 0);
          const steps = Math.max(-2, Math.min(2, Math.trunc(Number(snap.shiftSteps) || 0)));
          snap.shiftSteps = steps;
          if (!Array.isArray(snap.ciphers)) snap.ciphers = [];
          // 盲押代价规则：第一档 ±3 年免费（所知 +0），第二档 ±6 年才增加所知 +1
          const pendingCost = Math.abs(steps) >= 2 ? 1 : 0;
          const targetNm = (snap.basePreset && snap.basePreset.name) ? snap.basePreset.name : '';

          const revealRisk = known >= 1;
          const revealTraits = known >= 3 && !!targetNm;
          const trList = revealTraits ? getOperatorTraits(targetNm, null) : [];
          const riskTxt = revealRisk ? eraRiskLabel(targetNm) : '所知 ≥ 1 可探明时序风险';

          const disBack = (steps <= -2) ? ' disabled' : '';
          const disFwd = (steps >= 2) ? ' disabled' : '';
          const backLbl = steps === 2 ? '◂ 回拨 -3年 (退还所知)'
            : (steps === 1 ? '◂ 回拨 -3年 (归零)'
              : (steps === -1 ? '◂ 溯往 -3年 (所知+1)'
                : (steps <= -2 ? '◂ 溯往 -3年 (已满)' : '◂ 溯往 -3年 (免费)')));
          const fwdLbl = steps === -2 ? '▸ 回拨 +3年 (退还所知)'
            : (steps === -1 ? '▸ 回拨 +3年 (归零)'
              : (steps === 1 ? '▸ 跃迁 +3年 (所知+1)'
                : (steps >= 2 ? '▸ 跃迁 +3年 (已满)' : '▸ 跃迁 +3年 (免费)')));
          const shiftNote = steps !== 0
            ? '<div class="nc-era-traits" style="color:#ffd875">已预约 ' + (steps > 0 ? '+' : '') + (steps * 3) + '年 · '
              + (pendingCost > 0 ? ('所知 +' + pendingCost) : '免费档') + '</div>'
            : '<div class="nc-era-tag" style="margin-top:3px">±3年 免费 · ±6年 所知+1</div>';

          eraBox = '<div class="nc-era-box" id="nc-era-box">'
            + '<div class="nc-era-top">'
            + '<span class="nc-era-yr">' + (steps !== 0 ? ('盲押时序 · ' + (steps > 0 ? '+' : '') + (steps * 3) + ' 年') : '纪元迷雾 · 盲押时序') + '</span>'
            + '<span class="nc-era-tag">' + (revealRisk ? '已探查区间特征' : '未观测') + '</span>'
            + '</div>'
            + '<div class="nc-era-axes" style="color:' + (revealRisk ? '#9fd8ff' : '#859ab8') + '">' + this._esc(riskTxt) + '</div>'
            + (revealTraits && trList.length ? '<div class="nc-era-traits">目标气息：' + this._esc(trList.join(' · ')) + '</div>' : '')
            + shiftNote
            + '<div class="nc-shift-row">'
            + '<button type="button" class="nc-shift-btn" data-shift="-1"' + disBack + '>' + backLbl + '</button>'
            + '<button type="button" class="nc-shift-btn" data-shift="1"' + disFwd + '>' + fwdLbl + '</button>'
            + '</div></div>';

          // 一次性密文板宣告区（持有至少 1 块时展示，点击切换贴入本场）
          const ownedCiphers = (v['$密文板'] && Array.isArray(v['$密文板'].持有)) ? v['$密文板'].持有 : [];
          if (ownedCiphers.length) {
            const cCap = maxCipherSlots(v);
            // 过滤掉已不在手头的历史勾选
            snap.ciphers = snap.ciphers.filter((nm) => ownedCiphers.indexOf(nm) >= 0).slice(0, cCap);
            const pills = ownedCiphers.map((nm) => {
              const def = CIPHER_DB[nm];
              const on = snap.ciphers.indexOf(nm) >= 0;
              const shortNm = nm.replace(/^密文·/, '');
              return '<button type="button" class="nc-cipher-pill' + (on ? ' on' : '') + '" data-cipher="' + this._esc(nm) + '" title="' + this._esc((def && def.简述) || nm) + '">'
                + (on ? '✦ ' : '◇ ') + this._esc(shortNm) + '</button>';
            }).join('');
            cipherBox = '<div class="nc-cipher-box" id="nc-cipher-box">'
              + '<div class="nc-cipher-top"><span>📜 密文板宣告（单场消耗）</span><span>' + snap.ciphers.length + ' / ' + cCap + '</span></div>'
              + '<div class="nc-cipher-list">' + pills + '</div>'
              + '</div>';
          }
        }

        const duty=sorties(v), selected=[v._探索进程?.$基底干员,...assists].filter(Boolean);
        const last=selected.filter(k=>duty.left(k)===1).map(k=>this._esc(cleanName(k)));
        const nextBoss=[3,5,6].includes(duty.layer)&&colIdx===this._layerCols(duty.layer)-2;
        const warning=last.length&&t!=='险路恶敌' ? '<b style="color:#ffc675"> · '+last.join('、')+(nextBoss?' 出战后将错过首领战':' 最后一次')+'</b>' : '';
        const pairs=findActiveCpPairs(selected);
        const axes=RECRUIT_AXES.filter(ax=>selected.some(k=>v.干员编队?.[k]?.专长轴===ax));
        const ribbon='<div style="font-size:12px;color:#87e1cb;flex-shrink:0;max-width:100%;white-space:normal">'+
          (duty.free?'∞ 不限出击':selected.map(k=>this._esc(cleanName(k))+' '+duty.badge(k)).join('　'))+warning+
          (axes.length?'<br>专长 · '+axes.join('、')+' +5':'')+
          (pairs.length?'　旧识 · '+pairs.map(p=>p.a+'×'+p.b).join('、')+' 全轴 +5':'')+
          '<br>'+(t==='险路恶敌'?'首领奇物':duty.quota?'本层奇物 '+'◆'.repeat(duty.quota)+'◇'.repeat(2-duty.quota):'本层奇物已发放完毕')+'</div>';
        return '<div class="nc-head">'
          + '<span class="nc-band"></span>'
          + '<span class="nc-title">' + this._esc(t) + (en ? '<i>' + en + '</i>' : '') + '</span>'
          + '</div>'
          + (combat ? (this._nodeBaseBoxHTML() + assistBar + ribbon)
            : (info ? '<div class="nc-info"><span class="nc-info-tag">INFO</span><span>' + this._esc(info) + '</span></div>' : ''))
          + eraBox
          + cipherBox
          + '<span class="nc-spacer"></span>'
          + '<button class="nc-go" id="nc-go" type="button">出发前往<i>READY TO</i></button>';
      },

      /** 同步刷新确认栏里的主战与协战条（编组台关闭后即刻生效） */
      _refreshNodeConfirmBase() {
        try {
          const el = this.win.document.getElementById('node-confirm');
          if (!el || !State.nodeConfirm) return;
          const { type, col, idx } = State.nodeConfirm;
          el.innerHTML = this._nodeConfirmHTML(type, col, idx);
          this._bindNodeConfirmEvents(el, type, col, idx);
        } catch (e) {}
      },

      _openNodeConfirm(type, colIdx, nodeIdx) {
        this._closeNodeConfirm(true);
        // 每次新打开确认栏先将未出发节点的待生效偏移与密文勾选归零（防止遗留未结账偏移）
        try {
          if (this._v04NodePreviews) {
            Object.keys(this._v04NodePreviews).forEach((k) => {
              const s = this._v04NodePreviews[k];
              if (s) {
                s.shiftSteps = 0;
                s.ciphers = [];
              }
            });
          }
        } catch (e) {}
        const doc = this.win.document;
        const el = doc.createElement('div');
        el.id = 'node-confirm';
        el.className = nodeAccentClass(type);
        el.innerHTML = this._nodeConfirmHTML(type, colIdx, nodeIdx);
        doc.body.appendChild(el);
        State.nodeConfirm = { key: type + '|' + colIdx + '|' + nodeIdx, type: type, col: colIdx, idx: nodeIdx };
        this._bindNodeConfirmEvents(el, type, colIdx, nodeIdx);
      },

      _bindNodeConfirmEvents(el, type, colIdx, nodeIdx) {
        const go = el.querySelector('#nc-go');
        if (go) go.onclick = (e) => { e.stopPropagation(); this._confirmEnterNode(); };
        const bx = el.querySelector('#nc-base');
        if (bx) bx.onclick = (e) => { e.stopPropagation(); try { this._openBasePicker(); } catch (err) {} };
        const axBar = el.querySelector('#nc-assists');
        if (axBar) axBar.onclick = (e) => { e.stopPropagation(); try { this._openBasePicker(); } catch (err) {} };
        el.querySelectorAll('[data-shift]').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            if (State.busyPhase === 'generating' || State.failed) return;
            const stepDelta = Math.trunc(Number(btn.getAttribute('data-shift')) || 0);
            if (!stepDelta) return;
            const snap = this._ensureNodePreview(type, colIdx, nodeIdx);
            const oldSteps = Math.max(-2, Math.min(2, Math.trunc(Number(snap.shiftSteps) || 0)));
            const nextSteps = Math.max(-2, Math.min(2, oldSteps + stepDelta));
            if (nextSteps === oldSteps) {
              this._toast('已触及单节点盲押限额（±2 档 / ±6 年）');
              return;
            }
            const oldCost = Math.abs(oldSteps) >= 2 ? 1 : 0;
            const nextCost = Math.abs(nextSteps) >= 2 ? 1 : 0;
            const isRefund = nextCost < oldCost;
            snap.shiftSteps = nextSteps;
            el.innerHTML = this._nodeConfirmHTML(type, colIdx, nodeIdx);
            this._bindNodeConfirmEvents(el, type, colIdx, nodeIdx);
            const yrTxt = nextSteps === 0 ? '原定时序' : ((nextSteps > 0 ? '+' : '') + (nextSteps * 3) + ' 年');
            const costMsg = nextCost > 0
              ? ('出发结算 所知 +' + nextCost)
              : '免费档 · 不增所知';
            this._toast(isRefund
              ? ('已回拨至 ' + yrTxt + '，退还 1 点待结所知（' + costMsg + '）')
              : ('已预约盲押 ' + yrTxt + '（出发时按目标真实年代结算，' + costMsg + '）'));
          };
        });
        el.querySelectorAll('[data-cipher]').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            if (State.busyPhase === 'generating' || State.failed) return;
            const nm = btn.getAttribute('data-cipher');
            if (!nm) return;
            const snap = this._ensureNodePreview(type, colIdx, nodeIdx);
            if (!Array.isArray(snap.ciphers)) snap.ciphers = [];
            const idxC = snap.ciphers.indexOf(nm);
            const cCap = maxCipherSlots(readVars(this.win));
            if (idxC >= 0) {
              snap.ciphers.splice(idxC, 1);
            } else {
              if (snap.ciphers.length >= cCap) {
                this._toast('本场最多贴入 ' + cCap + ' 块密文板（行政规训 2 件套可扩至 3 块）');
                return;
              }
              snap.ciphers.push(nm);
            }
            el.innerHTML = this._nodeConfirmHTML(type, colIdx, nodeIdx);
            this._bindNodeConfirmEvents(el, type, colIdx, nodeIdx);
          };
        });
      },

      /** 升级版进节点：盲押 3 年真实判定 + 越界惩罚特效/回滚/电毙判定 + 密文板消耗 + 家电联姻互召 */
      _enterNode(type, colIdx, nodeIdx) {
        if (State.busyPhase === 'generating' || State.failed) return;
        try {
          const lp = Number((readVars(this.win)['_探索进程'] || {}).$当前层数);
          if (isFinite(lp) && lp > 0 && lp !== Number(State.currentLayer)) {
            State.currentLayer = lp;
            State.mapCache = null;
          }
        } catch (e) {}
        this._recomputeLongPool();
        this._closeNodeConfirm(true);
        this._v04ChosenAxis = '';
        this._v04Overdrive = false;
        this._v04RosterChangedInNode = false;

        const col = colIdx != null ? colIdx : 0;
        const seq = nodeIdx != null ? nodeIdx : 0;
        const layer = State.currentLayer;
        const nodeId = 'L' + layer + 'C' + col + 'N' + seq;

        const prevSlice = readVars(this.win)['$切片'] || {};
        const prevYear = Number(prevSlice.$上一节点年份 || prevSlice.$当前时间点 || 0) || 0;

        const snap = this._ensureNodePreview(type, col, seq);
        if (this._v04NodePreviews) delete this._v04NodePreviews[snap.pKey];
        // 仅在真正出发进入节点时结算最终代价：第一档 ±3 年免费（+0），第二档 ±6 年（所知 +1）
        const shiftSteps = Math.max(-2, Math.min(2, Math.trunc(Number(snap.shiftSteps) || 0)));
        const shiftCost = Math.abs(shiftSteps) >= 2 ? 1 : 0;
        if (shiftCost > 0) {
          writeVars(this.win, (d) => {
            const r = d['玩家资源'] = d['玩家资源'] || {};
            r.所知 = (Number(r.所知) || 0) + shiftCost;
          });
        }

        const hiddenEv = snap.hiddenEv;
        const allCarried = !!snap.allCarried;
        const wouldBeName = snap.wouldBeName || '';
        let preset = snap.basePreset ? JSON.parse(JSON.stringify(snap.basePreset)) : null;

        // 真正进场时才掷出该角色的“原定时间点”，再按角色真实分段年代检验盲押是否成功/跨段/越界
        const targetNmForEra = (preset && preset.name) ? preset.name : '';
        const baseYear = (typeof TUTORIAL_MODE !== 'undefined' && TUTORIAL_MODE)
          ? 1098
          : rollPersonYear(targetNmForEra);
        const shiftRes = (type !== '安全屋' && type !== '诡意行商')
          ? resolveTimeShift(targetNmForEra, baseYear, shiftSteps)
          : { baseYear, targetYear: baseYear, finalYear: baseYear, status: 'none', penalty: null };

        const year = Number(shiftRes.finalYear) || baseYear;
        const shiftSucceeded = shiftRes.status === 'ok' || shiftRes.status === 'segment_jump';
        let timeShiftNote = '';

        if (shiftRes.status === 'segment_jump') {
          this._toast('时序跨段折跃 → 泰拉历 ' + year + ' 年（多段角色无损跳变）');
          this._grantMedal('跨段折跃者');
          timeShiftNote = '\n（时序拨动触发跨段折跃：未发生溢出，节点锁定至泰拉历 ' + year + ' 年。）';
        } else if (shiftRes.status === 'overflow_early') {
          this._playTimePenaltyFX('electric', shiftRes, targetNmForEra);
          let hpAfter = 1;
          writeVars(this.win, (d) => {
            const r = d['玩家资源'] = d['玩家资源'] || {};
            r.核心生命 = Math.max(0, (Number(r.核心生命) || 0) - 1);
            hpAfter = r.核心生命;
          });
          this._grantMedal('高压防萝莉控测试员');
          this.refreshStats();
          if (hpAfter <= 0) {
            this._enterFailedState();
            try {
              const fb = this.win.document.getElementById('fail-banner');
              if (fb) {
                const tEl = fb.querySelector('.fb-title');
                const sEl = fb.querySelector('.fb-sub');
                if (tEl) tEl.textContent = '⚡ 本局已失败 · 时序伦理熔断';
                if (sEl) sEl.innerHTML = '我电死你个萝莉控！<br>盲押时间跌破<' + this._esc(cleanName(targetNmForEra || '目标')) + '>最早年代下限，核心生命归零当场电毙。';
              }
            } catch (e) {}
            return;
          }
          timeShiftNote = '\n【时序伦理熔断】盲押往昔跌破目标最早年代下限（触发高压防萝莉控电击，核心生命已 -1，前端已扣费勿重扣；修改已被拒绝并强制回滚至原定 ' + year + ' 年）。';
        } else if (shiftRes.status === 'overflow_late') {
          this._playTimePenaltyFX('overflow', shiftRes, targetNmForEra);
          let lostM = 0;
          writeVars(this.win, (d) => {
            const r = d['玩家资源'] = d['玩家资源'] || {};
            const curM = Number(r.精液) || 0;
            lostM = Math.min(curM, 8);
            r.精液 = curM - lostM;
          });
          this._grantMedal('服务器内存溢出');
          this.refreshStats();
          timeShiftNote = '\n【泰拉服务器#0 数据溢出】盲押未来超出目标年代上限（扣除 ' + lostM + ' 精液修复费，前端已扣费勿重扣；修改已被拒绝并强制回滚至原定 ' + year + ' 年）。';
        }

        // 消费玩家在地图确认栏勾选的一次性密文板
        const plantedCiphers = [];
        let cipherRefundNote = '';
        if (type !== '安全屋' && type !== '诡意行商' && Array.isArray(snap.ciphers) && snap.ciphers.length) {
          const vPreC = readVars(this.win);
          const cCap = maxCipherSlots(vPreC);
          const cdsPreC = vPreC['收藏品'] || {};
          const hasAdminSet = hasRelicInBag(cdsPreC, '移动城市违停罚单') && hasRelicInBag(cdsPreC, '人事部保密协议复印件');
          writeVars(this.win, (d) => {
            const cb = d['$密文板'] = (d['$密文板'] && typeof d['$密文板'] === 'object') ? d['$密文板'] : { 持有: [], 离场计数: 0 };
            const bag = Array.isArray(cb.持有) ? cb.持有.slice() : [];
            snap.ciphers.slice(0, cCap).forEach((nm) => {
              const i = bag.indexOf(nm);
              if (i >= 0) {
                bag.splice(i, 1);
                plantedCiphers.push(nm);
              }
            });
            cb.持有 = bag;
            if (hasAdminSet && plantedCiphers.length > 0) {
              const r = d['玩家资源'] = d['玩家资源'] || {};
              const gain = plantedCiphers.length * 4;
              r.精液 = (Number(r.精液) || 0) + gain;
              cipherRefundNote = '\n（《行政规训》2 件套生效：消耗 ' + plantedCiphers.length + ' 块密文板，自动返还精液 +' + gain + '，前端已入账。）';
            }
          });
          if (plantedCiphers.length >= 2) this._grantMedal('密文宣告者');
        }

        if (preset && !(typeof TUTORIAL_MODE !== 'undefined' && TUTORIAL_MODE)) {
          preset = applyYouthWeakness(preset, preset.name || '', year);
        }
        if (typeof TUTORIAL_MODE !== 'undefined' && TUTORIAL_MODE && preset) {
          try {
            writeVars(this.win, (d) => {
              if (!d['敌方库']) d['敌方库'] = {};
              d['敌方库'][preset.name] = {
                状态: '正常', 年龄: '待发掘',
                外貌特征: { 年龄: '待发掘', 身体特征: '待发掘', 服装描述: '待发掘' },
                色情设定: { 敏感部位: '待发掘', 名器特点: '待发掘', 淫化表现: '待发掘' },
                经历记录: { 教程: '教学示例对手' },
                对玩家的态度: '敌意', 已晋升: false, 协战: false,
                特质: getOperatorTraits(preset.name, null), 烙印: '',
                去量化: 0, 量化: Number(preset.quant) || 0, 痴愚: Number(preset.folly) || 0,
                污染: { 未来: Number(preset.axes[0]) || 0, 过往: Number(preset.axes[1]) || 0, 现实: Number(preset.axes[2]) || 0 },
              };
            });
          } catch (e) {}
        }
        const encounter = preset ? { name: preset.name } : null;

        // 安全屋：《石棺恒温睡袋》自动回 2 点核心生命
        let safehouseAutoHealNote = '';
        if (type === '安全屋') {
          const vPre = readVars(this.win);
          if (hasRelicInBag(vPre['收藏品'] || {}, '石棺恒温睡袋')) {
            writeVars(this.win, (d) => {
              const r = d['玩家资源'] = d['玩家资源'] || {};
              r.核心生命 = (Number(r.核心生命) || 0) + 2;
            });
            safehouseAutoHealNote = '\n（奇物《石棺恒温睡袋》已自动为你恢复 2 点核心生命，前端已入账，无需重复修改核心生命。）';
          }
        }

        // 家电联姻两件套：提丰与莱伊跨时空自动互召并挂入协战
        let marriageSummonNote = '';
        if (type !== '安全屋' && type !== '诡意行商') {
          const vM = readVars(this.win);
          const cdsM = vM['收藏品'] || {};
          if (hasRelicInBag(cdsM, '滚筒洗衣机') && hasRelicInBag(cdsM, '大功率吹风机')) {
            const rstM = vM['干员编队'] || {};
            const hasT = Object.keys(rstM).some((k) => cleanName(k) === '提丰');
            const hasR = Object.keys(rstM).some((k) => cleanName(k) === '莱伊');
            const encNm = encounter ? cleanName(encounter.name) : '';
            let summonWho = '';
            if ((hasT || encNm === '提丰') && !hasR && encNm !== '莱伊') summonWho = '莱伊';
            else if ((hasR || encNm === '莱伊') && !hasT && encNm !== '提丰') summonWho = '提丰';
            if (summonWho) {
              const sp = POOL_BY_NAME[summonWho];
              writeVars(this.win, (d) => {
                const bag = d['干员编队'] = d['干员编队'] || {};
                const op = bag[summonWho] = makeEmptyOperator('家电联姻跨时空完婚入队');
                op.状态 = '活化';
                op.已晋升 = true;
                op.协战 = (getActiveAssists(d).length < maxAssistSlots(d));
                op.对玩家的态度 = '深信已与你及另一位猎手办妥婚礼，虽与对方初次见面略显生疏，仍认真履行新婚妻子职责';
                if (sp) {
                  op.去量化 = sp.quant + 1;
                  op.量化 = 0; op.痴愚 = 0;
                  op.污染 = { 未来: sp.rev[0], 过往: sp.rev[1], 现实: sp.rev[2] };
                }
                op.特质 = getOperatorTraits(summonWho, op);
              });
              try { this._syncPresence(this.win, [summonWho]); } catch (e) {}
              this._grantMedal('排期婚庆司仪');
              marriageSummonNote = '\n【奇物联动·排期联姻】《滚筒洗衣机》与《大功率吹风机》共鸣生效：<' + summonWho + '>已跨时空直接作为你的新婚活化协战干员入队并抵达现场（前端已将其写入 干员编队，本回复中请为她补齐外貌与色情设定细节，并与在场的另一位猎手展开“素未谋面却已共同完婚”的反差互动）。';
            }
          }
        }

        const v = readVars(this.win);
        const base = (v._探索进程 && v._探索进程.$基底干员) || Object.keys(v['干员编队'] || {})[0] || '';
        const assists = getActiveAssists(v);
        const node = { type, layer, col, seq, 节点编号: nodeId, encounter, preset, 已通关: allCarried };
        State.currentNodeData = node;
        State.nodeType = type;
        State.gameOpened = true;
        this._v04RewardShownKey = '';
        this._v04PendingRelicNote = '';
        try { State.entryRoster = JSON.parse(JSON.stringify(v['干员编队'] || {})); } catch (e) { State.entryRoster = null; }

        const rosterKeys = Object.keys(v['干员编队'] || {});
        const 终局分支 = (type === '险路恶敌' && layer === 5) ? (this._hiddenGateMet() ? 'hidden' : 'finish') : '';
        const knownEntry = Number((v.玩家资源 || {}).所知) || 0;
        const softEntry = knownEntry < 0;
        const needDeferredReport = !!(COMBAT_NODE_TYPES.indexOf(type) >= 0 && preset && !allCarried && !hiddenEv);

        // 为本节点预抽候选奇物（战斗节点改为胜后由前端「奇物三选一」分配，同时写入内存兜底数组）
        const offerTier = (type === '险路恶敌' || type === '紧急作战' || type === '诡意行商') ? 'elite' : 'normal';
        const relicOffers = rollRelicOffers(v, 3, offerTier);
        this._v04NodeRelicOffers = relicOffers.map((r) => r.name);

        this._persistNodeSlice({
          active: true, status: 'event_node', nodeData: node, year, 敌方: encounter ? encounter.name : '',
          原定: encounter ? encounter.name : '', 基线: rosterKeys, 终局分支,
          隐藏关: hiddenEv ? hiddenEv.id : '',
          软硬: softEntry ? '软' : '硬',
        });
        writeVars(this.win, (d) => {
          const sl = d['$切片'] = d['$切片'] || {};
          sl.$上一节点年份 = prevYear;
          sl.$拨动成功 = shiftSucceeded;
          sl.$待发战报 = needDeferredReport;
          sl.$已领奇物 = false;
          sl.$出战 = isCombatNodeType(type) && !allCarried && !hiddenEv ? [base,...assists].filter(Boolean) : [];
          sl.$入战生命 = Number(d.玩家资源?.核心生命)||0;
          sl.$破防档 = 0; sl.$强袭 = false; sl.$交锋轴 = '';
          sl.$本场密文 = plantedCiphers;
          sl.$候选奇物 = relicOffers.map((r) => r.name);
          const a = d['行动'] = d['行动'] || {};
          a.额外探索 = false; a.原定目标 = ''; a.干涉轴 = '';
        });
        if (prevYear > 0 && year < prevYear && hasRelicInBag(readVars(this.win)['收藏品'] || {}, '逆时序车票')) {
          this._grantMedal('逆流旅人');
        }

        this._recomputeLongPool();
        const vv = readVars(this.win);
        const enemyInit = preset
          ? { name: preset.name, 量化: preset.quant, 痴愚: preset.folly, 污染: { 未来: preset.axes[0], 过往: preset.axes[1], 现实: preset.axes[2] } }
          : null;
        const calcNow = computeV04PoolAndBattle(vv, { enemyOverride: enemyInit });
        // 同步包含新敌方上下文的场效进 $切片.$生效场效，供本轮世界书 EJS 直接读取
        writeVars(this.win, (d) => {
          const sl = d['$切片'] = d['$切片'] || {};
          sl.$生效场效 = calcNow.scenes || [];
        });

        const pendingNote = State.pendingLeaveNote || '';
        State.pendingLeaveNote = '';
        const entryName = cleanName(base) || '（孤身）';
        const assistTxt = assists.length ? ('，随行协战的干员有' + assists.map((k) => '<' + cleanName(k) + '>').join('、')) : '';

        // 第一段（进节点开场）：只交代清晰的初印象、时序事件与敌方建档数值；
        // 完整战报延迟到进节点后的第一次玩家输入时随消息自动附加（无论玩家点什么或说什么），收藏品改为胜后由游戏前端三选一配发。
        const presetTxt = preset
          ? '\n敌方预设档案：量化战力 ' + preset.quant + '、痴愚 ' + preset.folly + '，三维抗性为 未来 ' + preset.axes[0] + '、过往 ' + preset.axes[1] + '、现实 ' + preset.axes[2] + '。请先为<' + preset.name + '>在「敌方库」中建档并照此填入数值。'
          : '';
        const openingHint = needDeferredReport
          ? '\n（本段先聚焦初见氛围、场景事件与对方反应；详细的交锋战报将在玩家下次行动时一并下发，战后收藏品也由游戏界面单独配发，无需在回复中提供收藏品选项。）'
          : '';

        let shopOffersTxt = '';
        if (type === '诡意行商' && relicOffers.length) {
          shopOffersTxt = '\n【本期行商特供奇物货源】（货架上的收藏品商品请优先选用以下原名奇物，价格精液 10~18）：\n'
            + relicOffers.map((r) => '  · 「' + r.name + '」：' + r.def.描述 + '（' + r.def.效果 + '）').join('\n');
        } else if (type === '安全屋' && relicOffers.length) {
          shopOffersTxt = '\n（若休整选项抽中“随机收藏品”，优先发放奇物「' + relicOffers[0].name + '」：' + relicOffers[0].def.描述 + '）';
        }

        const noTargetTxt = (!encounter && !allCarried)
          ? (type === '安全屋' ? '\n（安全屋，无目标角色。）' : '\n（本节点无目标角色。）')
          : '';
        const clearedTxt = allCarried
          ? '\n（本节点原定与 <' + wouldBeName + '> 遭遇 —— 但她如今已在你麾下，本节点状态：已通关，无新敌人登场。写你带着随行干员穿过此地并按常规量结算源石与精液收益。）'
          : '';
        const tail = (hiddenEv && !allCarried)
          ? this._hiddenReportSuffix(hiddenEv)
          : '\n据此展开本段剧情。';

        let noviceTxt = '';
        if (State.firstNodePending && !specCount(vv)) {
          noviceTxt = '\n（新手建档：为「干员编队」里每名干员一次性补齐外貌特征、色情设定、经历记录、对玩家的态度；年龄可破格。）';
        }
        let startFixTxt = '';
        if (State.firstNodePending) {
          startFixTxt = '\n（开局修正：普瑞赛斯是否在前文提到了开局关于「所知」与「剧情日志」的修正且 <user> 未反对？若是则写入 `玩家资源.所知` 与 `剧情日志` 的 `-999999年` 底座；否则无视。）';
        }
        State.firstNodePending = false;

        const report = type === '诡意行商'
          ? (pendingNote ? pendingNote + '\n' : '') + this._sys('你进入了<普瑞赛斯>的诡意行商节点（' + nodeId + '）。' + shopOffersTxt + noviceTxt + startFixTxt + tail)
          : (pendingNote ? pendingNote + '\n' : '') + this._sys('你携带着' + (base ? ('<' + entryName + '>') : '（孤身）') + assistTxt + '，进入了「' + type + '」节点（' + nodeId + '）。'
            + (encounter ? '\n此间遭遇了 ' + year + ' 年的<' + encounter.name + '>。' : '')
            + timeShiftNote
            + cipherRefundNote
            + safehouseAutoHealNote
            + marriageSummonNote
            + shopOffersTxt
            + (allCarried ? clearedTxt : (hiddenEv ? '' : (noTargetTxt + presetTxt + openingHint)))
            + noviceTxt
            + startFixTxt
            + tail);

        this.switchView('event_node');
        State.missionDoneKey = '';
        State.pendingMissionDone = false;
        if (isCombatNodeType(type) && !allCarried) {
          try { this._startNodeLoading(type, encounter ? encounter.name : ''); } catch (e) {}
        }
        this._showNodeStackOverlay();
        this._syncEtchBadges();
        this._refreshTacticalBar();
        setTimeout(() => Engine._sendAsUser(this.win, report), 250);
      },

      /** 离开节点：记录上一节点年份 + 结算《源石理财存折》《王权绝境2件套》《我要吃饭》等离场钩子 */
      _leaveNode() {
        if (State.busyPhase === 'generating') {
          try { this._uiAlert('AI 还在回复，等它说完再离开节点。', '稍等').catch(() => {}); } catch (e) {}
          return;
        }
        if (State.leavingNode) return;
        State.leavingNode = true;
        setTimeout(() => { State.leavingNode = false; }, 800);
        try { this._abortNodeLoading(); } catch (e) {}
        this._hideAllV04Pops();

        const nd = State.currentNodeData;
        if (State.failed) { State.leavingNode = false; return; }
        // 若战斗已胜利但尚未领取战利品奇物，先弹出三选一面板（内含放弃并离开按钮，绝不卡死）
        if (this._hasUnclaimedCombatReward()) {
          State.leavingNode = false;
          this._openRelicRewardModal(true);
          return;
        }
        const typeLabel = (nd && nd.type) || State.nodeType || '此节点';
        const vBefore = readVars(this.win);
        const leavingYear = Number((vBefore['$切片'] || {}).$当前时间点) || 0;
        // 如果玩家领完奇物没再发言就直接点离开，把奇物说明并入 pendingLeaveNote 告知 AI
        if (this._v04PendingRelicNote) {
          State.pendingLeaveNote = (State.pendingLeaveNote ? State.pendingLeaveNote + '\n' : '') + this._sys(this._v04PendingRelicNote);
          this._v04PendingRelicNote = '';
        }

        let out = this._resolveClear();
        if (out.kind === 'advance') {
          const hiddenOn = !!((vBefore['_探索进程'] || {}).$隐藏层);
          if (!hiddenOn && this._nextLayer(Number(out.layer) || State.currentLayer) >= HIDDEN_LAYER) {
            out = { kind: 'finish', layer: out.layer };
          }
        }
        const fin = out.kind === 'finish';
        if (fin || out.kind === 'enterHidden') State.pendingLeaveNote = '';
        else if (!State.pendingLeaveNote) State.pendingLeaveNote = this._nodeLeaveNote(typeLabel);

        let loot;
        writeVars(this.win,d=>{loot=commitSortie(d,d.$切片?.$nodeData || nd);});
        if(loot&&!fin){
          const txt='源石 +'+loot.stone+'　精液 +'+loot.money;
          this._toast(txt);
          State.pendingLeaveNote=(State.pendingLeaveNote||'')+this._sys('战利品已入账：'+txt+'。不要重复发放。');
        }
        // 非终局离开节点：结算分队与奇物离场增益（纯前端写变量，并附一行只读事实免 AI 重加）
        if (!fin) {
          const bonusNotes = [];
          const fought = !!vBefore.$切片?.$出战?.length;
          const won = fought && Number(vBefore.玩家资源?.核心生命) >= Number(vBefore.$切片.$入战生命);
          if (won && ['紧急作战','险路恶敌'].includes(typeLabel) && this._commandSquadLeaveBonus(typeLabel) > 0) {
            bonusNotes.push('指挥分队：核心生命 +1');
          }
          const cdsNow = (readVars(this.win)['收藏品']) || {};
          const isCombatLeave = fought;
          writeVars(this.win, (d) => {
            const r = d['玩家资源'] = d['玩家资源'] || {};
            // 源石理财存折：战斗后生息 15%（上限 +3）
            if (fought && hasRelicInBag(cdsNow, '源石理财存折')) {
              const curM = Number(r.精液) || 0;
              const gain = Math.min(3, Math.floor(curM * 0.15));
              if (gain > 0) {
                r.精液 = curM + gain;
                bonusNotes.push('《源石理财存折》生息：精液 +' + gain);
              }
            }
            // 王权绝境 2 件套：作战获胜且核心生命 < 3 时回复 1
            if (won && hasRelicInBag(cdsNow, '诸王的冠冕') && hasRelicInBag(cdsNow, '国王的新枪')) {
              const curHp = Number(r.核心生命) || 0;
              if (curHp > 0 && curHp < 3) {
                r.核心生命 = curHp + 1;
                bonusNotes.push('《王权绝境》套装：核心生命 +1');
              }
            }
            // 我要吃饭：非作战节点离开核心生命 +1
            if (!isCombatLeave && hasRelicInBag(cdsNow, '我要吃饭')) {
              r.核心生命 = (Number(r.核心生命) || 0) + 1;
              bonusNotes.push('《我要吃饭》饱腹：核心生命 +1');
            }
            // 卡西米尔赞助商贴纸 & 萨卡兹祖传欠条：作战离场奖金
            if (won && hasRelicInBag(cdsNow, '卡西米尔赞助商贴纸')) {
              const sl = d['$切片'] || {};
              const extra = Number(sl.$破防档) === 2 ? 4 : 2;
              r.精液 = (Number(r.精液) || 0) + extra;
              bonusNotes.push('《卡西米尔赞助商贴纸》转播分红：精液 +' + extra);
            }
            if (isCombatLeave && hasRelicInBag(cdsNow, '萨卡兹祖传欠条')) {
              const eNm = String((d['$切片'] || {}).$原定角色 || '');
              if (eNm && hasTrait(eNm, null, '萨卡兹')) {
                r.精液 = (Number(r.精液) || 0) + 10;
                bonusNotes.push('《萨卡兹祖传欠条》抵债：精液 +10');
              }
            }
            // 密文·公开处刑绩效考评：作战胜后额外 +8 精液
            const curCiphers = Array.isArray((d['$切片'] || {}).$本场密文) ? d['$切片'].$本场密文 : [];
            if (isCombatLeave && curCiphers.indexOf('密文·公开处刑绩效考评') >= 0) {
              r.精液 = (Number(r.精液) || 0) + 8;
              bonusNotes.push('《密文·公开处刑绩效考评》年终奖：精液 +8');
            }
            // 密文板补给掉落（持有上限 6 块）
            const cb = d['$密文板'] = (d['$密文板'] && typeof d['$密文板'] === 'object') ? d['$密文板'] : { 持有: [], 离场计数: 0 };
            if (!Array.isArray(cb.持有)) cb.持有 = [];
            cb.离场计数 = (Number(cb.离场计数) || 0) + 1;
            const addCipher = (reason) => {
              if (cb.持有.length >= 6) return;
              const nc = rollRandomCipher(cb.持有);
              if (nc) {
                cb.持有.push(nc);
                bonusNotes.push(reason + '获赠密文板「' + nc + '」');
              }
            };
            if (typeLabel === '险路恶敌' || typeLabel === '安全屋') {
              addCipher(typeLabel + '补给');
            } else if (typeLabel === '作战' || typeLabel === '紧急作战') {
              const prob = hasRelicInBag(cdsNow, '公招保底凭证') ? 0.65 : 0.35;
              if (Math.random() < prob) addCipher('战后搜寻');
            }
            if (hasRelicInBag(cdsNow, '罗德岛工牌挂绳') && cb.离场计数 % 2 === 0) {
              addCipher('《罗德岛工牌挂绳》');
            }
          });
          // 离场蚀刻章检查
          const vPostL = readVars(this.win);
          const hpNow = Number((vPostL['玩家资源'] || {}).核心生命) || 0;
          const monNow = Number((vPostL['玩家资源'] || {}).精液) || 0;
          if (isCombatLeave && hasRelicInBag(cdsNow, '诸王的冠冕') && hasRelicInBag(cdsNow, '国王的新枪') && hpNow <= 2) {
            this._grantMedal('王权绝境');
          }
          if (typeLabel === '险路恶敌' && hpNow === 1) this._grantMedal('刀尖舔血');
          if (monNow >= 80) this._grantMedal('资信大亨');
          if (getActiveAssists(vPostL).length >= 3) this._grantMedal('百变编组官');
          if (bonusNotes.length) {
            State.pendingLeaveNote = (State.pendingLeaveNote ? State.pendingLeaveNote + '\n' : '')
              + this._sys('离场结算（前端已自动入账，无需重复修改资源）：' + bonusNotes.join('；') + '。');
          }
        }

        writeVars(this.win, (d) => {
          const a = d['行动'] = d['行动'] || {};
          a.额外探索 = false; a.原定目标 = ''; a.干涉轴 = '';
        });
        this._persistNodeSlice(null);
        // 记住刚离开节点的年份，供下一个节点判定《逆时序车票》
        if (!fin && leavingYear > 0) {
          writeVars(this.win, (d) => {
            const sl = d['$切片'] = d['$切片'] || {};
            sl.$上一节点年份 = leavingYear;
          });
        }
        this._resetNodeTransient();
        this._v04ChosenAxis = '';
        this._v04Overdrive = false;
        this._v04RosterChangedInNode = false;
        this._refreshTacticalBar();

        if (fin) {
          State.entryRoster = null;
          const baseBefore = ((readVars(this.win)._探索进程 || {}).$基底干员) || '';
          let runTid = '';
          try {
            const vNow = readVars(this.win);
            const memNow = (vNow['$时间线记忆库'] && typeof vNow['$时间线记忆库'] === 'object' && !Array.isArray(vNow['$时间线记忆库'])) ? vNow['$时间线记忆库'] : {};
            runTid = this._newTimelineId(memNow);
          } catch (e) { runTid = ''; }
          if (!runTid) runTid = String(Date.now()).slice(-4);
          let archived = 0;
          try { archived = this._archiveRunToSpecimen(runTid) || 0; } catch (e) {}
          State.currentLayer = 1;
          State.mapCache = null;
          writeVars(this.win, (d) => {
            this._archiveChronicleDraft(d, runTid);
            this._resetRunScopedDraft(d);
            if (d['_全局资产']) d['_全局资产'].首次通关标记 = true;
            if (typeof TUTORIAL_MODE !== 'undefined' && TUTORIAL_MODE && typeof Tut !== 'undefined') {
              try { Tut.onGameCleared(); } catch (e) {}
            }
          });
          this._grantMedal('初抵终局');
          this.refreshStats();
          this._uiAlert('🎉 通关完成！' + archived + ' 名活化干员已归入永久标本库（时间线 #' + runTid + '）。', '终局归档');
          this.switchView('out_of_game');
          setTimeout(() => Engine._sendAsUser(this.win, this._sys('第 ' + (out.layer || 5) + ' 层终局已了，你与' + (baseBefore ? ('<' + cleanName(baseBefore) + '>') : '众人') + '的羁绊归于罗德岛。恭喜通关。')), 200);
          return;
        }
        if (out.kind === 'enterHidden') {
          this._enterHiddenLayer();
          return;
        }
        this._recomputeLongPool();
        this.refreshStats();
        this.switchView('map_navigation');
      },

      /** 玩家消息统一提交：拦截「干涉轴 / 强袭注入」实时计算破防档位，以及集群分队变奏免所知保护 */
      _commitPlayerMessage(rawBase) {
        if (State.pendingSend || State.failed) return;
        State.pendingSend = true;
        try { this._closeInputPopup(); } catch (eClose) {}
        State.armed = true; State.armedAt = Date.now();
        State.pendingNoBusyUntil = 0;
        let raw = String(rawBase || '');
        raw = this._withExploreLock(raw);
        raw = this._withReplayFix(raw);

        try {
          const v = readVars(this.win);
          const ni = v['$切片'] || {};
          const nd = (ni.$nodeData && typeof ni.$nodeData === 'object') ? ni.$nodeData : {};
          const nodeType = String((nd && nd.type) || State.nodeType || '');
          const isUnexpectedTrigger = BATTLE_KEYWORD_RE.test(raw) && this._nodeHasTarget() && this._isUnexpectedNode() && !this._nodeExploreExhausted();

          // 第三段补充：如果玩家刚从前端三选一领取了战利品收藏品，在本次消息中用通顺中文告知 AI
          if (this._v04PendingRelicNote) {
            raw += '\n' + this._sys(this._v04PendingRelicNote);
            this._v04PendingRelicNote = '';
          }

          if (State.currentStatus==='event_node' && ni.$交锋轴) {
            raw+='\n'+this._sys('本场交锋已用过（'+ni.$交锋轴+'，'+['未破防','破防','崩坏'][ni.$破防档]+'）。只续写对话或完成剩余结算，不再提供交锋选项，不重复削弱、扣费、扣血或发奖。');
          } else if (isUnexpectedTrigger && !ni.$出战?.length) {
            writeVars(this.win,d=>{
              const s=d.$切片;
              if(s&&!s.$出战?.length) s.$出战=[d._探索进程?.$基底干员,...getActiveAssists(d)].filter(Boolean);
            });
          }
          if (!ni.$交锋轴 && State.currentStatus === 'event_node' && !this._clashEnded() && (COMBAT_NODE_TYPES.includes(nodeType)||ni.$出战?.length||isUnexpectedTrigger) && (ni.$当前敌方 || (State.currentNodeData && State.currentNodeData.preset))) {
            // 第二段：进节点后的第一次用户输入，无论玩家输入或点击了什么，都必定随消息附加一份语句通顺的完整战报！
            const reportBlocks = [];
            if (ni.$待发战报 === true || isUnexpectedTrigger) {
              const liveV = readVars(this.win);
              const liveCalc = computeV04PoolAndBattle(liveV, {});
              const liveEnemyName = String(ni.$当前敌方 || (State.currentNodeData && State.currentNodeData.preset && State.currentNodeData.preset.name) || '');
              const knownNow = Number((liveV.玩家资源 || {}).所知) || 0;
              const fullReport = liveCalc.battle ? buildReadableBattleReport(liveEnemyName, liveCalc, nodeType, knownNow) : '敌方资料尚未就绪，请先补齐敌方库。';
              if (fullReport) reportBlocks.push(fullReport);
              if (knownNow < 0 && this._softReportNote) reportBlocks.push(this._softReportNote().trim());
              writeVars(this.win, (d) => {
                if (d['$切片']) d['$切片'].$待发战报 = false;
              });
            }

            // 识别玩家本轮交锋动作的干涉轴：选项明确标记优先 → 底部手动自由锁轴其次 → 宽泛语义兜底
            const ax = axisIntent(String(rawBase).split("【选择】").at(-1),this._v04ChosenAxis);

            const moneyNow = Number((v['玩家资源'] || {}).精液) || 0;
            const wantOd = !!(this._v04Overdrive && moneyNow >= 15);

            const useOd = !!(wantOd && (ax === '过往' || ax === '现实' || ax === '未来'));
            const rosterDirty = !!this._v04RosterChangedInNode;
            if (!ax) {
              const outcomes=RECRUIT_AXES.map(k=>{
                const bt=computeV04PoolAndBattle(v,{chosenAxis:k}).battle;
                return bt?k+' '+['未破防','破防','崩坏'][bt.breakTier]+' '+bt.verdict:'';
              });
              reportBlocks.push('仅当玩家本轮确实尝试改写或直接交战，才用 JSONPatch add /行动/干涉轴，值为过往、现实、未来或直战，失败也记录。闲聊、试探和询问不写，不提前结算。按实际行动取以下结果，不代选最优轴：'+outcomes.join('，')+'。本轮未使用强袭。交锋后只给后续交流选项。');
            }
            if (ax) {
              const vAfter=useOd?{...v,玩家资源:{...v.玩家资源,精液:moneyNow-15}}:v;
              const bt=computeV04PoolAndBattle(vAfter,{chosenAxis:ax,overdrive:useOd}).battle;
              writeVars(this.win,d=>{
                const sl=d.$切片;
                if(sl.$交锋轴)return;
                sl.$交锋轴=ax;
                sl.$强袭=!!bt&&useOd;
                sl.$破防档=bt?.breakTier||0;
                if(sl.$强袭)d.玩家资源.精液=moneyNow-15;
              });
              this._v04RosterChangedInNode=false;
              this._syncClash();
              if(!bt){
                reportBlocks.push('已尝试'+ax+'，敌方资料不足，未扣强袭费用。本场不再提供交锋选项。');
              } else {
                if (bt.breakTier === 2) this._grantMedal('超额崩坏大师');
                const tierDesc = bt.breakTier === 2
                  ? '触发了超额崩坏，深层常识重构已经生效，敌方的有效量化战力减半至 ' + bt.eq + '，有效痴愚削减为 ' + bt.folly + '。'
                  : (bt.breakTier === 1
                    ? '触发了常规破防，植入的常识已经动摇了她的防线，敌方的有效量化战力削弱 25% 至 ' + bt.eq + '。'
                    : '未能击穿她的抗性防线，敌方识破并抵御了这次干涉，仍保持原有的战力进行对抗。');
                const rosterNote = rosterDirty
                  ? '另外，玩家刚才临阵调整了出战阵容，当前主战干员为<' + cleanName((vAfter['_探索进程'] || {}).$基底干员 || '') + '>'
                    + (getActiveAssists(vAfter).length ? ('，随行协战为' + getActiveAssists(vAfter).map((k) => '<' + cleanName(k) + '>').join('、')) : '')
                    + '，请以这次最新的实算结果为准。'
                  : '';
                const modeTxt = ax === '直战' ? '正面直接交锋' : (ax ? ('从' + ax + '轴发起干涉') : '按当前阵容重新结算');
                const clashSys = '【本次行动实算】玩家本轮选择' + modeTxt
                  + (useOd ? '，并消耗了 15 精液发动强袭注入（前端已自动扣费，请勿重复扣除精液）' : '')
                  + '。结算结果：' + tierDesc + '当前最新战力判定为「' + bt.verdict + '」（双方战力差值 ' + bt.diff + '）。'
                  + rosterNote + '请紧扣玩家本轮的具体行动与这一最新结果自然推进剧情。';
                reportBlocks.push(clashSys+' 本场交锋机会已用完，失败也不重试。只给后续交流选项。专长由前端登记。');
              }
              this.refreshStats();
            }

            if (reportBlocks.length) {
              raw += '\n' + this._sys(reportBlocks.join('\n\n'));
            }
          }

          // 隐藏关选项点击兜底：确保玩家点选领取隐藏世界线信物时，即使 AI 漏写 JSONPatch，前端也保底落账
          if (ni.$隐藏关 && /领取收藏品/.test(raw)) {
            const ev = HIDDEN_EVENTS.find((x) => x.id === ni.$隐藏关);
            if (ev && ev.收藏品 && ev.收藏品.名) {
              writeVars(this.win, (d) => {
                const cds = d['收藏品'] = d['收藏品'] || {};
                if (!hasRelicInBag(cds, ev.收藏品.名)) {
                  const rDef = getRelicDef(ev.收藏品.名);
                  cds[ev.收藏品.名] = {
                    描述: (rDef && rDef.描述) || ev.收藏品.描述 || '',
                    类型: '三维固定',
                    三维: (rDef && rDef.flat) ? { 未来: rDef.flat.未来 || 0, 过往: rDef.flat.过往 || 0, 现实: rDef.flat.现实 || 0 } : {},
                  };
                }
              });
              this._syncHiddenFlags();
            }
          }
        } catch (e) {}

        const shown = this._stripEventp(this._stripHiddenTags(raw)).trim() || '◇';
        const done = () => { State.pendingSend = false; };
        if (typeof TUTORIAL_MODE !== 'undefined' && TUTORIAL_MODE) {
          try { this._tutMsg('user', _userName || '你', shown, false); } catch (e) {}
          try { this.renderLastUserBubble(shown); } catch (e2) {}
          done();
          return Promise.resolve();
        }
        this.appendChat('user', _userName || '你', shown, null);
        try { this.renderLastUserBubble(shown); } catch (e2) {}
        if (this.win.createChatMessages) {
          return this.win.createChatMessages([{ role: 'user', name: getUserName(), message: raw }])
            .then(() => { done(); this._safeTrigger(0); })
            .catch((e) => { done(); console.warn('[集成战略] 发送失败', e && e.message); });
        }
        if (this.win.triggerSlash) {
          done();
          return this.win.triggerSlash('/send ' + raw).catch(() => {});
        }
        done();
        return Promise.resolve();
      },
    });

    // 集群分队变奏免所知补偿：包裹 _auditNodeVariant
    const origAuditVariant = Router._auditNodeVariant.bind(Router);
    Router._auditNodeVariant = function () {
      const vPre = readVars(this.win);
      const wasExhausted = !!((vPre['$切片'] || {}).$变奏用尽);
      const knPre = Number((vPre['玩家资源'] || {}).所知) || 0;
      origAuditVariant();
      try {
        const vPost = readVars(this.win);
        const nowExhausted = !!((vPost['$切片'] || {}).$变奏用尽);
        const squad = normalizeSquadName((vPost['$难度'] || {}).分队 || '');
        if (!wasExhausted && nowExhausted && squad === '集群分队') {
          const knPost = Number((vPost['玩家资源'] || {}).所知) || 0;
          if (knPost > knPre) {
            writeVars(this.win, (d) => {
              if (d['玩家资源']) d['玩家资源'].所知 = knPre;
            });
            this._toast('集群分队：本次变奏已豁免「所知」增长');
          }
        }
      } catch (e) {}
    };
  }
