// 하루의 연출 난수와 추첨을 분리한다. 일반 판의 기존 분포와 순서는 그대로 둔다.
const DayPlay = (() => {
  let streams=Object.create(null);
  function reset(){streams=Object.create(null);}
  const seed=key=>{
    let n=DCH.seed;
    for(const c of key)n=Math.imul(n^c.charCodeAt(0),16777619);
    return n>>>0;
  };
  function draw(key){
    if(!DCH)return Math.random();
    const n=streams[key]=((streams[key]??seed(key))+0x6D2B79F5)>>>0;
    let x=Math.imul(n^n>>>15,n|1);
    x^=x+Math.imul(x^x>>>7,x|61);
    return ((x^x>>>14)>>>0)/4294967296;
  }
  function shuffle(a,key){
    if(!DCH)return a.sort(()=>Math.random()-.5);
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(draw(key)*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const snapshot=()=>DCH?{v:2,seed:DCH.seed,streams:{...streams}}:undefined;
  function valid(deal){
    return deal?.v===2 && deal.seed===DCH.seed && deal.streams && typeof deal.streams==="object" &&
      !Array.isArray(deal.streams) && Object.values(deal.streams).every(n=>Number.isInteger(n) && n>=0 && n<=0xffffffff);
  }
  function restore(deal){if(DCH && valid(deal))streams=Object.assign(Object.create(null),deal.streams);}
  const team=()=>DCH?DCH.crew:SAVE.team();
  const member=id=>DCH?DCH.crew.includes(id):SAVE.inTeam(id);
  const level=id=>DCH?DCH.level:SAVE.lv(id);
  const power=s=>DCH?DCH.mult*(DR.power||1)*(s.units.length===3 && DR.trio || 1):SAVE.mul(s.id);
  const allowed=id=>!(DR.noMerge && id==="combo") && !(DR.common && ["rare","contract","encore","solo"].includes(id));
  function card(){
    const crew=DCH.crew.map(id=>`<span style="--dy-ink:${RBG(GR(id))}"><img src="${ART(id)}" alt="${NM(byId[id])}"></span>`).join("");
    return `<section class="dy-roster${DR.common?" dy-rookies":""}">
      <div class="dy-cap b-ko"><b>${L("오늘의 대여 팀","Today's loan crew")}</b><i>Lv.${DCH.level}</i>
      <em>${L("같은 선택이면 소환 순서도 같아요","Same choices, same draws")}</em></div>
      <div class="dy-lineup">${crew}</div>
      <small>${L("내 영웅과 성장 수치는 그대로예요 · 자정에 교체","Your lineup and levels stay intact · Resets at midnight")}</small></section>`;
  }
  function showRule(){
    if(!DCH)return;
    document.body.classList.add("dy-play");
    if(!DR.common)return;
    document.body.classList.add("dy-common");
    $("pull").querySelector(".sure").textContent=L("3명","TRIO");
    $("chPull").querySelector(".rib").textContent="×3";
    $("chPull").querySelector("img").src=ART(DCH.crew[0]);
    $("chPull").querySelector("b").textContent=L("일반 3명","Common trio");
    $("jpOdds").innerHTML=L("같은 영웅<br>3명 확정","3 copies<br>of one hero");
    $("betBtn").setAttribute("aria-disabled","true");
  }
  return {draw,shuffle,reset,snapshot,valid,restore,team,member,level,power,allowed,card,showRule};
})();
