// One break meter per boss wave, including both halves of a split boss.
const Duel=(()=>{
  let state=null;
  const open=()=>!!state && state.left>0;
  const finale=()=>!!state?.last;
  const guard=()=>state?Math.floor(state.meter):0;
  const windowFor=m=>Math.max(m.warn||0,DEVIL?1.6:SPEED>1?1.75:2.15)*SPEED;
  const active=()=>enemies.filter(e=>e.boss && !e.dead);
  const ready=()=>slots.some(s=>s?.r===4 && !(s.stunUntil>GT) && s.units.some(u=>!u.hidden && u.sk<=0));
  const colors={b07:"#ffc563",dealer:"#eea4fc",wheel:"#70e7ff",twins:"#ff8c99",vault:"#a4e4ff",house:"#ffe47c"};
  // Two split bosses can reserve the same tile. Only a stack still at risk gets the red frame.
  function syncTile(i,ignore){
    let reserved=false, threatened=false;
    for(const b of enemies){
      if(b===ignore || b.dead || !b.tele || b.frz!==i)continue;
      reserved=true;
      if(slots[i] && (!b.frzUnit || b.frzUnit===slots[i])){threatened=true;break;}
    }
    const el=slotEls[i];
    el.classList.toggle("dl-still",!!(threatened && (FX.reduced || FX.lite)));
    el.classList.toggle("target",threatened);
    el.classList.toggle("dl-cleared",reserved && !threatened);
    if(threatened)el.querySelector(".dl-landing")?.remove();
  }
  function landed(i){
    const el=slotEls[i];
    if(!slots[i] || el.matches(".target,.vn-card"))return;
    const seal=document.createElement("i");
    seal.className="dl-landing";
    seal.setAttribute("aria-hidden","true");
    if(FX.reduced || FX.lite)seal.classList.add("dl-still");
    el.appendChild(seal);
    setTimeout(()=>seal.remove(),640);
    tone(880,.09,"triangle",.07,1.25);
  }
  // The first warning teaches the drag without intercepting taps.
  let guide=null;
  function hideGuide(owner){
    if(!guide || (owner && guide.owner!==owner))return;
    guide.el.remove();
    $("st-fielded").removeAttribute("data-dl-call");
    $("st-read").removeAttribute("data-dl-call");
    guide=null;
  }
  function guideTile(owner,i){
    if(!state || run.sawRed || !slots[i] || !slots[i].units.some(u=>!u.hidden))return;
    const x=i%6,y=Math.floor(i/6);
    const near=[x<5?i+1:-1,x>0?i-1:-1,i+6,i-6].filter(k=>slotEls[k] && !slotEls[k].matches(".target,.dl-cleared,.vn-card"));
    const dst=near.find(k=>!slots[k])??near[0];
    const el=document.createElement("div");
    el.className="dl-guide b-ko";
    el.setAttribute("role","status");
    const cx=x*91+45.5,cy=y*156+78;
    const anchor=Math.max(124,Math.min(422,cx));
    el.style.left=anchor+"px";
    el.style.top=(cy-80)+"px";
    el.style.setProperty("--dl-pin",cx-anchor+"px");
    el.innerHTML="<span></span>";
    if(dst!=null){
      const dx=(dst%6-x)*91,dy=(Math.floor(dst/6)-y)*156;
      const dest=document.createElement("i");
      dest.style.left=(cx-anchor+dx)+"px";
      dest.style.top=(80+dy)+"px";
      dest.style.setProperty("--dl-rot",Math.atan2(dy,dx)+"rad");
      dest.innerHTML='<svg viewBox="0 0 72 62" aria-hidden="true"><path d="M5 21H33V6L67 31 33 56V41H5Z"/></svg>';
      el.appendChild(dest);
    }
    if(FX.reduced || FX.lite)el.classList.add("dl-still");
    field.appendChild(el);
    guide={el,owner,i,stack:slots[i],dst};
    refreshGuide();
    run.sawRed=true;
    // Give Easy players three seconds at the chosen speed. Leave other modes alone.
    if(owner.mech?.kind==="freeze" && MODE.id==="easy")owner.mT=Math.max(owner.mT,3*SPEED);
  }
  function destination(i){
    if(i==null || !guide || guide.dst!==i || !guide.el.querySelector("i"))return null;
    // Freeze is owned by a casting boss. A rage strike is owned by its marked tile.
    const active=guide.owner===slotEls[guide.i] ? guide.owner.classList.contains("vn-strike") : guide.owner.tele;
    if(!active)return null;
    if(slots[guide.i]!==guide.stack || slotEls[i].matches(".target,.dl-cleared,.vn-card"))return null;
    return guide;
  }
  function refreshGuide(){
    if(!guide)return;
    if(slots[guide.i]!==guide.stack){hideGuide();return;}
    if(slotEls[guide.dst]?.matches(".target,.dl-cleared,.vn-card")){
      guide.el.querySelector("i")?.remove();
      guide.dst=null;
    }
    const action=guide.dst==null ? "drag" : slots[guide.dst] ? "swap" : "tap";
    if(guide.action!==action){
      guide.action=action;
      const cue=action==="tap" ? L("화살표 칸 탭!", "Tap the arrow!")
        : action==="swap" ? L("끌어서 교환!", "Drag to swap!") : L("끌어서 피하세요!", "Drag to dodge!");
      guide.el.querySelector("span").textContent=cue;
      const call=(guide.owner.mech?.kind==="freeze" ? L("빙결! ","Freeze! ") : L("위험! ","Dodge! "))+cue;
      $("st-fielded").dataset.dlCall=call;
      $("st-read").dataset.dlCall=call;
    }
  }
  function reset(b){
    hideGuide();
    state=b ? {meter:0,left:0,last:false,beat:-1}:null;
    $("ebar").classList.remove("dl-final","dl-broken");
    $("arena").classList.remove("dl-final");
    $("dl-cue")?.remove();
  }
  function cue(title,desc){
    if(FX.lite)return;
    $("dl-cue")?.remove();
    const el=document.createElement("div");
    el.id="dl-cue";el.className="b-ko";
    el.innerHTML=`<b>${title}</b><span>${desc}</span>`;
    $("cab").appendChild(el);
    setTimeout(()=>el.remove(),1650);
  }
  function mark(b){
    b.dlTapped=false;
    b.el.classList.add("dl-mark");
  }
  function unmark(b){
    b.el.classList.remove("dl-mark");
  }
  function cancel(b){
    CastStage.forget(b); clearTarget(b);unmark(b);
    b.tele=false;b.frz=-1;b.frzUnit=null;
    b.el.classList.remove("tele");
    if(b.mech)b.mT=b.mech.every;
  }
  function shatter(){
    state.meter=0;state.left=DEVIL?2.2:2.8;
    run.breaks=(run.breaks||0)+1;BattleMix.callout("break");
    Venue.withdraw();
    $("ebar").classList.add("dl-broken");
    let first=true;
    for(const b of active()){
      cancel(b);b.inv=0;
      b.el.classList.remove("inv");b.el.classList.add("dl-dazed");
      const p=epos(b), y=p.aimY??p.y;
      if(!FX.reduced){
        FX.ring(p.x,y,100,colors[b.bid]);FX.burst(p.x,y,"#ffe3a1",dense?5:12);
      }
      if(first){
        FX.label(lx(p.x),Math.max(208,y-42),L("약점 파괴!","BREAK!"),"legendary");
        first=false;
      }
    }
    if(!FX.reduced)hitstop(55);
    UI.hap("heavy");tone(130,.19,"triangle",.21,.43);arp(392,[0,7,12,16],.053,"triangle",.12,.19);
    drawBossClock();
  }
  function gain(amount){
    if(!state || open() || !boss || run.paid || !(amount>0))return;
    state.meter+=amount;
    if(state.meter>=100)shatter();
  }
  function hit(e,amount){
    if(!state || e!==focusE || !(amount>0) || amount>=e.hp || open())return;
    gain(175*amount/(e.max*(e.half?2:1)));
  }
  function dodge(n=1){
    if(!state || !n || open())return;
    run.dodges=(run.dodges||0)+n;
    gain(35*n);
    if(!open()){arp(660,[0,5],.05,"triangle",.08,.11);drawBossClock();}
  }
  function tap(b){
    if(!state || !b.tele || b.dlTapped || open())return false;
    b.dlTapped=true;unmark(b);
    if(focusE!==b)setFocus(b);
    const p=epos(b);
    gain(45);
    if(!open()){
      FX.ring(p.x,p.aimY??p.y,56,"#fff4a7");
      FX.label(lx(p.x),Math.max(210,p.y-50),L("약점 +45","Break +45"),"info");
      UI.hap("medium");tone(780,.12,"triangle",.09,1.45);drawBossClock();
    }
    return true;
  }
  function interrupt(){
    if(!state || open())return;
    const casting=active().filter(b=>b.tele);
    if(!casting.length)return;
    casting.forEach(cancel);
    run.counters=(run.counters||0)+1;
    gain(65);
    if(!open()){
      FX.label(360,270,L("기술 차단!  +65","Cancelled!  +65"),"legendary");
      tone(840,.17,"triangle",.11,.58);drawBossClock();
    }
  }
  function multiplier(e){
    if(!state || !e.boss)return 1;
    if(open())return 1.5;
    return DEVIL && state.last && focusE!==e ? .65 : 1;
  }
  // Bass drum and brushed offbeats follow the boss score (lr_house, 172 BPM).
  function drum(){
    if(!musicOn || NOMUSIC || !AC || document.hidden || duck || stingTimer || track!=="boss" || cur().paused)return;
    const pulse=Math.floor(cur().currentTime*172/60*2);
    if(state.beat===pulse)return;
    state.beat=pulse;
    switch(pulse%8){
      case 0:case 5:tone(118,.14,"sine",.115,.39);break;
      case 2:case 6:noise(.047,.037,4200);tone(232,.08,"triangle",.04,.68);break;
      case 7:noise(.035,.021,6800);break;
    }
  }
  function tick(dt,foes){
    if(!state || !foes.length)return;
    const b=foes[0];
    if(!state.last && (!b.split || b.half) && foes.reduce((s,e)=>s+e.hp,0)<=b.max*(b.half ? .4 : .2)){
      state.last=true;
      cue(L("최후의 20%","LAST 20%"),DEVIL?L("보스를 탭해 방어 약화","Tap the boss to pierce armor"):run.training?L("보스를 탭해 집중 공격","Tap the boss to focus fire"):L("추가 위험 칸 · 영웅을 옮기세요","More red tiles · Move your heroes"));
      $("arena").classList.add("dl-final");$("ebar").classList.add("dl-final");
      for(const e of foes){
        if(e.mech && !e.tele)e.mT=Math.min(e.mT,windowFor(e.mech)+SPEED*.8);
      }
      UI.hap("warning");
      if(!FX.reduced)FX.ring(b.x??epos(b).x,b.aimY??epos(b).y,117,colors[b.bid]);
      if(musicOn && !NOMUSIC)arp(196,[0,3,7,12],.087,"triangle",.08,.17);
      drawBossClock();
    }
    if(state.last)drum();
    if(open()){
      state.left=Math.max(0,state.left-dt);
      if(!open()){
        $("ebar").classList.remove("dl-broken");
        foes.forEach(e=>e.el.classList.remove("dl-dazed"));
        drawBossClock();
      }
    }
  }
  function meter(){
    return `<b class="dl-meter" style="--dl-p:${guard()}%"><span>${L("약점","BREAK")} ${guard()}</span></b>`;
  }
  function row(b){
    if(!state)return "";
    if(open()){
      return `<span class="lr-alert lr-cast dl-open"><b>${L("약점 파괴","BREAK!")}</b>${L("그로기 · 피해 ×1.5","Stunned · ×1.5 damage")}<i>${state.left.toFixed(1)}${L("초","s")}</i></span>`;
    }
    let label;
    const ice=b.tele && b.mech.kind==="freeze" && b.frz>=0;
    if(b.tele){
      if(ice){
        const at=b.frzUnit ? slots.indexOf(b.frzUnit) : -1;
        const moved=at>=0 && at!==b.frz && !slotEls[at].matches(".target,.vn-card");
        if(moved)return `<span class="lr-alert lr-cast dl-read dl-safe">${meter()}<span>${L("안전한 칸으로 이동 완료","Moved off red")}</span><i>${Math.max(0,Math.ceil(b.mT/SPEED))}${L("초","s")}</i></span>`;
        label=guide?.owner===b && destination(guide.dst) && !slots[guide.dst] ? L("화살표 칸 탭 또는 드래그","Tap arrow or drag hero") : L("빨간 칸에서 이동","Move off red");
      }
      else if(!b.dlTapped)label=L("표적 탭 +45","Tap target +45");
      else label=L(...CAST_NAME[b.mech.kind]);
      if(!ice && ready())label+=L(" · 궁극기로 차단"," · Ult to cancel");
    }else if(state.last && DEVIL && focusE!==b){
      label=L("보스를 탭해 방어 약화","Tap boss to pierce armor");
    }else{
      const first=focusE?.boss?L("집중 공격","Focused"):L("보스 탭","Tap boss");
      label=first+" · "+L(...CAST_NAME[b.mech.kind]);
    }
    const seconds=Math.max(0,Math.ceil(b.mT/SPEED));
    return `<span class="lr-alert lr-cast dl-read${b.tele?" urgent":""}">${meter()}<span>${label}</span><i>${seconds}${L("초","s")}</i></span>`;
  }
  return {reset,syncTile,landed,destination,guideTile,hideGuide,refreshGuide,cue,open,finale,guard,windowFor,mark,unmark,hit,dodge,tap,interrupt,multiplier,tick,row,meter};
})();
