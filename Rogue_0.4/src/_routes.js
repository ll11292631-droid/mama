  // 连线[c][i] 是第 c 列第 i 格的下一列下标；足迹只在离场时写入。
  // 图形层只消费 view() 的节点/边状态，不参与通行判断。
  const Routes = (() => {
    const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
    const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
    const templates=new Map();
    function options(m,n){
      const key=m+'x'+n;
      if(!templates.has(key)){
        const all=[];
        // 只向下、向右、向右下走，上一行的最后一个终点不超过下一行的第一个。
        function walk(i,j,rows){
          const next=rows.map(a=>a.slice());
          next[i].push(j);
          if(i===m-1&&j===n-1)all.push(next);
          if(i+1<m)walk(i+1,j,next);
          if(j+1<n)walk(i,j+1,next);
          if(i+1<m&&j+1<n)walk(i+1,j+1,next);
        }
        walk(0,0,list(m,()=>[]));
        templates.set(key,all);
      }
      return templates.get(key);
    }
    function valid(rows,m,n){
      if(!Array.isArray(rows)||rows.length!==m)return false;
      let last=-1;
      for(const row of rows){
        if(!Array.isArray(row)||!row.length)return false;
        let prev=-1;
        for(const j of row){
          if(!Number.isInteger(j)||j<0||j>=n||j<=prev||j<last||j>last+1)return false;
          prev=last=j;
        }
      }
      return last===n-1;
    }
    function normalize(map){
      const cols=map.每列;
      const c=Math.max(0,Math.min(cols.length-1,(Number(map.解锁列数)||1)-1));
      map.解锁列数=c+1;map.当前列=c;
      const old=map.连线||[], path=map.足迹||[];
      map.连线=list(cols.length-1,i=>{
        const m=cols[i].length,n=cols[i+1].length;
        return valid(old[i],m,n)?old[i]:options(m,n).find(a=>a.every(r=>r.length<=2))||options(m,n)[0];
      });
      // 旧档无足迹：保留已解锁列的选择，不伪造此前走过的路线。
      map.足迹=list(c,i=>Number.isInteger(path[i])&&cols[i][path[i]]?path[i]:-1);
      return map;
    }
    function make(layer,types,edges){
      return normalize({层数:layer,每列:types.map((col,c)=>col.map((type,i)=>({type,id:'L'+layer+'C'+c+'N'+i}))),
        解锁列数:1,连线:edges,足迹:[]});
    }
    function acceptable(types,edges){
      let battles=0, easy=Infinity;
      for(let start=0;start<types[0].length;start++){
        let count=0,min=Infinity,hasFight=false;
        const sequences=new Set();
        function visit(c,i,fights,run,urgent,seq){
          const type=types[c][i], fight=isCombatNodeType(type), alert=type==='紧急作战';
          const k=fights+Number(fight), streak=fight?run+1:0;
          if(streak>3||(urgent&&alert))return false;
          if(fight&&c<types.length-1)hasFight=true;
          if(c===types.length-1){
            if(k===types.length)return false;
            count++;min=Math.min(min,k);battles=Math.max(battles,k);easy=Math.min(easy,k);
            sequences.add(seq);return true;
          }
          return edges[c][i].every(j=>visit(c+1,j,k,streak,alert,seq+'|'+types[c+1][j]));
        }
        if(edges[0][start].length===1&&edges[1][edges[0][start][0]].length===1)return false;
        if(!visit(0,start,0,0,false,'')||count<2||sequences.size<2||min>Math.min(3,types.length-1-Number(types.at(-1)[0]==='诡意行商'))||!hasFight)return false;
      }
      return battles>easy;
    }
    function generate(layer,total,shop,roll){
      if(layer>=HIDDEN_LAYER)return make(layer,list(total,c=>[roll(c)]));
      const shapes=total===4?[[2,3,2,1],[2,2,3,1],[1,2,3,1]]:
        shop>=0?[[2,3,2,1,1],[2,2,3,1,1],[1,3,2,1,1]]:
        [[2,3,3,2,1],[2,3,2,2,1],[3,2,3,2,1],[1,2,3,2,1],[2,2,2,2,1]];
      for(let attempt=0;attempt<96;attempt++){
        const w=pick(shapes);
        const edges=list(total-1,c=>pick(options(w[c],w[c+1])));
        const types=w.map((n,c)=>list(n,()=>c===shop?'诡意行商':roll(c)));
        if(types.some(col=>col.length===3&&new Set(col).size===1))continue;
        if(acceptable(types,edges))return make(layer,types,edges);
      }
      const types=[['作战','不期而遇'],['闲暇娱乐','作战','不期而遇'],['作战','闲暇娱乐']];
      if(total===5)types.push(shop>=0?['诡意行商']:['安全屋']);
      types.push([roll(total-1)]);
      return make(layer,types,[[[0,1],[1,2]],[[0],[0,1],[1]]]);
    }
    function allowed(map,c,i,type){
      if(!map?.每列?.length||!Number.isInteger(i)||c!==map.解锁列数-1||map.每列[c]?.[i]?.type!==type)return false;
      const from=map.足迹[c-1];
      return c===0||from===-1||!!map.连线[c-1]?.[from]?.includes(i);
    }
    function view(map,selected){
      const c=map.解锁列数-1, path=map.足迹;
      const preview=selected?.col===c&&allowed(map,c,selected.idx,selected.type);
      const nodes=map.每列.map(col=>col.map(()=>'missed'));
      const edges=map.连线.map(rows=>rows.map(a=>a.map(()=>'missed')));
      for(let k=0;k<c;k++)if(path[k]>=0)nodes[k][path[k]]='visited';
      map.每列[c].forEach((n,i)=>{
        if(allowed(map,c,i,n.type))nodes[c][i]=!preview?'available':i===selected.idx?'selected':'alternative';
      });
      map.连线.forEach((rows,k)=>rows.forEach((row,i)=>row.forEach((j,t)=>{
        let status='missed';
        if(k<c-1){
          if(path[k]===i&&path[k+1]===j)status='visited';
        }else if(k===c-1){
          if(path[k]===i&&nodes[c][j]!=='alternative')status='available';
        }else if(!['alternative','missed'].includes(nodes[k][i])){
          status=preview?'preview':'future';
          nodes[k+1][j]=status;
        }
        edges[k][i][t]=status;
      })));
      return {nodes,edges};
    }
    return {generate,make,normalize,allowed,view,acceptable,valid};
  })();
