// 한 번 누르기, 아래로 끌기, 길게 누르기는 한 번에 하나만 인식한다.
function bindLever(el){
  el.classList.toggle("fc-brass",FoundingCrew.on("lever"));
  const rod=el.querySelector(".knob"), title=el.querySelector(".pl");
  const panel=$("cab");
  panel.querySelector(".mq").dataset.stop=L("떼면 정지","Release to stop");
  const normal=title.textContent, holdMs=420;
  let hand=null;
  function angle(k){
    rod.style.transform=k && !FX.reduced ? `translateY(${Math.round(k*20)}px) rotate(${Math.round(k*-42)}deg)` : "";
  }
  function stop(){
    if(!hand) return;
    clearTimeout(hand.timer);
    hand=null;
    angle(0);
    el.classList.remove("lv-holding","lv-ready","down");
    panel.classList.remove("cb-auto");
    title.textContent=normal;
  }
  const enabled=()=>running && !spinning && !finale && !run.paid && !document.hidden &&
    !$("upPanel").classList.contains("on") && canRun() && (!window.TUT?.on || window.TUT.allowPull);
  const repeatable=h=>h===hand && h.run===run && enabled() && !window.TUT?.on &&
    h.bet===bet && luck<PULL.luck_max && tokens>=cost && slots.some(s=>!s);
  async function repeat(h){
    if(h!==hand) return;
    if(!repeatable(h)){stop();return;}
    h.repeating=true;
    panel.classList.add("cb-auto");
    el.classList.replace("lv-ready","lv-holding");
    title.textContent=L("연속","AUTO");
    const res=await pull();
    if(hand!==h) return;
    if(!res || res.kind==="jackpot" || res.r===4 || !repeatable(h)){stop();return;}
    h.timer=setTimeout(()=>repeat(h),180);
  }
  function begin(id,x,y){
    if(hand || !enabled()) return;
    const h=hand={id,x,y,k:0,run,bet,funded:tokens>=cost,full:luck>=PULL.luck_max,down:performance.now()};
    if(!repeatable(h)) return;
    el.classList.add("lv-ready");
    h.timer=setTimeout(()=>repeat(h),holdMs);
  }
  function release(id){
    const h=hand;
    if(!h || h.id!==id) return;
    stop();
    if(h.repeating || h.run!==run || h.bet!==bet || !enabled()) return;
    if(luck>=PULL.luck_max && (!h.full || (!h.k && performance.now()-h.down>=holdMs))) return;
    if(!h.drag){
      if(h.funded) pull();
      else deny();
    }else if(h.k && FX.juice && !FX.reduced){
      rod.animate([{transform:`translateY(${h.k*20}px) rotate(${h.k*-42}deg)`},{transform:"rotate(5deg)",offset:.6},{transform:"none"}],{duration:260,easing:"ease-out"});
    }
  }
  el.setAttribute("aria-label",L("회전. 길게 누르면 연속 소환, 떼면 정지","Spin. Hold to repeat, release to stop"));
  el.addEventListener("pointerdown",e=>{
    if(e.button!==0 || !e.isPrimary) return;
    try{ el.setPointerCapture(e.pointerId); }catch{}
    begin(e.pointerId,e.clientX,e.clientY);
  });
  el.addEventListener("pointermove",e=>{
    const h=hand;
    if(!h || h.id!==e.pointerId) return;
    const dx=e.clientX-h.x, dy=e.clientY-h.y;
    if(Math.abs(dx)>44*SCALE || dy < -28*SCALE || (h.repeating && dy>64*SCALE)){stop();return;}
    if(h.repeating || (!h.drag && dy<Math.max(7,10*SCALE))) return;
    clearTimeout(h.timer);el.classList.remove("lv-ready");h.drag=true;
    const k=Math.max(0,dy/(120*SCALE));
    if(h.k<.4 && k>=.4) UI.hap("select");
    h.k=k;
    if(k<.7){angle(k);return;}
    h.drag=false;release(e.pointerId);
  });
  el.addEventListener("pointerup",e=>release(e.pointerId));
  for(const event of ["pointercancel","lostpointercapture"]) el.addEventListener(event,e=>{if(hand?.id===e.pointerId) stop();});
  // ui.js가 합성한 탭과 브라우저의 후속 클릭은 이미 pointerup에서 처리했다.
  el.addEventListener("click",e=>{if(!e.detail && !e.clientX && !e.clientY && !hand && enabled()) pull();});
  el.addEventListener("contextmenu",e=>e.preventDefault());
  el.addEventListener("keydown",e=>{
    if(e.key==="Escape"){stop();return;}
    if(e.key!==" " && e.key!=="Enter") return;
    e.preventDefault();
    if(!e.repeat) begin(e.key);
  });
  el.addEventListener("keyup",e=>release(e.key));
  el.addEventListener("blur",stop);
  addEventListener("pointerdown",()=>{if(hand) stop();},true);
  addEventListener("blur",stop);
  addEventListener("pagehide",stop);
  document.addEventListener("visibilitychange",stop);
  return stop;
}
