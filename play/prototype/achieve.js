// 홈 오른쪽 AWARDS 단추: 업적. 한 번 받는 칩 보상 + 진행 막대. 목록·값·받기는 save.js 의 SAVE.ACH / SAVE.ach / SAVE.claimAch.
// 가운데 창(UI.panel)에 그린다. 받을 수 있는 것부터, 받은 것은 맨 아래. 단추 배지 = 받을 수 있는 업적 수.
(() => {
  const fmt = UI.fmt, S = window.SND;
  const css = `
.u-pnl .ach-top{display:flex;align-items:center;gap:18px;padding:18px 22px;margin-bottom:18px;border-radius:24px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:5px solid #1d1712;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 6px 0 #1d1712;color:#fbf4e4}   /* 요약: 금테 초록 펠트 */
.u-pnl .ach-top .ach-md{width:84px;height:84px}
.u-pnl .ach-top .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
.u-pnl .ach-top .tx>b{font-weight:400;font-size:28px;color:#f6d27c;-webkit-text-stroke:5px #1d1712;paint-order:stroke}
.u-pnl .ach-row{position:relative;display:flex;align-items:center;gap:14px;padding:12px 14px 12px 12px;border-radius:22px;background:linear-gradient(#fffaf0,#efe3cc);border:4px solid #1d1712;box-shadow:0 5px 0 #1d1712,inset 0 0 0 3px rgba(224,168,60,.35);color:#1d1712}
.u-pnl .ach-row.can{background:linear-gradient(#fff6d0,#f6dc96);box-shadow:0 5px 0 #1d1712,inset 0 0 0 3px #c9a23a,0 0 0 4px #f6d27c,0 0 18px rgba(246,210,124,.8)}
.u-pnl .ach-row.got{background:linear-gradient(#e9dfcb,#d9ccb2)}
.u-pnl .ach-row.got>*:not(.ach-md){opacity:.6}
.u-pnl .ach-md{--cc:#8a8170;position:relative;width:72px;height:72px;flex:none;border-radius:50%;border:6px solid transparent;background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,repeating-conic-gradient(var(--cc) 0 30deg,#fbf4e4 30deg 45deg) border-box;box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712;display:flex;align-items:center;justify-content:center}   /* 메달: 카지노 칩 안 (잠김 회색 · 받기 금색 · 받음 초록) */
.u-pnl .ach-top .ach-md,.u-pnl .ach-row.can .ach-md{--cc:#e0a83c}
.u-pnl .ach-row.got .ach-md{--cc:#4b7a52}
.u-pnl .ach-md svg{width:78%;height:78%}
.u-pnl .ach-row:not(.can):not(.got) .ach-md svg{filter:grayscale(1) opacity(.55)}
.u-pnl .ach-row.got .ach-md::after{content:"";position:absolute;right:-12px;bottom:-10px;width:34px;height:34px;border-radius:50%;background:#4b7a52 url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M10 21 l7 7 13 -15' fill='none' stroke='%23fbf4e4' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/></svg>") center/80% no-repeat;border:3px solid #1d1712}
.u-pnl .ach-st{position:absolute;left:-12px;top:-14px;z-index:2;width:46px;height:46px;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:24px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;animation:ach-st 1s ease-in-out infinite;pointer-events:none}   /* 받을 수 있음: 빨간 별 딱지 */
.u-pnl .ach-st::before{content:"";position:absolute;inset:4px;background:radial-gradient(circle at 40% 35%,#e8705c,#a8382b 70%);clip-path:inherit}
.u-pnl .ach-st span{position:relative}
@keyframes ach-st{0%,100%{transform:rotate(-10deg) scale(1)}50%{transform:rotate(-10deg) scale(1.12)}}
.u-pnl .ach-row .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.u-pnl .ach-row .tx b{font-weight:400;font-size:24px;line-height:1.15}
.u-pnl .ach-row .u-btn{flex:none;min-width:132px}
.u-pnl .ach-row .ach-pr{display:flex;align-items:center;gap:6px;font-family:'Lilita One',sans-serif;font-size:24px;-webkit-text-stroke:5px #1d1712;paint-order:stroke}
.u-pnl .ach-row .ach-pr svg{width:30px;height:30px}
.u-pnl .ach-row.pop{animation:ach-pop .45s cubic-bezier(.3,1.7,.5,1)}
@keyframes ach-pop{50%{transform:scale(1.05) rotate(-1deg)}}
/* 빛 효과: 창 둘레 주황 금빛, 위 판·메달 빛, 받을 수 있는 줄 둘레 금빛 숨쉬기, 받기 단추 빛, 다 받은 메달 초록 빛 */
@keyframes ach-glow{50%{box-shadow:0 6px 0 #1d1712,0 0 20px 6px rgba(155,235,150,.9)}}
@keyframes ach-halo{from{opacity:.4;transform:scale(.99)}to{opacity:1;transform:scale(1.01)}}
.u-pnl .pn:has(.ach-top)::before{box-shadow:0 0 46px 10px rgba(255,170,90,.5)}
.u-pnl .pn:has(.ach-top) .ph{box-shadow:0 7px 0 #1d1712,0 0 26px 6px rgba(255,160,80,.6)}
.u-pnl .ach-top .ach-md{filter:drop-shadow(0 0 12px rgba(246,210,124,.85))}
.u-pnl .pn:has(.ach-top) .u-rows{margin:-12px;padding:12px}
.u-pnl .ach-row.can::after{content:"";position:absolute;inset:-7px;border-radius:28px;box-shadow:0 0 24px 6px rgba(246,210,124,.85);pointer-events:none;will-change:opacity,transform;animation:ach-halo 1.2s ease-in-out infinite alternate}
.u-pnl .ach-row.can .ach-md{filter:drop-shadow(0 0 10px rgba(246,210,124,.9))}
.u-pnl .ach-row.can .u-btn:not(.off){animation:ach-glow 1.2s ease-in-out infinite}
.u-pnl .ach-row.got .ach-md{filter:drop-shadow(0 0 8px rgba(155,224,122,.7))}
.u-pnl .ach-row .u-btn:active{animation:none}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  // 메달 아이콘 (금 메달 + 빨간 끈)
  const sv = document.createElement("div"); sv.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  sv.innerHTML = `<svg><defs><symbol id="ach-medal" viewBox="0 0 64 64"><path d="M18 4 H30 L36 24 H24 Z" fill="#b03d2c" stroke="#1d1712" stroke-width="4" stroke-linejoin="round"/><path d="M46 4 H34 L28 24 H40 Z" fill="#2e5a8a" stroke="#1d1712" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="32" cy="40" r="19" fill="#e0a83c" stroke="#1d1712" stroke-width="5"/><circle cx="32" cy="40" r="12" fill="#f6d27c" stroke="#a8762a" stroke-width="3"/>
    <path d="M32 31 l2.8 5.6 6.2 .9 -4.5 4.4 1 6.1 -5.5 -2.9 -5.5 2.9 1 -6.1 -4.5 -4.4 6.2 -.9z" fill="#fbf4e4" stroke="#1d1712" stroke-width="2.5" stroke-linejoin="round"/></symbol></defs></svg>`;
  document.body.prepend(sv);

  const CHIP = `<svg><use href="#i-chips"/></svg>`;
  const pn = () => document.querySelector(".u-pnl .pn");
  function draw(pop){
    const list = SAVE.ach(), done = list.filter(a => a.got).length, open = list.filter(a => a.done && !a.got).length;
    const rank = a => a.done && !a.got ? 0 : a.got ? 2 : 1;
    const rows = list.slice().sort((a, b) => rank(a) - rank(b) || b.have / b.n - a.have / a.n).map(a => {
      const state = a.got ? "got" : a.done ? "can" : "", nm = L(a.ko, a.en);
      const btn = a.got ? UI.btn({t: L("완료", "Completed"), color: "cream", size: "s", off: true})
        : `<div class="u-btn s${a.done ? " sheen" : " off"}" style="--c1:#6fae76;--c2:#3d6745" ${a.done ? `data-ach="${a.id}"` : ""}><span class="ach-pr">${CHIP}${fmt(a.chips)}</span></div>`;
      return `<div class="ach-row ${state}${pop === a.id ? " pop" : ""}"><span class="ach-md"><svg><use href="#ach-medal"/></svg>${a.done && !a.got ? `<span class="ach-st"><span>!</span></span>` : ""}</span><div class="tx"><b class="${UI.kf(nm).trim()}">${nm}</b>
        ${UI.bar({v: a.have, max: a.n, h: 28, text: a.n > 1 ? `${fmt(a.have)} / ${fmt(a.n)}` : a.done ? L("완료!", "Done!") : L("아직", "Not yet")})}</div>${btn}</div>`; }).join("");
    const y = document.querySelector(".u-pnl .u-rows")?.scrollTop || 0;
    UI.panel({color: "#d0702a", icon: "ach-medal", t: L("업적", "Awards"), onclose: () => { home(); window.CREW?.home(); }, body: `
      <div class="ach-top"><span class="ach-md"><svg><use href="#ach-medal"/></svg></span><div class="tx"><b>${L(`업적 ${done} / ${list.length}`, `Awards ${done} / ${list.length}`)}</b>
        ${UI.bar({v: done, max: list.length, h: 30, text: open ? L(`받을 보상 ${open}개!`, `${open} to claim!`) : `${done} / ${list.length}`})}</div></div>
      <div class="u-rows">${rows}</div>
      ${open > 1 ? `<div class="mall">${UI.btn({t: L("모두 받기", "Claim all"), sub: `+${fmt(list.filter(a => a.done && !a.got).reduce((x, a) => x + a.chips, 0))} ${L("칩", "chips")}`, size: "l", sheen: true, data: 'data-achall="1"', sc: "#fbf4e4"})}</div>` : ""}`});
    if (pop){ const r = document.querySelector(".u-pnl .u-rows"); if (r) r.scrollTop = y; }
  }
  document.addEventListener("click", e => {
    if (e.target.closest(".u-pnl [data-achall]")){ let n = 0; SAVE.batch(() => SAVE.ach().forEach(a => { if (a.done && !a.got) n += SAVE.claimAch(a.id) || 0; })); if (!n) return;
      UI.hap("success"); S?.arp(784, [0, 4, 7, 12, 16], .06, "square", .12); draw(); UI.got(pn(), `+${fmt(n)}`, "i-chips"); home(); window.CREW?.home(); return; }
    const b = e.target.closest(".u-pnl [data-ach]"); if (!b) return;
    const id = b.dataset.ach, n = SAVE.claimAch(id); if (!n) return;
    UI.hap("success"); S?.arp(784, [0, 4, 7, 12, 16], .06, "square", .12);
    draw(id); UI.got(pn(), `+${fmt(n)}`, "i-chips"); home(); window.CREW?.home();
  });
  // 홈 단추 배지 (받을 수 있는 업적 수)
  function home(){ window.EXTRA?.badges(); const b = document.getElementById("b_ach"); if (!b) return; const k = SAVE.achOpen(); b.textContent = k; b.style.display = k ? "" : "none"; }
  document.getElementById("sAch")?.addEventListener("click", () => { S?.tone(660, .06, "triangle", .12); draw(); });
  window.ACH = {open: () => draw(), home};
  home();
})();
