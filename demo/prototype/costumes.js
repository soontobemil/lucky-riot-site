// 액세서리와 승리 장식. 능력치나 추첨에는 관여하지 않는다.
const Costume=(()=>{
  const themes=[
    ["matinee", "첫 무대","Opening Night","#ffe07c","#9f3524","bell cherry clover bar seven","star"],
    ["grove","과수원 소풍","Orchard Picnic","#bcf598","#326344","lemon orange plum olive strawberry","leaf"],
    ["soda","소다 파티","Soda Social","#84ecff","#2469a3","banana pineapple grape watermelon soda","bubble"],
    ["fortune","황금 금고","Golden Vault","#ffbd61","#ab5118","horseshoe luckycat diamond goose piggy","gem"],
    ["magic","자정의 마술","Midnight Magic","#dfb9ff","#6c419b","skull blackcat genie jester dragon","moon"],
    ["jazz","심야 재즈","After Hours","#ffb6c9","#a93457","popcorn trumpet jukebox heart star","note"],
    ["spark","불꽃 축제","Fireworks","#ffa873","#bb3526","match dynamite dart robot crown","flare"]
  ].map(([id,ko,en,c,deep,cast,style])=>({id,ko,en,c,deep,cast:cast.split(" "),style}));
  const index=Object.fromEntries(themes.flatMap(t=>t.cast.map(id=>[id,t])));
  const theme=id=>themes.find(t=>t.id===id);
  const ink=t=>`--ac-fill:${t.c};--ac-deep:${t.deep}`;
  const owned=t=>t.cast.filter(id=>SAVE.owns(id)).length;
  const complete=t=>!!t && owned(t)===t.cast.length;
  const selected=()=>{const t=theme(SAVE.pref("confetti"));return complete(t)?t:null;};
  function choose(id){
    if(id && !complete(theme(id)))return false;
    SAVE.pref("confetti",id||"");return true;
  }
  // 35개 금속 핀의 중앙 무늬. 32×32 좌표로 그린 실루엣을 작은 아이콘과 큰 옷장에서 같이 쓴다.
  const shapes={
    bell:"M3 24L7 19V13Q7 5 14 5V2H18V5Q25 5 25 13V19L29 24ZM11 26H21Q16 34 11 26",
    cherry:"M15 20A7 7 0 1 1 1 20A7 7 0 1 1 15 20M31 23A7 7 0 1 1 17 23A7 7 0 1 1 31 23M6 15L17 3L25 17L22 19L17 8L10 18ZM16 3Q25-1 30 8Q21 10 16 3",
    clover:"M16 13C4 6 15-4 16 4C20-4 28 6 16 13M14 15C7 3-4 14 4 15C-5 20 7 27 14 15M18 15C25 3 36 14 28 15C37 19 25 28 18 15M16 17C4 24 14 35 16 27C20 36 28 25 16 17M17 16L22 17Q22 26 29 29L24 31Q17 26 17 16",
    bar:"M2 4H30V9H2ZM2 12H30V20H2ZM2 23H30V28H2Z",
    seven:"M3 4H30V9L16 30H6L18 13H3ZM12 17H25V21H12Z",
    lemon:"M3 22Q4 4 23 3L28 1L30 5L28 8Q30 23 10 28L4 31L1 25ZM10 19Q12 9 22 8Q14 13 10 19",
    orange:"M29 18A13 13 0 1 1 3 18A13 13 0 1 1 29 18M16 7Q17 0 27 1Q25 8 16 7M9 12L7 14L10 16L12 13Z",
    plum:"M27 17C29 0 6 3 4 15C1 33 23 39 27 17M17 7Q19 1 27 1Q23 8 17 7M13 11Q4 17 12 25Q8 15 13 11",
    olive:"M4 29L27 1L31 1L7 31ZM5 16C5 2 28 1 26 16C23 34 4 32 5 16M23 10A4 4 0 1 1 15 10A4 4 0 1 1 23 10",
    strawberry:"M3 14Q4 6 16 8Q28 5 29 14Q29 22 16 31Q4 22 3 14ZM4 2L13 6L16 0L20 6L29 1L24 10H8ZM9 13L11 17L13 13ZM20 13L22 17L24 13ZM14 20L16 24L18 20Z",
    banana:"M2 21C14 22 23 16 24 2L30 3Q31 24 16 29Q5 32 2 21M9 25Q20 25 25 14Q18 23 9 25",
    pineapple:"M9 11L3 3L12 6L16 0L20 6L29 3L23 11Q32 25 18 31H14Q0 25 9 11M8 15L20 27L22 25L10 13ZM23 13L10 25L12 27L25 15Z",
    grape:"M12 12A5 5 0 1 1 2 12A5 5 0 1 1 12 12M23 12A5 5 0 1 1 13 12A5 5 0 1 1 23 12M18 21A5 5 0 1 1 8 21A5 5 0 1 1 18 21M29 21A5 5 0 1 1 19 21A5 5 0 1 1 29 21M19 28A4 4 0 1 1 11 28A4 4 0 1 1 19 28M11 8Q12-1 27 1Q22 8 11 8",
    watermelon:"M1 9H31C31 37 1 37 1 9M4 13C5 28 27 30 28 13C22 25 9 25 4 13M9 12L11 16L13 12ZM19 12L21 16L23 12Z",
    soda:"M4 9H28L24 30H8ZM15 9L19 1H28V4H22L19 9ZM7 15H25V20H7Z",
    horseshoe:"M5 1L13 4C-2 36 34 36 19 4L27 1C45 41-13 41 5 1M3 11H7V15H3ZM25 11H29V15H25ZM14 24H18V28H14Z",
    luckycat:"M3 3L12 8H20L29 3V21Q15 38 3 21ZM7 15H12V19H7ZM20 15H25V19H20ZM13 21H19L16 25Z",
    diamond:"M0 12L7 3H25L32 12L16 30ZM6 10H12L15 6H9ZM14 14L16 24L20 14ZM19 5L22 10H27L23 5Z",
    goose:"M4 18Q22 23 20 13C12 2 27-3 29 7L32 9L25 11Q32 25 20 28Q11 34 1 21L8 22ZM11 22Q14 27 22 21Q17 23 11 22",
    piggy:"M2 16Q0 8 12 7Q14-2 21 7L27 3L26 12L31 14V22H26L23 30H18V26H11L9 30H5L6 23ZM20 12H24V16H20ZM7 10H17V13H7Z",
    skull:"M3 14C3-3 29-3 29 14Q29 22 23 23V29H9V23Q3 22 3 14M15 15A4 4 0 1 1 7 15A4 4 0 1 1 15 15M25 15A4 4 0 1 1 17 15A4 4 0 1 1 25 15M14 23H18L16 19Z",
    blackcat:"M1 3L12 10H20L31 3L28 24Q16 35 4 24ZM5 14Q6 22 15 20Q13 15 5 14M27 14Q17 15 17 20Q26 21 27 14",
    genie:"M3 10Q13 17 26 12Q30 20 20 23L24 28H9L13 23Q7 22 3 10M26 12Q32 7 31 18L25 20ZM12 10C5 3 27-2 18 7L20 11Z",
    jester:"M3 4Q9 4 12 12Q12 3 16 0Q21 4 20 12Q23 4 30 5L29 15Q25 10 23 22H9Q7 11 2 15ZM8 24H24V29H8Z",
    dragon:"M2 4L12 7L26 1L23 9L31 12L25 15L31 23L20 21L16 29L7 31L12 24L1 24L8 17L2 15L7 10ZM10 11L14 16L18 11Z",
    popcorn:"M4 12H28L25 30H7ZM0 10Q-1 3 7 5Q13-4 18 4Q27-1 27 5Q33 6 31 10ZM8 15L10 27H13L12 15ZM20 15V27H23L24 15Z",
    trumpet:"M2 15H9L27 4V28L9 20H2ZM11 11V5H15V10ZM17 9V2H20V7ZM8 22H13V27H8Z",
    jukebox:"M4 30V14C4-3 28-3 28 14V30ZM9 14C9 4 23 4 23 14ZM20 22A4 4 0 1 1 12 22A4 4 0 1 1 20 22",
    heart:"M16 30C-12 11 7-7 16 7C25-7 44 11 16 30Z",
    star:"M16 0L20 11L32 11L22 19L26 31L16 24L6 31L10 19L0 11L12 11Z",
    match:"M7 14Q6 9 14 3L15 9L21 0Q29 11 24 16Q21 23 11 20ZM12 21L15 23L8 32L3 30ZM12 16Q14 11 17 10L19 18Z",
    dynamite:"M4 9H12V29H4ZM13 9H21V29H13ZM22 9H30V29H22ZM2 14H31V21H2ZM15 0H19V8H15ZM3 2L6 0L10 6H7ZM27 2L29 4L25 7H22Z",
    dart:"M1 31L8 16L18 11L20 3L30 0L28 10L21 13L16 24ZM6 4Q13 0 16 3L15 7Q10 6 6 10ZM29 16Q32 20 26 27L21 27L26 16Z",
    robot:"M2 9H30V28H2ZM14 8V2H18V8ZM7 13H13V18H7ZM19 13H25V18H19ZM10 21H22V24H10Z",
    crown:"M2 6L10 15L16 2L22 15L30 6L26 24H6ZM6 26H26V30H6Z"
  };
  const emblems={
    star:shapes.star,gem:shapes.diamond,flare:"M16 0L19 11L29 3L22 13L32 16L22 19L29 29L19 22L16 32L13 22L3 29L10 19L0 16L10 13L3 3L13 11Z",
    leaf:"M3 29C-1 13 15 4 30 2C29 21 21 29 8 28L25 7Z",
    bubble:"M31 16A15 15 0 1 1 1 16A15 15 0 1 1 31 16M27 16A11 11 0 1 1 5 16A11 11 0 1 1 27 16M15 11A3 3 0 1 1 9 11A3 3 0 1 1 15 11",
    moon:"M20 1C-8 0-3 37 25 30L31 23C15 27 6 9 20 1",
    note:"M10 4L30 0V22Q26 30 20 25Q16 20 25 18V9L14 11V25Q8 36 1 28Q-1 21 10 20Z"
  };
  const badge=id=>`<svg class="ac-pin" viewBox="0 0 60 68" aria-hidden="true" style="${ink(index[id])}">
    <path d="M13 43L6 65L18 60L24 66L31 44L37 66L44 59L55 65L47 42Z" fill="var(--ac-deep)" stroke="#371c17" stroke-width="3"/>
    <circle cx="30" cy="29" r="27" fill="#f6ad36" stroke="#2c1920" stroke-width="4"/>
    <circle cx="30" cy="27" r="22" fill="var(--ac-fill)" stroke="#fff3bd" stroke-width="3"/>
    <path transform="translate(14 11)" fill-rule="evenodd" d="${shapes[id]}" fill="#3a1923"/>
    <path d="M11 20Q15 10 27 8" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3"/>
  </svg>`;
  const crown=t=>`<svg class="ac-diadem" viewBox="0 0 130 65" aria-hidden="true">
    <g fill="#ffd060" stroke="#391921" stroke-linejoin="round" stroke-width="5">
      <path d="M38 49Q7 44 3 13L36 21L28 12L47 16L65 6L83 16L102 12L94 21L127 13Q123 44 92 49Z" fill="#fff7bf"/>
      <path d="M35 51L23 10L49 26L65 4L81 26L107 10L95 51Q65 62 35 51Z"/>
      <path d="M37 46Q65 36 93 46V57Q65 48 37 57Z" fill="var(--ac-deep)"/>
    </g><path d="${emblems[t.style]}" transform="translate(52 15) scale(.8)" stroke="#3b1520" stroke-width="3" fill="var(--ac-fill)" fill-rule="evenodd"/>
  </svg>`;
  function dress(id,rig,rank=SAVE.mastery(id).worn){
    if(!rig?.el)return;
    const root=rig.el,t=index[id];
    root.querySelectorAll(".ac-emblem,.ac-diadem,.ac-rays").forEach(n=>n.remove());
    root.classList.toggle("ac-crowned",!!t && rank>=3);
    if(!rank || !t)return;
    root.style.setProperty("--ac-fill",t.c);root.style.setProperty("--ac-deep",t.deep);
    root.style.setProperty("--ac-u",rig.h/100+"px");
    if(rank>=2)root.insertAdjacentHTML("afterbegin",'<span class="ac-rays" aria-hidden="true"><i></i></span>');
    const host=rig.joints?.in||root;
    host.insertAdjacentHTML("beforeend",`<span class="ac-emblem" aria-hidden="true">${badge(id)}</span>${rank>=3?crown(t):""}`);
  }
  function tile(el,s){
    if(DCH || !s.units.some(u=>!u.hidden))return;
    const n=SAVE.mastery(s.id).worn;
    if(!n || !index[s.id])return;
    el.insertAdjacentHTML("beforeend",`<i class="ac-mark ac-r${n}" aria-hidden="true" style="${ink(index[s.id])}">${badge(s.id)}</i>`);
  }
  const icon=t=>`<svg class="ac-motif" aria-hidden="true" viewBox="0 0 40 40">
    <path transform="translate(4,4)" d="${emblems[t.style]}" stroke="#482223" stroke-width="3" stroke-linejoin="round" fill-rule="evenodd" fill="var(--ac-fill)"/></svg>`;
  const quiet=matchMedia("(prefers-reduced-motion: reduce)");
  function burst(host,t,mini=false){
    if(!t)return;
    const layer=document.createElement("div");layer.className=mini?"ac-fete ac-mini":"ac-fete";
    layer.setAttribute("aria-hidden","true");
    const still=quiet.matches,count=still?8:mini?16:30;
    if(still)layer.classList.add("ac-still");
    layer.innerHTML=Array.from({length:count},(_,i)=>{
      const a=(i*137.5+34)*Math.PI/180, c=[t.c,"#fff4c7","#ffd055",t.c,t.deep][i%5];
      const x=((i*37+7)%100)+"%",y=37+(i%3)*8+"%";
      return `<svg viewBox="0 0 40 40" style="--x:${still?(i%4*24+14)+"%":mini?"50%":x};--y:${still?(i<4?"29%":"72%"):mini?y:"-64px"};--dx:${Math.round(Math.cos(a)*(mini?160+(i%4)*38:94))}px;--dy:${Math.round(Math.sin(a)*(mini?150:45))}px;--rot:${(i%2?1:-1)*(150+i*6)}deg;--delay:${(i*137)%(mini?330:750)}ms;--w:${26+(i*17)%34}px">
        <path transform="translate(4,4)" d="${emblems[t.style]}" stroke="#482223" stroke-width="3" stroke-linejoin="round" fill-rule="evenodd" fill="${c}"/></svg>`;
    }).join("");
    host.querySelector(":scope > .ac-fete")?.remove();host.appendChild(layer);
    setTimeout(()=>layer.remove(),mini?1600:3200);
  }
  function rain(host){
    if(quiet.matches)return true;
    const t=selected();
    if(!t)return false;
    burst(host,t);return true;
  }
  function receipts(){
    const wins=run.fame?.filter(x=>x.promoted).sort((a,b)=>b.rank-a.rank || (run.dmg[b.id]||0)-(run.dmg[a.id]||0));
    const w=Raid.receipt();
    if(!wins?.length || run.training)return w;
    const s=wins[0],label=[null,L("고유 핀","Pin"),L("오라","Aura"),L("왕관","Crown")][s.rank];
    return `<div class="ac-receipts">${w}<button type="button" class="ac-won b-ko" data-ac-won="${s.id}">
      ${badge(s.id)}<span>${label} ${L("해금","unlocked")}${wins.length>1?" +"+(wins.length-1):""} ›</span>
      </button></div>`;
  }
  return {themes,theme,index,ink,owned,complete,selected,choose,badge,icon,dress,tile,burst,rain,receipts};
})();
