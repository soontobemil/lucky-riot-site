// 층 선택 화면과 전투가 같은 규칙 문구를 사용한다. 이동 거리(s)와 길 위의 좌표는 분리한다.
const Venue = (() => {
  function rule(n) {
    switch (n) {
      case 1: return L("한 입구에서 시계 방향으로", "One gate · Clockwise");
      case 2: return L("빨간 카드가 뜨면 3초 안에 이동", "Red card · Move within 3s");
      case 3: return L("매 파도 황금 구간 피해 +20%", "Rotating gold lane · +20% DMG");
      case 4: return L("매 파도 입구와 방향이 바뀜", "New gate & turn each wave");
      case 5: return L("금고 방패를 깨면 토큰 +2", "Crack gold shields · +2 tokens");
      case 6: return L("두 입구에서 양방향으로 등장", "Two gates · Opposite directions");
    }
  }
  let count=0, gate=0, dir=1, gold=null, card=-1, dealt=false;
  const at = (e, ahead=0) => (e.gate || 0) + (e.dir || 1) * (e.s + ahead);
  const delta = (a,b) => (((a-b)%LEN)+1.5*LEN)%LEN - LEN/2;
  function sign(el, s, direction) {
    const p=pathPt(s), next=pathPt(s+direction*20);
    el.style.translate=(p.x-P.x0)+"px "+(p.y-P.y0)+"px";
    el.style.rotate=Math.round(Math.atan2(next.y-p.y,next.x-p.x)*180/Math.PI)+"deg";
  }
  function clearCard(){
    if(card>=0) slotEls[card].classList.remove("vn-card");
    card=-1;
  }
  // 강한 칸은 영웅을 옮겨도 바닥에 남는다. 피해 배율과 표시가 같은 상태를 읽는다.
  const boardPower=new Array(18).fill(0), active=[];
  function refresh(){
    for(const slot of active){
      const busy=!!slots[slot.i];
      if(busy===slot.busy) continue;
      slot.busy=busy;
      slot.tile.classList.toggle("vn-busy",busy);
    }
  }
  const boost=i=>1+(boardPower[i]||0)/100;
  const tileTag=i=>L("특수 칸","Tile")+" +"+boardPower[i]+"%";
  const circuit=[0,1,2,3,4,5,11,17,16,15,14,13,12,6];
  function terrain(i){
    boardPower.fill(0); active.length=0;
    const corner=[0,5,17,12][i%4];
    if (!run.training || run.lesson){
      switch(FLOOR_N){
        case 1: boardPower[11]=12; break;
        case 2: boardPower[[1,16][Math.floor(i/3)%2]]=14; break;
        case 3: boardPower[[2,11,15,6][i%4]]=10; break;
        case 4: boardPower[WAVES[i]?.kind==="boss"?0:corner]=15; break;
        case 5: boardPower[8]=boardPower[9]=18; break;
        case 6: boardPower[i%2?5:0]=boardPower[i%2?12:17]=10; break;
      }
    }
    const tiles=$("board").children;
    boardPower.forEach((value,k)=>{
      const tile=tiles[k];
      if(value){ tile.dataset.vn="+"+value+"%"; active.push({tile,i:k}); }
      else { delete tile.dataset.vn; tile.classList.remove("vn-busy"); }
    });
    refresh();
  }
  function tileHint(){
    switch(FLOOR_N){
      case 1: return L("빛나는 칸에 배치하면 피해 +12%","Move onto the lit tile for +12% DMG");
      case 2: return L("3파도마다 빛나는 칸 이동 · 피해 +14%","Lit tile moves every 3 waves · +14% DMG");
      case 3: return L("황금 구간 옆 빛나는 칸 · 피해 +10%","Lit tile beside gold lane · +10% DMG");
      case 4: return L("이번 입구 옆 칸 · 피해 +15%","Tile by the active gate · +15% DMG");
      case 5: return L("중앙 두 칸 · 장거리 영웅 추천 · 피해 +18%","Center tiles · +18% DMG for any hero");
      case 6: return L("매 파도 대각선 두 칸 교대 · 피해 +10%","Lit corners alternate · +10% DMG");
    }
  }
  // 분노 이후 위험 칸을 예고한다. 악마 모드의 분열은 같은 시간표를 쓴다.
  let phase=null;
  function unmark(i){
    Duel.hideGuide(slotEls[i]);
    slotEls[i].classList.remove("vn-card","vn-strike");
    delete slotEls[i].dataset.sec;
  }
  function clearPhase(){
    if(!phase) return;
    phase.marks.forEach(m=>unmark(m.i));
    phase=null;
    $("arena").classList.remove("vn-rage");
    $("ebar").classList.remove("vn-rage");
  }
  function withdraw(){
    if(!phase)return;
    phase.marks.forEach(m=>unmark(m.i));
    phase.marks.length=0;phase.next=phase.clock+3;
  }
  function phaseHint(){
    if(!phase?.marks.length) return false;
    const text=L("빨간 칸에서 이동 +35","Move off red +35");
    const el=$("info"), html=`<span class="lr-alert lr-cast dl-read urgent">${Duel.meter()}<span>${text}</span><i>${phase.sec}${L("초","s")}</i></span>`;
    if(el.innerHTML!==html) el.innerHTML=html;
    return true;
  }
  function markAttack(){
    const cells=slots.map((s,i)=>s && !slotEls[i].matches(".target,.dl-cleared") && s.units.some(u=>!u.hidden) ? i : -1).filter(i=>i>=0);
    if(!cells.length){phase.next=phase.clock+.5; return;}
    // 오락실은 한 무리, 카드와 룰렛은 가로와 둘레, 주사위는 대각선, 금고는 중앙, 펜트하우스는 양 끝.
    const origin=cells[phase.turn%cells.length];
    const priority=i=>{
      const x=i%6,y=Math.floor(i/6), dx=Math.abs(x-origin%6),dy=Math.abs(y-Math.floor(origin/6));
      switch(FLOOR_N){
        case 2: return dy*10+dx;
        case 3: return circuit.includes(i) ? (circuit.indexOf(i)+14-circuit.indexOf(origin))%14 : 20;
        case 4: return Math.abs(dx-dy)*10-dy;
        case 5: return Math.abs(x-2.5)+Math.abs(y-1);
        case 6: return -(dx+dy);
        default: return 0;
      }
    };
    const pair=MODE.id!=="easy" && FLOOR_N!==1 && cells.length>2;
    const size=Duel.finale()?Math.min(cells.length-1,DEVIL?3:2):pair?2:1;
    const others=cells.filter(i=>i!==origin).sort((a,b)=>priority(a)-priority(b));
    phase.turn++;
    phase.deadline=phase.clock+(MODE.id==="easy"?4:3);
    phase.sec=0;
    phase.marks=[origin,...others].slice(0,Math.max(1,size)).map(i=>{
      slotEls[i].classList.add("vn-card","vn-strike");
      return {i,s:slots[i]};
    });
    Duel.refreshGuide();
    Duel.guideTile(slotEls[origin],origin);
    SFX.alert(); UI.hap("light");
  }
  function phaseTick(w){
    if(!boss || run.training) return;
    if(!phase){
      if(!boss.rage) return;
      phase={clock:0,last:waveT,next:1.8,marks:[],turn:0};
      $("arena").classList.add("vn-rage");
      $("ebar").classList.add("vn-rage");
    }
    // 2배속에서도 최소 3초의 실제 이동 시간을 보장한다. 일시 정지 중에는 waveT가 멈춘다.
    phase.clock+=Math.max(0,waveT-phase.last)/SPEED;
    phase.last=waveT;
    if(Duel.open())return;
    if(!phase.finale && Duel.finale()){phase.finale=true;phase.next=phase.clock+.12;}
    if(!phase.marks.length && phase.clock>=phase.next && bossT>SPEED*(MODE.id==="easy"?4:3)) markAttack();
    if(!phase.marks.length) return;
    const sec=Math.ceil(phase.deadline-phase.clock);
    if(sec!==phase.sec){
      phase.sec=sec;
      if(sec>0) phase.marks.forEach(m=>slotEls[m.i].dataset.sec=sec);
      if(sec>0) drawInfo();
    }
    let dodged=0;
    for(let j=phase.marks.length-1;j>=0;j--){
      const {i,s}=phase.marks[j], moved=slots[i]!==s;
      if(!moved && sec>0) continue;
      unmark(i); phase.marks.splice(j,1);
      const p=gpos(slotEls[i]);
      if(moved){
        if(slots.includes(s))dodged++;
        FX.label(lx(p.x),p.y,L("회피!","DODGED!"),"info");
      }
      else {
        const stun=DEVIL?2:1;
        s.stunUntil=Math.max(s.stunUntil||0,GT+stun);
        FX.label(lx(p.x),p.y,L(stun+"초 정지","Stun "+stun+"s"),"warn");
        FX.ring(p.x,p.y,55,"#ff705d");
      }
    }
    if(dodged)Duel.dodge(dodged);
    if(!phase.marks.length){
      phase.next=phase.clock+(Duel.finale()?3:DEVIL?4:6);
      drawInfo();
    }
  }
  function wave(i,w){
    clearPhase(); terrain(i);
    clearCard(); dealt=false; count=0; gold=null;
    const corners=[0,PW,PW+PH,2*PW+PH,LEN], side=i%4;
    const dice=FLOOR_N===4 && w.kind!=="boss";
    gate=dice?corners[side]:0; dir=dice && i%2 ? -1 : 1;
    sign($("gate"),gate,dir);
    $("vn-other").hidden=FLOOR_N!==6 || w.kind==="boss";
    if(!$("vn-other").hidden) sign($("vn-other"),PW+PH,-1);
    document.querySelectorAll("#vn-border .vn-pin").forEach((pin,k)=>{
      pin.style.display=corners[k]===gate || (k===2 && !$("vn-other").hidden) ? "none" : "";
    });
    if(FLOOR_N===3){
      const a=corners[side], b=corners[side+1], p=pathPt(a+(side===0?50:0)), q=pathPt(b-(side===3?50:0));
      gold=[a,b];
      $("vn-gold").setAttribute("d",`M${p.x-12} ${p.y-96}L${q.x-12} ${q.y-96}`);
    }
  }
  function spawn(){
    count++;
    if(FLOOR_N===6 && count%2===0) return {gate:PW+PH,dir:-1};
    return {gate,dir,armor:FLOOR_N===5 && count%5===0};
  }
  function bonus(en){
    if(!gold) return 1;
    const s=((at(en)%LEN)+LEN)%LEN;
    return s>=gold[0] && s<gold[1] ? 1.2 : 1;
  }
  function crack(en,p){
    if(!en.vault || en.shield>0) return;
    en.vault=false; en.el.classList.remove("vn-armor");
    addTokens(2,p);
    FX.sparkle(p.x,p.y,4);
  }
  function tick(w){
    refresh();
    if(w.kind==="boss"){phaseTick(w);return;}
    if(FLOOR_N!==2 || w.wave%3 || waveT<3) return;
    if(!dealt && waveT<6){
      const used=slots.map((s,i)=>s?i:-1).filter(i=>i>=0);
      dealt=true; if(!used.length) return;
      card=used[(w.wave/3-1)%used.length];
      slotEls[card].classList.add("vn-card");
      SFX.wave_bell(); drawInfo();
    }
    if(card<0) return;
    if(waveT<6){ slotEls[card].dataset.sec=Math.ceil(6-waveT); return; }
    const s=slots[card],p=gpos(slotEls[card]);
    if(s) s.stunUntil=Math.max(s.stunUntil||0,GT+2);
    FX.label(lx(p.x),p.y,s?L("2초 정지","Stun 2s"):L("회피!","Dodged!"),s?"warn":"info");
    clearCard(); drawInfo();
  }
  // Use the same terrain and occupant as damage calculation, including the reverse side of a swap.
  function moved(i,j){
    if(!boardPower[i] && !boardPower[j])return;
    refresh();
    if(boss)return;
    const at=boardPower[j] && slots[j] ? j : i;
    const placed=boardPower[at] && slots[at]?.units.some(u=>!u.hidden);
    run.placement=placed ? {at,until:run.time+2*SPEED} : null;
    if(placed)Duel.landed(at);
    drawInfo();
  }
  function hint(show){
    if(card>=0) { show(L("카드","CARD"),L("빨간 칸을 비우세요 · 정지 2초","Clear the red tile · 2s stun"),true); return true; }
    const lesson=run.lesson && run.time<5 && !run.firstAwake;
    const intro=!run.training && !run.lesson && waveT<3.8 && (waveI===1 || (FLOOR_N===1 && !waveI) || (FLOOR_N===2 && waveI>0 && !(waveI%3)));
    const move=run.placement;
    const at=move && run.time<move.until ? move.at : (lesson || intro) ? active.find(t=>slots[t.i])?.i : null;
    if(boardPower[at] && slots[at]?.units.some(u=>!u.hidden)){
      const name=NM(byId[slots[at].id]), pct=boardPower[at];
      show(L("배치 완료","PLACED"),L(`${name} · 피해 +${pct}%`,`${name} · +${pct}% DMG`),false,"vn-placed");
      return true;
    }
    if(lesson){
      show(L("배치","MOVE"),L("영웅을 빛나는 칸에 끌어 놓으면 피해 +12%","Drag a hero to the lit tile for +12% DMG"));
      return true;
    }
    if(intro){ show(FTAG(FLOOR_N),tileHint()); return true; }
    if(FLOOR_N===1 || waveT>4 || (waveI>0 && ![3,4].includes(FLOOR_N))) return false;
    show(FTAG(FLOOR_N),rule(FLOOR_N)); return true;
  }
  return {spawned:()=>count,resumeSpawn:n=>{count=n;},entry:()=>({gate,dir}),terrain,rule,at,delta,wave,spawn,bonus,crack,tick,hint,moved,boost,tileTag,phaseHint,clearPhase,withdraw,marked:()=>!!phase?.marks.length};
})();
