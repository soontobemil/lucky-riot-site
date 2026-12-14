// 커튼은 처음부터 표시한다. 홈의 보이지 않는 화면이나 음악을 기다리지 않는다.
(() => {
  const debut=document.body.classList.contains("lr-debut");
  const visible=debut ? [] : [...new Set([...document.querySelectorAll(".topbar img,.dock img,.nh-stage img")].map(im=>im.getAttribute("src")).filter(Boolean))];
  if(!debut && window.Lobby)visible.push(...Lobby.assets());
  const curtain=window.Marquee;
  const text=window.L ? L("무대 준비 중","Setting the stage") : "";
  curtain?.label(text);
  if(debut && !SAVE.battle()) PRE.load(PRE.lesson(DATA),null,3);
  if(!debut) PRE.audioPack("sfx");
  let readyCount=0;
  const complete=()=>curtain?.progress(++readyCount/(visible.length+3));
  const ready=PRE.load(visible,(_,n)=>{ if(n) complete(); });
  const fonts=Promise.all(["32px Jua","30px 'Lilita One'","28px 'Riot Text'"].map(f=>document.fonts?.load(f,text+" Lucky").catch(()=>{}).then(complete)));
  const timeout=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  Promise.race([Promise.all([ready,fonts]),timeout(1600)]).then(()=>{
    if(document.body.classList.contains("lr-leaving"))return;
    if(debut){
      const host=document.querySelector(".lr-cast");
      try{
        const dispose=window.DebutScene?.mount(host);
        if(dispose) addEventListener("pagehide",dispose,{once:true});
      }catch(e){ host.replaceChildren(); }
      if(!host.querySelector("canvas")){
        const img=new Image();
        img.alt=""; img.src="../mockups/rubberhose/cut/lucky_C_1.png";
        host.replaceChildren(img);
      }
      requestAnimationFrame(()=>{ if(!document.body.classList.contains("lr-leaving")) window.MarqueeSound?.intro(); });
    }
    curtain?.open();
    if(!debut){
      const target=new URLSearchParams(location.search);
      if(target.has("showdown"))window.Playbill?.open();
      else if(target.has("outfit"))window.Mastery?.open(target.get("outfit"));
      SND.music("lr_marquee",.28);
      setTimeout(()=>PRE.load(PRE.home(DATA),null,2),1200);
    }
  });
})();
