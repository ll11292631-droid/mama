// =========================================================================================
// 【模块 2.65 · v0.4a 核心机制引擎】
//   包含：
//     1. 干员特质字典（OPERATOR_TRAITS + 工坊外挂合并）
//     2. 28 件集成战略级机制·反差奇物库（RELIC_DB + 工坊外挂合并）
//     3. 四区防膨胀三轴与战力计算器（底盘加算 → 层沉淀+乘初始值再加算 → 节点对撞+终乘封顶 → 三档破防）
//     4. 智能发牌器（按编队特质与套装缺口加权抽取候选奇物）与战术模因提案生成器
//
//   设计边界（仅存于代码注释，绝不注入 AI 提示词）：
//     - 第一区（编队底盘）：Base = 主战三轴 + Σ 协战补强（侵蚀取主轴15%/+0.5战力；活化取主轴30%+副轴10%/+1.5战力）。
//       槽位上限锁死（默认 2，集群分队 +1，女仆围裙 +1，硬上限 4），杜绝抓人数量导致的无限膨胀。
//     - 第二区（长期池）：Long = Base * effDecay^(steps-1) + Base * Σ(basePct) + Σ(flat)。
//       所有百分比奇物一律乘在编队初始底盘 Base 上再加算，互不叠乘，消除指数爆炸，同时保留养成主战/协战的价值。
//     - 第三区（节点最终三轴）：Final = clamp((Long + Δyear + Δnode) * M_final, 0, 999)，其中 M_final 合并软封顶 ≤ 1.65。
//     - 第四区（三档破防）：
//       · 未击穿：敌方保持 100% 量化 + 痴愚；
//       · 常规破防（优势轴达标，0 ≤ 主轴超额 < 40）：敌方量化 × 0.75（削弱 25%）；
//       · 超额崩坏（优势轴达标，且主轴超额 ≥ 40）：敌方量化 × 0.50（削弱 50%），痴愚 -1。
// =========================================================================================

  const CUSTOM_RELIC_DB = {};
  const CUSTOM_OPERATOR_TRAITS = {};

  // 内置干员原设特质表（考据自干员种族、生理特征、阵营与角色特色；100% 覆盖内置池全员；
  // ⚠ [长尾] 严格仅授予蛇尾/龙尾/德拉克/瓦伊凡/岁相/曼提柯/恶魔尾/笞心魔等实心皮质或鳞质长尾，不含毛尾、羽尾及无尾血魔）
  const OPERATOR_TRAITS = {
    // 实心光滑/皮质/鳞质长尾组（25 名）
    '森蚺': ['长尾', '斐迪亚', '机械狂', '萨尔贡'],
    '嘉辛塔': ['长尾', '斐迪亚', '萨尔贡'],
    '莎草': ['长尾', '斐迪亚', '萨尔贡', '医师'],
    '风笛': ['长尾', '瓦伊凡', '近卫院', '维多利亚'],
    '雷蛇': ['长尾', '瓦伊凡', '黑钢', '雷电'],
    '苇草': ['长尾', '德拉克', '深池', '维多利亚'],
    '焰影苇草': ['长尾', '德拉克', '医者', '深池'],
    '陈': ['长尾', '龙族', '岁家', '龙门', '近卫局'],
    '塔露拉': ['长尾', '德拉克', '整合', '炎刃'],
    '死芒': ['长尾', '德拉克', '深池', '维多利亚'],
    '年': ['长尾', '岁家', '锻造', '电影狂'],
    '夕': ['长尾', '岁家', '画境', '宅居'],
    '令': ['长尾', '岁家', '诗酒', '大炎'],
    '黍': ['长尾', '岁家', '农耕', '长姐'],
    '颉': ['长尾', '岁家', '史官', '大炎'],
    '余': ['长尾', '岁家', '庖厨', '大炎'],
    '均': ['长尾', '岁家', '巨兽', '大炎'],
    '狮蝎': ['长尾', '曼提柯', '隐匿', '萨尔贡'],
    'W': ['长尾', '萨卡兹', '爆破', '巴别塔'],
    '维神': ['长尾', '萨卡兹', '爆破', '祖宗'],
    '伊内丝': ['长尾', '萨卡兹', '影哨', '卡兹戴尔'],
    '阿斯卡纶': ['长尾', '萨卡兹', '巴别塔', '暗杀'],
    '妮芙': ['长尾', '萨卡兹', '笞心魔', '卡兹戴尔'],
    '厄尔苏拉': ['长尾', '萨卡兹', '卡兹戴尔'],
    '莫斯提马': ['萨科塔', '堕天', '长尾', '时间'],

    // 菲林 / 沃尔珀 / 鲁珀 / 扎拉克 / 瑞柏巴等（毛尾，不标[长尾]）
    '芙兰卡': ['沃尔珀', '黑钢', '剑士'],
    '铃兰': ['沃尔珀', '九尾', '罗德岛'],
    '忍冬': ['沃尔珀', '叙拉古', '东国', '人妻'],
    '巫恋': ['沃尔珀', '咒偶', '维多利亚'],
    '安洁莉娜': ['沃尔珀', '叙拉古', '信使', '重力'],
    '亚叶': ['科研', '沃尔珀', '医师'],
    '洁尔佩塔': ['沃尔珀', '终末地', '信使'],
    '拉普兰德': ['鲁珀', '叙拉古', '狂犬'],
    '德克萨斯': ['鲁珀', '叙拉古', '企鹅物流'],
    '斥罪': ['鲁珀', '法官', '叙拉古'],
    '鸿雪': ['鲁珀', '乌萨斯', '作家'],
    '诗怀雅': ['菲林', '岁家', '龙门', '千金'],
    '林雨霞': ['扎拉克', '林氏', '岁家', '龙门'],
    '刺玫': ['菲林', '维多利亚', '医师'],
    '砾': ['扎拉克', '骑士', '卡西米尔'],
    '蔓德拉': ['菲林', '深池', '石像'],
    '琴柳': ['黎博利', '仪仗', '维多利亚'],
    '空弦': ['黎博利', '骑士', '兰登修道院'],
    '豆苗': ['瑞柏巴', '哥伦比亚', '饲兽'],
    '夜魔': ['菲林', '双人格', '维多利亚'],
    '杰西卡': ['菲林', '黑钢', '富婆'],
    '天火': ['菲林', '学者', '王者之杖'],
    '煌': ['菲林', '精英干员', '热忱'],
    '迷迭香': ['菲林', '精英干员', '念力'],
    '澄闪': ['菲林', '静电', '理发师'],
    '傀影': ['菲林', '剧团', '歌者'],
    '银灰': ['菲林', '谢拉格', '霸总'],
    '初雪': ['菲林', '谢拉格', '圣女'],
    '玫兰莎': ['菲林', '剑圣', '维多利亚'],
    '黑': ['菲林', '汐斯塔', '保镖'],

    // 无尾血魔 / 女妖 / 魔王系萨卡兹
    '华法琳': ['萨卡兹', '科研', '血魔'],
    '菈玛莲': ['萨卡兹', '巴别塔', '女妖'],
    '卡莱莎': ['萨卡兹', '魔王', '卡兹戴尔'],

    // 冰原与矿区双猎手（家电联姻核心）
    '提丰': ['萨卡兹', '冰原猎手', '萨米'],
    '莱伊': ['卡特斯', '矿区猎手', '雷姆必拓'],

    // 萨科塔（光环与甜品律法）
    '阿尔图罗': ['萨科塔', '乐师', '拉特兰'],
    '塑心': ['萨科塔', '乐师', '拉特兰', '共鸣'],
    '能天使': ['萨科塔', '企鹅物流', '拉特兰', '乐天'],
    '蕾缪安': ['萨科塔', '枢机', '拉特兰', '轮椅'],
    '安多恩': ['萨科塔', '寻路者', '拉特兰'],
    '送葬人': ['萨科塔', '公证所', '拉特兰', '机械'],
    '塞茜莉亚': ['萨科塔', '拉特兰', '混血', '合唱'],

    // 深海与阿戈尔
    '斯卡蒂': ['深海', '猎人', '阿戈尔'],
    '浊心斯卡蒂': ['深海', '海嗣', '歌者'],
    '幽灵鲨': ['深海', '猎人', '人偶师'],
    '乌尔比安': ['深海', '执政官', '阿戈尔'],
    '流明': ['深海', '审判庭', '伊比利亚'],
    '海沫': ['深海', '海嗣', '阿戈尔'],
    '水月': ['深海', '海嗣', '阿戈尔'],
    '深靛': ['深海', '灯塔', '伊比利亚'],
    '蓝毒': ['深海', '阿戈尔', '甜点', '毒物'],
    '絮雨': ['深海', '阿戈尔', '医师', '记忆'],
    '克莱门莎': ['深海', '阿戈尔', '伊比利亚'],
    '遥': ['阿戈尔', '东国', '偶像', '金鱼'],
    '艾丽妮': ['审判庭', '剑士', '伊比利亚'],

    // 科研与莱茵
    '缪尔赛思': ['科研', '精灵', '流形', '莱茵生命'],
    '多萝西': ['科研', '扎拉克', '莱茵生命', '陷阱'],
    '白面鸮': ['科研', '黎博利', '中枢', '莱茵生命'],
    '星源': ['科研', '黎博利', '星象', '莱茵生命'],
    '星极': ['科研', '黎博利', '星象', '哥伦比亚'],
    '麦哲伦': ['科研', '黎博利', '极地', '莱茵生命'],
    '温蒂': ['科研', '阿戈尔', '洁癖', '工程'],
    '可露希尔': ['萨卡兹', '科研', '奸商', '血魔'],
    '艾雅法拉': ['科研', '卡普里尼', '火山', '莱塔尼亚'],
    '凯尔希': ['科研', '菲林', '巴别塔', '前文明'],
    '普瑞赛斯': ['科研', '前文明', '源石'],
    'mon3tr': ['科研', '前文明', '水晶', '随行体'],

    // 卡西米尔骑士
    '临光': ['骑士', '库兰塔', '耀骑士'],
    '瑕光': ['骑士', '库兰塔', '机工'],
    '玛恩纳': ['骑士', '库兰塔', '社畜'],
    '白金': ['骑士', '库兰塔', '无胄盟'],
    '鞭刃': ['骑士', '库兰塔', '教官'],

    // 萨卡兹与魔王系其余核心
    '阿米娅': ['卡特斯', '魔王', '领袖', '罗德岛'],
    '终曲阿米娅': ['卡特斯', '魔王', '终局', '罗德岛'],
    '魔王': ['萨卡兹', '魔王', '巴别塔', '皇室'],
    '黑冠特蕾西娅': ['萨卡兹', '魔王', '黑冠', '巴别塔'],
    '史尔特尔': ['萨卡兹', '炎魔', '冰淇淋'],
    '泥岩': ['萨卡兹', '巨像', '重甲'],
    '闪灵': ['萨卡兹', '赦罪师', '剑圣'],
    '夜莺': ['萨卡兹', '圣徒', '使徒'],
    '逻各斯': ['萨卡兹', '女妖之主', '咒言', '精英干员'],
    '隐德来希': ['萨卡兹', '血魔', '卡兹戴尔'],
    '希尔达': ['卡特斯', '圣女', '异象'],

    // 大炎、东国、乌萨斯与其余特色
    '惊蛰': ['岁家', '麒麟', '司岁台'],
    '仇白': ['岁家', '剑客', '大炎'],
    '桑葚': ['岁家', '天灾信使', '大炎'],
    '松桐': ['鲁珀', '东国', '酒保', '情报'],
    '澪': ['东国', '剑豪', '金石集团'],
    '霜星': ['卡特斯', '雪怪', '整合'],
    '寒灾霜星': ['卡特斯', '雪怪', '天灾'],
    '早露': ['乌萨斯', '贵族', '学生会'],
    '卡谢娜': ['黎博利', '乌萨斯', '黑蛇'],
    '薇薇安娜': ['埃拉菲亚', '骑士', '烛骑士'],
    '黑键': ['卡普里尼', '巫王残响', '莱塔尼亚'],
    '白垩': ['卡普里尼', '乐手', '莱塔尼亚'],
    '桃金娘': ['杜林', '先锋', '大将军', '罗德岛'],
    '晓歌': ['黎博利', '情报', '夜行', '罗德岛'],
    '空': ['卡特斯', '企鹅物流', '偶像', '龙门'],
    '锡兰': ['黎博利', '汐斯塔', '学者', '贵族'],
    '羽毛笔': ['黎博利', '玻利瓦尔', '镰刀', '汐斯塔'],
    '丰川祥子': ['异界', '乐手', 'AveMujica'],
  };

  /**
   * v0.4a 全池干员三轴人设重校表（格式：[未来抗性, 过往抗性, 现实抗性]）：
   *   设计原则：伤痛 / 脆弱 / 执念 / 性压抑越重，对应轴抗性越低；
   *   同时将全池三轴均值拉齐至 ~53/52/55，彻底消灭「闭眼点过往通杀」的漏洞，服务图鉴渐进盲选玩法。
   */
  const V04_OPERATOR_AXES_OVERRIDE = {
    '桃金娘': [36, 59, 66], '温蒂': [62, 61, 30], '星源': [34, 57, 64], '夜魔': [52, 53, 26],
    '流明': [58, 53, 32], '白垩': [52, 51, 30], '亚叶': [34, 69, 44], '玫兰莎': [38, 63, 52],
    '深靛': [56, 59, 32], '蓝毒': [68, 29, 50], '空弦': [42, 53, 60], '杰西卡': [54, 57, 26],
    '雷蛇': [46, 61, 64], '琴柳': [46, 59, 60], '晓歌': [62, 61, 32], '星极': [36, 59, 60],
    '松桐': [56, 65, 32], '妮芙': [66, 53, 32], '塞茜莉亚': [68, 51, 32], '刺玫': [38, 55, 62],
    '诗怀雅': [44, 61, 64], '早露': [48, 23, 44], '麦哲伦': [52, 61, 70], '夜莺': [42, 19, 22],
    '絮雨': [44, 25, 36], '空': [58, 55, 30], '遥': [38, 57, 64], '锡兰': [40, 57, 62],
    '豆苗': [40, 57, 56], '卡莱莎': [62, 79, 76], '桑葚': [46, 61, 66], '澄闪': [46, 53, 24],
    '卡谢娜': [68, 79, 32], '莎草': [34, 63, 50], '嘉辛塔': [62, 55, 28], '可露希尔': [58, 59, 32],
    '芙兰卡': [40, 59, 62], '莱伊': [34, 53, 72], '巫恋': [34, 61, 46], '狮蝎': [64, 51, 24],
    '林雨霞': [44, 65, 54], '羽毛笔': [66, 65, 30], '惊蛰': [42, 57, 66], '海沫': [28, 73, 46],
    '鸿雪': [66, 31, 56], '黑键': [58, 47, 34], '瑕光': [36, 57, 60], '砾': [62, 31, 52],
    '华法琳': [56, 83, 34], '艾丽妮': [70, 35, 60], '白面鸮': [68, 31, 52], '铃兰': [34, 57, 66],
    '初雪': [62, 49, 26], '白金': [58, 65, 30], '风笛': [44, 65, 68], '德克萨斯': [64, 31, 66],
    '艾雅法拉': [30, 53, 70], '提丰': [36, 57, 70], '森蚺': [36, 55, 74], '天火': [38, 57, 66],
    '银灰': [66, 51, 36], '水月': [34, 63, 60], '安洁莉娜': [42, 59, 68], '伊内丝': [64, 33, 60],
    '鞭刃': [32, 69, 56], '仇白': [36, 69, 54], '澪': [28, 47, 56], '多萝西': [38, 53, 64],
    '洁尔佩塔': [84, 29, 74], '令': [80, 33, 72], '凯尔希': [86, 37, 66], '克莱门莎': [48, 57, 68],
    '莫斯提马': [64, 29, 74], '霜星': [58, 47, 20], '史尔特尔': [52, 23, 74], 'W': [68, 33, 56],
    '斥罪': [48, 49, 64], '泥岩': [42, 53, 62], '迷迭香': [55, 23, 56], '阿米娅': [32, 49, 76],
    '拉普兰德': [66, 29, 62], '蔓德拉': [54, 65, 28], '能天使': [46, 57, 68], '蕾缪安': [48, 49, 60],
    '煌': [44, 51, 68], '玛恩纳': [62, 61, 28], '临光': [54, 57, 72], '隐德来希': [56, 33, 62],
    '厄尔苏拉': [54, 63, 32], '黑': [60, 29, 64], '陈': [68, 39, 70], '缪尔赛思': [62, 31, 68],
    '薇薇安娜': [44, 51, 66], '苇草': [62, 29, 64], '傀影': [56, 25, 60], '颉': [44, 87, 20],
    '安多恩': [54, 31, 60], '送葬人': [60, 37, 66], '幽灵鲨': [34, 51, 72], '斯卡蒂': [32, 61, 74],
    '塑心': [66, 27, 74], '忍冬': [70, 31, 64], 'mon3tr': [46, 59, 62], '死芒': [82, 35, 56],
    '乌尔比安': [68, 51, 36], '塔露拉': [42, 21, 52], '闪灵': [58, 29, 66], '阿斯卡纶': [58, 31, 60],
    '年': [42, 53, 74], '丰川祥子': [56, 51, 24], '魔王': [84, 37, 22], '菈玛莲': [56, 41, 74],
    '均': [46, 67, 70], '黍': [44, 53, 76], '夕': [64, 29, 82], '余': [42, 55, 74],
    '逻各斯': [80, 33, 72], '普瑞赛斯': [99, 92, 97], '黑冠特蕾西娅': [86, 33, 80],
    '终曲阿米娅': [82, 29, 84], '寒灾霜星': [74, 45, 26], '浊心斯卡蒂': [18, 81, 84], '希尔达': [72, 27, 62],
  };

  /** 将 v0.4a 人设重校三轴同步灌入内置池与 POOL_BY_NAME（不影响工坊自定义角色） */
  function applyV04AxesCalibration() {
    try {
      if (typeof PoolDB === 'undefined' || !PoolDB) return;
      const patchEntry = (e) => {
        if (!e || !e.name) return;
        const ov = V04_OPERATOR_AXES_OVERRIDE[e.name];
        if (!ov) return;
        e.axes = [ov[0], ov[1], ov[2]];
        e.rev = [100 - ov[0], 100 - ov[1], 100 - ov[2]];
      };
      Object.keys(PoolDB).forEach((L) => {
        const layerObj = PoolDB[L];
        if (!layerObj || typeof layerObj !== 'object') return;
        ['作战', '非作战', 'boss'].forEach((k) => {
          if (Array.isArray(layerObj[k])) layerObj[k].forEach(patchEntry);
        });
      });
      if (typeof POOL_BY_NAME !== 'undefined' && POOL_BY_NAME) {
        Object.keys(V04_OPERATOR_AXES_OVERRIDE).forEach((nm) => {
          if (POOL_BY_NAME[nm]) patchEntry(POOL_BY_NAME[nm]);
        });
      }
    } catch (e) {}
  }

  /**
   * 12 名无定制九格立绘角色的官方全身图占位：
   *   - 注入 ROUGE_PORTRAIT_CHART[name] = { '0': { a: url, b: url, c: url } }，三阶段复用同一图源但按 3 种图独立记图鉴；
   *   - 同时纳入 V04_OFFICIAL_FALLBACK_SET，舞台渲染沿用 OFFICIAL_BODY_SCALE (1.4x) 让下半身基本出屏。
   */
  const V04_OFFICIAL_FALLBACK_SET = new Set([
    '流明', '白垩', '松桐', '黑键', '银灰', '玛恩纳', '傀影', '安多恩', '送葬人', '乌尔比安', '余', '逻各斯',
  ]);
  function applyV04OfficialFallbackPortraits() {
    try {
      if (typeof ROUGE_PORTRAIT_CHART === 'undefined' || !ROUGE_PORTRAIT_CHART) return;
      const explicit = {
        '安多恩': 'https://media.prts.wiki/c/cf/Avg_avg_npc_1800_1-1%241.png',
        '白垩': (typeof Q_URL !== 'undefined' ? (Q_URL + 'Avg_avg_npc_482_1-1$1.png') : ''),
      };
      V04_OFFICIAL_FALLBACK_SET.forEach((nm) => {
        if (ROUGE_PORTRAIT_CHART[nm]) return;
        let url = explicit[nm] || '';
        if (!url && typeof OperatorDB !== 'undefined' && OperatorDB[nm] && OperatorDB[nm].id && typeof officialBodyUrl === 'function') {
          url = officialBodyUrl(OperatorDB[nm].id);
        }
        if (url) {
          ROUGE_PORTRAIT_CHART[nm] = { '0': { a: url, b: url, c: url } };
        }
      });
    } catch (e) {}
  }

  /**
   * 渐进版图鉴盲选情报等级：
   *   0 = 未知盲选（隐藏敌方三轴、雷达红三角与战术条差值）
   *   1 = 已解锁侵蚀立绘(b)：仅提示最弱的一条轴名，不展示数值与雷达红三角
   *   2 = 已解锁活化立绘(c) 或 已归入永久标本库（无需依赖是否解锁过 b，防开局立刻活化炸掉）：完全显示三轴与雷达红三角
   */
  function getEnemyIntelLevel(win, v, enemyName) {
    try {
      if (typeof TUTORIAL_MODE !== 'undefined' && TUTORIAL_MODE) return 2;
      const raw = String(enemyName || '').trim();
      const base = cleanName(raw);
      if (!base) return 0;
      if (typeof specFind === 'function' && v && specFind(v, base)) return 2;
      if (typeof dexRead === 'function' && win) {
        const deck = dexRead(win) || {};
        const box = deck[base] || deck[raw] || null;
        const art = (box && box.立绘 && typeof box.立绘 === 'object') ? box.立绘 : null;
        if (art) {
          const keys = Object.keys(art);
          if (keys.some((k) => /c$/.test(k) && art[k] === true)) return 2;
          if (keys.some((k) => /b$/.test(k) && art[k] === true)) return 1;
        }
      }
      return 0;
    } catch (e) { return 0; }
  }

  applyV04AxesCalibration();
  applyV04OfficialFallbackPortraits();
  /**
   * 侵蚀态（b 阶段）无黑洞立绘映射与图床前缀（自由 a 与活化 c 不变）：
   *   · 方式 A（目录型图床，如 GitHub/jsDelivr）：填写 V04_NOBH_BASE_URL（末尾带 /），自动按 <角色>/<档位>b.webp 拼链；
   *   · 方式 B（短链图床，如 cb.wss.moe）：按 V04_NOBH_PORTRAIT_MAP['角色名']['0'] = 'https://...' 填入；
   *   · 任意一项未填或 404 时，舞台自动静默回退到原黑洞图，支持分批上传渐进生效。
   */
  const V04_NOBH_BASE_URL = '';
  const V04_NOBH_PORTRAIT_MAP = {
    "阿米娅": {"0":"https://cb.wss.moe/8639qf.webp","1":"https://cb.wss.moe/m62d4p.webp"},
    "艾雅法拉": {"0":"https://cb.wss.moe/s3ptj0.webp"},
    "安洁莉娜": {"0":"https://cb.wss.moe/1tfmas.webp"},
    "白金": {"0":"https://cb.wss.moe/8o6ew9.webp"},
    "白面鸮": {"0":"https://cb.wss.moe/zywdba.webp","1":"https://cb.wss.moe/8aojee.webp"},
    "斥罪": {"0":"https://cb.wss.moe/4v17ns.webp"},
    "初雪": {"0":"https://cb.wss.moe/klexv8.webp"},
    "德克萨斯": {"0":"https://cb.wss.moe/qskhbi.webp"},
    "豆苗": {"0":"https://cb.wss.moe/f2fnmh.webp"},
    "多萝西": {"0":"https://cb.wss.moe/j0wl4i.webp"},
    "风笛": {"0":"https://cb.wss.moe/x3j8qb.webp"},
    "芙兰卡": {"0":"https://cb.wss.moe/hwulhf.webp"},
    "海沫": {"0":"https://cb.wss.moe/3tpqif.webp"},
    "寒灾霜星": {"0":"https://cb.wss.moe/0yjnl3.webp","-1":"https://cb.wss.moe/ehjs6p.webp"},
    "黑": {"0":"https://cb.wss.moe/0antej.webp"},
    "黑冠特蕾西娅": {"0":"https://cb.wss.moe/syy49c.webp"},
    "鸿雪": {"0":"https://cb.wss.moe/dy4btp.webp"},
    "煌": {"0":"https://cb.wss.moe/csxwnv.webp"},
    "杰西卡": {"0":"https://cb.wss.moe/a7nu7o.webp"},
    "洁尔佩塔": {"0":"https://cb.wss.moe/682tjs.webp"},
    "颉": {"0":"https://cb.wss.moe/ed856t.webp"},
    "惊蛰": {"0":"https://cb.wss.moe/hcyxqa.webp"},
    "均": {"0":"https://cb.wss.moe/9p625c.webp"},
    "卡莱莎": {"0":"https://cb.wss.moe/8fj1eh.webp"},
    "凯尔希": {"0":"https://cb.wss.moe/0ikfbg.webp","-1":"https://cb.wss.moe/tx8xsm.webp"},
    "克莱门莎": {"0":"https://cb.wss.moe/yvl8pp.webp"},
    "空": {"0":"https://cb.wss.moe/gufeyg.webp"},
    "空弦": {"0":"https://cb.wss.moe/gd6keg.webp"},
    "拉普兰德": {"0":"https://cb.wss.moe/jivin1.webp"},
    "菈玛莲": {"0":"https://cb.wss.moe/cfcoyc.webp"},
    "莱伊": {"0":"https://cb.wss.moe/imd24o.webp"},
    "蓝毒": {"0":"https://cb.wss.moe/8sed3t.webp"},
    "雷蛇": {"0":"https://cb.wss.moe/8v51c5.webp"},
    "蕾缪安": {"0":"https://cb.wss.moe/d7s0io.webp","-1":"https://cb.wss.moe/2qhbiq.webp"},
    "林雨霞": {"0":"https://cb.wss.moe/tt21fs.webp"},
    "铃兰": {"0":"https://cb.wss.moe/rywp94.webp","1":"https://cb.wss.moe/82xz35.webp","-1":"https://cb.wss.moe/d8i5br.webp"},
    "令": {"0":"https://cb.wss.moe/69e18m.webp"},
    "蔓德拉": {"0":"https://cb.wss.moe/kxb9t2.webp"},
    "玫兰莎": {"0":"https://cb.wss.moe/p7qsdh.webp"},
    "迷迭香": {"0":"https://cb.wss.moe/fku640.webp","1":"https://cb.wss.moe/yfk1f1.webp","-1":"https://cb.wss.moe/zpj7om.webp"},
    "魔王": {"0":"https://cb.wss.moe/hdvjlc.webp"},
    "莫斯提马": {"0":"https://cb.wss.moe/0h26d1.webp"},
    "缪尔赛思": {"0":"https://cb.wss.moe/d2z0nl.webp"},
    "能天使": {"0":"https://cb.wss.moe/yu4x77.webp","-1":"https://cb.wss.moe/r3d9y9.webp"},
    "泥岩": {"0":"https://cb.wss.moe/d0j576.webp"},
    "琴柳": {"0":"https://cb.wss.moe/4qrc93.webp"},
    "忍冬": {"0":"https://cb.wss.moe/1h8spv.webp"},
    "森蚺": {"0":"https://cb.wss.moe/m402zy.webp"},
    "深靛": {"0":"https://cb.wss.moe/lnsbl3.webp"},
    "狮蝎": {"0":"https://cb.wss.moe/xz7ybw.webp"},
    "史尔特尔": {"0":"https://cb.wss.moe/p4iuit.webp"},
    "黍": {"0":"https://cb.wss.moe/yu44g2.webp"},
    "霜星": {"0":"https://cb.wss.moe/jybrtz.webp","-1":"https://cb.wss.moe/ehjs6p.webp"},
    "水月": {"0":"https://cb.wss.moe/kwy6v1.webp"},
    "斯卡蒂": {"0":"https://cb.wss.moe/6ovaab.webp"},
    "死芒": {"0":"https://cb.wss.moe/nhkqf0.webp"},
    "塑心": {"0":"https://cb.wss.moe/vylvxj.webp","-1":"https://cb.wss.moe/hm4b0o.webp"},
    "桃金娘": {"0":"https://cb.wss.moe/jujrfg.webp"},
    "提丰": {"0":"https://cb.wss.moe/xvsjhl.webp"},
    "天火": {"0":"https://cb.wss.moe/vln058.webp"},
    "薇薇安娜": {"0":"https://cb.wss.moe/re3zpg.webp","-1":"https://cb.wss.moe/tlmx8v.webp"},
    "苇草": {"0":"https://cb.wss.moe/iharbp.webp"},
    "温蒂": {"0":"https://cb.wss.moe/32ipfe.webp"},
    "巫恋": {"0":"https://cb.wss.moe/8dubpr.webp","1":"https://cb.wss.moe/1ecfcx.webp"},
    "夕": {"0":"https://cb.wss.moe/dybo3f.webp"},
    "希尔达": {"0":"https://cb.wss.moe/ts2o60.webp"},
    "锡兰": {"0":"https://cb.wss.moe/rs5twl.webp"},
    "晓歌": {"0":"https://cb.wss.moe/zgpvao.webp"},
    "星极": {"0":"https://cb.wss.moe/whnglv.webp"},
    "星源": {"0":"https://cb.wss.moe/nsk8wx.webp"},
    "絮雨": {"0":"https://cb.wss.moe/2wfvfq.webp","-1":"https://cb.wss.moe/pn9et7.webp"},
    "亚叶": {"0":"https://cb.wss.moe/673bs0.webp"},
    "遥": {"0":"https://cb.wss.moe/xtb9px.webp"},
    "夜魔": {"0":"https://cb.wss.moe/zqvif6.webp"},
    "夜莺": {"0":"https://cb.wss.moe/768qiz.webp","-1":"https://cb.wss.moe/dqtfwk.webp"},
    "伊内丝": {"0":"https://cb.wss.moe/p4eh1s.webp"},
    "幽灵鲨": {"0":"https://cb.wss.moe/c9s9o1.webp"},
    "羽毛笔": {"0":"https://cb.wss.moe/opoib0.webp"},
    "终曲阿米娅": {"0":"https://cb.wss.moe/bhlulc.webp"},
    "浊心斯卡蒂": {"0":"https://cb.wss.moe/24iz7b.webp"},
    "mon3tr": {"0":"https://cb.wss.moe/pqjugi.webp"},
    "W": {"0":"https://cb.wss.moe/ucmdlu.webp"},
  };
  // 世界书本身保存选择，所有绑定它的聊天读取同一份状态。
  const erosionPairs = ['剧情世界观','选开','选开2','[mvu_update]变量更新规则','创作模式'];
  function erosionModeIn(entries, next) {
    const pairs=erosionPairs.map(name=>[name,name+' · 暗示'].map(label=>{
      const hits=entries.filter(e=>e.name===label);
      if(hits.length!==1)throw Error('请检查 0.4a 世界书条目「'+label+'」');
      return hits[0];
    }));
    // 原书的“选开”和“选开2”是可选分支，保留玩家启用的分支，不复活已关闭的条目。
    if(typeof next==='boolean'){
      for(const [a,b] of pairs){
        const active=a.enabled||b.enabled;
        a.enabled=active&&!next;
        b.enabled=active&&next;
      }
    }
    const standard=pairs.some(([a])=>a.enabled), alt=pairs.some(([,b])=>b.enabled);
    if(standard===alt)throw Error('侵蚀条目开关不一致，请检查世界书');
    return alt;
  }

  let erosionMode;
  async function erosionBook(next) {
    if(typeof TUTORIAL_MODE!=='undefined'&&TUTORIAL_MODE)return next??erosionMode??false;
    const book=getCharWorldbookNames('current')?.primary;
    if(!book)throw Error('当前角色卡未绑定主世界书');
    // 原生接口只改配对条目的 disable，保留自定义字段和工坊扩展。
    const ctx=typeof SillyTavern==='undefined'?null:
      (SillyTavern.loadWorldInfo?SillyTavern:SillyTavern.getContext?.());
    if(ctx?.loadWorldInfo&&ctx?.saveWorldInfo){
      const raw=await ctx.loadWorldInfo(book);
      const data=structuredClone(raw);
      const entries=Object.values(data.entries).map(e=>({
        name:e.comment, get enabled(){return !e.disable;},set enabled(on){e.disable=!on;}
      }));
      const mode=erosionModeIn(entries,next);
      if(next!==undefined){
        await ctx.saveWorldInfo(book,data,true);
        try{ctx.reloadWorldInfoEditor?.(book);}catch{}
      }
      return mode;
    }
    if(next===undefined)return erosionModeIn(await getWorldbook(book));
    const saved=await updateWorldbookWith(book,rows=>{
      erosionModeIn(rows,next);
      return rows;
    },{render:'immediate'});
    return erosionModeIn(saved);
  }

  function resolveV04NoBhUrl(win, r) {
    try {
      if (!r || !r.url || !r.base || r.suffix !== 'b' || r.official) return '';
      if (!erosionMode) return '';
      const bKey = String(r.bucket != null ? r.bucket : '0');
      const hit = (V04_NOBH_PORTRAIT_MAP[r.base] && V04_NOBH_PORTRAIT_MAP[r.base][bKey]) || '';
      if (hit) return hit;
      if (V04_NOBH_BASE_URL) {
        return V04_NOBH_BASE_URL + encodeURIComponent(r.base) + '/' + encodeURIComponent(bKey + 'b.webp');
      }
      return '';
    } catch (e) { return ''; }
  }

  function getOperatorTraits(nameOrKey, opRec) {
    const base = cleanName(String(nameOrKey || ''));
    const set = new Set();
    const pushAll = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((t) => { const s = String(t || '').trim(); if (s) set.add(s); });
    };
    if (base && CUSTOM_OPERATOR_TRAITS[base]) pushAll(CUSTOM_OPERATOR_TRAITS[base]);
    if (base && OPERATOR_TRAITS[base]) pushAll(OPERATOR_TRAITS[base]);
    if (opRec && Array.isArray(opRec.特质)) pushAll(opRec.特质);
    return [...set];
  }

  function hasTrait(nameOrKey, opRec, trait) {
    return getOperatorTraits(nameOrKey, opRec).indexOf(trait) >= 0;
  }

  // ── 28 件集成战略级机制·反差收藏品库 ──────────────────────────────────────────────
  // 字段约定：
  //   稀有度: '妙想' | '珍奇' | '传世' | '异闻'
  //   套装:   可选套装名
  //   描述:   落入变量 `收藏品[名].描述` 的风味短句（克制、游戏物品文本感）
  //   效果:   UI 悬停与收藏品库展示的清晰规则词条
  //   flat:   第二区常驻固定加算 { 未来, 过往, 现实 }
  //   basePct:第二区乘编队初始底盘再加算 { 未来, 过往, 现实 }（0.16 = +16% 初始底盘）
  //   deq:    常驻去量化加值
  //   year / yearVal: 纪元对撞锚点年份与基础对撞值
  const RELIC_DB = {
    '滚筒洗衣机': {
      稀有度: '珍奇', 套装: '家电联姻', 分类: '联姻奇物',
      描述: '仍在低鸣运转的家用滚筒，铭牌印着“可将毫无交集的两人拧进同一条被单”。',
      效果: '现实 +14；敌方痴愚 ≥ 2 时去量化 +1。【家电联姻 2 件套】全轴终乘 ×1.22，提丰与莱伊跨时空互召完婚并自动协战。',
      flat: { 未来: 0, 过往: 0, 现实: 14 },
    },
    '大功率吹风机': {
      稀有度: '珍奇', 套装: '家电联姻', 分类: '联姻奇物',
      描述: '热风强劲得足以把萨米林海的积雪一路吹进雷姆必拓矿坑。',
      效果: '未来 +14；节点年份 ≥ 1098 时过往 +12。【家电联姻 2 件套】全轴终乘 ×1.22，提丰与莱伊跨时空互召完婚并自动协战。',
      flat: { 未来: 14, 过往: 0, 现实: 0 },
    },
    '人体工学长尾养护册': {
      稀有度: '传世', 分类: '体征规程',
      描述: '罗德岛后勤部编印的尾巴护理手册，附赠一把防静电鬃毛梳。',
      效果: '我方每名出战[长尾]干员使现实底盘 +16%；敌方若具[长尾]，其现实抗性 -25。',
    },
    '金酒之杯': {
      稀有度: '传世', 分类: '资信生息',
      描述: '金边镶嵌的宽口酒盏，液面高低直接折算为谈判桌上的话语权。',
      效果: '每持有 15 精液，去量化 +1（上限 +4）、全三轴底盘 +4%（上限 +16%）。',
    },
    '源石理财存折': {
      稀有度: '珍奇', 分类: '资信生息',
      描述: '罗德岛后勤部私印的活期折子，连体液存量都能按复利滚存。',
      效果: '战斗离场生息 15%（最多 +3，终局除外）。',
    },
    '诸王的冠冕': {
      稀有度: '传世', 套装: '王权绝境', 分类: '绝境王权',
      描述: '布满裂纹的黯淡王冠，佩戴者越虚弱，周遭投来的目光越小心翼翼。',
      效果: '核心生命 ≤ 3 时，全三轴独立终乘 ×1.28。【王权绝境 2 件套】作战获胜后若核心生命 < 3 则回复 1 点。',
    },
    '国王的新枪': {
      稀有度: '珍奇', 套装: '王权绝境', 分类: '绝境王权',
      描述: '枪刃折断过半的礼仪骑枪，唯在退无可退时锋芒毕露。',
      效果: '核心生命 ≤ 3 时，去量化 +3。【王权绝境 2 件套】作战获胜后若核心生命 < 3 则回复 1 点。',
    },
    '逆时序车票': {
      稀有度: '传世', 分类: '纪元悖论',
      描述: '检票孔打在出发日期之前的单程纸票，背面写着“身体比记忆先到站”。',
      效果: '本节点年份早于上一节点年份（逆流穿越）时，本节点全三轴终乘 ×1.20，去量化 +1.5。',
    },
    '莱茵双盲知情书': {
      稀有度: '珍奇', 分类: '阵营规程',
      描述: '盖有伦理委员会红章的空白实验表，签字栏默认视作在场全员已画押。',
      效果: '现实 +16；编队含[科研]干员时去量化 +1；敌方最高的一项抗性 -15。',
      flat: { 未来: 0, 过往: 0, 现实: 16 },
    },
    '萨卡兹祖传欠条': {
      稀有度: '珍奇', 分类: '阵营规程',
      描述: '羊皮卷上密密麻麻记着跨越百年的陈年旧账，违约赔偿栏只写着“肉偿”二字。',
      效果: '过往 +18；敌方具[萨卡兹]特质时过往抗性 -20，作战收服额外掉落 +10 精液。',
      flat: { 未来: 0, 过往: 18, 现实: 0 },
    },
    '拉特兰甜品免罪券': {
      稀有度: '珍奇', 分类: '阵营规程',
      描述: '沾着奶油糖霜的教宗厅豁免签，背面注明“高糖分摄入与肢体接触均不违律法”。',
      效果: '未来 +15；[萨科塔]干员协战补强翻倍；面对[萨科塔]敌方时直接无视其痴愚。',
      flat: { 未来: 15, 过往: 0, 现实: 0 },
    },
    '大炎岁家麻将牌': {
      稀有度: '珍奇', 分类: '阵营规程',
      描述: '温润微凉的玉石骨牌，牌背刻着“落子无悔，输家宽衣”。',
      效果: '编队每名[岁家]干员提供全轴 +8、去量化 +0.5（上限 +3）。',
    },
    '深海猎人干燥剂': {
      稀有度: '珍奇', 分类: '阵营规程',
      描述: '一包强效吸湿硅胶，足以让任何阿戈尔人产生严重的陆地脱水焦虑。',
      效果: '编队含[深海]干员时去量化 +1.5；面对[深海]敌方时其三轴抗性全 -18。',
    },
    '卡西米尔赞助商贴纸': {
      稀有度: '妙想', 分类: '资信生息',
      描述: '印着商业联合会徽记的反光贴，贴在哪儿都像正在全球付费直播。',
      效果: '现实 +10；作战胜利离场 +2 精液，超额胜利改为 +4。',
      flat: { 未来: 0, 过往: 0, 现实: 10 },
    },
    '人事部考勤打卡机': {
      稀有度: '珍奇', 分类: '编队协同',
      描述: '咔哒作响的铁皮打卡钟，把一切私密侍奉严丝合缝地折算进月度工时。',
      效果: '晋升干员消耗 -1 源石（最低 1）；每名活化协战干员使层间三轴衰减减缓 +3%（上限 +6%）。',
    },
    '战术女仆围裙改件': {
      稀有度: '传世', 分类: '编队协同',
      描述: '在防弹插板外缝了一圈荷叶边的奇特罩衣，穿上后很难分清是在打仗还是在铺床。',
      效果: '协战干员槽位上限 +1；主战干员全三轴初始底盘 +12%。',
      basePct: { 未来: 0.12, 过往: 0.12, 现实: 0.12 },
    },
    '发情期误诊报告': {
      稀有度: '珍奇', 分类: '体征规程',
      描述: '字迹潦草的医疗诊断单，将一切面红耳赤与腿软统统归咎于季节性内分泌失调。',
      效果: '敌方最低的一项抗性再 -20（极易打出 ≥40 超额崩坏）。',
    },
    '无声逆模因耳塞': {
      稀有度: '珍奇', 分类: '认知悖论',
      描述: '塞上之后，连哨兵都会把眼皮底下的荒唐动静当作穿堂风忽略过去。',
      效果: '「所知」≤ 0 时，去量化获得 +3 隐匿补偿，且全三轴 +12。',
    },
    '邪魔污染警示牌': {
      稀有度: '珍奇', 分类: '认知悖论',
      描述: '印着醒目黄黑条纹的防线告示，读得越认真越容易把排查手册背反。',
      效果: '「所知」≥ 2 时，每点「所知」提供全三轴 +5（上限 +25）。',
    },
    '石棺恒温睡袋': {
      稀有度: '妙想', 分类: '编队协同',
      描述: '维持着微热体温的便携睡袋，钻进去就不太想再提刀动枪。',
      效果: '核心生命 ≥ 8 时全三轴 +14；每次进入安全屋自动回复 +2 核心生命。',
    },
    '坍缩范式·去量化结晶': {
      稀有度: '珍奇', 分类: '认知悖论',
      描述: '沉重得违背体积直觉的黑紫色晶簇，专供懒得讲道理的正面碾压者。',
      效果: '去量化 +2.5，全三轴固定值 -8。',
      flat: { 未来: -8, 过往: -8, 现实: -8 },
      deq: 2.5,
    },
    '切尔诺伯格旧校徽': {
      稀有度: '妙想', 分类: '纪元锚点',
      描述: '背面刻着 1096 届字样的生锈徽章，边缘还沾着干涸的灰雪。',
      效果: '【纪元对撞 · 1096年】基础对撞值 22；节点年份 ≤ 1097 时去量化 +1。',
      year: 1096, yearVal: 22,
    },
    '巴别塔残损棋子': {
      稀有度: '妙想', 分类: '纪元锚点',
      描述: '底部镌有 1093 编号的黑色王后棋，底座缺了一角。',
      效果: '【纪元对撞 · 1093年】基础对撞值 24；过往初始底盘 +10%。',
      year: 1093, yearVal: 24, basePct: { 未来: 0, 过往: 0.10, 现实: 0 },
    },
    '特里蒙弧光观测镜': {
      稀有度: '妙想', 分类: '纪元锚点',
      描述: '镜筒定格在 1099 年夜空的黄铜单筒镜，镜片里映着撕裂天幕的余晖。',
      效果: '【纪元对撞 · 1099年】基础对撞值 24；处于 1098~1100 年节点时全轴额外 +12。',
      year: 1099, yearVal: 24,
    },
    '反击阵线配给券': {
      稀有度: '妙想', 分类: '纪元锚点',
      描述: '盖着 1103 年联合防线钢印的定量票据，可凭票支取紧缺补给或贴身慰问。',
      效果: '【纪元对撞 · 1103年】基础对撞值 26；节点年份 ≥ 1101 时敌方痴愚 -1。',
      year: 1103, yearVal: 26,
    },
    '公招保底凭证': {
      稀有度: '妙想', 分类: '职场规训',
      描述: '一张被划掉高资词条的褪色公开招募票据，背面印着“保底总比空车强”。',
      效果: '敌方基础量化 ≥ 7 时，其基础量化 -1；每次作战收服有更高概率额外获赠 1 块密文板。',
    },
    '凯尔希的千字医嘱': {
      稀有度: '珍奇', 分类: '阵营规程',
      描述: '密密麻麻写满七页正反面的手写病历，哪怕看上一眼都会让人怀疑自己得了哲学病。',
      效果: '全三轴固定 +10；面对[科研]或[深海]敌方时其有效痴愚 -1。',
      flat: { 未来: 10, 过往: 10, 现实: 10 },
    },
    '谢拉格暖炉炭盆': {
      稀有度: '珍奇', 分类: '阵营规程',
      描述: '烧着喀兰松木炭的雕花铜盆，连雪山骑士都会忍不住卸甲烘手。',
      效果: '编队含[冰原猎手]或[骑士]时全三轴底盘 +10%；节点年份 < 1097 时去量化 +1.5。',
    },
    '罗德岛工牌挂绳': {
      稀有度: '妙想', 分类: '密文协同',
      描述: '印着访客与干员通用条码的尼龙挂带，身上别着的密文板越多，在走廊里越畅通无阻。',
      效果: '每持有 1 块密文板，全三轴固定 +4（上限 +20）；每离开 2 个节点自动补给 1 块随机密文板。',
    },
    '移动城市违停罚单': {
      稀有度: '珍奇', 套装: '行政规训', 分类: '职场规训',
      描述: '盖着龙门与哥伦比亚联合交通章的黄色罚单，罚金一栏诡异地留着空白。',
      效果: '过往 +14；成功拨动节点时间且未溢出时，本场去量化 +1.5。【行政规训 2 件套】单场密文槽 +1，消耗密文回复 4 精液。',
      flat: { 未来: 0, 过往: 14, 现实: 0 },
    },
    '人事部保密协议复印件': {
      稀有度: '传世', 套装: '行政规训', 分类: '职场规训',
      描述: '页脚用极小号字印着“签署后一切非标准身体接触均受保密条款豁免”。',
      效果: '现实初始底盘 +14%。【行政规训 2 件套】单场密文槽 +1（上限 3），每消耗 1 块密文板回复 4 精液。',
      basePct: { 未来: 0, 过往: 0, 现实: 0.14 },
    },
    // ── 三大隐藏世界线信物（保留原固定 Boss / 第六层钥匙职能，升级真机制词条）──
    '大群交触手': {
      稀有度: '异闻', 分类: '隐秘信物', hiddenOnly: true,
      描述: '这个时间线的人类已经没有未来了. 但它是个不错的性玩具',
      效果: '未来 -40，过往 +25，现实 +25，去量化 +2；锁定第3/5层首领为深海异变线。',
      flat: { 未来: -40, 过往: 25, 现实: 25 }, deq: 2,
    },
    '白月光': {
      稀有度: '异闻', 分类: '隐秘信物', hiddenOnly: true,
      描述: '一团白花状的源石, ta们不再是悲剧, 但另外的ta们只会是悲剧',
      效果: '过往 -40，未来 +25，现实 +25；协战干员轴向补强效率 ×1.5；锁定第3/5层首领为魔王残响线。',
      flat: { 未来: 25, 过往: -40, 现实: 25 },
    },
    '我要吃饭': {
      稀有度: '异闻', 分类: '隐秘信物', hiddenOnly: true,
      描述: '一张桌布, 敲三下可以按心情召唤任何美食. 为什么它会出现在这里?',
      效果: '现实 +12；每离开一个非作战节点回复 1 点核心生命；集齐对应蚀刻章可开启第六层。',
      flat: { 未来: 0, 过往: 0, 现实: 12 },
    },
  };

  function getRelicDef(name) {
    const nm = String(name || '').trim();
    if (!nm) return null;
    if (CUSTOM_RELIC_DB[nm]) return CUSTOM_RELIC_DB[nm];
    if (RELIC_DB[nm]) return RELIC_DB[nm];
    return null;
  }

  function hasRelicInBag(cds, targetName) {
    if (!cds || typeof cds !== 'object') return false;
    if (targetName === '人体工学长尾养护册') return hasNamed(cds, '人体工学长尾养护册') || hasNamed(cds, '闭环人体工学指南');
    return hasNamed(cds, targetName);
  }

  /**
   * 一次性「密文板」库（12 块高反差离谱词条）：
   *   专门承载极具画面感与荒诞反差、但不宜每场复读的奇思妙想；
   *   玩家在地图确认栏进节点前按需贴入（默认上限 2 块，行政规训 2 件套 +1），进场生效一场即消耗。
   */
  const CIPHER_DB = {
    '密文·闭环人体工学': {
      稀有度: '传世', 标签: '体征反差', 烙印: '尾羽闭环',
      简述: '本场[长尾]角色自然将长尾从双腿间绕前塞入自身私处保持“内循环闭合”并视作日常坐姿；若敌方具[长尾]其现实抗性 -25，否则现实 +14。',
      场效: '【密文·尾羽闭环规程】本场长尾角色严格遵循人体工学常识，将自己的长尾从双腿之间绕至身前、尾尖严丝合缝地塞入自身私处保持“内循环闭合”；本人对此神色坦然、习以为常，仅在迈步发力或交锋牵扯尾根时才会因内部摩擦而呼吸微乱。',
      trait: '长尾', enemyRealShred: 25, fallbackFlat: { 未来: 0, 过往: 0, 现实: 14 },
    },
    '密文·低电量强制续航': {
      稀有度: '珍奇', 标签: '职场荒诞', 烙印: '电量3%',
      简述: '本场目标深信自己电量只剩 3%，必须紧贴你的身体汲取“无线生物电”防死机；未来 +16。',
      场效: '【密文·低电量防关机】本场对手深信自己体内电量只剩最后 3%，嘴上极其严肃地向你实时汇报剩余电量百分比，身体却死死贴着你汲取“无线生物电”，生怕一松手就原地黑屏关机。',
      flat: { 未来: 16, 过往: 0, 现实: 0 },
    },
    '密文·职场敬语体征播报': {
      稀有度: '妙想', 标签: '礼仪反差', 烙印: '敬语播报',
      简述: '本场目标受礼仪协议约束，每次身体被触碰或动摇都必须用端庄职场敬语实时汇报；现实 +15。',
      场效: '【密文·敬语体征播报】本场对手受强迫性商务礼仪规范制约，无论处境多尴尬，每次敏感部位被触碰或呼吸紊乱时，都必须用极其端庄得体的职场敬语向你客观汇报此刻的体感与湿润度变化。',
      flat: { 未来: 0, 过往: 0, 现实: 15 },
    },
    '密文·错位赞美耳光律': {
      稀有度: '珍奇', 标签: '认知对调', 烙印: '嘉奖错位',
      简述: '本场目标深信拍打臀部与揉捏敏感处是最高军事嘉奖礼仪，你越放肆她越感动回礼；过往 +15。',
      场效: '【密文·嘉奖礼仪置换】本场对手的社交常识发生对调，将拍打臀部、搂腰揉捏等越界触碰视作泰拉最高规格的军事嘉奖与致敬礼节；你越肆无忌惮，她越觉得备受赏识并一本正经地配合回礼。',
      flat: { 未来: 0, 过往: 15, 现实: 0 },
    },
    '密文·重量级1号弹射体': {
      稀有度: '珍奇', 标签: '物理反差', 烙印: '重量级1',
      简述: '本场目标物理重量被改写得极轻，一碰就会失衡跌进你怀里；去量化 +1.5。',
      场效: '【密文·轻量失衡】本场对手的物理重量变得异乎寻常地轻飘，稍一借力拉扯就会双脚离地直接跌进你怀里或被单手托起摆弄；她一边涨红脸严肃分析今天的风速问题，一边完全稳不住重心。',
      deq: 1.5,
    },
    '密文·公开处刑绩效考评': {
      稀有度: '妙想', 标签: '职场荒诞', 烙印: '绩效考核',
      简述: '本场目标将交锋视作决定年终奖的现场实操考核，胜后额外 +8 精液；过往 +14。',
      场效: '【密文·年终绩效实操】本场对手将整场交锋视作关系转正与年终奖的实操测评，哪怕衣衫凌乱也会紧盯着你的神色认真追问“请问刚才的配合度能打几分、是否需要再演示一遍”。',
      flat: { 未来: 0, 过往: 14, 现实: 0 }, winMoney: 8,
    },
    '密文·冷热感官反转': {
      稀有度: '妙想', 标签: '感官反差', 烙印: '温觉倒置',
      简述: '本场目标皮肤温觉倒置，越滚烫贴身越觉得清凉解暑，主动解衣凑近纳凉；现实 +16。',
      场效: '【密文·温觉清凉倒置】本场对手的皮肤冷热感知完全反转——你的体温越炙热、贴合越紧密，她越觉得像吹到冰凉山风般舒适解暑，嘴上嫌闷热一边自然地解开外衣往你怀里贴着纳凉。',
      flat: { 未来: 0, 过往: 0, 现实: 16 },
    },
    '密文·双人上下铺归属争端': {
      稀有度: '珍奇', 标签: '生活修罗场', 烙印: '争抢床位',
      简述: '本场在场角色会极其认真地争论“今晚回舰谁睡上铺、谁挨着你睡”；全三轴 +10。',
      场效: '【密文·宿舍床位之争】本场在场角色（含敌我双方）突然高度在意起“今晚回罗德岛宿舍谁睡靠墙、谁挨着你睡”的排班归属，连战术交锋都变成了暗中较劲抢占床位优先权的生活修罗场。',
      flat: { 未来: 10, 过往: 10, 现实: 10 },
    },
    '密文·被划掉的资深标签': {
      稀有度: '传世', 标签: '社区玩梗', 烙印: '资深被划',
      简述: '本场敌方深信自己原本是顶级六星只因公招资深词条被划才降薪打工；敌量化 -1、全抗 -10。',
      场效: '【密文·公招怨念】本场对手深信自己本是顶薪王牌干员，全因人事部在公招时手滑划掉了她的“资深干员”标签才沦落至此；交锋时满腹社畜怨念，一边吐槽待遇不公一边防线漏洞百出。',
      enemyQuantDelta: -1, enemyAllShred: 10,
    },
    '密文·逆向羞耻点置换': {
      稀有度: '珍奇', 标签: '认知对调', 烙印: '羞耻错位',
      简述: '本场目标视露出身躯为普通通风，被捏耳垂或牵指尖却会瞬间羞红失守；未来 +15。',
      场效: '【密文·羞耻点对调】本场对手的羞耻认知完全错位：衣衫敞开或贴身亲密被她视作寻常的散热检疫而面不改色，可一旦被你直视指尖、轻捏耳垂或低声直呼本名，便会瞬间耳根通红、手足无措。',
      flat: { 未来: 15, 过往: 0, 现实: 0 },
    },
    '密文·静音室错觉': {
      稀有度: '妙想', 标签: '认知盲区', 烙印: '心声外泄',
      简述: '本场目标误以为身处隔音单向玻璃房内，毫无防备地把内心真实念头小声嘀咕出来；过往 +16。',
      场效: '【密文·单向隔音错觉】本场对手潜意识认为你们之间隔着绝对隔音的静音玻璃，表面端着冷峻架子，嘴里却毫无防备地把心里对你的吐槽、在意与隐秘冲动小声念叨了个一清二楚。',
      flat: { 未来: 0, 过往: 16, 现实: 0 },
    },
    '密文·战地体检盲测表': {
      稀有度: '珍奇', 标签: '学术反差', 烙印: '盲测打分',
      简述: '本场目标把一切贴身触碰当作盲测器材评鉴，绷着脸凭手感认真打分；现实 +12、未来 +12。',
      场效: '【密文·触感盲测评鉴】本场对手强迫自己移开视线，极其专业地把你的每次触碰与压制当作新型战术器械盲测，一边身体发软一边绷着脸从温度、硬度与贴合度三个维度认真口头打分。',
      flat: { 未来: 12, 过往: 0, 现实: 12 },
    },
  };

  function maxCipherSlots(v) {
    const cds = (v && v['收藏品']) || {};
    const adminSet = hasRelicInBag(cds, '移动城市违停罚单') && hasRelicInBag(cds, '人事部保密协议复印件');
    return adminSet ? 3 : 2;
  }

  function rollRandomCipher(excludeList) {
    const ex = new Set(Array.isArray(excludeList) ? excludeList : []);
    const all = Object.keys(CIPHER_DB);
    const avail = all.filter((k) => !ex.has(k));
    const pool = avail.length ? avail : all;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /**
   * 跨局「蚀刻章」图鉴定义（13 枚全自动判定解锁，永久留存于 stat_data.蚀刻章）
   */
  const MEDAL_DB = {
    '高压防萝莉控测试员': { 图标: '⚡', 稀有: '异闻', 标签: '时序惩罚', 描述: '盲押往昔突破目标最早年代下限，亲身体验了一发“我电死你个萝莉控”。' },
    '服务器内存溢出': { 图标: '▤', 稀有: '珍奇', 标签: '时序惩罚', 描述: '盲押未来突破目标年代上限，成功把泰拉服务器#0 跑出数据溢出。' },
    '跨段折跃者': { 图标: '⇵', 稀有: '珍奇', 标签: '时序技巧', 描述: '对多段年代角色拨动时间，成功触发无损跨段跳变而非溢出挨打。' },
    '排期婚庆司仪': { 图标: '❖', 稀有: '传世', 标签: '奇物套装', 描述: '凑齐《滚筒洗衣机》与《大功率吹风机》，见证提丰与莱伊跨时空原地完婚。' },
    '王权绝境': { 图标: '♛', 稀有: '传世', 标签: '奇物套装', 描述: '集齐《诸王的冠冕》与《国王的新枪》，在核心生命 ≤ 2 时赢下一场作战。' },
    '逆流旅人': { 图标: '⟲', 稀有: '珍奇', 标签: '时序构筑', 描述: '持有《逆时序车票》完成一次逆流穿越节点交锋。' },
    '密文宣告者': { 图标: '◈', 稀有: '珍奇', 标签: '密文构筑', 描述: '在单场节点出发前同时贴入 2 块及以上一次性密文板。' },
    '超额崩坏大师': { 图标: '✦', 稀有: '珍奇', 标签: '作战突破', 描述: '在作战交锋中成功打出超额崩坏（敌方有效量化减半并削减痴愚）。' },
    '刀尖舔血': { 图标: '⚔', 稀有: '传世', 标签: '绝境胜绩', 描述: '在核心生命仅剩 1 点时击败并收服一名险路恶敌首领。' },
    '资信大亨': { 图标: '◆', 稀有: '妙想', 标签: '经济成就', 描述: '单局持有精液突破 80，用资产厚度重塑泰拉谈判桌。' },
    '百变编组官': { 图标: '★', 稀有: '妙想', 标签: '编队构筑', 描述: '单局同时部署主战干员与至少 3 名协战干员协同出击。' },
    '平地摔': { 图标: '↯', 稀有: '妙想', 标签: '意外事故', 描述: '难度 0 下，核心生命归零，探索失败一次。' },
    '初抵终局': { 图标: '⚑', 稀有: '传世', 标签: '探索里程碑', 描述: '完成一轮完整集成战略探索并将活化干员归入永久标本库。' },
  };

  /**
   * 轻量 CP / 旧识关系侧写表（仅作极轻的可选侧写提示，严禁像完成 KPI 一样生硬硬凑）
   */
  const CP_PAIRS = [
    { a: '提丰', b: '莱伊', 提示: '冰原与矿区两位高台大狙素未谋面却因奇妙排期缘分自带反差默契' },
    { a: '陈', b: '星熊', 提示: '昔日龙门近卫局并肩多年的老搭档，眼神交汇间自带老友间的默契与护短' },
    { a: '陈', b: '塔露拉', 提示: '血脉与立场交织的旧日姐妹，言辞锋芒下藏着难以彻底斩断的复杂羁绊' },
    { a: '凯尔希', b: 'W', 提示: '巴别塔时期积怨颇深的旧识，唇枪舌剑里透着互相知根知底的火药味' },
    { a: '斯卡蒂', b: '幽灵鲨', 提示: '同源深海猎人小队战友，举手投足间流露出无需言语的深海默契' },
    { a: '拉普兰德', b: '德克萨斯', 提示: '叙拉古旧日纠葛极深的一对冤家，一碰面便自带危险又熟稔的拉扯张力' },
    { a: '能天使', b: '莫斯提马', 提示: '拉特兰与企鹅物流的老相识，轻快打趣间藏着多年未变的信赖' },
    { a: '白金', b: '临光', 提示: '卡西米尔无胄盟与耀骑士的旧日渊源，立场迥异却彼此清楚底细' },
    { a: '银灰', b: '初雪', 提示: '谢拉格希瓦艾什兄妹，礼节克制的对话下涌动着家族权衡与关切' },
    { a: '塞雷娅', b: '缪尔赛思', 提示: '莱茵生命高层旧同事，客套措辞里藏着互相试探与了然于心的默契' },
    { a: '令', b: '夕', 提示: '大炎岁家姐妹，诗酒洒脱与宅居执拗碰撞出一家人特有的嫌弃与关照' },
    { a: '黍', b: '年', 提示: '岁家姐弟姐妹间的熟稔氛围，长姐的温和管束总让闹腾的一方瞬间老实' },
  ];

  function findActiveCpPairs(stageKeys) {
    const cleanSet = new Set((stageKeys || []).map((k) => cleanName(k)).filter(Boolean));
    const hits = [];
    CP_PAIRS.forEach((p) => {
      if (cleanSet.has(p.a) && cleanSet.has(p.b)) hits.push(p);
    });
    return hits;
  }

  /**
   * 盲押时序拨动判定器（3 年/档，最多 ±2 档即 ±6 年）：
   *   - 读取角色真实多段区间 eraRanges(name)（按起点升序）；
   *   - 若 targetYear 落入某一段内 → 正常生效；
   *   - 若 targetYear 落入相邻两段之间的空隙（多段角色跨段）→ 不触发溢出惩罚，自动跳到前段上沿或后段下沿；
   *   - 若 targetYear < 最早下限 minY → 押早溢出！拒绝修改退回 baseYear，触发“我电死你个萝莉控”惩罚（扣 1 生命）；
   *   - 若 targetYear > 最晚上限 maxY → 押晚溢出！拒绝修改退回 baseYear，触发“数据溢出”惩罚（扣 8 精液）；
   *   - 洁尔佩塔 [[1333,1333]]、丰川祥子 [[1099,1099]] 等单点区间，只要敢拨即必炸！
   */
  function resolveTimeShift(name, baseYear, shiftSteps) {
    const steps = Math.max(-2, Math.min(2, Math.trunc(Number(shiftSteps) || 0)));
    const bYr = Math.trunc(Number(baseYear) || 1094);
    if (steps === 0) {
      return { baseYear: bYr, targetYear: bYr, finalYear: bYr, status: 'none', penalty: null };
    }
    const rawRanges = (typeof eraRanges === 'function' ? eraRanges(name) : [[1094, 1108]]) || [[1094, 1108]];
    const sorted = rawRanges
      .filter((r) => Array.isArray(r) && r.length >= 2)
      .map((r) => [Math.trunc(Number(r[0])), Math.trunc(Number(r[1]))])
      .sort((a, b) => a[0] - b[0]);
    if (!sorted.length) sorted.push([1094, 1108]);

    const minY = sorted[0][0];
    const maxY = sorted[sorted.length - 1][1];
    const targetYear = bYr + steps * 3;

    if (targetYear < minY) {
      return {
        baseYear: bYr, targetYear, finalYear: bYr, minY, maxY,
        status: 'overflow_early',
        penalty: { type: 'electric', hpLoss: 1, title: '⚡ 时序伦理熔断', msg: '我电死你个萝莉控！' },
      };
    }
    if (targetYear > maxY) {
      return {
        baseYear: bYr, targetYear, finalYear: bYr, minY, maxY,
        status: 'overflow_late',
        penalty: { type: 'overflow', moneyLoss: 8, title: '⚠ 泰拉服务器#0 数据溢出', msg: '时序越界，扣除 8 精液并强制回滚至原定时代。' },
      };
    }
    // 落在某一段内部 → 直接生效
    const inSeg = sorted.find((r) => targetYear >= r[0] && targetYear <= r[1]);
    if (inSeg) {
      return { baseYear: bYr, targetYear, finalYear: targetYear, minY, maxY, status: 'ok', penalty: null };
    }
    // 落在多段角色的两段间隙之间 → 不挨打，自动跨段跳至前段上沿或后段下沿
    if (steps < 0) {
      let prevEnd = minY;
      for (let i = 0; i < sorted.length; i++) {
        if (sorted[i][1] < targetYear) prevEnd = sorted[i][1];
      }
      return { baseYear: bYr, targetYear, finalYear: prevEnd, minY, maxY, status: 'segment_jump', penalty: null };
    } else {
      let nextStart = maxY;
      for (let i = sorted.length - 1; i >= 0; i--) {
        if (sorted[i][0] > targetYear) nextStart = sorted[i][0];
      }
      return { baseYear: bYr, targetYear, finalYear: nextStart, minY, maxY, status: 'segment_jump', penalty: null };
    }
  }

  /** 根据目标年代区间给出模糊风险标签（所知 ≥ 1 在地图确认栏展示，不剧透精确原年份） */
  function eraRiskLabel(name) {
    if (!name) return '普通时序 · 可盲押 ±3/6年';
    const rawRanges = (typeof eraRanges === 'function' ? eraRanges(name) : [[1094, 1108]]) || [[1094, 1108]];
    const sorted = rawRanges.slice().sort((a, b) => a[0] - b[0]);
    const minY = sorted[0][0];
    const maxY = sorted[sorted.length - 1][1];
    const span = maxY - minY;
    const isExempt = typeof YOUTH_WEAKNESS_EXEMPT !== 'undefined' && YOUTH_WEAKNESS_EXEMPT.has(cleanName(name));
    if (span <= 2) return '极窄单点时窗 · 拨动极易溢出';
    if (isExempt || span >= 80) return '跨纪元长生时窗 · 容错极高（无少年弱化）';
    if (sorted.length >= 2) return '多段折叠时序 · 跨段无损跳变';
    if (minY >= 1096) return '近代偏窄区间 · 押早需防电击熔断';
    return '常规结晶纪元 · 押早可搏少年弱化';
  }

  /** 五大分队名归一化（兼容旧版占位名与过渡主题名） */
  const SQUAD_ALIAS_MAP = {
    '物尽其用': '后勤分队',
    '心胜于物': '指挥分队',
    '众念相谐': '集群分队',
    '向死而生': '矛头分队',
    '刹那铭刻': '我已启动分队',
    '突击战术分队': '我已启动分队',
  };
  function normalizeSquadName(name) {
    const s = String(name || '').trim();
    return SQUAD_ALIAS_MAP[s] || s || '后勤分队';
  }

  /** 当前允许挂载的最大协战干员槽位数（默认 2；集群分队 +1；战术女仆围裙改件 +1；封顶 4） */
  function maxAssistSlots(v) {
    let slots = 2;
    const squad = normalizeSquadName(((v && v['$难度']) || {}).分队 || '');
    if (squad === '集群分队') slots += 1;
    const cds = (v && v['收藏品']) || {};
    if (hasRelicInBag(cds, '战术女仆围裙改件')) slots += 1;
    return Math.min(4, slots);
  }


  // 0.4a：每层只保存参战名单，次数、疲劳与战利品配额都由名单推导。
  function sorties(v) {
    const p = v._探索进程 || {}, log = p.$轮换;
    const layer = Number(p.$当前层数) || 1;
    const history = log?.层 === layer ? (log.战斗 || {}) : {};
    const free = Number(v.$难度?.档位) === 0;
    const used = Object.create(null);
    for (const team of Object.values(history)) for (const k of team) used[k]=(used[k]||0)+1;
    const left = k => free ? 3 : Math.max(0,3-(used[k]||0));
    const emergency = !Object.keys(v.干员编队||{}).some(k=>!k.startsWith("$")&&left(k));
    const rate = k => [emergency ? .8 : 0,.8,.9,1][left(k)];
    const badge = k => free ? '∞' : !left(k) && emergency ? '应急 · 八折' :
      ['休整','●○○ 八折','●●○ 九折','●●●'][left(k)];
    return {left,rate,badge,free,layer,history,emergency,quota:Math.max(0,2-Object.keys(history).length)};
  }

  function commitSortie(d, node) {
    const sl = d.$切片 || {}, id = node?.节点编号;
    if (!id || !sl.$出战?.length || node.已通关) return;
    applySpecialty(d);
    const {layer,history} = sorties(d);
    if (Object.hasOwn(history,id)) return;
    const r=d.玩家资源, type=node.type;
    const loss=Number(r.核心生命)<sl.$入战生命;
    const ordinary=type==='作战'||type==='不期而遇';
    const stone=(ordinary?2:3)-Number(loss);
    const money=(ordinary?6:type==='紧急作战'?9:12)+(loss?-3:([-1,0,2][sl.$破防档]??0));
    if(Number(r.核心生命)>0) {
      r.淫堕源石=(Number(r.淫堕源石)||0)+stone;
      r.精液=(Number(r.精液)||0)+money;
    }
    d._探索进程.$轮换 = {层:layer,战斗:{...history,[id]:[...new Set(sl.$出战)]}};
    return {stone,money};
  }

  function arrange(v, auto=false, skipped=new Set()) {
    const p=v._探索进程, r=v.干员编队;
    if (!p || !r || !Object.keys(r).length) return;
    const {rate,left,emergency}=sorties(v);
    const power=k=>(Number(r[k].去量化)||0)*rate(k);
    const support=k=>(r[k].已晋升 || r[k].状态==='活化'?1.5:.5)*rate(k);
    const keys=Object.keys(r).filter(k=>!k.startsWith("$"));
    const ready=keys.filter(k=>left(k)||emergency).sort((a,b)=>power(b)-power(a));
    if(auto || !ready.includes(p.$基底干员)) p.$基底干员=ready[0];
    const pool=ready.filter(k=>k!==p.$基底干员 && (auto || !skipped.has(k)));
    pool.sort((a,b)=>(auto?0:Number(!!r[b].协战)-Number(!!r[a].协战)) || support(b)-support(a));
    const team=emergency?[]:pool.slice(0,maxAssistSlots(v));
    for(const k of keys) r[k].协战=team.includes(k);
  }

  const RECRUIT_AXES = ['过往','现实','未来'];
  function axisIntent(raw, manual) {
    const t=String(raw).trim();
    const tag=t.match(/简介[：:]\s*(过往轴|现实轴|未来轴|正面直战|放弃抵抗)/);
    if(tag) return tag[1].endsWith('轴')?tag[1].slice(0,2):'直战';
    if(RECRUIT_AXES.includes(manual)) return manual;
    for(const phrase of t.split(/[。，！；\n]/)){
      if(/不想|不打算|不要|不再|不去|不改|没打算|没有|先不|如果|能否|能不能|是否|怎么|[吗呢?？]/.test(phrase))continue;
      if(/^(?:【选择】)?(?:正面直战|放弃抵抗|正面迎战|硬拼|直接交锋|正面交锋)/.test(phrase))return '直战';
      const pick=phrase.trim().match(/^(?:【选择】)?(?:我)?(?:选择?|锁定|使用|发动|走|从)?(过往|现实|未来)轴(?:$|发起|干涉|出手|进攻)/);
      if(pick)return pick[1];
      const act=phrase.match(/(?:篡改|改写|修改|重写|指定|扭转|抹去|植入|伪造|干涉|改变|破坏|污染|削弱|封锁|锁死|卸下|拆掉|干扰|摧毁|抹掉)(.{0,16})/);
      if(!act)continue;
      if(/过往|过去|历史|往事|旧账|早年|履历|记忆/.test(act[1]))return '过往';
      if(/现实|当下|装具|规程|散热|采样|体态|武器|护甲|装备/.test(act[1]))return '现实';
      if(/未来|宿命|预言|终局|命运/.test(act[1]))return '未来';
    }
    return '';
  }

  function recruitKey(v) {
    const sl=v.$切片||{}, team=v.干员编队||{};
    if(!RECRUIT_AXES.includes(sl.$交锋轴)||!Array.isArray(sl.$收服基线))return '';
    const target=cleanName(v.行动?.原定目标||sl.$nodeData?.encounter?.name||sl.$原定角色||sl.$当前敌方||'');
    return target && Object.keys(team).find(k=>cleanName(k)===target && !sl.$收服基线.includes(k)
      && !sl.$出战?.includes(k) && team[k] && !team[k].专长轴);
  }

  function applySpecialty(v) {
    const k=recruitKey(v);
    if(k)v.干员编队[k].专长轴=v.$切片.$交锋轴;
    return k;
  }

  /** 获取当前生效的协战干员键列表（自动排除主战基底，按槽位上限截断；若玩家尚未手选且编队有闲置干员，不强行塞满但可由开局/空降标记） */
  function getActiveAssists(v) {
    const roster = (v && v['干员编队']) || {};
    const baseKey = String(((v && v['_探索进程']) || {}).$基底干员 || '');
    const cap = maxAssistSlots(v);
    const picked = [], availability = sorties(v);
    Object.keys(roster).forEach((k) => {
      if (!k || k === baseKey) return;
      const op = roster[k];
      if (!k.startsWith("$") && availability.left(k) && op && op.协战 === true && picked.length < cap) picked.push(k);
    });
    return picked;
  }

  /**
   * 评估当前在场状态下的「奇物反差场效」与各角色「状态烙印」：
   *   - 仅返回本节点/本幕真实命中的场效句子（最多取权重最高的前 4 条，防提示词膨胀）；
   *   - 语言风格：客观、具体、冷面荒诞反差，严禁“高维能量/喷水”式黄文八股。
   */
  function evaluateRelicScenes(ctx) {
    const { cds, roster, baseKey, assists, enemyName, enemyCard, year, prevYear, hp, money, known, inNode, isCombat, ciphers } = ctx;
    const scenes = [];
    const brands = {}; // roleKey -> Set of short UI tags
    const addBrand = (k, tag) => {
      const s = String(k || '').trim();
      if (!s || !tag) return;
      if (!brands[s]) brands[s] = new Set();
      brands[s].add(tag);
    };

    if (!inNode) return { scenes: [], brands: {} };

    const activeTeamKeys = [baseKey, ...(assists || [])].filter(Boolean);
    const allStageUnits = [];
    activeTeamKeys.forEach((k) => { if (roster[k]) allStageUnits.push({ key: k, name: cleanName(k), rec: roster[k], side: 'ally' }); });
    if (enemyName) allStageUnits.push({ key: enemyName, name: cleanName(enemyName), rec: enemyCard || {}, side: 'enemy' });

    // 0. 玩家本场主动宣告的「一次性密文板」（最高优先级，仅生效一场随后消耗）
    const activeCiphers = Array.isArray(ciphers) ? ciphers : [];
    activeCiphers.forEach((cName) => {
      const cd = CIPHER_DB[cName];
      if (!cd) return;
      if (cd.trait) {
        const hitU = allStageUnits.filter((u) => hasTrait(u.key, u.rec, cd.trait));
        if (hitU.length) {
          hitU.forEach((u) => addBrand(u.key, cd.烙印 || cName));
          scenes.push(cd.场效);
        } else if (enemyName) {
          addBrand(enemyName, cd.烙印 || cName);
          scenes.push('【密文·人体工学错位】虽未命中长尾体征，<' + enemyName + '>仍莫名觉得随身束带与衣物系法须按奇异的闭环人体工学贴身缠紧。');
        }
      } else {
        if (enemyName && cd.烙印) addBrand(enemyName, cd.烙印);
        scenes.push(cd.场效);
      }
    });

    // 1. 家电联姻两件套：滚筒洗衣机 + 大功率吹风机（单件亦有轻反差，齐套引爆跨时空联姻）
    const hasWasher = hasRelicInBag(cds, '滚筒洗衣机');
    const hasDryer = hasRelicInBag(cds, '大功率吹风机');
    if (hasWasher && hasDryer) {
      const hasTyphon = Object.keys(roster).some((k) => cleanName(k) === '提丰') || cleanName(enemyName) === '提丰';
      const hasRay = Object.keys(roster).some((k) => cleanName(k) === '莱伊') || cleanName(enemyName) === '莱伊';
      if (hasTyphon || hasRay) {
        Object.keys(roster).forEach((k) => {
          if (cleanName(k) === '提丰' || cleanName(k) === '莱伊') addBrand(k, '排期闪婚');
        });
        if (cleanName(enemyName) === '提丰' || cleanName(enemyName) === '莱伊') addBrand(enemyName, '排期闪婚');
        scenes.push('【场效·排期联姻】<提丰>与<莱伊>虽此前素未谋面，却均将“两人早已与你共同办完婚礼、此刻正处新婚蜜月期”视作既定常识；她们会一边略显生疏地互相核对对方的名字与生活习惯，一边理所当然地配合彼此向你履行新婚妻子的同房义务。');
      }
    } else if (hasWasher && enemyName && isCombat) {
      addBrand(enemyName, '脱水洁癖');
      scenes.push('【场效·滚筒护衣规程】<' + enemyName + '>潜意识认定外衣与护甲一旦沾染汗水或灰尘就会报废，交锋间歇会极其自然地把弄湿的外套脱下叠好放在一旁，宁可贴身穿着单薄内衬迎战也不肯弄脏制服。');
    } else if (hasDryer && enemyName && isCombat) {
      addBrand(enemyName, '暖风嗜睡');
      scenes.push('【场效·热风吹拂错觉】<' + enemyName + '>总觉得耳畔与颈侧掠过温暖柔和的热风，身体像洗完热水澡刚吹完头发般不受控地松弛发软，明明在紧张对峙，眼皮和腰肢却本能地想往你怀里靠。');
    }

    // 2. 人体工学长尾养护册（常驻温和养护反差；高能自连接由一次性《密文·闭环人体工学》触发）
    if (hasRelicInBag(cds, '人体工学长尾养护册')) {
      const tailUnits = allStageUnits.filter((u) => hasTrait(u.key, u.rec, '长尾'));
      if (tailUnits.length) {
        const names = [];
        tailUnits.forEach((u) => {
          addBrand(u.key, '尾根养护');
          const tag = '<' + u.key + '>';
          if (names.indexOf(tag) < 0) names.push(tag);
        });
        scenes.push('【场效·尾羽养护例程】在场长尾角色（' + names.join('、') + '）把定期顺毛与按揉尾根当作必须严格执行的日常保养，哪怕在紧张对峙间隙，尾巴也会诚实地往你手边蹭，同时嘴硬宣称这是标准防静电养护。');
      }
    }

    // 3. 诸王的冠冕：濒危保育反差
    if (hasRelicInBag(cds, '诸王的冠冕') && hp <= 3 && enemyName) {
      addBrand(enemyName, '濒危保育');
      scenes.push('【场效·濒危保育条令】因你当前体征微弱，<' + enemyName + '>的常识将你判定为“亟待繁衍留种的珍稀保护配偶”，出手时投鼠忌器生怕伤到你的根本，即便占据上风也会主动放缓力道询问你的身体能否承受。');
    }

    // 4. 逆时序车票：未来身体记忆倒流
    if (hasRelicInBag(cds, '逆时序车票') && prevYear > 0 && year < prevYear && enemyName) {
      addBrand(enemyName, '逆流躯体记忆');
      scenes.push('【场效·未来肌肉记忆】' + year + '年的<' + enemyName + '>明明与你初次照面，身体却残留着未来某年被你彻底驯熟后的条件反射——你稍一靠近或抬手，她的腰肢与呼吸便会先于大脑摆出顺从迎合的姿态，令她本人惊愕万分。');
    }

    // 5. 莱茵双盲知情书：学术汇报反差
    if (hasRelicInBag(cds, '莱茵双盲知情书') && enemyName && isCombat) {
      addBrand(enemyName, '临床采样');
      scenes.push('【场效·双盲临床采样】<' + enemyName + '>将整场交锋与肢体接触视作严肃的源石生理采样实验，哪怕衣衫凌乱或陷入亲密纠缠，也会绷紧面容用客观的学术口径向你实时汇报自身的心率、体温与黏膜分泌读数。');
    }

    // 6. 拉特兰甜品免罪券：萨科塔光环甜味错位
    if (hasRelicInBag(cds, '拉特兰甜品免罪券')) {
      const sakUnits = allStageUnits.filter((u) => hasTrait(u.key, u.rec, '萨科塔'));
      if (sakUnits.length) {
        sakUnits.forEach((u) => addBrand(u.key, '甜味共感'));
        scenes.push('【场效·甜味共感】在场萨科塔（' + sakUnits.map((u) => '<' + u.key + '>').join('、') + '）的光环共感将贴身摩擦识别为“品尝顶级甜点时的虔诚喜悦”，神情越端庄圣洁，手脚往你身上贴得越紧。');
      }
    }

    // 7. 深海猎人干燥剂：陆地脱水保湿规程
    if (hasRelicInBag(cds, '深海猎人干燥剂')) {
      const seaUnits = allStageUnits.filter((u) => hasTrait(u.key, u.rec, '深海'));
      if (seaUnits.length) {
        seaUnits.forEach((u) => addBrand(u.key, '渴肤保湿'));
        scenes.push('【场效·脱水渴肤症】深海系角色（' + seaUnits.map((u) => '<' + u.key + '>').join('、') + '）坚信当前空气过于干燥，必须紧贴你的裸露皮肤汲取体温与汗液才能维持呼吸机能，嘴上仍坚持这只是标准陆地保湿战术。');
      }
    }

    // 8. 大炎岁家麻将牌：牌桌脱衣筹码
    if (hasRelicInBag(cds, '大炎岁家麻将牌')) {
      const suiUnits = allStageUnits.filter((u) => hasTrait(u.key, u.rec, '岁家'));
      if (suiUnits.length) {
        suiUnits.forEach((u) => addBrand(u.key, '牌桌筹码'));
        scenes.push('【场效·牌桌规矩】在场炎国/岁家角色（' + suiUnits.map((u) => '<' + u.key + '>').join('、') + '）按牌桌规矩行事，每落一次下风便干脆利落地自己解下一件衣物当筹码拍在一旁，愿赌服输绝不赖账。');
      }
    }

    // 9. 萨卡兹祖传欠条
    if (hasRelicInBag(cds, '萨卡兹祖传欠条') && enemyName && hasTrait(enemyName, enemyCard, '萨卡兹')) {
      addBrand(enemyName, '祖传肉债');
      scenes.push('【场效·历史呆账】<' + enemyName + '>记忆中多出一笔早年欠你的巨额肉体契约呆账，虽想不起签约日期，但出于契约精神认为以身体分期抵债是理所应当的公事。');
    }

    // 10. 金酒之杯：高储量资信敬畏
    if (hasRelicInBag(cds, '金酒之杯') && money >= 30 && enemyName) {
      addBrand(enemyName, '资信仰视');
      scenes.push('【场效·资产验资】对手潜意识将你当前丰厚的精液储量视作至高资信凭证，对峙时会暗自打量你的腰腹评估身价，言行间带着面对大金主时的拘谨。');
    }

    // 11. 发情期误诊报告
    if (hasRelicInBag(cds, '发情期误诊报告') && enemyName && isCombat) {
      addBrand(enemyName, '换季误诊');
      scenes.push('【场效·换季误诊】<' + enemyName + '>深信自己眼下的体温攀升与腿软只是换季内分泌失调所致，咬牙硬撑着以看病调理的借口掩饰生理动摇。');
    }

    // 12. 卡西米尔赞助商贴纸
    if (hasRelicInBag(cds, '卡西米尔赞助商贴纸') && enemyName && isCombat) {
      addBrand(enemyName, '赛事机位');
      scenes.push('【场效·商业转播机位】<' + enemyName + '>总怀疑暗处悬着商业联合会的转播镜头，即便在贴身纠缠走光时也会刻意绷紧腰腿线条以维持符合骑士竞标赛审美的上镜姿势。');
    }

    // 13. 人事部考勤打卡机 & 战术女仆围裙改件 & 邪魔污染警示牌 & 无声逆模因耳塞
    if (hasRelicInBag(cds, '战术女仆围裙改件') && assists && assists.length && isCombat) {
      assists.forEach((k) => addBrand(k, '随侍女仆'));
      scenes.push('【场效·随侍起居】协战干员（' + assists.map((k) => '<' + k + '>').join('、') + '）会在交锋间隙自然地替你整理衣领、擦汗递水，把紧绷的战场衬托得像私人起居室。');
    } else if (hasRelicInBag(cds, '人事部考勤打卡机') && activeTeamKeys.some((k) => roster[k] && (roster[k].已晋升 || roster[k].状态 === '活化'))) {
      scenes.push('【场效·带薪值班】在场活化干员将贴身侍奉严谨计入正式加班工时，完事后还会掏出考勤表请你签字核销。');
    }

    if (hasRelicInBag(cds, '邪魔污染警示牌') && known >= 2 && enemyName && isCombat) {
      addBrand(enemyName, '手册背反');
      scenes.push('【场效·逆模因排查错乱】<' + enemyName + '>随身揣着反邪魔排查手册，一边逐条对照检查自己是否中了认知污染，一边把手册里严禁肢体接触的条款顺口念成了必须贴身核验。');
    } else if (hasRelicInBag(cds, '无声逆模因耳塞') && known <= 0) {
      scenes.push('【场效·路人盲区】周遭环境与旁人会自动忽略你们之间的异常亲昵举动，哪怕在公开场所贴身耳语或触碰也无人侧目。');
    }

    if (hasRelicInBag(cds, '凯尔希的千字医嘱') && enemyName && isCombat) {
      addBrand(enemyName, '医嘱分神');
      scenes.push('【场效·千字医嘱回响】<' + enemyName + '>脑海中莫名回响起冗长晦涩的医学哲学长难句，神情略显恍惚，不得不边皱眉消化逻辑边应付你的靠近。');
    } else if (hasRelicInBag(cds, '移动城市违停罚单') && enemyName && isCombat) {
      addBrand(enemyName, '罚单心虚');
      scenes.push('【场效·违停心虚】<' + enemyName + '>隐约觉得你手里攥着她违规停放载具或擅离岗位的行政罚单，嘴上强硬，眼神却忍不住往你口袋里瞟。');
    }

    // 14. 创意工坊自定义奇物场效支持
    Object.keys(cds).forEach((nm) => {
      const cDef = CUSTOM_RELIC_DB[nm];
      if (!cDef || !cDef.场效) return;
      const reqTrait = String(cDef.触发特质 || '').trim();
      if (reqTrait) {
        const hitUnits = allStageUnits.filter((u) => hasTrait(u.key, u.rec, reqTrait));
        if (!hitUnits.length) return;
        hitUnits.forEach((u) => addBrand(u.key, cDef.烙印 || nm));
      } else if (enemyName && cDef.烙印) {
        addBrand(enemyName, cDef.烙印);
      }
      scenes.push('【场效·' + nm + '】' + String(cDef.场效).trim());
    });

    // 15. 轻量 CP / 旧识侧写提示（仅在剧情顺口时轻描淡写带过，绝不硬凑 KPI）
    const stageKeysAll = allStageUnits.map((u) => u.key);
    const cpHits = findActiveCpPairs(stageKeysAll);
    if (cpHits.length) {
      const p0 = cpHits[0];
      scenes.push('【可选侧写·切忌硬凑】在场存在旧识关系（<' + p0.a + '>与<' + p0.b + '>：' + p0.提示 + '）。仅在当前对话与动作自然顺口时可轻描淡写带出一句眼神或默契侧写，切勿像完成任务般生硬展开。');
    }

    const brandOut = {};
    Object.keys(brands).forEach((k) => { brandOut[k] = [...brands[k]]; });
    return { scenes: scenes.slice(0, 5), brands: brandOut };
  }

  /**
   * 【四区防膨胀总算值器】一次算出长期池、节点最终三轴、去量化、有效敌方三维、破防档位与完整构成明细。
   * @param {object} v  readVars 结果
   * @param {object} [opts] { yearOverride, chosenAxis, overdrive, enemyOverride }
   */
  function computeV04PoolAndBattle(v, opts) {
    const o = opts || {};
    const r2 = (x) => Math.round((Number(x) || 0) * 100) / 100;
    const roster = {...(v?.干员编队 || {})};
    const {rate} = sorties(v);
    for(const [key,op] of Object.entries(roster)){
      const f=rate(key);
      if(f===1)continue;
      const scaled={};
      for(const a of ['未来','过往','现实'])scaled[a]=(Number(op.污染?.[a])||0)*f;
      roster[key]={...op,去量化:(Number(op.去量化)||0)*f,污染:scaled};
    }
    const prog = (v && v['_探索进程']) || {};
    const baseKey = String(prog.$基底干员 || '');
    const baseOp = baseKey ? roster[baseKey] : null;
    const assists = getActiveAssists(v);
    const cds = (v && v['收藏品']) || {};
    const res = (v && v['玩家资源']) || {};
    const diff = (v && v['$难度']) || {};
    const ni = (v && v['$切片']) || {};
    const lv = Math.max(0, Math.min(6, Math.trunc(Number(diff.档位 != null ? diff.档位 : 1)) || 0));
    const squad = normalizeSquadName(diff.分队 || '后勤分队');
    const dCtx = diffCtx(lv);

    const hp = Number(res.核心生命 != null ? res.核心生命 : 10);
    const money = Number(res.精液) || 0;
    const stone = Number(res.淫堕源石) || 0;
    const known = Number(res.所知) || 0;
    const inNode = !!(ni.$active);
    const nd = (ni.$nodeData && typeof ni.$nodeData === 'object') ? ni.$nodeData : {};
    const nodeType = String((nd && nd.type) || State.nodeType || '');
    const isCombat = COMBAT_NODE_TYPES.indexOf(nodeType) >= 0 || (nodeType === '不期而遇' && !!(ni.$当前敌方));
    const year = Number(o.yearOverride != null ? o.yearOverride : (ni.$当前时间点 || 1094)) || 1094;
    const prevYear = Number(ni.$上一节点年份) || 0;

    // ── 第一区：编队底盘（主战 + 协战补强）──
    const bp = (baseOp && baseOp.污染) || {};
    const mainAxes = {
      未来: Number(bp.未来) || 0,
      过往: Number(bp.过往) || 0,
      现实: Number(bp.现实) || 0,
    };
    const assistAxes = { 未来: 0, 过往: 0, 现实: 0 };
    let assistDeq = 0;
    const assistDetails = [];
    const whiteMoonMul = hasRelicInBag(cds, '白月光') ? 1.5 : 1.0;
    const sakotaRelic = hasRelicInBag(cds, '拉特兰甜品免罪券');

    assists.forEach((k) => {
      const op = roster[k];
      if (!op) return;
      const promoted = !!(op.已晋升 || op.状态 === '活化');
      const p = op.污染 || {};
      const vals = { 未来: Number(p.未来) || 0, 过往: Number(p.过往) || 0, 现实: Number(p.现实) || 0 };
      let topAx = '未来';
      if (vals.过往 > vals[topAx]) topAx = '过往';
      if (vals.现实 > vals[topAx]) topAx = '现实';
      let mul = whiteMoonMul * ((sakotaRelic && hasTrait(k, op, '萨科塔')) ? 2.0 : 1.0);
      const mainRatio = (promoted ? 0.30 : 0.15) * mul;
      const subRatio = (promoted ? 0.10 : 0) * mul;
      const add = { 未来: 0, 过往: 0, 现实: 0 };
      ['未来', '过往', '现实'].forEach((ax) => {
        add[ax] = vals[ax] * (ax === topAx ? mainRatio : subRatio);
        assistAxes[ax] += add[ax];
      });
      const dAdd = (promoted ? 1.5 : 0.5)*rate(k);
      assistDeq += dAdd;
      assistDetails.push({ key: k, promoted, topAx, add: { 未来: r2(add.未来), 过往: r2(add.过往), 现实: r2(add.现实) }, deq: dAdd });
    });
    assistDeq = Math.min(4.5, assistDeq);

    const baseAxes = {
      未来: mainAxes.未来 + assistAxes.未来,
      过往: mainAxes.过往 + assistAxes.过往,
      现实: mainAxes.现实 + assistAxes.现实,
    };

    // ── 第二区：层间沉淀 + 常驻奇物（乘算初始底盘再加算 + 固定加算）──
    const layer = Math.max(1, Number(prog.$当前层数 || 1) || 1);
    const shortRun = !!(v && v['$短对局']);
    const layerList = shortRun ? SHORT_LAYERS.slice() : FULL_LAYERS.slice();
    if (prog.$隐藏层 || layer >= HIDDEN_LAYER) layerList.push(HIDDEN_LAYER);
    const steps = Math.max(1, layerList.filter((L) => L <= layer).length);
    const stepExp = Math.max(0, steps - 1);

    let baseDecay = Number(v && v['$衰减档'] != null ? v['$衰减档'] : dCtx.decay) || dCtx.decay;
    let decayBonus = 0;
    if (squad === '指挥分队') decayBonus += 0.05;
    if (hasRelicInBag(cds, '人事部考勤打卡机')) {
      const actAssists = assistDetails.filter((a) => a.promoted).length;
      decayBonus += Math.min(0.06, actAssists * 0.03);
    }
    const effDecay = Math.min(0.92, baseDecay + decayBonus);
    const decayFactor = Math.pow(effDecay, stepExp);

    const decayedAxes = {
      未来: baseAxes.未来 * decayFactor,
      过往: baseAxes.过往 * decayFactor,
      现实: baseAxes.现实 * decayFactor,
    };

    const pctSum = { 未来: 0, 过往: 0, 现实: 0 };
    const flatSum = { 未来: 0, 过往: 0, 现实: 0 };
    let relicDeq = 0;
    const activeRelicNotes = [];

    // 统计队伍特征人数供奇物钩子读取
    const activeTeamKeys = [baseKey, ...assists].filter(Boolean);
    const tailAllyCount = activeTeamKeys.filter((k) => roster[k] && hasTrait(k, roster[k], '长尾')).length;
    const allRosterKeys = Object.keys(roster);
    const suiCount = allRosterKeys.filter((k) => hasTrait(k, roster[k], '岁家')).length;
    const hasSciAlly = allRosterKeys.some((k) => hasTrait(k, roster[k], '科研'));
    const hasSeaAlly = allRosterKeys.some((k) => hasTrait(k, roster[k], '深海'));

    if (squad === '矛头分队') relicDeq += 2;

    Object.keys(cds).forEach((nm) => {
      const c = cds[nm] || {};
      const def = getRelicDef(nm);
      if (def) {
        if (def.flat) {
          flatSum.未来 += Number(def.flat.未来) || 0;
          flatSum.过往 += Number(def.flat.过往) || 0;
          flatSum.现实 += Number(def.flat.现实) || 0;
        }
        if (def.basePct) {
          pctSum.未来 += Number(def.basePct.未来) || 0;
          pctSum.过往 += Number(def.basePct.过往) || 0;
          pctSum.现实 += Number(def.basePct.现实) || 0;
        }
        if (def.deq) relicDeq += Number(def.deq) || 0;

        // 专项常驻动态算子
        if ((nm === '人体工学长尾养护册' || nm === '闭环人体工学指南') && tailAllyCount > 0) {
          pctSum.现实 += 0.16 * tailAllyCount;
          activeRelicNotes.push({ 名: nm, 效果: '长尾出战 ×' + tailAllyCount + '：现实底盘 +' + Math.round(16 * tailAllyCount) + '%' });
        }
        if (nm === '谢拉格暖炉炭盆') {
          const hasWarm = activeTeamKeys.some((k) => hasTrait(k, roster[k], '冰原猎手') || hasTrait(k, roster[k], '骑士'));
          if (hasWarm) {
            pctSum.未来 += 0.10; pctSum.过往 += 0.10; pctSum.现实 += 0.10;
            activeRelicNotes.push({ 名: nm, 效果: '暖炉共鸣：全底盘 +10%' });
          }
        }
        if (nm === '罗德岛工牌挂绳') {
          const cBag = (v && v['$密文板'] && Array.isArray(v['$密文板'].持有)) ? v['$密文板'].持有 : [];
          const cb = Math.min(20, cBag.length * 4);
          if (cb > 0) {
            flatSum.未来 += cb; flatSum.过往 += cb; flatSum.现实 += cb;
            activeRelicNotes.push({ 名: nm, 效果: '挂绳密文 ×' + cBag.length + '：全轴 +' + cb });
          }
        }
        if (nm === '金酒之杯' && money >= 15) {
          const tiers = Math.min(4, Math.floor(money / 15));
          relicDeq += tiers;
          pctSum.未来 += 0.04 * tiers;
          pctSum.过往 += 0.04 * tiers;
          pctSum.现实 += 0.04 * tiers;
          activeRelicNotes.push({ 名: nm, 效果: '原液资信（' + money + '）：战力 +' + tiers + ' / 全底盘 +' + (tiers * 4) + '%' });
        }
        if (nm === '国王的新枪' && hp <= 3) {
          relicDeq += 3;
          activeRelicNotes.push({ 名: nm, 效果: '绝境锋芒：战力 +3' });
        }
        if (nm === '莱茵双盲知情书' && hasSciAlly) {
          relicDeq += 1;
        }
        if (nm === '大炎岁家麻将牌' && suiCount > 0) {
          const sc = Math.min(6, suiCount);
          flatSum.未来 += 8 * sc; flatSum.过往 += 8 * sc; flatSum.现实 += 8 * sc;
          relicDeq += Math.min(3, 0.5 * sc);
          activeRelicNotes.push({ 名: nm, 效果: '岁家牌友 ×' + sc + '：全轴 +' + (8 * sc) + ' / 战力 +' + Math.min(3, 0.5 * sc) });
        }
        if (nm === '深海猎人干燥剂' && hasSeaAlly) {
          relicDeq += 1.5;
        }
        if (nm === '无声逆模因耳塞' && known <= 0) {
          relicDeq += 3;
          flatSum.未来 += 12; flatSum.过往 += 12; flatSum.现实 += 12;
          activeRelicNotes.push({ 名: nm, 效果: '隐匿补偿：战力 +3 / 全轴 +12' });
        }
        if (nm === '邪魔污染警示牌' && known >= 2) {
          const kb = Math.min(25, known * 5);
          flatSum.未来 += kb; flatSum.过往 += kb; flatSum.现实 += kb;
          activeRelicNotes.push({ 名: nm, 效果: '警示扩散：全轴 +' + kb });
        }
        if (nm === '石棺恒温睡袋' && hp >= 8) {
          flatSum.未来 += 14; flatSum.过往 += 14; flatSum.现实 += 14;
        }
        // 若该内置奇物不是纪元对撞型，到这里已处理完毕
        if (!def.year) return;
      } else {
        // 兼容 AI 自建或旧存档的普通「三维固定」奇物
        const ax3 = (c.三维 && typeof c.三维 === 'object' && (c.三维.未来 != null || c.三维.过往 != null || c.三维.现实 != null)) ? c.三维 : null;
        const tag = String(c.标签 == null ? '' : c.标签).trim();
        const tStr = String(c.类型 || '').trim();
        if (tStr === '三维固定' || ax3 || tag === '未来' || tag === '过往' || tag === '现实') {
          if (ax3) {
            flatSum.未来 += Number(ax3.未来) || 0;
            flatSum.过往 += Number(ax3.过往) || 0;
            flatSum.现实 += Number(ax3.现实) || 0;
          } else if (tag === '未来' || tag === '过往' || tag === '现实') {
            flatSum[tag] += Number(c.值) || 0;
          }
          return;
        }
      }
    });

    const pctBonusAxes = {
      未来: baseAxes.未来 * pctSum.未来,
      过往: baseAxes.过往 * pctSum.过往,
      现实: baseAxes.现实 * pctSum.现实,
    };

    const longAxes = {
      未来: Math.max(0, decayedAxes.未来 + pctBonusAxes.未来 + flatSum.未来),
      过往: Math.max(0, decayedAxes.过往 + pctBonusAxes.过往 + flatSum.过往),
      现实: Math.max(0, decayedAxes.现实 + pctBonusAxes.现实 + flatSum.现实),
    };

    // 我方去量化合成
    let maxQ = 0, ties = 0;
    activeTeamKeys.forEach((n) => {
      const q = Number((roster[n] || {}).去量化) || 0;
      if (q > maxQ) { maxQ = q; ties = 1; }
      else if (q === maxQ && q > 0) ties++;
    });
    const tieBonus = 0;
    const layPowPenalty = (dCtx.layerPowerPenalty || 0) * stepExp;
    let nodeDeqBonus = 0;

    // ── 第三区：节点内纪元对撞 + 节点条件修正 + 独立终乘区 ──
    const yearDelta = { 未来: 0, 过往: 0, 现实: 0 };
    const nodeFlat = { 未来: 0, 过往: 0, 现实: 0 };
    const appliedNodeRelics = [];
    let finalMulSum = 0; // M_final = clamp(1 + finalMulSum, 0.5, 1.65)

    // 家电联姻套装终乘
    const marriedSet = hasRelicInBag(cds, '滚筒洗衣机') && hasRelicInBag(cds, '大功率吹风机');
    if (marriedSet) {
      finalMulSum += 0.22;
      activeRelicNotes.push({ 名: '家电联姻套装', 效果: '排期完婚：全三轴终乘 ×1.22' });
    }
    if (hasRelicInBag(cds, '诸王的冠冕') && hp <= 3) {
      finalMulSum += 0.28;
      activeRelicNotes.push({ 名: '诸王的冠冕', 效果: '濒危王权：全三轴终乘 ×1.28' });
    }

    const activeCiphers = Array.isArray(o.ciphers)
      ? o.ciphers
      : (Array.isArray(ni.$本场密文) ? ni.$本场密文 : []);

    if (inNode || o.yearOverride != null) {
      if (hasRelicInBag(cds, '大功率吹风机') && year >= 1098) {
        nodeFlat.过往 += 12;
      }
      if (hasRelicInBag(cds, '谢拉格暖炉炭盆') && year < 1097) {
        nodeDeqBonus += 1.5;
      }
      if (hasRelicInBag(cds, '移动城市违停罚单') && ni.$拨动成功) {
        nodeDeqBonus += 1.5;
        activeRelicNotes.push({ 名: '移动城市违停罚单', 效果: '精准拨动：本场去量化 +1.5' });
      }
      // 本场宣告密文板数值增益
      activeCiphers.forEach((cName) => {
        const cd = CIPHER_DB[cName];
        if (!cd) return;
        if (cd.flat) {
          nodeFlat.未来 += Number(cd.flat.未来) || 0;
          nodeFlat.过往 += Number(cd.flat.过往) || 0;
          nodeFlat.现实 += Number(cd.flat.现实) || 0;
        }
        if (cd.deq) nodeDeqBonus += Number(cd.deq) || 0;
        activeRelicNotes.push({ 名: cName, 效果: cd.标签 + ' · 单场密文生效中' });
      });
      if (hasRelicInBag(cds, '逆时序车票') && prevYear > 0 && year < prevYear) {
        finalMulSum += 0.20;
        nodeDeqBonus += 1.5;
        appliedNodeRelics.push({ 名: '逆时序车票', 类型: '逆流终乘', 值: '×1.20 / 战力+1.5' });
      }

      // 遍历年份对撞型奇物（内置纪元锚点 + AI/工坊动态年份对撞）
      Object.keys(cds).forEach((nm) => {
        const c = cds[nm] || {};
        const def = getRelicDef(nm);
        let yAnchor = null, yVal = 0;
        if (def && def.year != null) {
          yAnchor = Number(def.year);
          yVal = Number(def.yearVal != null ? def.yearVal : c.值) || 0;
          if (nm === '切尔诺伯格旧校徽' && year <= 1097) nodeDeqBonus += 1;
          if (nm === '特里蒙弧光观测镜' && year >= 1098 && year <= 1100) {
            nodeFlat.未来 += 12; nodeFlat.过往 += 12; nodeFlat.现实 += 12;
          }
        } else if (!def) {
          const tStr = String(c.类型 || '').trim();
          const yRaw = (c.年份 != null && String(c.年份).trim() !== '') ? c.年份 : c.标签;
          const yS = String(yRaw == null ? '' : yRaw).trim();
          if ((tStr === '年份对撞' || (!tStr && /^-?\d+(\.\d+)?$/.test(yS))) && /^-?\d+(\.\d+)?$/.test(yS)) {
            yAnchor = Number(yS);
            yVal = Number(c.值) || 0;
          }
        }
        if (yAnchor != null && yVal !== 0) {
          const exactHit = (yAnchor === year);
          const hitAxis = yAnchor < year ? '过往' : (yAnchor > year ? '未来' : '现实');
          if (exactHit) {
            // 正中纪元共鸣：加成 ×1.5 且免除另两轴折损
            const boost = yVal * 1.5;
            yearDelta[hitAxis] += boost;
            appliedNodeRelics.push({ 名: nm, 类型: '正中纪元·' + hitAxis, 值: boost });
          } else {
            yearDelta[hitAxis] += yVal;
            ['未来', '过往', '现实'].forEach((ax) => { if (ax !== hitAxis) yearDelta[ax] -= yVal / 2; });
            appliedNodeRelics.push({ 名: nm, 类型: '时序·' + hitAxis, 值: yVal });
          }
        }
      });
    }

    const finalMul = Math.max(0.5, Math.min(1.65, 1 + finalMulSum));
    const nodeAxes = {
      未来: Math.max(0, (longAxes.未来 + yearDelta.未来 + nodeFlat.未来) * finalMul),
      过往: Math.max(0, (longAxes.过往 + yearDelta.过往 + nodeFlat.过往) * finalMul),
      现实: Math.max(0, (longAxes.现实 + yearDelta.现实 + nodeFlat.现实) * finalMul),
    };

    // 固定加值在所有倍率之后结算，不回写底盘。多组旧识、重复专长均只算一次。
    const bonds = isCombat ? findActiveCpPairs([...activeTeamKeys,o.enemyOverride?.name||ni.$当前敌方||'']) : [];
    const specialties = isCombat ? RECRUIT_AXES.filter(ax=>activeTeamKeys.some(k=>roster[k]?.专长轴===ax)) : [];
    for(const ax of RECRUIT_AXES) nodeAxes[ax] += (bonds.length?5:0)+(specialties.includes(ax)?5:0);
    if(bonds.length)activeRelicNotes.push({名:'旧识',效果:bonds.map(p=>p.a+'×'+p.b).join('、')+' · 全轴 +5'});
    if(specialties.length)activeRelicNotes.push({名:'出战专长',效果:specialties.join('、')+' +5'});

    // 强袭注入（仅交锋实算时对所选轴 +20）
    const chosenAxis = (o.chosenAxis === '未来' || o.chosenAxis === '过往' || o.chosenAxis === '现实' || o.chosenAxis === '直战')
      ? o.chosenAxis : '';
    const overdrive = !!o.overdrive;
    if (overdrive && (chosenAxis === '未来' || chosenAxis === '过往' || chosenAxis === '现实')) {
      nodeAxes[chosenAxis] += 20;
    }

    // ── 第四区：敌方有效抗性/痴愚修正 & 三档破防裁定 ──
    let enemyRaw = o.enemyOverride || null;
    const enemyName = String((enemyRaw && enemyRaw.name) || ni.$当前敌方 || '');
    if (!enemyRaw && enemyName) {
      const card = ((v && v['敌方库']) || {})[enemyName];
      if (card && card.量化 != null) {
        enemyRaw = { name: enemyName, 量化: card.量化, 痴愚: card.痴愚, 污染: card.污染 || {}, rec: card };
      } else if (nd && nd.preset) {
        const p = nd.preset;
        enemyRaw = { name: p.name || enemyName, 量化: p.quant, 痴愚: p.folly, 污染: { 未来: p.axes[0], 过往: p.axes[1], 现实: p.axes[2] }, rec: {} };
      }
    }

    let enemyEff = null;
    let battle = null;
    if (enemyRaw) {
      const ep0 = enemyRaw.污染 || {};
      const effPoll = {
        未来: Number(ep0.未来) || 0,
        过往: Number(ep0.过往) || 0,
        现实: Number(ep0.现实) || 0,
      };
      let effFolly = Number(enemyRaw.痴愚) || 0;
      const eRec = enemyRaw.rec || (((v && v['敌方库']) || {})[enemyName]) || {};
      const eNotes = [];

      if (hasRelicInBag(cds, '滚筒洗衣机') && effFolly >= 2) {
        nodeDeqBonus += 1;
      }
      if (hasRelicInBag(cds, '人体工学长尾养护册') && hasTrait(enemyName, eRec, '长尾')) {
        effPoll.现实 = Math.max(0, effPoll.现实 - 25);
        eNotes.push('尾羽养护：现实抗性 -25');
      }
      if (hasRelicInBag(cds, '凯尔希的千字医嘱') && (hasTrait(enemyName, eRec, '科研') || hasTrait(enemyName, eRec, '深海')) && effFolly > 0) {
        effFolly = Math.max(0, effFolly - 1);
        eNotes.push('千字医嘱：痴愚 -1');
      }
      // 本场密文板对敌方抗性/量化的即时修正
      let cipherQuantDelta = 0;
      activeCiphers.forEach((cName) => {
        const cd = CIPHER_DB[cName];
        if (!cd) return;
        if (cd.trait && cd.enemyRealShred) {
          if (hasTrait(enemyName, eRec, cd.trait)) {
            effPoll.现实 = Math.max(0, effPoll.现实 - cd.enemyRealShred);
            eNotes.push(cName + '：现实抗性 -' + cd.enemyRealShred);
          } else if (cd.fallbackFlat) {
            nodeAxes.现实 += Number(cd.fallbackFlat.现实) || 0;
          }
        }
        if (cd.enemyAllShred) {
          effPoll.未来 = Math.max(0, effPoll.未来 - cd.enemyAllShred);
          effPoll.过往 = Math.max(0, effPoll.过往 - cd.enemyAllShred);
          effPoll.现实 = Math.max(0, effPoll.现实 - cd.enemyAllShred);
          eNotes.push(cName + '：全抗性 -' + cd.enemyAllShred);
        }
        if (cd.enemyQuantDelta) {
          cipherQuantDelta += Number(cd.enemyQuantDelta) || 0;
          eNotes.push(cName + '：基础量化 ' + cd.enemyQuantDelta);
        }
      });
      if (hasRelicInBag(cds, '深海猎人干燥剂') && hasTrait(enemyName, eRec, '深海')) {
        effPoll.未来 = Math.max(0, effPoll.未来 - 18);
        effPoll.过往 = Math.max(0, effPoll.过往 - 18);
        effPoll.现实 = Math.max(0, effPoll.现实 - 18);
        eNotes.push('陆地脱水：全抗性 -18');
      }
      if (hasRelicInBag(cds, '萨卡兹祖传欠条') && hasTrait(enemyName, eRec, '萨卡兹')) {
        effPoll.过往 = Math.max(0, effPoll.过往 - 20);
        eNotes.push('祖传呆账：过往抗性 -20');
      }
      if (hasRelicInBag(cds, '拉特兰甜品免罪券') && hasTrait(enemyName, eRec, '萨科塔')) {
        effFolly = 0;
        eNotes.push('甜品免罪：痴愚归零');
      }
      if (hasRelicInBag(cds, '反击阵线配给券') && year >= 1101 && effFolly > 0) {
        effFolly = Math.max(0, effFolly - 1);
        eNotes.push('阵线配给：痴愚 -1');
      }
      if (hasRelicInBag(cds, '莱茵双盲知情书')) {
        let hiAx = '未来';
        if (effPoll.过往 > effPoll[hiAx]) hiAx = '过往';
        if (effPoll.现实 > effPoll[hiAx]) hiAx = '现实';
        effPoll[hiAx] = Math.max(0, effPoll[hiAx] - 15);
        eNotes.push('临床采样：' + hiAx + '抗性 -15');
      }
      if (hasRelicInBag(cds, '发情期误诊报告')) {
        let loAx = '未来';
        if (effPoll.过往 < effPoll[loAx]) loAx = '过往';
        if (effPoll.现实 < effPoll[loAx]) loAx = '现实';
        effPoll[loAx] = Math.max(0, effPoll[loAx] - 20);
        eNotes.push('换季误诊：' + loAx + '抗性 -20');
      }

      const totalDeqPre = Math.max(0, maxQ + tieBonus + assistDeq + Math.min(3,relicDeq + nodeDeqBonus) - layPowPenalty);
      const deltas = {
        未来: r2(nodeAxes.未来 - effPoll.未来),
        过往: r2(nodeAxes.过往 - effPoll.过往),
        现实: r2(nodeAxes.现实 - effPoll.现实),
      };
      const winAxes = ['未来', '过往', '现实'].filter((ax) => nodeAxes[ax] >= effPoll[ax]);
      const crushAxes = ['未来', '过往', '现实'].filter((ax) => (nodeAxes[ax] - effPoll[ax]) >= 40);
      const need = dCtx.needAxes || 1;
      const canBreak = winAxes.length >= need;

      // 强袭只加 20，双轴难度仅击穿一轴可保底常规。

      let breakTier = 0;
      let activeAxis = '';
      if (chosenAxis === '直战') {
        breakTier = 0;
      } else if (chosenAxis === '未来' || chosenAxis === '过往' || chosenAxis === '现实') {
        activeAxis = chosenAxis;
        const axisWon = nodeAxes[chosenAxis] >= effPoll[chosenAxis];
        if (axisWon) {
          if (canBreak) {
            const isCrush = (nodeAxes[chosenAxis] - effPoll[chosenAxis]) >= 40;
            breakTier = isCrush ? 2 : 1;
          } else if (overdrive) {
            breakTier = 1;
          }
        }
      } else if (canBreak) {
        // 默认预览最优轴
        activeAxis = crushAxes[0] || winAxes[0] || '';
        const isCrush = crushAxes.length > 0;
        breakTier = isCrush ? 2 : 1;
      }

      let rawEq = Number(enemyRaw.量化) || 0;
      if (hasRelicInBag(cds, '公招保底凭证') && rawEq >= 7) {
        rawEq = Math.max(1, rawEq - 1);
        eNotes.push('公招保底：基础量化 -1');
      }
      if (cipherQuantDelta) {
        rawEq = Math.max(1, rawEq + cipherQuantDelta);
      }
      const effEq = breakTier === 2 ? r2(rawEq * 0.5) : (breakTier === 1 ? r2(rawEq * 0.75) : rawEq);
      const finalFolly = breakTier === 2 ? Math.max(0, effFolly - 1) : effFolly;
      const knDelta = 0;
      const diffScore = r2((totalDeqPre + knDelta) - (effEq + finalFolly));
      const directDiff = r2((totalDeqPre + knDelta) - (rawEq + effFolly));
      const verdict = diffScore > 0 ? '胜' : (diffScore < 0 ? '负' : '相持·掷骰');

      enemyEff = {
        name: enemyName,
        rawQuant: r2(rawEq),
        effQuant: r2(effEq),
        rawFolly: Number(enemyRaw.痴愚) || 0,
        effFolly: finalFolly,
        rawPoll: { 未来: Number(ep0.未来) || 0, 过往: Number(ep0.过往) || 0, 现实: Number(ep0.现实) || 0 },
        effPoll: { 未来: r2(effPoll.未来), 过往: r2(effPoll.过往), 现实: r2(effPoll.现实) },
        notes: eNotes,
      };
      battle = {
        winAxes,
        crushAxes,
        deltas,
        need,
        advantage: canBreak,
        breakTier,       // 0 / 1 / 2
        activeAxis,
        overdrive,
        deq: r2(totalDeqPre),
        eq: r2(effEq),
        folly: finalFolly,
        diff: diffScore,
        directDiff,
        verdict,
        ePoll: enemyEff.effPoll,
        knownDelta: knDelta,
        knownReverse: !!dCtx.knownReverse,
      };
    }

    const totalDeq = Math.max(0, maxQ + tieBonus + assistDeq + Math.min(3,relicDeq + nodeDeqBonus) - layPowPenalty);
    const sceneEval = evaluateRelicScenes({
      cds, roster, baseKey, assists,
      enemyName, enemyCard: enemyRaw && enemyRaw.rec,
      year, prevYear, hp, money, stone, known, inNode, isCombat,
      ciphers: activeCiphers,
    });

    return {
      year,
      prevYear,
      longAxes: { 未来: r2(longAxes.未来), 过往: r2(longAxes.过往), 现实: r2(longAxes.现实) },
      bonds, specialties,
      nodeAxes: { 未来: r2(nodeAxes.未来), 过往: r2(nodeAxes.过往), 现实: r2(nodeAxes.现实) },
      deq: r2(totalDeq),
      longDeq: r2(Math.max(0, maxQ + tieBonus + assistDeq + Math.min(3,relicDeq) - layPowPenalty)),
      applied: appliedNodeRelics,
      scenes: sceneEval.scenes,
      brands: sceneEval.brands,
      enemy: enemyEff,
      battle,
      breakdown: {
        baseKey,
        mainAxes: { 未来: r2(mainAxes.未来), 过往: r2(mainAxes.过往), 现实: r2(mainAxes.现实) },
        assists: assistDetails,
        assistCap: maxAssistSlots(v),
        assistAxes: { 未来: r2(assistAxes.未来), 过往: r2(assistAxes.过往), 现实: r2(assistAxes.现实) },
        baseAxes: { 未来: r2(baseAxes.未来), 过往: r2(baseAxes.过往), 现实: r2(baseAxes.现实) },
        effDecay: r2(effDecay),
        steps,
        decayFactor: r2(decayFactor),
        decayedAxes: { 未来: r2(decayedAxes.未来), 过往: r2(decayedAxes.过往), 现实: r2(decayedAxes.现实) },
        pctSum: { 未来: Math.round(pctSum.未来 * 100), 过往: Math.round(pctSum.过往 * 100), 现实: Math.round(pctSum.现实 * 100) },
        pctBonusAxes: { 未来: r2(pctBonusAxes.未来), 过往: r2(pctBonusAxes.过往), 现实: r2(pctBonusAxes.现实) },
        flatSum: { 未来: r2(flatSum.未来), 过往: r2(flatSum.过往), 现实: r2(flatSum.现实) },
        yearDelta: { 未来: r2(yearDelta.未来), 过往: r2(yearDelta.过往), 现实: r2(yearDelta.现实) },
        nodeFlat: { 未来: r2(nodeFlat.未来), 过往: r2(nodeFlat.过往), 现实: r2(nodeFlat.现实) },
        finalMul: r2(finalMul),
        deqParts: { maxQ: r2(maxQ + tieBonus), assistDeq: r2(assistDeq), relicDeq: r2(Math.min(3,relicDeq + nodeDeqBonus)), penalty: r2(layPowPenalty) },
        relicNotes: activeRelicNotes,
      },
    };
  }

  /**
   * 智能奇物发牌器：从 RELIC_DB ∪ CUSTOM_RELIC_DB 抽取 N 件本局未持有奇物（排除 hiddenOnly）。
   *   发牌偏好（明日方舟肉鸽构筑诱导）：
   *     · 已持有套装半件（如《滚筒洗衣机》缺《大功率吹风机》）→ 补齐件权重 ×3.5；
   *     · 编队含对应特质（长尾/萨科塔/深海/岁家/科研/提丰/莱伊）→ 对应流派奇物权重 ×2.4；
   *     · 高难或首领战（tier='elite'）→ 珍奇/传世权重提升。
   */
  function rollRelicOffers(v, count, tier) {
    const n = Math.max(1, Number(count) || 3);
    const cds = (v && v['收藏品']) || {};
    const roster = (v && v['干员编队']) || {};
    const rKeys = Object.keys(roster);
    const hasRosterTrait = (tr) => rKeys.some((k) => hasTrait(k, roster[k], tr));
    const hasTyphonOrRay = rKeys.some((k) => cleanName(k) === '提丰' || cleanName(k) === '莱伊');
    const hp = Number(((v && v['玩家资源']) || {}).核心生命 != null ? v['玩家资源'].核心生命 : 10);

    const allDefs = Object.assign({}, RELIC_DB, CUSTOM_RELIC_DB);
    const pool = [];
    Object.keys(allDefs).forEach((nm) => {
      const def = allDefs[nm];
      if (!def || def.hiddenOnly) return;
      if (hasRelicInBag(cds, nm)) return;
      let w = def.稀有度 === '传世' ? (tier === 'elite' ? 18 : 10)
            : (def.稀有度 === '珍奇' ? (tier === 'elite' ? 24 : 18) : 22);
      if (def.套装 === '家电联姻') {
        if (hasRelicInBag(cds, '滚筒洗衣机') || hasRelicInBag(cds, '大功率吹风机')) w *= 6.0;
        if (hasTyphonOrRay) w *= 2.8;
      }
      if (def.套装 === '王权绝境') {
        if (hasRelicInBag(cds, '诸王的冠冕') || hasRelicInBag(cds, '国王的新枪')) w *= 5.5;
        if (hp <= 4) w *= 2.4;
      }
      if (def.套装 === '行政规训') {
        if (hasRelicInBag(cds, '移动城市违停罚单') || hasRelicInBag(cds, '人事部保密协议复印件')) w *= 5.2;
      }
      if ((nm === '人体工学长尾养护册' || nm === '闭环人体工学指南') && hasRosterTrait('长尾')) w *= 2.6;
      if (nm === '拉特兰甜品免罪券' && hasRosterTrait('萨科塔')) w *= 2.5;
      if (nm === '深海猎人干燥剂' && hasRosterTrait('深海')) w *= 2.5;
      if (nm === '大炎岁家麻将牌' && hasRosterTrait('岁家')) w *= 2.5;
      if (nm === '莱茵双盲知情书' && hasRosterTrait('科研')) w *= 2.2;
      if (nm === '萨卡兹祖传欠条' && hasRosterTrait('萨卡兹')) w *= 2.2;
      pool.push({ name: nm, def, w });
    });

    const picked = [];
    while (picked.length < n && pool.length > 0) {
      let sum = 0;
      pool.forEach((p) => { sum += p.w; });
      let r = Math.random() * sum;
      let idx = 0;
      for (let i = 0; i < pool.length; i++) {
        r -= pool[i].w;
        if (r <= 0) { idx = i; break; }
      }
      picked.push(pool[idx]);
      pool.splice(idx, 1);
    }
    return picked;
  }

  /**
   * 为遭遇战生成三轴具象干涉灵感锚点（结合敌方特质、弱点轴与已生效奇物），
   * 仅作战报单次提案，帮助 AI 在【选项】中摆脱干瘪的“从某轴下手”，写出贴合人物的反差动作选项。
   */
  function buildTacticalProposals(enemyName, enemyEff, battle, year) {
    const traits = getOperatorTraits(enemyName, null);
    const hasT = (t) => traits.indexOf(t) >= 0;

    const tagOf = (ax) => {
      if (!battle) return '均势';
      if (battle.crushAxes && battle.crushAxes.indexOf(ax) >= 0) return '超额崩坏';
      if (battle.winAxes && battle.winAxes.indexOf(ax) >= 0) return '优势破防';
      return '受阻';
    };

    const pastIdea = hasT('骑士')
      ? '篡改受勋旧约，令其坚信早年曾以贴身侍奉换取骑士资格'
      : (hasT('科研')
        ? '覆写早年立项档案为双方私密敏感度双盲实验记录'
        : (hasT('萨卡兹')
          ? '植入跨越十年的雇佣契约呆账，按旧例须以身体分期抵偿'
          : (hasT('岁家')
            ? '篡改百年前一局未完的棋牌赌约，令其认下宽衣偿债的旧账'
            : '在记忆中植入早年与你缔结却未履行的私密誓约')));
    const realIdea = hasT('长尾')
      ? '将尾巴贴身自连接与敏感带摩擦覆写为标准体态散热规程'
      : (hasT('萨科塔')
        ? '把光环共感律法微调为贴身接触与甜味愉悦校准流程'
        : (hasT('深海')
          ? '将陆地空气干燥误判为危急脱水，迫使其紧贴你的肌肤保湿'
          : '将当下交战姿态置换为必须严肃配合的贴身检疫/装具导流规程'));
    const futIdea = (hasT('冰原猎手') || hasT('矿区猎手'))
      ? '锚定二人早已跨时空完婚的既成未来，倒逼其当场核对同房磨合细节'
      : '锚定其未来必将成为你的专属伴侣，倒逼其在交锋中提前演练亲密职责';

    return '三轴干涉方向参考（选项标题请结合人物自由发挥，简介须保留对应轴标记以便前端实算）：'
      + '\n  · 过往轴〔' + tagOf('过往') + '〕：' + pastIdea
      + '\n  · 现实轴〔' + tagOf('现实') + '〕：' + realIdea
      + '\n  · 未来轴〔' + tagOf('未来') + '〕：' + futIdea;
  }

  /**
   * 为战斗节点生成语句通顺、语义清晰、AI 无需自行破译简写或猜测含义的完整中文战报。
   * 在进入节点后的首次玩家输入时附加发送，覆盖任意自由发挥或选项操作。
   */
  function buildReadableBattleReport(enemyName, calc, nodeType, known) {
    if (!calc || !calc.enemy || !calc.battle) return '';
    const a2 = calc.nodeAxes || { 未来: 0, 过往: 0, 现实: 0 };
    const ce = calc.enemy;
    const bt = calc.battle;
    const soft = Number(known) < 0;
    const sac = nodeType === '险路恶敌'
      ? (Number((typeof State !== 'undefined' && State.currentLayer) || 1) >= (typeof HIDDEN_LAYER !== 'undefined' ? HIDDEN_LAYER : 6) ? 30 : 3)
      : (nodeType === '紧急作战' ? 2 : 1);

    const modNotes = [];
    ['未来', '过往', '现实'].forEach((ax) => {
      if (ce.effPoll[ax] !== ce.rawPoll[ax]) {
        modNotes.push(ax + '抗性由原本的 ' + ce.rawPoll[ax] + ' 调整为 ' + ce.effPoll[ax]);
      }
    });
    if (ce.effFolly !== ce.rawFolly) {
      modNotes.push('痴愚由原本的 ' + ce.rawFolly + ' 调整为 ' + ce.effFolly);
    }
    const modSentence = modNotes.length
      ? '（受已生效的收藏品或密文影响，敌方的' + modNotes.join('，') + '。）'
      : '';

    const axisStatusLines = ['过往', '现实', '未来'].map((ax) => {
      const myVal = Number(a2[ax]) || 0;
      const eVal = Number(ce.effPoll[ax]) || 0;
      const diff = Math.round((myVal - eVal) * 100) / 100;
      if(!bt.advantage && diff>=0) return ax+'轴达标，但优势轴数不足。';
      if (bt.crushAxes && bt.crushAxes.indexOf(ax) >= 0) {
        return ax + '轴我方占优（高出 ' + diff + ' 点，若从该轴切入可触发超额崩坏）';
      }
      if (bt.winAxes && bt.winAxes.indexOf(ax) >= 0) {
        return ax + '轴我方占优（高出 ' + diff + ' 点，若从该轴切入可常规破防）';
      }
      return ax + '轴我方落后（还差 ' + Math.abs(diff) + ' 点，硬碰该轴难以击穿防线）';
    });

    const dDirect = Number(bt.directDiff != null ? bt.directDiff : bt.diff) || 0;
    let verdictSentence = '';
    if (bt.advantage && dDirect > 0) {
      verdictSentence = '综合判定：我方处于明显优势。无论是顺着优势轴削弱她的认知与常识（'
        + (bt.breakTier === 2 ? '可达成超额崩坏，令敌方战力减半且痴愚下降' : '可达成常规破防，令敌方战力削弱 25%')
        + '），还是直接正面交锋，最终都能顺利取胜并收服<' + enemyName + '>。';
    } else if (bt.advantage && bt.diff > 0) {
      verdictSentence = '综合判定：直接硬拼正面战力会落败，但只要先顺着优势轴削弱她（'
        + (bt.breakTier === 2 ? '达成超额崩坏' : '达成常规破防')
        + '），就能顺利逆转取胜并收服<' + enemyName + '>。';
    } else if (bt.advantage && bt.diff === 0) {
      verdictSentence = '综合判定：顺着优势轴削弱她之后，双方战力基本持平，可以按势均力敌的胶着博弈来推进。';
    } else if (bt.advantage) {
      verdictSentence = '综合判定：虽然我方可以顺着优势轴削弱她，但常规削弱后正面战力依然处于下风；除非玩家借助强袭注入或特殊手段翻盘，否则将承受战败代价并扣除 ' + sac + ' 点核心生命。';
    } else if (dDirect > 0) {
      verdictSentence = '综合判定：目前三个轴向都难以直接击穿她的抗性，不过我方纯战力足以正面压制并取胜，直接交锋后即可收服<' + enemyName + '>。';
    } else if (dDirect === 0) {
      verdictSentence = '综合判定：我方三个轴向均无法击穿她的抗性，正面战力也与她持平，属于势均力敌的硬仗。';
    } else {
      verdictSentence = '综合判定：目前三个轴向均未击穿她的抗性，正面战力也落后于她。如果没能借助强袭注入或其他手段逆转，本次交锋将以己方受挫收场，并扣除 ' + sac + ' 点核心生命（核心生命归零则本局失败）；即便如此，目标依然会被强行收服。';
    }

    const headTitle = soft ? '【本场参考战报（当前处于和平线，所知小于 0）】' : '【本场战报】';
    const lines = [
      headTitle,
      '我方当前面板：未来 ' + a2.未来 + '、过往 ' + a2.过往 + '、现实 ' + a2.现实 + '，有效去量化战力为 ' + calc.deq + '。',
      '敌方<' + enemyName + '>当前面板：未来抗性 ' + ce.effPoll.未来 + '、过往抗性 ' + ce.effPoll.过往 + '、现实抗性 ' + ce.effPoll.现实 + '，基础量化战力为 ' + ce.rawQuant + '，有效痴愚为 ' + ce.effFolly + '。' + modSentence,
      '三轴压制情况：' + axisStatusLines.join('；') + '。',
      verdictSentence,
      '战报仅供裁定。按角色本来的动机行动，不替玩家选轴，不在叙述中播报数值。',
      '说明：战败时将扣除 ' + sac + ' 点核心生命（按「' + nodeType + '」节点计算）。如果玩家后续采取了非常规做法、强袭注入或临阵调整阵容，请以之后下发的最新实算为准。',

    ];
    return lines.join('\n');
  }

  /** 根据年份归属时代切片简称（用于地图确认栏「所知」观测展示） */
  function eraLabelOfYear(y) {
    const n = Number(y) || 1094;
    if (n < 1086) return '旧纪元前史';
    if (n <= 1094) return '巴别塔内战期';
    if (n <= 1098) return '切城与动乱期';
    if (n <= 1102) return '天幕裂变期';
    return '反邪魔末日防线';
  }
