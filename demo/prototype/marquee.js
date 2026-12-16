// 인쇄용 글꼴 대신 글자 윤곽을 직접 그린 2단 극장 간판. 웹폰트가 오기 전에도 바로 그린다.
window.Marquee=(()=>{
  const battle=location.pathname.endsWith("battle.html");
  const lesson=battle&&new URLSearchParams(location.search).has("learn");
  if(lesson && window.__WEB){
    document.head.insertAdjacentHTML("beforeend",'<link rel="preload" as="image" href="art/tower.webp" fetchpriority="high">');
  }
  let seen=false;
  if(!document.currentScript?.hasAttribute("data-cover")){
    try{ seen=!!sessionStorage.lr_demo_loaded; if(!battle) sessionStorage.lr_demo_loaded="1"; }catch(e){}
  }
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const paths={
    L:"M2 5Q2 0 9 0H30Q36 0 36 6V69H69Q74 69 74 75V96Q74 100 68 100H8Q2 100 2 93Z",
    U:"M3 4Q3 0 9 0H31Q37 0 37 5V60Q37 73 47 73Q57 73 57 60V5Q57 0 63 0H86Q91 0 91 6V61Q91 103 47 103Q3 103 3 61Z",
    C:"M88 30L66 41Q63 43 61 39Q57 29 49 29C29 29 29 73 50 73Q61 73 64 63Q66 59 69 61L89 70Q94 72 91 79Q79 103 49 103C-14 103 -14 -3 50 -3Q80 -3 90 23Q92 28 88 30Z",
    K:"M2 6Q2 0 8 0H31Q36 0 36 5V35L57 4Q59 0 65 0H92Q98 0 94 6L63 47L96 94Q99 100 93 100H63Q58 100 54 94L36 64V95Q36 100 31 100H7Q2 100 2 94Z",
    Y:"M1 6Q-2 0 4 0H32Q37 0 39 5L50 32L63 5Q65 0 71 0H97Q103 0 100 6L68 62V95Q68 100 62 100H39Q33 100 33 95V62Z",
    R:"M2 5Q2 0 8 0H49C101 0 104 47 75 62L96 93Q100 100 92 100H62Q57 100 54 94L40 68H37V95Q37 100 31 100H8Q2 100 2 94ZM37 25V46H44C61 46 61 25 44 25Z",
    I:"M2 5Q2 0 8 0H54Q60 0 60 6V20Q60 25 55 25H48V75H55Q60 75 60 81V95Q60 100 54 100H8Q2 100 2 94V80Q2 75 7 75H14V25H7Q2 25 2 20Z",
    O:"M52 -3C121 -3 121 103 52 103C-17 103 -17 -3 52 -3ZM52 27C31 27 31 73 52 73C73 73 73 27 52 27Z",
    T:"M2 6Q2 0 9 0H89Q96 0 96 7V27Q96 33 90 33H67V94Q67 100 61 100H37Q31 100 31 94V33H8Q2 33 2 26Z"
  };
  let uid=0;
  function sign(){
    const id="lrmark"+(++uid), gold="url(#"+id+"g)", cream="url(#"+id+"c)";
    const row=(letters,xs,y,scale,ink,depth)=>{
      const word=letters.split("").map((letter,i)=>`<path fill-rule="evenodd" transform="translate(${xs[i]} 0)" d="${paths[letter]}"/>`).join("");
      return `<g transform="translate(340 ${y}) scale(${scale})" stroke-linejoin="round">
        <g id="${id+letters}">${word}</g>${[[depth+2,12,"#180f14"],[depth,7,"#a6301f"],[2,9,"#1f1515"],[0,0,ink]].map(([offset,w,c])=>`<use href="#${id+letters}" transform="translate(0 ${offset})" fill="${c}" stroke="${c}" stroke-width="${w}"/>`).join("")}
        <use href="#${id+letters}" fill="none" stroke="#fff1b5" stroke-width="1.4"/></g>`;
    };
    const dots=(x,y,n,dx,dy=0)=>Array.from({length:n},(_,i)=>`<circle class="mq-light" cx="${x+dx*i}" cy="${y+dy*i}" r="4.4" style="--i:${i%3}"/>`).join("");
    const wing=`<path d="M139 132H9Q15 162 44 164H31Q39 188 61 188H49Q66 211 117 213" fill="${gold}" stroke="#211319" stroke-width="7"/><path d="M42 153H113M62 177H109" fill="none" stroke="#aa4c27" stroke-width="6" stroke-linecap="round"/>
      <path d="M98 92L144 75V118L79 127Z" fill="#d24427" stroke="#24141a" stroke-width="6"/><path d="M67 86L74 65L81 86L96 92L81 98L74 118L67 98L52 92Z" fill="#ffd171"/>`;
    return `<svg viewBox="0 0 680 318" xmlns="http://www.w3.org/2000/svg" class="mq-word" aria-label="Lucky Riot" role="img">
      <defs><linearGradient id="${id}g" x2="0" y2="1"><stop stop-color="#ffefac"/><stop offset=".48" stop-color="#ffc253"/><stop offset=".49" stop-color="#ffb33a"/><stop offset="1" stop-color="#ec8823"/></linearGradient>
      <linearGradient id="${id}c" x2="0" y2="1"><stop stop-color="#fffdeb"/><stop offset=".56" stop-color="#fff1bd"/><stop offset=".57" stop-color="#ffe6a1"/><stop offset="1" stop-color="#ffd069"/></linearGradient></defs>
      ${wing}<g transform="translate(680) scale(-1 1)">${wing}</g>
      <path d="M162 29 Q340 -6 518 29L545 95L590 108V249L541 289Q340 306 139 289L90 249V108L135 95Z" fill="#241519" stroke="#1e1115" stroke-width="15" stroke-linejoin="round"/>
      <path d="M162 25 Q340 -10 518 25L545 91L590 104V245L541 285Q340 302 139 285L90 245V104L135 91Z" fill="#982921" stroke="${gold}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M178 40Q340 11 502 40L527 107L570 119V235L532 268Q340 281 148 268L110 235V119L153 107Z" fill="#183435" stroke="#361817" stroke-width="7"/>
      <g fill="#fff6b2" stroke="#6e291a" stroke-width="1.1">${dots(100,121,7,0,18)}${dots(580,121,7,0,18)}${dots(152,279,9,20,.9)}${dots(528,279,9,-20,.9)}${dots(156,74,3,7,-17)}${dots(524,74,3,-7,-17)}</g>
      ${row("LUCKY",[-239,-159,-60,38,139],39,.676,gold,8)}
      ${row("RIOT",[-191,-87,-18,94],128,1.15,cream,7)}
      <path d="M310 281L340 259L370 281L340 311Z" fill="#193532" stroke="#261416" stroke-width="6"/>
      <path d="M340 266L347 278L361 281L347 287L340 302L333 287L319 281L333 278Z" fill="#ffd46f"/></svg>`;
  }
  let el,rail,heading,deadline;
  const css=document.createElement("style");
  css.textContent=`
  .mq-word{display:block;width:100%;height:auto;overflow:visible;pointer-events:none}
  .mq-light{animation:mq-lamp 1.5s steps(1) calc(var(--i)*-.5s) infinite}
  @keyframes mq-lamp{0%,67%{fill:#fff7c4}68%{fill:#df8536}}
  #load{position:fixed;inset:0;z-index:9999;isolation:isolate;overflow:hidden;display:grid;place-items:center;background:#200e14;font-family:system-ui,sans-serif;color:#fff0c0;transition:background-color .14s}
  #load .mq-wing{position:absolute;inset:0 49.9% 0 0;background:linear-gradient(180deg,#1a0713a1,transparent 46%,#24081480),repeating-linear-gradient(89deg,#421018 0,#6a1a22 3vw,#942524 5vw,#ae3725 7vw,#81201e 9vw,#4c1219 11vw,#2a0b14 13vw);border-right:3px solid #ffcb66;box-shadow:inset -5px 0 #60221e,inset -7px 0 #db913b;transition:translate .36s cubic-bezier(.7,0,.22,1)}
  #load .mq-wing+ .mq-wing{inset:0 0 0 49.9%;transform:scaleX(-1)}
  #load .mq-body{position:relative;box-sizing:border-box;width:min(87vw,60vh,690px);transition:opacity .14s;display:grid;justify-items:center;gap:clamp(16px,5vw,35px)}
  #load .mq-label{display:flex;align-items:center;gap:.56em;font:bold clamp(14px,3.9vw,28px)/1.45 system-ui,sans-serif;background:#241416f7;border:2px solid #da994a;border-radius:40px;padding:.48em 1.12em;box-shadow:0 4px #2a110e}
  #load .mq-rail{box-sizing:border-box;width:69%;height:clamp(9px,2vw,16px);border:2px solid #391a17;box-shadow:0 0 0 1px #f3ae4d;background:#250e16;border-radius:40px;overflow:hidden}
  #load .mq-rail i{display:block;height:100%;border-radius:40px;background:linear-gradient(#fff1a0,#ed9830);transition:transform .16s;transform-origin:left}
  #load .mq-wait i{width:38%;animation:mq-wait 1s ease-in-out alternate infinite}
  @keyframes mq-wait{to{transform:translateX(168%)}}
  #load.mq-open{background:transparent;pointer-events:none}
  #load.mq-open .mq-body{opacity:0}
  #load.mq-open .mq-wing{translate:-102% 0}
  #load.mq-open .mq-wing+ .mq-wing{translate:102% 0}
  #load .mq-back{position:relative;border:2px solid #ffcf72;border-radius:1em;background:#3d201a;color:#fff3cc;padding:.5em 1em;font:inherit}
  @media(prefers-reduced-motion:no-preference){
    #load.mq-close{background:transparent}
    #load.mq-close .mq-wing{animation:mq-in-left .16s ease-out}
    #load.mq-close .mq-wing+ .mq-wing{animation:mq-in-right .16s ease-out}
    #load.mq-close .mq-body{animation:mq-fade-in .17s ease-out}
    @keyframes mq-in-left{from{translate:-100% 0}}
    @keyframes mq-in-right{from{translate:100% 0}}
    @keyframes mq-fade-in{from{opacity:0}to{opacity:1}}
  }
  @media(prefers-reduced-motion:reduce){.mq-light,#load .mq-rail i{animation:none}#load .mq-wing,#load .mq-body{transition:none}}
  `;
  document.head.appendChild(css);
  function dismiss(){ clearTimeout(deadline);el?.remove();el=rail=heading=null; }
  function label(value){ if(heading && value) heading.textContent=value; }
  function close(msg,transition=true){
    dismiss();
    el=document.createElement("div");el.id="load";
    if(transition) el.className="mq-close";
    el.innerHTML=`<div class="mq-wing"></div><div class="mq-wing"></div><div class="mq-body">${sign()}<span class="mq-label" role="status"></span><div class="mq-rail mq-wait"><i></i></div></div>`;
    document.documentElement.appendChild(el);
    heading=el.querySelector(".mq-label");rail=el.querySelector(".mq-rail");
    label(msg);
    deadline=setTimeout(()=>{
      const button=document.createElement("button");button.className="mq-back";
      button.textContent=(window.L ? L("다시 시도","Try again") : "↻ Retry");
      button.onclick=()=>location.reload();
      el?.querySelector(".mq-body")?.appendChild(button);
    },11000);
  }
  function progress(k){
    if(!rail||!Number.isFinite(k)||k<=0)return;
    rail.classList.remove("mq-wait");
    rail.firstElementChild.style.transform="scaleX("+Math.min(1,k)+")";
  }
  function open(){
    if(!el)return;
    clearTimeout(deadline);
    progress(1);el.classList.add("mq-open");
    const last=el;
    setTimeout(()=>{if(el===last)dismiss();},reduced.matches?0:380);
  }
  let ko=navigator.language.toLowerCase().startsWith("ko");
  try{const lang=JSON.parse(localStorage.getItem("lr_demo_v1"))?.pref?.lang;if(lang)ko=lang==="ko";}catch(e){}
  if(lesson || (!battle && (!seen || location.search.includes("load")))){
    close(lesson ? (ko?"첫 파도 준비 중":"Preparing wave one") : (ko?"무대 준비 중":"Setting the stage"),false);
  }
  return {sign,progress,label,close,open,dismiss};
})();
