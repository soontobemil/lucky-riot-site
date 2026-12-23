// 주간 보스의 60초 점수전. 도전에는 티켓, 층 정산, 체크포인트를 쓰지 않는다.
const Raid=(()=>{
  const duration=60, base=50000;
  const initials=()=>RAR.map((_,g)=>HEROES(g)[0].id);
  const score=()=>Math.floor((run.totalBoss||0)+.000001);
  const label=()=>L("주간 보스","Weekly Boss");
  const compact=n=>n<10000?String(n):n<1e6?(n/1000).toFixed(1)+"K":(n/1e6).toFixed(2)+"M";
  function preview(){
    document.body.classList.add("wk-mode");
    $("bTitle").textContent=label();
    $("bSub").textContent=L("60초 도전 · 무료","60s challenge · Free entry");
    $("brief").querySelector(".lab").textContent=L("이번 주 상대","THIS WEEK");
    $("brief").querySelector(".goals").innerHTML=`<span class="got b-ko">${L("보스 피해 누적","Boss damage adds up")}</span><span class="b-ko">${SAVE.supplyText(SHOW.week,L(true,false))}</span>`;
    $("brief").querySelector(".how").outerHTML=`<div class="wk-team">
      <b class="b-ko">${L("시작 영웅","Starting five")}</b>
      <div>${initials().map((id,g)=>`<img style="--g:${RBG(g)}" alt="${NM(byId[id])}" src="${ART(id)}">`).join("")}</div>
      <small>${L("내 명단 · 등급별 첫 영웅","First in each tier of your lineup")}</small></div>`;
    $("start").querySelector(".sh").textContent=L("도전!","GO!");
    $("pConf").querySelector("p").innerHTML=L("이번 60초 기록은 남지 않아요.<br>저장한 일반 전투는 유지돼요.","This attempt won't count.<br>Your saved run stays safe.");
  }
  function begin(){
    run.raidBars=0;run.raidNext=5;run.raidSupply=SAVE.bossSupply(SHOW.week);
    initials().forEach((id,g)=>drawSlot(place(id,g,[1,13,4,16,6][g])));
    checkAura();checkSyn();crowd();drawUp();
    startWave(WAVES.length-1);update();drawInfo();
  }
  function update(){
    const n=score();
    if(run.raidDrawn!==n){
      run.raidDrawn=n;
      $("wave").textContent=compact(n);
      $("wave").setAttribute("aria-label",L("보스 피해 ","Boss damage ")+n);
    }
  }
  function escort(b){
    if(!b || b.dead || EB.n>=20)return;
    const index=run.raidNext/5, pool=FLOOR.enemies || [];
    const type=pool[index%pool.length]||"chip_red";
    const d=Venue.spawn();
    makeEnemy(type,{...d,s:Math.max(0,b.s-76),gate:b.gate,dir:b.dir,hp:380+35*index,reward:2});
  }
  function tick(){
    if(run.time>=run.raidNext && run.raidNext<duration){
      escort(boss);
      const supply=run.raidSupply[run.raidNext/5-1];
      run.raidNext+=5;
      addTokens(supply,{x:360,y:180});
    }
  }
  function refill(en){
    if(run.paid)return;
    const n=++run.raidBars;
    en.max=base*(1+n*.5);en.hp=en.max;hpBar(en);
    const p=epos(en);
    FX.ring(p.x,p.y,95,BOSS_COLOR[en.bid]);FX.sparkle(p.x,p.y,7);
    if(!en.tele)FX.label(360,686,L(`${n}단계 돌파!`,`Bar ${n} cleared!`),"legendary");
    SFX.merge_up();UI.hap("medium");
  }
  function pause(){
    $("pRun").innerHTML=`<img src="${IMG(BOSS[FLOOR.boss].art)}" alt=""><div><b class="b-ko">${label()}</b>
      <small class="b-ko">${L("60초 도전 · ","60s challenge · ")}${NM(BOSS[FLOOR.boss])}</small></div>`;
    $("pStats").innerHTML=`<div><span>${L("남은 시간","Time left")}</span><b>${Math.ceil(bossT)}s</b></div><div><span>${L("현재 피해","Damage")}</span><b>${UI.fmt(score())}</b></div>
      <div><span>${L("토큰","Tokens")}</span><b>${tokens}</b></div>`;
    $("pChar").innerHTML=`<span class="wk-pause">${L("보스의 체력은 계속 차올라요. 경고 표적을 눌러 약점을 깨세요.","The boss refills each health bar. Tap warning targets to break its guard.")}</span>`;
  }
  function settle(won){
    if(!won || DEVQ || AUTO)return;
    run.showResult=SAVE.scoreBoss(score(),SHOW.week);
  }
  const home="home.html?from=battle&showdown=1";
  function prize(s){
    const can=s.goals.find(g=>g.done&&!g.got);
    const g=s.goals.find(g=>!g.done)||s.goals[s.goals.length-1];
    const goal=s.total>=g.n?L("모두 달성","All goals met"):"/ "+UI.fmt(g.n);
    return `<section class="wk-total">
      <div>${L("이번 주 누적 피해","Weekly damage")} <b>${UI.fmt(s.total)} ${goal}</b></div>
      <span><i style="width:${Math.min(100,100*s.total/g.n)}%"></i></span>
      <button type="button" class="b-ko" data-wk-view>${can?L("주간 보상 받으러 가기","View earned prizes"):L("주간 기록 보기","Weekly progress")} ›</button>
      </section>`;
  }
  function end(won){
    const x=run.showResult,s=x?.after||SAVE.showdown(),b=BOSS[FLOOR.boss];
    const heading=x?.record?L("신기록!","New best!"):L("도전 종료","Time's up!");
    const mvp=Object.entries(run.bossDmg||{}).filter(([id])=>!!byId[id]).sort((a,b)=>b[1]-a[1])[0];
    const total=x?prize(s):`<p>${L("도전이 끝났어요. 새 기록은 반영되지 않았어요.","This attempt ended without a new weekly score.")}</p>`;
    $("ecard").innerHTML=`<div class="sign">${BULBS(9)}<span class="sh b-ko">${heading}</span></div>
      <div class="wk-head"><img alt="" src="${IMG(b.art)}"><div>
        <span>${L("60초 보스 피해","60s boss damage")}</span><b>${UI.fmt(score())}</b>
        <small>${L("주간 최고 ","Weekly best ")}${UI.fmt(s.best)}</small>
      </div></div>
      <div class="estats"><div><span>${L("체력 줄 돌파","Bars cleared")}</span><b>${run.raidBars}</b></div>
        <div><span>${L("약점 파괴","Breaks")}</span><b>${run.breaks||0}</b></div>
        <div><span>${L("차단","Cancels")}</span><b>${run.counters||0}</b></div></div>
      ${mvp?`<div class="wk-mvp"><img src="${ART(mvp[0])}" alt="">MVP · ${NM(byId[mvp[0]])}<strong>${UI.fmt(Math.floor(mvp[1]))}</strong></div>`:""}
      ${total}`;
    $("start").querySelector(".sh").textContent=L("다시","AGAIN");
    $("start").classList.remove("tix");$("overlay").classList.add("on");
    if(won && mvp && window.Victory){
      const rig=Victory.make(mvp[0],63);
      Tactics.outfit({id:mvp[0],r:GR(mvp[0])},rig);
      Costume.dress(mvp[0],rig);
      $("ecard").querySelector(".wk-mvp img").replaceWith(rig.el);
      Victory.play(mvp[0],rig,300);
    }
  }
  function receipt(){
    const x=run.showResult;
    if(!x || !x.scored || run.training)return "";
    const won=x.after.goals.some(g=>g.done && !g.got);
    return `<button type="button" class="wk-receipt b-ko" data-wk-view>${L("주간 보스","Weekly Boss")} +${UI.fmt(x.scored)}${won?L(" · 보상 확인"," · View prizes"):""} ›</button>`;
  }
  return {duration,base,home,preview,begin,update,escort,tick,refill,pause,settle,end,receipt};
})();
