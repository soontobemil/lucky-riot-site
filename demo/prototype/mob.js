// 같은 몹은 한 장을 공유한다. 보행은 전진 거리에 맞추고 피격, 퇴장은 해당 셀만 재생한다.
window.Mob = (()=>{
  const stride={chip_red:59,chip_blue:64,card:80,roulette_ball:72,dice:55,pip:42,
    drone:106,lucky_chip:81,thief:78,medic:63,gold_chip:74};
  const positions=Array.from({length:28},(_,i)=>((i%7)/6*100)+"% "+(Math.floor(i/7)/3*100)+"%");
  function frames(from,count){
    return Array.from({length:count+1},(_,i)=>({
      backgroundPosition:positions[from+Math.min(i,count-1)],offset:i/count,easing:"steps(1,end)"
    }));
  }
  const hit=frames(12,6), death=frames(18,10);
  const sheet=id=>"art/move-"+id+".webp";
  const key=(id,small)=>id==="dice" && small ? "pip" : id;
  function body(id,small=false){
    const name=key(id,small);
    return `<span class="mb-body" data-mob="${name}" aria-hidden="true"><i class="mb-cel" style="background-image:url('${sheet(name)}')"></i></span>`;
  }
  // 혼잡한 길에서는 보행과 체력 막대를 한 장에 그린다. 특수 상태, 피격과 퇴장에는 원래 개체를 사용한다.
  let lane,pen,active=false,failed=false,scale=1,now=0;
  function batch(host,use){
    active=false;
    if(lane && !use && !lane.hidden)lane.hidden=true;
    if(!use || failed)return;
    if(!lane){
      lane=document.createElement("canvas");
      pen=lane.getContext("2d");
      if(!pen){lane=null;failed=true;return;}
      lane.className="mb-lane";
      lane.setAttribute("aria-hidden","true");
      lane.style.cssText="position:absolute;left:0;top:50px;width:720px;height:680px;pointer-events:none;z-index:6";
      host.appendChild(lane);
      scale=Math.min(1.5,Math.max(.75,(devicePixelRatio||1)*(window.__VS||1)));
      lane.width=Math.ceil(720*scale);lane.height=Math.ceil(680*scale);
    }
    now=performance.now();
    if(lane.hidden)lane.hidden=false;
    pen.setTransform(scale,0,0,scale,0,-50*scale);
    pen.clearRect(0,50,720,680);
    pen.fillStyle="#28132457";
    active=true;
  }
  function reveal(en){
    if(!en.batched)return;
    en.batched=false;
    en.el.style.display="";
    en.el.style.translate=en.laneX+"px "+en.laneY+"px";
    en._drawX=en._drawY=null;
    en.cell=-1;
    if(en.hitUntil){
      const remaining=en.hitUntil-performance.now();
      if(!en.dead && remaining>0)playHit(en,en.hitMs,en.hitMs-remaining);
      en.hitUntil=0;
    }
  }
  function cell(en,distance,dense){
    const phase=distance/stride[en.mobId || en.cel.parentNode.dataset.mob]+en.ph;
    return Math.floor((phase-Math.floor(phase))*(dense?6:12))*(dense?2:1);
  }
  function paint(en,q){
    if(active && (en.el.className==="enemy" || en.el.className==="enemy dmg") && !en.spc && !en.shield && en.scale<=1.2 &&
        !(en.frozen>0) && en.stun<=0 && en.hp>0 && !en.reaction && !FX.lite && !FX.reduced){
      const img=en.sprite ||= PRE.image(sheet(en.mobId));
      if(img?.complete && img.naturalWidth && img.naturalHeight){
        const hurt=en.hitUntil>now;
        const frame=hurt?12+Math.min(5,Math.floor(Math.max(0,now-en.flinched)*6/en.hitMs)):cell(en,en.s,false);
        const w=img.naturalWidth/7,h=img.naturalHeight/4;
        const k=en.scale, size=83.2*k, x=q.x, y=q.y-22*k;
        const right=Math.abs(q.x-(en.x??q.x))>.01 ? q.x>en.x : en.right;
        pen.beginPath();pen.ellipse(x,q.y+6.8*k,23.04*k,4.48*k,0,0,Math.PI*2);pen.fill();
        if(right){pen.save();pen.translate(2*x,0);pen.scale(-1,1);}
        pen.drawImage(img,frame%7*w,Math.floor(frame/7)*h,w,h,x-size/2,y-size/2,size,size);
        if(right)pen.restore();
        if(en.hp<en.max){
          const left=x-32*k+4,top=q.y-54*k-13,ratio=en.hp/en.max;
          const fill=(64*k-14)*ratio;
          pen.fillStyle="#21171a"; pen.fillRect(left,top,64*k-8,12);
          pen.fillStyle=ratio>.5?"#5aa64a":ratio>.25?"#e0a83c":"#d0432e";
          pen.fillRect(left+3,top+3,fill,6);
          pen.fillStyle=ratio>.5?"#a8e07e":ratio>.25?"#ffe08a":"#ff9c7c";
          pen.fillRect(left+3,top+3,fill,3);
          pen.fillStyle="#28132457";
        }
        if(!en.batched){en.batched=true;en.el.style.display="none";}
        en.laneX=q.x;en.laneY=q.y;
        return true;
      }
    }
    reveal(en);
    return false;
  }
  function walk(en,distance,dense=false){
    if(!en.cel || en.dead || FX.lite || FX.reduced) return;
    if(en.batched)return;
    const frame=cell(en,distance,dense);
    if(en.cell===frame) return;
    en.cell=frame; en.cel.style.backgroundPosition=positions[frame];
  }
  function recoil(en,strong=false,dense=false){
    if(!en.cel || en.dead || !FX.juice || FX.lite || FX.reduced) return;
    const now=performance.now();
    if(now-(en.flinched ?? -1000)<(dense?310:strong?130:180))return;
    en.flinched=now;
    // 같은 여섯 프레임을 보행 레이어에서 재생해 피격마다 DOM을 숨기고 다시 띄우는 비용을 피한다.
    if(dense && en.batched){
      en.hitMs=strong?255:190;
      en.hitUntil=now+en.hitMs;
      return;
    }
    reveal(en);
    playHit(en,strong?255:190);
  }
  function playHit(en,duration,elapsed=0){
    en.reaction?.cancel();
    const clip=en.reaction=en.cel.animate(hit,{duration});
    if(elapsed)clip.currentTime=elapsed;
    clip.onfinish=()=>{if(en.reaction===clip)en.reaction=null;};
  }
  function exit(en){
    reveal(en);
    en.reaction?.cancel();
    en.el.classList.add("mb-out");
    if(!en.cel || FX.lite || !FX.juice || FX.reduced){
      if(!FX.lite) en.el.animate([{opacity:1},{opacity:0}],{duration:120,fill:"forwards"});
      return 125;
    }
    const duration=en.trait==="mini"?660:en.small?375:495;
    en.cel.animate(death,{duration,fill:"forwards"});
    en.el.animate([{opacity:1,scale:1},{opacity:1,scale:1.18,offset:.44},
      {opacity:1,scale:1.2,offset:.72},{opacity:0,scale:1.25}],{duration,fill:"forwards"});
    return duration+15;
  }
  return {body,sheet,walk,recoil,exit,batch,paint};
})();
