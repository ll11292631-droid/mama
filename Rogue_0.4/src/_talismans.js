  // 篡改符箓：在两张表里加词条。表键是存档名，已存档的名字不要改。
  // 同类符头可复用事件。新事件需在对应动作成功处调用 fireSeal。
  const SEAL_HEADS = {
    '临阵': {事件:'入战', 条件:'下次进入战斗节点时，对主目标生效一次'},
    '授印': {事件:'晋升', 条件:'下次晋升时，对首位晋升者生效一次'},
  };
  // 普通符尾只写效果。表现可选「贴额」「即焚」。仅填写服装字段才会改写档案。
  const SEAL_TAILS = {
    '故交': {表现:'贴额', 效果:'目标认定与玩家早已相识，能想起一桩共同经历的小事。原有立场和战斗结果照旧。'},
    '更衣': {表现:'即焚', 效果:'符纸化作衣上的朱纹，目标换上指定装束。', 服装:'月白短披风，衣襟以朱砂绘符的纸扣系住。'},
  };

  // 沿用旧存档容器。旧板按数量折为散件，读取和预览时不掷骰。
  function sealBag(v){
    const old=v.$密文板||{}, heads=Object.keys(SEAL_HEADS), tails=Object.keys(SEAL_TAILS);
    const bag={持有:[],离场计数:Number(old.离场计数)||0,符头:[...(old.符头||[])],符尾:[...(old.符尾||[])],
      待发:[...(old.待发||[])],生效:[...(old.生效||[])]};
    (old.持有||[]).forEach((_,i)=>{
      if(sealCount(bag)<6){bag.符头.push(heads[i%heads.length]);bag.符尾.push(tails[i%tails.length]);}
    });
    return bag;
  }
  function starterSeals(){
    return {...sealBag({}),符头:Object.keys(SEAL_HEADS).slice(0,2),符尾:Object.keys(SEAL_TAILS).slice(0,2)};
  }
  function sealCount(b){return b.待发.length+Math.min(b.符头.length,b.符尾.length);}
  function supplySeal(b){
    if(sealCount(b)>=6)return '';
    const draw=table=>{const keys=Object.keys(table);return keys[Math.floor(Math.random()*keys.length)];};
    const h=draw(SEAL_HEADS), t=draw(SEAL_TAILS);
    b.符头.push(h);b.符尾.push(t);
    return '符头「'+h+'」、符尾「'+t+'」';
  }
  function joinSeal(h,t){
    const head=SEAL_HEADS[h], tail=SEAL_TAILS[t];
    if(!head||!tail)return null;
    return {符头:h,符尾:t,...head,...tail,表现:tail.表现||'贴额'};
  }
  function setSeal(d,h,t,undo=-1){
    const b=sealBag(d);
    if(undo>=0){
      const s=b.待发[undo];
      if(!s||s.符头!==h||s.符尾!==t)return false;
      b.待发.splice(undo,1);b.符头.push(h);b.符尾.push(t);
    }else{
      const s=joinSeal(h,t),i=b.符头.indexOf(h),j=b.符尾.indexOf(t);
      if(!s||i<0||j<0||b.待发.length>=maxCipherSlots(d))return false;
      b.符头.splice(i,1);b.符尾.splice(j,1);b.待发.push(s);
    }
    d.$密文板=b;return true;
  }
  function sealText(s){
    return s.符头+'·'+s.符尾+'　'+s.条件+'。'+s.效果+(s.服装?' '+s.服装:'');
  }
  function fireSeal(d,event,target){
    if(!target)return '';
    const b=sealBag(d),i=b.待发.findIndex(s=>s.事件===event);
    if(i<0)return '';
    const s={...b.待发.splice(i,1)[0],目标:target};
    b.生效.push(s);d.$密文板=b;
    const rec=(event==='晋升'?d.干员编队:d.敌方库)?.[target];
    if(s.服装&&rec)rec.外貌特征={...rec.外貌特征,服装描述:s.服装};
    const refund=maxCipherSlots(d)===3;
    if(refund)d.玩家资源.精液=(Number(d.玩家资源.精液)||0)+4;
    return '\n【篡改符箓已触发】'+target+' · '+s.符头+'·'+s.符尾+'（'+s.表现+'）'+s.效果+(s.服装?' 指定服装：'+s.服装:'')
      +' 已消耗，按本次效果描写一次。'+(refund?'行政规训已返还4精液。':'');
  }

  // 敌方卡常在第一条回复后才建好。只在首次落档时校正，后续主动换装照常。
  function settleSeals(d){
    for(const s of d.$密文板?.生效||[]){
      if(s.落档)continue;
      const rec=(s.事件==='入战'&&d.敌方库?.[s.目标])||d.干员编队?.[s.目标];
      if(!rec)continue;
      if(s.服装)rec.外貌特征={...rec.外貌特征,服装描述:s.服装};
      s.落档='已记录';
    }
  }
