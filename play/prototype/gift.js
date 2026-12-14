// 첫 정산 화면에서 홈의 무료 상자를 한 번만 연다. 닫은 뒤에도 같은 카드로 돌아올 수 있다.
const FirstGift=(()=>{
  function bind(card){
    if(!run.training || !run.reward || SPECIAL || !SAVE.firstBoxReady()) return;
    const host=card.querySelector(".eprog");
    if(!host) return;
    const btn=document.createElement("button");
    btn.className="fg-open"; btn.type="button"; btn.dataset.tapExact="";
    btn.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#ce4937" stroke="#211710" stroke-width="5" d="M8 26h48v33H8zM4 16h56v14H4z"/><path fill="#ffda72" stroke="#211710" stroke-width="4" d="M26 16h12v43H26zM32 16C5 19 6-8 25 6ZM32 16C59 19 58-8 39 6Z"/></svg>${L("첫 선물 · 무료 럭키박스 열기","First gift · Open free Lucky Box")} ›`;
    host.querySelector(".enext")?.remove();
    host.appendChild(btn);
    let gift,upgraded=false;
    btn.onclick=()=>{
      if(!btn.isConnected || overlayMode!=="end" || document.querySelector(".u-pnl.on")) return;
      if(!gift){
        const pool=SYM.map(s=>({id:s.id,r:GR(s.id)}));
        gift=SAVE.claimFirstBox(pool)?.[0];
        if(!gift){ btn.remove();return; }
        btn.innerHTML=`<img src="${ART(gift.id)}" alt="">${L("선물 확인","View gift")} · ${NM(byId[gift.id])} ›`;
        SFX.rare_shine(Math.max(2,gift.r)); UI.hap("success");
      }
      const {id,r,fresh,pool}=gift, name=NM(byId[id]);
      const title=fresh ? L("새 영웅!","New Hero!") : pool ? L("공용 카드 +1","Shared Card +1") : L("영웅 카드 +1","Hero Card +1");
      const go=NEXT ? L(`다음 ${FTAG(FLOOR_N+1)} 준비`,`Prepare for ${FTAG(FLOOR_N+1)}`) : L("다시 도전 · 티켓 1장","Play again · 1 ticket");
      const panel=UI.panel({t:title,icon:"u-star",color:"#6b3f8f",body:`
        <div class="fg-card" tabindex="-1" role="dialog" aria-label="${title}">
          <div class="fg-stage"><img src="${ARTBIG(id)}" alt=""><span style="background:${RBG(r)}">${RN(r)}</span></div>
          <h2>${name}</h2>
          <div class="fg-skill">${L("각성","Awaken")} · ${Stage.trait(id)}</div>
          <div class="fg-action" aria-live="polite"></div>
          <button type="button" class="fg-next" data-tap-exact>${go} ›</button>
        </div>`,onclose:()=>{
          game.inert=false; panel.onkeydown=null;
          btn.focus({preventScroll:true});
        }});
      game.inert=true;
      panel.querySelector(".fg-card").focus({preventScroll:true});
      const action=panel.querySelector(".fg-action"), next=panel.querySelector(".fg-next");
      const draw=()=>{
        const team=SAVE.inTeam(id);
        const lv=SAVE.lv(id), star=SAVE.star(id), max=lv>=SAVE.MAX;
        let actionHTML="";
        if(!team){
          const other=SAVE.team().filter(key=>GR(key)===r);
          if(other.length<SAVE.TEAM_N) actionHTML=`<button type="button" data-swap="" data-tap-exact>${L("출전 명단에 넣기","Add to lineup")}</button>`;
          else actionHTML=`<p>${L("이 영웅과 교체할 동료를 고르세요","Choose a hero to replace in your lineup")}</p>
            <div class="fg-choices">${other.map(key=>`<button type="button" data-swap="${key}" data-tap-exact><img src="${ART(key)}" alt="">${NM(byId[key])}</button>`).join("")}</div>`;
        }else if(!fresh && !upgraded && (SAVE.canUp(id) || SAVE.canStar(id))){
          const need=max ? SAVE.starNeed(id) : SAVE.need(id), cost=SAVE.cost(id);
          const text=max ? L(`별 +1 · 카드 ${need}장`,`Star +1 · ${need} cards`) :
            L(`레벨 ${lv+1}로 올리기 · 카드 ${need}장 + ${cost}칩`,`Level up to ${lv+1} · ${need} card${need===1?"":"s"} + ${cost} chips`);
          actionHTML=`<button type="button" data-up data-tap-exact>${text}</button>`;
        }else if(!fresh && !upgraded){
          const need=max ? SAVE.starNeed(id) : SAVE.need(id);
          if(need){
            const cost=max ? "" : L(` · ${SAVE.cost(id)}칩 필요`,` · ${SAVE.cost(id)} chips required`);
            actionHTML=`<p>${pool ? RN(r)+" " : ""}${L("카드","Cards")} ${SAVE.cards(id)}/${need}${cost}</p>`;
          }
        }
        const state=team ? L("출전 중","In lineup") : L("보유 중","Collected");
        if(upgraded) actionHTML=`<p>${L("피해","Damage")} +${Math.round((SAVE.mul(id)-1)*100)}%</p>`;
        action.innerHTML=`<b>${upgraded ? L("성장 완료","Upgraded") : state} · ${L("레벨 ","Lv.")}${lv}${star?" ★"+star:""}</b>${actionHTML}`;
      };
      action.onclick=e=>{
        const target=e.target.closest("button");
        if(!target || target.disabled || !action.contains(target)) return;
        if(target.hasAttribute("data-up")){
          if(upgraded || !(SAVE.lv(id)>=SAVE.MAX ? SAVE.starUp(id) : SAVE.up(id))) return;
          upgraded=true;
        }else{
          const out=target.dataset.swap;
          SAVE.batch(()=>{
            if(out && SAVE.setTeam(out,false)!=="ok") return;
            if(SAVE.setTeam(id,true)!=="ok" && out) SAVE.setTeam(out,true);
          });
        }
        SFX.pick_up(); UI.hap("success"); draw();
      };
      draw();
      // 상자를 연 손가락이 같은 위치의 교체·업그레이드·티켓 버튼을 곧바로 누르지 않게 한다.
      const buttons=panel.querySelectorAll(".fg-card button");
      buttons.forEach(b=>{b.disabled=true;b.classList.add("no");});
      setTimeout(()=>buttons.forEach(b=>{b.disabled=false;b.classList.remove("no");}),380);
      next.onclick=()=>{
        if(next.disabled || !panel.classList.contains("on") || !next.isConnected) return;
        UI.closePanel();
        $("start").click();
      };
      panel.onkeydown=e=>{if(e.key==="Escape"){ e.stopPropagation(); UI.closePanel(); }};
    };
  }
  return {bind};
})();
