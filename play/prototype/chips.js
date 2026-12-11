// 홈의 CHIPS: 칩 저금통(시간이 지나면 차오름) · 카드 교환(Lv.10 · ★3 까지 쓸 카드를 빼고 남는 카드는 칩, 출전 명단 밖 영웅 카드도 레전더리 조각) · 칩 얻는 곳 바로 가기.
// 기록은 save.js 의 SAVE.jar / SAVE.spare. 화면 부품은 ui.js.
(() => {
  const SYM = DATA.symbols.symbols, RAR = DATA.rarities.rarities, RIDX = Object.fromEntries(RAR.map((r, i) => [r.id, i]));
  const GR = s => RIDX[s.grade], ART = s => "../mockups/rubberhose/" + s.art, NM = s => L(s.ko, s.name), fmt = UI.fmt, S = window.SND;
  const css = `
#chips .jar{position:relative;display:flex;align-items:center;gap:18px;margin-top:30px;padding:38px 24px 26px;border-radius:24px;border:5px solid #1d1712;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);color:#fbf4e4;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 7px 0 #0e0806}   /* 저금통: 초록 펠트 판 + 금테, 제목은 위 가운데 이름판 */
#chips .jar svg.jr{width:230px;height:266px;flex:none;overflow:visible}
#chips .jar .fill{transition:transform .6s cubic-bezier(.3,1.3,.5,1)}
#chips .jar.pop svg.jr{animation:jarpop .5s cubic-bezier(.3,1.7,.5,1)}
@keyframes jarpop{40%{transform:scale(1.08) rotate(-3deg)}}
@keyframes ch-fl{0%,100%{transform:rotate(-12deg) scale(1)}50%{transform:rotate(-12deg) scale(1.08)}}
#chips .jar .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
#chips .jar h3{position:absolute;left:50%;top:-24px;transform:translateX(-50%);margin:0;padding:7px 28px 5px;border-radius:12px;background:#1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #0e0806;font-family:Jua,'Lilita One',sans-serif;font-weight:400;font-size:27px;color:#f6d27c;white-space:nowrap}
#chips .jar .n{font-family:'Lilita One',sans-serif;font-size:58px;line-height:1;color:#fbf4e4;-webkit-text-stroke:6px #1d1712;paint-order:stroke;text-shadow:0 4px 0 #1d1712}
#chips .jar .n small{font-size:28px;color:#f6d27c}
#chips .jar .info{font-size:19px;color:#e6dcc0;line-height:1.35}
#chips .jar .u-btn{margin-top:6px}
#chips .jar .ch-fl{position:absolute;left:22px;top:30px;z-index:2;width:96px;height:96px;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:24px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;animation:ch-fl 1.1s ease-in-out infinite;pointer-events:none}   /* 가득 참: 빨간 별 딱지 */
#chips .jar .ch-fl::before{content:"";position:absolute;inset:6px;background:radial-gradient(circle at 40% 35%,#e8705c,#a8382b 70%);clip-path:inherit}
#chips .jar .ch-fl span{position:relative}#chips .jar .ch-fl span.ko{font-size:25px}
#chips .lead{font-size:20px;color:#e9cfb4;line-height:1.4;margin:-2px 4px 14px}
#chips .ex{display:flex;flex-direction:column;gap:12px}
#chips .ex .av{position:relative;width:88px;height:88px;flex:none;border-radius:50%;border:7px solid transparent;background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,repeating-conic-gradient(var(--cc) 0 30deg,#fbf4e4 30deg 45deg) border-box;box-shadow:0 0 0 3px #1d1712,0 5px 0 3px #1d1712;overflow:hidden}   /* 영웅 얼굴: 등급 색 카지노 칩 */
#chips .ex .r4 .av{background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a) border-box}
#chips .ex .av img{position:absolute;left:4%;bottom:0;width:92%;height:92%;object-fit:contain;object-position:50% 100%}
#chips .ex .tx b{display:flex;align-items:center;gap:10px}
#chips .ex .u-btn{flex:none;min-width:136px}
#chips .ex .ch-bt{flex:none;display:flex;flex-direction:column;gap:10px}
#chips .ex .u-btn.ch-gm{--c1:#d0558a;--c2:#8a2f5a}
#chips .ch-sh{position:relative;display:flex;align-items:center;gap:18px;margin-bottom:14px;padding:18px 20px;border-radius:22px;background:radial-gradient(ellipse at 50% 0,#5a2a44,#1d1712 78%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 6px 0 #0e0806,0 0 22px 4px rgba(208,85,138,.35);color:#fbf4e4}
#chips .ch-sh>svg{width:76px;height:76px;flex:none;padding:8px;box-sizing:border-box;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fffaf0,#e4d3b3);box-shadow:0 0 0 3px #1d1712,0 0 0 6px #c9a23a,0 0 18px 6px rgba(208,85,138,.6)}
#chips .ch-sh .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
#chips .ch-sh b{font-family:Jua,'Lilita One',sans-serif;font-weight:400;font-size:26px;color:#f6d27c}
#chips .ch-sh small{font-family:Jua,sans-serif;font-size:19px;color:#e6dcc0;line-height:1.35}
#chips .ex .pr2,#chips .jar .pr2{display:flex;align-items:center;gap:6px;font-family:'Lilita One',sans-serif;font-size:26px;-webkit-text-stroke:5px #1d1712;paint-order:stroke}
#chips .pr2 svg{width:32px;height:32px}
#chips .jar .u-btn:not(.off){flex-direction:row;gap:16px}#chips .jar .pr2{font-size:32px}
#chips .empty,#chips .ways>div{border-radius:22px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 6px 0 #0e0806}   /* 금테 검은 판 */
#chips .empty{padding:26px 24px;text-align:center;font-size:22px;color:#e9cfb4;line-height:1.45}
#chips .empty svg,#chips .ways svg{display:block;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fffaf0,#e4d3b3);box-shadow:0 0 0 3px #1d1712,0 0 0 6px #c9a23a,0 4px 0 6px #0e0806}
#chips .empty svg{width:64px;height:64px;padding:8px;margin:6px auto 16px;box-sizing:border-box}
#chips .ways{display:grid;grid-template-columns:1fr 1fr;gap:14px}
#chips .ways>div{display:flex;align-items:center;gap:16px;padding:16px 16px 16px 20px;cursor:pointer}
#chips .ways>div:active{transform:translateY(5px);box-shadow:inset 0 0 0 3px #c9a23a,0 1px 0 #0e0806}
#chips .ways svg{width:58px;height:58px;padding:7px;flex:none;box-sizing:border-box}
#chips .ways span{display:flex;flex-direction:column;gap:4px;font-size:24px;line-height:1.1;color:#f6d27c}
#chips .ways small{font-size:17px;color:#e9cfb4}
#chips .u-sec::before{width:30px;height:30px;transform:none;border-radius:50%;border:3px solid #1d1712;background:radial-gradient(circle,#fbf4e4 0 40%,#1d1712 41% 48%,transparent 49%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);box-shadow:0 3px 0 #1d1712}   /* 줄머리: 금빛 칩 */
/* ===== 빛 효과: 저금통 판 둘레 숨 쉬는 빛(꽉 차면 더 밝게), 병 뒤 후광, 받기 단추·교환 단추 빛, 얼굴·아이콘 빛. 판 둘레 빛은 opacity/transform 만 움직임 */
@keyframes ch-halo{from{opacity:.4;transform:scale(.985)}to{opacity:1;transform:scale(1.01)}}
@keyframes ch-bglow{50%{box-shadow:0 var(--by) 0 #1d1712,0 0 26px 7px rgba(255,214,120,.85)}}
#chips .jar::after{content:"";position:absolute;inset:-9px;border-radius:32px;box-shadow:0 0 34px 5px rgba(255,210,120,.45);pointer-events:none;will-change:opacity,transform;animation:ch-halo 2.6s ease-in-out infinite alternate}
#chips .jar:has(.ch-fl)::after{box-shadow:0 0 40px 9px rgba(255,214,120,.7);animation-duration:1.4s}
#chips .jar svg.jr{filter:drop-shadow(0 0 14px rgba(255,236,160,.9)) drop-shadow(0 0 30px rgba(255,200,110,.5))}
#chips .jar .u-btn:not(.off),#chips .ex .u-btn{--by:10px;animation:ch-bglow 1.6s ease-in-out infinite}#chips .ex .u-btn{--by:6px}#chips .u-btn:active{animation:none}
#chips .ex .av{box-shadow:0 0 0 3px #1d1712,0 5px 0 3px #1d1712,0 0 18px 4px var(--cc)}
#chips .empty svg,#chips .ways svg{box-shadow:0 0 0 3px #1d1712,0 0 0 6px #c9a23a,0 4px 0 6px #0e0806,0 0 18px 7px rgba(246,210,124,.5)}
#chips .empty,#chips .ways>div{box-shadow:inset 0 0 0 3px #c9a23a,0 6px 0 #0e0806,0 0 20px 1px rgba(246,210,124,.25)}
#chips .u-sec::before{box-shadow:0 3px 0 #1d1712,0 0 14px 2px #f6d27c}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const SC = UI.screen("chips", {bg: {b1: "#2e5a8a", b2: "#1f3f66", b3: "#0f1f33"}}), body = SC.body;
  const CHIP = `<svg><use href="#i-chips"/></svg>`;
  const hms = ms => { const s = Math.ceil(ms / 1000); return `${s / 3600 | 0}:${String((s / 60 | 0) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

  // 유리 저금통: 안의 칩 더미가 차오른 만큼 올라온다 (0 = 바닥, 1 = 목까지)
  const JAR = p => `<svg class="jr" viewBox="0 0 260 300"><defs>
      <clipPath id="jarIn"><path d="M66 84 C 30 96 30 126 32 172 C 34 246 58 276 130 276 C 202 276 226 246 228 172 C 230 126 230 96 194 84 Z"/></clipPath>
      <pattern id="jarChip" width="52" height="26" patternUnits="userSpaceOnUse"><rect width="52" height="26" fill="#2e5a8a"/>
        <ellipse cx="13" cy="9" rx="13" ry="6" fill="#e0a83c" stroke="#1d1712" stroke-width="3"/><ellipse cx="39" cy="9" rx="13" ry="6" fill="#b03d2c" stroke="#1d1712" stroke-width="3"/>
        <ellipse cx="0" cy="21" rx="13" ry="6" fill="#fbf4e4" stroke="#1d1712" stroke-width="3"/><ellipse cx="26" cy="21" rx="13" ry="6" fill="#4b7a52" stroke="#1d1712" stroke-width="3"/><ellipse cx="52" cy="21" rx="13" ry="6" fill="#fbf4e4" stroke="#1d1712" stroke-width="3"/></pattern></defs>
    <ellipse cx="130" cy="288" rx="96" ry="10" fill="rgba(0,0,0,.25)"/>
    <path d="M66 84 C 30 96 30 126 32 172 C 34 246 58 276 130 276 C 202 276 226 246 228 172 C 230 126 230 96 194 84 Z" fill="#d8ecf2"/>
    <g clip-path="url(#jarIn)"><g class="fill" style="transform:translateY(${Math.round((1 - p) * 192)}px)"><rect x="20" y="84" width="220" height="210" fill="url(#jarChip)"/>
      <path d="M20 84 q 14 -12 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0" fill="#e0a83c" stroke="#1d1712" stroke-width="4"/></g></g>
    <path d="M66 84 C 30 96 30 126 32 172 C 34 246 58 276 130 276 C 202 276 226 246 228 172 C 230 126 230 96 194 84 Z" fill="none" stroke="#1d1712" stroke-width="8" stroke-linejoin="round"/>
    <path d="M52 120 C 46 150 46 200 60 232" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>
    <rect x="74" y="60" width="112" height="28" rx="8" fill="#d8ecf2" stroke="#1d1712" stroke-width="7"/>
    <rect x="62" y="22" width="136" height="42" rx="12" fill="#b03d2c" stroke="#1d1712" stroke-width="7"/>
    <path d="M76 34 H120" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
    <rect x="102" y="12" width="56" height="14" rx="6" fill="#1d1712"/><rect x="112" y="15" width="36" height="6" rx="3" fill="#e0a83c"/>
  </svg>`;

  function jarHtml(){
    const j = SAVE.jar();
    const fl = L("가득!", "FULL!");
    return `<div class="jar">${j.full ? `<span class="ch-fl"><span class="${UI.kf(fl).trim()}">${fl}</span></span>` : ""}${JAR(j.n / j.cap)}<div class="tx"><h3>${L("칩 저금통", "Chip Jar")}</h3>
      <div class="n">${j.n}<small> / ${j.cap}</small></div>
      ${UI.bar({v: j.n, max: j.cap, text: j.full ? L("가득 찼어요!", "Full!") : L(`가득까지 ${hms(j.toFull)}`, `Full in ${hms(j.toFull)}`), h: 36})}
      <div class="info">${L(`${SAVE.JAR.per / 60000}분마다 1칩 · 가득 차면 멈춰요`, `+1 chip every ${SAVE.JAR.per / 60000} min · stops when full`)}</div>
      ${j.n ? `<div class="u-btn l sheen" style="--c1:#6fae76;--c2:#3d6745" data-jar="1"><span class="t${UI.kf(L("받기", "Collect"))}">${L("받기", "Collect")}</span><span class="pr2">${CHIP}+${j.n}</span></div>`
            : UI.btn({t: L("비었어요", "Empty"), sub: L(`다음 칩 ${hms(j.next)}`, `Next chip in ${hms(j.next)}`), color: "gray", size: "l", off: true})}</div></div>`;
  }
  // 남는 카드: 칩(Lv.10 · ★3 까지 쓰고 남는 것만) 또는 레전더리 조각(그것 + 출전 명단 밖 영웅 카드). save.js SAVE.spare / SAVE.free
  function shHtml(){ const n = SAVE.shards(), need = SAVE.SHARD.need, g = SAVE.gcard(4);
    return `<div class="ch-sh"><svg><use href="#i-gem"/></svg><div class="tx"><b>${L("레전더리 조각", "Legendary Shards")}</b>${UI.bar({v: n, max: need, text: `${n} / ${need}`, color: "#d0558a", h: 32})}
      <small>${L(`${need}개 모이면 레전더리 공용 카드 1장 · 지금 공용 카드 ${g}장`, `${need} shards = 1 shared Legendary card · you have ${g}`)}</small></div></div>`; }
  function exHtml(){
    const list = SYM.filter(s => SAVE.spare(s.id) > 0 || SAVE.free(s.id) > 0), R = SAVE.SHARD.rate;
    if (!list.length) return `<div class="empty"><svg><use href="#i-swap"/></svg>${L("바꿀 카드가 아직 없어요.<br>출전 명단 밖 영웅 카드나 레벨 10 · ★3 에 쓰고 남는 카드를 바꿔요.", "No cards to trade yet.<br>Cards of heroes off your lineup, or extras beyond Lv.10 and ★3, can be traded.")}</div>`;
    return `<div class="ex">${list.map(s => { const r = GR(s), sp = SAVE.spare(s.id), fr = SAVE.free(s.id), on = SAVE.inTeam(s.id);
      const why = on ? L(`남는 카드 ${fr || sp}장`, `${fr || sp} spare`) : L(`명단 밖 · 카드 ${fr}장`, `Off lineup · ${fr} cards`);
      const rate = [fr ? L(`조각 ${R[r]}개`, `${R[r]} shard${R[r] > 1 ? "s" : ""}`) : "", sp ? L(`${SAVE.CARD[r]}칩`, `${SAVE.CARD[r]} chips`) : ""].filter(Boolean).join(" / ");
      return `<div class="u-row r${r}" style="--cc:${UI.RC[r]}"><span class="av"><img src="${ART(s).replace("/cut/", "/cut_s/")}" alt=""></span><div class="tx"><b><span class="${UI.kf(NM(s)).trim()}">${NM(s)}</span>${UI.tag(L(RAR[r].ko, RAR[r].en), UI.RC[r])}</b>
        <small>${why} · ${L("장당", "each")} ${rate}</small></div><div class="ch-bt">
        ${fr ? `<div class="u-btn s sheen ch-gm" data-shard="${s.id}"><span class="pr2"><svg width="30" height="30"><use href="#i-gem"/></svg>+${fr * R[r]}</span></div>` : ""}
        ${sp ? `<div class="u-btn s sheen" style="--c1:#6fae76;--c2:#3d6745" data-sell="${s.id}"><span class="pr2">${CHIP}+${fmt(sp * SAVE.CARD[r])}</span></div>` : ""}</div></div>`; }).join("")}</div>`;
  }
  const WAYS = () => [
    ["play", "i-crew", L("전투", "Battles"), L("판마다 칩", "Chips every run")],
    ["daily", "i-gift", L("매일 선물", "Daily Gift"), L("7일째 150칩", "150 on day 7")],
    ["mis", "i-scroll", L("오늘의 미션", "Missions"), L("하루 최대 210칩", "Up to 210 a day")],
    ["pass", "i-tag", L("라이엇 패스", "Riot Pass"), L("단계마다 보상", "Rewards each tier")]];
  function draw(){
    SC.head(L("칩", "Chips"), UI.cur({n: SAVE.chips}));
    body.innerHTML = `${window.STORE?.packs() || ""}<div id="jarBox">${jarHtml()}</div>
      <div class="u-sec">${L("카드 교환", "Card exchange")}</div>
      <div class="lead">${L("레벨 10 · ★3 에 쓸 카드는 남기고 나머지만 칩으로 바꿔요. 출전 명단 밖 영웅 카드는 레전더리 조각으로 바꿀 수 있어요 (되돌릴 수 없어요).", "Extras beyond Lv.10 and ★3 trade for chips. Cards of heroes off your lineup can become Legendary shards (no undo).")}</div>
      ${shHtml()}${exHtml()}
      <div class="u-sec">${L("칩 얻는 곳", "More chips")}</div>
      <div class="ways">${WAYS().map(([k, ic, t, s]) => `<div data-go="${k}"><svg><use href="#${ic}"/></svg><span>${t}<small>${s}</small></span></div>`).join("")}</div>`;
  }
  const chipsTxt = () => { const b = SC.el.querySelector(".u-hd .u-cur b"); if (b) b.textContent = fmt(SAVE.chips); };
  body.addEventListener("click", e => {
    const j = e.target.closest("[data-jar]");
    if (j){ const n = SAVE.claimJar(); if (!n) return;
      UI.hap("success"); S?.noise(.06, .25, 3000); S?.arp(659, [0, 4, 7, 12], .06, "square", .12);
      document.getElementById("jarBox").innerHTML = jarHtml(); const c = body.querySelector(".jar"); c.classList.add("pop"); UI.got(c, `+${fmt(n)}`, "i-chips"); chipsTxt(); return; }
    const s = e.target.closest("[data-sell]");
    if (s){ const h = SYM.find(x => x.id === s.dataset.sell), n = SAVE.sellSpare(h.id, GR(h)); if (!n) return;
      UI.hap("success"); S?.arp(784, [0, 4, 7, 12], .06, "square", .12); const y = body.scrollTop; draw(); body.scrollTop = y; UI.got(body.querySelector(".ex") || body.querySelector(".empty"), `+${fmt(n)}`, "i-chips"); return; }
    const m = e.target.closest("[data-shard]");
    if (m){ const x = SAVE.toShards(m.dataset.shard); if (!x) return;
      UI.hap("success"); S?.arp(880, [0, 3, 7, 12], .05, "triangle", .12); const y = body.scrollTop; draw(); body.scrollTop = y; UI.got(body.querySelector(".ch-sh"), `+${x.sh}`, "i-gem");
      if (x.leg){ S?.arp(523, [0, 4, 7, 12, 16, 19], .08, "square", .14); body.querySelector(".ch-sh").animate([{transform: "scale(1)"}, {transform: "scale(1.06)"}, {transform: "scale(1)"}], {duration: 450}); UI.toast(L(`레전더리 공용 카드 +${x.leg}!`, `+${x.leg} shared Legendary card!`)); }
      return; }
    const g = e.target.closest("[data-go]");
    if (g){ const k = g.dataset.go; S?.tone(660, .06, "triangle", .12); SC.close();
      if (k === "daily") document.getElementById("sDaily")?.click();
      if (k === "mis") document.getElementById("sMis")?.click();
      if (k === "pass") document.getElementById("passKey")?.click(); }   // 패스 단추를 거쳐서: 잠겨 있으면 여는 조건을 알려 준다
  });
  // 열려 있는 동안 저금통 숫자와 시계를 매초 다시 그린다
  let jarN = -1;
  setInterval(() => { if (!SC.el.classList.contains("on")) return; const b = document.getElementById("jarBox"); if (!b) return; const j = SAVE.jar();
    if (j.n !== jarN || !b.firstChild){ jarN = j.n; b.innerHTML = jarHtml(); return; }   // 칩 수가 바뀔 때만 카드를 새로 그린다 (매초 새로 그리면 받기 단추의 반짝임이 끊기고 누르는 순간을 놓친다)
    const t = b.querySelector(".u-bar span"); if (t && !j.full) t.textContent = L(`가득까지 ${hms(j.toFull)}`, `Full in ${hms(j.toFull)}`);
    const sub = b.querySelector(".u-btn.off .s"); if (sub) sub.textContent = L(`다음 칩 ${hms(j.next)}`, `Next chip in ${hms(j.next)}`); }, 1000);
  // 홈 CHIPS 단추 배지: 저금통이 100칩 넘게 찼거나 바꿀 카드가 있으면 !
  function home(){ const b = document.getElementById("chipsBadge"); if (!b) return;
    b.style.display = SAVE.jar().n >= 100 || SYM.some(s => SAVE.spare(s.id) > 0) ? "" : "none"; }
  setInterval(home, 10000);
  SC.onclose = () => window.CREW?.home();
  window.CHIPS = {open(){ draw(); SC.open(); }, home, redraw(){ const y = body.scrollTop; draw(); body.scrollTop = y; }};
  home();
})();
