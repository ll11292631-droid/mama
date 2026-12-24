// Run from Rogue_0.4 after rebuilding the card. No tavern or network required.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const game=read('index_new.js'), tut=read('tutorial_v2.js');
new Function(game);new Function(tut);
const core=read('src/_talismans.js')+'\n'+read('src/_v04_core_data.js');
// Check portrait routing without fetching any images.
const {variants,pick,mode}=new Function(core+'\nreturn {variants:V04_NOBH_PORTRAIT_MAP,mode:erosionModeIn,pick:(w,r)=>{erosionMode=w.侵蚀无黑洞;return resolveV04NoBhUrl(w,r)}}')();
const on={侵蚀无黑洞:true};
assert.ok(Object.values(variants).flatMap(Object.values).length>=98);
for(const [base,rows] of Object.entries(variants)){
 for(const [bucket,url] of Object.entries(rows)){
  const r={base,bucket,url:'default',suffix:'b'};
  assert.equal(pick(on,r),url);
  assert.equal(pick({},r),'');
  assert.equal(pick(on,{...r,official:true}),'');
  for(const suffix of ['a','c'])assert.equal(pick(on,{...r,suffix}),'');
 }
}
for(const bundle of [game,tut]){
 assert.ok(bundle.includes('id="gal-dialog-toggle"'));
 assert.ok(bundle.includes('2zpqda.webp", "c": "https://cb.wss.moe/ia880q.webp'));
}
const ctx=game.slice(game.indexOf('  function diffCtx('),game.indexOf('\n  }',game.indexOf('  function diffCtx('))+4);
const {settleSeals,sealBag,setSeal,fireSeal,supplySeal,applySpecialty,sorties,arrange,commitSortie,calc,intent,medals,diffCtx}=new Function(`
 const FULL_LAYERS=[1,2,3,4,5],SHORT_LAYERS=[1,3,5],HIDDEN_LAYER=6,PROMOTE_COST_DEFAULT=4,State={},COMBAT_NODE_TYPES=['作战','紧急作战','险路恶敌'];
 const cleanName=String, hasNamed=(b,k)=>!!b[k],eraRanges=()=>[],YOUTH_WEAKNESS_EXEMPT=new Set();
 ${ctx}
 ${core}
 return {settleSeals,sealBag,setSeal,fireSeal,supplySeal,applySpecialty,sorties,arrange,commitSortie,calc:computeV04PoolAndBattle,intent:axisIntent,medals:MEDAL_DB,diffCtx}
`)();
assert.ok(medals.平地摔);
for(const [head,evt] of [['临阵','入战'],['授印','晋升']])for(const tail of ['故交','更衣']){
 const actor={外貌特征:{服装描述:'原装'}};
 const d={$密文板:{符头:[head],符尾:[tail]},玩家资源:{},干员编队:{A:actor},敌方库:{A:actor}};
 assert.ok(setSeal(d,head,tail));
 assert.ok(!setSeal(d,head,tail));
 assert.ok(setSeal(d,head,tail,0));
 assert.ok(setSeal(d,head,tail));
 assert.equal(fireSeal(d,evt,''),'');
 assert.equal(fireSeal(d,evt==='晋升'?'入战':'晋升','A'),'');
 assert.ok(fireSeal(d,evt,'A').includes(tail));
 assert.equal(fireSeal(d,evt,'A'),'');
 assert.equal(actor.外貌特征.服装描述==='原装',tail==='故交');
 assert.equal(d.$密文板.生效.length,1);
}
const late={$密文板:{符头:['临阵','临阵'],符尾:['更衣','故交']},敌方库:{}};
setSeal(late,'临阵','更衣');setSeal(late,'临阵','故交');
fireSeal(late,'入战','B');
assert.equal(late.$密文板.待发.length,1);
settleSeals(late);
late.敌方库.B={};
settleSeals(late);
assert.match(late.敌方库.B.外貌特征.服装描述,/披风/);
late.敌方库.B.外貌特征.服装描述='便装';
settleSeals(late);
assert.equal(late.敌方库.B.外貌特征.服装描述,'便装');
const migrated=sealBag({$密文板:{持有:['旧一','旧二']}});
assert.equal(migrated.符头.length,2);
for(let i=0;i<4;i++)assert.ok(supplySeal(migrated));
assert.equal(supplySeal(migrated),'');

assert.deepEqual([0,1,2,3,4,5,6].map(d=>10-diffCtx(d).hpPenalty),[10,9,8,6,5,5,3]);
assert.equal(intent('旧账 简介：未来轴 · 指定未来',''),'未来');
assert.equal(intent('回忆过去的记忆','现实'),'现实');
const op=q=>({去量化:q,污染:{过往:70,现实:45,未来:45}});
const v={干员编队:{A:op(8),B:op(6),C:op(5),D:op(4)},玩家资源:{核心生命:6,所知:0,精液:20,淫堕源石:0},$难度:{档位:3,分队:'后勤分队'},_探索进程:{$当前层数:1,$基底干员:'A'},$切片:{$入战生命:6,$出战:['A','B','C'],$破防档:2,$nodeData:{type:'作战'}}};
const e={name:'X',量化:9,痴愚:2,污染:{过往:31,现实:45,未来:70}};
assert.equal(intent('想聊聊你的过去和未来吗？',''),'');
assert.equal(intent('我试着改写她的记忆',''),'过往');
assert.equal(intent('我决定拆掉她的武器',''),'现实');
assert.equal(intent('扭转她的命运',''),'未来');
assert.equal(intent('先不改写现实',''),'');
{
 const t=structuredClone(v);
 Object.assign(t.$切片,{$收服基线:['A','B','C','D'],$原定角色:'陈',$交锋轴:'现实',$破防档:0});
 t.干员编队.陈=op(8);
 assert.equal(applySpecialty(t),'陈');
 t.$切片.$交锋轴='未来';
 assert.ok(!applySpecialty(t));
 assert.equal(t.干员编队.陈.专长轴,'现实');
 t._探索进程.$基底干员='陈';
 t.干员编队.星熊={...op(4),协战:true,专长轴:'现实'};
 const stats=()=>calc(t,{enemyOverride:{...e,name:'塔露拉'}});
 const both=stats();
 assert.equal(both.bonds.length,2);
 t.干员编队.陈.专长轴='';
 assert.deepEqual(stats().nodeAxes,both.nodeAxes);
 t.干员编队.星熊.专长轴='';
 assert.equal(stats().nodeAxes.现实+5,both.nodeAxes.现实);
 t.干员编队.陈.专长轴='现实';
 t.干员编队.星熊.协战=false;
 const plain=calc(t,{enemyOverride:e});
 for(const k of ['过往','现实','未来'])assert.equal(plain.nodeAxes[k]+5,stats().nodeAxes[k]);
 t.行动={原定目标:'D'};
 assert.ok(!applySpecialty(t));
}
const battle=(od=false)=>calc(v,{enemyOverride:e,chosenAxis:'过往',overdrive:od}).battle;
assert.equal(battle().breakTier,1);e.污染.过往=30;assert.equal(battle().breakTier,2);
e.污染.过往=55;assert.equal(battle(true).breakTier,1);
e.污染.现实=60;v.$难度.档位=5;assert.equal(battle().breakTier,0);assert.equal(battle(true).breakTier,1);
v.$难度.档位=3;v.干员编队.$meta={};arrange(v,true);
assert.equal(battle().deq,9);
for(let i=1;i<=3;i++){
 const node={节点编号:'L1C'+i,type:'作战'};
 assert.deepEqual(commitSortie(v,node),{stone:2,money:8});
 assert.equal(commitSortie(v,node),undefined);
 assert.equal(sorties(v).left('A'),3-i);
 assert.equal(sorties(v).quota,Math.max(0,2-i));
 arrange(v);
 if(i===1)assert.equal(battle().deq,8.1);
 if(i===2)assert.equal(battle().deq,7.2);
}
assert.equal(v._探索进程.$基底干员,'D');assert.equal(battle().deq,4);
assert.equal(v.干员编队.A.去量化,8);
v._探索进程.$当前层数=2;assert.equal(sorties(v).left('A'),3);
v._探索进程.$当前层数=1;v.$难度.档位=0;assert.equal(sorties(v).rate('A'),1);
v.玩家资源.核心生命=5;assert.deepEqual(commitSortie(v,{节点编号:'L1C4',type:'紧急作战'}),{stone:2,money:6});
v.收藏品={'谢拉格暖炉炭盆':{}};battle();
const wb=JSON.parse(read('worldbook/妓程战略v0.4a.json'));
assert.equal(Object.values(wb.entries).filter(x=>x.content.includes('战斗奖励由前端')).length,4);
const rows=Object.values(wb.entries).map(e=>({name:e.comment,enabled:!e.disable,content:e.content}));
const prior=structuredClone(rows);
assert.equal(mode(rows),false);
assert.equal(mode(rows,true),true);
assert.ok(!rows.some(e=>e.enabled&&/黑洞|类星体|流光裂隙|裂隙覆面|低位压制/.test(e.content)));
assert.equal(rows.filter(e=>e.enabled&&e.name.endsWith(' · 暗示')).length,3);
assert.equal(mode(rows,false),false);
assert.deepEqual(rows,prior);
rows[69].enabled=false;rows[70].enabled=true;
mode(rows,true);
assert.ok(!rows[180].enabled&&rows[181].enabled);
assert.equal(rows.filter(r=>/^创作模式(?: · 暗示)?$/.test(r.name)).length,1);
assert.match(rows[126].content,/目前的侵蚀表现/);
assert.match(rows[80].content,/篡改符箓/);
const fragment=rows[80].content.split('<%').find(x=>x.includes('var seal_info')).split('%>')[0];
let printed='';
new Function('getvar','print',fragment)(()=>late.$密文板,t=>{printed+=t;});
assert.match(printed,/已触发.*目标.*B/);
assert.match(printed,/待发.*故交/);
assert.ok(!rows[126].content.includes('裂隙覆面'));
assert.throws(()=>mode(rows.slice(0,179),true));
const png=fs.readFileSync('card/集批的非线性存在v0.4a.png');
for(const key of ['chara','ccv3']){
 const i=png.indexOf(Buffer.from('tEXt'+key+'\0'));assert.ok(i>0);
 const c=JSON.parse(Buffer.from(png.subarray(i+5+key.length,i+4+png.readUInt32BE(i-4)).toString(),'base64')).data;
 assert.equal(c.character_version,'0.4a');assert.equal(c.extensions.world,'妓程战略v0.4a');
 assert.equal(c.character_book.entries.length,183);
 for(const e of c.character_book.entries){
   const src=wb.entries[e.id];
   assert.equal(e.content,src.content);
   assert.equal(e.enabled,!src.disable);
 }
 const scripts=c.extensions.tavern_helper.scripts;
 for(const [j,code] of [[1,game],[3,read('jczl_workshop.js')],[4,tut]]){
   assert.ok(scripts[j].enabled);assert.ok(scripts[j].content.replaceAll('\r\n','\n')===code);
 }
 assert.equal(scripts[2].enabled,false);
}
console.log('0.4a OK • tiers, rotation, payout, worldbook, chara / ccv3, embedded scripts');

