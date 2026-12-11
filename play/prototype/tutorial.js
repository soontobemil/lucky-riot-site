// 처음 안내 (FTUE). 두 곳에서 쓴다.
// 1) 전투 (battle.html): 맨 처음 판에서 한 번 (SAVE.tutOn). 고무 호스 흰 장갑이 가리키고, 둘레는 어둡게(구멍만 밝게), 짧은 말풍선.
//    레버 당기기 → 영웅이 섬·옮기기 → 같은 영웅 3명 MERGE → 적과 60마리 규칙 → UPGRADE. 플레이어가 그 행동을 하면 다음 단계로.
//    그 뒤 읽고 넘기는 설명 세 장: 행운 칸(6) → 판돈(7) → 판 아래 금빛 단추 "더블?"·"궁극기!"(8). 이 세 장 동안은 적이 더 안 나온다.
//    battle.html 이 TUT.ev(이름, 값) 으로 알려 준다: pull · land · move · pop · merge · kill · upopen · buy.
//    전투 쪽 전역(slots, slotEls, force, tokens, upCost, addTokens, closePop, $)을 그대로 쓴다 (같은 페이지의 일반 스크립트끼리 공유).
//    안내 중 TUT.hold 가 켜져 있으면 적이 안 나오고 파도 시간도 안 간다 (battle.html tick).
// 2) 홈 (home.html): 안내가 끝난 뒤(또는 예전부터 하던 사람) 한 번, 첫 럭키박스 공짜 (SAVE.claimFirstBox).
// 자동 시험(#bot, #selftest …)에서는 SAVE 가 TEST 라 아무것도 안 뜬다.
(() => {
  const TUT = window.TUT = {hold: false, on: false, ev(){}};
  const GLOVE = `<svg viewBox="0 0 120 150" width="120" height="150"><g stroke="#1d1712" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M34 108 L30 140 Q60 150 92 140 L86 106 Z" fill="#fbf4e4"/><path d="M38 124 Q60 131 84 124" fill="none" stroke-width="4"/>
    <path d="M28 62 L28 16 Q28 4 40 4 Q52 4 52 16 L52 52" fill="#fffaf0"/>
    <path d="M24 64 Q16 60 12 70 Q10 82 22 92 Q30 112 60 112 Q92 112 98 84 Q100 70 92 64 Q92 52 80 52 Q72 46 64 52 Q56 46 48 54 L28 60 Z" fill="#fffaf0"/>
    <path d="M52 54 Q56 64 64 62 M64 52 Q68 64 78 62 M80 52 Q84 62 92 64" fill="none" stroke-width="4"/>
    <path d="M44 80 L44 96 M58 80 L58 98 M72 80 L72 96" fill="none" stroke-width="4"/></g>
    <path d="M34 14 Q34 9 39 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/></svg>`;
  const TIP = {x: 40, y: 6};   // 장갑 그림에서 손가락 끝

  if (document.getElementById("machine")) battle(); else if (document.querySelector(".phone")) home();

  // ===== 전투 =====
  function battle(){
    const css = `
#tut{position:absolute;inset:0;z-index:85;pointer-events:none;display:none}
#tut.on{display:block}
#tut .tt-hole{position:absolute;border-radius:26px;border:5px solid #1d1712;outline:8px dotted #f6d27c;outline-offset:3px;box-shadow:0 0 0 4000px rgba(14,8,6,.62),inset 0 0 0 4px #c9a23a,inset 0 0 24px rgba(246,210,124,.35);transition:left .25s,top .25s,width .25s,height .25s;animation:tt-pulse .8s ease-in-out infinite alternate}
#tut.free .tt-hole{display:none}
@keyframes tt-pulse{to{outline-color:#fff3c4}}   /* 구멍 둘레: 금테 + 깜빡이는 전구 점 */
#tut .tt-blk{position:absolute;pointer-events:auto}
#tut.free .tt-blk{display:none}
#tut .tt-glove{position:absolute;width:0;height:0;z-index:3;transition:left .25s,top .25s}
#tut .tt-glove .gi{position:absolute;left:${-TIP.x}px;top:${-TIP.y}px;transform-origin:${TIP.x}px ${TIP.y}px;filter:drop-shadow(0 8px 0 rgba(0,0,0,.35))}
#tut .tt-glove .gt{animation:tt-tap .9s ease-in-out infinite}
@keyframes tt-tap{0%,100%{transform:translateY(22px)}45%{transform:translateY(0) scale(.94,1)}55%{transform:translateY(0)}}
#tut .tt-bub{position:absolute;z-index:4;width:560px;padding:18px 24px 16px;border-radius:28px;background:linear-gradient(#3e2c1f,#1d1712);border:6px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 8px 0 #1d1712;font-family:Jua,sans-serif;color:#fbf4e4;pointer-events:auto;animation:tt-in .3s cubic-bezier(.3,1.5,.5,1)}
@keyframes tt-in{from{transform:scale(.7);opacity:0}}
#tut .tt-bub::after{content:"";position:absolute;left:var(--tx,50%);width:30px;height:30px;margin-left:-15px;background:#3e2c1f;border:6px solid #1d1712;transform:rotate(45deg)}
#tut .tt-bub.dn::after{top:-20px;border-right:none;border-bottom:none;box-shadow:inset 3px 3px 0 #c9a23a}
#tut .tt-bub.up::after{bottom:-20px;border-left:none;border-top:none;background:#1d1712;box-shadow:inset -3px -3px 0 #c9a23a}
#tut .tt-bub.mid::after{display:none}
#tut .tt-hd{display:flex;align-items:center;gap:10px;margin-bottom:6px}
#tut .tt-st{font-family:'Lilita One',sans-serif;font-size:18px;letter-spacing:1px;color:#fbf4e4;background:radial-gradient(ellipse at 50% 10%,#d65a42,#9a2e24 55%,#5e1812);border:3px solid #1d1712;box-shadow:inset 0 0 0 2px #c9a23a;border-radius:999px;padding:2px 12px 1px}
#tut .tt-dots{display:flex;gap:5px;flex:1}
#tut .tt-dots i{width:16px;height:16px;border-radius:50%;background:rgba(251,244,228,.15);border:3px solid rgba(201,162,58,.55)}
#tut .tt-dots i.on{border:3px solid #1d1712;background:radial-gradient(circle,#fbf4e4 0 34%,transparent 36%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg)}   /* 지난 단계: 금빛 칩 */
#tut .tt-skip{font-size:19px;color:#1d1712;padding:6px 14px;border-radius:999px;border:3px solid #1d1712;background:linear-gradient(#fffaf0,#efe3cc);box-shadow:inset 0 0 0 2px #c9a23a;cursor:pointer}
#tut .tt-skip:active{transform:translateY(2px)}
#tut .tt-tx{font-size:30px;line-height:1.3}
#tut .tt-tx b{font-weight:400;color:#f6d27c}
#tut .tt-tx small{display:block;font-size:22px;color:rgba(251,244,228,.7);margin-top:4px}
#tut .tt-ok{display:inline-flex;margin-top:10px;font-family:'Lilita One',sans-serif;font-size:24px;letter-spacing:1px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:4px solid #1d1712;border-radius:16px;box-shadow:inset 0 0 0 3px #c9a23a,0 5px 0 #1d1712;padding:8px 22px 6px;cursor:pointer}   /* 알겠어요: 금테 펠트 */
#tut .tt-ok.ko{font-family:Jua,sans-serif;-webkit-text-stroke:3px #1d1712}
#tut .tt-ok:active{transform:translateY(4px);box-shadow:inset 0 0 0 3px #c9a23a,0 1px 0 #1d1712}
`;
    const stl = document.createElement("style"); stl.textContent = css; document.head.appendChild(stl);
    const W = document.getElementById("wrap"), lay = document.createElement("div"); lay.id = "tut";
    lay.innerHTML = `<div class="tt-hole"></div>${'<div class="tt-blk"></div>'.repeat(4)}<div class="tt-glove"><div class="gi"><div class="gt">${GLOVE}</div></div></div><div class="tt-bub"></div>`;
    W.appendChild(lay);
    const hole = lay.querySelector(".tt-hole"), blk = [...lay.querySelectorAll(".tt-blk")], glove = lay.querySelector(".tt-glove"), gi = glove.querySelector(".gi"), bub = lay.querySelector(".tt-bub");
    const HERO = "cherry", NSTEP = 8;   // 안내 동안 나오는 영웅: 체리 쌍둥이 (일반 · 처음부터 가진 영웅)
    let st = null, cfg = null, k2 = 0, t0 = 0, raf = 0, dragA = null, lastKey = "";

    // 무대(720 기준) 좌표로 요소 사각형. 여러 개면 합친 사각형
    const sc = () => W.getBoundingClientRect().width / 720;
    const rect = els => { const w = W.getBoundingClientRect(), s = sc(); let r = null;
      els.filter(Boolean).forEach(e => { const b = e.getBoundingClientRect(); if (!b.width) return; const q = {l: (b.left - w.left) / s, t: (b.top - w.top) / s, r: (b.right - w.left) / s, b: (b.bottom - w.top) / s};
        r = r ? {l: Math.min(r.l, q.l), t: Math.min(r.t, q.t), r: Math.max(r.r, q.r), b: Math.max(r.b, q.b)} : q; });
      return r; };
    const ctr = e => { const r = rect([e]); return r && {x: (r.l + r.r) / 2, y: (r.t + r.b) / 2}; };
    const cherrySlot = () => slots.findIndex(s => s && s.id === HERO && s.r === 0);
    const fullSlot = () => slots.findIndex(s => s && s.id === HERO && s.r === 0 && s.units.length === 3);
    const modalOn = () => !!document.querySelector(".modal.on");

    function say(step, html, extra = ""){
      const dots = Array.from({length: NSTEP}, (_, i) => `<i class="${i < step ? "on" : ""}"></i>`).join(""), sk = L("건너뛰기", "Skip"), sn = L(`${step}/${NSTEP}단계`, `STEP ${step}/${NSTEP}`);
      bub.innerHTML = `<div class="tt-hd">${step ? `<span class="tt-st${UI.kf(sn)}">${sn}</span>` : ""}<span class="tt-dots">${step ? dots : ""}</span>${step ? `<span class="tt-skip${UI.kf(sk)}">${sk}</span>` : ""}</div><div class="tt-tx">${html}</div>${extra}`;
      bub.style.animation = "none"; void bub.offsetWidth; bub.style.animation = "";
      bub.querySelector(".tt-skip")?.addEventListener("click", skip);
    }
    // 한 단계 보여 주기: tgt() = 밝힐 요소들, tip() = 장갑이 가리킬 요소, drag() = [from, to] 면 장갑이 끌기 흉내
    function show(c){ cfg = c; lay.classList.add("on"); lay.classList.toggle("free", !!c.free); lastKey = ""; layout(); UI.hap("light"); }
    function wait(){ cfg = null; lay.classList.remove("on"); }
    function layout(){
      if (!cfg) return;
      if (modalOn()){ lay.style.visibility = "hidden"; return; } lay.style.visibility = "";
      const H = W.offsetHeight, pad = 12, r0 = cfg.free ? {l: 160, t: H / 2 - 40, r: 560, b: H / 2 + 40} : rect(cfg.tgt());
      if (!r0) return;
      const r = {l: r0.l - pad, t: r0.t - pad, r: r0.r + pad, b: r0.b + pad};
      const key = [r.l, r.t, r.r, r.b].map(Math.round).join(","); if (key === lastKey) return; lastKey = key;
      Object.assign(hole.style, {left: r.l + "px", top: r.t + "px", width: r.r - r.l + "px", height: r.b - r.t + "px"});
      const B = [[0, 0, 720, r.t], [0, r.b, 720, H - r.b], [0, r.t, r.l, r.b - r.t], [r.r, r.t, 720 - r.r, r.b - r.t]];
      blk.forEach((b, i) => Object.assign(b.style, {left: B[i][0] + "px", top: B[i][1] + "px", width: Math.max(0, B[i][2]) + "px", height: Math.max(0, B[i][3]) + "px"}));
      // 장갑: 아래쪽 대상이면 위에서 아래로 가리킨다. 오른쪽 끝이면 좌우를 뒤집는다
      const tp = cfg.free ? null : ctr(cfg.tip ? cfg.tip() : cfg.tgt()[0]);
      glove.style.display = tp ? "" : "none";
      if (tp){ const down = tp.y > H * .55, flip = tp.x > 560; glove.style.left = tp.x + "px"; glove.style.top = tp.y + "px";
        gi.style.transform = `rotate(${down ? 180 + (flip ? -20 : 20) : (flip ? 20 : -20)}deg)${flip !== down ? " scaleX(-1)" : ""}`; }
      dragAnim(tp);
      // 말풍선: 구멍 아래(위쪽 대상) 또는 위(아래쪽 대상). 꼬리는 구멍 가운데를 향한다
      const bw = 560, cx = (r.l + r.r) / 2, left = Math.max(16, Math.min(720 - 16 - bw, cx - bw / 2)), below = cfg.free ? false : (r.t + r.b) / 2 < H * .5;
      bub.style.left = left + "px"; bub.style.setProperty("--tx", Math.max(40, Math.min(bw - 40, cx - left)) + "px");
      bub.className = "tt-bub " + (cfg.free ? "mid" : below ? "dn" : "up");
      const gt = +getComputedStyle(W).getPropertyValue("--gt") || 0;
      if (cfg.free){ bub.style.top = H / 2 - 90 + "px"; bub.style.bottom = ""; }
      else if (below){ bub.style.top = Math.min(H - 260, r.b + (tp && !(tp.y > H * .55) ? 150 : 28)) + "px"; bub.style.bottom = ""; }
      else { bub.style.top = ""; bub.style.bottom = Math.min(H - gt - 260, H - r.t + (tp && tp.y > H * .55 ? 150 : 28)) + "px"; }
    }
    // 끌기 흉내: 장갑이 영웅 자리에서 옆 빈자리로 미끄러졌다 돌아온다
    function dragAnim(tp){
      const d = cfg?.drag?.(); glove.querySelector(".gt").style.animation = d ? "none" : "";
      if (!d){ dragA?.cancel(); dragA = null; return; }
      const a = ctr(d[0]), b = ctr(d[1]); if (!a || !b) return;
      glove.style.left = a.x + "px"; glove.style.top = a.y + "px"; dragA?.cancel();
      dragA = glove.animate([{translate: "0 0"}, {translate: "0 0", offset: .2}, {translate: `${b.x - a.x}px ${b.y - a.y}px`, offset: .75}, {translate: `${b.x - a.x}px ${b.y - a.y}px`}], {duration: 1600, iterations: Infinity, easing: "ease-in-out"});
    }
    const loop = () => { if (!TUT.on) return; layout(); tickStep(); raf = requestAnimationFrame(loop); };

    // ----- 단계 -----
    const T = (ko, en) => L(ko, en);
    function go(name, data){
      if (!TUT.on) return;   // 건너뛴 뒤 늦게 온 단계 타이머
      st = name; t0 = performance.now();
      if (name === "pull1"){ force = {id: HERO, r: 0};
        show({tgt: () => [$("pull")], tip: () => $("pull").querySelector(".plate")});
        say(1, T("<b>레버를 당겨요!</b><small>세 칸이 같은 그림이면 그 영웅이 나와요</small>", "<b>Pull the lever!</b><small>3 of a kind summons that hero</small>")); }
      else if (name === "place"){ const i = cherrySlot(), empty = slotEls.findIndex((_, j) => !slots[j] && Math.abs(j - i) === 1) ;
        const to = empty >= 0 ? empty : slotEls.findIndex((_, j) => !slots[j]);
        show({tgt: () => [$("field")], tip: () => slotEls[cherrySlot()], drag: () => [slotEls[cherrySlot()], slotEls[to]]});
        say(2, T("<b>영웅이 자리에 섰어요!</b><small>자리를 끌면 다른 칸으로 옮겨요 · 눌러 보면 정보가 나와요</small>", "<b>Your hero took a spot!</b><small>Drag a spot to move it · tap it for info</small>")); }
      else if (name === "pull2"){ force = {id: HERO, r: 0}; const n = slots[cherrySlot()]?.units.length || 0;
        show({tgt: () => [$("pull")], tip: () => $("pull").querySelector(".plate")});
        say(3, T(`<b>같은 영웅 3명을 모아요</b><small>한 자리에 3명까지 모여요 · 지금 ${n}/3 · 한 번 더 당겨요!</small>`, `<b>Gather 3 of the same hero</b><small>Up to 3 share one spot · now ${n}/3 · pull again!</small>`)); }
      else if (name === "merge"){ closePop();
        show({tgt: () => $("pop").classList.contains("on") ? [$("popMerge")] : [slotEls[fullSlot()]], tip: () => $("pop").classList.contains("on") ? $("popMerge") : slotEls[fullSlot()]});
        say(3, T("<b>3명이 모였어요! 자리를 누르고 합치기</b><small>셋이 합쳐져 다음 등급 영웅 1명이 돼요</small>", "<b>3 together! Tap the spot, then MERGE</b><small>They fuse into 1 hero of the next tier</small>")); }
      else if (name === "enemies"){ TUT.hold = false; closePop();
        show({tgt: () => [$("arena"), $("ebar")], tip: () => $("ebar")});
        const ok = T("알겠어요", "Got it");
        say(4, T("<b>적이 길을 따라 돌아요</b><small>영웅은 알아서 싸워요. 판 위 적이 <b>60마리</b>가 되면 패배! 위 막대가 차오르는 걸 지켜봐요</small>", "<b>Enemies walk the path</b><small>Heroes fight on their own. <b>60 enemies</b> on the board and you're busted. Watch the bar up top</small>"),
          `<span class="tt-ok${UI.kf(ok)}">${ok}</span>`);
        bub.querySelector(".tt-ok").addEventListener("click", () => st === "enemies" && go("up")); }
      else if (name === "up"){ TUT.upOk = true; const need = upCost("atk") - tokens; if (need > 0) addTokens(need, ctr($("upBtn")));   // 토큰이 모자라면 채워 준다 (안내용)
        show({tgt: () => [$("upBtn")]});
        say(5, T("<b>토큰으로 강화!</b><small>적을 잡으면 토큰이 생겨요. 강화하면 모든 영웅이 세져요</small>", "<b>Spend tokens on UPGRADE!</b><small>Defeated enemies drop tokens. Upgrades power up every hero</small>")); }
      else if (name === "buy"){
        show({tgt: () => [$("up_atk")?.querySelector(".buy")]});
        say(5, T("<b>공격력을 올려 봐요</b><small>모든 영웅 공격력이 올라가요</small>", "<b>Buy ATK</b><small>Every hero hits harder</small>")); }
      else if (name === "luck" || name === "bet" || name === "act"){ TUT.hold = true; $("upPanel").classList.remove("on"); closePop(); demoAct(name === "act");
        const S = {luck: [6, () => [$("luck"), $("oddsBtn")], "bet", T("<b>행운 칸</b><small>꽝이면 +2, 두 칸만 맞으면 +1. <b>10칸</b>이 다 차면 다음 당기기는 <b>에픽 이상</b>이 꼭 나와요. 숫자는 확률 단추에 있어요</small>", "<b>The LUCK meter</b><small>A miss adds 2, two of a kind adds 1. At <b>10</b> the next pull is a sure <b>EPIC or better</b>. Tap ODDS for the numbers</small>")],
          bet: [7, () => [$("betBtn")], "act", T("<b>판돈 ×2 · ×3</b><small>누를 때마다 바뀌어요. 당기는 값이 2배·3배가 되는 대신 영웅이 <b>한 등급 위</b>로 나와요 (×2는 절반 확률, ×3은 늘)</small>", "<b>Bet ×2 · ×3</b><small>Tap to switch. A pull costs 2× or 3×, but the hero comes <b>one tier higher</b> (×2: half the time, ×3: always)</small>")],
          act: [8, () => [$("act")], "done", T("<b>금빛 단추가 뜨면 바로 눌러요</b><small><b>더블?</b> 두 칸만 맞아 토큰을 돌려받았을 때. 반반 확률로 두 배, 지면 잃어요<br><b>궁극기!</b> 레전더리 영웅의 힘이 찼을 때. 빛나는 영웅을 눌러도 돼요</small>", "<b>Gold buttons pop up here. Tap fast!</b><small><b>Double?</b> when two of a kind refunds tokens: 50/50 to double them or lose them<br><b>ULTIMATE!</b> when a legendary hero is charged. Tapping the glowing hero works too</small>")]}[name];
        const ok = name === "act" ? T("시작!", "Let's go") : T("다음", "Next");
        show({tgt: S[1]}); say(S[0], S[3], `<span class="tt-ok${UI.kf(ok)}">${ok}</span>`);
        bub.querySelector(".tt-ok").addEventListener("click", () => { if (st !== name) return; if (name === "act") demoAct(false); go(S[2]); }); }
      else if (name === "done"){
        show({free: true}); say(0, T("<b>준비 끝!</b><small>20파도를 버티고 마지막 보스를 쓰러뜨리면 승리예요. 행운을 빌어요!</small>", "<b>You're all set!</b><small>Survive 20 waves and beat the floor boss to win. Good luck!</small>"));
        bub.style.pointerEvents = "none"; SAVE.tutDone(); setTimeout(end, 2600); }
    }
    function tickStep(){
      if (st === "enemies" && run.kills && performance.now() - t0 > 6000) go("up");
      if (st === "buy" && !$("upPanel").classList.contains("on")) go("up");     // 사지 않고 닫으면 다시 UPGRADE 단추로
    }
    TUT.ev = (e, d = {}) => { if (!TUT.on) return;
      if (e === "pull" && (st === "pull1" || st === "pull2")) wait();
      else if (e === "land" && d.id === HERO){ if (st === "pull1") setTimeout(() => go("place"), 250); else if (st === "pull2") setTimeout(() => go(fullSlot() >= 0 ? "merge" : "pull2"), 250); }
      else if ((e === "move" || e === "pop") && st === "place") setTimeout(() => { closePop(); go("pull2"); }, e === "pop" ? 900 : 300);
      else if (e === "pop" && st === "merge") lastKey = "";
      else if (e === "merge" && st === "merge"){ wait(); setTimeout(() => go("enemies"), 1100); }
      else if (e === "upopen" && st === "up") setTimeout(() => go("buy"), 350);
      else if (e === "buy" && st === "buy") setTimeout(() => { $("upPanel").classList.remove("on"); go("luck"); }, 700);
    };
    function end(){ if (st === "act") demoAct(false); TUT.on = false; TUT.hold = false; st = null; cfg = null; cancelAnimationFrame(raf); dragA?.cancel(); lay.classList.remove("on"); if (force && force.id === HERO) force = null; }
    function skip(){ UI.hap("light"); SAVE.tutDone(); closePop(); end(); }
    // 전투 시작 때 battle.html 이 부른다 (SAVE.tutOn 일 때만)
    TUT.start = () => { TUT.on = true; TUT.hold = true; go("pull1"); raf = requestAnimationFrame(loop); };
  }

  // ===== 홈: 첫 상자 선물 =====
  function home(){
    if (!window.SAVE?.firstBoxReady()) return;
    const SYM = DATA.symbols.symbols, RIDX = Object.fromEntries(DATA.rarities.rarities.map((r, i) => [r.id, i])), POOL = SYM.map(s => ({id: s.id, r: RIDX[s.grade]}));
    const css = `
.u-pnl .fb-hd{display:flex;justify-content:center;gap:2px;margin:-6px 0 2px;font-family:'Lilita One',sans-serif;font-size:56px;line-height:1.1;color:#f6d27c;-webkit-text-stroke:8px #1d1712;paint-order:stroke;text-shadow:0 6px 0 #1d1712;white-space:nowrap}
.u-pnl .fb-hd.ko{font-family:Jua,sans-serif;font-size:58px}
.u-pnl .fb-hd i{display:inline-block;font-style:normal}
.u-pnl .fb-hd i.sp{width:16px}
.u-pnl .fb-sub{text-align:center;font-size:22px;color:#6e5f4d;line-height:1.35;margin-bottom:4px}
.u-pnl .fb-stage{position:relative;height:330px;margin:0 0 14px;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:26px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712}   /* 상자 무대: 금테 펠트 */
.u-pnl .fb-stage::before{content:"";position:absolute;width:470px;height:470px;border-radius:50%;background:repeating-conic-gradient(rgba(224,168,60,.42) 0 9deg,transparent 9deg 18deg);animation:u-spin 14s linear infinite;-webkit-mask:radial-gradient(circle,#000 22%,transparent 68%);mask:radial-gradient(circle,#000 22%,transparent 68%)}
.u-pnl .fb-stage img{position:relative;height:290px;filter:drop-shadow(0 10px 0 rgba(29,23,18,.3));animation:fb-bob 1.1s ease-in-out infinite}
.u-pnl .fb-stage.go img{animation:fb-shake .08s linear infinite}
@keyframes fb-bob{50%{transform:translateY(-12px)}}
@keyframes fb-shake{25%{transform:translate(-6px,2px)}75%{transform:translate(6px,-2px)}}
.u-pnl .fb-stamp{position:absolute;right:26px;top:18px;width:132px;height:132px;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:32px;line-height:1;color:#fbf4e4;-webkit-text-stroke:5px #1d1712;paint-order:stroke;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);animation:fb-stamp .5s cubic-bezier(.3,1.8,.5,1) .35s backwards}   /* FREE! 빨간 별 딱지 */
.u-pnl .fb-stamp::before{content:"";position:absolute;inset:6px;clip-path:inherit;background:radial-gradient(circle at 40% 35%,#e8705c,#a8382b 70%);z-index:-1}
.u-pnl .fb-stamp{isolation:isolate}
@keyframes fb-stamp{from{transform:scale(3);opacity:0}}
.u-pnl .fb-spk{position:absolute;width:22px;height:22px;background:#f6d27c;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:fb-tw 1.4s ease-in-out infinite}
@keyframes fb-tw{50%{transform:scale(.3) rotate(45deg);opacity:.3}}
.u-pnl .fb-open{position:relative}
.u-pnl .fb-open .glv{position:absolute;right:34px;bottom:-46px;width:104px;z-index:4;pointer-events:none;transform:rotate(-30deg);animation:fb-tap .9s ease-in-out infinite}
@keyframes fb-tap{50%{transform:rotate(-30deg) translate(-8px,-14px)}}
.u-pnl .fb-open{animation:fb-pulse 1s ease-in-out infinite}
@keyframes fb-pulse{50%{transform:scale(1.04)}}
.u-pnl .fb-flash{position:absolute;inset:-40px;border-radius:40px;background:#fff;opacity:0;pointer-events:none;z-index:9;transition:opacity .25s}
`;
    const stl = document.createElement("style"); stl.textContent = css; document.head.appendChild(stl);
    // 한 글자씩 통통 튀는 제목
    const jump = t => [...t].map((c, k) => c === " " ? `<i class="sp"></i>` : `<i style="--k:${k}">${c}</i>`).join("");
    const open = () => {
      const t = L("첫 상자 선물", "Free Lucky Box!"), hd = L("첫 판 성공!", "Nice first run!");
      const spk = [[60, 60], [520, 90], [90, 250], [540, 270], [300, 20]].map(([x, y], k) => `<span class="fb-spk" style="left:${x}px;top:${y}px;animation-delay:${k * .25}s"></span>`).join("");
      const p = UI.panel({color: "#6b3f8f", icon: "i-gift", t, body: `<div class="fb-hd${UI.kf(hd)}">${jump(hd)}</div>
        <div class="fb-sub">${L("럭키박스 하나를 공짜로 열어 드려요. 새 영웅이 나올지도!", "This Lucky Box is on the house. A new hero might be inside!")}</div>
        <div class="fb-stage">${spk}<img src="luckybox.png" alt=""><span class="fb-stamp${UI.kf(L("무료!", "FREE!"))}">${L("무료!", "FREE!")}</span></div>
        <div class="fb-open">${UI.btn({t: L("열기!", "OPEN IT!"), sub: L("공짜 · 럭키박스 1번", "Free · 1 Lucky Box"), color: "gold", size: "xl", sheen: true, data: 'data-fb="1"'})}<div class="glv">${GLOVE}</div></div><div class="fb-flash"></div>`});
      UI.hap("success"); window.SND?.arp?.(523, [0, 4, 7, 12, 16], .07, "triangle", .12);
      p.querySelector("[data-fb]").addEventListener("click", () => {
        const out = SAVE.claimFirstBox(POOL); if (!out){ UI.closePanel(); return; }
        // 누르면: 상자가 마구 흔들리고 → 번쩍 → 럭키박스 화면에서 카드 공개
        UI.hap("heavy"); window.SND?.noise?.(.3, .25, 900); window.SND?.arp?.(392, [0, 4, 7, 12, 16, 19], .05, "square", .1);
        p.querySelector(".fb-stage").classList.add("go"); p.querySelector(".fb-open").style.pointerEvents = "none";
        setTimeout(() => { p.querySelector(".fb-flash").style.opacity = 1; }, 650);
        setTimeout(() => { UI.closePanel(); window.BOX.open(); window.BOX.show(out); }, 900);
      }, {once: true});
    };
    // 로딩 화면이 있으면 사라진 뒤에, 다른 창이 떠 있지 않을 때
    let n = 0; const tryOpen = () => { if (n++ > 120) return; if (document.getElementById("load") || document.querySelector(".u-pnl.on") || document.querySelector(".u-scr.on, #floors.on")) return setTimeout(tryOpen, 500); setTimeout(open, 450); };
    setTimeout(tryOpen, 300);
    TUT.freeBox = () => { if (SAVE.firstBoxReady() && !document.querySelector(".u-pnl.on")) open(); };   // 선물 창을 닫아 버렸어도 상자 단추에서 다시 연다
  }
})();
