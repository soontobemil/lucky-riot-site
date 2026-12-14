// 파도 경계에서 전투에 필요한 값만 보존한다. DOM, 투사체, 효과 큐는 새로 만든다.
const WaveSave = (() => {
  const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>o[k]!=null).map(k=>[k,o[k]]));
  const stats="debutUsed training lesson hits awakened firstAwake lamps legendRank minis bosses fresh charms offered planSeen time maxN dmg totalBoss bossDmg breaks counters dodges spSeen kills merges ults duo trio lost2 lost3 ultHint".split(" ");
  const group="id r aim pinned ct stunUntil crownUntil fanUntil".split(" ");
  const unit="cd sk n ramp".split(" ");
  const foe="type ph s gate dir wave max hp sp reward small scale shield shieldMax vault hT s0 lap frozen stun vuln sour markT".split(" ");
  const copy=o=>JSON.parse(JSON.stringify(o));
  const eligible=()=>!SHOW && !DEVQ && !AUTO && !REHEARSAL && !run.paid && !finale && !window.TUT?.on;
  function store(){
    if(!eligible() || spinning || run.merging || run.waitCharm || $("jp").classList.contains("on") || $("charm").classList.contains("on")) return;
    if(WAVES[waveI].kind==="boss" && (!boss || boss.half)) return;
    const state=pick(run,stats), sets=run.ensembles;
    if(sets) state.ensembles={seen:[...sets.seen],goldWave:sets.goldWave,hexAt:sets.hexAt};
    const board=slots.map(s=>s && {...pick(s,group), units:s.units.map(u=>pick(u,unit))});
    const foes=live().filter(e=>!e.boss).map(e=>pick(e,foe));
    const nests=eggs.map(({i,golden,t})=>({i,golden,t}));
    SAVE.saveBattle(copy({rev:Date.now(),mode:MODE.id,floor:FLOOR_N,daily:DCH?.day,deal:DayPlay.snapshot(),endless:ENDLESS,
      wave:waveI+1, board,foes,nests,state,LV,pullN,bet,tokens,luck,GT,paw,pawOn,speedI,
      spQ,spawnLeft,spawnT,waveT,spawned:Venue.spawned()}));
    run.saveWave=false;
  }
  function queue(){
    if(!eligible()) return;
    run.saveWave=true;
    store();
  }
  function match(){
    if(SHOW || DEVQ || REHEARSAL) return null;
    const b=SAVE.battle();
    if(!b || b.mode!==MODE.id || b.floor!==FLOOR_N || !!b.daily!==!!DCH || b.endless!==ENDLESS) return null;
    if(DCH && (!DayPlay.valid(b.deal) || (DR.common && b.bet!==1) ||
        !b.board.every(s=>!s || DayPlay.member(s.id))))return null;
    const r=b.state;
    if(!r || (r.ensembles && !Array.isArray(r.ensembles.seen)) ||
      (r.firstAwake && !byId[r.firstAwake.id]) || !Array.isArray(r.charms) || !r.charms.every(chOf) || !Array.isArray(r.lamps) || r.lamps.length!==18 ||
      !Array.isArray(r.offered) || !r.hits || !r.dmg || !r.spSeen || !Array.isArray(r.fresh) ||
      ![b.GT,b.tokens,b.pullN,b.waveT,b.spawnT,b.spawnLeft,b.luck,b.LV?.atk,b.LV?.spd,b.LV?.luck,r.time,r.legendRank].every(Number.isFinite) ||
      ![1,2,3].includes(b.bet) || !SPEEDS[b.speedI] ||
      !Array.isArray(b.nests) || !b.nests.every(e=>e && slotEls[e.i] && Number.isFinite(e.t)) ||
      !Array.isArray(b.foes) || !b.foes.every(e=>e && ENE[e.type] && typeof e.hp==="number" && e.max>0) ||
      !Array.isArray(b.spQ) || !b.spQ.every(e=>e && ENE[e.type]) ||
      !b.board.every(s=>!s || (byId[s.id] && GR(s.id)===s.r && Array.isArray(s.units) && s.units.length>0 &&
        s.units.length<=3 && s.units.every(u=>u && Number.isFinite(u.n) && Number.isFinite(u.cd))))) return null;
    return copy(b);
  }
  function restore(b){
    Object.assign(run,pick(b.state,stats));
    if(!Number.isFinite(run.totalBoss))run.totalBoss=Object.values(run.bossDmg||{}).reduce((a,b)=>a+b,0);
    const sets=b.state.ensembles;
    if(sets) run.ensembles={seen:new Set(sets.seen),active:new Set(),goldWave:sets.goldWave,hexAt:sets.hexAt};
    GT=b.GT; infoT=GT-1; tokens=b.tokens; pullN=b.pullN; luck=b.luck; LV=b.LV; bet=b.bet; cost=pullCost();
    paw=b.paw; pawOn=b.pawOn; speedI=b.speedI; SPEED=SPEEDS[speedI];
    $("spd").textContent="×"+SPEED; $("spd").classList.toggle("fast",speedI>0);
    b.board.forEach((s,i)=>{
      if(s) slots[i]={...pick(s,group),units:s.units.map(u=>pick(u,unit))};
      drawSlot(i);
    });
    for(const e of b.nests) eggAt(e.i,e.golden,e.t);
    drawBet(); drawTok(true); costLabel(); drawLuck(); drawPaw(); drawUp(); drawCharms();
    startWave(b.wave-1,true);
    if(!boss){waveT=b.waveT; spawnT=b.spawnT; spawnLeft=b.spawnLeft; spQ=b.spQ; Venue.resumeSpawn(b.spawned);}
    for(const e of b.foes){
      const en=makeEnemy(e.type,{s:e.s,gate:e.gate,dir:e.dir,small:e.small,scale:e.scale,armor:e.vault});
      Object.assign(en,pick(e,foe));
      hpBar(en);
    }
    DayPlay.restore(b.deal);
    checkSyn(); checkAura(); drawAM(); crowd(); updateEnemyBar(); drawInfo();
  }
  return {queue,store,match,restore};
})();
