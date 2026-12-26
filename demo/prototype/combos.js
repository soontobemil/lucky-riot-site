// 영웅 조합. 같은 영웅이 여러 칸이어도 한 번만 적용한다.
const Combos = (() => {
  const recipes=[
    {id:"fruit", heroes:["cherry","lemon","orange"], color:"#bd402c", title:["과일 폭풍","Fruit Frenzy"], desc:["세 영웅 피해 +15%","The trio deals +15% damage"]},
    {id:"jack", heroes:["seven","bar","cherry"], color:"#855327", title:["슈퍼 잭팟","Super Jackpot"], desc:["세 영웅 치명타 확률 +6%p","The trio gains 6 points of crit chance"]},
    {id:"hex", heroes:["skull","blackcat"], color:"#74458d", title:["죽음의 저주","Death Hex"], desc:["6초마다 체력 1위 적이 2초간 받는 피해 +12%","Every 6s, the healthiest foe takes +12% damage for 2s"]},
    {id:"royal", heroes:["crown","trumpet"], color:"#25687b", title:["왕실 행진","Royal March"], desc:["모든 영웅 공격 속도 +6%","All heroes attack 6% faster"]},
    {id:"gold", heroes:["diamond","piggy"], color:"#35624b", title:["황금 경제","Gold Rush"], desc:["한 파도에 한 번 토큰 +3","Gain 3 tokens once per wave"]},
    {id:"volley", heroes:["heart","lemon","cherry"], color:"#a73268", title:["하트 연사","Heart Volley"], desc:["세 영웅 피해 +22%","These three deal +22% damage"]},
    {id:"brass", heroes:["bar","bell","clover"], color:"#8d5123", title:["황금 종","Golden Chime"], desc:["세 영웅 피해 +20%","These three deal +20% damage"]},
    {id:"disco", heroes:["soda","jukebox"], color:"#2b687c", title:["거품 무도회","Bubble Disco"], desc:["두 영웅 치명타 확률 +12%p","Both gain 12 points of crit chance"]}
  ];
  const symbols=Object.fromEntries(DATA.symbols.symbols.map(s=>[s.id,s]));
  const name=r=>L(...r.title), effect=r=>L(...r.desc);
  const ready=r=>SAVE.comboStatus(r.id)===1;
  const active=id=>run.ensembles?.active.has(id);
  const byRecipe=Object.fromEntries(recipes.map(r=>[r.id,r]));
  const member=(id,s)=>active(id) && byRecipe[id].heroes.includes(s.id);
  const power=s=>(member("fruit",s)?1.15:1)*(member("volley",s)?1.22:1)*(member("brass",s)?1.2:1);
  const crit=s=>member("jack",s) ? .06 : member("disco",s) ? .12 : 0;
  const tempo=()=>active("royal") ? 1.06 : 1;
  const present=list=>new Set(list.filter(s=>s?.units.some(u=>!u.hidden)).map(s=>s.id));
  function lost(rest){
    const before=present(slots), after=present(rest);
    return recipes.filter(r=>r.heroes.every(id=>before.has(id)) && r.heroes.some(id=>!after.has(id))).map(name);
  }
  function check(){
    if(run.paid) return;
    const state=run.ensembles ||= {active:new Set(),seen:new Set(),goldWave:-1,hexAt:0};
    const fielded=present(slots);
    const fresh=[];
    for(const r of recipes){
      if(!r.heroes.every(id=>fielded.has(id))){state.active.delete(r.id); continue;}
      state.active.add(r.id);
      if(!state.seen.has(r.id)){state.seen.add(r.id);fresh.push(r);}
    }
    if(fresh.length && !window.TUT?.on && !AUTO){
      const names=fresh.map(name).join(" · ");
      FX.label(360,440,names,"epic");
      SFX.duo();
    }
    if(active("gold") && state.goldWave!==waveI){
      state.goldWave=waveI;
      const p=gpos(slotEls[slots.findIndex(s=>s?.id==="piggy")]);
      addTokens(3,p);
    }
    if(active("hex") && GT>=state.hexAt){
      let target=null;
      for(const e of live()) if(!target || e.hp>target.hp) target=e;
      if(target){
        state.hexAt=GT+6;
        // 기존 해골의 저주가 더 강하면 덮어쓰지 않는다.
        if(target.vuln<=1) curse(target,1.12,2);
      }
    }
  }
  function finish(){
    if(AUTO || REHEARSAL || !run.ensembles)return;
    const seen=run.ensembles.seen;
    const fresh=recipes.filter(r=>seen.has(r.id) && !SAVE.comboStatus(r.id));
    SAVE.recordCombos([...seen]);
    run.freshCombos=fresh.filter(r=>SAVE.comboStatus(r.id)).map(name);
  }
  function detail(s){
    const lines=recipes.filter(r=>active(r.id) && r.heroes.includes(s.id));
    return lines.map(r=>`<div class="cxm-active"><b>${name(r)}</b> ${effect(r)}</div>`).join("");
  }
  const devilClear=()=>SAVE.cleared("devil",6);
  const costumeOn=()=>devilClear() && SAVE.pref("devilCabinet")!==false;
  function applyCostume(){
    const ribbon=document.querySelector(".phone .logo .rib");
    if(!ribbon || document.body.classList.contains("lr-debut")) return;
    const equipped=costumeOn();
    document.body.classList.toggle("cxm-devil",equipped);
    ribbon.textContent=equipped ? L("악마의 승부사","DEVIL'S ACE") : L("하우스는 늘 이길까?","THE HOUSE ALWAYS WINS?");
  }
  function portrait(id){
    const hero=symbols[id], label=L(hero.ko,hero.name);
    const tag=SAVE.inTeam(id)?L("출전","IN"):SAVE.owns(id)?L("대기","OUT"):L("미보유","LOCK");
    return `<button type="button" data-hero="${id}" class="cxm-member ${SAVE.inTeam(id)?"cxm-team":""}" aria-label="${label} · ${tag}">
      <img src="../mockups/rubberhose/${hero.art.replace("cut/","cut_s/")}" alt=""><span>${tag}</span></button>`;
  }
  const pending=()=>recipes.filter(ready).length;
  let expanded=false;
  function shelf(){
    const found=recipes.filter(r=>SAVE.comboStatus(r.id)>0).length, unclaimed=pending();
    return `<section class="cxm-shelf">
      <button class="cxm-open" type="button" aria-expanded="${expanded}" data-cxm="toggle">
        <svg><use href="#u-star"/></svg><b>${L("조합 도감","Combo book")}</b>
        ${unclaimed?`<span class="cxm-prize">${L(`보상 ${unclaimed}개`,`${unclaimed} to claim`)}</span>`:""}
        <span class="cxm-count">${found}/${recipes.length}</span><i></i>
      </button>
      ${expanded ? `<div class="cxm-index">
        <p>${L("판에 함께 배치하면 발동해요. 첫 발견 보상은 전투 종료 후 받으세요.","Field these heroes together. Claim each first discovery after battle.")}</p>
        ${recipes.map(r=>{
          const status=SAVE.comboStatus(r.id);
          return `<article style="--cxm:${r.color}">
            <header><b>${name(r)}</b>${status===1?`<button type="button" class="cxm-claim" data-cxm="claim" data-recipe="${r.id}">${L("칩","Claim")} +${SAVE.COMBO_REWARD}</button>`:
            `<span>${status===2?L("수령 완료","Claimed"):L(`첫 발견 · 칩 ${SAVE.COMBO_REWARD}`,`Discover · ${SAVE.COMBO_REWARD} chips`)}</span>`}</header>
            <div class="cxm-row"><div>${r.heroes.map(portrait).join("")}</div><p>${effect(r)}</p></div>
          </article>`;
        }).join("")}
        <div class="cxm-gift"><div><b>${L("악마의 승부사","Devil's Ace")}</b><span>${L("악마 6층 · 홈 테마, 칭호, 전설 날개","Devil 6 · Theme, title & Legend wings")}</span></div>
          ${devilClear()?`<button type="button" data-cxm="theme" aria-pressed="${costumeOn()}">${costumeOn()?L("해제","Remove"):L("적용","Equip")}</button>`:""}
        </div>
      </div>`:""}
    </section>`;
  }
  function handle(button){
    if(button.dataset.cxm==="toggle") expanded=!expanded;
    if(button.dataset.cxm==="claim"){
      const chips=SAVE.claimCombo(button.dataset.recipe);
      if(!chips) return;
      window.SND?.tone(880,.08,"triangle",.1);
      UI.toast(L(`첫 발견 · 칩 +${chips}`,`First discovery · +${chips} chips`));
    }
    if(button.dataset.cxm==="theme" && devilClear()){
      SAVE.pref("devilCabinet",!costumeOn());
      applyCostume();
    }
    UI.hap("light");
  }
  return {lost,check,finish,detail,power,crit,tempo,pending,shelf,handle,applyCostume,costumeOn};
})();
