// One optional first run per fresh local profile. No replay or identifier in the payload.
(() => {
  const bridge = window.webkit?.messageHandlers?.firstJourney;
  if (!bridge && !/^https?:$/.test(location.protocol)) return;
  const key = "lr_first_journey_v1";
  const read = () => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const store = s => { try { localStorage.setItem(key,JSON.stringify(s)); return true; } catch { return false; } };
  let ended=false;
  const stop = () => {
    ended=true;
    if(store({end:true})) return true;
    try { localStorage.removeItem(key); } catch {}
    return false;
  };
  const today = () => new Date().toISOString().slice(0,10);
  function current() {
    if (ended) return null;
    const s = read();
    if (!s?.day || s.paused || s.end || !Array.isArray(s.seen)) return null;
    const age = (Date.parse(today())-Date.parse(s.day))/86400000;
    if (!Number.isInteger(age) || age<0 || age>6) { stop(); return null; }
    return s;
  }
  function send(day,event) {
    try {
      const body=day+"/"+event;
      if (bridge) bridge.postMessage(body);
      else fetch("https://lucky-riot-metrics.radar-4096.chatgpt.site/journey",{
        method:"POST",body,credentials:"omit",referrerPolicy:"no-referrer",keepalive:true,redirect:"error",cache:"no-store"
      }).catch(()=>{});
    } catch {}
  }
  function mark(name) {
    const s=current();
    if (!s || s.seen.includes(name)) return;
    if (name!=="open" && name!=="play" && !s.seen.includes("play")) return;
    if (name==="ready" || name==="play" || name==="open" || s.seen.includes("ready")) {
      s.seen.push(name);
      if (["loss","quit","clear"].includes(name) ? stop() : store(s)) send(s.day,name);
    }
  }
  let spinsDone=false;
  function spin() {
    if (spinsDone) return;
    const s=current();
    if (!s) { spinsDone=true; return; }
    const next=["spin1","spin2","spin3"].find(k=>!s.seen.includes(k));
    if (next) mark(next);
    spinsDone=!next || next==="spin3";
  }
  function play() {
    if (current()) mark("play");
    else if (!read()?.end) stop();
  }
  function mount(label,ko) {
    if (!label) return;
    label.hidden=true;
    const s=read();
    if (!s) {
      try {
        const old=bridge ? (window.__LR_NATIVE_SAVE || localStorage.getItem("lr_save_v1"))
          : (localStorage.getItem("lr_demo_counts_v1") || localStorage.getItem("lr_demo_v1"));
        if (old) { stop(); return; }
        if (!store({off:true})) return;
      } catch { return; }
    }
    const active=current();
    if (!active && (!read()?.off || label.closest?.("#pause"))) return;
    const L=(k,e)=>ko?k:e;
    const input=document.createElement("input"), copy=document.createElement("span");
    input.type="checkbox"; input.autocomplete="off"; input.checked=!!active;
    copy.textContent=bridge
      ? L("첫 전투 단계별 횟수 공유 (선택)","Share first-run steps (optional)")
      : L("첫 화면부터 보스까지 단계별 횟수 공유 (선택)","Share first-run counts from here to the boss (optional)");
    input.onchange=()=>{
      if (!input.checked) {
        if(current()?.seen.includes("play")) {
          stop();
          input.disabled=true;
          copy.textContent=L("첫 전투 공유 꺼짐","First-run sharing off");
        }
        else if (current() && !store({...current(),off:true,paused:true})) stop();
      } else {
        const last=read();
        if(last?.off && store(last.paused?{day:last.day,seen:last.seen}:{day:today(),seen:[]})) mark("open");
      }
      input.checked=!!current();
      document.querySelectorAll(".lr-journey input").forEach(e=>e.checked=input.checked);
    };
    label.replaceChildren(input,copy);
    label.hidden=false;
  }
  window.FirstJourney={mark,spin,play,mount};
  window.addEventListener?.("pageshow",e=>{
    if(e.persisted)document.querySelectorAll(".lr-journey").forEach(label=>mount(label,document.documentElement.lang==="ko"));
  });
})();
