# Rogue 0.4a · 轮换版

本分支为 exp/rogue-0.4a。推荐使用 [0.4a 完整角色卡](card/集批的非线性存在v0.4a.png)，在已有酒馆助手、MVU 和世界书模板环境中开启新聊天。脚本菜单里的「打开新手教程」可以练习选路、合符和选轴。「打开集成战略」进入游戏，首页左下角显示 0.4a。

卡内已启用本地版、教程、工坊和 MVU 脚本。在线脚本默认关闭，勿同时开两份本体。如需单独导入世界书，请使用 [0.4a 世界书](worldbook/妓程战略v0.4a.json)。同目录旧版带「实验版」字样的文件只用作构建输入。

## 本版改动

- 点击起点预览后续路线，确认出发后只能沿箭头前进。普通层每个起点至少有两条不同的路线，其中至少一条至多打三场。隐藏层保留固定顺序。

- 难度 0 不疲劳，仍会失败。新增一枚蚀刻章。其余难度主战和协战共享个人出击次数，换层恢复。
- 出战编组支持按状态重排、耗尽补位和首领战前提醒。仅出战者贡献基础战力。
- 图鉴保留初见、弱点、完整情报三档。完整情报下，战术栏按选择的轴分别试算强袭和胜负。
- 每层前两场作战和首领提供常驻奇物。战斗收益由前端离场发放，世界书负责收服和战败扣血。
- 工坊指向独立世界书。请使用新卡新聊天，勿直接将脚本替换进旧版存档。

## 本地构建

在本目录按顺序运行以下命令，使用 Node.js 24。无需访问本机酒馆或安装额外依赖。

    node src/_build_v04_game.mjs
    node src/_build_tutorial_v2.mjs
    node src/_build_v04_worldbook.mjs
    node src/_build_v04_card.mjs
    node src/_verify_v04_all.mjs
    node src/_verify_routes.mjs

地图生成和可达性计算在 `src/_routes.js`。游戏构建时将它与符箓、数值及界面模块一起合入 `src/_game_shell.js`。教程内容在 `src/_tutorial_v2_content.js`。

## 路线显示接口

`$地图状态.连线[c][i]` 保存从第 c 列第 i 格能去的下一列下标，`足迹[c]` 保存离场时实际选择的下标，旧档未知值为 -1。下标从 0 开始。旧档原有节点和当前列保留，新生成的楼层才应用整层路线验收。

`Routes.view(map, selection)` 计算显示状态。节点和 SVG 路径都通过 `data-route` 标记状态，路径另有 `data-from` 和 `data-to`（列号:行号）。状态包括 visited、available、selected、alternative、future、preview、missed。后续换肤可调整 CSS 或替换 `_drawMapLinks` 的绘制部分，保留 `Routes.allowed` 的通行校验。
