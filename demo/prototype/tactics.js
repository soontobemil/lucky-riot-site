// 무리 단위로 유지하는 전투 설정과 실시간 전투 기록
const Tactics=(()=>{
  const labels=()=>[L("선두","Front"),L("보스","Boss"),L("체력순","High HP")];
  const icon=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V8a6 6 0 0 1 12 0v2h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm3 0h6V8a3 3 0 0 0-6 0zm3 3a2 2 0 0 0-1 3.73V19h2v-2.27A2 2 0 0 0 12 13Z" fill-rule="evenodd" fill="currentColor"/></svg>`;
  function mark(i){
    const el=slotEls[i],s=slots[i];
    el.classList.toggle("st-pinned",!!s?.pinned);
    el.querySelector(".st-seal")?.remove();
    if(s?.pinned)el.insertAdjacentHTML("beforeend",`<i class="st-seal">${icon}</i>`);
  }
  function controls(i,s){
    if(window.TUT?.on)return;
    const row=$("pop").querySelector(".row");
    const button=(id,fn)=>{
      const b=document.createElement("button");
      b.id=id;b.type="button";b.className="st-order";b.setAttribute("data-tap-exact","");
      row.insertBefore(b,$("popSell"));
      b.onclick=()=>{
        if (!running || run.paid || slots[i]!==s || selected!==i) return;
        SFX.ui_press(); UI.hap("light"); fn(); render();
      };
      return b;
    };
    const pin=!DR.noMerge && s.r<4 && button("st-pin",()=>{
      s.pinned=!s.pinned;mark(i);drawAM();
      FX.label(360,639,s.pinned?L("이 무리는 직접 눌러야 합쳐져요","Kept together · Manual merge only"):L("모두 합치기에 다시 포함","Included in Merge All"),"info");
    });
    const aim=button("st-aim",()=>s.aim=((s.aim||0)+1)%3);
    function render(){
      if(pin){
        pin.setAttribute("aria-pressed",String(!!s.pinned));
        pin.setAttribute("aria-label",L("이 무리를 모두 합치기에서 제외","Protect this group from Merge All"));
        pin.innerHTML=`<small>${L("모두 합치기","Merge All")}</small><b>${s.pinned?icon+L("제외됨","Excluded"):L("포함됨","Included")}</b>`;
      }
      aim.innerHTML=`<small>${L("공격 우선","Target")}</small><b>${labels()[s.aim||0]} ↻</b>`;
    }
    render();
  }
  // 수동 지정이 가장 우선이며 같은 기준이면 다트 표식, 이동 거리 순서로 고른다.
  function better(s,e,best,t){
    if (!best || e===focusE)return true;
    if (best===focusE)return false;
    if (s.aim===1 && !!e.boss!==!!best.boss)return !!e.boss;
    if (s.aim===2 && e.hp!==best.hp)return e.hp>best.hp;
    if ((e.markT>t)!==(best.markT>t))return e.markT>t;
    return e.s>best.s;
  }
  function count(){
    const list=slots.filter(Boolean), n=list.reduce((a,s)=>a+s.units.length,0);
    return {n,used:list.length,total:slots.length,full:n===slots.length*3};
  }
  function marquee(){
    const {n,used,total}=count(),sure=luck>=PULL.luck_max;
    const title=n?L(`${n}명 · ${used}/${total}칸`,`${n} ${n===1?"hero":"heroes"} · ${used}/${total} slots`):L("럭키 라이엇","Lucky Riot");
    const txt=!sure?title:DR.common?L("행운 가득 · 일반 영웅 3명 확정","Full Luck · Next pull gives a trio"):slots.some(s=>s?.id==="clover") ?
      L("유지 시 클로버 ×2   ·   당기면 에픽+","Keep Clover ×2   ·   Pull for Epic+") :
      L("행운 가득   ·   다음 소환 에픽+ 확정","Full Luck   ·   Next pull guarantees Epic+");
    if($("mqt").textContent!==txt)$("mqt").textContent=txt;
    $("mqt").classList.toggle("st-count",sure || n>0);
  }
  function capacity(hint){
    if (slots.some(s=>!s))return false;
    const open=slots.filter(s=>s.units.length<3);
    if(!open.length)hint(L("만석","FULL"),DR.noMerge?L("빈자리가 없으면 소환을 토큰으로 바꿔요","No room · New summons become tokens"):L("소환은 토큰으로 전환 · 먼저 합쳐 보세요","Summons become tokens · Merge first"),true);
    else {
      const ids=[...new Set(open.map(s=>s.id))];
      const art=ids.slice(0,4).map(id=>`<img src="${ART(id)}" alt="${NM(byId[id])}">`).join("");
      hint(L("빈칸 0","FULL"),`<span class="st-room">${art}${ids.length>4?" +"+(ids.length-4):""}</span>${L("같은 영웅만 합류","Matching heroes only")}`);
    }
    return true;
  }
  function credit(src,amount,en){
    if (!(amount>0) || run.paid)return;
    if(en.boss)run.totalBoss=(run.totalBoss||0)+amount;
    if(!src)return;
    run.dmg[src]=(run.dmg[src]||0)+amount;
    if (en.boss){
      const d=run.bossDmg??={};
      d[src]=(d[src]||0)+amount;
    }
  }
  function compactNumber(n){
    return n>=1e6?(n/1e6).toFixed(1)+"M":n>=10000?Math.round(n/1000)+"K":String(Math.round(n));
  }
  // 약 5초 동안의 피해 변화량. 같은 영웅의 모든 칸을 집계하고 멈춘 시간은 제외한다.
  function stats(s){
    if(s && $("st-dps")){
      const old=run.samples?.[0], elapsed=run.time-(old?.time||0);
      $("st-dps").textContent=compactNumber(((run.dmg[s.id]||0)-(old?.damage[s.id]||0))/Math.max(.25,elapsed));
      $("st-boss-dmg").textContent=compactNumber(run.bossDmg?.[s.id]||0);
    }
  }
  function sample(){
    const history=run.samples??=[];
    if(!history.length || run.time-history[history.length-1].time>=.48){
      history.push({time:run.time,damage:{...run.dmg}});
      while(history.length>1 && history[1].time<=run.time-5)history.shift();
    }
    stats(slots[selected]);
  }
  const avoid=i=>slotEls[i].matches(".target,.dl-cleared,.vn-card");
  // 사거리별 경로 비율은 판의 논리 좌표가 일정하므로 재사용한다.
  const scores=new Map();
  function route(s,i){
    const key=byId[s.id].attack.range+"-"+s.units.length;
    if(!scores.has(key))scores.set(key,[]);
    const row=scores.get(key);
    return row[i]??=Stage.coverage(s,i).pct;
  }
  function choices(i){
    const s=slots[i];if(!s)return [];
    const score=j=>{
      let covered=route(s,j);
      const close=Math.floor(j/6);
      let neighbors=0,allies=0,royal=false,tempo=0;
      slots.forEach((ally,k)=>{
        if(!ally || k===i)return;
        if(Math.floor(k/6)===close){allies++; if(ally.id==="crown")royal=true;}
        if(Math.abs(k%6-j%6)<=1 && Math.abs(Math.floor(k/6)-close)<=1){
          neighbors++;if(ally.id==="trumpet")tempo=Stage.tempo(ally);
        }
      });
      if(s.id==="crown")covered+=allies*4;
      if(s.id==="trumpet" || (s.id==="clover"&&Stage.awake("clover")))covered+=neighbors*4;
      return covered*Venue.boost(j)*(royal?1.2:1)*(1+tempo/100)*(1+.2*Stage.power(j));
    };
    const base=avoid(i)?0:score(i);
    const list=[];
    slots.forEach((other,j)=>{
      if(other || avoid(j))return;
      const gain=score(j)-base;
      if(gain>1)list.push({j,gain});
    });
    return list.sort((a,b)=>b.gain-a.gain).slice(0,2);
  }
  function clean(){
    slotEls.forEach(el=>el.classList.remove("st-guide","st-guide-from","st-tile","lv-partner"));
    $("st-links")?.remove();
  }
  function suggest(j){
    slotEls[j].classList.add("st-guide");
    slotEls[j].classList.toggle("st-tile",Venue.boost(j)>1);
  }
  function guide(i,j){
    clean();if(window.TUT?.on)return;
    if(i===j)choices(i).forEach(({j})=>suggest(j));
    const s=slots[i], a=slotEls[j], lines=[], pairs=[];
    slotEls.forEach((el,k)=>{
      if(j===k)return;
      const v=slots[k===i?j:k];if(!v)return;
      const adj=Math.abs(k%6-j%6)<=1 && Math.abs(Math.floor(k/6)-Math.floor(j/6))<=1;
      const ids=[s.id,v.id], duo=byId[s.id].synergy?.includes(v.id);
      const active=(adj && (ids.includes("trumpet") || (ids.includes("clover")&&Stage.awake("clover")))) ||
        (Math.floor(k/6)===Math.floor(j/6) && ids.includes("crown")) || duo;
      if(!active)return;
      if(duo)el.classList.add("lv-partner");
      (duo?pairs:lines).push(`M${a.offsetLeft+45} ${a.offsetTop+103}L${el.offsetLeft+45} ${el.offsetTop+103}`);
    });
    if(lines.length || pairs.length)field.insertAdjacentHTML("afterbegin",`<svg id="st-links" viewBox="0 0 546 468" aria-hidden="true">
      <path class="lv-glow" d="${lines.join("")+pairs.join("")}"/><path class="lv-aura" d="${lines.join("")}"/><path class="lv-pair" d="${pairs.join("")}"/></svg>`);
  }
  function coaching(hint){
    if (window.TUT?.on || waveI!==2 || waveT<DATA.waves.wave_seconds-4 || selected>=0 || press0 || $("upPanel").classList.contains("on"))return false;
    if(!run.coach){
      let best=null;
      slots.forEach((s,i)=>{
        if(!s || ["trumpet","crown","clover"].includes(s.id))return;
        const p=choices(i)[0];if(!p)return;
        const diff=route(s,p.j)-route(s,i);
        if(diff>=5 && diff>(best?.diff||0))best={s,i,j:p.j,diff};
      });
      run.coach=best||{};
    }
    const {s,i,j}=run.coach;
    if(!s || slots[i]!==s || slots[j] || avoid(j))return false;
    slotEls[i].classList.add("st-guide-from");suggest(j);
    hint(L("배치 팁","TIP"),L(`${NM(byId[s.id])} → 초록 칸 · 경로 ${route(s,i)}% → ${route(s,j)}%`,`${NM(byId[s.id])} → green · Route ${route(s,i)}% → ${route(s,j)}%`));
    return true;
  }
  function outfit(s,rig){
    // 같은 영웅도 장비와 직업에 맞춰 조금씩 다른 박자로 움직인다.
    rig.el.dataset.stMotion=byId[s.id].class;
    const rate=byId[s.id].attack.rate;
    rig.el.style.setProperty("--st-beat",Math.max(1.2,Math.min(2.3,1.85/Math.sqrt(rate))).toFixed(2)+"s");
    if(s.r===4 && run.costume)rig.el.classList.add("st-fiend");
  }
  function encore(){
    const why=$("ecard").querySelector(".why"), line=why?.querySelector("b");
    const winners=Object.keys(run.dmg||{}).filter(id=>byId[id]&&run.dmg[id]>0)
      .sort((a,b)=>run.dmg[b]-run.dmg[a]).slice(0,3);
    if(!window.Victory || !winners.length || !line)return;
    const stage=document.createElement("div"), copy=document.createElement("div");
    stage.className="st-encore";stage.setAttribute("aria-hidden","true");
    copy.className="vc-caption";
    const cast=winners.map((id,i)=>{
      const spot=document.createElement("div"), rig=Victory.make(id,i?78:110);
      spot.className="vc-spot";
      outfit({id,r:GR(id)},rig);
      if(!DCH)Costume.dress(id,rig);
      if(i)rig.face(i===1?1:-1);
      spot.appendChild(rig.el);stage.appendChild(spot);
      return rig;
    });
    function celebrate(wait){
      cast.forEach((rig,i)=>Victory.play(winners[i],rig,wait+180*i));
    }
    copy.append(line,Victory.button(L("다시 보기","Replay"),()=>{
      celebrate(0);
      VX(winners[0],.65);
    }));
    why.classList.add("vc-show");why.replaceChildren(stage,copy);
    celebrate(390);
  }
  return {outfit,encore,controls,mark,better,count,marquee,capacity,credit,sample,stats,guide,clean,coaching};
})();
