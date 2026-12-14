// 개인 기록전. 일반 전투를 이어 하는 중에도 주간 도전으로 안전하게 다녀올 수 있다.
window.Playbill=(()=>{
  const art=b=>PRE.small(b.art), title=b=>L(b.ko,b.name), fmt=n=>UI.fmt(n);
  const coins='<svg aria-hidden="true"><use href="#i-chips"/></svg>';
  const boss=s=>DATA.enemies.bosses.find(b=>b.id===DATA.floors.floors[s.floor-1].boss);
  const next=s=>s.goals.find(g=>!g.done);
  const available=s=>s.goals.filter(g=>g.done && !g.got);
  const pending=()=>available(SAVE.showdown()).length>0;
  const time=ms=>{
    const hr=Math.floor(ms/36e5),d=Math.floor(hr/24);
    if(hr===0)return L(`${Math.ceil(ms/6e4)}분 남음`,`${Math.ceil(ms/6e4)}m left`);
    return L(`${d?d+"일 ":""}${hr%24}시간 남음`,`${d?d+"d ":""}${hr%24}h left`);
  };
  const ticket=(s,b)=>`<div class="wk-front">${PRE.mural(s.floor,false)}
    <div class="wk-cut"><img alt="" src="${art(b)}"></div>
    <div class="wk-bill"><span>${time(s.ends)}</span><b>${title(b)}</b>
    <small>${L(b.skill,b.skill_en||b.skill)}</small></div>
    <i></i></div>`;
  let sc,timer;
  function menu(slot){
    const s=SAVE.showdown();
    if(!s.open)return;
    const b=boss(s),aim=next(s),n=available(s).length;
    const entry=document.createElement("button");
    entry.type="button";entry.className="wk-ticket";entry.setAttribute("data-tap-exact","");
    entry.innerHTML=`<span class="wk-inset"><img src="${art(b)}" alt=""></span>
      <span><b>${L("주간 보스","Weekly Boss")}</b>
      <small>${n?L(`받을 보상 ${n}개`,`${n} ready to claim`):aim?fmt(s.total)+" / "+fmt(aim.n):L("목표 달성","All goals met")}</small></span>
      <strong>${L("60초 · 무료","60s · FREE")}</strong>`;
    entry.classList.toggle("wk-lit",!!n);entry.onclick=()=>open();slot.append(entry);
    window.Mastery?.menu(slot);
  }
  function render(){
    const s=SAVE.showdown(),b=boss(s),goal=next(s)||s.goals[s.goals.length-1];
    const pct=Math.min(100,100*s.total/goal.n);
    sc.head(L("주간 보스","Weekly Boss"),UI.cur({n:SAVE.chips}));
    sc.body.dataset.week=s.week;
    sc.body.innerHTML=`${ticket(s,b)}
      <section class="wk-paper">
        <div class="wk-best"><b>${L("이번 주 누적 피해","Weekly damage")}</b><span>${L("월요일 0시 교체","Resets Monday")}</span></div>
        <div class="wk-amt">${fmt(s.total)}<small>${pct===100?L("목표 달성!","All goals met!"):" / "+fmt(goal.n)}</small></div>
        <div class="wk-ink"><i style="width:${pct}%"></i></div>
        <div class="wk-awards">${s.goals.map(g=>`<button type="button" data-wk-claim="${g.i}" class="${g.got?"wk-taken":g.done?"wk-ready":""}" ${g.done&&!g.got?"":"disabled"}>
          <b>${fmt(g.n)}</b><span>${coins}${fmt(g.chips)}</span>
          <small>${g.got?L("수령 완료","Claimed"):g.done?L("받기","Claim"):L("미달성","Locked")}</small>
        </button>`).join("")}</div>
        <p>${L("매 판 보스에게 준 피해와 60초 도전 기록이 쌓여요. 각 보상은 일주일에 한 번 받아요.","Every boss hit counts, including the 60s challenge. Earn each prize once a week.")}</p>
        ${s.bank?`<p class="wk-bank">${L("지난주 미수령 보상 자동 지급","Last week's unclaimed prizes credited")} +${s.bank}</p>`:""}
      </section>
      <section class="wk-run">
        <div><b>${L("60초 최고 기록","60s best")}</b><strong>${s.tries?fmt(s.best):"—"}</strong>
          <span>${L(`${s.tries}회 도전`,`${s.tries} ${s.tries===1?"try":"tries"}`)}</span></div>
        <p>${L("내 팀으로 바로 보스전 · 티켓 소모 없음","Your team goes straight to the boss · No ticket")}</p>
        <button type="button" data-wk-start data-tap-exact>${L("60초 도전","Play 60s")}</button>
        <small>${L("저장한 판은 유지돼요 · 주간 피해만 기록","Keeps your saved run · Weekly damage only")}</small>
      </section>`;
  }
  function open(){
    if(!SAVE.showdown().open)return;
    if(!sc){
      sc=UI.screen("wk-showdown");
      sc.onclose=()=>{clearInterval(timer);window.Lobby?.refresh();};
      sc.body.addEventListener("click",e=>{
        const claim=e.target.closest("[data-wk-claim]");
        if(claim){
          const n=SAVE.takeBoss(+sc.body.dataset.week,+claim.dataset.wkClaim);
          render();window.Lobby?.refresh();
          if(n){
            UI.hap("success");SND.play("stack",.6);UI.toast(L("칩 +","Chips +")+fmt(n));
          }
        }else if(e.target.closest("[data-wk-start]")){
          if(+sc.body.dataset.week!==SAVE.showdown().week){render();return;}
          SND.play("ui_press",.55);UI.hap("light");
          location.href="battle.html?showdown=1";
        }
      });
    }
    render();sc.body.scrollTop=0;sc.open();clearInterval(timer);
    timer=setInterval(()=>{
      const s=SAVE.showdown();
      if(+sc.body.dataset.week!==s.week)render();
      else sc.body.querySelector(".wk-bill span").textContent=time(s.ends);
    },15000);
  }
  return {menu,open,pending};
})();
