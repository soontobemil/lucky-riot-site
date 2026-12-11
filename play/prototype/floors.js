// 홈의 층 고르기 화면 ("The House"): 난이도 카드 3장 + 악마 모드 (어려움 6층을 깨면 열림). 카드마다 층 1~6 마디, 마디를 누르면 그 층을 고른다.
// 디자인은 docs/mockups/rubberhose/home_v3.html 두 번째 화면 그대로 (.dcard, .track, .node, .devil 스타일은 home.html 에 이미 있다).
// 카드 아래 줄: 고른 층의 보스와 그 보스 기술 한 줄 (data/enemies.json bosses[].skill / skill_en)
(() => {
  const F = DATA.floors, MODES = F.modes.filter(m => m.id !== "devil"), DEV = F.modes.find(m => m.id === "devil"), NAME = {easy: L("쉬움", "Easy"), normal: L("보통", "Normal"), hard: L("어려움", "Hard"), devil: L("악마", "Devil")};
  const BOSS = Object.fromEntries(DATA.enemies.bosses.map(b => [b.id, b]));
  const UNLOCK = {normal: L("쉬움 6층을 깨면 열려요", "Clear Easy 6F to open"), hard: L("보통 6층을 깨면 열려요", "Clear Normal 6F to open"), devil: L("어려움 6층을 깨면 열려요", "Clear Hard 6F to open")};
  const FLS = m => m === "devil" ? F.devil.floors : F.floors;                 // 악마 모드는 자기 층(B1~B6)
  const TAG = (m, n) => m === "devil" ? L(`지하 ${n}층`, "B" + n) : L(`${n}층`, n + "F");
  const FN = f => L(f.ko, f.name), STAR = on => `<svg class="${on ? "" : "no"}" viewBox="0 0 64 64"><use href="#u-star"/></svg>`;
  const EMB = id => `../mockups/rubberhose/cut/em_${id}_1.png`;
  const SKULL = `<svg viewBox="0 0 64 64"><path d="M32 6 C16 6 8 18 8 30 C8 38 12 42 16 44 V54 H48 V44 C52 42 56 38 56 30 C56 18 48 6 32 6 Z" fill="#fbf4e4" stroke="#1d1712" stroke-width="5" stroke-linejoin="round"/><circle cx="22" cy="30" r="7" fill="#1d1712"/><circle cx="42" cy="30" r="7" fill="#1d1712"/><path d="M28 46 V54 M36 46 V54" stroke="#1d1712" stroke-width="4"/></svg>`;
  // 보스 기술 한 줄: 해골 + 보스 이름 + 기술 (악마 모드는 갈라짐이 더해진다)
  const bossLine = (m, n) => { const b = BOSS[FLS(m)[n - 1].boss]; if (!b) return "";
    return `<div class="fl-boss">${SKULL}<span><b>${L(b.ko, b.name)}</b> · ${L(b.skill, b.skill_en || b.skill)}</span></div>`; };
  const css = `
#floors{position:absolute;inset:0;z-index:150;display:none}
#floors.on{display:block;animation:crewin .28s cubic-bezier(.3,1.3,.5,1)}
#floors .fbg{position:absolute;left:0;right:0;top:0;bottom:0;background:radial-gradient(ellipse at 50% 30%,#5c2420 0,#4a1c1c 50%,#2a0f0f 100%)}
body.tall #floors .fbg{top:calc(var(--gt)*-1px);bottom:calc(var(--gb)*-1px)}
#floors .fbg::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 3px,transparent 3px 44px)}
#floors .back{cursor:pointer}
#floors .back:active{transform:translateY(5px);box-shadow:0 1px 0 var(--ink)}
#floors .node{cursor:pointer;position:relative}
#floors .node::after{content:"";position:absolute;inset:-12px}
#floors .node .np{position:absolute;left:50%;top:calc(100% + 5px);transform:translateX(-50%);display:flex;gap:2px;pointer-events:none}
#floors .node .np b{width:9px;height:9px;background:#b9aa92;clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%)}
#floors .node .np b.on{background:#e0a83c}
#floors .dcard .track{margin-bottom:12px}
#floors .node.lockd{background:#e4d8c0;color:#8a7a66;border-color:#6e5f4d}   /* 투명도 대신 흐린 색 (선이 비치지 않게) */
#floors .dcard{height:212px;top:calc(256px + var(--fk) * 228px)}
/* 긴 폰: 남는 높이(--e3, home.html fit)를 위 줄·특별 카드·난이도 카드·악마 카드 사이 다섯 틈에 고르게 나눈다 (아래만 비지 않게). 짧은 폰은 --e3 = 0 이라 그대로 */
body.tall #floors .fl-sp{top:calc(126px + var(--e3) * .2px)}
body.tall #floors .dcard{top:calc(256px + var(--fk) * 228px + var(--e3) * (.4px + var(--fk) * .2px))}
body.tall #floors .devil{top:calc(940px + var(--e3) * 1px)}
#floors .dcard .mid{gap:8px}
#floors .dcard .stars{justify-content:flex-start;gap:10px;white-space:nowrap}
#floors .dcard .stars .sg{color:var(--gold-dk,#b07a1e);letter-spacing:2px}
#floors .act{cursor:pointer}
#floors .dcard.cur{box-shadow:0 7px 0 var(--ink),0 0 0 6px var(--gold-lt),0 0 30px rgba(246,210,124,.5)}
#floors .mhead .s{font-size:20px}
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
#floors .fl-sc .tx span{font-size:18px;line-height:1.18;color:#5a4a3a;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:keep-all}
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
#floors .devil .fl-chip.fl-go{position:absolute;right:22px;top:46px}
#floors .dcard .lockpin{position:static;flex:none;width:84px;height:84px;margin:0 24px;opacity:.75}   /* 잠긴 카드: 자물쇠를 GO 칩 자리 안에 (모서리에 걸치면 위 카드와 겹친다) */
/* 단계 원: 늘 꽉 찬 색이라 선이 비치지 않게 (잠긴 카드도 투명도 대신 색으로) */
#floors .node{opacity:1}
#floors .dcard.lock .track{opacity:1!important;filter:grayscale(1)}
#floors .dcard.lock .node{background:#d9ccb2;color:#7a6b59}
#floors .track::before{z-index:0}
#floors .fl-boss{display:flex;align-items:center;gap:6px;font-size:17px;line-height:1.15;color:#5a4a3a;min-width:0}
#floors .fl-boss svg{position:static;width:24px;height:24px;flex:none}   /* .cur svg(돈 알약) 규칙이 .dcard.cur 안에서 덮지 않게 */
/* 빛 효과: 고른 난이도 카드 둘레 숨 쉬는 금빛, 열린 카드 은은한 빛, 지금 층 마디·깬 길 빛, GO 칩 빛, 악마 판 붉은 빛 */
@keyframes fl-halo{from{opacity:.4;transform:scale(.99)}to{opacity:1;transform:scale(1.008)}}
#floors .dcard.cur::after{content:"";position:absolute;inset:-10px;border-radius:34px;box-shadow:0 0 34px 8px rgba(246,210,124,.7);pointer-events:none;will-change:opacity,transform;animation:fl-halo 1.8s ease-in-out infinite alternate}
#floors .dcard:not(.lock):not(.cur){box-shadow:0 7px 0 var(--ink),0 0 20px 2px rgba(246,210,124,.3)}
#floors .track .fill{box-shadow:0 0 10px 2px rgba(246,210,124,.8)}
#floors .node.now{box-shadow:0 0 0 5px var(--gold-lt),0 0 20px 6px rgba(246,210,124,.9)}
#floors .node.ok{box-shadow:0 0 10px 2px rgba(246,210,124,.6)}
#floors .fl-chip{filter:drop-shadow(0 7px 0 #1d1712) drop-shadow(0 0 14px rgba(246,210,124,.75))}
#floors .devil{box-shadow:0 8px 0 #000,0 0 34px 6px rgba(255,90,30,.45)}
#floors .fl-boss span{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:keep-all}
#floors .fl-boss b{font-weight:400;color:var(--brick)}
/* 악마 모드 카드 */
#floors .devil .fl-tag{position:absolute;right:20px;top:16px;;background:#8f1d1d;border:4px solid #000;border-radius:10px;padding:3px 12px 2px;font-family:'Lilita One';letter-spacing:1px;font-size:19px;color:#ffe1d6;z-index:5}
#floors .devil .fl-lk{font-size:20px;color:#e9a98a}
#floors .devil .fl-tw{font-size:17px;line-height:1.2;color:#ffb08a}
#floors .devil.open .emb{top:30px;width:130px;height:130px}
#floors .devil.open .tx{left:178px;right:150px;top:16px;gap:4px}
#floors .devil.open .tx .sh{font-size:38px;white-space:nowrap}
#floors .devil.open .fl-tw{font-size:16px;word-break:keep-all}
#floors .devil.open .row1{display:flex;align-items:center;gap:10px}
#floors .devil.open .mult{position:absolute;right:30px;top:194px;background:#000;color:#ff9a6a;white-space:nowrap}
#floors .devil .track::before{background:#000}
#floors .devil .track .fill{background:#ff6a2a}
#floors .devil .node{background:#3a1414;border-color:#000;color:#b58670;font-family:'Lilita One';font-size:19px}
#floors .devil .node.ok{background:#ff6a2a;color:#1a0606}
#floors .devil .node.now{background:#ffe1d6;color:#1a0606;box-shadow:0 0 0 5px #ff6a2a;font-size:22px}
#floors .devil .stars{color:#e9a98a;font-size:17px;justify-content:flex-start;gap:10px;white-space:nowrap}
#floors .devil .stars .sg{color:#ffc04a;letter-spacing:2px}
#floors .devil .fl-boss{color:#e9a98a}
#floors .devil .fl-boss b{color:#ff9a6a}
#floors .devil .fl-go{position:absolute;right:22px;top:54px;--c:#ff6a2a}
#floors .devil .fl-go .sm{color:#1a0606}
#floors .devil .state{left:auto;right:18px;top:10px;font-size:15px;height:30px;z-index:7;background:#8f1d1d;border-color:#000}
#floors .devil.fl-cur{box-shadow:0 8px 0 #000,0 0 0 6px #ff6a2a,0 0 34px rgba(255,106,42,.6)}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const el = document.createElement("div"); el.id = "floors"; document.querySelector(".phone").appendChild(el);

  // GO 단추: 카지노 칩 (도는 줄무늬 테 + 펠트 가운데 + GO!). 지금 고른 모드는 빛이 맥박친다
  const CHIP = (id, c, fl, hot, cls = "") => `<div class="fl-chip${hot ? " hot" : ""} ${cls}" data-go="${id}" style="--cc:${c}"><i class="rim"></i><span class="core"><b class="${UI.kf(L("가자!", "GO!")).trim()}">${L("가자!", "GO!")}</b><small class="${UI.kf(fl).trim()}">${fl}</small></span></div>`;
  const nodesOf = (m, open, f) => [1, 2, 3, 4, 5, 6].map(n => { const ok = SAVE.cleared(m, n), now = open && n === f, can = SAVE.floorOpen(m, n), lab = m === "devil" ? L(n, "B" + n) : n;
    const inner = n === 6 ? `<span>${lab}</span>` : lab, st = SAVE.fl(m, n).s, pips = can ? `<em class="np">${st.map(x => `<b class="${x ? "on" : ""}"></b>`).join("")}</em>` : "";   // 층마다 딴 별 3개 (고르지 않은 층도 보이게)
    return `<span class="node${ok ? " ok" : ""}${now ? " now" : ""}${n === 6 ? " boss" : ""}${can ? "" : " lockd"}" data-m="${m}" data-n="${n}">${inner}${pips}</span>`; }).join("");
  function card(m, k){
    const open = SAVE.modeOpen(m.id), sel = SAVE.sel(), cur = open && sel.mode === m.id, f = SAVE.fselOf(m.id);
    const nClear = [1, 2, 3, 4, 5, 6].filter(n => SAVE.cleared(m.id, n)).length, stars = SAVE.stars(m.id), fl = SAVE.fl(m.id, f);
    const state = !open ? [L("잠김", "LOCKED"), "#7a6f62"] : nClear === 6 ? [L(`클리어 ★ ${stars}/18`, `CLEARED ★ ${stars}/18`), "var(--felt)"] : cur ? [L(`도전 중 · ${TAG(m.id, f)}`, `NOW PLAYING · ${f}F`), "var(--blue)"] : [`★ ${stars}/18`, "var(--gold)"];
    const s3 = fl.s.map(x => x ? "★" : "☆").join("");
    const info = open ? `<span class="fit">${TAG(m.id, f)} ${FN(F.floors[f - 1])} · ${L("최고 파도", "Best wave")} ${fl.best || "-"}</span><span class="sg">${s3}</span>` : `<span>${UNLOCK[m.id]}</span>`;
    const go = open ? CHIP(m.id, cur ? "#4b7a52" : "#c9902c", TAG(m.id, f), cur)
      : `<svg class="lockpin"><use href="#i-lock"/></svg>`;
    return `<div class="dcard plaque${open ? "" : " lock"}${cur ? " cur" : ""}" style="--fk:${k}">
      <span class="state${UI.kf(state[0])}" style="background:${state[1]}">${state[0]}</span>
      <div class="emb badge"><img src="${EMB(m.id)}"></div>
      <div class="mid"><div class="row1"><span class="name sh out${UI.kf(NAME[m.id])}"${cur ? ' style="color:var(--gold-lt)"' : open ? "" : ' style="color:#efe6d6"'}>${NAME[m.id]}</span><span class="mult"${open ? "" : ' style="opacity:.6"'}>${L("보상", "Reward")} ×${m.reward_mult}</span></div>
        <div class="track"${open ? "" : ' style="opacity:.45"'}><span class="fill" style="width:calc((100% - 28px) * ${Math.min(5, nClear) / 5})"></span>${nodesOf(m.id, open, f)}</div>
        <div class="stars">${info}</div>${open ? bossLine(m.id, f) : ""}</div>${go}</div>`;
  }
  const FLAME = `<svg class="fl" viewBox="0 0 680 70" preserveAspectRatio="none"><path d="M0 70 V48 Q20 14 40 44 Q55 6 80 40 Q95 2 120 38 Q140 10 160 44 Q180 0 205 40 Q225 12 245 44 Q265 2 290 40 Q310 14 330 44 Q350 0 375 38 Q395 10 415 44 Q435 4 460 40 Q480 14 500 44 Q520 0 545 40 Q565 12 585 44 Q605 2 630 38 Q650 14 680 46 V70 Z" fill="#ff6a2a" stroke="#000" stroke-width="5"/><path d="M0 70 V60 Q30 40 60 58 Q90 36 120 58 Q150 38 180 60 Q210 36 240 58 Q270 40 300 60 Q330 34 360 58 Q390 40 420 60 Q450 36 480 58 Q510 40 540 60 Q570 36 600 58 Q630 40 680 60 V70 Z" fill="#ffc04a"/></svg>`;
  // 악마 모드: 잠겼으면 예전 배너(잠금 + 여는 조건 + 비틀기), 열리면 B1~B6 마디·별·보스 줄·GO
  function devil(){
    const m = "devil", open = SAVE.modeOpen(m), tw = F.devil.twist, emb = `<div class="emb badge"><img src="${EMB("devil")}"></div>`;
    if (!open) return `<div class="devil"> <div class="chain" style="left:198px"></div> <span class="fl-tag${UI.kf(L("잠김", "LOCKED"))}">${L("잠김", "LOCKED")}</span> ${emb} <div class="tx"> <span class="sh${UI.kf(L("악마", "Devil"))}">${L("악마의 소굴", "Devil's Den")}</span> <span class="s fit">${L("카지노 지하 · 악마 모드 · 보상 ×", "Below the casino · Devil mode · Reward ×")}${DEV.reward_mult}</span>
      <span class="fl-lk"><svg width="20" height="20" style="margin-right:6px;vertical-align:-3px"><use href="#i-lock"/></svg>${UNLOCK.devil}</span><span class="fl-tw">${L(tw.ko, tw.en)}</span> </div> ${FLAME} </div>`;
    const sel = SAVE.sel(), cur = sel.mode === m, f = SAVE.fselOf(m), fl = SAVE.fl(m, f), stars = SAVE.stars(m), nClear = [1, 2, 3, 4, 5, 6].filter(n => SAVE.cleared(m, n)).length;
    const state = nClear === 6 ? L(`클리어 ★ ${stars}/18`, `CLEARED ★ ${stars}/18`) : cur ? L(`도전 중 · ${TAG(m, f)}`, `NOW PLAYING · B${f}`) : `★ ${stars}/18`;
    return `<div class="devil open${cur ? " fl-cur" : ""}"> <span class="state${UI.kf(state)}">${state}</span> ${emb}
      <span class="mult">${L("보상", "Reward")} ×${DEV.reward_mult}</span>
      <div class="tx"><div class="row1"><span class="sh${UI.kf(L("악마", "Devil"))}">${L("악마의 소굴", "Devil's Den")}</span></div>
        <div class="track"><span class="fill" style="width:calc((100% - 28px) * ${Math.min(5, nClear) / 5})"></span>${nodesOf(m, true, f)}</div>
        <div class="stars"><span class="fit">${TAG(m, f)} ${FN(F.devil.floors[f - 1])} · ${L("최고 파도", "Best wave")} ${fl.best || "-"}</span><span class="sg">${fl.s.map(x => x ? "★" : "☆").join("")}</span></div>
        ${bossLine(m, f)}<span class="fl-tw">${L(tw.ko, tw.en)}</span></div>
      ${CHIP(m, "#d4441c", TAG(m, f), true, "fl-go")} ${FLAME} </div>`;
  }
  // 특별 모드 카드: 일일 도전(오늘 규칙 · 쉬움 한 층, 이기면 하루 한 번 칩) · 무한 모드(지금 고른 난이도·층, 최고 파도)
  const SPOPEN = () => SAVE.allCleared() > 0 || SAVE.unlAll();
  function special(){
    const open = SPOPEN(), dc = SAVE.dch(), sel = SAVE.sel(), best = SAVE.inf(`${sel.mode}-${sel.floor}`), lock = L("층을 1개 깨면 열려요", "Clear 1 floor to unlock");
    const card = (k, c, ic, t, sub, tag, tc) => `<div class="fl-sc${open ? "" : " lk"}" data-sp="${k}" style="--c:${c}"><span class="ic"><svg><use href="#${ic}"/></svg></span>
      <span class="tx"><b class="${UI.kf(t).trim()}">${t}</b><span class="${UI.kf(sub).trim()}">${open ? sub : lock}</span></span><span class="tg${UI.kf(tag)}" style="--tc:${tc}">${tag}</span></div>`;
    return `<div class="fl-sp">${card("daily", "var(--orange)", "i-cal", L("일일 도전", "Daily Run"), L(`${dc.ko} · 쉬움 ${dc.floor}층<br>${dc.tx}`, `${dc.en} · Easy ${dc.floor}F<br>${dc.tx_en}`),
        dc.done ? L("오늘 완료", "Done today") : `+${SAVE.DCH_CHIPS}`, dc.done ? "#7a6f62" : "var(--brick)")}
      ${card("endless", "var(--blue)", "i-inf", L("무한 모드", "Endless"), L(`${NAME[sel.mode]} ${TAG(sel.mode, sel.floor)}에서<br>파도 20 뒤에도 계속`, `${NAME[sel.mode]} ${TAG(sel.mode, sel.floor)}<br>Waves never stop`),
        best ? L(`최고 ${best}`, `Best ${best}`) : L("도전!", "Try!"), "var(--felt)")}</div>`;
  }
  function draw(){
    el.innerHTML = `<div class="fbg"></div>
      <div class="mtop"><div class="u-back"><svg><use href="#i-back"/></svg></div><span class="fl-ttl fit sh out${UI.kf(L("하우스", "The House"))}">${L("하우스", "The House")}</span>
        <div class="curs"><div class="u-cur plus" data-fl="stars"><span class="ic"><svg><use href="#u-star"/></svg></span><b>${total()}<small>/${SAVE.STARS_MAX}</small></b><i>?</i></div>${UI.cur({n: SAVE.chips})}</div></div>
      ${special()}
      ${MODES.map(card).join("")}
      ${devil()}`;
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
    if (plaque){ plaque.querySelector(".emb img").src = EMB(mode); const v = plaque.querySelector(".v"); v.textContent = (NAME[mode] || m.id).toUpperCase(); v.className = "v sh" + UI.kf(v.textContent);
      const f = plaque.querySelector(".f"); f.textContent = `${TAG(mode, floor)} · ${FN(fl)}`; f.className = "f fit" + UI.kf(f.textContent);   // 길면 ui.js 가 글자를 줄여 한 줄에 맞춘다
      plaque.querySelector(".ms").innerHTML = got.map(x => STAR(x)).join("");
      let db = plaque.querySelector(".fl-db"); if (!db){ db = document.createElement("span"); db.className = "badge fl-db"; db.textContent = "!"; plaque.appendChild(db); }
      db.style.display = SPOPEN() && !SAVE.dch().done ? "" : "none"; }
    const plate = document.querySelectorAll(".plate .sh"); if (plate.length === 2){ plate[0].textContent = TAG(mode, floor); plate[1].textContent = L(fl.ko, fl.name.toUpperCase()); plate.forEach(p => p.className = "sh" + UI.kf(p.textContent)); }
    const sub = document.querySelector("#play .sub"); if (sub) sub.textContent = L(`${TAG(mode, floor)} ${fl.ko} 시작 · ${m.ko}`, `Start ${TAG(mode, floor)} ${fl.name} · ${NAME[mode]}`);   // 큰 PULL 단추 아래: 어느 층을 시작하는지
    const sn = document.getElementById("starN"); if (sn){ sn.textContent = total(); const of = sn.nextElementSibling; if (of) of.textContent = "/" + SAVE.STARS_MAX; }
  }
  el.addEventListener("click", e => {
    if (e.target.closest(".u-back")){ el.classList.remove("on"); home(); return; }
    if (e.target.closest("[data-sp]")) return;   // 특별 카드는 아래 pointerup 이 연다
    if (e.target.closest("[data-fl]")){ window.SND?.tone?.(660, .06, "triangle", .12); starHelp(); return; }   // 별 알약 ? → 별 설명
    const g = e.target.closest("[data-go]"); if (g){ const m = g.dataset.go, go = () => { SAVE.select(m, SAVE.fselOf(m)); setTimeout(() => location.href = `battle.html?mode=${m}&floor=${SAVE.fselOf(m)}`, 120); };
      if (SAVE.tix().n < 1){ TIX.open(go); return; } go(); return; }   // 티켓이 없으면 전투까지 갔다 돌아오지 않고 여기서 티켓 창
    const lc = e.target.closest(".dcard.lock, .devil"); if (lc && (lc.classList.contains("lock") || lc.querySelector(".fl-lk"))){ lc.classList.remove("shake"); void lc.offsetWidth; lc.classList.add("shake"); UI.hap("error"); UI.toast(UNLOCK[lc.querySelector(".node")?.dataset.m || "devil"] || UNLOCK.devil); return; }   // 잠긴 난이도: 여는 조건을 알려 준다
    const n = e.target.closest(".node"); if (!n) return;
    const m = n.dataset.m, k = +n.dataset.n;
    if (!SAVE.floorOpen(m, k)){ n.classList.remove("shake"); void n.offsetWidth; n.classList.add("shake"); UI.toast(L("앞 층을 먼저 깨요", "Clear the floor before it first")); return; }
    SAVE.select(m, k); draw(); home();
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
