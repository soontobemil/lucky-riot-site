// 판 티켓: 홈 위쪽 티켓 알약(남은 장수 + 다음 장까지 시계)과 티켓 창. 판을 시작할 때 1장 (battle.html), 30분마다 1장, 최대 5장.
// 다 쓰면 PULL 대신 이 창이 열리고, 칩으로 5장을 채울 수 있다 (횟수 제한 없음. 200 → 400 → 800 → 1600칩, 그 뒤로는 그날 계속 1600. 다음 날 200부터). 기록은 save.js 의 SAVE.tix.
(() => {
  const css = `
.u-pnl .tix{display:flex;justify-content:center;gap:6px;margin:6px 0 20px;padding:16px 12px;border-radius:24px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:5px solid #1d1712;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 6px 0 #1d1712}   /* 티켓 다섯 장: 금테 초록 펠트 위 */
.u-pnl .tix svg{width:96px;height:96px;transition:transform .2s;filter:drop-shadow(0 4px 0 rgba(14,8,6,.45))}
.u-pnl .tix svg.off{filter:grayscale(1) brightness(.6);opacity:.4;transform:scale(.86)}
.u-pnl .tix svg.new{animation:tixin .5s cubic-bezier(.3,1.7,.5,1) backwards}
@keyframes tixin{from{transform:scale(0) rotate(-40deg)}}
.u-pnl .tnx{display:flex;align-items:baseline;justify-content:center;gap:4px;margin:-4px 0 14px}
.u-pnl .tnx b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:64px;line-height:1;color:#b03d2c;-webkit-text-stroke:7px #1d1712;paint-order:stroke}
.u-pnl .tnx small{font-family:'Lilita One',sans-serif;font-size:34px;color:#7a6a58}
/* 다음 1장까지: 막대가 차오르고 남은 시간 */
.u-pnl .tnext{display:flex;align-items:center;gap:12px;padding:12px 18px;border-radius:999px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712;margin-bottom:14px;color:#e9cfb4;font-size:21px}   /* 다음 1장까지: 금테 검은 띠 */
.u-pnl .tnext svg{width:38px;height:38px;flex:none}
.u-pnl .tnext .tr{flex:1;height:22px;border-radius:999px;background:#4a3d30;border:3px solid #120d0a;overflow:hidden}
.u-pnl .tnext .tr i{display:block;height:100%;width:0;background:linear-gradient(#f6d27c 0 45%,#e0a83c 55%);transition:width .9s linear}
.u-pnl .tnext b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:26px;color:#f6d27c;min-width:76px;text-align:right}
.u-pnl .tnext.full{justify-content:center;color:#9fd38a;font-size:23px}
/* 규칙 세 칸 */
.u-pnl .tinfo{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:22px}
.u-pnl .tinfo div{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border-radius:18px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712;text-align:center;font-size:19px;color:#e9cfb4;line-height:1.25}   /* 규칙 세 칸: 금테 검은 판 */
.u-pnl .tinfo b{font-family:'Lilita One',Jua,sans-serif;font-weight:400;font-size:30px;color:#f6d27c;line-height:1;-webkit-text-stroke:4px #1d1712;paint-order:stroke}
.u-pnl .tbtn{display:flex;flex-direction:column;gap:12px}
.u-pnl .tleft{text-align:center;font-family:Jua,sans-serif;font-size:20px;color:#7a6a58}
/* 빛 효과: 창 둘레 붉은 금빛, 남은 티켓 빛, 티켓 판 금빛, 다음 1장 막대 빛, PULL 단추 빛 */
@keyframes tix-glow{50%{box-shadow:0 10px 0 #1d1712,0 0 28px 8px rgba(155,235,150,.85)}}
.u-pnl .pn:has(.tix)::before{box-shadow:0 0 46px 10px rgba(255,150,110,.5)}
.u-pnl .tix{box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 6px 0 #1d1712,0 0 24px 3px rgba(246,210,124,.45)}
.u-pnl .tix svg:not(.off){filter:drop-shadow(0 4px 0 rgba(14,8,6,.45)) drop-shadow(0 0 10px rgba(255,214,120,.85))}
.u-pnl .tnx b{text-shadow:0 0 18px rgba(255,140,100,.7)}
.u-pnl .tnext .tr i{box-shadow:0 0 10px rgba(246,210,124,.9)}
.u-pnl [data-t="go"]{animation:tix-glow 1.5s ease-in-out infinite}
.u-pnl .tbtn .u-btn:active{animation:none}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const I = `<svg><use href="#u-tix"/></svg>`;

  function body(fresh = false){
    const t = SAVE.tix(), T = SAVE.TIX, mins = T.per / 60e3;
    return `<div class="tix">${Array.from({length: T.max}, (_, k) => `<svg class="${k < t.n ? (fresh ? "new" : "") : "off"}" style="animation-delay:${k * .07}s"><use href="#u-tix"/></svg>`).join("")}</div>
      <div class="tnx"><b>${t.n}</b><small>/ ${T.max}</small></div>
      ${t.full ? `<div class="tnext full">${L("티켓이 가득 찼어요!", "Tickets full!")}</div>`
               : `<div class="tnext"><svg><use href="#u-clock"/></svg><span>${L("다음 1장", "Next")}</span><span class="tr"><i id="tixBar" style="width:${(1 - t.next / T.per) * 100}%"></i></span><b id="tixLeft">${UI.mmss(t.next)}</b></div>`}
      <div class="tinfo"><div><b>1</b>${L("판마다<br>1장 써요", "ticket<br>per run")}</div><div><b>${mins}${L("분", "m")}</b>${L("마다<br>1장 차요", "to refill<br>one ticket")}</div><div><b>${T.max}</b>${L("장까지<br>모여요", "tickets<br>max")}</div></div>
      <div class="tbtn">${window.ADMIN?.free?.() ? `<div class="tleft">${L("관리자 무제한이 켜져 있어 티켓이 줄지 않아요", "Admin unlimited is on, so tickets are not used")}</div>` : ""}
        ${t.n > 0 ? UI.btn({t: L("전투 준비", "PREPARE"), sub: L("층 정보 보기", "Review the floor"), size: "l", sheen: true, data: 'data-t="go"'}) : ""}
        ${t.full ? "" : `<div class="tleft">${L(`할 때마다 값이 두 배 (최대 ${UI.fmt(T.prices[T.prices.length - 1])}칩) · 내일은 다시 ${T.prices[0]}칩부터`, `Price doubles each refill (max ${UI.fmt(T.prices[T.prices.length - 1])}) · back to ${T.prices[0]} tomorrow`)}</div>` + UI.btn({t: L(`${T.max}장으로 채우기`, `Fill to ${T.max}`), color: "gold", size: "l", price: t.price, off: SAVE.chips < t.price, sheen: true, data: 'data-t="fill"'})}</div>`;
  }
  let shown = false, shownN = -1, onGo = null;   // onGo: 이 창을 연 곳이 하려던 일 (일일 도전·무한·층 GO). 없으면 홈 PULL
  function open(go){ onGo = typeof go === "function" ? go : null; shown = true; shownN = SAVE.tix().n; UI.panel({color: "#b03d2c", icon: "u-tix", t: L("판 티켓", "Tickets"), body: body(), onclose: () => { shown = false; home(); }}); }
  document.addEventListener("click", e => {
    const a = e.target.closest(".u-pnl [data-t]"); if (!a) return;
    if (a.dataset.t === "go"){ const g = onGo; UI.closePanel(); g ? g() : document.getElementById("play")?.click(); return; }   // 티켓을 채운 뒤 원래 가려던 판으로
    const before = SAVE.tix().n;
    if (!SAVE.refillTix()){ UI.hap("error"); UI.shake(a); UI.toast(L("칩이 모자라요", "Not enough chips")); return; }
    UI.hap("success"); window.SND?.arp(523, [0, 4, 7, 12, 16], .06, "square", .12);
    document.querySelector(".u-pnl .pn").innerHTML = document.querySelector(".u-pnl .pn").innerHTML.replace(/<div class="tix">[\s\S]*$/, body(true));
    shownN = SAVE.tix().n;   // 아래 home() 이 창을 다시 그려 방금 띄운 "+N" 을 지우지 않게
    UI.got(document.querySelector(".u-pnl .pn"), "+" + (shownN - before), "u-tix"); home(); window.CREW?.home(); window.FLOORS?.redraw?.();
  });
  // 홈 알약: 장수와 다음 장까지 남은 시간 (가득이면 시계 숨김). 창이 열려 있으면 창의 시계도
  function home(){
    const t = SAVE.tix(), n = document.getElementById("tixN"), tm = document.getElementById("tixT"); if (!n) return;
    n.textContent = t.n; tm.innerHTML = t.full ? "" : `<svg><use href="#u-clock"/></svg>${UI.mmss(t.next)}`;   // 다음 1장까지 남은 시간 (30분마다 1장)
    document.getElementById("tixCur").classList.toggle("empty", t.n < 1);
    const pl = document.getElementById("play"); if (pl){ pl.classList.toggle("notix", !SAVE.battle() && !SAVE.firstPending() && !SAVE.tutOn() && t.n < 1); const tc = pl.querySelector(".tcost"); if (tc) tc.innerHTML = SAVE.tutOn() ? L("무료", "FREE") : t.n < 1 ? `<svg><use href="#u-clock"/></svg>${UI.mmss(t.next)}` : `<svg><use href="#u-tix"/></svg>1`; }   // 티켓이 없으면 PULL 이 흐려지고 다음 장까지 시간을 보여 준다
    // 창이 열려 있는 동안 티켓이 찼으면 창을 다시 그린다 (0장일 때 연 창이 '채우기'에 머물러 있지 않게)
    if (shown && t.n !== shownN){ shownN = t.n; const pn = document.querySelector(".u-pnl .pn"); if (pn && pn.querySelector(".tix")) pn.innerHTML = pn.innerHTML.replace(/<div class="tix">[\s\S]*$/, body()); }
    if (shown){ const c = document.getElementById("tixLeft"), b = document.getElementById("tixBar"); if (c) c.textContent = UI.mmss(t.next); if (b) b.style.width = (1 - t.next / SAVE.TIX.per) * 100 + "%"; }
  }
  setInterval(home, 1000);
  document.getElementById("tixCur")?.addEventListener("click", () => { window.SND?.tone(660, .06, "triangle", .12); open(); });
  window.TIX = {open, home};
  home();
})();
