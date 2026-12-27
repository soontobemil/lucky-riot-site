// 경고와 보호막은 전투 시계에 묶고, 기술 발동은 실제 대상의 위치를 따라간다.
// 악마 모드의 분열 보스는 각자 남은 시간과 표적이 다르다.
window.CastStage=(()=>{
  const top=96, depth=b=>b.mech.kind==="steal"?1130:624;
  let sheet,ctx,height=0,scaleY,firstRow;
  const actions=new Map();
  const enabled=()=>FX.juice && !FX.lite && !FX.reduced && !!window.BossCast;
  const summonAt=(b,i)=>Math.max(0,b.s-50-i*34);
  function stage(){
    if(!sheet){
      sheet=document.createElement("canvas");sheet.id="mb-casts";
      sheet.setAttribute("aria-hidden","true");
      const k=Math.min(1.5,Math.max(1,window.devicePixelRatio || 1));
      // 기존 전체 캔버스와 같은 픽셀 격자로 맞추고 기술이 닿는 행만 할당한다.
      sheet.width=Math.round(720*k);
      scaleY=Math.round(1280*k)/1280;
      firstRow=Math.floor(top*scaleY);
      sheet.style.top=firstRow/scaleY+"px";
      ctx=sheet.getContext("2d");
      if(ctx)game.appendChild(sheet);
    }
    const rows=Math.ceil((top+height)*scaleY)-firstRow;
    if(sheet.height!==rows){
      sheet.height=rows;
      sheet.style.height=rows/scaleY+"px";
      ctx?.setTransform(sheet.width/720,0,0,scaleY,0,-firstRow);
    }
    return ctx;
  }
  function cue(b,warn){
    if(!enabled())return;
    const p=epos(b), y=p.aimY ?? p.y;
    const edge=actions.get(b)?.edge || (y<255 || (p.x<64 && y<355)?1:-1);
    const a={warn,edge,start:Math.max(b.mT,.01),time:0,targets:[],actors:[]};
    if(warn)b.el.style.setProperty("--mb-alert",p.x>360?"-12%":"112%");
    if(b.mech.kind==="freeze"){
      if(b.frz>=0) a.targets.push(gpos(slotEls[b.frz]));
      a.dodged=!slots[b.frz] || !!(b.frzUnit && slots[b.frz]!==b.frzUnit);
    }else if(b.mech.kind==="steal"){
      a.targets.push(gpos($("tokens").querySelector(".c")));
      a.count=Math.min(tokens,b.mech.n);
    }
    // 분열 보스가 겹치면 마지막 효과가 끝날 때까지 큰 영역을 유지한다.
    height=Math.max(height,depth(b));
    actions.set(b,a);
  }
  function target(b,e){
    const a=actions.get(b);
    if(a && !a.warn && a.actors.length<10)a.actors.push(e);
  }
  function points(b,a,x,y,p){
    const m=b.mech;
    let list=a.targets;
    if(a.warn && m.kind==="freeze" && b.frzUnit && slots[b.frz]!==b.frzUnit)return [];
    if(a.warn && m.kind==="summon"){
      list=Array.from({length:m.n},(_,i)=>{
        const q=pathPt(summonAt(b,i));
        return {x:q.x,y:q.y-22*ENE[m.type].scale};
      });
    }else if(a.warn && m.kind==="haste"){
      list=near(p.x,p.y,m.radius).filter(e=>!e.boss).slice(0,dense?5:10).map(epos);
    }else if(a.actors.length){
      list=a.actors.filter(e=>!e.dead).map(epos);
    }
    return list.map(q=>({x:q.x-x,y:q.y-y}));
  }
  function reset(){
    actions.clear();height=0;
    if(sheet){sheet.remove();sheet=ctx=null;}
  }
  function forget(b){
    if(actions.delete(b) && !actions.size){height=0;if(sheet)sheet.hidden=true;}
  }
  function paint(dt){
    if(!actions.size)return;
    if(!enabled() || !stage()){ reset();return; }
    if(sheet.hidden)sheet.hidden=false;
    ctx.clearRect(0,top-1,720,height+2);
    for(const [b,a] of actions){
      if(b.dead || !b.el.isConnected){forget(b);continue;}
      let phase=a.warn?"warn":"cast";
      a.time+=dt/Math.sqrt(SPEED);
      let t=a.warn ? 1-b.mT/a.start : a.time/.92;
      if(!a.warn && t>=1){
        if(!(b.inv>0)){forget(b);continue;}
        phase="guard";t=1-b.inv/b.mech.sec;
      }
      const p=epos(b),x=p.x,y=p.aimY ?? p.y;
      const opts={targets:points(b,a,x,y,p),edge:a.edge,y,rangeY:p.y-y,radius:b.mech.radius,
        scale:b.scale/2.1*(1-.28*(b.rim||0)),dense,rage:!!b.rage,
        count:a.count,dodged:a.dodged};
      ctx.save();
      // 캔버스 자체가 같은 경계일 때는 픽셀마다 클리핑 마스크를 만들 필요가 없다.
      if(firstRow!==top*scaleY || firstRow+sheet.height!==(top+depth(b))*scaleY){
        ctx.beginPath();ctx.rect(0,top,720,depth(b));ctx.clip();
      }
      ctx.translate(x,y);
      BossCast.draw(ctx,b.bid,phase,Math.max(0,Math.min(1,t)),opts);
      ctx.restore();
    }
  }
  return {cue,target,summonAt,paint,forget,reset};
})();
