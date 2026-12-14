// 복귀 홈. 기존 단추와 열림 조건은 유지하고, 현재 층과 출전 명단을 같은 무대에서 보여 준다.
(()=>{
  if(document.body.classList.contains("lr-debut")) return;
  const phone=document.querySelector(".phone"), $=id=>document.getElementById(id);
  const find=q=>phone.querySelector(q);
  const heroes=DATA.symbols.symbols, hero=id=>heroes.find(s=>s.id===id);
  const name=s=>L(s.ko,s.name), icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const btn=(key,ic,title)=>`<button type="button" data-nh="${key}" data-tap-exact>${icon(ic)}<b>${title}</b></button>`;
  const names={
    crew:L("크루","Crew"), growth:L("성장","Growth"), map:L("무대","Stages"),
    shop:L("상점","Shop"), goals:L("미션","Quests")
  };
  const groups={growth:["chipsKey","passKey"],shop:["shopKey","sOffer"],goals:["sMis","sDaily","sMail","sAch","sRank"]};
  const stage=document.createElement("section");
  stage.className="nh-stage";
  stage.innerHTML=`<div class="nh-art"></div><i class="nh-beams"></i><i class="nh-deck"></i>
    <div class="nh-host" aria-hidden="true"></div><div class="nh-cast"></div>`;
  find(".lr-proscenium").before(stage);
  const plaque=find(".dock .mode");
  plaque.insertAdjacentHTML("beforeend",`<span class="nh-target"></span>`);
  homeKey(plaque);
  const nav=document.createElement("nav");
  nav.className="nh-nav";nav.setAttribute("aria-label",L("메뉴","Menu"));
  const tray=document.createElement("section");
  tray.className="nh-tray";tray.hidden=true;
  tray.innerHTML=`<div class="nh-shade"></div><div class="nh-sheet" role="dialog" aria-modal="true" aria-labelledby="nh-title">
    <header><h2 id="nh-title"></h2><button type="button" aria-label="${L("닫기","Close")}">${icon("u-x")}</button></header>
    <div class="nh-body"></div></div>`;
  nav.innerHTML=btn("growth","i-chips",names.growth)+btn("map","i-trophy",names.map)+btn("shop","i-shop",names.shop)+btn("goals","i-scroll",names.goals);
  homeKey($("crewKey"),names.crew);
  nav.prepend($("crewKey"));
  nav.querySelector('[data-nh="map"] svg').innerHTML='<path fill="#ffdb85" stroke="#251720" stroke-width="4" d="M4 6H60V51Q47 51 40 30V16H24V30Q17 51 4 51Z"/><path fill="#ce4035" stroke="#251720" stroke-width="3" d="M4 6Q22 7 13 31L18 54H4ZM60 6Q42 7 51 31L46 54H60Z"/><path d="M32 20L37 31L48 32L39 39L41 51L32 45L23 51L25 39L16 32L27 31Z" fill="#fff5c7" stroke="#261722" stroke-width="3"/>';
  nav.querySelector('[data-nh="map"] svg').setAttribute("viewBox","0 0 64 64");
  phone.append(nav,tray);
  const actions=Object.values(groups).flat().map(id=>$(id));
  const body=tray.querySelector(".nh-body"), closeButton=tray.querySelector("button");
  for(const el of actions){
    el.classList.add("nh-item");for(const k of ["top","left","right"])el.style.removeProperty(k);
    el.hidden=true;homeKey(el);body.append(el);
  }
  const close=()=>{
    if(tray.hidden)return;
    const opener=nav.querySelector('[aria-expanded="true"]');
    tray.hidden=true;nav.inert=stage.inert=false;
    for(const node of [find(".topbar"),find(".dock")]) node.inert=false;
    opener?.setAttribute("aria-expanded","false"); opener?.focus({preventScroll:true});
  };
  const slot=document.createElement("div");slot.className="nh-extra";body.prepend(slot);
  const show=key=>{
    $("nh-title").textContent=names[key];
    actions.forEach(el=>{el.hidden=!groups[key].includes(el.id);});
    slot.replaceChildren();
    if(key==="growth"){
      const ready=heroes.filter(h=>SAVE.inTeam(h.id)&&(SAVE.canUp(h.id)||SAVE.canStar(h.id)));
      const guest=heroes.find(h=>SAVE.inTeam(h.id)&&SAVE.debutChoice(h.id)&&SAVE.battle()?.state?.debutUsed!==h.id);
      const h=ready[0]||guest||hero(SAVE.team()[0]);
      if(h)slot.innerHTML=`<button data-hero="${h.id}" class="nh-grow">
        <img src="${PRE.small(h.art)}" alt=""><span>${ready.length?L("지금 성장 가능","Ready to upgrade"):L("영웅 살펴보기","Explore your crew")}
        <b>${name(h)} · Lv.${SAVE.lv(h.id)}</b></span><strong>›</strong></button>`;
      if(guest){
        const chip=document.createElement("button");
        chip.type="button";chip.className="nh-debut";chip.dataset.tapExact="";
        const draw=()=>{
          const on=SAVE.debutHero()===guest.id;
          const t=DATA.rarities.rarities.find(r=>r.id===guest.grade);
          chip.setAttribute("aria-pressed",String(on));
          chip.innerHTML=`<b>${on?"✓ ":""}${name(guest)} · ${L(`첫 ${t.ko} 소환 지정`,`First ${t.en} match`)}</b>
            ${L("일반 전투 한 번 · 등급 확률 유지","Once in standard play · Tier odds unchanged")}`;
        };
        chip.onclick=e=>{
          e.stopPropagation();SAVE.debut(guest.id,SAVE.debutHero()!==guest.id);
          UI.hap("select");draw();refresh();
        };
        draw();slot.append(chip);
      }
    }
    if(key==="growth")window.Mastery?.menu(slot);
    if(key==="goals")window.Playbill?.menu(slot);
    nav.querySelector('[data-nh="'+key+'"]').setAttribute("aria-expanded","true");
    nav.inert=stage.inert=true;
    for(const node of [find(".topbar"),find(".dock")])node.inert=true;
    tray.hidden=false;body.scrollTop=0;closeButton.focus({preventScroll:true});
    SND.play("ui_press",.45);
  };
  tray.addEventListener("click",e=>{
    const el=e.target.closest(".nh-item,button,.nh-shade");
    if(!el||el.classList.contains("lockf"))return;
    close();
    if(el.dataset.hero)CREW.open(el.dataset.hero);
  });
  addEventListener("keydown",e=>{ if(e.key==="Escape"&&!tray.hidden)close(); });
  nav.addEventListener("click",e=>{
    const key=e.target.closest("[data-nh]")?.dataset.nh;
    if(key==="map")FLOORS.open();else if(groups[key])show(key);
  });
  function badges(){
    for(const [key,ids] of Object.entries(groups)){
      const some=ids.some(id=>!$(id).classList.contains("lockf")&&[...$(id).querySelectorAll(".badge")].some(b=>b.style.display!=="none"));
      nav.querySelector('[data-nh="'+key+'"]').classList.toggle("nh-dot",some||(key==="goals"&&!!window.Playbill?.pending()));
    }
  }
  const watch=new MutationObserver(badges);
  for(const el of actions)watch.observe(el,{subtree:true,attributes:true,attributeFilter:["style","class"]});
  const host=find(".nh-host");
  const reduced=matchMedia("(prefers-reduced-motion:reduce)");
  let cast=[],lastRoom="",lastTeam="",imageFiles=[];
  function refresh(){
    const record=SAVE.battle(), {mode,floor}=SAVE.sel(), devil=mode==="devil";
    const f=(devil?DATA.floors.devil.floors:DATA.floors.floors)[floor-1];
    const boss=DATA.enemies.bosses.find(s=>s.id===f.boss);
    if(lastRoom!==mode+floor){
      lastRoom=mode+floor;
      find(".nh-art").innerHTML=PRE.mural(floor,devil);
      find(".nh-target").innerHTML=`<span>${L("층 보스","Floor boss")}<b>${name(boss).replace(/-/g,'‑')}</b></span>
        <i><img src="${PRE.small(boss.art)}" alt=""></i>`;
      find(".nh-target").classList.toggle("nh-shadow",!SAVE.cleared(mode,floor));
    }
    const team=SAVE.team().filter(id=>hero(id));
    const pick=team.includes(SAVE.debutHero())?SAVE.debutHero():team.slice().sort((a,b)=>SAVE.lv(b)-SAVE.lv(a))[0];
    const partner=hero(pick)?.synergy?.find(id=>id!==pick&&team.includes(id))||team.find(id=>id!==pick);
    const pair=[pick,partner].filter(Boolean);
    const look=pair.map(id=>id+"-"+SAVE.mastery(id).worn).join();
    if(lastTeam!==look){
      lastTeam=look;
      const layer=find(".nh-cast");
      layer.replaceChildren();
      cast=pair.map((id,i)=>{
        const button=document.createElement("button");
        const height=Math.min(222,Math.round(194/(DATA.rigs.rigs?.[id]?.aspect||1)));
        button.type="button";button.dataset.nhHero=id;
        button.setAttribute("aria-label",name(hero(id)));
        const small=RIG.small;RIG.small=true;
        let rig;
        try{rig=Victory.make(id,height);}finally{RIG.small=small;}
        Costume.dress(id,rig);
        rig.face(i?-1:1);button.append(rig.el);layer.append(button);
        button.onclick=()=>{ UI.hap("light"); if(!reduced.matches){
          Victory.play(id,rig);
          const t=Costume.selected();if(t)Costume.burst(layer,t,true);
        }else CREW.open(id); };
        return {id,rig};
      });
    }
    imageFiles=[devil?"art/devil.webp":"art/tower.webp",...pair.map(id=>PRE.small(hero(id).art))];
    if(!record&&!SAVE.tutOn()&&!SAVE.firstPending()){
      const next=SAVE.debutHero();
      find("#play .sh").textContent=L("전투 준비","PREPARE");
      find("#play .sub").textContent=next&&hero(next)?L(`${name(hero(next))} 첫 출전`,`Debut · ${name(hero(next))}`):L("층 정보 보기","Preview the floor");
    }
    badges();
  }
  document.body.classList.add("nh-home");
  window.Lobby={refresh,assets:()=>imageFiles,close};
  refresh();
  if(!window.DebutScene?.mount(host,true))host.innerHTML='<img src="art/reels/lucky_C_1.webp" alt="">';
  let beat=0;
  const timer=setInterval(()=>{
    if(document.hidden||reduced.matches||!tray.hidden||document.querySelector(".u-pnl.on,.u-scr.on,#floors.on"))return;
    const lead=cast[beat++%cast.length];if(lead)Victory.play(lead.id,lead.rig);
  },5600);
  addEventListener("pagehide",()=>{clearInterval(timer);watch.disconnect();},{once:true});
})();
