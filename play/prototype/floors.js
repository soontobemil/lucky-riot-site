// 난이도 선택, 층별 규칙과 보스 미리 보기, 특별 모드
(() => {
  const F = DATA.floors, NAME = {easy: L("쉬움", "Easy"), normal: L("보통", "Normal"), hard: L("어려움", "Hard"), devil: L("악마", "Devil")};
  const BOSS = Object.fromEntries(DATA.enemies.bosses.map(b => [b.id, b]));
  const UNLOCK = {normal: L("쉬움 6층을 깨면 열려요", "Clear Easy 6F to open"), hard: L("보통 6층을 깨면 열려요", "Clear Normal 6F to open"), devil: L("어려움 6층을 깨면 열려요", "Clear Hard 6F to open")};
  const FLS = m => m === "devil" ? F.devil.floors : F.floors;                 // 악마 모드는 자기 층(B1~B6)
  const TAG = (m, n) => m === "devil" ? L(`지하 ${n}층`, "B" + n) : L(`${n}층`, n + "F");
  const FN = f => L(f.ko, f.name), STAR = on => `<svg class="${on ? "" : "no"}" viewBox="0 0 64 64"><use href="#u-star"/></svg>`;
  const EMB = id => `../mockups/rubberhose/cut/em_${id}_1.png`;
  // 현재 층의 보스 초상과 기술
  const bossLine = (m, n) => { const b = BOSS[FLS(m)[n - 1].boss]; if (!b) return "";
    return `<div class="fl-boss"><img alt="" src="${PRE.small(b.art)}"><span><b>${L(b.ko, b.name)}</b> · ${L(b.skill, b.skill_en || b.skill)}</span></div>`; };
  const css = `
#floors{position:absolute;inset:0;z-index:150;display:none}
#floors.on{display:block;animation:crewin .28s cubic-bezier(.3,1.3,.5,1)}
#floors .fbg{position:absolute;left:0;right:0;top:0;bottom:0;background:radial-gradient(ellipse at 50% 30%,#5c2420 0,#4a1c1c 50%,#2a0f0f 100%)}
body.tall #floors .fbg{top:calc(var(--gt)*-1px);bottom:calc(var(--gb)*-1px)}
#floors .fbg::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 3px,transparent 3px 44px)}
#floors .back{cursor:pointer}
#floors .back:active{transform:translateY(5px);box-shadow:0 1px 0 var(--ink)}
body.tall #floors .fl-sp{top:calc(126px + var(--e3) * .2px)}
/* 위 줄: 제목은 돈 알약 줄로 올리고, 그 아래에 특별 모드 카드 두 장 (일일 도전 · 무한 모드) */
#floors .fl-ttl{flex:none;font-size:44px;color:var(--cream);--sw:7px;text-shadow:0 5px 0 var(--ink)}
#floors .mtop .curs{flex:none;margin-left:auto}   /* 알약 줄은 제 크기대로 두고, 제목(.fit)이 남는 자리에 맞게 줄어든다 (영어 "The House" 가 별 알약 밑으로 들어가던 것) */
.u-pnl .fl-hs{width:56px;height:56px;flex:none}   /* 별 설명 창: 줄마다 별 그림 */
.u-pnl .fl-hn{margin-top:16px;padding:14px 18px;border-radius:18px;background:rgba(29,23,18,.06);border:3px dashed rgba(29,23,18,.2);font-size:20px;line-height:1.45;color:#4f4234}
.u-pnl .fl-hn b{display:block;font-weight:400;font-size:22px;color:#1d1712;margin-bottom:4px}
#floors .fl-sp{position:absolute;left:var(--edge);right:var(--edge);top:126px;height:114px;display:flex;gap:16px;z-index:6}
#floors .fl-sc{position:relative;flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:0 14px 0 12px;border-radius:24px;background:#fbf4e4;border:5px solid var(--ink);box-shadow:0 7px 0 var(--ink),0 0 20px 2px rgba(246,210,124,.3);cursor:pointer;touch-action:manipulation}
#floors .fl-sc:active{transform:translateY(5px);box-shadow:0 2px 0 var(--ink)}
#floors .fl-sc .ic{flex:none;width:76px;height:76px;border-radius:50%;background:var(--c);border:5px solid var(--ink);display:flex;align-items:center;justify-content:center;pointer-events:none}
#floors .fl-sc .ic svg{width:48px;height:48px;background:#fbf4e4;border-radius:50%;padding:4px;box-sizing:content-box}
#floors .fl-sc .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;pointer-events:none}
#floors .fl-sc .tx b{font-weight:400;font-size:30px;line-height:1.05;color:var(--ink);white-space:nowrap}
#floors .fl-sc .tx span{font-size:18px;line-height:1.08;color:#5a4a3a;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;word-break:keep-all}
#floors .fl-sc .tg{position:absolute;right:12px;top:-18px;height:34px;padding:0 12px;border-radius:999px;background:var(--tc);border:4px solid var(--ink);color:var(--cream);font-size:18px;display:flex;align-items:center;white-space:nowrap;pointer-events:none;-webkit-text-stroke:3px var(--ink);paint-order:stroke}
#floors .fl-sc.lk{filter:grayscale(.9) brightness(.8)}
#floors .fl-sc.lk .tg{display:none}
.dock .mode .fl-db{left:-12px;right:auto}   /* 홈 모드 판: 오늘 일일 도전을 아직 안 깼으면 ! */
#floors .shake{animation:fshake .3s}
@keyframes fshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
#floors .fl-chip{position:relative;width:132px;height:132px;flex:none;border-radius:50%;cursor:pointer;filter:drop-shadow(0 7px 0 #1d1712)}
#floors .fl-chip .rim{position:absolute;inset:0;border-radius:50%;border:5px solid #1d1712;background:repeating-conic-gradient(var(--cc) 0 18deg,#fbf4e4 18deg 36deg);animation:u-spin 9s linear infinite}
#floors .fl-chip .core{position:absolute;inset:17px;border-radius:50%;border:5px solid #1d1712;background:radial-gradient(circle at 38% 30%,rgba(255,255,255,.45),transparent 42%),var(--cc);box-shadow:inset 0 0 0 4px #f6d27c,inset 0 -9px 0 rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
#floors .fl-chip b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:33px;line-height:1;padding-top:7px;color:#fbf4e4;-webkit-text-stroke:6px #1d1712;paint-order:stroke}
#floors .fl-chip small{font-family:'Lilita One',sans-serif;font-size:18px;line-height:1;color:#f6d27c;-webkit-text-stroke:4px #1d1712;paint-order:stroke;letter-spacing:1px}
#floors .fl-chip.hot::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:4px solid #f6d27c;animation:flc-ping 1.3s ease-out infinite;pointer-events:none}
@keyframes flc-ping{0%{transform:scale(.92);opacity:1}100%{transform:scale(1.18);opacity:0}}
#floors .fl-chip:active{transform:translateY(5px) scale(.95);filter:drop-shadow(0 2px 0 #1d1712)}
#floors .fl-tower{position:absolute;top:260px;left:var(--edge);right:var(--edge);height:958px;display:grid;grid-template-rows:86px 1fr 192px;gap:18px;color:var(--cream)}
body.tall #floors .fl-tower{top:calc(260px + var(--e3)*.3px);height:calc(958px + var(--e3)*.7px)}
#floors .fl-tower button{font:inherit;font-size:26px;line-height:1;color:inherit;cursor:pointer;display:flex;align-items:center;gap:7px;border:4px solid #1d1712;box-sizing:border-box;touch-action:manipulation}
#floors .fl-tower button>*{pointer-events:none}
#floors .fl-tower button:active{translate:0 3px}
#floors .fl-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
#floors .fl-tabs button{justify-content:center;background:linear-gradient(#7f4034,#512224);border-radius:18px;box-shadow:0 5px 0 #1d1712,inset 0 3px #ffffff26;padding:0}
#floors .fl-tabs button[aria-pressed=true]{background:linear-gradient(#ffebac,#eda438);color:#311908}
#floors .fl-tabs img{width:42px;height:48px;object-fit:contain}
#floors .fl-lock{width:28px;height:32px}
#floors .fl-tabs .lk{color:#e5c9a1;gap:4px;font-size:24px}
#floors .fl-tabs .lk img{width:29px;opacity:.72}
#floors .fl-rooms{position:relative;display:grid;grid-template-rows:repeat(6,1fr);gap:4px;background:linear-gradient(#422325,#190f14);border:5px solid #1d1712;border-radius:25px;box-shadow:inset 0 0 0 4px #be8647,0 5px #140d0d;padding:12px 27px}
#floors .fl-rooms::before,#floors .fl-rooms::after{content:"";position:absolute;top:10px;bottom:10px;width:18px;background:radial-gradient(circle,#fff4b4 0 4px,#ea9a39 5px,transparent 8px) center/18px 36px}
#floors .fl-rooms::before{left:6px}#floors .fl-rooms::after{right:6px}
#floors .fl-rooms .fl-room{position:relative;min-height:0;min-width:0;padding:0 12px 0 0;border-radius:13px;text-align:left;background:linear-gradient(105deg,var(--paint) 0 22%,#3a2423 48%,#271823);box-shadow:inset 0 0 0 2px #ffeab24a}
#floors .fl-room .fl-n{align-self:stretch;width:70px;display:grid;place-items:center;background:#170f14a8;font-size:26px;border-radius:10px 0 0 10px;color:#ffdb79}
#floors .fl-room img{width:81px;height:76px;object-fit:contain}
#floors .fl-room .fl-word{flex:1;min-width:0;display:grid;gap:6px;font-size:29px;padding-left:4px}
#floors .fl-word small{font-size:20px;color:#ffdfae}
#floors .fl-earned{display:flex;justify-content:center;width:103px}
#floors .fl-earned svg{width:34px;height:34px}
#floors .fl-earned .no{opacity:.28}
#floors .fl-room.lk{background:linear-gradient(100deg,#482d2a,#291922);color:#e3cbb9}
#floors .fl-room.lk img{opacity:.6}
#floors .fl-room.lk small{color:#c1a494}
#floors .fl-room[aria-pressed=true]{border-color:#ffda6f;background:linear-gradient(105deg,var(--paint) 0 24%,#fff3ca 24.5%,#ffdf8c);color:#2a1514;box-shadow:0 0 0 3px #9e5728,0 0 25px #ffbc4b66;z-index:1}
#floors .fl-room[aria-pressed=true] small{color:#773420}
#floors .fl-room[aria-pressed=true] .fl-earned{background:#402422;border-radius:20px}
#floors .fl-stop{display:flex;gap:18px;align-items:center;background:linear-gradient(#fffae0,#f7dfb5);padding:12px 22px;border:5px solid #1d1712;border-radius:26px;box-shadow:0 7px #1d1712,inset 0 0 0 4px #ce9340;color:#301c1b}
#floors .fl-trip{flex:1;min-width:0}
#floors .fl-title{display:flex;align-items:center;justify-content:space-between;font-size:29px}
#floors .fl-title span,#floors .fl-best{font-size:21px;color:#763720}
#floors .fl-boss{font-size:21px;display:flex;gap:8px;align-items:center;line-height:1.08;margin:8px 0;min-height:60px}
#floors .fl-boss b{font-weight:400;color:var(--brick)}
#floors .fl-boss img{display:none}
#floors .fl-boss span{word-break:keep-all}
@media (prefers-reduced-motion:reduce){#floors .fl-chip .rim,#floors .fl-chip.hot::after{animation:none}}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const el = document.createElement("div"); el.id = "floors"; document.querySelector(".phone").appendChild(el);

  // GO 단추: 카지노 칩 (도는 줄무늬 테 + 펠트 가운데 + GO!). 지금 고른 모드는 빛이 맥박친다
  const CHIP = (id, c, fl, hot, cls = "") => `<div class="fl-chip${hot ? " hot" : ""} ${cls}" data-go="${id}" style="--cc:${c}"><i class="rim"></i><span class="core"><b class="${UI.kf(L("가자!", "GO!")).trim()}">${L("가자!", "GO!")}</b><small class="${UI.kf(fl).trim()}">${fl}</small></span></div>`;
  function tower(){
    const {mode:m,floor:n}=SAVE.sel(), floor=FLS(m)[n-1], fl=SAVE.fl(m,n);
    const level=F.modes.find(x=>x.id===m);
    const lock='<svg class="fl-lock"><use href="#i-lock"/></svg>';
    const tabs=F.modes.map(({id})=>`<button type="button" data-tier="${id}" aria-pressed="${m===id}" class="${SAVE.modeOpen(id)?"":"lk"}">
        <img alt="" src="${EMB(id)}">${NAME[id]}${SAVE.modeOpen(id)?"":lock}</button>`).join("");
    const rooms=FLS(m).map((f,k)=>{
      const j=k+1, open=SAVE.floorOpen(m,j), b=BOSS[f.boss];
      return `<button type="button" data-m="${m}" data-n="${j}" class="fl-room${open?"":" lk"}" style="--paint:${["#773f99","#387651","#bc3b35","#426183","#8e562b","#a02d50"][k]}" aria-pressed="${j===n}">
        <span class="fl-picture">${PRE.mural(j, m==="devil")}</span>
        <span class="fl-n">${m==="devil"?"B"+j:TAG(m,j)}</span><img alt="" src="${PRE.small(b.art)}">
        <span class="fl-word">${FN(f)}<small>${Venue.rule(j)}</small></span>
        <span class="fl-earned">${open?SAVE.fl(m,j).s.map(x=>STAR(x)).join(""):lock}</span></button>`;
    });
    if(m!=="devil") rooms.reverse();
    return `<div class="fl-tower${UI.kf(NAME[m])}">
        <div class="fl-tabs">${tabs}</div>
        <div class="fl-rooms">${rooms.join("")}</div>
        <div class="fl-stop"><div class="fl-trip"><div class="fl-title">${TAG(m,n)} · ${FN(floor)} <span>${L("보상","Rewards")} ×${level.reward_mult}</span></div>
        ${bossLine(m,n)}<div class="fl-best">${L("최고 파도","Best wave")} ${fl.best || "–"}　★ ${SAVE.stars(m)}/18 ${m==="devil"?L(" · 보스 분열"," · Bosses split"):""}</div></div>
        ${CHIP(m,m==="devil"?"#ad3024":"#307353",TAG(m,n),true)}</div>
      </div>`;
  }
  // 특별 모드 카드: 일일 도전(오늘 규칙 · 쉬움 한 층, 이기면 하루 한 번 칩) · 무한 모드(지금 고른 난이도·층, 최고 파도)
  const SPOPEN = () => SAVE.allCleared() > 0 || SAVE.unlAll();
  function special(){
    const open = SPOPEN(), dc = SAVE.dch(), sel = SAVE.sel(), best = SAVE.inf(`${sel.mode}-${sel.floor}`), lock = L("층을 1개 깨면 열려요", "Clear 1 floor to unlock");
    const card = (k, c, ic, t, sub, tag, tc) => `<div class="fl-sc${open ? "" : " lk"}" data-sp="${k}" style="--c:${c}"><span class="ic"><svg><use href="#${ic}"/></svg></span>
      <span class="tx"><b class="${UI.kf(t).trim()}">${t}</b><span class="${UI.kf(sub).trim()}">${open ? sub : lock}</span></span><span class="tg${UI.kf(tag)}" style="--tc:${tc}">${tag}</span></div>`;
    return `<div class="fl-sp">${card("daily", "var(--orange)", "i-cal", L("일일 도전","Daily Run"), L(`${dc.ko} · ${dc.floor}층<br>레벨 ${dc.level} 대여 팀`, `${dc.en} · ${dc.floor}F<br>Lv.${dc.level} loan crew`),
        dc.done ? L("오늘 완료", "Done today") : `+${SAVE.DCH_CHIPS}`, dc.done ? "#7a6f62" : "var(--brick)")}
      ${card("endless", "var(--blue)", "i-inf", L("무한 모드", "Endless"), L(`${NAME[sel.mode]} ${TAG(sel.mode, sel.floor)}에서<br>파도 20 뒤에도 계속`, `${NAME[sel.mode]} ${TAG(sel.mode, sel.floor)}<br>Waves never stop`),
        best ? L(`최고 ${best}`, `Best ${best}`) : L("도전!", "Try!"), "var(--felt)")}</div>`;
  }
  function draw(){
    el.innerHTML = `<div class="fbg">${PRE.mural(SAVE.sel().floor, SAVE.sel().mode==="devil")}</div>
      <div class="mtop"><div class="u-back"><svg><use href="#i-back"/></svg></div><span class="fl-ttl fit sh out${UI.kf(L("하우스", "The House"))}">${L("하우스", "The House")}</span>
        <div class="curs"><div class="u-cur plus" data-fl="stars"><span class="ic"><svg><use href="#u-star"/></svg></span><b>${total()}<small>/${SAVE.STARS_MAX}</small></b><i>?</i></div>${UI.cur({n: SAVE.chips})}</div></div>
      ${special()}
      ${tower()}`;
  }
  const total = () => SAVE.allStars();
  // 별 설명 창 (위 별 알약의 ? 를 누르면). 별 조건 숫자는 battle.html 의 STAR_N(30) · STAR_T(7분), 새 별 칩은 battle.html pay, 등급은 extras.js TIERS, 업적은 save.js ACH
  function starHelp(){
    const row = (t, s) => `<div class="u-row"><svg class="fl-hs" viewBox="0 0 64 64"><use href="#u-star"/></svg><div class="tx"><b>${t}</b><small>${s}</small></div></div>`;
    UI.panel({color: "#e0a83c", icon: "u-star", t: L("별", "Stars"), body: `<div class="lead">${L(`층마다 별 3개, 모두 ${SAVE.STARS_MAX}개예요. 한 번 딴 별은 남아서 여러 판에 나눠 따도 돼요.`, `Every floor has 3 stars to earn, ${SAVE.STARS_MAX} in all. A star you earn is kept, so you can get them on different runs.`)}</div>
      <div class="u-rows">${row(L("별 1 · 층 깨기", "Star 1 · Clear the floor"), L("파도 20의 보스까지 이기면 받아요", "Win the run by beating the wave 20 boss"))}
        ${row(L("별 2 · 적 30마리 이하", "Star 2 · 30 enemies or fewer"), L("이긴 판에서 판 위의 적이 한 번도 30마리를 넘지 않게", "Win without ever having more than 30 enemies on the board at once"))}
        ${row(L("별 3 · 7분 안에", "Star 3 · Under 7:00"), L("7분 안에 이겨요", "Win within 7:00"))}</div>
      <div class="fl-hn"><b>${L("별이 하는 일", "What stars do")}</b>${L("· 새 별을 딸 때마다 칩 보너스를 한 번 받아요 (10 × 층 번호)<br>· 모은 별 수로 랭킹의 내 등급과 '모은 별' 순위가 정해져요<br>· 업적: 한 층 별 3개 · 별 18개 모으기에 칩 보상<br>· 다음 층은 별 1만 따면 열려요",
        "· Each new star pays a one-time chip bonus (10 × floor number)<br>· Your star total sets your title in RANK and your score on the Stars rankings<br>· AWARDS pay chips for 3 stars on one floor and for 18 stars<br>· Only Star 1 is needed to open the next floor")}</div>`});
  }
  // 홈 화면: MODE 판(엠블럼 · 난이도 · 층 · 별 3개), 기계 간판, PULL 아래 글, 위쪽 별 수
  function home(){
    const {mode, floor} = SAVE.sel(), m = F.modes.find(x => x.id === mode), fl = FLS(mode)[floor - 1], got = SAVE.fl(mode, floor).s;
    const plaque = document.querySelector(".dock .mode");
    if (plaque){ if(!document.body.classList.contains("lr-debut")) plaque.querySelector(".emb img").src = EMB(mode); const v = plaque.querySelector(".v"); v.textContent = (NAME[mode] || m.id).toUpperCase(); v.className = "v sh" + UI.kf(v.textContent);
      const f = plaque.querySelector(".f"); f.textContent = `${TAG(mode, floor)} · ${FN(fl)}`; f.className = "f fit" + UI.kf(f.textContent);   // 길면 ui.js 가 글자를 줄여 한 줄에 맞춘다
      plaque.querySelector(".ms").innerHTML = got.map(x => STAR(x)).join("");
      let db = plaque.querySelector(".fl-db"); if (!db){ db = document.createElement("span"); db.className = "badge fl-db"; db.textContent = "!"; plaque.appendChild(db); }
      db.style.display = SPOPEN() && !SAVE.dch().done ? "" : "none"; }
    const plate = document.querySelectorAll(".plate .sh"); if (plate.length === 2){ plate[0].textContent = TAG(mode, floor); plate[1].textContent = L(fl.ko, fl.name.toUpperCase()); plate.forEach(p => p.className = "sh" + UI.kf(p.textContent)); }
    const sub = document.querySelector("#play .sub");
    const last=SAVE.battle();
    if (sub && last){
      const place=last.daily?L("일일","Daily"):last.endless?L("무한","Endless"):TAG(last.mode,last.floor);
      sub.textContent=L(`${place} · ${last.wave}파도 · 티켓 소모 없음`,`${place} · Wave ${last.wave} · No ticket`);
    }else if (sub) sub.textContent = SAVE.tutOn() || SAVE.firstPending() ? L("첫판은 무료예요", "Your first run is free") : `${TAG(mode, floor)} · ${FN(fl)}`;
    window.Lobby?.refresh();
    const sn = document.getElementById("starN"); if (sn){ sn.textContent = total(); const of = sn.nextElementSibling; if (of) of.textContent = "/" + SAVE.STARS_MAX; }
  }
  el.addEventListener("click", e => {
    if (e.target.closest(".u-back")){ el.classList.remove("on"); home(); return; }
    if (e.target.closest("[data-sp]")) return;   // 특별 카드는 아래 pointerup 이 연다
    if (e.target.closest("[data-fl]")){ window.SND?.tone?.(660, .06, "triangle", .12); starHelp(); return; }   // 별 알약 ? → 별 설명
    const g = e.target.closest("[data-go]"); if (g){ const m = g.dataset.go, go = () => { SAVE.select(m, SAVE.fselOf(m)); setTimeout(() => location.href = `battle.html?mode=${m}&floor=${SAVE.fselOf(m)}`, 120); };
      if (SAVE.tix().n < 1){ TIX.open(go); return; } go(); return; }   // 티켓이 없으면 전투까지 갔다 돌아오지 않고 여기서 티켓 창
  });
  function choose(button){
    const tier=button.dataset.tier, m=tier||button.dataset.m;
    const n=tier?SAVE.fselOf(m):+button.dataset.n;
    if(!SAVE.floorOpen(m,n)){
      button.classList.remove("shake"); void button.offsetWidth; button.classList.add("shake");
      UI.toast(tier?UNLOCK[m]:L("앞 층을 먼저 깨요", "Clear the previous floor first")); return;
    }
    SAVE.select(m,n); draw(); home();
  }
  for(const event of ["pointerup","click"]) el.addEventListener(event,e=>{
    const button=e.target.closest(".fl-room,[data-tier]");
    if(!button || (event==="click" && e.detail!==0)) return;
    e.preventDefault(); choose(button);
  });
  // 특별 모드 시작: 잠겼으면 흔들고 안내, 티켓이 없으면 티켓 창, 아니면 전투로 (티켓은 전투 시작 때 1장)
  function goSpecial(sp){
    if (!SPOPEN()){ sp.classList.remove("shake"); void sp.offsetWidth; sp.classList.add("shake"); UI.toast(L("층을 1개 깨면 열려요", "Clear 1 floor to unlock")); return; }
    if (SAVE.tix().n < 1){ TIX.open(() => goSpecial(sp)); return; }   // 채운 뒤 "당기기"는 이 모드로 간다
    const s = SAVE.sel(); window.SND?.tone?.(660, .06, "triangle", .12);
    setTimeout(() => location.href = sp.dataset.sp === "daily" ? "battle.html?daily=1" : `battle.html?mode=${s.mode}&floor=${s.floor}&endless=1`, 120);
  }
  // 특별 카드는 손가락을 뗄 때 바로 연다 (WKWebView 에서 click 이 글자·그림 위 탭을 놓치는 일이 있었다)
  el.addEventListener("pointerup", e => { const sp = e.target.closest("[data-sp]"); if (sp && el.classList.contains("on")){ e.preventDefault(); goSpecial(sp); } });
  window.FLOORS = {open(){ draw(); el.classList.add("on"); }, home, redraw(){ if (el.classList.contains("on")) draw(); }};
  home();
})();
