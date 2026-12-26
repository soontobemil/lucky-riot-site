// 성장 연출만 담당한다. 영웅 레벨과 별은 저장된 값, 나머지는 이번 판에만 적용된다.
const GrowthAura = (() => {
  // 인라인 마스크로 file:// 웹뷰에서도 같은 그림을 쓰고, 각 칸은 색만 바꾼다.
  const mask=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" preserveAspectRatio="none" fill="white">
  <defs>
    <radialGradient id="pool" cx=".5" cy=".83" r=".68">
      <stop stop-opacity=".92"/><stop offset=".7" stop-opacity=".28"/><stop offset="1" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="flame" x2="0" y2="1">
      <stop stop-opacity=".24"/><stop offset=".42" stop-opacity=".6"/><stop offset=".98"/>
    </linearGradient>
  </defs>
  <ellipse cx="50" cy="61" rx="49" ry="58" fill="url(#pool)"/>
  <path fill="url(#flame)" d="M50 115C16 115 1 103 5 72Q8 86 17 89C5 64 12 60 7 40Q19 48 23 70C21 45 42 40 39 14Q56 32 53 58C61 48 69 47 75 31C77 50 67 57 74 75Q78 56 90 50C82 67 91 68 81 88Q95 80 96 67C99 103 80 115 50 115"/>
  <path d="M6 97Q2 92 1 83C6 91 11 91 16 95Q10 85 12 74Q16 97 42 102L55 109C32 111 15 108 6 97M64 108Q81 101 86 83L86 96Q94 93 99 85C96 97 88 106 64 108"/>
  <path opacity=".8" d="M16 42Q17 33 12 22Q22 28 16 42M81 59Q84 44 93 38Q92 49 81 59M55 25Q55 17 61 10Q62 21 55 25"/>
</svg>`;
  document.documentElement.style.setProperty("--ga-mask",`url("data:image/svg+xml,${encodeURIComponent(mask)}")`);
  const colors = ["#8cfbd8","#60ffd3","#4de7ff","#71bcff","#939bff","#bd8bff","#ef88ff",
    "#ff89c3","#ff807c","#ffa553","#ffc143","#ffe366","#fff3a2"];
  const ranks = ["#e8cb94","#56ffe4","#d789ff","#ffca48","#72cdff","#7c9aff","#fa88ff","#ff7792","#ff944c","#ffdc55"];
  const rankColor = tier => ranks[tier];
  const flash = {atk:"#ff8746",spd:"#77eaff",luck:"#86ff92"};
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  function paint(host, id, tier=0, team=0, burst=""){
    const lv=typeof DayPlay!=="undefined" && DCH ? DCH.level-1 : SAVE.lv(id)-1+SAVE.star(id);
    const prev=host.querySelector(".ga-halo");
    if(!(lv || tier || team)){prev?.remove();return;}
    const key=[lv,tier,team].join("-");
    if(prev?.dataset.growth===key && !burst) return;
    const el=prev || document.createElement("div");
    if(!prev){
      el.className="ga-halo";
      el.setAttribute("aria-hidden","true");
      el.innerHTML='<i class="ga-fire"></i><i class="ga-dust"></i><i class="ga-rim"></i>';
      host.appendChild(el);
    }
    el.dataset.growth=key;
    el.dataset.tier=tier;
    el.dataset.phase=Math.floor(tier/3);
    const personal=colors[Math.min(colors.length-1,lv)], edge=tier ? rankColor(tier) : personal;
    const boost=Math.min(1,team/25);
    const size=.36+.039*lv+.13*Math.min(3,tier)+.04*Math.max(0,tier-3)+.20*boost;
    el.classList.toggle("ga-high",tier>=4);
    el.style.setProperty("--ga-core",tier===9?"#fffbe2":personal);
    el.style.setProperty("--ga-color",edge);
    el.style.setProperty("--ga-rise",Math.min(1.03,size));
    el.style.setProperty("--ga-intensity",Math.min(.98,.53+.029*lv+.11*tier+.16*boost));
    if(!prev) el.style.setProperty("--ga-delay",(-.21*(Number(host.dataset.i)||0))+"s");
    if(!burst || still.matches || host.closest(".crowd2,.ga-still")) return;
    const pulse=document.createElement("i");
    pulse.className="ga-pulse";
    pulse.style.color=flash[burst] || edge;
    el.querySelector(".ga-pulse")?.remove();
    el.appendChild(pulse);
    pulse.animate([
      {transform:"scale(.45,.12)",opacity:0},
      {transform:"scale(.94,.67)",opacity:1,offset:.26},
      {transform:"scale(1.16,1.05)",opacity:0}
    ],{duration:570,easing:"ease-out"}).onfinish=()=>pulse.remove();
  }
  return {paint,rankColor};
})();
