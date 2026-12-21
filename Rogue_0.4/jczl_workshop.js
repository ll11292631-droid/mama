// =========================================================================================
// 【集成战略 · 创意工坊】自定义角色（OC）管理器（本地脚本，带按钮 + 汉化表单）
// -----------------------------------------------------------------------------------------
// 用法：
//   1. 把本文件复制为酒馆助手的【新脚本】并【启用】（与主游戏 index_new.js 并存）；
//   2. 点脚本按钮「自定义干员池」→ 面板分三页：角色 / 世界书 / 导入导出；
//   3. 填完点「保存」→ 写入变量（优先【角色卡变量】，未打开角色卡时回退【全局变量】）；
//      同页的工坊脚本会派发 `jczl:pool-changed`，主游戏若正开着就**立即生效**，否则【下次开局生效】。
//
// 能填什么（每条角色先选**类型**）：
//   ◆ 登场角色（默认）：进池位/数值体系，可能当敌人、可能入队
//      · 基本：名称（官方名模糊联想）/ 性别 / 启用 / 别名 / 池位（5 层 × 作战·非作战·boss）/ 数值 / 年代区间
//      · 图源（三选一）：官方（只填 id，头像·胸像·全身立绘全自动）| 自定义（自填 URL）| 无图（只做数值）
//          └ 自定义模式：头像 / 胸像 + **立绘九宫格**
//            （儿童 10~15 / 成年 16~28 / 年长 29+ × 自由态 / 侵蚀态 / 活化态）
//      · CG：三段年龄各一组有序图链（下标 = 图鉴集邮序号，只能往后追加）
//   ◆ 剧情角色：**只有头像 / 立绘 / 人设**，没有 CG、池位、数值
//      · 不进池、不算数值、不写年代 —— 主游戏里她永远不会被抽成敌人或队友、不参与任何变量计算；
//        正文用 <名字> / {名字} 提到她时，舞台照常把她的立绘亮出来（可以塞 User 本人、随身宠物、纯设定 NPC）。
//      · **人设必填**；写世界书时固定携带前缀句（见 STORY_PREFIX），让 AI 一路按"纯剧情"对待她。
//   · 人设（两种类型都有）：触发词 + 档案正文（默认写入目标世界书，页内可一键写入/删除）
//
// 界面：全部自绘控件（分段选择 / 开关 / 胶囊 / 勾选方块），不使用系统原生勾选框与下拉。
// 背景图（bg）职能已由 CG 承担，本工坊**不再有背景图字段**。
//
// 变量契约：jczl_custom_pool = { schema:2, chars:[{ … }] }（角色卡变量顶层，同一张卡的任意聊天互通）
//   · 本脚本**只写**这一个变量（世界书条目另算，见「世界书」页）。
//   · "谁会被随机抽到"≠本变量：那是主游戏的 jczl_custom_switch（主游戏独写，与本脚本互不改写）。
//     本脚本的 `启用:false` = 该干员**根本不进池**；主游戏开关表的 false = 人在池里但抽不到。
//   · 本脚本不读 AI 消息、不发消息、不注册 MVU；停用/删除本脚本 → 变量仍在，主游戏不再读取。
//
// 注：本文件由 src/jczl/gen_workshop.js 从 _workshop_template.js 生成（注入「干员名→id」表与
//     「谁有官方初始全身立绘」白名单）；**请勿手工维护那两张表**，重跑生成器即可（会先自动备份）。
// =========================================================================================
$(() => {
  const SCRIPT_ID = getScriptId();
  const POOL_KEY = 'jczl_custom_pool';

  // ═════════════════════════════════════════════════════════════════════════════════════════
  // 【1】世界书目标 —— **只改这一处**
  //   官方世界书改版/改名时，把下面换成新名字即可；本文件所有「显示目标 / 写入 / 更新 / 删除 /
  //   自检 / 导出内嵌」都从 WORLDBOOK_NAME 与 resolveBook() 取，**别处不许再硬编码世界书名**。
  //     · 留空字符串 '' → 自动解析：角色卡主世界书 → 聊天绑定世界书 → 全局世界书[0]
  //     · 填世界书名 → 强制用它（例：'妓程战略v0.4'）
  // ═════════════════════════════════════════════════════════════════════════════════════════
  const WORLDBOOK_NAME = '妓程战略v0.4_实验版';

  // ── 官方图源（与主游戏同一个仓库）──────────────────────────────────────────────────────
  const AK_URL = 'https://gcore.jsdelivr.net/gh/yuanyan3060/ArknightsGameResource@main/';
  const officialUrl = (id, kind) => {
    const s = String(id == null ? '' : id).trim();
    if (!s) return '';
    if (kind === 'body') return AK_URL + 'skin/' + encodeURIComponent(s + '_1b') + '.png';
    if (kind === 'avatar') return AK_URL + 'avatar/' + encodeURIComponent(s) + '.png';
    return AK_URL + 'portrait/' + encodeURIComponent(s + '_1') + '.png';
  };

  // ── 干员名 → 官方 id（生成器注入；空名行已剔除、同名取图最全的那个 id）──
  const AVATAR_MAP = {
    "“暴躁铁皮”": "char_618_acrbot",
    "12F": "char_009_12fce",
    "阿": "char_225_haak",
    "阿兰娜": "char_4178_alanna",
    "阿罗玛": "char_446_aroma",
    "阿米娅": "char_002_amiya",
    "阿斯卡纶": "char_4132_ascln",
    "阿消": "char_277_sqrrel",
    "埃癸斯": "char_4218_aigis",
    "埃拉托": "char_4043_erato",
    "艾拉": "char_4123_ela",
    "艾丽妮": "char_4009_irene",
    "艾丝黛尔": "char_127_estell",
    "艾雅法拉": "char_180_amgoat",
    "爱丽丝": "char_338_iris",
    "安比尔": "char_302_glaze",
    "安德切尔": "char_211_adnach",
    "安洁莉娜": "char_291_aglina",
    "安赛尔": "char_212_ansel",
    "安哲拉": "char_218_cuttle",
    "暗索": "char_236_rope",
    "奥达": "char_4131_odda",
    "奥尔佳": "char_4245_alga",
    "奥斯塔": "char_346_aosta",
    "八幡海铃": "char_4186_tmoris",
    "白金": "char_204_platnm",
    "白面鸮": "char_128_plosis",
    "白铁": "char_4072_ironmn",
    "白雪": "char_118_yuki",
    "百炼嘉维尔": "char_1026_gvial2",
    "柏喙": "char_252_bibeak",
    "摆渡人": "char_4166_varkis",
    "拜松": "char_325_bison",
    "斑点": "char_284_spot",
    "薄绿": "char_388_mint",
    "暴行": "char_230_savage",
    "暴雨": "char_304_zebra",
    "贝洛内": "char_4037_demetr",
    "贝娜": "char_369_bena",
    "鞭刃": "char_265_sophia",
    "冰酿": "char_4104_coldst",
    "波卜": "char_487_bobb",
    "波登可": "char_258_podego",
    "伯塔尼": "char_4223_botany",
    "布丁": "char_4004_pudd",
    "布洛卡": "char_356_broca",
    "裁度": "char_4155_talr",
    "苍苔": "char_4106_bryota",
    "缠丸": "char_289_gyuki",
    "车尔尼": "char_4047_pianst",
    "陈": "char_010_chen",
    "承曦格雷伊": "char_1027_greyy2",
    "澄闪": "char_377_gdglow",
    "骋风": "char_445_wscoot",
    "斥罪": "char_4065_judge",
    "赤冬": "char_475_akafyu",
    "赤刃明霄陈": "char_1050_chen3",
    "仇白": "char_4082_qiubai",
    "初雪": "char_174_slbell",
    "初旬": "char_4241_renatu",
    "纯烬艾雅法拉": "char_1016_agoat2",
    "伺夜": "char_427_vigil",
    "刺玫": "char_494_vendla",
    "淬羽赫默": "char_1031_slent2",
    "嵯峨": "char_362_saga",
    "达格达": "char_157_dagda",
    "戴菲恩": "char_4110_delphn",
    "但书": "char_4032_provs",
    "导火索": "char_4126_fuze",
    "德·托莱多": "char_393_toledo",
    "德克萨斯": "char_102_texas",
    "地灵": "char_183_skgoat",
    "涤火杰西卡": "char_1034_jesca2",
    "蒂比": "char_4191_tippi",
    "电弧": "char_4195_radian",
    "调香师": "char_181_flower",
    "冬时": "char_4208_wintim",
    "冻河": "char_4244_tocka",
    "豆苗": "char_452_bstalk",
    "杜宾": "char_130_doberm",
    "杜林": "char_501_durin",
    "渡桥": "char_4147_mitm",
    "断崖": "char_294_ayer",
    "断罪者": "char_159_peacok",
    "多萝西": "char_4048_doroth",
    "铎铃": "char_4083_chimes",
    "芳汀": "char_271_spikes",
    "菲莱": "char_4148_philae",
    "菲亚梅塔": "char_300_phenxi",
    "芬": "char_123_fang",
    "丰川祥子": "char_4182_oblvns",
    "风笛": "char_222_bpipe",
    "风丸": "char_4016_kazema",
    "风絮": "char_4222_taraxa",
    "芙兰卡": "char_106_franka",
    "芙蓉": "char_120_hibisc",
    "复奏": "char_4031_liesel",
    "歌蕾蒂娅": "char_474_glady",
    "格拉尼": "char_220_grani",
    "格劳克斯": "char_326_glacus",
    "格雷伊": "char_253_greyy",
    "古米": "char_196_sunbr",
    "归溟幽灵鲨": "char_1023_ghost2",
    "瑰盐": "char_4163_rosesa",
    "国度": "char_4246_dminon",
    "哈蒂娅": "char_394_hadiya",
    "哈洛德": "char_4114_harold",
    "海蒂": "char_4045_heidi",
    "海沫": "char_4066_highmo",
    "海霓": "char_4079_haini",
    "寒芒克洛丝": "char_1021_kroos2",
    "寒檀": "char_341_sntlla",
    "号角": "char_4039_horn",
    "和弦": "char_297_hamoni",
    "褐果": "char_4041_chnut",
    "赫德雷": "char_4088_hodrer",
    "赫拉格": "char_188_helage",
    "赫默": "char_108_silent",
    "黑": "char_340_shwaz",
    "黑键": "char_4046_ebnhlz",
    "黑角": "char_500_noirc",
    "衡沙": "char_4140_lasher",
    "吽": "char_226_hmau",
    "红": "char_144_red",
    "红豆": "char_290_vigna",
    "红隼": "char_4023_rfalcn",
    "红云": "char_190_clour",
    "鸿雪": "char_4055_bgsnow",
    "虎狼丸": "char_4220_kormr",
    "华法琳": "char_171_bldsk",
    "槐琥": "char_243_waaifu",
    "荒芜拉普兰德": "char_1038_whitw2",
    "煌": "char_017_huang",
    "灰毫": "char_431_ashlok",
    "灰喉": "char_367_swllow",
    "灰烬": "char_456_ash",
    "火龙S黑角": "char_1030_noirc2",
    "火哨": "char_493_firwhl",
    "火神": "char_163_hpsts",
    "霍尔海雅": "char_4027_heyak",
    "机械师": "char_4230_mcnist",
    "吉星": "char_4203_kichi",
    "极光": "char_422_aurora",
    "极境": "char_401_elysm",
    "棘刺": "char_293_thorns",
    "嘉维尔": "char_187_ccheal",
    "嘉辛塔": "char_4237_jcinta",
    "贾维": "char_349_chiave",
    "假日威龙陈": "char_1013_chen2",
    "坚雷": "char_260_durnar",
    "缄默德克萨斯": "char_1028_texas2",
    "锏": "char_4116_blkkgt",
    "见行者": "char_4036_forcer",
    "角峰": "char_199_yak",
    "孑": "char_272_strong",
    "杰克": "char_347_jaksel",
    "杰西卡": "char_235_jesica",
    "结城理": "char_4217_makoto",
    "截云": "char_4078_bdhkgt",
    "惊蛰": "char_306_leizi",
    "镜匠": "char_4169_caledo",
    "九色鹿": "char_4019_ncdeer",
    "酒神": "char_1042_phatm2",
    "矩": "char_4221_ju",
    "卡达": "char_328_cammou",
    "卡夫卡": "char_214_kafka",
    "卡涅利安": "char_426_billro",
    "卡缇": "char_209_ardign",
    "凯尔希": "char_003_kalts",
    "凯尔希·思衡托": "char_1052_kalts2",
    "凯瑟琳": "char_4162_cathy",
    "可露希尔": "char_4228_closur",
    "可颂": "char_201_moeshd",
    "克莱门莎": "char_4231_clemnt",
    "克洛丝": "char_124_kroos",
    "刻刀": "char_301_cutter",
    "刻俄柏": "char_2013_cerber",
    "空": "char_101_sora",
    "空爆": "char_282_catap",
    "空构": "char_4015_spuria",
    "空弦": "char_332_archet",
    "苦艾": "char_405_absin",
    "傀影": "char_250_phatom",
    "拉普兰德": "char_140_whitew",
    "莱恩哈特": "char_373_lionhd",
    "莱欧斯": "char_4142_laios",
    "莱伊": "char_4117_ray",
    "蓝毒": "char_129_bluep",
    "老鲤": "char_322_lmlee",
    "雷狼龙S空爆": "char_1049_catap2",
    "雷蛇": "char_107_liskam",
    "蕾缪安": "char_4193_lemuen",
    "历阵锐枪芬": "char_1036_fang2",
    "砾": "char_237_gravel",
    "烈夏": "char_194_leto",
    "猎蜂": "char_137_brownb",
    "裂响": "char_4225_tanya",
    "林": "char_4080_lin",
    "临光": "char_148_nearl",
    "琳琅诗怀雅": "char_1033_swire2",
    "凛冬": "char_115_headbr",
    "凛视": "char_4102_threye",
    "凛御银灰": "char_1045_svash2",
    "灵知": "char_206_gnosis",
    "铃兰": "char_358_lisa",
    "翎羽": "char_192_falco",
    "聆音": "char_4187_graceb",
    "领主·Sharp": "char_617_sharp2",
    "令": "char_2023_ling",
    "流明": "char_4042_lumen",
    "流星": "char_126_shotst",
    "龙舌兰": "char_486_takila",
    "录武官": "char_4196_reckpr",
    "露托": "char_4130_luton",
    "旅骨": "char_4232_hbound",
    "掠风": "char_433_windft",
    "罗比菈塔": "char_484_robrta",
    "罗宾": "char_451_robin",
    "罗德岛隐秘队": "char_4215_buddy",
    "罗兰": "char_4240_roland",
    "罗小黑": "char_4067_lolxh",
    "逻各斯": "char_4133_logos",
    "洛洛": "char_4040_rockr",
    "玛恩纳": "char_4064_mlynar",
    "玛露西尔": "char_4141_marcil",
    "麦哲伦": "char_248_mgllan",
    "玫拉": "char_4006_melnte",
    "玫兰莎": "char_208_melan",
    "梅": "char_133_mm",
    "梅尔": "char_242_otter",
    "盟约·辅助干员": "char_616_pithst",
    "迷迭香": "char_391_rosmon",
    "谜图": "char_4017_puzzle",
    "米格鲁": "char_122_beagle",
    "蜜蜡": "char_344_beewax",
    "蜜莓": "char_449_glider",
    "明椒": "char_4071_peper",
    "谬因": "char_4229_aphris",
    "摩根": "char_154_morgan",
    "魔王": "char_4134_cetsyr",
    "末药": "char_117_myrrh",
    "莫菲丝": "char_4152_morphs",
    "莫斯提马": "char_213_mostma",
    "缪尔赛思": "char_249_mlyss",
    "钼铅": "char_4171_wulfen",
    "慕斯": "char_185_frncat",
    "暮落": "char_4025_aprot2",
    "娜仁图亚": "char_4138_narant",
    "娜斯提": "char_4212_nasti",
    "能天使": "char_103_angel",
    "妮芙": "char_4146_nymph",
    "泥岩": "char_311_mudrok",
    "年": "char_2014_nian",
    "怒潮凛冬": "char_1051_headb2",
    "诺威尔": "char_4173_nowell",
    "帕拉斯": "char_485_pallas",
    "泡泡": "char_381_bubble",
    "泡普卡": "char_281_popka",
    "佩德洛": "char_4234_pedro",
    "佩佩": "char_4058_pepe",
    "普罗旺斯": "char_145_prove",
    "齐尔查克": "char_4144_chilc",
    "麒麟R夜刀": "char_1029_yato2",
    "绮良": "char_478_kirara",
    "铅踝": "char_4062_totter",
    "琴柳": "char_479_sleach",
    "青枳": "char_488_buildr",
    "清道夫": "char_149_scave",
    "清流": "char_385_finlpp",
    "忍冬": "char_4026_vulpis",
    "熔泉": "char_363_toddi",
    "若叶睦": "char_4183_mortis",
    "塞雷娅": "char_202_demkni",
    "三角初华": "char_4184_dolris",
    "桑葚": "char_473_mberry",
    "森蚺": "char_416_zumama",
    "森西": "char_4143_sensi",
    "莎草": "char_4139_papyrs",
    "山": "char_264_f12yin",
    "珊比": "char_4235_thumpy",
    "闪击": "char_457_blitz",
    "闪灵": "char_147_shining",
    "蛇屠箱": "char_150_snakek",
    "慑砂": "char_379_sesa",
    "深靛": "char_469_indigo",
    "深海色": "char_110_deepcl",
    "深律": "char_4109_baslin",
    "深巡": "char_4137_udflow",
    "圣聆初雪": "char_1046_sbell2",
    "圣约送葬人": "char_1032_excu2",
    "诗怀雅": "char_308_swire",
    "狮蝎": "char_215_mantic",
    "石棉": "char_378_asbest",
    "石英": "char_4063_quartz",
    "时隙": "char_4236_tmslot",
    "蚀清": "char_489_serum",
    "食铁兽": "char_241_panda",
    "史都华德": "char_210_stward",
    "史尔特尔": "char_350_surtr",
    "弑君者": "char_1502_crosly",
    "守林人": "char_158_milu",
    "黍": "char_2025_shu",
    "双月": "char_4124_iana",
    "霜华": "char_458_rfrost",
    "霜叶": "char_193_frostl",
    "水灯心": "char_4177_brigid",
    "水月": "char_437_mizuki",
    "司霆惊蛰": "char_1043_leizi2",
    "斯卡蒂": "char_263_skadi",
    "死芒": "char_450_necras",
    "四月": "char_365_aprl",
    "松果": "char_440_pinecn",
    "松桐": "char_4199_makiri",
    "送葬人": "char_279_excu",
    "苏苏洛": "char_298_susuro",
    "塑心": "char_245_cello",
    "溯光星源": "char_1047_halo2",
    "酸糖": "char_366_acdrop",
    "燧石": "char_415_flint",
    "塔露拉": "char_4247_oxi",
    "泰拉大陆调查团": "char_4077_palico",
    "桃金娘": "char_151_myrtle",
    "特克诺": "char_4164_tecno",
    "特米米": "char_411_tomimi",
    "提丰": "char_2012_typhon",
    "缇缇": "char_4056_titi",
    "天火": "char_166_skfire",
    "天空盒": "char_4213_skybx",
    "图耶": "char_402_tuye",
    "推进之王": "char_112_siege",
    "万顷": "char_4119_wanqin",
    "望": "char_2027_wang",
    "微风": "char_275_breeze",
    "薇薇安娜": "char_4098_vvana",
    "维荻": "char_4107_vrdant",
    "维娜·维多利亚": "char_1019_siege2",
    "维什戴尔": "char_1035_wisdel",
    "维伊": "char_4226_veen",
    "苇草": "char_261_sddrag",
    "温蒂": "char_400_weedy",
    "温米": "char_4081_warmy",
    "乌尔比安": "char_4145_ulpia",
    "乌啾": "char_4224_turdus",
    "乌有": "char_455_nothin",
    "巫恋": "char_254_vodfox",
    "夕": "char_2015_dusk",
    "稀音": "char_336_folivo",
    "锡兰": "char_348_ceylon",
    "锡人": "char_4151_tinman",
    "瑕光": "char_423_blemsh",
    "夏栎": "char_492_quercu",
    "香草": "char_240_wyvern",
    "响石": "char_4214_cairn",
    "小满": "char_4122_grabds",
    "晓歌": "char_497_ctable",
    "协律": "char_4051_akkord",
    "撷英调香师": "char_1022_flwr2",
    "新约能天使": "char_1041_angel2",
    "信仰搅拌机": "char_4194_rmixer",
    "星极": "char_274_astesi",
    "星熊": "char_136_hsguma",
    "星源": "char_135_halo",
    "行铃": "char_4170_hdbell",
    "行箸": "char_4172_xingzh",
    "杏仁": "char_4105_almond",
    "休谟斯": "char_491_humus",
    "絮雨": "char_436_whispr",
    "雪猎": "char_4211_snhunt",
    "雪绒": "char_466_qanik",
    "雪雉": "char_383_snsant",
    "寻澜": "char_4052_surfer",
    "巡林者": "char_503_rang",
    "讯使": "char_198_blackd",
    "崖心": "char_173_slchan",
    "亚叶": "char_345_folnic",
    "炎客": "char_131_flameb",
    "炎熔": "char_121_lava",
    "炎狱炎熔": "char_1011_lava2",
    "宴": "char_337_utage",
    "焰狐龙梓兰": "char_1048_orchd2",
    "焰尾": "char_420_flamtl",
    "焰影苇草": "char_1020_reed2",
    "洋灰": "char_464_cement",
    "遥": "char_4202_haruka",
    "耀骑士临光": "char_1014_nearl2",
    "耶拉": "char_4013_kjera",
    "野鬃": "char_496_wildmn",
    "夜半": "char_476_blkngt",
    "夜刀": "char_502_nblade",
    "夜魔": "char_164_nightm",
    "夜烟": "char_141_nights",
    "夜莺": "char_179_cgbird",
    "伊芙利特": "char_134_ifrit",
    "伊内丝": "char_4087_ines",
    "伊桑": "char_355_ethan",
    "医生": "char_4125_rdoc",
    "异客": "char_472_pasngr",
    "因陀罗": "char_155_tiger",
    "银灰": "char_172_svrash",
    "引星棘刺": "char_1039_thorn2",
    "隐德来希": "char_4010_etlchi",
    "隐现": "char_498_inside",
    "幽灵鲨": "char_143_ghost",
    "祐天寺若麦": "char_4185_amoris",
    "余": "char_2026_yu",
    "予愿安洁莉娜": "char_1015_aglna2",
    "羽毛笔": "char_421_crow",
    "郁金香": "char_513_apionr",
    "预备干员-辅助": "char_606_csuppo",
    "预备干员-后勤": "char_506_rmedic",
    "预备干员-近卫": "char_601_cguard",
    "预备干员-近战": "char_504_rguard",
    "预备干员-狙击": "char_507_rsnipe",
    "预备干员-术师": "char_505_rcast",
    "预备干员-特种": "char_607_cspec",
    "预备干员-先锋": "char_600_cpione",
    "预备干员-医疗": "char_605_cmedic",
    "预备干员-重装": "char_514_rdfend",
    "远山": "char_109_fmout",
    "远牙": "char_430_fartth",
    "月禾": "char_343_tknogi",
    "月见夜": "char_283_midn",
    "岳羽由加莉": "char_4219_yukari",
    "跃跃": "char_4100_caper",
    "云迹": "char_4165_ctrail",
    "陨星": "char_219_meteo",
    "早露": "char_197_poca",
    "斩业星熊": "char_1044_hsgma2",
    "战车": "char_459_tachak",
    "折光": "char_499_kaitou",
    "折桠": "char_4207_branch",
    "真理": "char_195_glassb",
    "真言": "char_4204_mantra",
    "正义骑士号": "char_4000_jnight",
    "止颂": "char_4011_lessng",
    "至简": "char_4054_malist",
    "重岳": "char_2024_chyue",
    "烛煌": "char_1040_blaze2",
    "铸铁": "char_333_sidero",
    "浊心斯卡蒂": "char_1012_skadi2",
    "濯尘芙蓉": "char_1024_hbisc2",
    "子月": "char_4014_lunacu",
    "梓兰": "char_278_orchid",
    "左乐": "char_4121_zuole",
    "Castle-3": "char_286_cast3",
    "CONFESS-47": "char_4188_confes",
    "Friston-3": "char_4093_frston",
    "GALLUS²": "char_4227_gallus",
    "Lancet-2": "char_285_medic2",
    "Mechanist": "char_610_acfend",
    "Misery": "char_615_acspec",
    "Miss.Christine": "char_4198_christ",
    "Mon3tr": "char_4179_monstr",
    "PhonoR-0": "char_4136_phonor",
    "Pith": "char_509_acast",
    "Raidian": "char_614_acsupo",
    "Sharp": "char_508_aguard",
    "Stormeye": "char_511_asnipe",
    "THRM-EX": "char_376_therex",
    "Touch": "char_510_amedic",
    "U-Official": "char_4091_ulika",
    "W": "char_113_cqbw",
  };
  const AVATAR_NAMES = Object.keys(AVATAR_MAP).sort((a, b) => a.localeCompare(b, 'zh'));
  // ── 有「官方初始全身立绘（skin/<id>_1b.png）」的干员名（生成器注入）──
  const FULLBODY_OK = new Set([
    "12F",
    "阿",
    "阿兰娜",
    "阿罗玛",
    "阿米娅",
    "阿斯卡纶",
    "阿消",
    "埃癸斯",
    "埃拉托",
    "艾拉",
    "艾丽妮",
    "艾丝黛尔",
    "艾雅法拉",
    "爱丽丝",
    "安比尔",
    "安德切尔",
    "安洁莉娜",
    "安赛尔",
    "安哲拉",
    "暗索",
    "奥达",
    "奥尔佳",
    "奥斯塔",
    "八幡海铃",
    "白金",
    "白面鸮",
    "白铁",
    "白雪",
    "百炼嘉维尔",
    "柏喙",
    "摆渡人",
    "拜松",
    "斑点",
    "薄绿",
    "暴行",
    "暴雨",
    "贝洛内",
    "贝娜",
    "鞭刃",
    "冰酿",
    "波卜",
    "波登可",
    "伯塔尼",
    "布丁",
    "布洛卡",
    "裁度",
    "苍苔",
    "缠丸",
    "车尔尼",
    "陈",
    "承曦格雷伊",
    "澄闪",
    "骋风",
    "斥罪",
    "赤冬",
    "赤刃明霄陈",
    "仇白",
    "初雪",
    "初旬",
    "纯烬艾雅法拉",
    "伺夜",
    "刺玫",
    "淬羽赫默",
    "嵯峨",
    "达格达",
    "戴菲恩",
    "但书",
    "导火索",
    "德·托莱多",
    "德克萨斯",
    "地灵",
    "涤火杰西卡",
    "蒂比",
    "电弧",
    "调香师",
    "冬时",
    "冻河",
    "豆苗",
    "杜宾",
    "杜林",
    "渡桥",
    "断崖",
    "断罪者",
    "多萝西",
    "铎铃",
    "芳汀",
    "菲莱",
    "菲亚梅塔",
    "芬",
    "丰川祥子",
    "风笛",
    "风丸",
    "风絮",
    "芙兰卡",
    "芙蓉",
    "复奏",
    "歌蕾蒂娅",
    "格拉尼",
    "格劳克斯",
    "格雷伊",
    "古米",
    "归溟幽灵鲨",
    "瑰盐",
    "国度",
    "哈蒂娅",
    "哈洛德",
    "海蒂",
    "海沫",
    "海霓",
    "寒芒克洛丝",
    "寒檀",
    "号角",
    "和弦",
    "褐果",
    "赫德雷",
    "赫拉格",
    "赫默",
    "黑",
    "黑键",
    "黑角",
    "衡沙",
    "吽",
    "红",
    "红豆",
    "红隼",
    "红云",
    "鸿雪",
    "虎狼丸",
    "华法琳",
    "槐琥",
    "荒芜拉普兰德",
    "煌",
    "灰毫",
    "灰喉",
    "灰烬",
    "火龙S黑角",
    "火哨",
    "火神",
    "霍尔海雅",
    "机械师",
    "吉星",
    "极光",
    "极境",
    "棘刺",
    "嘉维尔",
    "嘉辛塔",
    "贾维",
    "假日威龙陈",
    "坚雷",
    "缄默德克萨斯",
    "锏",
    "见行者",
    "角峰",
    "孑",
    "杰克",
    "杰西卡",
    "结城理",
    "截云",
    "惊蛰",
    "镜匠",
    "九色鹿",
    "酒神",
    "矩",
    "卡达",
    "卡夫卡",
    "卡涅利安",
    "卡缇",
    "凯尔希",
    "凯尔希·思衡托",
    "凯瑟琳",
    "可露希尔",
    "可颂",
    "克莱门莎",
    "克洛丝",
    "刻刀",
    "刻俄柏",
    "空",
    "空爆",
    "空构",
    "空弦",
    "苦艾",
    "傀影",
    "拉普兰德",
    "莱恩哈特",
    "莱欧斯",
    "莱伊",
    "蓝毒",
    "老鲤",
    "雷狼龙S空爆",
    "雷蛇",
    "蕾缪安",
    "历阵锐枪芬",
    "砾",
    "烈夏",
    "猎蜂",
    "裂响",
    "林",
    "临光",
    "琳琅诗怀雅",
    "凛冬",
    "凛视",
    "凛御银灰",
    "灵知",
    "铃兰",
    "翎羽",
    "聆音",
    "领主·Sharp",
    "令",
    "流明",
    "流星",
    "龙舌兰",
    "录武官",
    "露托",
    "旅骨",
    "掠风",
    "罗比菈塔",
    "罗宾",
    "罗德岛隐秘队",
    "罗兰",
    "罗小黑",
    "逻各斯",
    "洛洛",
    "玛恩纳",
    "玛露西尔",
    "麦哲伦",
    "玫拉",
    "玫兰莎",
    "梅",
    "梅尔",
    "盟约·辅助干员",
    "迷迭香",
    "谜图",
    "米格鲁",
    "蜜蜡",
    "蜜莓",
    "明椒",
    "谬因",
    "摩根",
    "魔王",
    "末药",
    "莫菲丝",
    "莫斯提马",
    "缪尔赛思",
    "钼铅",
    "慕斯",
    "暮落",
    "娜仁图亚",
    "娜斯提",
    "能天使",
    "妮芙",
    "泥岩",
    "年",
    "怒潮凛冬",
    "诺威尔",
    "帕拉斯",
    "泡泡",
    "泡普卡",
    "佩德洛",
    "佩佩",
    "普罗旺斯",
    "齐尔查克",
    "麒麟R夜刀",
    "绮良",
    "铅踝",
    "琴柳",
    "青枳",
    "清道夫",
    "清流",
    "忍冬",
    "熔泉",
    "若叶睦",
    "塞雷娅",
    "三角初华",
    "桑葚",
    "森蚺",
    "森西",
    "莎草",
    "山",
    "珊比",
    "闪击",
    "闪灵",
    "蛇屠箱",
    "慑砂",
    "深靛",
    "深海色",
    "深律",
    "深巡",
    "圣聆初雪",
    "圣约送葬人",
    "诗怀雅",
    "狮蝎",
    "石棉",
    "石英",
    "时隙",
    "蚀清",
    "食铁兽",
    "史都华德",
    "史尔特尔",
    "弑君者",
    "守林人",
    "黍",
    "双月",
    "霜华",
    "霜叶",
    "水灯心",
    "水月",
    "司霆惊蛰",
    "斯卡蒂",
    "死芒",
    "四月",
    "松果",
    "松桐",
    "送葬人",
    "苏苏洛",
    "塑心",
    "溯光星源",
    "酸糖",
    "燧石",
    "塔露拉",
    "泰拉大陆调查团",
    "桃金娘",
    "特克诺",
    "特米米",
    "提丰",
    "缇缇",
    "天火",
    "天空盒",
    "图耶",
    "推进之王",
    "万顷",
    "望",
    "微风",
    "薇薇安娜",
    "维荻",
    "维娜·维多利亚",
    "维什戴尔",
    "维伊",
    "苇草",
    "温蒂",
    "温米",
    "乌尔比安",
    "乌啾",
    "乌有",
    "巫恋",
    "夕",
    "稀音",
    "锡兰",
    "锡人",
    "瑕光",
    "夏栎",
    "香草",
    "响石",
    "小满",
    "晓歌",
    "协律",
    "撷英调香师",
    "新约能天使",
    "信仰搅拌机",
    "星极",
    "星熊",
    "星源",
    "行铃",
    "行箸",
    "杏仁",
    "休谟斯",
    "絮雨",
    "雪猎",
    "雪绒",
    "雪雉",
    "寻澜",
    "巡林者",
    "讯使",
    "崖心",
    "亚叶",
    "炎客",
    "炎熔",
    "炎狱炎熔",
    "宴",
    "焰狐龙梓兰",
    "焰尾",
    "焰影苇草",
    "洋灰",
    "遥",
    "耀骑士临光",
    "耶拉",
    "野鬃",
    "夜半",
    "夜刀",
    "夜魔",
    "夜烟",
    "夜莺",
    "伊芙利特",
    "伊内丝",
    "伊桑",
    "医生",
    "异客",
    "因陀罗",
    "银灰",
    "引星棘刺",
    "隐德来希",
    "隐现",
    "幽灵鲨",
    "祐天寺若麦",
    "余",
    "予愿安洁莉娜",
    "羽毛笔",
    "郁金香",
    "预备干员-辅助",
    "预备干员-后勤",
    "预备干员-近卫",
    "预备干员-近战",
    "预备干员-狙击",
    "预备干员-术师",
    "预备干员-特种",
    "预备干员-先锋",
    "预备干员-医疗",
    "预备干员-重装",
    "远山",
    "远牙",
    "月禾",
    "月见夜",
    "岳羽由加莉",
    "跃跃",
    "云迹",
    "陨星",
    "早露",
    "斩业星熊",
    "战车",
    "折光",
    "折桠",
    "真理",
    "真言",
    "正义骑士号",
    "止颂",
    "至简",
    "重岳",
    "烛煌",
    "铸铁",
    "浊心斯卡蒂",
    "濯尘芙蓉",
    "子月",
    "梓兰",
    "左乐",
    "Castle-3",
    "CONFESS-47",
    "Friston-3",
    "GALLUS²",
    "Lancet-2",
    "Mechanist",
    "Misery",
    "Miss.Christine",
    "Mon3tr",
    "PhonoR-0",
    "Pith",
    "Raidian",
    "Sharp",
    "Stormeye",
    "THRM-EX",
    "Touch",
    "U-Official",
    "W",
  ]);

  // ── 池位（层 × 类型）──────────────────────────────────────────────────────────────────
  const LAYERS = ['1', '2', '3', '4', '5'];
  const TYPES = ['作战', '非作战', 'boss'];
  /** boss 池位只在 3、5 层有「险路恶敌」随机位（1/2/4 层与隐藏层固定 boss，不展示） */
  const poolTypesOf = (l) => (l === '3' || l === '5') ? TYPES : ['作战', '非作战'];

  // ── 年龄分段 / 状态（**工坊里只用中文，不再出现 0a/1b 这种内部代号**）─────────────────
  const AGES = [
    { key: '儿童', tag: '-1', label: '儿童（10~15岁）' },
    { key: '成年', tag: '0', label: '成年（16~28岁）' },
    { key: '年长', tag: '1', label: '年长（29岁及以上）' },
  ];
  const STAGES = [
    { key: '自由', tag: 'a', label: '自由态', tip: '以野生/敌方身份登场时（未被收服）' },
    { key: '侵蚀', tag: 'b', label: '侵蚀态', tip: '已收服、还没活化（编队或标本库里 状态≠活化）' },
    { key: '活化', tag: 'c', label: '活化态', tip: '晋升之后，或状态被写成「活化」' },
  ];
  const MODES = [
    { key: '官方', label: '官方图（只填 id）', tip: '头像 / 胸像 / 初始全身立绘全自动，全部来自官方仓库' },
    { key: '自定义', label: '自定义图链（填 URL）', tip: '头像 / 胸像 / 九宫格立绘 / CG 全部自己填' },
    { key: '无', label: '无图（只做数值）', tip: '只提供数值与池位，不占用任何图源' },
  ];
  // ── 角色类型：登场角色（吃数值）/ 剧情角色（只有图 + 人设）────────────────────────────
  const CHAR_TYPES = [
    { key: '数值', label: '登场角色', tip: '进池位与数值体系：可能当敌人、可能入队、参与一切变量计算' },
    { key: '剧情', label: '剧情角色', tip: '只有头像 / 立绘 / 人设：不进池、不算数值、不收 CG；正文提到她时立绘照常出现' },
  ];
  /** 剧情角色写世界书时**固定携带**的前缀句（作者拍板：一字不改地带上；只把占位符 <姓名>/{姓名} 换成本人真名，
   *  句子里「姓名标签」那一处是术语，不动）。 */
  const STORY_PREFIX = '本角色为纯剧情角色, 不参与游戏数值计算, 不会入队, 不参与一切变量计算, 不会作为敌人出现, 但提到ta时必须正常使用姓名标签, 即段中<姓名>或段末{姓名}';
  const storyPrefixOf = (name) => {
    const n = String(name || '').trim() || '姓名';
    return STORY_PREFIX.split('<姓名>').join('<' + n + '>').split('{姓名}').join('{' + n + '}');
  };
  const SIZES = [{ key: '', label: '默认' }, { key: 'large', label: '大号' }, { key: 'small', label: '小号' }];
  const PRESET_TRAITS = ['长尾', '萨科塔', '深海', '岁家', '萨卡兹', '科研', '骑士', '冰原猎手', '矿区猎手'];
  const RELIC_RARITIES = [
    { key: '妙想', label: '妙想' },
    { key: '珍奇', label: '珍奇' },
    { key: '传世', label: '传世' },
    { key: '异闻', label: '异闻' },
  ];
  const isStory = (e) => !!e && e.类型 === '剧情';

  // ── 面板状态 ─────────────────────────────────────────────────────────────────────────
  let panelIframe = null;
  let panelDoc = null;
  let entries = [];          // 角色表单数据（与变量结构一致）
  let openState = [];        // 角色条目折叠（仅 UI，不入变量）
  let selState = [];         // 角色勾选（仅 UI，供导出用）
  let relicEntries = [];     // 自定义奇物表单数据
  let relicOpenState = [];   // 奇物条目折叠
  let relicSelState = [];    // 奇物勾选
  let activeTab = 'chars';
  let bookCache = null;      // 世界书清单缓存 { at, target, entries:[…] }
  let ioText = '';           // 导入框内容
  let ioPreview = null;      // 导入预解析结果 { packs, rejected }
  let ioStrategy = 'overwrite';
  let ioJsonOnly = false;    // 导出时是否忽略本地图（只要 json）
  let pendingImages = null;  // zip 里带进来的本地图 [{url, bytes}]，导入时落盘
  let libList = null;        // 本地图库缓存（点"刷新"才读）

  // =========================================================================================
  // 小工具
  // =========================================================================================
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(v, d) { const n = Number(v); return isFinite(n) ? n : d; }
  function norm3(a) {
    const arr = Array.isArray(a) ? a.map((x) => Math.max(0, Math.min(100, num(x, 50)))) : [50, 50, 50];
    while (arr.length < 3) arr.push(50);
    return arr.slice(0, 3);
  }
  function normEras(eras) {
    if (!Array.isArray(eras)) return [[1094, 1108]];
    const out = eras
      .filter((r) => Array.isArray(r) && r.length >= 2 && isFinite(num(r[0], NaN)) && isFinite(num(r[1], NaN)) && num(r[0]) <= num(r[1]))
      .map((r) => [num(r[0]), num(r[1])]);
    return out.length ? out : [[1094, 1108]];
  }
  /** 本地图：酒馆 user/images 下的根相对路径（不含 origin，ST 与 TauriTavern 都认）。 */
  function isLocalImage(u) { return /^\/?user\/images\//i.test(String(u == null ? '' : u).trim()); }
  /**
   * URL 只收 http(s) 外链 和 本地图；引号/括号/空白会破坏 img src 与变量序列化，一律当没填。
   */
  function urlOk(u) {
    const s = String(u == null ? '' : u).trim();
    if (!s) return false;
    if (/[\s'"()<>\\]/.test(s)) return false;
    return /^https?:\/\//i.test(s) || isLocalImage(s);
  }
  function cleanUrl(u) {
    const s = String(u == null ? '' : u).trim();
    if (!urlOk(s)) return '';
    return isLocalImage(s) ? toLocalUrl(s) : s;
  }
  function getPath(root, path) {
    return String(path).split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), root);
  }
  function setPath(root, path, value) {
    const parts = String(path).split('.');
    let o = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!o[parts[i]] || typeof o[parts[i]] !== 'object') o[parts[i]] = {};
      o = o[parts[i]];
    }
    o[parts[parts.length - 1]] = value;
  }
  const clampChars = (s, n) => Array.from(String(s == null ? '' : s)).slice(0, n).join('');

  // =========================================================================================
  // 条目规范化（schema:2；schema:1 老字段自动换算）
  // =========================================================================================
  function normalizeEntry(e) {
    const src = (e && typeof e === 'object') ? e : {};
    const pools = {};
    LAYERS.forEach((l) => {
      pools[l] = {};
      TYPES.forEach((t) => { pools[l][t] = !!(src.池位 && src.池位[l] && src.池位[l][t]); });
    });
    // ⚠ 隐藏层 boss 池位已废弃（隐藏层首领固定为「希尔达」）：不保留 src.池位.hiddenBoss，
    //   老数据下次保存即被清掉，从源头断掉"勾了却静默失效"的假成功。

    // 图源：schema:2 用 `图源`；schema:1 的 `立绘:{模式:'id'|'url', id,q,a,bg}` 换算过来
    const leg = (src.立绘 && typeof src.立绘 === 'object') ? src.立绘 : null;
    const art = (src.图源 && typeof src.图源 === 'object') ? src.图源 : null;
    const rawMode = art ? String(art.模式 || '') : (leg ? (leg.模式 === 'url' ? '自定义' : '官方') : '官方');
    const mode = rawMode === '自定义' ? '自定义' : (rawMode === '无' ? '无' : '官方');

    const grid = {};
    AGES.forEach((a) => {
      grid[a.key] = {};
      const row = (art && art.立绘 && typeof art.立绘 === 'object' && art.立绘[a.key] && typeof art.立绘[a.key] === 'object') ? art.立绘[a.key] : {};
      STAGES.forEach((s) => { grid[a.key][s.key] = cleanUrl(row[s.key]); });
    });

    const cg = {};
    AGES.forEach((a) => {
      const arr = (src.CG && typeof src.CG === 'object' && Array.isArray(src.CG[a.key])) ? src.CG[a.key] : [];
      cg[a.key] = arr.map((x) => cleanUrl(x)).filter(Boolean);
    });
    if (!cg.儿童.length && !cg.成年.length && !cg.年长.length) cg.成年 = [''];

    const persona = (src.人设 && typeof src.人设 === 'object') ? src.人设 : {};
    const stats = (src.数值 && typeof src.数值 === 'object') ? src.数值 : {};
    const sizeRaw = String((art && art.尺寸档) || '');
    const size = (sizeRaw === 'large' || sizeRaw === 'small') ? sizeRaw : '';

    return {
      name: String(src.name || ''),
      类型: (String(src.类型 || '') === '剧情') ? '剧情' : '数值',
      性别: ['男', '非人'].indexOf(src.性别) >= 0 ? src.性别 : '女',
      启用: src.启用 !== false,
      别名: Array.isArray(src.别名) ? src.别名.map((a) => String(a).trim()).filter(Boolean) : [],
      图源: {
        模式: mode,
        官方id: String((art && art.官方id) || (leg && leg.id) || '').trim(),
        头像: cleanUrl((art && art.头像) || (leg && leg.a)),
        胸像: cleanUrl((art && art.胸像) || (leg && leg.q)),
        尺寸档: size,
        立绘: grid,
      },
      CG: cg,
      人设: {
        启用: persona.启用 !== false,
        // 触发方式：'关键词'（默认，靠 key 命中）/ '常量'（constant，常驻上下文、不用填触发词）
        触发方式: (String(persona.触发方式 || '') === '常量' || persona.常量 === true) ? '常量' : '关键词',
        触发词: Array.isArray(persona.触发词) ? persona.触发词.map((x) => String(x).trim()).filter(Boolean) : [],
        档案: String(persona.档案 || ''),
      },
      池位: pools,
      数值: {
        quant: num(stats.quant, 5),
        folly: num(stats.folly, 1),
        axes: norm3(stats.axes),
        rev: norm3(stats.rev),
      },
      年代: normEras(src.年代),
      特质: Array.isArray(src.特质) ? Array.from(new Set(src.特质.map((t) => String(t).trim()).filter(Boolean))) : [],
    };
  }

  function normalizeRelic(r) {
    const src = (r && typeof r === 'object') ? r : {};
    const ax = (src.三维 && typeof src.三维 === 'object') ? src.三维 : {};
    const pct = (src.底盘比例 && typeof src.底盘比例 === 'object') ? src.底盘比例 : {};
    const yrRaw = src.年份;
    const yr = (yrRaw !== undefined && yrRaw !== null && String(yrRaw).trim() !== '' && Number(yrRaw) !== 0)
      ? Math.trunc(num(yrRaw, 0))
      : '';
    return {
      名: String(src.名 || src.name || ''),
      启用: src.启用 !== false,
      稀有度: ['妙想', '珍奇', '传世', '异闻'].indexOf(src.稀有度) >= 0 ? src.稀有度 : '珍奇',
      分类: String(src.分类 || '工坊奇物'),
      描述: String(src.描述 || ''),
      效果: String(src.效果 || ''),
      三维: { 未来: num(ax.未来, 0), 过往: num(ax.过往, 0), 现实: num(ax.现实, 0) },
      底盘比例: { 未来: num(pct.未来, 0), 过往: num(pct.过往, 0), 现实: num(pct.现实, 0) },
      去量化: num(src.去量化, 0),
      年份: yr,
      对撞值: num(src.对撞值, 0),
      触发特质: String(src.触发特质 || '').trim(),
      烙印: String(src.烙印 || '').trim(),
      场效: String(src.场效 || ''),
    };
  }

  function cleanRelicForStore(r) {
    const n = normalizeRelic(r);
    n.名 = n.名.trim();
    n.分类 = n.分类.trim() || '工坊奇物';
    n.描述 = n.描述.trim();
    n.效果 = n.效果.trim();
    n.场效 = n.场效.trim();
    return n;
  }

  // =========================================================================================
  // 变量读写（角色卡优先，全局兜底）
  // =========================================================================================
  function readPoolVars() {
    try {
      const v = getVariables({ type: 'character' });
      const p = v && v[POOL_KEY];
      if (p && typeof p === 'object' && (Array.isArray(p.chars) || Array.isArray(p.relics))) return p;
    } catch (e) { /* 无角色卡 → 回退全局 */ }
    try {
      const g = getVariables({ type: 'global' });
      const p = g && g[POOL_KEY];
      if (p && typeof p === 'object' && (Array.isArray(p.chars) || Array.isArray(p.relics))) return p;
    } catch (e) {}
    return null;
  }
  /**
   * 落盘 / 导出用：在 normalizeEntry 之上再「瘦身」——
   *   · CG 去掉空行（只留真链接，保序）
   *   · 立绘九格去掉空格子与空档（变量与导出的 json 只留实际填过的）
   *   · 数值夹到合法范围
   * UI 里仍然按完整九格渲染（normalizeEntry 会补回来），所以不影响填写体验。
   */
  function cleanForStore(e) {
    const n = normalizeEntry(e);
    const story = n.类型 === '剧情';
    const cg = {};
    AGES.forEach((a) => {
      const arr = ((e.CG && e.CG[a.key]) || []).map(cleanUrl).filter(Boolean);
      if (arr.length) cg[a.key] = arr;
    });
    n.CG = story ? {} : cg;          // 剧情角色不收 CG
    const grid = {};
    AGES.forEach((a) => {
      const row = {};
      const src = (n.图源.立绘[a.key] || {});
      STAGES.forEach((s) => { if (src[s.key]) row[s.key] = src[s.key]; });
      if (Object.keys(row).length) grid[a.key] = row;
    });
    n.图源.立绘 = grid;
    if (story) {
      // 剧情角色没有池位 / 数值 / 年代 / 特质 —— 落盘时一律清空（主游戏本来也会忽略，这里让它连残留都没有）
      LAYERS.forEach((l) => TYPES.forEach((t) => { n.池位[l][t] = false; }));
      n.数值 = { quant: 0, folly: 0, axes: [0, 0, 0], rev: [0, 0, 0] };
      n.年代 = [[1094, 1108]];
      n.特质 = [];
    } else {
      n.数值.quant = Math.max(0, n.数值.quant);
      n.数值.folly = Math.max(0, n.数值.folly);
      n.特质 = Array.from(new Set((n.特质 || []).map((t) => String(t).trim()).filter(Boolean)));
    }
    return n;
  }

  function loadEntries() {
    const p = readPoolVars();
    entries = (p && Array.isArray(p.chars)) ? p.chars.map(normalizeEntry) : [];
    openState = entries.map(() => false);
    selState = entries.map(() => false);
    relicEntries = (p && Array.isArray(p.relics)) ? p.relics.map(normalizeRelic) : [];
    relicOpenState = relicEntries.map(() => false);
    relicSelState = relicEntries.map(() => false);
  }
  function saveEntries() {
    // 剧情角色的人设是**必填**：没有正文就没有世界书条目，那她就只剩一张图（等于废了）
    const noPersona = entries.filter((e) => isStory(e) && !String((e.人设 && e.人设.档案) || '').trim());
    if (noPersona.length) {
      return '保存中止：剧情角色必须填「人设」→ ' + noPersona.map((e) => e.name || '（未命名）').join('、');
    }
    const unnamedRelic = relicEntries.some((r) => !String((r && r.名) || '').trim());
    if (unnamedRelic) {
      return '保存中止：存在尚未填写「名称」的奇物条目';
    }
    const chars = entries.map(cleanForStore);   // 落盘前统一瘦身（防非法 URL / 空 CG 行 / 空格子）
    const relics = relicEntries.map(cleanRelicForStore);
    const payload = { schema: 3, chars, relics };
    let where = '角色卡变量';
    try {
      updateVariablesWith((vars) => { vars[POOL_KEY] = payload; return vars; }, { type: 'character' });
    } catch (e) {
      try {
        updateVariablesWith((vars) => { vars[POOL_KEY] = payload; return vars; }, { type: 'global' });
        where = '全局变量（未打开角色卡）';
      } catch (e2) { return '保存失败：' + (e2 && e2.message ? e2.message : e2); }
    }
    // 通知主游戏即时重读（同页与父页都发一份；收不到就等下次开局）
    notifyPoolChanged();
    return '已保存 ' + chars.length + ' 名角色、' + relics.length + ' 件奇物 → ' + where + '（主游戏：已即时生效 / 下次开局生效）';
  }
  /** 派发「自定义池变了」：主游戏只监听、不依赖。 */
  function notifyPoolChanged() {
    const fire = (doc) => {
      try {
        if (doc && typeof doc.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
          doc.dispatchEvent(new CustomEvent('jczl:pool-changed'));
        }
      } catch (e) {}
    };
    try { fire(document); } catch (e) {}
    try { fire(window.parent && window.parent.document); } catch (e) {}
  }

  // 模糊联想：子串优先，其次子序列（“阿米”可命中“阿米娅”）
  function fuzzyMatch(q, s) {
    const query = String(q || '').toLowerCase();
    const str = String(s || '').toLowerCase();
    if (!query) return false;
    if (str.indexOf(query) >= 0) return true;
    let i = 0;
    for (let j = 0; j < str.length && i < query.length; j++) { if (str[j] === query[i]) i++; }
    return i >= query.length;
  }

  // =========================================================================================
  // 世界书：目标解析 / 裸 JSON 读写 / 条目 upsert / 自检
  // =========================================================================================
  const WB_EMOJI = '💡';        // 本工坊条目的归属前缀（人类可读 + 脚本识别）
  const WB_ORDER = 100;         // 与官方角色条目同档（ST 按 order 降序）
  const WB_DEPTH = 4;
  const WB_MAX_CONTENT = 8000;  // 单人设上限（按码点算）

  /** 唯一的"要写哪本世界书"出口：WORLDBOOK_NAME 非空 → 直接用它；否则三级自动解析。 */
  function resolveBook() {
    const forced = String(WORLDBOOK_NAME || '').trim();
    if (forced) return { name: forced, source: '脚本指定（WORLDBOOK_NAME）' };
    try {
      if (typeof getCharWorldbookNames === 'function') {
        const names = getCharWorldbookNames('current');
        if (names && names.primary) return { name: names.primary, source: '角色卡主世界书' };
      }
    } catch (e) {}
    try {
      if (typeof getChatWorldbookName === 'function') {
        const n = getChatWorldbookName('current');
        if (n) return { name: n, source: '聊天世界书' };
      }
    } catch (e) {}
    try {
      if (typeof getGlobalWorldbookNames === 'function') {
        const list = getGlobalWorldbookNames();
        if (list && list.length) return { name: list[0], source: '全局世界书[0]' };
      }
    } catch (e) {}
    return { name: '', source: '（未找到世界书）' };
  }

  /** 酒馆原生接口（裸 JSON 路径用）。 */
  function stCtx() {
    try {
      if (typeof SillyTavern === 'undefined' || !SillyTavern) return null;
      if (typeof SillyTavern.loadWorldInfo === 'function') return SillyTavern;
      if (typeof SillyTavern.getContext === 'function') {
        const ctx = SillyTavern.getContext();
        if (ctx && typeof ctx.loadWorldInfo === 'function') return ctx;
      }
    } catch (e) {}
    return null;
  }
  function hasRawApi() {
    const ctx = stCtx();
    return !!(ctx && typeof ctx.loadWorldInfo === 'function' && typeof ctx.saveWorldInfo === 'function');
  }
  async function readRawBook(name) {
    const ctx = stCtx();
    if (!ctx) throw new Error('拿不到 SillyTavern 接口（无法读写世界书）');
    const raw = await ctx.loadWorldInfo(name);
    if (!raw) throw new Error('世界书「' + name + '」不存在或读取失败');
    return raw;
  }
  async function saveRawBook(name, data) {
    const ctx = stCtx();
    if (!ctx || typeof ctx.saveWorldInfo !== 'function') throw new Error('拿不到 SillyTavern.saveWorldInfo');
    await ctx.saveWorldInfo(name, data, true);
    try { if (typeof ctx.reloadWorldInfoEditor === 'function') ctx.reloadWorldInfoEditor(name); } catch (e) {}
    try { if (typeof ctx.updateWorldInfoList === 'function') await ctx.updateWorldInfoList(); } catch (e) {}
  }

  const wbNameOf = (name) => WB_EMOJI + String(name || '').trim();
  const isWsEntry = (comment) => String(comment || '').indexOf(WB_EMOJI) === 0;
  /** 从 `💡名字` 反推角色名。 */
  function charOfWsEntry(comment) {
    const s = String(comment || '');
    return (s.indexOf(WB_EMOJI) === 0 ? s.slice(WB_EMOJI.length) : s).trim();
  }

  /**
   * 拼条目正文：首行是 `<名字>` 姓名标签（与官方角色条目同形；玩家自己写了就不动）。
   * **剧情角色固定携带前缀句**（作者要求）：紧跟姓名标签之后，内容一字不改，只把「姓名」替换成她的真名。
   */
  function buildPersonaContent(name, persona, story) {
    const body = String((persona && persona.档案) || '').trim();
    if (!body) return '';
    const pre = story ? storyPrefixOf(name) : '';
    const hasTag = /^<[^<>\n]{1,24}>/.test(body);
    if (!hasTag) {
      return clampChars('<' + name + '>' + (pre ? '\n' + pre : '') + '\n' + body, WB_MAX_CONTENT + 96);
    }
    const nl = body.indexOf('\n');
    if (nl < 0) return clampChars(body + (pre ? '\n' + pre : ''), WB_MAX_CONTENT + 96);
    return clampChars(body.slice(0, nl) + (pre ? '\n' + pre : '') + body.slice(nl), WB_MAX_CONTENT + 96);
  }
  function personaKeys(name, persona) {
    const out = [];
    const push = (x) => { const s = String(x == null ? '' : x).trim(); if (s && out.indexOf(s) < 0) out.push(s); };
    push(name);
    (persona && Array.isArray(persona.触发词) ? persona.触发词 : []).forEach(push);
    const rec = entries.find((e) => e && e.name === name);
    if (rec) (rec.别名 || []).forEach(push);
    return out.slice(0, 6);
  }

  /** 官方角色条目的字段模板（照 `妓程战略` 里 uid=1「阿米娅」等条目抄的）。
   *  opts.constant = true → 常量蓝灯（constant，常驻上下文，keys 为空）；否则靠 key 关键词触发。 */
  function makeRawEntry(uid, opts) {
    const isConst = opts.constant === true;
    return {
      uid: uid,
      displayIndex: opts.displayIndex == null ? 0 : opts.displayIndex,
      comment: opts.comment,
      disable: false,
      constant: isConst,
      selective: !isConst,
      key: isConst ? [] : (opts.keys || []).slice(),
      keysecondary: [],
      scanDepth: null,
      vectorized: false,
      position: 1,
      role: 0,
      depth: WB_DEPTH,
      order: WB_ORDER,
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
      content: String(opts.content == null ? '' : opts.content),
    };
  }
  /** 稳定 JSON（自检比对用：字段顺序无关、能抓出任何字段变化）。 */
  function stableJson(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(stableJson).join(',') + ']';
    return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stableJson(v[k])).join(',') + '}';
  }
  function snapshotBook(raw) {
    const map = new Map();
    const es = (raw && raw.entries) || {};
    Object.keys(es).forEach((uid) => {
      const e = es[uid] || {};
      const fields = {};
      Object.keys(e).sort().forEach((k) => { fields[k] = stableJson(e[k]); });
      map.set(String(uid), { uid: String(uid), name: String(e.comment == null ? '' : e.comment), fields });
    });
    return map;
  }
  /** 只关心"非本工坊条目"有没有被动过。 */
  function diffOfficial(before, after) {
    const out = { added: [], removed: [], changed: [] };
    after.forEach((rec, uid) => {
      if (isWsEntry(rec.name)) return;
      if (!before.has(uid)) { out.added.push(rec.name || ('uid:' + uid)); return; }
      const old = before.get(uid);
      const keys = new Set([...Object.keys(old.fields), ...Object.keys(rec.fields)]);
      const diffKeys = [...keys].filter((k) => old.fields[k] !== rec.fields[k]);
      if (diffKeys.length) out.changed.push(rec.name + '[' + diffKeys.join(',') + ']');
    });
    before.forEach((rec, uid) => { if (!isWsEntry(rec.name) && !after.has(uid)) out.removed.push(rec.name || ('uid:' + uid)); });
    return out;
  }
  const diffClean = (d) => !d.added.length && !d.removed.length && !d.changed.length;

  /** 把一个角色的条目写进世界书（有则改、无则加；裸 JSON 优先，失败退回 TL）。 */
  async function writePersona(name, persona, story) {
    const nm = String(name || '').trim();
    if (!nm) throw new Error('角色还没起名');
    const content = buildPersonaContent(nm, persona, !!story);
    if (!content) throw new Error('「' + nm + '」没填人设正文');
    const target = resolveBook();
    if (!target.name) throw new Error('找不到世界书目标（脚本开头填 WORLDBOOK_NAME，或先打开角色卡）');
    const comment = wbNameOf(nm);
    const isConst = String((persona && persona.触发方式) || '') === '常量';   // 常量：不用关键词，常驻上下文
    const keys = isConst ? [] : personaKeys(nm, persona);

    if (hasRawApi()) {
      const raw = await readRawBook(target.name);
      const before = snapshotBook(raw);
      const data = JSON.parse(JSON.stringify(raw));
      const es = data.entries || (data.entries = {});
      let maxUid = -1, maxDisplay = -1;
      Object.keys(es).forEach((k) => {
        const e = es[k] || {};
        const u = Number(e.uid != null ? e.uid : k);
        if (isFinite(u) && u > maxUid) maxUid = u;
        const d = Number(e.displayIndex);
        if (isFinite(d) && d > maxDisplay) maxDisplay = d;
      });
      const hit = Object.keys(es).find((k) => String((es[k] || {}).comment || '') === comment);
      if (hit !== undefined) {
        const old = es[hit] || {};
        es[hit] = makeRawEntry(Number(old.uid != null ? old.uid : hit), { comment, keys, constant: isConst, content, displayIndex: old.displayIndex });
      } else {
        es[String(maxUid + 1)] = makeRawEntry(maxUid + 1, { comment, keys, constant: isConst, content, displayIndex: maxDisplay + 1 });
      }
      await saveRawBook(target.name, data);
      const after = snapshotBook(await readRawBook(target.name));
      const dirty = diffOfficial(before, after);
      bookCache = null;
      return {
        ok: true, where: target.name + '（' + target.source + '）',
        action: hit !== undefined ? '已更新' : '已新建',
        warn: diffClean(dirty) ? '' : ('⚠ 官方条目有变化：' + JSON.stringify(dirty)),
      };
    }

    // 退路：TavernHelper 官方 API
    if (typeof createWorldbookEntries !== 'function' && typeof updateWorldbookWith !== 'function') {
      throw new Error('既没有原生世界书接口，也没有 createWorldbookEntries / updateWorldbookWith');
    }
    const tlEntry = {
      name: comment,
      enabled: true,
      strategy: isConst
        ? { type: 'constant', keys: [], keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' }
        : { type: 'selective', keys, keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' },
      position: { type: 'after_character_definition', role: 'system', depth: WB_DEPTH, order: WB_ORDER },
      content: content,
      probability: 100,
      recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
      effect: { sticky: null, cooldown: null, delay: null },
    };
    if (typeof updateWorldbookWith === 'function') {
      await updateWorldbookWith(target.name, (list) => {
        const i = list.findIndex((e) => String((e && e.name) || '') === tlEntry.name);
        if (i >= 0) { const uid = list[i].uid; list[i] = Object.assign({}, tlEntry, { uid }); }
        else list.push(tlEntry);
        return list;
      }, { render: 'none' });
      bookCache = null;
      return { ok: true, where: target.name + '（' + target.source + '）', action: '已写入（TL 路径）', warn: '' };
    }
    await createWorldbookEntries(target.name, [tlEntry], { render: 'none' });
    bookCache = null;
    return { ok: true, where: target.name + '（' + target.source + '）', action: '已追加（TL 路径）', warn: '' };
  }

  /** 删掉本工坊写的条目（只删 💡 开头的；给 charName 就只删她那一条）。 */
  async function removePersona(charName) {
    const target = resolveBook();
    if (!target.name) throw new Error('找不到世界书目标');
    const want = charName ? wbNameOf(charName) : '';
    const match = (c) => (charName ? c === want : isWsEntry(c));
    if (hasRawApi()) {
      const raw = await readRawBook(target.name);
      const before = snapshotBook(raw);
      const data = JSON.parse(JSON.stringify(raw));
      const es = data.entries || {};
      const removed = [];
      Object.keys(es).forEach((k) => {
        const c = String((es[k] || {}).comment || '');
        if (match(c)) { removed.push(c); delete es[k]; }
      });
      if (!removed.length) return { ok: true, removed: [], where: target.name, warn: '' };
      await saveRawBook(target.name, data);
      const after = snapshotBook(await readRawBook(target.name));
      const dirty = diffOfficial(before, after);
      bookCache = null;
      return { ok: true, removed, where: target.name, warn: diffClean(dirty) ? '' : ('⚠ 官方条目有变化：' + JSON.stringify(dirty)) };
    }
    if (typeof deleteWorldbookEntries === 'function') {
      const res = await deleteWorldbookEntries(target.name, (e) => match(String((e && e.name) || '')), { render: 'none' });
      bookCache = null;
      return { ok: true, removed: (res && res.deleted_entries ? res.deleted_entries : []).map((e) => e.name), where: target.name, warn: '' };
    }
    throw new Error('没有可用的世界书删除接口');
  }

  /** 读世界书里「本工坊已写入的条目」清单（面板显示用）。 */
  async function listWorkshopEntries() {
    const target = resolveBook();
    if (!target.name) throw new Error('找不到世界书目标');
    if (hasRawApi()) {
      const raw = await readRawBook(target.name);
      const es = (raw && raw.entries) || {};
      const out = [];
      Object.keys(es).forEach((uid) => {
        const e = es[uid] || {};
        const c = String(e.comment || '');
        if (!isWsEntry(c)) return;
        out.push({ uid, comment: c, char: charOfWsEntry(c), keys: Array.isArray(e.key) ? e.key : [], len: String(e.content || '').length });
      });
      out.sort((a, b) => a.char.localeCompare(b.char, 'zh'));
      bookCache = { at: Date.now(), target, entries: out };
      return { target, entries: out };
    }
    if (typeof getWorldbook === 'function') {
      const list = await getWorldbook(target.name);
      const out = (Array.isArray(list) ? list : []).filter((e) => isWsEntry(e && e.name)).map((e) => ({
        uid: e.uid, comment: e.name, char: charOfWsEntry(e.name),
        keys: (e.strategy && e.strategy.keys) || [], len: String(e.content || '').length,
      }));
      bookCache = { at: Date.now(), target, entries: out };
      return { target, entries: out };
    }
    throw new Error('读不到世界书（既无原生接口也没有 getWorldbook）');
  }

  // =========================================================================================
  // 宿主页面 IO（下载 / 剪贴板）
  // 脚本 iframe 可能被 sandbox 挡掉下载，所以默认走酒馆宿主页面（同源）。
  // =========================================================================================
  function hostDoc() {
    try { return (window.parent && window.parent.document) || document; } catch (e) { return document; }
  }
  function downloadText(filename, text, mime) {
    try {
      const d = hostDoc();
      const blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' });
      const a = d.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.style.display = 'none';
      d.body.appendChild(a);
      a.click();
      setTimeout(() => { try { URL.revokeObjectURL(a.href); a.remove(); } catch (e) {} }, 4000);
      return true;
    } catch (e) { return false; }
  }
  async function copyText(text) {
    try {
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) {}
    return false;
  }

  // =========================================================================================
  // 本地图片：图本体存进酒馆 user/images，变量里只留一个根相对路径
  //   · 只存 /user/images/<子目录>/<文件>：不拼 origin，普通酒馆与 TauriTavern 都能直接显示。
  //   · 子目录只能一层（两边酒馆都会把名字里的 / 吃掉）。
  //   · 文件名 = 内容指纹（ascii），天然去重，永不覆盖玩家别的图。
  // =========================================================================================
  const LOCAL_IMG_FOLDER = 'workshop_jczl';
  const LOCAL_IMG_ROOT = '/user/images/';
  const IMG_MAX_SIDE = 1600;
  const IMG_QUALITY = 0.88;
  const IMG_KEEP_BELOW = 512 * 1024;

  function hostWin() {
    try {
      if (window.parent && window.parent !== window) return window.parent;
    } catch (e) { /* 跨域就退回自己 */ }
    return window;
  }

  /** 把接口返回值归一化成 "/user/images/…"（ST 带前导斜杠，TauriTavern 不带） */
  function toLocalUrl(raw) {
    const s = String(raw == null ? '' : raw).trim().replace(/^\/+/, '');
    const i = s.toLowerCase().indexOf('user/images/');
    if (i < 0) return '';
    const rel = s.slice(i + 'user/images/'.length).replace(/^\/+/, '');
    if (!rel || /\\/.test(rel)) return '';
    return LOCAL_IMG_ROOT + rel;
  }

  function extOfName(name) {
    const m = /\.([a-z0-9]+)$/i.exec(String(name || ''));
    const e = (m && m[1] ? m[1] : '').toLowerCase();
    if (e === 'jpeg' || e === 'jfif') return 'jpg';
    return ['png', 'webp', 'jpg', 'gif', 'bmp'].indexOf(e) >= 0 ? e : '';
  }

  function bytesToBase64(bytes) {
    let s = '';
    const CH = 0x8000;
    for (let i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s);
  }

  /** 12 位内容指纹（FNV-1a 双路；不用 crypto.subtle —— 局域网 http 不是安全上下文） */
  function fnv12(bytes) {
    let a = 0x811c9dc5;
    let b = 0x01000193;
    for (let i = 0; i < bytes.length; i++) {
      const c = bytes[i];
      a = (a ^ c) >>> 0; a = (a * 0x01000193) >>> 0;
      b = (b + c + ((i & 0xff) << 3)) >>> 0; b = (b * 0x0000001b) >>> 0; b = (b ^ (b >>> 11)) >>> 0;
    }
    return (a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0')).slice(0, 12);
  }

  /** 走父页面的 fetch（TauriTavern 只 patch same-origin 的 fetch，父页面最稳） */
  function apiFetch() {
    const w = hostWin();
    try {
      if (w && typeof w.fetch === 'function') return w.fetch.bind(w);
    } catch (e) { /* 忽略 */ }
    return typeof fetch === 'function' ? fetch : null;
  }

  async function readCsrfToken() {
    try {
      const ST = hostWin().SillyTavern;
      const fn = ST && ST.getRequestHeaders;
      if (typeof fn === 'function') {
        const h = fn();
        if (h && (h['X-CSRF-Token'] || h['X-CSRF-TOKEN'])) return h['X-CSRF-Token'] || h['X-CSRF-TOKEN'];
      }
    } catch (e) { /* 老版本没有 */ }
    try {
      const f = apiFetch();
      if (!f) return '';
      const res = await f('/csrf-token', { credentials: 'same-origin' });
      if (!res || !res.ok) return '';
      const j = await res.json();
      return (j && j.token) || '';
    } catch (e) { return ''; }
  }

  async function apiPost(path, body) {
    const f = apiFetch();
    if (!f) throw new Error('当前环境没有 fetch');
    const headers = { 'Content-Type': 'application/json' };
    const token = await readCsrfToken();
    if (token) headers['X-CSRF-Token'] = token;
    const res = await f(path, { method: 'POST', credentials: 'same-origin', headers, body: JSON.stringify(body || {}) });
    const ct = String((res.headers && res.headers.get && res.headers.get('content-type')) || '');
    if (!res.ok) {
      let msg = '';
      try { msg = await res.text(); } catch (e) { /* 忽略 */ }
      throw new Error('HTTP ' + res.status + (msg ? '：' + String(msg).slice(0, 160) : ''));
    }
    return ct.indexOf('json') >= 0 ? res.json() : res.text();
  }

  let image_api = null;
  async function imageApiReady() {
    if (image_api !== null) return image_api;
    image_api = false;
    try { await apiPost('/api/images/folders', {}); image_api = true; } catch (e) { console.warn(SCRIPT_ID, '本地图接口不可用', e); }
    return image_api;
  }

  async function listLocalImages() {
    const raw = await apiPost('/api/images/list', { folder: LOCAL_IMG_FOLDER });
    const names = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.images) ? raw.images : []);
    return names.map((n) => String(n == null ? '' : n)).filter((n) => n && !/^\./.test(n))
      .map((n) => ({ name: n, url: LOCAL_IMG_ROOT + LOCAL_IMG_FOLDER + '/' + n }));
  }

  async function removeLocalImage(url) {
    const rel = String(url || '').replace(/^\/+/, '');
    if (rel) await apiPost('/api/images/delete', { path: rel });
  }

  /** 选本地图片（取消无法可靠侦测，改为 resolve 空数组） */
  function pickImageFiles(multiple) {
    // input 放在面板自己的文档里：点击手势和它同一个文档，浏览器不会拦
    const d = panelDoc || hostDoc();
    return new Promise((resolve) => {
      let input;
      try {
        input = d.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        if (multiple) input.multiple = true;
        input.style.display = 'none';
        (d.body || d.documentElement).appendChild(input);
      } catch (e) { resolve([]); return; }
      let settled = false;
      const finish = (list) => {
        if (settled) return;
        settled = true;
        try { input.parentNode && input.parentNode.removeChild(input); } catch (e) { /* 忽略 */ }
        resolve(list);
      };
      input.addEventListener('change', () => finish(Array.prototype.slice.call(input.files || [])));
      try { input.click(); } catch (e) { finish([]); }
    });
  }

  /** canvas 压到长边 ≤ IMG_MAX_SIDE 的 webp（老 Safari 会回退成 png） */
  function compressImage(bytes, mime) {
    const w = hostWin();
    return new Promise((resolve) => {
      let objUrl = '';
      try {
        objUrl = w.URL.createObjectURL(new w.Blob([bytes], { type: mime || 'image/*' }));
        const img = new w.Image();
        img.onload = () => {
          try {
            const w0 = img.naturalWidth || img.width;
            const h0 = img.naturalHeight || img.height;
            const scale = Math.min(1, IMG_MAX_SIDE / Math.max(1, Math.max(w0, h0)));
            const cv = w.document.createElement('canvas');
            cv.width = Math.max(1, Math.round(w0 * scale));
            cv.height = Math.max(1, Math.round(h0 * scale));
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            cv.toBlob((out) => {
              try { w.URL.revokeObjectURL(objUrl); } catch (e) { /* 忽略 */ }
              if (!out) { resolve(null); return; }
              const t = String(out.type || '');
              const ext = t.indexOf('webp') >= 0 ? 'webp' : (t.indexOf('png') >= 0 ? 'png' : 'jpg');
              const fr = new w.FileReader();
              fr.onload = () => { const u8 = new Uint8Array(fr.result); resolve(u8.length ? { bytes: u8, ext } : null); };
              fr.onerror = () => resolve(null);
              fr.readAsArrayBuffer(out);
            }, 'image/webp', IMG_QUALITY);
          } catch (e) {
            try { w.URL.revokeObjectURL(objUrl); } catch (e2) { /* 忽略 */ }
            resolve(null);
          }
        };
        img.onerror = () => { try { w.URL.revokeObjectURL(objUrl); } catch (e) { /* 忽略 */ } resolve(null); };
        img.src = objUrl;
      } catch (e) { resolve(null); }
    });
  }

  async function prepareImageFile(file) {
    const w = hostWin();
    const raw = await new Promise((resolve, reject) => {
      const fr = new w.FileReader();
      fr.onload = () => resolve(new Uint8Array(fr.result));
      fr.onerror = () => reject(new Error('读文件失败'));
      fr.readAsArrayBuffer(file);
    });
    let ext = extOfName(file.name);
    if (!ext) ext = extOfName(String(file.type || '').replace(/^image\//, ''));
    if (!ext) ext = 'webp';
    if (ext === 'gif' || (raw.length <= IMG_KEEP_BELOW && ext !== 'bmp')) return { bytes: raw, ext };
    const done = await compressImage(raw, file.type || 'image/*');
    if (done && done.bytes && done.bytes.length && done.bytes.length < raw.length) return done;
    return { bytes: raw, ext };
  }

  /** 选图 → 压缩 → 上传 → 返回 /user/images/… */
  async function uploadPickedFile(file) {
    const { bytes, ext } = await prepareImageFile(file);
    const out = await apiPost('/api/images/upload', {
      image: bytesToBase64(bytes),
      format: ext,
      filename: 'j_' + fnv12(bytes),
      ch_name: LOCAL_IMG_FOLDER,
    });
    const url = toLocalUrl(out && (out.path || out.url));
    if (!url) throw new Error('上传成功但没拿到可用路径');
    return url;
  }

  // ---------------------------------------------------------------- zip 容器
  //   导出 = manifest.json + images/*；走 STORE（不压缩）：图片本来就压过，
  //   而且解包端不需要 inflate。读的时候额外支持 method 8，因为玩家可能重新压过包。
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function utf8Bytes(str) {
    try { return new TextEncoder().encode(String(str)); } catch (e) { return new Uint8Array(0); }
  }
  function concatBytes(list) {
    let total = 0;
    list.forEach((u8) => { total += u8.length; });
    const out = new Uint8Array(total);
    let at = 0;
    list.forEach((u8) => { out.set(u8, at); at += u8.length; });
    return out;
  }
  function makeZip(entries) {
    const now = new Date();
    const dTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() / 2) & 31);
    const dDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    const parts = [];
    const centrals = [];
    let offset = 0;
    entries.forEach((entry) => {
      const nameBuf = utf8Bytes(entry.name);
      const data = entry.bytes;
      const crc = crc32(data);
      const lh = new Uint8Array(30);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true); lv.setUint16(10, dTime, true); lv.setUint16(12, dDate, true);
      lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBuf.length, true); lv.setUint16(28, 0, true);
      parts.push(lh, nameBuf, data);

      const ch = new Uint8Array(46);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, dTime, true); cv.setUint16(14, dDate, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBuf.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true);
      centrals.push(ch, nameBuf);
      offset += lh.length + nameBuf.length + data.length;
    });
    const cd = concatBytes(centrals);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cd.length, true); ev.setUint32(16, offset, true);
    parts.push(cd, eocd);
    return concatBytes(parts);
  }
  async function inflateRaw(bytes) {
    const w = hostWin();
    if (!w || typeof w.DecompressionStream !== 'function') return null;
    try {
      const stream = new w.Blob([bytes]).stream().pipeThrough(new w.DecompressionStream('deflate-raw'));
      return new Uint8Array(await new w.Response(stream).arrayBuffer());
    } catch (e) { return null; }
  }
  async function readZip(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let eocd = -1;
    const floor = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= floor; i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('不是 zip 文件');
    const count = view.getUint16(eocd + 10, true);
    let p = view.getUint32(eocd + 16, true);
    const out = [];
    for (let n = 0; n < count; n++) {
      if (p + 46 > bytes.length || view.getUint32(p, true) !== 0x02014b50) throw new Error('zip 中央目录损坏');
      const method = view.getUint16(p + 10, true);
      const crc = view.getUint32(p + 16, true);
      const csize = view.getUint32(p + 20, true);
      const usize = view.getUint32(p + 24, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const cmtLen = view.getUint16(p + 32, true);
      const lho = view.getUint32(p + 42, true);
      const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen));
      const start = lho + 30 + view.getUint16(lho + 26, true) + view.getUint16(lho + 28, true);
      const raw = bytes.subarray(start, start + csize);
      let data;
      if (method === 0) data = raw;
      else if (method === 8) {
        data = await inflateRaw(raw);
        if (!data) throw new Error('「' + name + '」是压缩条目，当前环境解不开；请让对方用本工坊重新导出');
      } else throw new Error('不支持的 zip 压缩方式(' + method + ')');
      if (usize && data.length !== usize) throw new Error('「' + name + '」长度不符');
      if (crc !== crc32(data)) throw new Error('「' + name + '」校验失败（文件可能损坏）');
      out.push({ name, bytes: data });
      p += 46 + nameLen + extraLen + cmtLen;
    }
    return out;
  }
  function downloadBlob(filename, blob) {
    try {
      const d = hostDoc();
      const url = URL.createObjectURL(blob);
      const a = d.createElement('a');
      a.href = url;
      a.download = filename;
      a.style.display = 'none';
      (d.body || d.documentElement).appendChild(a);
      a.click();
      setTimeout(() => { try { a.remove(); URL.revokeObjectURL(url); } catch (e) { /* 忽略 */ } }, 4000);
      return true;
    } catch (e) { return false; }
  }
  function looksLikeZip(bytes) { return bytes && bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b; }

  // =========================================================================================
  // 导出 / 导入
  // =========================================================================================
  const FORMAT_ID = 'jczl.workshop.v1';
  const safeFilePart = (t) => String(t || '').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 40) || 'unnamed';

  function exportPayload(list, rList) {
    const cleanChars = (list || []).map(cleanForStore);
    const cleanRelics = (rList || []).map(cleanRelicForStore);
    return {
      format: FORMAT_ID,
      game: 'jczl',
      schema: 3,
      exported_at: new Date().toISOString(),
      worldbook: { target: resolveBook().name || '' },
      count: cleanChars.length,
      relic_count: cleanRelics.length,
      chars: cleanChars,
      relics: cleanRelics,
    };
  }

  /** 这批角色用到的本地图（去重，保序） */
  function localImageUrlsOf(list) {
    const seen = Object.create(null);
    const out = [];
    const push = (u) => {
      const s = String(u == null ? '' : u);
      if (!isLocalImage(s) || seen[s]) return;
      seen[s] = 1;
      out.push(s);
    };
    (list || []).forEach((e) => {
      const n = cleanForStore(e);
      push(n.图源.头像);
      push(n.图源.胸像);
      AGES.forEach((a) => {
        const row = n.图源.立绘[a.key] || {};
        STAGES.forEach((s) => push(row[s.key]));
        (n.CG[a.key] || []).forEach(push);
      });
    });
    return out;
  }

  async function fetchBytesOf(url) {
    const f = apiFetch();
    if (!f) throw new Error('当前环境没有 fetch');
    const res = await f(String(url), { credentials: 'same-origin' });
    if (!res || !res.ok) throw new Error('读不到这张图（HTTP ' + (res ? res.status : '?') + '）');
    return new Uint8Array(await res.arrayBuffer());
  }

  /** zip 内部路径全 ascii（用 url 指纹命名，免得中文文件名在别人的解压工具里翻车） */
  function zipEntryNameFor(url) {
    const base = String(url).split('/').pop() || 'img.webp';
    const ext = extOfName(base) || 'webp';
    return 'images/i_' + fnv12(utf8Bytes(String(url))) + '.' + ext;
  }

  /**
   * 导出。opts.bundle 默认 true：有本地图就打 zip（manifest.json + images/*），
   * 没有本地图就退化成 json。返回 { ok, filename, kind, text, count, missing, blob? }
   */
  async function exportEntries(list, label, opts) {
    const bundle = !opts || opts.bundle !== false;
    const rList = (opts && Array.isArray(opts.relics)) ? opts.relics : [];
    const payload = exportPayload(list, rList);
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const defaultLabel = (list.length === 1 && !rList.length)
      ? (list[0] && list[0].name)
      : (list.length + '名角色_' + rList.length + '件奇物');
    const base = '创意工坊_' + safeFilePart(label || defaultLabel) + '_' + stamp;

    const urls = bundle ? localImageUrlsOf(list) : [];
    if (!urls.length) {
      const text = JSON.stringify(payload, null, 2);
      const filename = base + '.json';
      return { ok: downloadText(filename, text), filename, kind: 'json', text, count: list.length, relicCount: rList.length, missing: [] };
    }

    const entries = [];
    const localImages = [];
    const missing = [];
    for (const url of urls) {
      try {
        const bytes = await fetchBytesOf(url);
        const zipPath = zipEntryNameFor(url);
        entries.push({ name: zipPath, bytes });
        localImages.push({ url, zip: zipPath, bytes: bytes.length });
      } catch (e) {
        missing.push(url);
      }
    }
    payload.localImages = localImages;
    const manifest = JSON.stringify(payload, null, 2);
    const zipBytes = makeZip([{ name: 'manifest.json', bytes: utf8Bytes(manifest) }].concat(entries));
    const filename = base + '.zip';
    const blob = new Blob([zipBytes], { type: 'application/zip' });
    return { ok: downloadBlob(filename, blob), filename, kind: 'zip', text: manifest, blob, count: list.length, relicCount: rList.length, missing };
  }

  /** 拆 zip → { text, images:[{url,bytes}], manifest } */
  async function parseBundle(bytes) {
    const entries = await readZip(bytes);
    const byName = Object.create(null);
    entries.forEach((e) => { byName[String(e.name).replace(/^\.?\//, '')] = e.bytes; });
    const key = Object.keys(byName).filter((n) => /(^|\/)manifest\.json$/i.test(n))[0];
    if (!key) throw new Error('这个 zip 里没有 manifest.json');
    const text = new TextDecoder().decode(byName[key]);
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('manifest.json 不是合法 JSON'); }
    const list = Array.isArray(data && data.localImages) ? data.localImages : [];
    const images = [];
    list.forEach((item) => {
      const zipPath = String((item && item.zip) || '').replace(/^\.?\//, '');
      const url = toLocalUrl(item && item.url);
      if (!zipPath || !url) return;
      const hit = byName[zipPath];
      if (hit) images.push({ url, bytes: hit });
    });
    return { text, images, manifest: data };
  }

  /** 拆 /user/images/<子目录>/<文件>（只接受一级子目录）→ {folder, file, ext} */
  function parseLocalUrl(url) {
    const m = /^user\/images\/([^/]+)\/([^/]+)$/i.exec(String(url == null ? '' : url).replace(/^\/+/, ''));
    if (!m) return null;
    return { folder: m[1], file: m[2], ext: extOfName(m[2]) };
  }

  /**
   * 把包里带的图按原路径写回本机（路径完全一致 ⇒ 引用不用改写，装完即可显示）。
   * 已经是同名文件就跳过：命名是内容指纹，同名即同图。
   */
  async function installBundledImages(images) {
    const report = { saved: [], kept: [], failed: [] };
    const f = apiFetch();
    for (const item of images) {
      const url = item.url;
      const parsed = parseLocalUrl(url);
      if (!parsed) { report.failed.push({ url, reason: '路径层级不对' }); continue; }
      const folder = parsed.folder;
      const file = parsed.file;
      const ext = parsed.ext;
      if (!ext) { report.failed.push({ url, reason: '扩展名不在酒馆白名单里' }); continue; }
      let exists = false;
      try {
        const res = await f(url, { credentials: 'same-origin' });
        exists = Boolean(res && res.ok);
      } catch (e) { exists = false; }
      if (exists) { report.kept.push(url); continue; }
      try {
        await apiPost('/api/images/upload', {
          image: bytesToBase64(item.bytes),
          format: ext,
          filename: file.replace(/\.[^.]+$/, ''),
          ch_name: folder,
        });
        report.saved.push(url);
      } catch (e) {
        report.failed.push({ url, reason: String(e && e.message ? e.message : e) });
      }
    }
    return report;
  }

  /** 宽容解析导入文本：本格式（含 chars 与 relics）/ 裸数组 / 单个角色或奇物 / 带 packs|characters 的同构数组。 */
  function parseImportText(rawText) {
    const text = String(rawText == null ? '' : rawText).trim();
    if (!text) return { packs: [], relicPacks: [], rejected: [{ reason: '内容是空的' }] };
    let data;
    try { data = JSON.parse(text); } catch (e) { return { packs: [], relicPacks: [], rejected: [{ reason: '不是合法 JSON：' + (e && e.message ? e.message : e) }] }; }
    let charList = [];
    let relicList = [];
    const looksLikeRelic = (it) => !!(it && typeof it === 'object' && !Array.isArray(it)
      && (it.名 || it.稀有度 || it.场效 || it.底盘比例 || it.触发特质) && !it.图源 && !it.人设 && !it.池位);

    if (Array.isArray(data)) {
      data.forEach((it) => { if (looksLikeRelic(it)) relicList.push(it); else charList.push(it); });
    } else if (data && typeof data === 'object') {
      if (Array.isArray(data.relics)) relicList = data.relics;
      if (Array.isArray(data.chars)) charList = data.chars;
      else if (Array.isArray(data.packs)) charList = data.packs;
      else if (Array.isArray(data.characters)) charList = data.characters;
      else if (!Array.isArray(data.relics)) {
        if (looksLikeRelic(data)) relicList = [data];
        else charList = [data];
      }
    } else return { packs: [], relicPacks: [], rejected: [{ reason: '看不出是什么格式' }] };

    const packs = [], relicPacks = [], rejected = [];
    charList.forEach((item, i) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) { rejected.push({ reason: '角色第 ' + (i + 1) + ' 项不是对象' }); return; }
      if (item.strategy || (item.comment !== undefined && item.content !== undefined && item.name === undefined)) {
        rejected.push({ reason: '第 ' + (i + 1) + ' 项看起来是「世界书条目」格式（别的创意工坊扩展导出的），本工坊只吃自己的角色/奇物包格式' });
        return;
      }
      const n = normalizeEntry(item);
      if (!n.name || n.name.length > 24) { rejected.push({ reason: '角色第 ' + (i + 1) + ' 项缺少合法 name（或超过 24 字）' }); return; }
      packs.push(n);
    });
    relicList.forEach((item, i) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) { rejected.push({ reason: '奇物第 ' + (i + 1) + ' 项不是对象' }); return; }
      const r = normalizeRelic(item);
      if (!r.名 || r.名.length > 28) { rejected.push({ reason: '奇物第 ' + (i + 1) + ' 项缺少合法名称（或超过 28 字）' }); return; }
      relicPacks.push(r);
    });
    return { packs, relicPacks, rejected };
  }

  /** 把解析结果落到 entries 与 relicEntries（冲突策略：overwrite / skip / rename）。 */
  function applyImport(packs, strategy, relicPacks) {
    const report = [];
    (packs || []).forEach((incoming) => {
      const idx = entries.findIndex((e) => e && e.name === incoming.name);
      if (idx >= 0) {
        if (strategy === 'skip') { report.push({ name: incoming.name, action: '跳过（同名已存在）' }); return; }
        if (strategy === 'rename') {
          let base = incoming.name, n = 2;
          while (entries.some((e) => e && e.name === base)) { base = incoming.name + '(' + n + ')'; n++; }
          incoming.name = base;
          entries.push(normalizeEntry(incoming));
          openState.push(false);
          selState.push(false);
          report.push({ name: base, action: '另存为新角色' });
          return;
        }
        entries[idx] = normalizeEntry(incoming);
        report.push({ name: incoming.name, action: '覆盖角色' });
        return;
      }
      entries.push(normalizeEntry(incoming));
      openState.push(false);
      selState.push(false);
      report.push({ name: incoming.name, action: '新增角色' });
    });
    (relicPacks || []).forEach((incoming) => {
      const idx = relicEntries.findIndex((r) => r && r.名 === incoming.名);
      if (idx >= 0) {
        if (strategy === 'skip') { report.push({ name: '◆' + incoming.名, action: '跳过（同名已存在）' }); return; }
        if (strategy === 'rename') {
          let base = incoming.名, n = 2;
          while (relicEntries.some((r) => r && r.名 === base)) { base = incoming.名 + '(' + n + ')'; n++; }
          incoming.名 = base;
          relicEntries.push(normalizeRelic(incoming));
          relicOpenState.push(false);
          relicSelState.push(false);
          report.push({ name: '◆' + base, action: '另存为新奇物' });
          return;
        }
        relicEntries[idx] = normalizeRelic(incoming);
        report.push({ name: '◆' + incoming.名, action: '覆盖奇物' });
        return;
      }
      relicEntries.push(normalizeRelic(incoming));
      relicOpenState.push(false);
      relicSelState.push(false);
      report.push({ name: '◆' + incoming.名, action: '新增奇物' });
    });
    return report;
  }

  // =========================================================================================
  // 面板渲染：卡片
  // =========================================================================================
  // ── UI 小控件（不用系统原生勾选框/下拉：全部自绘）────────────────────────────────────
  /** 分段选择器（单选）。path = 数据路径；items = [{key,label,tip}]；i = 卡片索引（-1 表示非卡片用） */
  function segHTML(path, items, cur, i) {
    return '<span class="seg" data-path="' + esc(path) + '" data-i="' + i + '">'
      + items.map((it) => '<button type="button" class="seg-i' + (String(cur) === String(it.key) ? ' on' : '') + '"'
        + ' data-act="seg" data-val="' + esc(it.key) + '"' + (it.tip ? ' title="' + esc(it.tip) + '"' : '') + '>'
        + esc(it.label) + '</button>').join('')
      + '</span>';
  }
  /** 开关（button + 自绘轨道）。 */
  function swHTML(path, on, label, i, cls) {
    return '<button type="button" class="sw' + (on ? ' on' : '') + (cls ? ' ' + cls : '') + '" data-act="sw" data-path="' + esc(path) + '" data-i="' + i + '">'
      + '<span class="sw-track"><span class="sw-dot"></span></span><span class="sw-lbl">' + esc(label) + '</span></button>';
  }
  /** 胶囊多选（池位）。 */
  function pillHTML(label, on, i, layer, type) {
    return '<button type="button" class="pill' + (on ? ' on' : '') + '" data-act="pool" data-i="' + i
      + '" data-layer="' + esc(layer) + '" data-type="' + esc(type) + '">' + esc(label) + '</button>';
  }

  function statLine(e) {
    const art = e.图源 || {};
    const bits = [];
    if (isStory(e)) bits.push('<b>剧情</b>');
    if (art.模式 === '官方') {
      bits.push('官方图' + (art.官方id ? '' : '（缺 id）') + (FULLBODY_OK.has(e.name) ? ' · 有全身立绘' : ''));
    } else if (art.模式 === '自定义') {
      let n = 0;
      AGES.forEach((a) => STAGES.forEach((s) => { if (art.立绘 && art.立绘[a.key] && art.立绘[a.key][s.key]) n++; }));
      bits.push('自定义立绘 ' + n + ' 格' + (n ? '' : '（舞台上不会出现）'));
    } else bits.push('无图');
    if (isStory(e)) {
      bits.push(String((e.人设 && e.人设.档案) || '').trim() ? '人设✔' : '人设必填！');
    } else {
      let cgn = 0;
      AGES.forEach((a) => { cgn += (((e.CG || {})[a.key]) || []).filter(Boolean).length; });
      bits.push('CG ' + cgn + ' 张');
      if (Array.isArray(e.特质) && e.特质.length) {
        bits.push('特质:' + e.特质.slice(0, 3).join('/'));
      }
      if (e.人设 && String(e.人设.档案 || '').trim()) {
        bits.push(e.人设.启用
          ? ('人设→世界书' + (e.人设.触发方式 === '常量' ? '·常量' : ''))
          : '人设仅存档');
      }
    }
    return bits.join(' · ');
  }

  function poolsHTML(i, e) {
    return LAYERS.map((l) =>
      '<div class="pool-line"><span class="pool-l">第 ' + l + ' 层</span>'
      + poolTypesOf(l).map((t) => pillHTML(t, e.池位[l][t], i, l, t)).join('')
      + '</div>'
    ).join('');
  }

  /** 图片预览标签：没填 URL 就不挂 src（空 src 会触发 error，把整格都标成"坏链"）。 */
  function prevImg(src, attrs) {
    const s = String(src || '');
    return '<img class="prev"' + (attrs || '') + (s ? ' src="' + esc(s) + '"' : '') + ' alt="">';
  }

  function gridHTML(i, e) {
    const head = '<tr><th></th>' + STAGES.map((s) => '<th title="' + esc(s.tip) + '">' + esc(s.label) + '</th>').join('') + '</tr>';
    const rows = AGES.map((a) =>
      '<tr><th>' + esc(a.label) + '</th>' + STAGES.map((s) => {
        const path = '图源.立绘.' + a.key + '.' + s.key;
        const v = (e.图源.立绘[a.key] || {})[s.key] || '';
        return '<td><div class="cell"><input class="inp url" data-path="' + path + '" value="' + esc(v) + '" placeholder="' + esc(a.key + '·' + s.label) + ' 图链或本地图">'
          + '<button type="button" class="mini pick" data-act="pickimg" data-i="' + i + '" data-path="' + path + '" title="选本地图 / 从图库选">📁</button></div>'
          + prevImg(v, ' data-prev="' + path + '"') + '</td>';
      }).join('') + '</tr>'
    ).join('');
    return '<table class="nine"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table>'
      + '<div class="row"><button type="button" class="mini" data-act="pickbatch" data-i="' + i + '">📁 批量选图（填空格）</button></div>'
      + '<div class="hint">自由态=野生/未被收服时；侵蚀态=已收服未活化；活化态=晋升后或状态写成「活化」。'
      + '缺档会<b>自动兜底</b>：没有 儿童/年长 就用成年，没有 侵蚀/活化 就用自由态。</div>';
  }

  function cgHTML(i, e) {
    return AGES.map((a) => {
      const arr = (e.CG && e.CG[a.key]) || [];
      const rows = arr.map((u, k) =>
        '<div class="cg-row"><span class="cg-no">#' + (k + 1) + '</span>'
        + '<input class="inp url" data-path="CG.' + a.key + '.' + k + '" value="' + esc(u) + '" placeholder="CG 图链或本地图（顺序 = 集邮序号）">'
        + '<button type="button" class="mini pick" data-act="pickimg" data-i="' + i + '" data-path="CG.' + a.key + '.' + k + '" title="选本地图 / 从图库选">📁</button>'
        + prevImg(u, ' data-prev="CG.' + a.key + '.' + k + '"')
        + '<button type="button" class="mini" data-act="cg-up" data-i="' + i + '" data-age="' + a.key + '" data-idx="' + k + '" title="上移">↑</button>'
        + '<button type="button" class="mini" data-act="cg-down" data-i="' + i + '" data-age="' + a.key + '" data-idx="' + k + '" title="下移">↓</button>'
        + '<button type="button" class="mini del" data-act="cg-del" data-i="' + i + '" data-age="' + a.key + '" data-idx="' + k + '">删</button>'
        + '</div>').join('');
      return '<div class="cg-group"><div class="cg-head">' + esc(a.label) + ' <span class="dim">（' + arr.filter(Boolean).length + ' 张）</span>'
        + '<button type="button" class="mini" data-act="cg-add" data-i="' + i + '" data-age="' + a.key + '">＋ 加一张</button></div>' + rows + '</div>';
    }).join('') + '<div class="hint">顺序 = 图鉴集邮序号：<b>只能往后追加</b>，中间插队会让已解锁记录错位。CG 只在角色晋升/活化之后才会当背景出现。</div>';
  }

  function officialHTML(e) {
    const id = e.图源.官方id || '';
    const hasBody = !!id && FULLBODY_OK.has(e.name);
    const bad = !!id && !FULLBODY_OK.has(e.name);
    return '<div class="row">'
      + '<label class="grow">官方 id <input class="inp" data-path="图源.官方id" value="' + esc(id) + '" placeholder="如 char_002_amiya（在上面名字框打官方名会自动填）"></label>'
      + (bad ? '<span class="bad">⚠ 这个名字没有官方初始全身立绘：舞台上会退回胸像</span>' : '')
      + '</div>'
      + '<div class="thumbs">'
      + '<figure><img class="prev"' + (id ? ' src="' + esc(officialUrl(id, 'avatar')) + '"' : '') + ' alt=""><figcaption>头像</figcaption></figure>'
      + '<figure><img class="prev"' + (id ? ' src="' + esc(officialUrl(id, 'portrait')) + '"' : '') + ' alt=""><figcaption>胸像</figcaption></figure>'
      + '<figure class="' + (hasBody ? '' : 'off') + '"><img class="prev"' + (hasBody ? ' src="' + esc(officialUrl(id, 'body')) + '"' : '') + ' alt=""><figcaption>初始全身立绘' + (hasBody ? '' : '（无）') + '</figcaption></figure>'
      + '</div>'
      + '<div class="hint">官方图源：<b>必须是与仓库里已实装干员同名的角色</b>。全身立绘在舞台里放大 40%，多出来的腿脚出画幅被截断；官方立绘不分阶段、也不进图鉴。</div>';
  }

  function customHTML(i, e) {
    return '<div class="row">'
      + '<label class="grow">头像 <input class="inp url" data-path="图源.头像" value="' + esc(e.图源.头像) + '" placeholder="方图（对话框头像 / 编队卡 / 图鉴列表）">'
      + '<button type="button" class="mini pick" data-act="pickimg" data-i="' + i + '" data-path="图源.头像" title="选本地图 / 从图库选">📁</button></label>'
      + '<label class="grow">胸像 <input class="inp url" data-path="图源.胸像" value="' + esc(e.图源.胸像) + '" placeholder="1:2 半身（干员卡；留空用头像兜底）">'
      + '<button type="button" class="mini pick" data-act="pickimg" data-i="' + i + '" data-path="图源.胸像" title="选本地图 / 从图库选">📁</button></label>'
      + '</div><div class="row">'
      + '<span class="mini-lbl">立绘尺寸</span>' + segHTML('图源.尺寸档', SIZES, e.图源.尺寸档, i)
      + '</div><div class="nine-wrap">' + gridHTML(i, e) + '</div>';
  }

  function personaHTML(i, e) {
    const story = isStory(e);
    const hasBody = !!String(e.人设.档案 || '').trim();
    const isConst = e.人设.触发方式 === '常量';
    return '<div class="row">'
      + swHTML('人设.启用', e.人设.启用, '保存时写入世界书', i)
      + '<span class="mini-lbl">触发方式</span>'
      + segHTML('人设.触发方式', [
        { key: '关键词', label: '关键词触发', tip: '扫到「名字 / 别名 / 触发词」才把条目塞进上下文（官方角色条目就是这个口径）' },
        { key: '常量', label: '常量常驻', tip: '绿/蓝灯常亮：不管正文提没提到都常驻上下文，不需要填触发词' },
      ], e.人设.触发方式, i)
      + (isConst
        ? '<span class="dim">常量模式下不用填触发词</span>'
        : '<label class="grow">触发词 <input class="inp" data-path="人设.触发词" data-type="list" value="' + esc((e.人设.触发词 || []).join('，')) + '" placeholder="逗号分隔；留空 = 名字 + 别名"></label>')
      + (story ? '<span class="req' + (hasBody ? ' ok' : '') + '">' + (hasBody ? '必填 ✔' : '必填（没填不能保存）') + '</span>' : '')
      + '</div>'
      + (story
        ? '<div class="note">剧情角色写进世界书时会自动带上这句前缀：<span class="quote">' + esc(storyPrefixOf(e.name || '角色名')) + '</span></div>'
        : '')
      + '<textarea class="inp area" data-path="人设.档案" rows="8" placeholder="详细人设（照世界书角色档案的写法）。首行不写 &lt;名字&gt; 会自动补。">' + esc(e.人设.档案) + '</textarea>'
      + '<div class="row"><button type="button" class="mini" data-act="persona-tpl" data-i="' + i + '">插入档案模板</button>'
      + '<button type="button" class="mini" data-act="persona-write" data-i="' + i + '">写入/更新世界书</button>'
      + '<button type="button" class="mini del" data-act="persona-del" data-i="' + i + '">从世界书删除</button>'
      + '<span class="dim">目标：' + esc(resolveBook().name || '（未找到）') + '</span></div>';
  }

  function entryHTML(i, e) {
    const open = !!openState[i];
    const story = isStory(e);
    const head = '<div class="e-head">'
      + '<button type="button" class="mini tog" data-act="toggle" data-i="' + i + '" title="展开/折叠">' + (open ? '▾' : '▸') + '</button>'
      + '<button type="button" class="pick' + (selState[i] ? ' on' : '') + '" data-act="sel" data-i="' + i + '" title="勾选（导出用）">' + (selState[i] ? '✓' : '') + '</button>'
      + '<div class="name-wrap"><input class="inp name" data-path="name" value="' + esc(e.name) + '" placeholder="角色名（打官方名会自动联想出 id）"><div class="suggest" id="sug-' + i + '"></div></div>'
      + segHTML('类型', CHAR_TYPES, e.类型 || '数值', i)
      + swHTML('启用', e.启用, '启用', i, 'sm')
      + '<span class="statline">' + statLine(e) + '</span>'
      + '<button type="button" class="mini del" data-act="del" data-i="' + i + '">删除</button>'
      + '</div>';

    const artSec = '<div class="sec"><div class="sec-t">图源</div>'
      + segHTML('图源.模式', MODES, e.图源.模式, i)
      + (e.图源.模式 === '官方'
        ? officialHTML(e)
        : (e.图源.模式 === '自定义'
          ? customHTML(i, e)
          : '<div class="hint">无图模式：' + (story ? '剧情角色没有图就没有意义了，建议至少填头像。' : '只提供数值与池位，舞台上不会出现她。') + '</div>'))
      + '</div>';

    const personaSec = '<div class="sec"><div class="sec-t">人设</div>' + personaHTML(i, e) + '</div>';
    const aliasSec = '<div class="sec"><div class="sec-t">别名</div>'
      + '<input class="inp" data-path="别名" data-type="list" value="' + esc((e.别名 || []).join('，')) + '" placeholder="逗号分隔（正文里的别称也认得出她）"></div>';

    const body = story
      ? '<div class="banner story">剧情角色：只有<b>头像 / 立绘 / 人设</b>。不进池、不算数值、不收 CG —— '
        + '不会被随机抽成敌人或队友、不参与任何变量计算；正文里用 <b>&lt;' + esc(e.name || '名字') + '&gt;</b> 或段末 '
        + '<b>{' + esc(e.name || '名字') + '}</b> 提到她时，舞台照常把她的立绘亮出来。'
        + '<br>想塞 User 本人、随身宠物、纯设定的 NPC，就选这个类型。</div>'
        + '<div class="sec"><div class="sec-t">基本信息</div>'
        + '<div class="row"><span class="mini-lbl">性别</span>' + segHTML('性别', [{ key: '女', label: '女' }, { key: '男', label: '男' }, { key: '非人', label: '非人' }], e.性别, i) + '</div></div>'
        + artSec + personaSec + aliasSec
      : '<div class="sec"><div class="sec-t">基本信息</div>'
        + '<div class="row"><span class="mini-lbl">性别</span>' + segHTML('性别', [{ key: '女', label: '女' }, { key: '男', label: '男' }, { key: '非人', label: '非人' }], e.性别, i) + '</div>'
        + '<div class="row"><span class="mini-lbl">特质标签</span>'
        + PRESET_TRAITS.map((tr) => '<button type="button" class="pill' + ((e.特质 || []).indexOf(tr) >= 0 ? ' on' : '') + '" data-act="trait-pill" data-i="' + i + '" data-trait="' + esc(tr) + '">' + esc(tr) + '</button>').join('')
        + '<input class="inp grow" data-path="特质" data-type="list" value="' + esc((e.特质 || []).join('，')) + '" placeholder="逗号分隔（可点左侧胶囊或自由输入特质，用于触发对应奇物场效）"></div></div>'
        + artSec
        + '<div class="sec"><div class="sec-t">CG</div>' + cgHTML(i, e) + '</div>'
        + personaSec
        + '<div class="sec"><div class="sec-t">池位</div><div class="e-pools">' + poolsHTML(i, e) + '</div>'
        + '<div class="hint">boss 池位只在 3、5 层生效（1/2/4 层没有险路恶敌随机位）；隐藏层遭遇走第 5 层池；隐藏层首领固定为「希尔达」，不支持自定义。</div></div>'
        + '<div class="sec"><div class="sec-t">数值 / 年代</div>'
        + '<div class="e-stats">'
        + '<label>量化 <input class="inp num" data-path="数值.quant" data-type="num" value="' + esc(e.数值.quant) + '"></label>'
        + '<label>痴愚 <input class="inp num" data-path="数值.folly" data-type="num" value="' + esc(e.数值.folly) + '"></label>'
        + '<span class="ax">三轴 未<input class="inp num" data-path="数值.axes.0" data-type="num" value="' + esc(e.数值.axes[0]) + '"> 过<input class="inp num" data-path="数值.axes.1" data-type="num" value="' + esc(e.数值.axes[1]) + '"> 现<input class="inp num" data-path="数值.axes.2" data-type="num" value="' + esc(e.数值.axes[2]) + '"></span>'
        + '<span class="ax">反转 未<input class="inp num" data-path="数值.rev.0" data-type="num" value="' + esc(e.数值.rev[0]) + '"> 过<input class="inp num" data-path="数值.rev.1" data-type="num" value="' + esc(e.数值.rev[1]) + '"> 现<input class="inp num" data-path="数值.rev.2" data-type="num" value="' + esc(e.数值.rev[2]) + '"></span>'
        + '</div>'
        + '<div class="e-eras"><span class="mini-lbl">年代区间</span> ' + e.年代.map((r, k) =>
          '<span class="era-line">起 <input class="inp num" data-path="年代.' + k + '.0" data-type="num" value="' + esc(r[0]) + '"> 止 <input class="inp num" data-path="年代.' + k + '.1" data-type="num" value="' + esc(r[1]) + '">'
          + ' <button type="button" class="mini" data-act="era-del" data-i="' + i + '" data-idx="' + k + '">删</button></span>').join('')
        + ' <button type="button" class="mini" data-act="era-add" data-i="' + i + '">添加区间</button></div>'
        + aliasSec.replace('<div class="sec"><div class="sec-t">别名</div>', '') + '</div>';

    return '<div class="entry' + (open ? '' : ' collapsed') + (story ? ' is-story' : '') + '" data-i="' + i + '">'
      + head + '<div class="e-body">' + body + '</div></div>';
  }

  function renderList() {
    const box = panelDoc && panelDoc.getElementById('w-list');
    if (!box) return;
    box.innerHTML = entries.map((e, i) => entryHTML(i, e)).join('')
      || '<div class="empty">还没有角色：点「＋ 新增角色」开始，或用「导入导出」页吃别人分享的 json。</div>';
  }

  function relicStatLine(r) {
    const bits = ['<b>' + esc(r.稀有度 || '珍奇') + '</b>'];
    const ax = r.三维 || {};
    if (ax.未来 || ax.过往 || ax.现实) bits.push('固定(' + (ax.未来 || 0) + '/' + (ax.过往 || 0) + '/' + (ax.现实 || 0) + ')');
    const pct = r.底盘比例 || {};
    if (pct.未来 || pct.过往 || pct.现实) bits.push('乘底盘(' + (pct.未来 || 0) + '%/' + (pct.过往 || 0) + '%/' + (pct.现实 || 0) + '%)');
    if (r.去量化) bits.push('战力+' + r.去量化);
    if (r.年份) bits.push('纪元' + r.年份 + '年·' + (r.对撞值 || 0));
    if (r.触发特质) bits.push('特质[' + esc(r.触发特质) + ']');
    if (r.场效) bits.push('含场效');
    return bits.join(' · ');
  }

  function relicEntryHTML(ri, r) {
    const open = !!relicOpenState[ri];
    const ax = r.三维 || {};
    const pct = r.底盘比例 || {};
    const head = '<div class="e-head">'
      + '<button type="button" class="mini tog" data-act="r-toggle" data-ri="' + ri + '" title="展开/折叠">' + (open ? '▾' : '▸') + '</button>'
      + '<button type="button" class="pick' + (relicSelState[ri] ? ' on' : '') + '" data-act="r-sel" data-ri="' + ri + '" title="勾选（导出用）">' + (relicSelState[ri] ? '✓' : '') + '</button>'
      + '<div class="name-wrap"><input class="inp name" data-rpath="名" value="' + esc(r.名) + '" placeholder="奇物名称（同名可覆盖内置奇物）"></div>'
      + '<span class="seg" data-rpath="稀有度" data-ri="' + ri + '">'
      + RELIC_RARITIES.map((it) => '<button type="button" class="seg-i' + (r.稀有度 === it.key ? ' on' : '') + '" data-act="r-seg" data-val="' + esc(it.key) + '">' + esc(it.label) + '</button>').join('')
      + '</span>'
      + '<button type="button" class="sw sm' + (r.启用 ? ' on' : '') + '" data-act="r-sw" data-rpath="启用" data-ri="' + ri + '">'
      + '<span class="sw-track"><span class="sw-dot"></span></span><span class="sw-lbl">启用</span></button>'
      + '<span class="statline">' + relicStatLine(r) + '</span>'
      + '<button type="button" class="mini del" data-act="r-del" data-ri="' + ri + '">删除</button>'
      + '</div>';

    const body = '<div class="sec"><div class="sec-t">图鉴描述与面板词条</div>'
      + '<div class="row"><label class="grow">物品描述 <input class="inp grow" data-rpath="描述" value="' + esc(r.描述) + '" placeholder="物品外观与来历（展示在收藏品库）"></label></div>'
      + '<div class="row"><label class="grow">效果简述 <input class="inp grow" data-rpath="效果" value="' + esc(r.效果) + '" placeholder="简明游戏词条（展示在收藏品卡片与雷达构成明细，如：现实底盘 +16%；[长尾]角色触发闭环常态）"></label></div>'
      + '</div>'
      + '<div class="sec"><div class="sec-t">四区数值修正（留 0 即不生效）</div>'
      + '<div class="e-stats">'
      + '<span class="ax">常驻固定三轴　未<input class="inp num" data-rpath="三维.未来" data-type="num" value="' + esc(ax.未来) + '"> 过<input class="inp num" data-rpath="三维.过往" data-type="num" value="' + esc(ax.过往) + '"> 现<input class="inp num" data-rpath="三维.现实" data-type="num" value="' + esc(ax.现实) + '"></span>'
      + '<label>去量化战力 <input class="inp num" data-rpath="去量化" data-type="num" value="' + esc(r.去量化) + '"></label>'
      + '</div>'
      + '<div class="e-stats">'
      + '<span class="ax">乘算初始底盘(%)　未%<input class="inp num" data-rpath="底盘比例.未来" data-type="num" value="' + esc(pct.未来) + '"> 过%<input class="inp num" data-rpath="底盘比例.过往" data-type="num" value="' + esc(pct.过往) + '"> 现%<input class="inp num" data-rpath="底盘比例.现实" data-type="num" value="' + esc(pct.现实) + '"></span>'
      + '<span class="ax">纪元锚点　年份<input class="inp num" data-rpath="年份" placeholder="留空无" value="' + esc(r.年份) + '"> 对撞值<input class="inp num" data-rpath="对撞值" data-type="num" value="' + esc(r.对撞值) + '"></span>'
      + '</div></div>'
      + '<div class="sec"><div class="sec-t">反差场效与特质联动</div>'
      + '<div class="row"><label>触发特质 <input class="inp" style="width:150px" data-rpath="触发特质" value="' + esc(r.触发特质) + '" placeholder="留空=常驻全局"></label>'
      + PRESET_TRAITS.slice(0, 7).map((tr) => '<button type="button" class="pill' + (r.触发特质 === tr ? ' on' : '') + '" data-act="r-trait" data-ri="' + ri + '" data-trait="' + esc(tr) + '">' + esc(tr) + '</button>').join('')
      + '<label>状态烙印 <input class="inp" style="width:140px" data-rpath="烙印" value="' + esc(r.烙印) + '" placeholder="如：闭环常态"></label></div>'
      + '<textarea class="inp area" data-rpath="场效" rows="3" placeholder="激活时注入本场上下文的一句反差常识法则（只写角色行为/认知反差，不要写数值公式）。"></textarea>'
      + '</div>';

    // 给 textarea 塞入转义后的值
    const bodyWithVal = body.replace('></textarea>', '>' + esc(r.场效) + '</textarea>');
    return '<div class="entry relic-entry' + (open ? '' : ' collapsed') + '" data-ri="' + ri + '">'
      + head + '<div class="e-body">' + bodyWithVal + '</div></div>';
  }

  function renderRelicList() {
    const box = panelDoc && panelDoc.getElementById('w-relic-list');
    if (!box) return;
    box.innerHTML = relicEntries.map((r, ri) => relicEntryHTML(ri, r)).join('')
      || '<div class="empty">还没有自定义奇物：点顶部「＋ 新增奇物」即可设计专属收藏品，战斗结算与行商货架会自动将其纳入候选池。</div>';
  }

  function renderBookPage() {
    const box = panelDoc && panelDoc.getElementById('book-body');
    if (!box) return;
    const target = resolveBook();
    const cached = bookCache && bookCache.entries ? bookCache.entries : null;
    const rows = cached ? cached.map((x) =>
      '<div class="book-row"><b>' + esc(x.char) + '</b><span class="dim">uid ' + esc(x.uid) + ' · 键 ' + esc((x.keys || []).join('/')) + ' · ' + x.len + ' 字</span>'
      + '<button type="button" class="mini del" data-act="book-del-one" data-name="' + esc(x.char) + '">删</button></div>').join('') : '';
    const mine = entries.filter((e) => e && e.name && String(((e.人设 || {}).档案) || '').trim());
    const miss = cached ? mine.filter((e) => !cached.some((x) => x.char === e.name)) : [];
    box.innerHTML = '<div class="row"><b>目标世界书</b><span class="tag">' + esc(target.name || '（未找到）') + '</span><span class="dim">来源：' + esc(target.source) + '</span></div>'
      + '<div class="row"><button type="button" class="mini" data-act="book-list">读取条目清单</button>'
      + '<button type="button" class="mini" data-act="book-write-all">把所有人设写入世界书</button>'
      + '<button type="button" class="mini del" data-act="book-del-all">删除本工坊全部条目</button></div>'
      + (cached === null
        ? '<div class="hint">点「读取条目清单」，看看这本世界书里本工坊写了哪些条目（只认 💡 开头的）。</div>'
        : '<div class="hint">本工坊条目 <b>' + cached.length + '</b> 条：<div>' + (rows || '<span class="dim">（还没有）</span>') + '</div>'
          + (miss.length ? '<div class="bad">这些人设还没写进世界书：' + esc(miss.map((e) => e.name).join('、')) + '</div>' : '') + '</div>')
      + '<div class="hint">写入只碰 💡 开头的条目：写前 / 写后各给整本世界书拍一次字段快照并比对，官方条目有任何变化都会在这里报出来。'
      + '换世界书版本时改脚本开头的 WORLDBOOK_NAME 一处即可。</div>';
  }

  function renderIoPage() {
    const box = panelDoc && panelDoc.getElementById('io-body');
    if (!box) return;
    const selCount = selState.filter(Boolean).length;
    const rSelCount = relicSelState.filter(Boolean).length;
    const opts = entries.map((e, i) => '<option value="' + i + '">' + esc(e.name || ('（未命名 #' + (i + 1) + '）')) + '</option>').join('');
    const prev = ioPreview;
    const rPacks = (prev && prev.relicPacks) ? prev.relicPacks : [];
    const prevHTML = prev ? '<div class="hint">解析结果：角色 <b>' + prev.packs.length + '</b> 名 · 奇物 <b>' + rPacks.length + '</b> 件'
      + (prev.rejected.length ? ' · 跳过 ' + prev.rejected.length + ' 项（' + esc(prev.rejected.slice(0, 4).map((r) => r.reason).join('；')) + '）' : '')
      + '<div>'
      + prev.packs.map((p) => '· [角色] ' + esc(p.name) + '（' + statLine(p) + '）').join('<br>')
      + (prev.packs.length && rPacks.length ? '<br>' : '')
      + rPacks.map((r) => '· [奇物] ' + esc(r.名) + '（' + relicStatLine(r) + '）').join('<br>')
      + '</div></div>' : '';
    box.innerHTML = '<div class="sec"><div class="sec-t">导出</div>'
      + '<div class="row"><select id="io-one">' + (opts || '<option value="">（没有角色）</option>') + '</select>'
      + '<button type="button" class="mini" data-act="export-one">导出选中单个角色</button>'
      + '<button type="button" class="mini" data-act="export-sel">导出已勾选（角色 ' + selCount + ' / 奇物 ' + rSelCount + '）</button>'
      + '<button type="button" class="mini" data-act="export-all">导出全部（角色 ' + entries.length + ' / 奇物 ' + relicEntries.length + '）</button></div>'
      + '<label class="mini-lbl"><input type="checkbox" data-act="io-json-only"' + (ioJsonOnly ? ' checked' : '') + '>只导出 json（不带本地图）</label>'
      + '</div>'
      + '<div class="sec"><div class="sec-t">导入</div>'
      + '<textarea class="inp area" id="io-text" rows="6" placeholder="把别人分享的 json 粘到这里（或在下面选 json / zip 文件）">' + esc(ioText) + '</textarea>'
      + '<div class="row">'
      + '<label class="filebtn">选择 json / zip 文件<input type="file" id="io-file" accept="application/json,.json,.zip,application/zip"></label>'
      + '<button type="button" class="mini" data-act="io-parse">解析粘贴内容</button>'
      + '</div>'
      + '<div class="row"><span class="mini-lbl">同名冲突</span>'
      + segHTML('io.strategy', [
        { key: 'overwrite', label: '覆盖' },
        { key: 'skip', label: '跳过' },
        { key: 'rename', label: '另存为 名字(2)' },
      ], ioStrategy, -1)
      + '<button type="button" class="mini go" data-act="io-apply">确认导入</button></div>'
      + (pendingImages && pendingImages.length ? '<div class="hint">zip 里附带 <b>' + pendingImages.length + '</b> 张本地图，导入时写进酒馆 images。</div>' : '')
      + prevHTML + '</div>';
    const ta = panelDoc.getElementById('io-text');
    if (ta) ta.oninput = () => { ioText = ta.value; };
    const fi = panelDoc.getElementById('io-file');
    if (fi) {
      fi.onchange = () => {
        const f = fi.files && fi.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          const bytes = new Uint8Array(rd.result);
          if (looksLikeZip(bytes)) {
            parseBundle(bytes)
              .then((bundle) => {
                pendingImages = bundle.images.length ? bundle.images : null;
                ioText = bundle.text;
                const t2 = panelDoc.getElementById('io-text');
                if (t2) t2.value = ioText;
                renderIoPage();
                status('已读入 ' + f.name + '（附带 ' + bundle.images.length + ' 张本地图，点「解析粘贴内容」）');
              })
              .catch((err) => status('读 zip 失败：' + (err && err.message ? err.message : err)));
            return;
          }
          pendingImages = null;
          ioText = new TextDecoder().decode(bytes);
          const t = panelDoc.getElementById('io-text');
          if (t) t.value = ioText;
          renderIoPage();
          status('已读入文件：' + f.name + '（再点「解析粘贴内容」）');
        };
        rd.onerror = () => status('读文件失败');
        rd.readAsArrayBuffer(f);
      };
    }
  }

  // ---------------------------------------------------------------- 本地图库页

  function renderLibPage() {
    const box = panelDoc && panelDoc.getElementById('lib-body');
    if (!box) return;
    let html = '<div class="sec"><div class="sec-t">本地图库</div>'
      + '<div class="row"><button type="button" class="mini" data-act="lib-refresh">刷新</button>'
      + '<button type="button" class="mini del" data-act="lib-clean">清理无引用</button>'
      + '<span class="hint">' + esc(LOCAL_IMG_ROOT + LOCAL_IMG_FOLDER) + '</span></div>';
    if (!libList) {
      html += '<div class="hint">点「刷新」读一下这个目录里有什么图。</div>';
    } else if (!libList.length) {
      html += '<div class="empty">还没有本地图。在角色卡里点「📁」选图即可。</div>';
    } else {
      const used = usedLocalImageSet();
      html += '<div class="lib-list">';
      libList.forEach((it) => {
        html += '<div class="lib-row"><img src="' + esc(it.url) + '" alt="" loading="lazy">'
          + '<span class="lib-nm">' + esc(it.name) + '</span>'
          + '<span class="hint">' + (used[it.url] ? '使用中' : '未引用') + '</span>'
          + '<button type="button" class="mini del" data-act="lib-del" data-url="' + esc(it.url) + '">删除</button></div>';
      });
      html += '</div>';
    }
    html += '</div>';
    box.innerHTML = html;
  }

  /** 当前列表里被引用的本地图集合 */
  function usedLocalImageSet() {
    const map = Object.create(null);
    localImageUrlsOf(entries).forEach((u) => { map[u] = 1; });
    return map;
  }

  // ---------------------------------------------------------------- 选图 / 落图

  /** 导出的统一入口：有本地图就打 zip，否则（或勾了"只导出 json"）走老路 */
  async function doExport(list, label, rList) {
    const relics = Array.isArray(rList) ? rList : [];
    if (!list.length && !relics.length) { status('没有可导出的角色或奇物'); return; }
    if (!ioJsonOnly && !(await imageApiReady())) ioJsonOnly = true;
    status('正在打包…');
    const r = await exportEntries(list, label, { bundle: !ioJsonOnly, relics });
    if (r.kind === 'zip') {
      const miss = r.missing && r.missing.length ? '，' + r.missing.length + ' 张图读不到没打进' : '';
      status((r.ok ? '已发起下载：' : '下载被拦住了：') + r.filename + '（角色 ' + r.count + ' / 奇物 ' + (r.relicCount || 0) + '，含本地图' + miss + '）');
      if (!r.ok) await offerFileFallback(r.blob, r.filename);
      return;
    }
    status(r.ok ? '已发起下载：' + r.filename + '（角色 ' + r.count + ' / 奇物 ' + (r.relicCount || 0) + '）' : '下载被拦住了，用下面的复制按钮');
    if (!r.ok) showTextFallback(r.text);
  }

  /** 弹一个"选本地文件 / 从图库选"的小窗；返回 'file' | 'lib' | '' */
  function askImageSource() {
    const d = panelDoc;
    if (!d) return Promise.resolve('');
    return new Promise((resolve) => {
      const wrap = d.createElement('div');
      wrap.className = 'pickmenu';
      wrap.innerHTML = '<div class="pickmenu-box"><h4>这张图从哪来</h4>'
        + '<div class="row"><button type="button" class="mini" data-x="file">从本机选图（会存进酒馆）</button>'
        + '<button type="button" class="mini" data-x="lib">从本地图库挑</button>'
        + '<button type="button" class="mini" data-x="">取消</button></div></div>';
      const done = (v) => {
        try { wrap.remove(); } catch (e) { /* 忽略 */ }
        resolve(v);
      };
      wrap.addEventListener('click', (ev) => {
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-x]') : null;
        if (b) { done(b.getAttribute('data-x') || ''); return; }
        if (ev.target === wrap) done('');
      });
      (d.body || d.documentElement).appendChild(wrap);
    });
  }

  /** 图库多选窗：返回被选中的 url 数组 */
  async function pickFromLibrary(items, multiple) {
    const d = panelDoc;
    if (!d) return [];
    return new Promise((resolve) => {
      const wrap = d.createElement('div');
      wrap.className = 'pickmenu';
      wrap.innerHTML = '<div class="pickmenu-box"><h4>选择本地图（' + items.length + ' 张）</h4>'
        + '<div class="pickmenu-grid">'
        + items.map((it, k) => '<div class="pickmenu-item" data-k="' + k + '"><img src="' + esc(it.url) + '" alt="" loading="lazy" title="' + esc(it.name) + '"></div>').join('')
        + '</div><div class="row"><button type="button" class="mini" data-x="ok">确定</button>'
        + '<button type="button" class="mini" data-x="">取消</button></div></div>';
      const done = (list) => {
        try { wrap.remove(); } catch (e) { /* 忽略 */ }
        resolve(list);
      };
      wrap.addEventListener('click', (ev) => {
        const cell = ev.target && ev.target.closest ? ev.target.closest('.pickmenu-item') : null;
        if (cell) {
          if (!multiple) {
            wrap.querySelectorAll('.pickmenu-item').forEach((n) => n.classList.remove('on'));
            cell.classList.add('on');
            const k = Number(cell.getAttribute('data-k'));
            done([items[k].url]);
            return;
          }
          cell.classList.toggle('on');
          return;
        }
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-x]') : null;
        if (!b) {
          if (ev.target === wrap) done([]);
          return;
        }
        if (b.getAttribute('data-x') !== 'ok') { done([]); return; }
        const picked = [];
        wrap.querySelectorAll('.pickmenu-item.on').forEach((n) => picked.push(items[Number(n.getAttribute('data-k'))].url));
        done(picked);
      });
      (d.body || d.documentElement).appendChild(wrap);
    });
  }

  /** 给一个具体格子选图（file 或 lib → 上传 → 写回 data-path） */
  async function actPickImage(i, path) {
    const e = entries[i];
    if (!e || !path) return;
    if (!(await imageApiReady())) { status('这个酒馆没有本地图接口（版本过旧），只能填图链'); return; }
    const src = await askImageSource();
    if (!src) return;
    let url = '';
    if (src === 'file') {
      const files = await pickImageFiles(false);
      if (!files.length) return;
      status('正在压缩并上传…');
      url = await uploadPickedFile(files[0]);
    } else {
      const items = await listLocalImages();
      if (!items.length) { status('图库里还没有图'); return; }
      const picked = await pickFromLibrary(items, false);
      if (!picked.length) return;
      url = picked[0];
    }
    setPath(e, path, url);
    renderList();
    status('已设为 ' + url);
  }

  /** 批量：多选本机图片，按 儿童/成年/年长 × 自由/侵蚀/活化 顺序填空格 */
  async function actPickBatch(i) {
    const e = entries[i];
    if (!e || !e.name) { status('先给这张卡起个名字再批量选图'); return; }
    if (!(await imageApiReady())) { status('这个酒馆没有本地图接口（版本过旧），只能填图链'); return; }
    const files = await pickImageFiles(true);
    if (!files.length) return;
    status('正在压缩并上传 ' + files.length + ' 张…');
    const urls = [];
    for (const f of files) {
      try { urls.push(await uploadPickedFile(f)); } catch (err) { status('有图没存上：' + (err && err.message ? err.message : err)); }
    }
    if (!urls.length) return;
    let k = 0;
    AGES.forEach((a) => {
      STAGES.forEach((s) => {
        if (k >= urls.length) return;
        const path = '图源.立绘.' + a.key + '.' + s.key;
        if (String(getPath(e, path) || '').trim()) return;   // 已有图不覆盖
        setPath(e, path, urls[k]);
        k++;
      });
    });
    renderList();
    status('已填入 ' + k + ' 格（' + urls.length + ' 张里没用完的可以手动放到 CG）');
  }

  async function actLibRefresh() {
    if (!(await imageApiReady())) { libList = []; renderLibPage(); status('这个酒馆没有本地图接口（版本过旧）'); return; }
    status('读取图库…');
    try {
      libList = await listLocalImages();
      renderLibPage();
      status('图库：' + libList.length + ' 张');
    } catch (e) {
      libList = [];
      renderLibPage();
      status('读图库失败：' + (e && e.message ? e.message : e));
    }
  }

  async function actLibDelete(url) {
    if (!url) return;
    if (!window.confirm('删掉这张本地图？\n\n' + url + '\n\n用到它的角色会变成没有这张图。')) return;
    try {
      await removeLocalImage(url);
      libList = await listLocalImages();
      renderLibPage();
      status('已删除');
    } catch (e) { status('删除失败：' + (e && e.message ? e.message : e)); }
  }

  async function actLibClean() {
    if (!(await imageApiReady())) return;
    try {
      libList = await listLocalImages();
    } catch (e) { status('读图库失败：' + (e && e.message ? e.message : e)); return; }
    const used = usedLocalImageSet();
    const dead = libList.filter((it) => !used[it.url]);
    if (!dead.length) { renderLibPage(); status('没有无引用的图，可以不清'); return; }
    if (!window.confirm('清掉 ' + dead.length + ' 张没有被任何角色引用的本地图？')) return;
    let ok = 0;
    for (const it of dead) {
      try { await removeLocalImage(it.url); ok++; } catch (e) { /* 忽略 */ }
    }
    libList = await listLocalImages();
    renderLibPage();
    status('已清理 ' + ok + ' / ' + dead.length + ' 张');
  }

  /** 下载被拦时的兜底：塞进酒馆 user/files，给一个可点链接 */
  async function offerFileFallback(blob, filename) {
    if (!blob) return;
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const ascii = String(filename || 'workshop.zip').replace(/[^a-zA-Z0-9_.-]+/g, '_').replace(/^_+|_+$/g, '') || 'workshop.zip';
      const out = await apiPost('/api/files/upload', { name: ascii, data: bytesToBase64(bytes) });
      const p = out && (out.path || out.url);
      if (!p) throw new Error('接口没有返回路径');
      const href = String(p).charAt(0) === '/' ? String(p) : '/' + String(p);
      status('下载被拦住了。兜底链接：' + href);
  } catch (e) {
      status('⚠ 兜底链接也失败了：' + (e && e.message ? e.message : e));
    }
  }

  /** 导入完成后扫一遍：哪些本地图本机其实没有（多见于对方只发了 json） */
  async function reportMissingLocalImages() {
    const urls = localImageUrlsOf(entries);
    if (!urls.length) return;
    const f = apiFetch();
    const missing = [];
    for (const u of urls) {
      try {
        const res = await f(u, { credentials: 'same-origin' });
        if (!res || !res.ok) missing.push(u);
      } catch (e) { missing.push(u); }
    }
    if (missing.length) {
      status('⚠ 有 ' + missing.length + ' 张本地图本机没有（对方可能只发了 json）：' + missing.slice(0, 3).join('、') +
        (missing.length > 3 ? ' …' : '') + ' —— 让对方用默认的 zip 导出重发一份即可');
    }
  }

  function renderAll() {
    if (!panelDoc) return;
    panelDoc.querySelectorAll('.w-tab').forEach((t) => t.classList.toggle('on', t.getAttribute('data-tab') === activeTab));
    ['chars', 'relics', 'book', 'io', 'lib'].forEach((k) => {
      const el = panelDoc.getElementById('tab-' + k);
      if (el) el.style.display = (k === activeTab ? '' : 'none');
    });
    if (activeTab === 'chars') renderList();
    else if (activeTab === 'relics') renderRelicList();
    else if (activeTab === 'book') renderBookPage();
    else if (activeTab === 'lib') renderLibPage();
    else renderIoPage();
  }
  function setTab(k) { activeTab = k; renderAll(); }

  // =========================================================================================
  // 面板开关
  // =========================================================================================
  function openPanel() {
    if (panelIframe) return;
    loadEntries();
    panelIframe = document.createElement('iframe');
    panelIframe.style.cssText = [
      'position: fixed', 'top: 0', 'left: 0', 'width: 100vw', 'height: 100vh',
      'height: 100dvh', 'z-index: 999998', 'border: none', 'background-color: rgba(8,12,18,.35)',
    ].join(';');
    panelIframe.setAttribute('script_id', SCRIPT_ID);
    window.parent.document.body.appendChild(panelIframe);
    const doc = panelIframe.contentWindow.document;
    panelDoc = doc;
    const target = resolveBook();
    doc.open();
    doc.write('<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><style>' + CSS + '</style></head><body><div id="w-panel">'
      + '<div class="w-head"><b>创意工坊 · 自定义角色与奇物</b>'
      + '<span class="head-sub">写变量 · 主游戏立即/开局生效 · 同名覆盖内置</span>'
      + '<span class="head-book" title="换世界书请改脚本开头的 WORLDBOOK_NAME">世界书：' + esc(target.name || '（未找到）') + '</span>'
      + '<button type="button" id="w-close">关闭</button></div>'
      + '<div class="w-tabs">'
      + '<button type="button" class="w-tab" data-tab="chars">角色</button>'
      + '<button type="button" class="w-tab" data-tab="relics">奇物</button>'
      + '<button type="button" class="w-tab" data-tab="book">世界书</button>'
      + '<button type="button" class="w-tab" data-tab="io">导入导出</button>'
      + '<button type="button" class="w-tab" data-tab="lib">本地图库</button>'
      + '</div>'
      + '<div class="w-bar"><button type="button" class="big" id="w-add">＋ 新增角色</button>'
      + '<button type="button" class="big" id="w-add-relic">＋ 新增奇物</button>'
      + '<button type="button" class="big gold" id="w-save">保存</button>'
      + '<span class="bar-hint">保存后主游戏若正开着会立即生效（派发 jczl:pool-changed），否则下次开局生效。</span></div>'
      + '<div id="tab-chars" class="tab-pane"><div id="w-list"></div></div>'
      + '<div id="tab-relics" class="tab-pane" style="display:none"><div id="w-relic-list"></div></div>'
      + '<div id="tab-book" class="tab-pane" style="display:none"><div id="book-body"></div></div>'
      + '<div id="tab-io" class="tab-pane" style="display:none"><div id="io-body"></div></div>'
      + '<div id="tab-lib" class="tab-pane" style="display:none"><div id="lib-body"></div></div>'
      + '<div class="w-foot" id="w-status"></div>'
      + '</div></body></html>');
    doc.close();
    bindPanel();
    renderAll();
  }
  function closePanel() {
    if (panelIframe) { panelIframe.remove(); panelIframe = null; panelDoc = null; bookCache = null; }
  }

  // =========================================================================================
  // 面板事件（全部委托；输入用 data-path 通用写回）
  // =========================================================================================
  function status(msg) { const s = panelDoc && panelDoc.getElementById('w-status'); if (s) s.textContent = msg || ''; }

  function bindPanel() {
    const doc = panelDoc;
    if (!doc) return;
    doc.getElementById('w-close').onclick = closePanel;
    doc.getElementById('w-add').onclick = () => {
      entries.push(normalizeEntry({}));
      openState.push(true);
      selState.push(false);
      activeTab = 'chars';
      renderAll();
      status('');
    };
    doc.getElementById('w-add-relic').onclick = () => {
      relicEntries.push(normalizeRelic({}));
      relicOpenState.push(true);
      relicSelState.push(false);
      activeTab = 'relics';
      renderAll();
      status('');
    };
    doc.getElementById('w-save').onclick = () => { status(saveEntries()); renderAll(); };
    doc.querySelectorAll('.w-tab').forEach((t) => { t.onclick = () => setTab(t.getAttribute('data-tab')); });

    const root = doc.getElementById('w-panel');

    // 图片预览：坏链打叉（error 不冒泡 → 用捕获阶段）
    root.addEventListener('error', (ev) => {
      const el = ev.target;
      if (el && el.tagName === 'IMG' && el.classList.contains('prev')) el.classList.add('bad');
    }, true);
    root.addEventListener('load', (ev) => {
      const el = ev.target;
      if (el && el.tagName === 'IMG' && el.classList.contains('prev')) el.classList.remove('bad');
    }, true);

    // ── 输入（文本框 / 数字 / 多行）──
    root.addEventListener('input', (ev) => {
      const el = ev.target;
      if (!el || !el.dataset) return;
      if (el.dataset.rpath) {
        const rcard = el.closest('.relic-entry');
        if (!rcard) return;
        const ri = Number(rcard.dataset.ri);
        const r = relicEntries[ri];
        if (!r) return;
        const rpath = el.dataset.rpath;
        let rv = el.value;
        if (el.dataset.type === 'num') rv = num(rv, 0);
        else if (rpath === '年份') rv = (String(rv).trim() === '' || Number(rv) === 0) ? '' : Math.trunc(num(rv, 0));
        setPath(r, rpath, rv);
        updateRelicStatline(ri);
        if (rpath === '触发特质') {
          rcard.querySelectorAll('[data-act="r-trait"]').forEach((b) => b.classList.toggle('on', b.getAttribute('data-trait') === String(rv).trim()));
        }
        return;
      }
      const path = el.dataset.path;
      if (!path) return;
      const card = el.closest('.entry');
      if (!card) return;
      const i = Number(card.dataset.i);
      const e = entries[i];
      if (!e) return;
      const type = el.dataset.type || '';
      let v = el.value;
      if (type === 'num') v = num(v, 0);
      else if (type === 'list') v = String(v).split(/[,，]/).map((x) => x.trim()).filter(Boolean);
      setPath(e, path, v);

      if (path === 'name') { showSuggest(i); updateStatline(i); }
      else if (path === '特质') {
        updateStatline(i);
        card.querySelectorAll('[data-act="trait-pill"]').forEach((b) => b.classList.toggle('on', (e.特质 || []).indexOf(b.getAttribute('data-trait')) >= 0));
      }
      else if (String(path).indexOf('图源.立绘.') === 0 || String(path).indexOf('CG.') === 0) updatePreview(el, v);
      else if (path === '人设.档案') {
        // 人设正文只存不重绘（重绘会丢焦点），但要立刻把"必填 ✔ / 必填！"与状态行刷新
        updateStatline(i);
        const req = card.querySelector('.req');
        if (req) {
          const okNow = !!String(e.人设.档案 || '').trim();
          req.classList.toggle('ok', okNow);
          req.textContent = okNow ? '必填 ✔' : '必填（没填不能保存）';
        }
      }
    });
    // ── change：只处理"官方 id / 图链"这类需要整卡重画的输入 ──
    root.addEventListener('change', (ev) => {
      const el = ev.target;
      if (!el || !el.dataset) return;
      const path = el.dataset.path;
      if (!path) return;
      const card = el.closest('.entry');
      if (!card) return;
      const i = Number(card.dataset.i);
      const e = entries[i];
      if (!e) return;
      setPath(e, path, el.value);
      if (String(path).indexOf('图源.') === 0) renderList();
    });

    // ── 点击 ──
    root.addEventListener('click', (ev) => {
      const el = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!el) return;
      const act = el.getAttribute('data-act');
      const i = Number(el.getAttribute('data-i'));
      const e = entries[i];
      // 需要"某一条角色"的动作：索引越界（比如刚删完、DOM 还没重绘）就直接忽略，别抛错
      if (!e && ['toggle', 'sel', 'del', 'era-add', 'era-del', 'cg-add', 'cg-del', 'cg-up', 'cg-down',
        'persona-tpl', 'persona-write', 'persona-del', 'pick', 'pickimg', 'pickbatch', 'sw', 'pool', 'trait-pill'].indexOf(act) >= 0) return;

      // 奇物卡片动作
      if (['r-toggle', 'r-sel', 'r-del', 'r-seg', 'r-sw', 'r-trait'].indexOf(act) >= 0) {
        const ri = Number(el.getAttribute('data-ri') != null ? el.getAttribute('data-ri') : (el.closest('.relic-entry') && el.closest('.relic-entry').dataset.ri));
        const r = relicEntries[ri];
        if (!r) return;
        if (act === 'r-toggle') { relicOpenState[ri] = !relicOpenState[ri]; renderRelicList(); return; }
        if (act === 'r-sel') {
          relicSelState[ri] = !relicSelState[ri];
          el.classList.toggle('on', !!relicSelState[ri]);
          el.textContent = relicSelState[ri] ? '✓' : '';
          return;
        }
        if (act === 'r-del') {
          if (!window.confirm('删除奇物「' + (r.名 || '未命名') + '」？')) return;
          relicEntries.splice(ri, 1); relicOpenState.splice(ri, 1); relicSelState.splice(ri, 1);
          renderAll(); status('已从列表移除奇物（记得点保存）');
          return;
        }
        if (act === 'r-seg') {
          const seg = el.closest('.seg');
          const rpath = seg && seg.getAttribute('data-rpath');
          const val = el.getAttribute('data-val');
          if (!rpath) return;
          seg.querySelectorAll('.seg-i').forEach((b) => b.classList.toggle('on', b === el));
          setPath(r, rpath, val);
          updateRelicStatline(ri);
          return;
        }
        if (act === 'r-sw') {
          const rpath = el.getAttribute('data-rpath');
          const now = !getPath(r, rpath);
          setPath(r, rpath, now);
          el.classList.toggle('on', now);
          return;
        }
        if (act === 'r-trait') {
          const tr = String(el.getAttribute('data-trait') || '').trim();
          r.触发特质 = (r.触发特质 === tr) ? '' : tr;
          renderRelicList();
          return;
        }
      }

      if (act === 'trait-pill') {
        const tr = String(el.getAttribute('data-trait') || '').trim();
        if (!tr || !e) return;
        const cur = Array.isArray(e.特质) ? e.特质.slice() : [];
        const idx = cur.indexOf(tr);
        if (idx >= 0) cur.splice(idx, 1); else cur.push(tr);
        e.特质 = cur;
        el.classList.toggle('on', idx < 0);
        const card = panelDoc && panelDoc.querySelector('.entry[data-i="' + i + '"]');
        if (card) {
          const inp = card.querySelector('input[data-path="特质"]');
          if (inp) inp.value = cur.join('，');
        }
        updateStatline(i);
        return;
      }
      const run = (fn) => {
        try {
          const r = fn();
          if (r && typeof r.then === 'function') r.catch((x) => status('出错：' + (x && x.message ? x.message : x)));
        } catch (x) { status('出错：' + (x && x.message ? x.message : x)); }
      };

      // 分段选择器（自绘单选）
      if (act === 'seg') {
        const seg = el.closest('.seg');
        const path = seg && seg.getAttribute('data-path');
        const val = el.getAttribute('data-val');
        if (!path) return;
        seg.querySelectorAll('.seg-i').forEach((b) => b.classList.toggle('on', b === el));
        if (path === 'io.strategy') { ioStrategy = val; return; }      // 导入页的冲突策略
        if (!e) return;
        setPath(e, path, val);
        // 「类型 / 图源模式 / 人设触发方式」会改变整张卡的结构 → 重画；其余就地更新即可（不丢焦点）
        if (path === '类型' || path === '图源.模式' || path === '人设.触发方式') { renderList(); return; }
        updateStatline(i);
        return;
      }
      // 开关（自绘）
      if (act === 'sw') {
        const path = el.getAttribute('data-path');
        if (!path || !e) return;
        const now = !getPath(e, path);
        setPath(e, path, now);
        el.classList.toggle('on', now);
        updateStatline(i);
        return;
      }
      // 池位胶囊（自绘多选）
      if (act === 'pool') {
        if (!e) return;
        const l = el.getAttribute('data-layer');
        const t = el.getAttribute('data-type');
        if (!e.池位[l]) return;
        e.池位[l][t] = !e.池位[l][t];
        el.classList.toggle('on', !!e.池位[l][t]);
        updateStatline(i);
        return;
      }

      if (act === 'toggle') { openState[i] = !openState[i]; renderList(); return; }
      if (act === 'sel') {
        selState[i] = !selState[i];
        el.classList.toggle('on', !!selState[i]);
        el.textContent = selState[i] ? '✓' : '';
        return;
      }
      if (act === 'del') {
        if (!window.confirm('删除「' + ((e && e.name) || '未命名') + '」？只删本地变量里的这条（世界书条目请到「世界书」页删）。')) return;
        entries.splice(i, 1); openState.splice(i, 1); selState.splice(i, 1);
        renderAll(); status('已从列表移除（记得点保存）');
        return;
      }
      if (act === 'era-add') { (entries[i].年代 = entries[i].年代 || []).push([1094, 1108]); renderList(); return; }
      if (act === 'era-del') {
        entries[i].年代.splice(Number(el.getAttribute('data-idx')), 1);
        if (!entries[i].年代.length) entries[i].年代 = [[1094, 1108]];
        renderList(); return;
      }
      if (act === 'cg-add') { const a = el.getAttribute('data-age'); entries[i].CG[a] = (entries[i].CG[a] || []).concat(['']); renderList(); return; }
      if (act === 'cg-del') {
        const a = el.getAttribute('data-age'), k = Number(el.getAttribute('data-idx'));
        entries[i].CG[a].splice(k, 1);
        if (!entries[i].CG[a].length) entries[i].CG[a] = [''];
        renderList(); return;
      }
      if (act === 'cg-up' || act === 'cg-down') {
        const a = el.getAttribute('data-age'), k = Number(el.getAttribute('data-idx'));
        const arr = entries[i].CG[a];
        const j = act === 'cg-up' ? k - 1 : k + 1;
        if (j < 0 || j >= arr.length) return;
        const t = arr[k]; arr[k] = arr[j]; arr[j] = t;
        renderList(); return;
      }
      if (act === 'persona-tpl') { insertPersonaTemplate(i); return; }
      if (act === 'persona-write') {
        const rec = entries[i];
        run(async () => {
          const r = await writePersona(rec.name, rec.人设, isStory(rec));
          status('世界书 ' + r.action + '：' + wbNameOf(rec.name) + ' → ' + r.where + (r.warn ? ' · ' + r.warn : ''));
          renderBookPage();
        });
        return;
      }
      if (act === 'persona-del') {
        const rec = entries[i];
        run(async () => {
          if (!window.confirm('从世界书删除「' + wbNameOf(rec.name) + '」这一条？')) return;
          const r = await removePersona(rec.name);
          status('已删除 ' + (r.removed || []).length + ' 条（' + r.where + '）' + (r.warn ? ' · ' + r.warn : ''));
          renderBookPage();
        });
        return;
      }
      if (act === 'book-list') {
        run(async () => { const r = await listWorkshopEntries(); status('世界书「' + r.target.name + '」：本工坊条目 ' + r.entries.length + ' 条'); renderBookPage(); });
        return;
      }
      if (act === 'book-write-all') {
        run(async () => {
          const mine = entries.filter((x) => x && x.name && String(((x.人设 || {}).档案) || '').trim());
          if (!mine.length) { status('还没有人设可写（先填「人设」区的正文）'); return; }
          const lines = [];
          for (const x of mine) {
            try {
              const r = await writePersona(x.name, x.人设, isStory(x));
              lines.push(x.name + '：' + r.action + (r.warn ? ' · ' + r.warn : ''));
            } catch (err) { lines.push(x.name + '：失败 ' + (err && err.message ? err.message : err)); }
          }
          status('写入完成 → ' + lines.join('；'));
          renderBookPage();
        });
        return;
      }
      if (act === 'book-del-all') {
        run(async () => {
          if (!window.confirm('删除这本世界书里**本工坊写入的全部** 💡 条目？官方条目不会动。')) return;
          const r = await removePersona('');
          status('已删除 ' + (r.removed || []).length + ' 条（' + r.where + '）' + (r.warn ? ' · ' + r.warn : ''));
          renderBookPage();
        });
        return;
      }
      if (act === 'book-del-one') {
        const nm = el.getAttribute('data-name');
        run(async () => { const r = await removePersona(nm); status('已删除 ' + (r.removed || []).length + ' 条'); renderBookPage(); });
        return;
      }
      if (act === 'export-one') {
        const sel = panelDoc.getElementById('io-one');
        const k = sel ? Number(sel.value) : -1;
        if (!entries[k]) { status('没有可导出的角色'); return; }
        run(() => doExport([entries[k]], entries[k].name, []));
        return;
      }
      if (act === 'export-sel') {
        const list = entries.filter((_, k) => selState[k]);
        const rList = relicEntries.filter((_, k) => relicSelState[k]);
        if (!list.length && !rList.length) { status('没有勾选任何角色或奇物（每张卡左上角的小方框）'); return; }
        run(() => doExport(list, '勾选_' + list.length + '角_' + rList.length + '物', rList));
        return;
      }
      if (act === 'export-all') {
        if (!entries.length && !relicEntries.length) { status('没有角色或奇物可导出'); return; }
        run(() => doExport(entries, '全部_' + entries.length + '角_' + relicEntries.length + '物', relicEntries));
        return;
      }
      if (act === 'io-json-only') { ioJsonOnly = Boolean(el.checked); return; }
      if (act === 'pickimg') { run(() => actPickImage(i, el.getAttribute('data-path'))); return; }
      if (act === 'pickbatch') { run(() => actPickBatch(i)); return; }
      if (act === 'lib-refresh') { run(() => actLibRefresh()); return; }
      if (act === 'lib-del') { run(() => actLibDelete(el.getAttribute('data-url'))); return; }
      if (act === 'lib-clean') { run(() => actLibClean()); return; }
      if (act === 'io-parse') {
        const ta = panelDoc.getElementById('io-text');
        ioText = ta ? ta.value : ioText;
        ioPreview = parseImportText(ioText);
        renderIoPage();
        status('解析：角色 ' + ioPreview.packs.length + ' · 奇物 ' + ((ioPreview.relicPacks || []).length) + ' · 跳过 ' + ioPreview.rejected.length);
        return;
      }
      if (act === 'io-apply') {
        if (!ioPreview) { status('先点「解析粘贴内容」看看能读进来什么'); return; }
        const rPacks = ioPreview.relicPacks || [];
        if (!ioPreview.packs.length && !rPacks.length) { status('没有可导入的角色或奇物'); return; }
        run(async () => {
          // 先落图再导入：图到位的瞬间，主游戏/图鉴就能用上它
          if (pendingImages && pendingImages.length) {
            status('正在写入 ' + pendingImages.length + ' 张本地图…');
            const ir = await installBundledImages(pendingImages);
            pendingImages = null;
            status('图片：新增 ' + ir.saved.length + ' · 本机已有 ' + ir.kept.length + ' · 失败 ' + ir.failed.length +
              (ir.failed.length ? '（' + ir.failed[0].url + '：' + ir.failed[0].reason + '）' : ''));
          }
          const rep = applyImport(ioPreview.packs, ioStrategy, rPacks);
          ioPreview = null;
          renumberUiState();
          renderAll();
          status('导入完成：' + rep.map((x) => x.name + '→' + x.action).join('；') + '（记得点保存）');
          await reportMissingLocalImages();
        });
        return;
      }
      if (act === 'pick') {
        const nm = el.getAttribute('data-name');
        if (!nm) return;
        entries[i].name = nm;
        entries[i].图源.模式 = '官方';
        entries[i].图源.官方id = AVATAR_MAP[nm] || '';
        openState[i] = true;
        renderList();
        hideSuggest(i);
        return;
      }
    });

    // 联想条：按下鼠标不夺焦
    root.addEventListener('mousedown', (ev) => {
      const el = ev.target && ev.target.closest ? ev.target.closest('.sug-item') : null;
      if (el) ev.preventDefault();
    });
  }

  /** 导入/删除后把 UI 状态数组对齐 entries。 */
  function renumberUiState() {
    const n = entries.length;
    if (openState.length !== n) openState = entries.map((_, i) => !!openState[i]);
    if (selState.length !== n) selState = entries.map((_, i) => !!selState[i]);
    const rn = relicEntries.length;
    if (relicOpenState.length !== rn) relicOpenState = relicEntries.map((_, i) => !!relicOpenState[i]);
    if (relicSelState.length !== rn) relicSelState = relicEntries.map((_, i) => !!relicSelState[i]);
  }
  function updateStatline(i) {
    const card = panelDoc && panelDoc.querySelector('.entry[data-i="' + i + '"]');
    if (!card) return;
    const st = card.querySelector('.statline');
    if (st) st.innerHTML = statLine(entries[i]);   // statLine 里带 <b>，用 innerHTML
  }
  function updateRelicStatline(ri) {
    const card = panelDoc && panelDoc.querySelector('.relic-entry[data-ri="' + ri + '"]');
    if (!card) return;
    const st = card.querySelector('.statline');
    if (st) st.innerHTML = relicStatLine(relicEntries[ri]);
  }
  function updatePreview(el, v) {
    const card = el.closest('.entry');
    if (!card) return;
    const path = el.dataset.path;
    const img = card.querySelector('img.prev[data-prev="' + path + '"]');
    if (img) { img.classList.remove('bad'); img.src = cleanUrl(v) || ''; }
  }
  function hideSuggest(i) { const b = panelDoc && panelDoc.getElementById('sug-' + i); if (b) { b.innerHTML = ''; b.classList.remove('on'); } }
  function showSuggest(i) {
    const b = panelDoc && panelDoc.getElementById('sug-' + i);
    if (!b) return;
    const q = (entries[i] || {}).name || '';
    if (!q) { b.innerHTML = ''; b.classList.remove('on'); return; }
    const matches = [];
    for (let k = 0; k < AVATAR_NAMES.length && matches.length < 8; k++) { if (fuzzyMatch(q, AVATAR_NAMES[k])) matches.push(AVATAR_NAMES[k]); }
    if (!matches.length) { b.innerHTML = ''; b.classList.remove('on'); return; }
    b.innerHTML = matches.map((n) =>
      '<div class="sug-item" data-act="pick" data-i="' + i + '" data-name="' + esc(n) + '">' + esc(n)
      + '<span class="sug-id">' + esc(AVATAR_MAP[n]) + (FULLBODY_OK.has(n) ? ' · 有立绘' : '') + '</span></div>'
    ).join('');
    b.classList.add('on');
  }
  function insertPersonaTemplate(i) {
    const e = entries[i];
    if (!e) return;
    const nm = e.name || '角色名';
    const tpl = '<' + nm + '>\n角色档案:\n  基本信息:\n    姓名: ' + nm + '\n    性别: ' + (e.性别 || '女') + '\n    身份: \n\n  外貌特征:\n    体型: \n    胸部: \n    发色与发型: \n    面部特征: \n    服装: \n\n  性格与经历:\n    \n\n  对玩家的态度:\n    ';
    e.人设.档案 = tpl;
    renderList();
    const card = panelDoc && panelDoc.querySelector('.entry[data-i="' + i + '"]');
    if (card) { const ta = card.querySelector('textarea[data-path="人设.档案"]'); if (ta) ta.value = tpl; }
    status('已插入档案模板：照世界书里角色条目的写法补完即可');
  }
  function showTextFallback(text) {
    const box = panelDoc && panelDoc.getElementById('io-body');
    if (!box) return;
    const d = panelDoc.createElement('div');
    d.className = 'sec';
    d.innerHTML = '<div class="sec-t">下载被拦住了：复制下面全文，自己存成 .json</div>'
      + '<div class="row"><button type="button" class="mini" data-act="copy-fallback">复制全文</button></div>'
      + '<textarea class="inp area" rows="8" readonly>' + esc(text) + '</textarea>';
    box.appendChild(d);
    const btn = d.querySelector('[data-act="copy-fallback"]');
    if (btn) btn.onclick = async () => { const ok = await copyText(text); status(ok ? '已复制到剪贴板' : '复制失败，请手动全选复制'); };
  }

  // =========================================================================================
  // 按钮注册
  // =========================================================================================
  replaceScriptButtons([
    { name: '自定义干员池', visible: true },
  ]);
  eventOn(getButtonEvent('自定义干员池'), openPanel);
  $(window).on('pagehide', closePanel);

  // =========================================================================================
  // 面板样式
  // =========================================================================================
  const CSS = ''
    + '*{box-sizing:border-box;margin:0;padding:0}'
    + 'html,body{height:100%;background:transparent;font-family:"PingFang SC","Microsoft YaHei",sans-serif;color:#dfe8f5}'
    + '#w-panel{position:fixed;top:3vh;left:50%;transform:translateX(-50%);width:min(1120px,96vw);max-height:94vh;display:flex;flex-direction:column;background:#10161f;border:1px solid rgba(140,160,200,.28);border-radius:12px;box-shadow:0 8px 40px rgba(0,0,0,.5);overflow:hidden}'
    + '.w-head{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(180deg,#182235,#121a28);border-bottom:1px solid rgba(140,160,200,.18);font-size:14px;font-weight:bold}'
    + '.head-sub{font-weight:normal;font-size:12px;color:#8ea0bd}'
    + '.head-book{margin-left:auto;font-weight:normal;font-size:12px;color:#ffd98c;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.w-tabs{display:flex;gap:6px;padding:8px 14px 0;background:#0d131c;border-bottom:1px solid rgba(140,160,200,.14)}'
    + '.w-tab{background:#151d2b;color:#9fb0c8;border:1px solid rgba(140,160,200,.25);border-bottom:none;border-radius:8px 8px 0 0;padding:7px 18px;font-size:13px;cursor:pointer}'
    + '.w-tab.on{background:#1e6bb0;color:#fff;border-color:#2b7fd0}'
    + '.w-bar{display:flex;gap:8px;align-items:center;padding:8px 14px;background:#0d131c;border-bottom:1px solid rgba(140,160,200,.14)}'
    + '.bar-hint{color:#7d8ba3;font-size:11px}'
    + '.tab-pane{flex:1;overflow-y:auto;padding:10px 14px;display:flex;flex-direction:column;gap:10px}'
    + '#w-list,#w-relic-list{display:flex;flex-direction:column;gap:10px}'
    + '.relic-entry{border-color:rgba(215,175,90,.28);background:linear-gradient(180deg,rgba(201,162,75,.07),rgba(21,29,43,1) 46%)}'
    + '.entry{background:#151d2b;border:1px solid rgba(140,160,200,.18);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;font-size:13px}'
    + '.e-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}'
    + '.name-wrap{position:relative;flex:1;min-width:190px}'
    + '.suggest{position:absolute;top:100%;left:0;right:0;z-index:9;background:#1a2334;border:1px solid rgba(140,160,200,.35);border-radius:8px;display:none;max-height:240px;overflow-y:auto}'
    + '.suggest.on{display:block}'
    + '.sug-item{padding:6px 10px;cursor:pointer;display:flex;justify-content:space-between;gap:10px;color:#dfe8f5}'
    + '.sug-item:hover{background:#24324a}'
    + '.sug-id{color:#8ea0bd;font-size:11px}'
    + '.statline{color:#8ea0bd;font-size:11px;max-width:34%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.statline b{color:#ffd98c}'
    + '.entry.collapsed .e-body{display:none}'
    + '.entry.is-story{border-color:rgba(120,200,255,.34);background:linear-gradient(180deg,rgba(30,107,176,.10),rgba(21,29,43,1) 42%)}'
    + '.e-body{display:flex;flex-direction:column;gap:10px}'
    + '.sec{border:1px solid rgba(140,160,200,.14);border-radius:8px;padding:8px 10px;display:flex;flex-direction:column;gap:8px;background:#121a26}'
    + '.sec-t{font-weight:bold;color:#ffd98c;font-size:12px;letter-spacing:.5px}'
    + '.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
    + '.grow{flex:1;min-width:220px}'
    + '.mini-lbl{color:#9fb0c8;font-size:12px}'
    + '.hint{color:#7d8ba3;font-size:11px;line-height:1.6}'
    + '.bad{color:#ff9b9b;font-size:11px}'
    + '.dim{color:#7d8ba3;font-size:11px}'
    + '.tag{color:#8fd0ff;font-size:12px}'
    /* ── 剧情角色横幅 ── */
    + '.banner{border-radius:8px;padding:8px 11px;font-size:12px;line-height:1.75}'
    + '.banner.story{background:rgba(30,107,176,.14);border:1px solid rgba(120,200,255,.30);color:#cfe6ff}'
    + '.banner.story b{color:#8fd0ff}'
    + '.note{color:#9fb0c8;font-size:11px;line-height:1.6;background:#0d131c;border:1px dashed rgba(140,160,200,.25);border-radius:6px;padding:6px 8px}'
    + '.note .quote{color:#ffd98c;font-style:italic}'
    + '.req{color:#ff9b9b;font-size:11px;border:1px solid rgba(220,120,120,.4);border-radius:10px;padding:1px 8px;white-space:nowrap}'
    + '.req.ok{color:#9fd0a0;border-color:rgba(120,220,140,.4)}'
    /* ── 自绘开关 ── */
    + '.sw{display:inline-flex;align-items:center;gap:7px;background:#0d131c;border:1px solid rgba(140,160,200,.3);border-radius:999px;padding:3px 11px 3px 4px;cursor:pointer;color:#9fb0c8;font-size:12px;transition:border-color .15s,color .15s}'
    + '.sw .sw-track{width:30px;height:16px;border-radius:999px;background:#26324a;position:relative;transition:background .18s;flex:none}'
    + '.sw .sw-dot{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#7d8ba3;transition:left .18s,background .18s}'
    + '.sw.on{border-color:rgba(120,200,255,.5);color:#dff0ff}'
    + '.sw.on .sw-track{background:#1e6bb0}'
    + '.sw.on .sw-dot{left:16px;background:#fff}'
    + '.sw.sm{padding:2px 9px 2px 3px}'
    + '.sw.sm .sw-track{width:26px;height:14px}'
    + '.sw.sm .sw-dot{width:10px;height:10px}'
    + '.sw.sm.on .sw-dot{left:14px}'
    /* ── 自绘分段选择 ── */
    + '.seg{display:inline-flex;background:#0d131c;border:1px solid rgba(140,160,200,.3);border-radius:999px;padding:2px;gap:2px}'
    + '.seg-i{background:transparent;border:none;color:#9fb0c8;font-size:12px;padding:4px 12px;border-radius:999px;cursor:pointer;transition:background .15s,color .15s}'
    + '.seg-i:hover{color:#dff0ff}'
    + '.seg-i.on{background:#1e6bb0;color:#fff}'
    /* ── 自绘胶囊多选（池位）── */
    + '.pool-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
    + '.pool-l{color:#8ea0bd;font-size:11px;min-width:52px}'
    + '.pill{background:#0d131c;border:1px solid rgba(140,160,200,.3);color:#9fb0c8;font-size:12px;border-radius:999px;padding:4px 13px;cursor:pointer;transition:background .15s,border-color .15s,color .15s}'
    + '.pill:hover{border-color:rgba(120,200,255,.5);color:#dff0ff}'
    + '.pill.on{background:rgba(30,107,176,.85);border-color:#2b7fd0;color:#fff}'
    /* ── 自绘勾选方块（导出用）── */
    + '.pick{width:22px;height:22px;flex:none;border-radius:6px;border:1px solid rgba(140,160,200,.35);background:#0d131c;color:#fff;font-size:13px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}'
    + '.pick.on{background:#c9a24b;border-color:#e0bb63;color:#1a1405}'
    /* ── 文件选择按钮（原生 input 藏起来）── */
    + '.filebtn{display:inline-flex;align-items:center;gap:6px;background:#2a3a54;color:#dfe8f5;border:1px solid rgba(140,160,200,.3);border-radius:6px;padding:4px 12px;font-size:12px;cursor:pointer;position:relative;overflow:hidden}'
    + '.filebtn input{position:absolute;inset:0;opacity:0;cursor:pointer}'
    + 'table.nine{border-collapse:separate;border-spacing:0;width:100%;table-layout:fixed}'
    + 'table.nine th{font-weight:normal;color:#9fb0c8;font-size:11px;padding:3px 6px;text-align:left}'
    + 'table.nine td{border:1px solid rgba(140,160,200,.14);padding:5px;vertical-align:top;background:#0f1722}'
    + 'table.nine tr:first-child th{border-bottom:1px solid rgba(140,160,200,.14)}'
    + 'table.nine td .inp{width:100%}'
    + '.prev{display:block;max-width:74px;max-height:74px;margin-top:4px;border-radius:4px;background:#0a0f16}'
    + '.prev.bad{outline:1px solid #a33;opacity:.35}'
    + '.thumbs{display:flex;gap:12px;flex-wrap:wrap}'
    + '.thumbs figure{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:#9fb0c8}'
    + '.thumbs figure.off{opacity:.4}'
    + '.thumbs img{max-width:96px;max-height:150px}'
    + '.cg-group{display:flex;flex-direction:column;gap:4px}'
    + '.cg-head{display:flex;align-items:center;gap:8px;color:#9fb0c8;font-size:12px}'
    + '.cg-row{display:flex;align-items:center;gap:6px}'
    + '.cg-no{width:34px;color:#8ea0bd;font-size:11px}'
    + '.cg-row .inp{flex:1}'
    + '.e-stats{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#9fb0c8}'
    + '.ax{display:inline-flex;gap:4px;align-items:center}'
    + '.e-eras{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#9fb0c8}'
    + '.era-line{display:inline-flex;gap:4px;align-items:center}'
    + '.e-alias{display:flex;align-items:center;gap:8px;color:#9fb0c8}'
    + '.inp{background:#0d131c;border:1px solid rgba(140,160,200,.3);color:#e8eef8;border-radius:6px;padding:5px 8px;font-size:13px;min-width:0}'
    + '.inp.name{width:100%}'
    + '.inp.num{width:64px}'
    + '.inp.area{width:100%;font-family:inherit;line-height:1.55;resize:vertical}'
    + 'input[type="text"],input[type="number"]{background:#0d131c;border:1px solid rgba(140,160,200,.3);color:#e8eef8;border-radius:6px;padding:5px 8px;font-size:13px}'
    + 'select{background:#0d131c;border:1px solid rgba(140,160,200,.3);color:#e8eef8;border-radius:6px;padding:5px 8px;font-size:13px}'
    + 'label{display:inline-flex;align-items:center;gap:4px;color:#c6d2e4}'
    + 'button.big{background:#1e6bb0;color:#fff;border:none;border-radius:8px;padding:7px 16px;font-size:13px;cursor:pointer}'
    + 'button.big.gold{background:#c9a24b;color:#1a1405}'
    + 'button.mini{background:#2a3a54;color:#dfe8f5;border:1px solid rgba(140,160,200,.3);border-radius:6px;padding:3px 10px;font-size:12px;cursor:pointer}'
    + 'button.mini.del{background:#5a2a2e;border-color:rgba(220,120,120,.4)}'
    + 'button.mini.tog{min-width:30px;text-align:center;padding:3px 6px}'
    + '#w-close{background:#2a3a54;color:#dfe8f5;border:1px solid rgba(140,160,200,.3);border-radius:8px;padding:5px 14px;cursor:pointer}'
    + '.book-row{display:flex;align-items:center;gap:8px;padding:3px 0;border-bottom:1px dashed rgba(140,160,200,.12)}'
    + '.w-foot{padding:8px 14px;border-top:1px solid rgba(140,160,200,.14);color:#9fd0a0;font-size:12px;min-height:18px;background:#0d131c}'
    + '.empty{color:#7d8ba3;text-align:center;padding:30px 0}'
    + '.cell{display:flex;align-items:center;gap:2px}'
    + 'button.mini.pick{padding:2px 3px;font-size:11px;line-height:1;flex:0 0 auto}'
    + '.pickmenu{position:fixed;inset:0;z-index:10;background:rgba(4,7,11,.72);display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.pickmenu-box{background:#0f1722;border:1px solid rgba(140,160,200,.3);border-radius:10px;padding:14px;width:min(520px,100%);max-height:78vh;display:flex;flex-direction:column;gap:10px}'
    + '.pickmenu-box h4{margin:0;font-size:13px;color:#ffd98c}'
    + '.pickmenu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:6px;overflow:auto}'
    + '.pickmenu-item{position:relative;border:1px solid rgba(140,160,200,.22);border-radius:6px;overflow:hidden;cursor:pointer;background:#0a0f16}'
    + '.pickmenu-item img{display:block;width:100%;height:58px;object-fit:cover}'
    + '.pickmenu-item.on{border-color:#c9a24b;box-shadow:inset 0 0 0 1px #c9a24b}'
    + '.pickmenu-item.on::after{content:"✓";position:absolute;right:2px;top:0;color:#ffd98c;font-size:12px}'
    + '.lib-list{display:flex;flex-direction:column;gap:4px;margin-top:8px;max-height:50vh;overflow:auto}'
    + '.lib-row{display:flex;align-items:center;gap:8px;padding:3px 0;border-bottom:1px dashed rgba(140,160,200,.12)}'
    + '.lib-row img{width:34px;height:44px;object-fit:cover;border-radius:4px;background:#0a0f16}'
    + '.lib-nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:11px ui-monospace,Consolas,monospace;color:#9fb0c8}'
    + '::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:#2a3a54;border-radius:4px}';
});
