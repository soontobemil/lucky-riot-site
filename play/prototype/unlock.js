// 홈 단추: (1) 이름을 고른 언어로 (한국어면 한글 이름), (2) 단계별 열림.
// 처음 켠 사람에게 단추 스무 개를 한꺼번에 내밀지 않는다. 잠긴 단추는 흐리게 자물쇠를 달고, 누르면 여는 조건을 알려 준다.
// 조건이 채워지면 "새로 열렸어요" 창에서 한 줄씩 소개한다 (한 번만. 기록은 save.js 의 SAVE.seenUnlock).
(() => {
  const L = UI.L;
  // [한국어 이름, 영어 이름]
  const NAMES = {crewKey: ["크루", "CREW"], shopKey: ["럭키박스", "BOX"], chipsKey: ["칩", "CHIPS"], passKey: ["패스", "PASS"],
    sDaily: ["매일 선물", "DAILY"], sMis: ["미션", "MISSIONS"], sMail: ["우편함", "MAIL"], sRank: ["랭킹", "RANK"], sOffer: ["오늘만 특가", "OFFER"], sAch: ["업적", "AWARDS"],};
  // 잠기는 단추: [열리는 조건, 잠겼을 때 안내, 열렸을 때 소개, 아이콘]
  const GATES = {
    sMis:     [() => SAVE.runs >= 1, L("첫 판을 하면 열려요", "Play one run to unlock"), L("미션 · 매일 목표 셋을 깨고 칩을 받아요", "Missions · three daily goals that pay chips"), "i-scroll"],
    chipsKey: [() => SAVE.runs >= 1, L("첫 판을 하면 열려요", "Play one run to unlock"), L("칩 · 시간이 지나면 저금통에 칩이 쌓여요", "Chips · a jar that fills with chips over time"), "i-chips"],
    sOffer:   [() => SAVE.wins >= 1, L("한 판을 이기면 열려요", "Win one run to unlock"), L("오늘만 특가 · 하루 한 번 럭키박스가 반값", "Offer · one half-price Lucky Box a day"), "i-tag"],
    passKey:  [() => SAVE.wins >= 1, L("한 판을 이기면 열려요", "Win one run to unlock"), L("패스 · 판을 할수록 단계가 올라 보상을 받아요", "Pass · play runs to climb tiers for rewards"), "i-tag"],
    sAch:     [() => SAVE.allCleared() >= 2, L("층을 2개 깨면 열려요", "Clear 2 floors to unlock"), L("업적 · 한 번씩 받는 큰 보상", "Awards · one-time rewards for milestones"), "i-trophy"],
    sRank:    [() => SAVE.allCleared() >= 2, L("층을 2개 깨면 열려요", "Clear 2 floors to unlock"), L("랭킹 · 주간 점수와 내 등급", "Rank · weekly score and your rank"), "i-trophy"],
  };
  const css = `
.side .lab.ko,.key .nm.ko{font-family:Jua,sans-serif;letter-spacing:0;font-size:20px}
.key .nm.ko{font-size:19px;padding:2px 9px 3px}
.lockf{filter:grayscale(.9) brightness(.72)}
.lockf .badge,.lockf .otime{display:none!important}
.lockf::after{content:"";position:absolute;z-index:3;width:38px;height:38px;border-radius:50%;background:#1d1712 center/22px no-repeat;border:3px solid #f6d27c;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='5' y='11' width='14' height='10' rx='2.5' fill='%23f6d27c'/%3E%3Cpath d='M8 11V8a4 4 0 0 1 8 0v3' fill='none' stroke='%23f6d27c' stroke-width='2.6'/%3E%3C/svg%3E")}
.side.lockf::after{right:-6px;top:66px}
.key.lockf::after{left:calc(50% + 12px);top:46px}
.u-pnl .unl{display:flex;flex-direction:column;gap:12px;margin-bottom:20px}
.u-pnl .unl div{display:flex;align-items:center;gap:16px;padding:14px 18px;border-radius:20px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 80%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712;font-family:Jua,'Lilita One',sans-serif;font-size:22px;line-height:1.25;color:#fbf4e4}   /* 새로 열린 것: 금테 초록 펠트 줄 */
.u-pnl .unl svg{width:58px;height:58px;padding:7px;box-sizing:border-box;flex:none;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fffaf0,#e4d3b3);box-shadow:0 0 0 3px #1d1712,0 0 0 6px #c9a23a}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const lab = id => document.querySelector(`#${id} .nm, #${id} .lab`);
  function names(){ const ko = UI.lang() !== "en"; for (const id in NAMES){ const el = lab(id); if (el){ el.textContent = NAMES[id][ko ? 0 : 1]; el.classList.toggle("ko", ko); } } }
  function gates(){
    const open = Object.keys(GATES).filter(id => SAVE.unlAll() || GATES[id][0]());   // 예전부터 하던 사람은 전부 열림
    for (const id in GATES) document.getElementById(id)?.classList.toggle("lockf", !open.includes(id));
    return open;
  }
  // 새로 열린 것 소개: 다른 창(첫 상자 선물 등)이 떠 있으면 닫힐 때까지 기다린다. 소개 창을 닫아야 '소개함'으로 적는다
  // (창은 하나를 돌려 쓰므로 다른 창이 우리 창을 덮어쓰면, 그 창이 닫힌 뒤 다시 띄운다)
  function intro(){
    const fresh = SAVE.freshUnlock(gates()); if (!fresh.length) return; let done = false;
    // 첫 판은 선물과 새 메뉴를 같은 창에서 안내한다.
    if (SAVE.firstBoxReady() && window.TUT?.freeBox){
      TUT.unlocks = fresh.map(id => ({id, name: lab(id).textContent, icon: GATES[id][3]}));
      return;
    }
    const show = () => { if (done) return; if (document.querySelector(".u-pnl.on, .u-scr.on, #floors.on, #load")) return setTimeout(show, 800);
      UI.panel({color: "#4b7a52", icon: "i-gift", t: L("새로 열렸어요!", "Unlocked!"), onclose: () => { done = true; SAVE.markUnlock(fresh); },
        body: `<div class="unl">${fresh.map(id => `<div><svg><use href="#${GATES[id][3]}"/></svg><span>${GATES[id][2]}</span></div>`).join("")}</div>
        ${UI.btn({t: L("좋아요", "Got it"), size: "l", sheen: true, data: 'data-unl="1"'})}`});
      UI.hap("success"); window.SND?.arp?.(523, [0, 4, 7, 12], .07, "triangle", .12); setTimeout(show, 1500); };
    setTimeout(show, 1500);
  }
  // 잠긴 단추를 누르면: 원래 동작 대신 여는 조건을 알려 준다 (다른 손잡이보다 먼저 받는다)
  document.addEventListener("click", e => {
    if (e.target.closest(".u-pnl [data-unl]")){ UI.closePanel(); return; }
    const pill = e.target.closest("#chipsCur"), ck = document.getElementById("chipsKey");   // 위쪽 칩 알약도 칩 단추와 같이 잠근다
    if (pill && ck?.classList.contains("lockf")){ e.stopPropagation(); e.preventDefault(); UI.hap("error"); UI.shake(pill); UI.toast(GATES.chipsKey[1]); return; }
    const el = e.target.closest(".lockf"); if (!el) return;
    e.stopPropagation(); e.preventDefault(); UI.hap("error"); UI.shake(el); UI.toast(GATES[el.id][1]);
  }, true);
  names(); intro();
  window.UNLOCK = {names, gates};
})();
