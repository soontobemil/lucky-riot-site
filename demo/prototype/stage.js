// 판 위 배치 미리보기와 한 판 동안의 성장. 저장 데이터에는 쓰지 않는다.
const Stage = (() => {
  const lights = () => (run.charms || []).filter(id => id === "spot").length;
  const power = i => run.lamps?.[i] || 0;
  const free = () => lights() - (run.lamps || []).reduce((n,x)=>n+x,0);
  const maxGrade=9, gradePct=n=>12*n;
  const LEGEND=4;
  const grade = r => r===LEGEND ? run.legendRank : 0;
  const price = r => r===LEGEND ? 26+grade(r)*14 : Infinity;
  const canGrade = r => r===LEGEND && grade(r)<maxGrade && tokens>=price(r) && slots.some(s=>s?.r===LEGEND);
  // 같은 종류는 공격 횟수와 각성을 공유한다. 등급·이동·판매와 관계없이 이 판 동안만 유지한다.
  const {goal,trait}=Awakening;
  const hits=id=>run.hits?.[id] || 0, awake=id=>hits(id)>=goal;
  function progress(s){
    const node=$("st-wake");
    if(!node || !s || node.dataset.id!==s.id || +node.dataset.n===hits(s.id)) return;
    node.dataset.n=hits(s.id); node.classList.toggle("on",awake(s.id));
    node.style.setProperty("--charge",(hits(s.id)/goal*100)+"%");
    node.firstElementChild.textContent=awake(s.id)?L("각성 완료","Awakened"):L("각성 ","Awaken ")+hits(s.id)+"/"+goal;
  }
  function guide(hint){
    const first=run.firstAwake;
    if(first && run.time<first.until) hint(L("각성 완료", "AWAKENED"), L(`${NM(byId[first.id])} · 눌러서 능력 확인`, `${NM(byId[first.id])} · Tap hero for details`));
    else if(run.time<5) hint(L("배치", "MOVE"), L("영웅을 빛나는 칸에 끌어 놓으면 피해 +12%", "Drag a hero to the lit tile for +12% DMG"));
    else if(run.time>=14 && run.time<20 && !LV.atk) hint(L("강화", "UPGRADE"), L("토큰으로 모든 영웅의 공격력을 올려요", "Spend tokens to power up all heroes"));
    else if(run.time<40 && !first){
      const lead=slots.reduce((a,s)=>s && (!a || hits(s.id)>hits(a.id)) ? s : a,null);
      if(!lead) return false;
      const name=NM(byId[lead.id]), n=hits(lead.id);
      hint(L("각성","AWAKEN"), L(`${name} · 공격 ${n}/${goal}회 · 같은 영웅끼리 합산`, `${name} · ${n}/${goal} attacks · Shared by copies`));
    } else return false;
    return true;
  }
  function salute(id,legend=false){
    if(!FX.juice || FX.lite || !running || run.paid || window.TUT?.hold) return;
    const prior=$("st-stage");
    if((prior || spinning) && !legend) return;
    prior?.remove();
    const el=document.createElement("div"); el.id="st-stage"; el.className="b-ko"+(legend?" st-red":"");
    const title=legend?L("전설 등장","LEGENDARY"):L("각성 완료","AWAKENED");
    el.innerHTML=`<img alt="" src="${ARTBIG(id)}"><div><small>${title}</small><b>${NM(byId[id])}</b>
      <span>${legend?NM(byId[id].legendary):trait(id)}</span></div>`;
    $("cab").appendChild(el); setTimeout(()=>el.remove(),1560);
  }
  function countAttack(i,s){
    if(window.TUT?.hold || !run.hits || awake(s.id)) return;
    run.hits[s.id]=hits(s.id)+1;
    if(!awake(s.id)) return;
    run.awakened++;BattleMix.callout("awake");
    if(run.lesson && run.awakened===1) run.firstAwake={id:s.id,until:run.time+4};
    slots.forEach((other,j)=>{if(other?.id===s.id) tile(j);});
    if(s.id==="crown" || s.id==="clover" || s.id==="trumpet") checkAura();
    const p=gpos(slotEls[i]);
    FX.ring(p.x,p.y,64,"#ffd457"); FX.sparkle(p.x,p.y-15,6);
    if(!dense && !boss) FX.label(lx(p.x),p.y-55,L("각성!","Awake!"),"info");
    if(!$("st-stage")) SFX.rare_shine(3);
    salute(s.id);
  }
  const tempo = s => (s.fanUntil > GT ? 30 : 15) + (awake("trumpet") ? 5 : 0);
  const crown=()=>awake("crown")?1.3:1.2;
  function luck(i){
    return awake("clover") && slots.some((s,j)=>s?.id==="clover" && adjacent(i,j));
  }
  const multiplier = s => Venue.boost(s.cell) * (1 + .2 * power(s.cell)) * (1 + gradePct(grade(s.r))/100);
  const adjacent = (a,b) => a !== b && Math.abs(a%6-b%6)<=1 && Math.abs(Math.floor(a/6)-Math.floor(b/6))<=1;
  const aura = (from,to) => {
    const moved = slots.slice();
    [moved[from],moved[to]] = [moved[to],moved[from]];
    const s = moved[to], tags = [];
    let speed = 0, neighbors = 0, row = 0, royal = false, crit=false;
    moved.forEach((v,i) => {
      if (!v) return;
      if (adjacent(to,i)){
        neighbors++;
        if (v.id==="clover" && awake(v.id)) crit=true;
        if (v.id === "trumpet") speed = Math.max(speed,tempo(v));
      }
      if (Math.floor(i/6) === Math.floor(to/6)){
        row++;
        if (v.id === "crown") royal = true;
      }
    });
    if (speed) tags.push(L("공속","SPD")+" +"+speed+"%");
    if (s.id === "trumpet") tags.push(L("공속 강화 "+neighbors+"칸","Tempo ×"+neighbors));
    if (s.id === "crown") tags.push(L("같은 줄 "+row+"칸","Row ×"+row));
    else if (royal) tags.push(L("왕관","King")+(awake("crown")?" +30%":" +20%"));
    if (crit) tags.push(L("치명 +5%p","Crit +5 pts"));
    if (s.id==="clover" && awake(s.id)) tags.push(L("치명 강화 "+neighbors+"칸","Crit ×"+neighbors));
    if (Venue.boost(to)>1) tags.push(Venue.tileTag(to));
    if (power(to)) tags.push(L("조명","Spot")+" +"+power(to)*20+"%");
    if (moved.some(v=>v && byId[s.id].synergy?.includes(v.id))) tags.push(L("짝","Duo")+" +12%");
    return tags;
  };
  // 일반 적(scale 1)의 조준점과 같은 위치로 판 둘레를 표본화한다. 실제 공격처럼 셋의 사거리를 합친다.
  function coverage(s,i){
    const origin = slotXY(i), r2 = (byId[s.id].attack.range * 150)**2;
    const pts = FORM[s.units.length].map(([x,y])=>[origin.x+x,origin.y+y-40]);
    let n = 0, d = "", pen = false;
    const count = Math.ceil(LEN/2);
    for (let j=0;j<count;j++){
      const {x,y} = pathPt(j*LEN/count);
      if (!pts.some(([a,b])=>(a-x)**2+(b-y+22)**2 < r2)){pen=false;continue;}
      n++;
      d += (pen?"L":"M") + (x-12) + " " + (y-96);
      pen = true;
    }
    return {d,pct:Math.round(n*100/count)};
  }
  function preview(i,j){
    const s=slots[i]; if (!s) return;
    BattleMix.plan(true);
    const line=$("st-arc"), cur=coverage(s,j);
    line.setAttribute("d",cur.d);
    const tags=aura(i,j), pct=cur.pct+"%";
    const text=L("경로 ","Route ")+(i===j?pct:coverage(s,i).pct+"% → "+pct);
    const lost=i===j?[]:aura(i,i).filter(t=>!tags.includes(t));
    const other=i!==j && slots[j];
    if(other && (other.id==="trumpet" || other.id==="crown" || (other.id==="clover" && awake("clover")))){
      const reach=(index,skip)=>slots.reduce((n,v,k)=>n+(v && k!==skip &&
        (other.id==="crown" ? Math.floor(index/6)===Math.floor(k/6) : adjacent(index,k)) ? 1 : 0),0);
      // 서로 바꾸면 둘 사이의 거리와 같은 줄 여부가 유지되므로 두 자리 외의 대상만 비교한다.
      const before=reach(j,j),after=reach(i,i);
      if(before>after) lost.push(NM(byId[other.id])+" "+before+"→"+after);
    }
    Tactics.guide(i,j);
    const status=$("st-read");
    status.innerHTML=`<b>${text}</b>${tags.map(t=>`<span>${t}</span>`).join("")}${lost.map(t=>`<del>${t}</del>`).join("")}`;
    status.hidden=false;
    slotEls.forEach((el,k)=>el.classList.toggle("st-ally",!!slots[k] && k!==i && k!==j &&
      (((s.id==="trumpet" || (s.id==="clover" && awake(s.id))) && adjacent(k,j)) || (s.id==="crown"&&Math.floor(k/6)===Math.floor(j/6)))));
  }
  function hide(){
    BattleMix.plan(false);
    Tactics.clean();
    $("st-arc").removeAttribute("d"); $("st-read").hidden=true;
    slotEls.forEach(e=>e.classList.remove("st-ally"));
  }
  function glow(i,burst=""){
    const el=slotEls[i],s=slots[i];
    if(!s){el.querySelector(".ga-halo")?.remove();return;}
    const still=!!(FX.lite || FX.reduced || !FX.juice);
    el.classList.toggle("ga-still",still);
    GrowthAura.paint(el,s.id,grade(s.r),LV.atk+LV.spd+LV.luck,burst);
  }
  function afford(){
    const next=grade(LEGEND)<maxGrade && tokens>=price(LEGEND);
    if(game.classList.contains("st-funded")!==next)game.classList.toggle("st-funded",next);
  }
  function tile(i){
    const el=slotEls[i], s=slots[i], lv=power(i);
    el.classList.toggle("st-lit",lv>0);
    el.querySelectorAll(".st-lamp,.st-stack,.st-speed,.st-star,.st-ready").forEach(x=>x.remove());
    if (s) s.cell=i;
    el.classList.toggle("st-legendary",s?.r===LEGEND);
    if(s?.r===LEGEND)afford();
    glow(i);
    if (lv) el.insertAdjacentHTML("beforeend",`<span class="st-lamp">+${lv*20}%</span>`);
    if (!s) return;
    if(s.r===LEGEND)el.insertAdjacentHTML("beforeend",'<i class="st-ready" aria-hidden="true"></i>');
    if(awake(s.id)) el.insertAdjacentHTML("beforeend",'<i class="st-star"></i>');
    if(s.units.length>1) el.insertAdjacentHTML("beforeend",`<span class="st-stack">×${s.units.length}</span>`);
    el.insertAdjacentHTML("beforeend",'<i class="st-speed"></i>');
  }
  function placeLight(i,delta){
    if (!running || run.paid || (delta>0 ? !free() || power(i)>=3 : !power(i))) return;
    run.lamps[i]+=delta; tile(i); drawCharms();
    const p=gpos(slotEls[i]);
    if(delta>0){
      SFX.rare_shine(3); UI.hap("success"); FX.pillar(p.x,p.y+60,"#ffdc79",70); FX.sparkle(p.x,p.y,7);
    }else SFX.pick_up();
    FX.label(lx(p.x),Math.max(155,p.y-65),delta>0?L("조명 피해 +","Spot DMG +")+20*power(i)+"%":L("조명 회수","Light returned"),"info");
    closePop(); if(slots[i]) togglePop(i);
  }
  function actions(i){
    const p=$("pop"); $("upPanel").classList.remove("on");
    const n=free(),lv=power(i);
    p.querySelector(".h").insertAdjacentHTML("beforeend",`<button type="button" class="st-x" aria-label="${L("닫기","Close")}">×</button>`);
    p.querySelector(".st-x").onclick=closePop;
    if(lights()){
      const row=document.createElement("div");row.className="st-actions";
      row.innerHTML=`<span>${L("조명","Spotlight")} ${lv}/3 · ${L("남음 ","Free ")}${n}</span>
        <button type="button" data-step="-1" ${!lv?"disabled":""}>${L("회수","Return")}</button>
        <button type="button" data-step="1" ${!n || lv>=3?"disabled":""}>${L("이 칸 +20%","Boost +20%")}</button>`;
      p.insertBefore(row,p.querySelector(".row"));
      row.querySelectorAll("button").forEach(b=>b.onclick=()=>placeLight(i,+b.dataset.step));
    }
    p.classList.add("on");
    const sk=p.querySelector(".sk"), counter=p.querySelector(".cnt");
    if(counter && sk.scrollHeight>sk.clientHeight+2){
      sk.classList.add("st-short");
      const btn=document.createElement("button");
      btn.className="st-read-skill"; btn.type="button"; btn.textContent=L("기술","Skills");
      btn.onclick=()=>{
        const active=sk.classList.toggle("st-details");
        btn.textContent=active?L("능력치","Stats"):L("기술","Skills"); sk.scrollTop=0;
        btn.setAttribute("aria-pressed",String(active));
      };
      counter.replaceWith(btn);
    }
  }
  function empty(i){
    closePop(); if (!power(i) || !running) return;
    selected=i;slotEls[i].classList.add("sel");
    $("pop").innerHTML=`<div class="h"><b>${L("조명 켜진 빈칸","Open spotlight")} +${power(i)*20}%</b></div><div class="sk">${L("영웅을 끌어 놓으면 이 칸의 피해가 올라가요.","Drag a hero here to gain the damage boost.")}</div><div class="row"></div>`;
    actions(i);
  }
  function legendRow(){
    const heroes=slots.filter(Boolean), legends=heroes.filter(s=>s.r===LEGEND);
    const size=list=>list.reduce((n,s)=>n+s.units.length,0);
    const total=size(heroes), cells=heroes.length+"/"+slots.length, count=size(legends);
    $("st-fielded").textContent=L(`영웅 ${total}명 · ${cells}칸`,`${total} heroes · ${cells} slots`);
    const n=grade(LEGEND), max=n>=maxGrade, ink=GrowthAura.rankColor(n);
    const pips=Array.from({length:maxGrade},(_,j)=>`<i style="--ga-pip:${j<n?GrowthAura.rankColor(j+1):"transparent"}"></i>`).join("");
    const next=n<3 ? L("+3 별빛","+3 Trails") : n<6 ? L("+6 충전","+6 Charge") : L("+9 진화","+9 Evolve");
    const effect=`${L("피해","DMG")} +${gradePct(n)}% ${max?"":"→ +"+gradePct(n+1)+"%"} · ${max?L("궁극기 진화","Ult evolved"):next}`;
    $("st-legend").innerHTML=`<div class="uprow st-grade" style="--ga-tier:${ink}" id="st-g4" data-tier="${n}">
      <div class="ui" style="background:${RBG(LEGEND)}"><img src="${ART(legends[0]?.id || "crown")}" alt=""></div>
      <div class="ut"><div class="un b-ko">${RN(LEGEND)}${n?`<span class="ga-plus">+${n}</span>`:""} <small>${L("배치 ","Fielded ")}${count}</small></div>
      <div class="ud">${count || max ? effect : L("레전더리 배치 후 강화 가능","Deploy a Legendary to upgrade")}</div>
      <div class="ga-track" aria-hidden="true">${pips}</div></div>
      <div data-tap-exact class="btn buy"><span class="sh out b-ko">${max?L("최대","MAX"):`<i></i>${price(LEGEND)}`}</span></div></div>`;
    wallet();
    const b=$("st-legend").querySelector(".buy");
    press(b); b.onclick=()=>{
      if(!running || run.paid || !canGrade(LEGEND)){SFX.ui_deny(); return;}
      const cost=price(LEGEND);
      run.legendRank++; addTokens(-cost); drawUp();
      Evolution.upgrade(run.legendRank);
      if(grade(LEGEND)===maxGrade){SFX.rare_shine(4);UI.hap("success");}
      else {SFX.merge_up();UI.hap("medium");}
      slots.forEach((s,i)=>{
        if(s?.r!==LEGEND) return;
        glow(i,"tier"); Evolution.paint(i,s,slotEls[i]);
        const p=gpos(slotEls[i]); FX.sparkle(p.x,p.y,5);
      });
    };
  }
  function wallet(){
    $("st-wallet").textContent=tokens;
    const b=$("st-legend").querySelector(".buy");
    if (b){
      const locked=!canGrade(LEGEND);
      b.classList.toggle("no",locked);
      b.setAttribute("aria-disabled",String(locked));
    }
  }
  return {afford,lights,power,free,multiplier,grade,gradePct,maxGrade,canGrade,price,preview,hide,tile,glow,actions,empty,legendRow,wallet,coverage,aura,awake,trait,progress,guide,countAttack,salute,crown,luck,tempo};
})();
