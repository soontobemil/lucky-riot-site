// The schedule comes from a fresh mail response. Only the native release bridge supplies time.
window.FoundingCrew=(()=>{
  const items=()=>[
    ["title",L("창립 크루","Founding Crew"),L("칭호","Title")],
    ["frame",L("황금 티켓","Golden Ticket"),L("프로필 테두리","Frame")],
    ["lever",L("황동 레버","Vintage Lever"),L("레버","Lever")],
    ["finale",L("첫 공연","First Night"),L("승리 연출","Victory")]
  ];
  const on=key=>SAVE.founding() && SAVE.pref("fc_"+key)!==0;
  const eligible=()=>!window.__WEB && window.__DEVBUILD===false && !SAVE.founding() &&
    !!(window.__ANDROID ? window.__LR_PLAY_RELEASE && window.LRNative?.openingClock : window.webkit?.messageHandlers?.opening);
  let pending=null;
  const expiryKey="lr_opening_expired";
  function schedule(config){
    pending=null;
    if(!eligible() || !config) return;
    const start=config[window.__ANDROID?"android":"ios"];
    if(!Number.isSafeInteger(start) || start<1704067200 || start>4102444800) return;
    try { if(localStorage.getItem(expiryKey)===String(start)) return; } catch(e){}
    pending=start;
    if(window.__ANDROID) window.LRNative.openingClock();
    else window.webkit.messageHandlers.opening.postMessage("clock");
  }
  function clock(seconds){
    const start=pending;
    pending=null;
    if(!start || !eligible() || !Number.isSafeInteger(seconds)) return;
    if(seconds-start>=604800){
      try { localStorage.setItem(expiryKey,String(start)); } catch(e){}
      return;
    }
    if(!SAVE.openingGift(start,seconds))return;
    window.CREW?.home();
    dispatchEvent(new Event("lr-opening"));
    if(!SAVE.firstBoxReady() && !document.querySelector(".lr-debut,.u-pnl.on,#load,.u-scr.on")){
      const notice=document.createElement("button");
      notice.type="button"; notice.className="fc-stub";notice.dataset.tapExact="";
      notice.textContent=L("창립 크루 · 칩 +3,000  ›","Founding Crew · +3,000 chips  ›");
      notice.onclick=()=>{ notice.remove(); window.PROFILE?.open(); };
      document.querySelector(".phone")?.append(notice);
      setTimeout(()=>notice.remove(),5000);
    }
  }
  function profile(){
    if(!SAVE.founding())return "";
    return `<details class="fc-ticket">
      <summary><span><b>${L("첫 공연 기념 티켓","Opening Night")}</b><small>${L("칩 3,000개 지급 완료","3,000 chips received")}</small></span>
        <strong>${L("외형 4종","4 looks")}<i aria-hidden="true"> ›</i></strong></summary>
      <div class="fc-list">${items().map(([key,label,kind])=>`<button type="button" data-tap-exact data-fc="${key}" aria-pressed="${on(key)}">
        <span><small>${kind}</small>${label}</span><b>${status(key)}</b></button>`).join("")}</div>
    </details>`;
  }
  const status=key=>on(key)?L("착용 중","On"):L("착용","Equip");
  function paint(root){
    if(!SAVE.founding())return;
    if(SAVE.pref("fcSeen")) document.querySelector(".fc-stub")?.remove();
    const avatar=document.getElementById("avatar");
    avatar?.classList.toggle("fc-new",!SAVE.pref("fcSeen"));
    for(const el of [avatar,root.querySelector(".pc .av")]) el?.classList.toggle("fc-frame",on("frame"));
    const mid=root.querySelector(".pc .mid");
    if(!mid) return;
    let title=mid.querySelector(".fc-title");
    if(!on("title")) title?.remove();
    else if(!title){
      title=document.createElement("span");title.className="fc-title";
      title.textContent=L("창립 크루","Founding Crew"); mid.prepend(title);
    }
  }
  function toggle(el,root){
    const button=el.closest("[data-fc]");
    if(!button || !SAVE.founding())return false;
    const key=button.dataset.fc;
    if(!items().some(x=>x[0]===key))return false;
    SAVE.pref("fc_"+key,on(key)?0:1);
    button.setAttribute("aria-pressed",String(on(key)));
    button.querySelector("b").textContent=status(key);
    paint(root); UI.hap("light");
    return true;
  }
  function finish(card,won){
    const sign=card.querySelector(".sign");
    if(!sign || !won || !on("finale"))return;
    sign.classList.add("fc-night");
    const burst=document.createElement("span");
    burst.className="fc-burst"; burst.setAttribute("aria-hidden","true");
    const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(!still){
      for(let n=0;n<12;n++){
        const star=document.createElement("i");
        star.style.cssText=`--x:${(n%2?-1:1)*(165+(n%6)*21)}px;--y:${(Math.floor(n/2)-2.5)*34}px;--lag:${n*38}ms`;
        burst.append(star);
      }
      setTimeout(()=>burst.remove(),2100);
    }
    sign.append(burst);
    const label=document.createElement("strong");
    label.className="fc-billing";label.textContent=L("첫 공연","FIRST NIGHT");
    sign.append(label);
  }
  return {eligible,schedule,clock,profile,on,paint,toggle,finish};
})();
