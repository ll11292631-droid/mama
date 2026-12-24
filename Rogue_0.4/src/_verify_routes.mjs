import fs from 'node:fs';
import assert from 'node:assert/strict';
const game=fs.readFileSync(process.argv[2]||'index_new.js','utf8');
const methods=game.slice(game.indexOf('    _randomNodeType(colIndex, layer, totalCols) {'),game.indexOf('    _nodeColor(t',game.indexOf('    _randomNodeType(colIndex, layer, totalCols) {')));
const code=game.slice(game.indexOf('  const Routes ='),game.indexOf('  function isCombatNodeType(t)'));
let seed=42701;
const rng=Object.create(Math);
rng.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const [R,roll]=new Function('Math',`const HIDDEN_LAYER=6,HIDDEN_MAP_SEQUENCE=['紧急作战','诡意行商','不期而遇','险路恶敌'];
const isCombatNodeType=t=>['作战','紧急作战','险路恶敌'].includes(t);
${code}
return [Routes,({${methods}})._randomNodeType];`)(rng);
const battle=t=>['作战','紧急作战','险路恶敌'].includes(t);
let total=0,starts=0,four=0;
for(const [l,shop] of [[1,-1],[2,-1],[3,-1],[4,-1],[5,-1],[5,3],[6,-1]]){
 const len=l===1||l===6?4:5;
 for(let round=0;round<2000;round++){
  const map=R.generate(l,len,shop,c=>roll(c,l,len));
  total++;
  const {每列:cols,连线:edges}=map;
  assert.equal(cols.length,len);
  assert.equal(cols.at(-1)[0].type,roll(len-1,l,len));
  if(shop>=0)assert.deepEqual(cols[shop].map(n=>n.type),['诡意行商']);
  if(l===6)assert.ok(cols.every(a=>a.length===1));
  edges.forEach((rows,c)=>{
    assert.equal(rows.length,cols[c].length);
    assert.deepEqual([...new Set(rows.flat())],cols[c+1].map((n,j)=>j));
    rows.forEach((row,i)=>{
      assert.ok(row.length);
      if(i)assert.ok(Math.max(...rows[i-1])<=Math.min(...row));
    });
  });
  if(l===6)continue;
  for(let start=0;start<cols[0].length;start++){
    starts++;
    const paths=[];
    function visit(c,i,seq){
      seq=seq.concat(cols[c][i].type);
      if(c+1===len){paths.push(seq);return;}
      for(const j of edges[c][i])visit(c+1,j,seq);
    }
    visit(0,start,[]);
    const cost=paths.map(xs=>xs.filter(battle).length);
    assert.ok(new Set(paths.map(xs=>xs.join('/'))).size>=2);
    assert.ok(Math.min(...cost)<=3&&Math.max(...cost)<len);
    assert.ok(paths.some(a=>a.slice(0,-1).some(t=>!battle(t))));
    assert.ok(!paths.some(a=>a.map(t=>+battle(t)).join('').includes('1111')));
    if(cost.includes(4))four++;
    const step=structuredClone(map);
    const preview=R.view(step,{col:0,idx:start,type:cols[0][start].type});
    step.解锁列数=2;step.足迹=[start];R.normalize(step);
    cols[1].forEach((node,j)=>{
      const accessible=edges[0][start].includes(j);
      assert.equal(R.allowed(step,1,j,node.type),accessible);
      assert.equal(preview.nodes[1][j]==='preview',accessible);
    });
  }
 }
}
assert.ok(four);
const legacy=R.normalize({每列:[[{type:'作战'}],[{type:'作战'},{type:'安全屋'}]],解锁列数:2});
assert.ok(R.allowed(legacy,1,1,'安全屋'));
console.log({total,starts,four});
