// 무료 선물은 홈과 첫 정산에서 같은 카드를 사용한다. 미리보기는 전투 상태를 건드리지 않는다.
const FirstGift=(()=>{
  const list=()=>DATA.symbols.symbols, hero=id=>list().find(h=>h.id===id);
  const nm=id=>L(hero(id).ko,hero(id).name);
  const tiers=()=>DATA.rarities.rarities;
  const rank=id=>tiers().findIndex(t=>t.id===hero(id).grade);
  const rn=r=>L(tiers()[r].ko,tiers()[r].en);
  const img=id=>PRE.small(hero(id).art);
  const quiet=matchMedia("(prefers-reduced-motion:reduce)");
  function demo(stage,id,battle){
    const rig=Victory.make(id,Math.min(180,Math.round(204/(DATA.rigs.rigs[id]?.aspect||1))));
    stage.querySelector(".fg-star").append(rig.el);
    const canvas=stage.querySelector("canvas"), ctx=canvas.getContext("2d"), target=stage.querySelector(".fg-foe");
    let frame=0;
    const cancel=()=>cancelAnimationFrame(frame);
    const replay=()=>{
      cancel();
      const wait=quiet.matches?0:rig.play("attack")||130;
      const start=performance.now()+wait;
      let impact=false;
      const paint=now=>{
        if(!stage.isConnected || !stage.closest(".u-pnl.on"))return;
        const t=quiet.matches ? .47 : (now-start)/810;
        ctx.clearRect(0,0,560,214);
        if(t>1)return;
        if(t>=0){
          const hit=t>=.43;
          if(hit&&!impact){
            impact=true;
            if(!quiet.matches)target.animate([{transform:"translateX(0)"},{transform:"translateX(19px) rotate(10deg)",offset:.22},{transform:"none"}],{duration:310});
            if(battle)SFX.summon_pop();else window.SND?.timbre(id,"attack");
          }
          ctx.save();
          ctx.translate(hit||AttackArt.direct(id)?421:188+233*t/.43,112);
          ctx.scale(1.8,1.8);AttackArt.draw(ctx,id,hit?(t-.43)/.57:t/.43,hit);ctx.restore();
        }
        if(!quiet.matches)frame=requestAnimationFrame(paint);
      };
      frame=requestAnimationFrame(paint);
    };
    stage.onclick=replay;
    if(ctx)replay();else stage.disabled=true;
    return cancel;
  }
  // 현재 출전 명단에서 서로 짝이 될 수 있는 조합만 표시한다. 실제 효과는 둘 다 배치해야 발동한다.
  function swaps(id,preferred=[]){
    const roster=SAVE.team();
    const eligible=(key,team)=>(hero(key).synergy||[]).filter(other=>other!==key&&team.includes(other)&&hero(other)?.synergy?.includes(key));
    const options=roster.filter(k=>rank(k)===rank(id)).map(key=>{
      const after=roster.filter(k=>k!==key);
      const lost=eligible(key,after), gained=eligible(id,after);
      return {key,lost,gained,score:gained.length-lost.length-(preferred.includes(key)?3:0)};
    });
    return options;
  }
  function show(state,config){
    const {id,r,fresh,pool}=state.gift;
    const title=fresh?L("새 영웅!","New Hero!"):pool?L("공용 카드 +1","Shared Card +1"):L("영웅 카드 +1","Hero Card +1");
    let stop;
    const panel=UI.panel({t:title,icon:"u-star",color:"#6b3f8f",body:`
      <div class="fg-card" tabindex="-1" role="dialog" aria-label="${title}">
        <button type="button" class="fg-stage" data-tap-exact aria-label="${L("공격 다시 보기","Replay attack")}">
          <i class="fg-star"></i><img class="fg-foe" src="art/mob-chip_blue.webp" alt="">
          <canvas width="560" height="214"></canvas><span>${rn(r)}</span>
          <b>${L("공격 다시 보기","Replay attack")} ↻</b>
        </button>
        <h2>${nm(id)}</h2>
        <div class="fg-skill">${L(`공격 ${Awakening.goal}회 후 각성`,`After ${Awakening.goal} attacks`)} · ${Awakening.trait(id)}</div>
        <div class="fg-action" aria-live="polite"></div>
        <button type="button" class="fg-next" data-tap-exact>${config.go} ›</button>
      </div>`,onclose:()=>{stop?.();panel.onkeydown=null;config.close();}});
    panel.querySelector(".fg-card").focus({preventScroll:true});
    const action=panel.querySelector(".fg-action"),next=panel.querySelector(".fg-next");
    function draw(){
      const team=SAVE.inTeam(id), level=SAVE.lv(id), max=level>=SAVE.MAX;
      const prompt=team?L("출전 중","In lineup"):L("보유 중 · 명단 밖","Collected · Benched");
      let html="";
      if(!team){
        const choices=swaps(id,config.preferred);
        const best=Math.max(...choices.map(opt=>opt.score));
        if(choices.length<SAVE.TEAM_N)html=`<button type="button" data-swap="" data-tap-exact>${L("출전 명단에 넣기","Add to lineup")}</button>`;
        else html=`<p>${L("교체할 동료 선택 · 잃는 짝(−) 새 짝(+)","Swap one · Duo lost (−) or gained (+)")}</p>
          <div class="fg-choices">${choices.map(({key,lost,gained,score})=>{
            const rec=score===best&&choices.some(o=>o.score<best);
            return `<button type="button" data-swap="${key}" data-tap-exact class="${rec?"fg-good":""}">
              <img src="${img(key)}" alt="">${nm(key)}
              ${lost.map(x=>`<small class="fg-lost">− ${nm(x)}</small>`).join("")}
              ${gained.map(x=>`<small>+ ${nm(x)}</small>`).join("")}
              ${lost.length||gained.length?"":`<small>${L("변화 없음","No change")}</small>`}
              ${rec?`<strong>${L("추천","Best fit")}</strong>`:""}</button>`;
          }).join("")}</div>`;
      }else if(fresh){
        const enabled=SAVE.debutHero()===id;
        if(SAVE.debutChoice(id))html+=`<button type="button" class="fg-cast" data-cast data-tap-exact aria-pressed="${enabled}">
          ${enabled?"✓ ":""}${L(`일반 전투 첫 ${rn(r)} 소환에 지정`,`Feature on first ${rn(r)} match`)}<small>${L("등급 확률은 그대로 · 한 번만","Standard runs · Once · Tier odds unchanged")}</small></button>`;
      }else if(!state.upgraded&&(SAVE.canUp(id)||SAVE.canStar(id))){
        const need=max?SAVE.starNeed(id):SAVE.need(id), cost=SAVE.cost(id);
        const tx=max?L(`별 +1 · 카드 ${need}장`,`Star +1 · ${need} cards`):L(`레벨 ${level+1} · 카드 ${need}장 + ${cost}칩`,`Level up · ${need} card${need===1?"":"s"} + ${cost} chips`);
        html=`<button type="button" data-up data-tap-exact>${tx}</button>`;
      }else if(state.upgraded)html=`<p>${L("피해","Damage")} +${Math.round((SAVE.mul(id)-1)*100)}%</p>`;
      else{
        const need=max?SAVE.starNeed(id):SAVE.need(id);
        if(need){
          const cost=SAVE.cost(id), gap=cost-SAVE.chips;
          const chips=gap>0 ? L(`${gap}칩 부족`,`${gap} more chip${gap===1?"":"s"} needed`)
            : L(`${cost}칩 준비 완료`,`${cost} chips ready`);
          html=`<p>${pool?rn(r)+" ":""}${L("카드","Cards")} ${SAVE.cards(id)}/${need}${max?"":" · "+chips}</p>`;
        }
      }
      if(state.swap!==undefined && team)html+=`<button class="fg-undo" data-undo type="button" data-tap-exact>↶ ${L("교체 취소","Undo swap")}${state.swap?" · "+nm(state.swap):""}</button>`;
      const stars=SAVE.star(id);
      action.innerHTML=`<b>${state.upgraded?L("성장 완료","Upgraded"):prompt} · Lv.${level}${stars?" ★"+stars:""}</b>${html}`;
    }
    action.onclick=e=>{
      const b=e.target.closest("button");
      if(!b||b.disabled||!action.contains(b))return;
      if(b.hasAttribute("data-up")){
        if(state.upgraded||!(SAVE.lv(id)>=SAVE.MAX?SAVE.starUp(id):SAVE.up(id)))return;
        state.upgraded=true;
      }else if(b.hasAttribute("data-cast")){
        SAVE.debut(id,SAVE.debutHero()!==id);
      }else{
        const undo=b.hasAttribute("data-undo");
        const out=undo?id:b.dataset.swap, incoming=undo?state.swap:id;
        SAVE.batch(()=>{
          if(out && SAVE.setTeam(out,false)!=="ok")return;
          if(incoming && SAVE.setTeam(incoming,true)!=="ok"){if(out)SAVE.setTeam(out,true);return;}
          state.swap=undo?undefined:out;
        });
      }
      config.sound();UI.hap("success");draw();
    };
    draw();
    const buttons=panel.querySelectorAll(".fg-card button");
    buttons.forEach(b=>b.disabled=true);
    setTimeout(()=>buttons.forEach(b=>b.disabled=false),380);
    next.onclick=()=>{
      if(next.disabled||!panel.classList.contains("on")||!next.isConnected)return;
      UI.closePanel();config.start();
    };
    panel.onkeydown=e=>{if(e.key==="Escape"){e.stopPropagation();UI.closePanel();}};
    stop=demo(panel.querySelector(".fg-stage"),id,config.battle);
  }
  function home(gift){
    show({gift},{go:L("홈으로","Back to lobby"),close:()=>CREW.home(),start:()=>{},sound:()=>SND.play("ui_press",.5)});
  }
  function bind(card,why){
    if(!run.training||!run.reward||SPECIAL||!SAVE.firstBoxReady())return;
    const host=card.querySelector(".eprog");if(!host)return;
    const btn=document.createElement("button");
    btn.className="fg-open";btn.type="button";btn.dataset.tapExact="";
    btn.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#ce4937" stroke="#211710" stroke-width="5" d="M8 26h48v33H8zM4 16h56v14H4z"/><path fill="#ffda72" stroke="#211710" stroke-width="4" d="M26 16h12v43H26zM7 24h50"/></svg>${L("첫 선물 · 무료 럭키박스 열기","First gift · Open free Lucky Box")} ›`;
    host.querySelector(".enext")?.remove();host.appendChild(btn);
    const state={},preferred=Recap.bestPair(why)?.ids||[];
    btn.onclick=()=>{
      if(!btn.isConnected||overlayMode!=="end"||document.querySelector(".u-pnl.on"))return;
      if(!state.gift){
        state.gift=SAVE.claimFirstBox(list().map(s=>({id:s.id,r:rank(s.id)})))?.[0];
        if(!state.gift){btn.remove();return;}
        btn.innerHTML=`<img src="${img(state.gift.id)}" alt="">${L("선물 확인","View gift")} · ${nm(state.gift.id)} ›`;
        SFX.rare_shine(Math.max(2,state.gift.r));UI.hap("success");
      }
      game.inert=true;
      show(state,{battle:true,preferred,sound:()=>SFX.pick_up(),go:NEXT?L(`다음 ${FTAG(FLOOR_N+1)} 준비`,`Prepare for ${FTAG(FLOOR_N+1)}`):L("다시 도전 · 티켓 1장","Play again · 1 ticket"),
        start:()=>$("start").click(),close:()=>{
          game.inert=false;
          const previous=card.querySelector(".rr-duo");
          if(previous)previous.outerHTML=Recap.duo(why);
          btn.focus({preventScroll:true});
        }});
    };
  }
  return {bind,home,swaps};
})();
