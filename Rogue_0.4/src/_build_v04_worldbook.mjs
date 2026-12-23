import fs from 'node:fs';
const wb=JSON.parse(fs.readFileSync('worldbook/妓程战略v0.4_实验版.json','utf8'));
let changed=0;
for(const e of Object.values(wb.entries)){
 if(/^节点释义_(作战|紧急作战|险路恶敌|不期而遇)$/.test(e.comment)){
   e.content=e.content.replace(/^  1\. 直接在变量更新中增加：.*$/m,()=>{changed++;return '  1. 战斗奖励由前端离场结算。只记录战败扣血和收服，不给战斗奖励添加源石或精液。';})
     .replace(/^  2\. \*\*收藏品由游戏界面统一分配.*$/m,'  2. 战利品由前端按本层剩余次数发放，不自行增加收藏品或生成战利品选项。');
 }
 if(e.comment==='[InitVar]勿开')e.content=e.content.replace('  $破防档: 0',()=> '  $破防档: 0\n  $出战: []\n  $入战生命: 0').replace("  $基底干员: ''",()=> "  $基底干员: ''\n  $轮换: {层: 0, 战斗: {}}");
}
if(changed!==4)throw Error('战斗条目数量异常 '+changed);
fs.writeFileSync('worldbook/妓程战略v0.4a.json',JSON.stringify(wb,null,2));
