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

// 只替换与表现形式相关的段落。原条目保留，副本沿用触发条件、深度与 MVU 前缀。
const alternate = (uid, content) => {
 const src=wb.entries[uid], id=179+[18,69,70,88].indexOf(uid);
 if(!src || wb.entries[id] || content===src.content || /黑洞|类星体|流光裂隙|裂隙覆面/.test(content))
   throw Error('侵蚀设定未完整转换 '+uid);
 wb.entries[id]={...src,uid:id,displayIndex:id,comment:src.comment+' · 暗示',disable:true,content};
};
alternate(18,wb.entries[18].content
 .replace('类似黑洞吸积盘的亚空间','由层层光带环绕的亚空间')
 .replace('躯体暂时被身下的亚空间黑洞吞没消散；脱离当前节点后在黑洞中重塑修复归队','干员循着耳边的召回信号退出战场，回到亚空间休整；脱离当前节点后恢复归队')
 .replace(/^    侵蚀阶段:.*$/m,'    侵蚀阶段: 新收服的干员仍记得自己的来历。收服时听见的那句指令会留在意识里。每当{{User}}用同样的语调下令，她的视线便停在说话人身上，周围的杂音渐渐远去。她能认出同伴，也会沿用熟悉的战术，唯独把执行这道指令看得比自己的打算更要紧。')
 .replace(/^    活化阶段:.*$/m,'    活化阶段: 晋升后，反复接受的暗示已经成了习惯。她恢复平日的神情和谈吐，会自己衡量局势，甚至驳回不妥的安排。她始终将{{User}}的安危放在心上，也会用自己的方式解释这份偏爱。标本库直接带出的干员从此阶段开始。'));
alternate(69,String.raw`<收服阶段>
  侵蚀阶段:
    起因: 收服时，<User>说过一句简短的话。她记得那句话，也记得当时的语气。
    表现: 眼睛保持原本的颜色。听见那道熟悉的声音，她会在话说到一半时停一下，目光循声移去。等回过神来，手上的动作往往已经走在回答前头。
    例子: 她原本打算追问通行证的来历。听到“带路吧”，她已经伸手扶住了门，才想起来自己还有话要问。
  活化阶段:
    表现: 神态与语气恢复如常。她开始主动揣摩<User>的意图，凭自己的经验决定怎样帮忙。
    例子: 这回她先收起了名单，低声提醒后门换岗的时间。
</收服阶段>
</世界观_id1>`);
alternate(70,String.raw`<收服阶段>
  侵蚀阶段:
    起因: 收服时建立了深层催眠。<User>的声音是唤起指令的锚点，简短明确的命令最有效。
    表现: 视线安静地停在声源处，呼吸逐渐平稳。她能照常执行熟悉的动作。遇到指令没有交代的岔路，会等候下一句指示。
    记忆: 事后她记得沿途所见，回想起自己为什么出发时，最先浮现的是那道声音。
  活化阶段:
    表现: 目光重新灵动起来。她能独立补足命令中的空白，恢复原本的语气、判断和习惯。对<User>的信任已经深入潜意识，成了她作决定时很自然的出发点。
</收服阶段>
</世界观_id1>`);
alternate(88,wb.entries[88].content.replace(/^          - 阶段与收服分支呼应：.*$/m,
 '          - 阶段与收服分支呼应：按当前启用的 <收服阶段> 更新。沿用角色原有五官、瞳色与肤色。侵蚀时记录她对声音和指令的反应，活化时恢复惯常神情与自主判断。沿用既有状态字段。')
 .replace(/^            2\) 侵蚀期.*$/m,'            2) 侵蚀期：保留收服当时的战损服装，直至晋升活化或玩家主动为其更衣。')
 .replace(/^          - 侵蚀阶段：.*$/m,'          - 侵蚀阶段：按当前 <收服阶段> 设定写她听见指令后的选择，沿用本人熟悉的称呼和用词。')
 .replace(/^          - 活化阶段：.*$/m,'          - 活化阶段：恢复完整的判断和情绪表达，按本人性格描写信任与依恋。')
 .replace(/^          2\) 侵蚀期：.*$/m,'          2) 侵蚀期：保留原有态度，遇到与暗示冲突的选择时优先服从指令。')
 .replace(/^          3\) 活化期：.*$/m,'          3) 活化期：把主动照应玩家视作自己的选择，具体态度随双方经历变化。'));
const entries=wb.entries;
entries[126].content=entries[126].content.replace(/^      2\. 表现偏好:.*$/m,
 '      2. 表现偏好: 您对目前的侵蚀表现有什么不满意的地方，或想为这个角色加入哪些个性化设定？');
entries[79].content=entries[79].content.replace('  $本场密文: []\n','').replace('$密文板:\n  持有: []',()=>'$密文板:\n  持有: []\n  符头: []\n  符尾: []\n  待发: []\n  生效: []');
entries[80].content=entries[80].content.replace('</status_current_variables>',()=>String.raw`<%
var seal_info = getvar('stat_data.$密文板', {defaults:{}}) || {};
if ((seal_info.待发||[]).length || (seal_info.生效||[]).length) {
  print('  篡改符箓: '+JSON.stringify({待发:seal_info.待发||[],已触发:seal_info.生效||[]})+'\n');
}
%>
</status_current_variables>`);
entries[178].content=entries[178].content.replaceAll('场效与密文','场效').replaceAll('或【密文·】','').replaceAll('收藏品/密文名称','收藏品名称');
const rule=`
<篡改符箓>
玩家在前端把符头与符尾合成一张符。符头决定时机与对象，符尾决定具体效果。待发只表示已备好，可以拆回。以本轮前端发出的【篡改符箓已触发】及变量中对应的目标和效果为准。每个事件只消耗一张，已触发记录用于保持上下文，同一张符只演一次。
入战只作用于这一战的主目标。晋升只作用于记录点名的那一位。按角色本人的性格、身份和当下动作表现，不限性别。贴额时，一张朱书符纸贴在额前，纸角可随动作轻动。即焚时，符纸随效果化灰。仅执行符尾写明的变化，角色的习惯、身份、身体与原有阶段照旧。无需念出符名、解释规则或提醒玩家使用。
只有记录含“服装”才按指定内容换装，并在该目标的外貌特征.服装描述中保留结果，优先于当次晋升或收服的默认衣装。后续主动更衣照常。其余效果持续至当前场景结束。胜负、破防、晋升和费用由前端另行结算。
</篡改符箓>`;
// 只有触发后才注入叙事要求，空库存或仅备符时不提示模型演出。
entries[80].content+= '<% if ((getvar("stat_data.$密文板.生效",{defaults:[]})||[]).length) { %>'+rule+'<% } %>';
for(const id of [88,182])entries[id].content+='\n篡改符箓由前端管理。待发不执行，已触发只作用于点名对象。若当次触发含服装，建卡、转入编队或晋升时优先将指定衣装写入外貌特征.服装描述。其他符尾不改变衣装。不得写入符箓库存、重复消耗或另行修改数值。';
for(const e of Object.values(wb.entries)){
 if(e.content.includes('黑洞')&&![18,69,70,88].includes(e.uid)) throw Error('请核对新增设定 '+e.comment);
}


fs.writeFileSync('worldbook/妓程战略v0.4a.json',JSON.stringify(wb,null,2));
