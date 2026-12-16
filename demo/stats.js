(() => {
  const key="lr_demo_counts_v1";
  const read=()=>{
    try {
      const s=JSON.parse(localStorage.getItem(key));
      if(s && typeof s==="object" && !Array.isArray(s))return s;
    } catch {}
    return {};
  };
  const date=()=>new Date().toISOString().slice(0,10);
  const save=s=>{try{localStorage.setItem(key,JSON.stringify(s));return true;}catch{return false;}};
  const consent="lr_demo_share_counts_v1", start="lr_demo_opt_first_v1", returned="lr_demo_opt_return_v1";
  const sharing=()=>{try{return localStorage.getItem(consent)==="yes";}catch{return false;}};
  function send(metric){
    if(!sharing())return;
    try {
      fetch("https://lucky-riot-metrics.radar-4096.chatgpt.site/count",{
        method:"POST",body:metric,credentials:"omit",referrerPolicy:"no-referrer",
        keepalive:true,redirect:"error",cache:"no-store"
      }).catch(()=>{});
    } catch {}
  }
  function collect(event,session,today){
    try {
      if(!sharing() || (event!=="pull" && !session.counted))return;
      if(event!=="pull"){send(event);return;}
      session.counted=true;
      const first=localStorage.getItem(start);
      if(!first)localStorage.setItem(start,today);
      send(first?"again":"first");
      if(session.daily)send("daily");
      if(first && Date.parse(today)-Date.parse(first)===86400000 && !localStorage.getItem(returned)){
        localStorage.setItem(returned,"yes");
        send("nextday");
      }
    } catch {}
  }
  function track(event,session){
    if(!session || (event!=="pull" && !session.started))return;
    const today=date(), s=read();
    if(event==="pull"){
      if(session.started)return;
      session.started=true;
      if(!s.first)s.first=today;
      s.plays=(Number(s.plays)||0)+1;
      if(s.last!==today){
        s.days=(Number(s.days)||0)+1;
        s.last=today;
        if(Date.parse(today)-Date.parse(s.first)===86400000)s.d1=true;
      }
      if(session.daily)s.daily=(Number(s.daily)||0)+1;
    }else if(["intro","wave5","dealer","clear"].includes(event) && !session[event]){
      session[event]=true;
      s[event]=(Number(s[event])||0)+1;
    }else return;
    save(s);
    collect(event,session,today);
  }
  function summary(ko){
    const s=read(), L=(k,e)=>ko?k:e;
    return [[L("첫 레버를 당긴 판","Runs with a spin"),Number(s.plays)||0],[L("다시 플레이한 판","Repeat runs"),Math.max(0,(Number(s.plays)||0)-1)],
      [L("플레이한 날","Days played"),Number(s.days)||0],[L("첫날 다음 날 재방문","Next-day return"),s.d1?L("예","Yes"):s.first&&Date.parse(date())-Date.parse(s.first)>86400000?L("아니요","No"):"–"],
      [L("첫 안내 완료","Tutorial finished"),Number(s.intro)||0],[L("5파도 도달","Wave 5 reached"),Number(s.wave5)||0],
      [L("딜러 도달","Dealer reached"),Number(s.dealer)||0],[L("딜러 격파","Dealer defeated"),Number(s.clear)||0],[L("일일 도전","Daily runs"),Number(s.daily)||0]];
  }
  function report(){
    const counts=summary(false).map(([,v])=>v==="Yes"?1:v==="No"?0:v==="–"?"-":v);
    return "LR1 "+counts.join(" ");
  }
  function menu(ko){
    const root=document.getElementById("demo-stats");
    if(!root)return;
    const L=(k,e)=>ko?k:e;
    root.querySelector("summary").textContent=L("플레이 기록 · 통계 공유 설정","Play stats & sharing");
    root.querySelector("dl").innerHTML=summary(ko).map(([k,v])=>"<dt>"+k+"</dt><dd>"+v+"</dd>").join("");
    root.querySelector("p").textContent=L("첫 레버부터 한 판으로 세요. 날짜는 UTC 기준이며 이 기록은 이 브라우저에 저장해요.","A run starts with your first spin. Dates use UTC. This report is stored in your browser.");
    const box=root.querySelector(".demo-opt");
    const status=root.querySelector(".demo-state");
    box.checked=sharing();
    box.disabled=false;
    try {localStorage.getItem(consent);} catch {box.disabled=true;}
    root.querySelector(".demo-label").textContent=L("플레이 횟수 공유 (선택)","Share play counts (optional)");
    root.querySelector(".demo-why").textContent=L(
      "켜면 다음 판부터 첫 뽑기, 재도전, 다음 날 방문과 진행 단계별 횟수를 날짜별로 합산해요. 이름·기록 코드는 보내지 않아요. 여기서 끌 수 있어요.",
      "From your next run, share daily counts of starts, replays, next-day returns and milestones. No names or save codes. Turn this off here anytime.");
    const update=()=>{status.textContent=box.disabled?L("저장 불가 · 공유 꺼짐","Storage unavailable · Off"):box.checked?L("공유 켜짐","Sharing on"):L("공유 꺼짐","Sharing off");};
    update();
    box.onchange=()=>{
      try {
        if(box.checked)localStorage.setItem(consent,"yes");
        else {
          localStorage.removeItem(consent);
          localStorage.removeItem(start);
          localStorage.removeItem(returned);
        }
      } catch {box.disabled=true;}
      box.checked=sharing();
      update();
    };
    const copy=root.querySelector(".demo-copy");
    copy.textContent=L("통계 복사","Copy stats");
    copy.disabled=summary(false)[0][1]===0;
    copy.onclick=async()=>{
      const output=report();
      try {
        await navigator.clipboard.writeText(output);
        copy.textContent=L("복사 완료","Copied");
      }catch{window.prompt(L("통계 복사","Copy stats"),output);}
    };
    const reset=root.querySelector(".demo-reset");
    reset.textContent=L("통계 지우기","Reset stats");
    reset.onclick=()=>{
      if(!confirm(L("이 브라우저의 통계만 지울까요?","Reset only these browser stats?")))return;
      try {localStorage.removeItem(key);} catch {}
      menu(ko);
    };
  }
  if(typeof window.addEventListener==="function"){
    const refresh=()=>menu(document.documentElement.lang==="ko");
    window.addEventListener("pageshow",refresh);
    window.addEventListener("storage",e=>{if(e.key===consent || e.key===null)refresh();});
  }
  window.DemoStats={track,menu,summary,report};
})();
