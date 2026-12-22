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
  function walk(en,distance,dense=false){
    if(!en.cel || en.dead || FX.lite || FX.reduced) return;
    const k=en.mobId || en.cel.parentNode.dataset.mob;
    const phase=distance/stride[k]+en.ph;
    const frame=Math.floor((phase-Math.floor(phase))*(dense?6:12))*(dense?2:1);
    if(en.cell===frame) return;
    en.cell=frame; en.cel.style.backgroundPosition=positions[frame];
  }
  function recoil(en,strong=false,dense=false){
    if(!en.cel || en.dead || !FX.juice || FX.lite || FX.reduced) return;
    const now=performance.now();
    if(now-(en.flinched ?? -1000)<(dense?310:strong?130:180))return;
    en.flinched=now;
    en.reaction?.cancel();
    en.reaction=en.cel.animate(hit,{duration:strong?255:190});
  }
  function exit(en){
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
  return {body,sheet,walk,recoil,exit};
})();
