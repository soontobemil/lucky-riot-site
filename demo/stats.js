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
    root.querySelector("summary").textContent=L("이 브라우저의 플레이 기록","My play stats");
    root.querySelector("dl").innerHTML=summary(ko).map(([k,v])=>"<dt>"+k+"</dt><dd>"+v+"</dd>").join("");
    root.querySelector("p").textContent=L("첫 레버부터 한 판으로 세요. 날짜는 UTC 기준이며 이 브라우저에만 저장해요.","A run starts with your first spin. Dates use UTC. These counts stay in this browser.");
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
  window.DemoStats={track,menu,summary,report};
})();
