// 미리보기와 실제 합치기가 같은 후보를 사용한다. 창을 여는 것만으로는 추첨하지 않는다.
const MergePanel=(()=>{
  const pool=r=>window.TUT?.on && r===1 ? [byId.clover] : HEROES(r);
  const amount=(n,clap)=> (clap?5:0)+(n>1?3*n*(clap?2:1):0);
  const duo=(id,ids)=>byId[id].synergy?.some(other=>ids.has(other));
  const field=list=>new Set(list.filter(Boolean).map(s=>s.id));
  function losses(indices){
    const rest=slots.filter((s,i)=>s&&!indices.includes(i));
    const before=field(slots), after=field(rest);
    const candidates=indices.length===1?pool(slots[indices[0]].r+1):[];
    const pairs=[...after].filter(id=>duo(id,before)&&!duo(id,after)&&
      (!candidates.length||candidates.some(h=>!byId[id].synergy.includes(h.id))));
    const lost=Combos.lost(rest);
    const group=Math.max(...indices.map(i=>Plans.group(slots[i])));
    if(group>1)lost.push(L("3인조 ×","Trio ×")+group);
    if(pairs.length)lost.unshift(L("짝 +12%","Duo +12%")+" · "+pairs.map(id=>NM(byId[id])).join(", "));
    return lost;
  }
  function warnAll(indices){
    const warn=indices.length && !window.TUT?.on && losses(indices).length;
    $("mr-warning").hidden=!warn;
    if(selected>=0 && slots[selected] && $("mr-loss")) warning(selected);
  }
  function warning(i){
    const lost=losses([i]), el=$("mr-loss");
    el.hidden=!lost.length;
    const maybe=lost.length && pool(slots[i].r+1).some(h=>byId[slots[i].id].synergy?.some(id=>byId[id].synergy?.includes(h.id) && slots.some(s=>s?.id===id)));
    el.textContent=lost.length?(maybe?L("해제 가능 · ","At risk · "):L("해제 · ","Ends · "))+lost.join(" / "):"";
    const tip=$("pop").querySelector(".mr-tip");
    const text=slots[i].pinned ? L("이 셋은 직접 합칠 때까지 유지돼요","These 3 stay until you tap MERGE")
      : L("5초 안에 또 합치면 콤보 토큰을 받아요","Merge again within 5s for bonus tokens");
    if(tip.textContent!==text)tip.textContent=text;
  }
  function preview(i){
    const nr=slots[i].r+1, heroes=pool(nr), n=heroes.length;
    const p=n===1?L("100% 확정","100% guaranteed"):L("각 ","")+parseFloat((100/n).toFixed(1))+"%"+L(""," each");
    const pop=$("pop"), stats=pop.querySelector(".sk"), btn=document.createElement("button");
    const summary=document.createElement("div");
    summary.className="mr-offer";
    summary.innerHTML=`<div class="mr-title">${L("합치면 한 명이 등장해요","Merge to get one hero")}</div><div class="mr-deck">
      <div class="mr-rank"><b class="b-ko" style="background:${RBG(nr)}">${RN(nr)}</b><span>${p}</span></div>
      ${heroes.map(h=>`<div class="mr-pick" data-hero="${h.id}"><img src="${ART(h.id)}" alt=""><span>${NM(h)}</span></div>`).join("")}
      </div><div id="mr-loss" hidden></div>
      <div class="mr-tip"></div>`;
    stats.before(summary);
    warning(i);
    btn.type="button"; btn.className="st-read-skill mr-switch";
    pop.querySelector(".cnt,.st-read-skill").replaceWith(btn);
    stats.classList.remove("st-short");
    const show=on=>{
      summary.hidden=!on; stats.style.display=on?"none":"flex";
      stats.scrollTop=0;
      btn.textContent=on?L("정보","Stats"):L("결과","Odds");
      btn.setAttribute("aria-expanded",String(!on));
    };
    show(true);
    btn.onclick=()=>{SFX.ui_press();show(summary.hidden);};
    hint();
  }
  // 연속 보상은 게임 배속과 별개로 5초. 추가 타이머 없이 전투 프레임에서만 갱신한다.
  const span=5000;
  let chain=0, expires=0, tenth=0, pausedAt=0, clap=false;
  function hint(){
    const el=$("popMerge")?.querySelector("small");
    if(!el||!slots[selected]||!$("mr-loss")) return;
    el.textContent=chain ? (tenth/10).toFixed(1)+L("초","s")+" · +"+amount(chain+1,clap) : "3/3 → "+RN(slots[selected].r+1);
  }
  function reset(){
    chain=expires=tenth=pausedAt=0;
    $("mr-chain").classList.remove("on");
  }
  function tick(t){
    if(!chain)return;
    if(!running){pausedAt ||= t;return;}
    if(pausedAt){expires+=t-pausedAt;pausedAt=0;}
    const step=Math.min(50,Math.ceil((expires-t)/100));
    if(step===tenth && clap===has("combo"))return;
    if(step<=0){reset();if(selected>=0)hint();return;}
    tenth=step;clap=has("combo");
    $("mr-clock").textContent=(tenth/10).toFixed(1)+L("초","s");
    $("mr-bar").style.transform="scaleX("+tenth/50+")";
    $("mr-next").textContent=L("다음 합치기","Next merge")+" +"+amount(chain+1,clap);
    if(selected>=0)hint();
  }
  function start(nr){
    if(window.TUT?.hold) return {combo:1,reward:0};
    const now=performance.now();
    tick(now);
    chain++; expires=now+span; tenth=0;
    $("mr-count").textContent=L("콤보","Combo")+" ×"+chain;
    $("mr-chain").style.setProperty("--mr-color",RBG(nr));
    $("mr-chain").classList.add("on");
    tick(now);
    return {combo:chain,reward:amount(chain,clap)};
  }
  return {pool,preview,warnAll,reset,tick,start};
})();
