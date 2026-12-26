// Damage is applied synchronously by damage(). Only its floating readouts are batched.
const BattleMix=(()=>{
  const areas=Array.from({length:13},()=>({amount:0,age:0,kind:"",x:0,y:0}));
  let pending=0, planning=false, warning=false, lastCall=-1, lastPunch=-1;
  function warn(on){
    if(warning===on)return;
    warning=on;
    game.classList.toggle("mx-danger",on);
  }
  function plan(on){
    if(planning===on)return;
    planning=on;
    game.classList.toggle("mx-plan",on);
  }
  function reset(){
    for(const bin of areas)bin.amount=0;
    pending=0;lastCall=lastPunch=-1;
    game.classList.remove("mx-danger","mx-plan");
    planning=warning=false;
  }
  function placeNumber(p,bossTarget,amount,kind){
    const x=Math.max(65,Math.min(655,p.x));
    const above=p.y-(bossTarget?56:31);
    const y=above<176?(p.aimY??p.y)+(bossTarget?112:86):above;
    const text=amount>=10000 ? (Math.round(amount/100)/10)+"K" : Math.max(1,Math.round(amount));
    FX.num(x,Math.min(688,y),text,kind);
  }
  function note(e,value,kind,src){
    if(FX.lite || !(value>0))return;
    const big=kind==="huge", crit=kind==="crit", special=crit && (e.boss || !compact || (src && Stage.awake(src)));
    if(warning && !e.boss && !big && !special)return;
    if((big || special) && !compact && !planning){
      placeNumber(epos(e),e.boss,value,big?"huge":"crit");
      return;
    }
    // A boss owns its own readout. Neighboring minion hits share a short section of the lane.
    const p=epos(e), idx=e.boss?12:Math.max(0,Math.min(11,Math.floor((((Venue.at(e)%LEN)+LEN)%LEN)*12/LEN)));
    const bin=areas[idx];
    if(!bin.amount){
      pending++;bin.age=0;bin.kind="";
      bin.x=p.x;bin.y=p.y;bin.aimY=p.aimY;
    }
    if(big)bin.kind="huge";
    else if(special && !bin.kind)bin.kind="crit";
    bin.amount+=value;
  }
  function tick(dt){
    if(!pending)return;
    const span=planning ? .39 : dense ? .32 : compact ? .23 : .125;
    for(let i=0;i<areas.length;i++){
      const bin=areas[i];
      if(!bin.amount)continue;
      bin.age+=dt/SPEED;
      if(bin.age<(i===12 ? (compact ? .26 : .155) : span))continue;
      if(!(planning || warning) || i===12 || bin.kind)placeNumber(bin,i===12,bin.amount,bin.kind);
      bin.amount=0;pending--;
    }
  }
  function callout(type){
    const now=performance.now();
    if(type==="ult"){
      if(!planning && !FX.reduced && now-lastPunch>=550){hitstop(dense?20:42);lastPunch=now;}
      return;
    }
    if(type==="boss"){
      spotlight(.51,.12);return;
    }
    if(type==="break"){
      spotlight(.56,.13);return;
    }
    if(type==="awake" && now-lastCall>480){
      spotlight(.32,.29);lastCall=now;
    }
  }
  function soften(){
    return !!(combat && AC && (planning || AC.currentTime<spotlight.until));
  }
  return {reset,plan,warn,note,tick,callout,soften};
})();
