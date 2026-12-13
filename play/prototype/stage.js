// 판 위 배치 미리보기와 한 판 동안의 성장. 저장 데이터에는 쓰지 않는다.
const Stage = (() => {
  const lights = () => (run.charms || []).filter(id => id === "spot").length;
  const power = i => run.lamps?.[i] || 0;
  const free = () => lights() - (run.lamps || []).reduce((n,x)=>n+x,0);
  const maxGrade=9, gradePct=n=>12*n;
  const grade = r => run.grades?.[r] || 0;
  const price = r => 10 + r * 4 + grade(r) * 14;
  const canGrade = r => grade(r)<maxGrade && tokens>=price(r);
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
  function salute(id,legend=false){
    if(!FX.juice || FX.lite || !running || run.paid || run.training) return;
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
    if(run.training || !run.hits || awake(s.id)) return;
    run.hits[s.id]=hits(s.id)+1;
    if(!awake(s.id)) return;
    run.awakened++;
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
  const multiplier = s => (1 + .2 * power(s.cell)) * (1 + gradePct(grade(s.r))/100);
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
    const line=$("st-arc"), cur=coverage(s,j);
    line.setAttribute("d",cur.d);
    const tags=aura(i,j), pct=cur.pct+"%";
    const text=L("경로 ","Route ")+(i===j?pct:coverage(s,i).pct+"% → "+pct);
    const lost=i===j?[]:aura(i,i).filter(t=>!tags.includes(t));
    const status=$("st-read");
    status.innerHTML=`<b>${text}</b>${tags.map(t=>`<span>${t}</span>`).join("")}${lost.map(t=>`<del>${t}</del>`).join("")}`;
    status.hidden=false;
    slotEls.forEach((el,k)=>el.classList.toggle("st-ally",!!slots[k] && k!==i && k!==j &&
      (((s.id==="trumpet" || (s.id==="clover" && awake(s.id))) && adjacent(k,j)) || (s.id==="crown"&&Math.floor(k/6)===Math.floor(j/6)))));
  }
  function hide(){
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
  function tile(i){
    const el=slotEls[i], s=slots[i], lv=power(i);
    el.classList.toggle("st-lit",lv>0);
    el.querySelectorAll(".st-lamp,.st-stack,.st-speed,.st-star").forEach(x=>x.remove());
    if (s) s.cell=i;
    glow(i);
    if (lv) el.insertAdjacentHTML("beforeend",`<span class="st-lamp">+${lv*20}%</span>`);
    if (!s) return;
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
  function rankRows(){
    const list=$("upRows");
    list.innerHTML=RAR.map((r,k)=>{
      const n=grade(k),count=slots.reduce((a,s)=>a+(s?.r===k?s.units.length:0),0);
      const max=n>=maxGrade, ink=GrowthAura.rankColor(n);
      const pips=Array.from({length:maxGrade},(_,j)=>`<i style="--ga-pip:${j<n?GrowthAura.rankColor(j+1):"transparent"}"></i>`).join("");
      return `<div class="uprow st-grade" style="--ga-tier:${ink}" id="st-g${k}" data-tier="${n}"><div class="ui" style="background:${RBG(k)}"><img src="${ART(slots.find(s=>s?.r===k)?.id || SYM.find(s=>GR(s.id)===k).id)}" alt=""></div>
        <div class="ut"><div class="un b-ko">${RN(k)}${n?`<span class="ga-plus">+${n}</span>`:""} <small>${L("배치 ","Fielded ")}${count}</small></div>
        <div class="ud">${L("피해","DMG")} +${gradePct(n)}% ${max?"":"→ +"+gradePct(n+1)+"%"} · ${n}/${maxGrade}</div>
        <div class="ga-track" aria-hidden="true">${pips}</div></div>
        <div class="btn buy${!canGrade(k)?" no":""}" data-r="${k}"><span class="sh out b-ko">${max?L("최대","MAX"):`<i></i>${price(k)}`}</span></div></div>`;
    }).join("");
    list.querySelectorAll(".buy").forEach(b=>{press(b);b.onclick=()=>{
      const k=+b.dataset.r,c=price(k);
      if(!running || run.paid || !canGrade(k)){SFX.ui_deny(); return;}
      run.grades[k]++; addTokens(-c);drawUp();
      if(grade(k)===maxGrade){SFX.rare_shine(4);UI.hap("success");}
      else {SFX.merge_up();UI.hap("medium");}
      slots.forEach((s,i)=>{
        if(s?.r!==k) return;
        glow(i,"tier");
        const p=gpos(slotEls[i]); FX.sparkle(p.x,p.y,5);
      });
    }});
  }
  function init(){
    $("st-tabs").innerHTML=[L("전체","All"),L("등급별","By tier")].map((s,i)=>`<button type="button" data-mode="${i}">${s}</button>`).join("");
    $("st-tabs").querySelectorAll("button").forEach(b=>b.onclick=()=>{run.byTier=!!+b.dataset.mode;SFX.ui_press();drawUp()});
  }
  function upgrading(){
    $("st-tabs").querySelectorAll("button").forEach(b=>b.classList.toggle("on",!!run.byTier===!!+b.dataset.mode));
    $("st-wallet").textContent=tokens;
    if(run.byTier) rankRows();
    return run.byTier;
  }
  function wallet(){
    $("st-wallet").textContent=tokens;
    if(run.byTier) $("upRows").querySelectorAll("[data-r]").forEach(b=>b.classList.toggle("no",!canGrade(+b.dataset.r)));
  }
  return {init,lights,power,free,multiplier,grade,gradePct,maxGrade,canGrade,price,preview,hide,tile,glow,actions,empty,upgrading,wallet,coverage,aura,awake,trait,progress,countAttack,salute,crown,luck,tempo};
})();
