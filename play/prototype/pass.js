// 홈의 PASS: Riot Pass 시즌 패스. 판에서 얻은 경험치가 패스 점수가 되고 800점마다 1단계 (30단계, 28일 시즌).
// 무료 줄은 누구나, 골드 줄은 현금 결제로만 연다 (store.js · 지난 단계 보상도 바로 받음). 기록은 save.js 의 SAVE.pass.
// 화면: 시즌 간판(단계 메달 + 점수 막대) → 골드 패스 상품 판(무엇이 들었나 + 값) → FREE | 단계 | GOLD 길 (5단계마다 큰 칸, 30단계 대상) → 아래 고정 구매 띠
(() => {
  const SYM = DATA.symbols.symbols, RAR = DATA.rarities.rarities, RIDX = Object.fromEntries(RAR.map((r, i) => [r.id, i]));
  const POOL = SYM.map(s => ({id: s.id, r: RIDX[s.grade]})), P = SAVE.PASS, fmt = UI.fmt, S = window.SND;
  const BOXIMG = "luckybox.png";   // 행운 상자 그림 (상자가 보상인 곳은 모두 이 그림)
  const css = `
#pass{z-index:149}
#pass .lv{position:relative;width:128px;height:128px;flex:none;border-radius:50%;background:radial-gradient(circle,#fbf4e4 0 54%,#1d1712 55% 59%,transparent 60%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);border:5px solid #1d1712;box-shadow:0 6px 0 #000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#1d1712}
#pass .lv small{font-family:'Lilita One',sans-serif;font-size:18px;letter-spacing:2px;line-height:1}
#pass .lv b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:58px;line-height:1}
#pass .all{margin-top:22px}
#pass .hd2{position:sticky;top:-10px;z-index:4;display:grid;grid-template-columns:1fr 96px 1fr;align-items:center;margin:22px -24px 6px;padding:10px 24px;background:rgba(29,23,18,.92);box-shadow:inset 0 -3px 0 #c9a23a,0 4px 0 rgba(0,0,0,.3)}
#pass .hd2>span{display:flex;justify-content:center}
#pass .tr{position:relative;display:grid;grid-template-columns:1fr 96px 1fr;align-items:center;padding:8px 0}
#pass .tr::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:14px;margin-left:-7px;background:#1d1712}
#pass .tr.on::before{background:linear-gradient(90deg,#1d1712 0 3px,#e0a83c 3px 11px,#1d1712 11px)}
#pass .nd{position:relative;justify-self:center;width:74px;height:74px;border-radius:50%;background:radial-gradient(circle,#4a3d31 0 54%,#1d1712 55% 59%,transparent 60%),repeating-conic-gradient(#6b5a48 0 30deg,#3a2f26 30deg 45deg);border:4px solid #1d1712;box-shadow:0 4px 0 #1d1712;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:30px;color:#a8977f;z-index:1}   /* 단계 번호: 카지노 칩 (지나면 금빛) */
#pass .tr.on .nd{background:radial-gradient(circle,#fbf4e4 0 54%,#1d1712 55% 59%,transparent 60%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);color:#1d1712}
#pass .tr.here .nd{box-shadow:0 4px 0 #1d1712,0 0 0 6px #f6d27c,0 0 26px #f6d27c;animation:ps-here 1.1s ease-in-out infinite}
@keyframes ps-here{50%{transform:scale(1.08)}}
#pass .rw{position:relative;height:132px;border-radius:22px;border:5px solid #1d1712;box-shadow:0 6px 0 #1d1712,inset 0 0 0 3px rgba(224,168,60,.45);background:linear-gradient(#fffaf0,#efe3cc);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#1d1712;cursor:pointer}
#pass .rw.g{background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 80%);box-shadow:0 6px 0 #1d1712,inset 0 0 0 3px #c9a23a;color:#f6d27c}   /* 골드 줄: 금테 펠트 */
#pass .rw.g b{-webkit-text-stroke:5px #1d1712;paint-order:stroke}
#pass .rw svg.ic{width:64px;height:64px}
#pass .rw img{height:78px;width:auto}
#pass .rw b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:30px;line-height:1}
#pass .rw.lock{opacity:.6;cursor:default}#pass .rw.g.lock{opacity:.72}
#pass .rw.gl::after{content:"";position:absolute;right:-12px;top:-12px;width:46px;height:46px;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><path d='M20 28 V20 a12 12 0 0 1 24 0 V28' fill='none' stroke='%231d1712' stroke-width='7'/><rect x='12' y='28' width='40' height='30' rx='8' fill='%23e0a83c' stroke='%231d1712' stroke-width='5'/><circle cx='32' cy='41' r='4' fill='%231d1712'/></svg>") center/contain no-repeat}
#pass .rw.can{animation:pglow .7s ease-in-out infinite alternate}
@keyframes pglow{from{box-shadow:0 6px 0 #1d1712,0 0 0 4px #f6d27c}to{box-shadow:0 6px 0 #1d1712,0 0 0 8px #f6d27c,0 0 30px #f6d27c;transform:scale(1.03)}}
@keyframes ps-cb{0%,100%{transform:rotate(-10deg) translateY(0)}50%{transform:rotate(-10deg) translateY(-5px)}}
#pass .rw .cb{position:absolute;left:-18px;top:-22px;z-index:2;width:74px;height:74px;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:17px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;animation:ps-cb 1s ease-in-out infinite}   /* 받을 수 있음: 빨간 별 딱지 */
#pass .rw .cb::before{content:"";position:absolute;inset:5px;background:radial-gradient(circle at 40% 35%,#e8705c,#a8382b 70%);clip-path:inherit}
#pass .rw .cb span{position:relative}#pass .rw .cb span.ko{font-size:19px}
#pass .rw.got>*{opacity:.35}
#pass .rw.got::after{content:"";position:absolute;inset:0;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M9 21 l7 7 15 -16' fill='none' stroke='%231d1712' stroke-width='9' stroke-linecap='round' stroke-linejoin='round'/><path d='M9 21 l7 7 15 -16' fill='none' stroke='%234b7a52' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/></svg>") center/70px no-repeat}
#pass .rw.g.got::after{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M9 21 l7 7 15 -16' fill='none' stroke='%231d1712' stroke-width='9' stroke-linecap='round' stroke-linejoin='round'/><path d='M9 21 l7 7 15 -16' fill='none' stroke='%23f6d27c' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/></svg>")}   /* 골드 줄 받음: 금색 체크 (펠트 위 초록 체크는 안 보임) */
/* ===== 빛 효과: 단계 칩·골드 패스 띠·모두 받기 둘레 숨 쉬는 빛, 전구 번짐, 지나온 길 금빛. 판 둘레 빛은 opacity/transform 만 움직임 */
@keyframes ps-halo{from{opacity:.4;transform:scale(.985)}to{opacity:1;transform:scale(1.01)}}
@keyframes ps-bglow{50%{box-shadow:0 8px 0 #1d1712,0 0 24px 6px rgba(255,214,120,.85)}}
#pass .lv::after{content:"";position:absolute;inset:-9px;border-radius:50%;box-shadow:0 0 24px 6px rgba(246,210,124,.75);pointer-events:none;will-change:opacity,transform;animation:ps-halo 1.8s ease-in-out infinite alternate}
#pass .u-btn:active{animation:none}
#pass .all{position:relative}
#pass .all::after{content:"";position:absolute;inset:-8px;border-radius:44px;box-shadow:0 0 28px 8px rgba(155,235,150,.75);pointer-events:none;will-change:opacity,transform;animation:ps-halo 1.4s ease-in-out infinite alternate}
#pass .tr.on::before{box-shadow:0 0 14px 2px rgba(246,210,124,.7)}
#pass .tr.on:not(.here) .nd{box-shadow:0 4px 0 #1d1712,0 0 14px 3px rgba(246,210,124,.7)}
#pass .rw.g:not(.lock){box-shadow:0 6px 0 #1d1712,inset 0 0 0 3px #c9a23a,0 0 18px 2px rgba(246,210,124,.45)}

/* ===== 2026-12-08 새 간판 · 골드 상품 판 · 큰 칸 · 아래 구매 띠 (ps-) ===== */
#pass .ps-hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:22px;padding:26px 24px 22px;border-radius:28px;border:6px solid #1d1712;background:radial-gradient(ellipse at 20% 0,#a8382b,#6e1f17 55%,#3a0f0b);box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 8px 0 #1d1712;color:#fbf4e4}
#pass .ps-hero::before{content:"";position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 85% 50%,rgba(255,220,140,.1) 0 10deg,transparent 10deg 20deg);pointer-events:none}
#pass .ps-hero .tx{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
#pass .ps-hero .ps-tt{font-family:'Lilita One',sans-serif;font-size:50px;line-height:1;color:#f6d27c;-webkit-text-stroke:7px #1d1712;paint-order:stroke}
#pass .ps-hero .ps-s{display:flex;align-items:center;gap:12px;font-family:Jua,sans-serif;font-size:22px;color:#f3e3c8}
#pass .ps-hero .note{font-size:17px;color:#e9cfb4;line-height:1.35}
#pass .ps-gold{position:relative;margin-top:22px;padding:26px 22px 22px;border-radius:28px;border:6px solid #1d1712;background:radial-gradient(ellipse at 50% 0,#fbe29a,#e0a83c 45%,#9a5f14);box-shadow:inset 0 0 0 4px #fff3c4,inset 0 0 0 8px #1d1712,0 8px 0 #1d1712,0 0 40px rgba(246,210,124,.45);color:#1d1712}
#pass .ps-gold .ps-rb{position:absolute;left:50%;top:-24px;transform:translateX(-50%);padding:6px 26px 4px;border-radius:12px;background:#1d1712;color:#f6d27c;font-family:'Lilita One',sans-serif;font-size:24px;letter-spacing:2px;white-space:nowrap;box-shadow:0 0 0 3px #c9a23a}
#pass .ps-gold h3{margin:4px 0 14px;text-align:center;font-family:'Lilita One',sans-serif;font-weight:400;font-size:46px;line-height:1;color:#fbf4e4;-webkit-text-stroke:7px #1d1712;paint-order:stroke}
#pass .ps-gv{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#pass .ps-gv>div{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px 10px;border-radius:18px;background:rgba(255,250,240,.88);border:4px solid #1d1712;text-align:center}
#pass .ps-gv img{height:56px}#pass .ps-gv svg{width:52px;height:52px}
#pass .ps-gv b{font-family:'Lilita One',Jua,sans-serif;font-weight:400;font-size:28px;line-height:1}
#pass .ps-gv span{font-size:17px;line-height:1.2;color:#5a4a3a;word-break:keep-all}
#pass .ps-x{margin:14px 0 16px;text-align:center;font-family:Jua,sans-serif;font-size:21px;color:#3a2410}
#pass .ps-x b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:26px;color:#b03d2c}
#pass .ps-own{display:flex;align-items:center;gap:16px;margin-top:22px;padding:18px 22px;border-radius:24px;border:5px solid #1d1712;background:radial-gradient(ellipse at 50% 0,#5f9a68,#2f5a37 60%,#1c3a22);box-shadow:inset 0 0 0 3px #c9a23a,0 6px 0 #1d1712;color:#fbf4e4;font-size:21px}
#pass .ps-own b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:32px;color:#f6d27c;-webkit-text-stroke:5px #1d1712;paint-order:stroke}
#pass .tr.ms .rw{height:158px}#pass .tr.ms .rw img{height:96px}
#pass .tr.ms .nd{width:86px;height:86px;font-size:30px}
#pass .tr.grand .rw.g{box-shadow:0 6px 0 #1d1712,inset 0 0 0 3px #c9a23a,0 0 0 5px #f6d27c,0 0 30px rgba(246,210,124,.8)}
#pass .tr.grand .rw.g::before{content:attr(data-gr);position:absolute;top:-16px;left:50%;transform:translateX(-50%);padding:2px 12px 1px;border-radius:8px;background:#b03d2c;border:3px solid #1d1712;color:#fbf4e4;font-family:'Lilita One',sans-serif;font-size:17px;letter-spacing:1px;z-index:3}
#pass .tr.grand .rw.g.ps-ko::before{font-family:Jua,sans-serif;letter-spacing:0}
#pass .ps-bar{position:sticky;bottom:12px;z-index:6;display:flex;align-items:center;gap:14px;margin-top:24px;padding:14px 16px 14px 22px;border-radius:26px;border:4px solid #1d1712;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);box-shadow:inset 0 0 0 3px #c9a23a,0 6px 0 #000,0 0 30px rgba(0,0,0,.6)}
#pass .ps-bar>span{flex:1;min-width:0;font-family:Jua,sans-serif;font-size:20px;color:#f6d27c;line-height:1.25;word-break:keep-all}
#pass .ps-left{display:flex;flex-direction:column;align-items:center;gap:6px;color:#f6d27c;font:23px Jua,sans-serif}
#pass .ps-left b{font-size:34px;font-weight:400;color:#fff5de}
#pass .tr.here .ps-left{background:#26180f;border:3px solid #c9a23a;border-radius:20px;padding:12px 4px}
#pass .ps-left[data-k]{cursor:pointer;color:#fff;background:#386445;padding:20px 0;border:4px solid #1d1712;border-radius:18px;box-shadow:inset 0 0 0 3px #c9a23a,0 5px #1d1712;font-size:30px}
#pass .ps-bar .u-btn{flex:none;min-width:220px}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const SC = UI.screen("pass", {bg: {b1: "#7a4a1e", b2: "#4a2a12", b3: "#241208"}}), body = SC.body;
  const left = ms => { const h = Math.max(0, ms / 36e5 | 0), d = h / 24 | 0; return d ? L(`${d}일 ${h % 24}시간`, `${d}d ${h % 24}h`) : L(`${h}시간`, `${h}h`); };
  const worth = () => { let c = 0; for (let k = 1; k <= P.tiers; k++){ const r = P.goldR(k); c += r.chips || r.box * SAVE.BOX.cost[1]; } return c; };

  function tile(k, g, i, showBadge = true){
    const r = g ? P.goldR(k) : P.free(k), got = i.got(k, g), can = i.can(k, g), gl = g && !i.gold, lock = k > i.tier;
    const cls = `rw${g ? " g" : ""}${got ? " got" : can ? " can" : ""}${gl ? " gl" : ""}${lock && !got ? " lock" : ""}`;
    const inner = r.box ? `<img src="${BOXIMG}" alt=""><b>×${r.box}</b>` : `<svg class="ic"><use href="#i-chips"/></svg><b>${fmt(r.chips)}</b>`;
    const gr = g && k === P.tiers ? ` data-gr="${L("대상", "GRAND")}"` : "";
    return `<div class="${cls}${gr && UI.lang() !== "en" ? " ps-ko" : ""}"${gr} ${can ? `data-k="${k}" data-g="${g ? 1 : 0}"` : ""}>${inner}${can && showBadge ? `<span class="cb"><span class="${UI.kf(L("받기", "CLAIM")).trim()}">${L("받기!", "CLAIM!")}</span></span>` : ""}</div>`;
  }
  const goldSum = () => { let box = 0, chips = 0, free = 0; for (let k = 1; k <= P.tiers; k++){ const r = P.goldR(k), f = P.free(k); box += r.box || 0; chips += r.chips || 0; free += f.chips || f.box * SAVE.BOX.cost[1]; } return {box, chips, x: Math.round(worth() / free)}; };
  const buyBtn = (size = "m") => { const has = window.STORE?.has(), pr = window.STORE?.label("goldpass") || L("앱에서", "In app");
    return UI.btn({t: L("골드 패스 열기", "Get Gold Pass"), sub: pr, color: "gold", size, off: !has || !window.STORE?.price("goldpass"), data: 'data-gold="1"'}); };
  // 웹에서는 구매할 수 없는 골드 줄 대신 다음 보상까지 남은 경험치를 보여 준다.
  function progress(k, i){
    if (i.got(k, false)) return `<span class="ps-left">${L("받았어요", "Claimed")}</span>`;
    if (i.can(k, false)) return `<button type="button" class="ps-left" data-k="${k}" data-g="0">${L("받기", "Claim")}</button>`;
    return `<div class="ps-left"><b>${fmt(k * P.per - i.pts)} XP</b>${L("더 모으면 열려요", "to unlock")}</div>`;
  }
  function draw(){
    const i = SAVE.pass(), max = i.tier >= P.tiers, gs = goldSum(), sNm = L(`시즌 ${i.s}`, `Season ${i.s}`), sOnly = L(`시즌 ${i.s} 한정`, `SEASON ${i.s} ONLY`);
    const freeOnly = window.__WEB && !i.gold;
    SC.head(L("라이엇 패스", "Riot Pass"), UI.cur({n: SAVE.chips}));
    let rows = ""; for (let k = 1; k <= P.tiers; k++) rows += `<div class="tr${k <= i.tier ? " on" : ""}${k === Math.min(P.tiers, i.tier + 1) ? " here" : ""}${k % 5 ? "" : " ms"}${k === P.tiers ? " grand" : ""}" id="pt_${k}">${tile(k, false, i, !freeOnly)}<span class="nd">${k}</span>${freeOnly ? progress(k, i) : tile(k, true, i)}</div>`;
    const gold = freeOnly ? "" : i.gold ? `<div class="ps-own"><svg width="64" height="64"><use href="#i-tag"/></svg><div><b class="${UI.kf(L("골드 패스", "Gold Pass")).trim()}">${L("골드 패스", "Gold Pass")}</b><div>${L("골드 줄이 열렸어요. 판마다 칩·경험치 2배, 단계마다 두 줄 다 받아요", "Gold track open. 2× chips and XP every run, and every tier pays both tracks")}</div></div></div>`
      : `<div class="ps-gold"><span class="ps-rb${UI.kf(sOnly)}">${sOnly}</span><h3 class="${UI.kf(L("골드 패스", "Gold Pass")).trim()}">${L("골드 패스", "Gold Pass")}</h3>
        <div class="ps-gv"><div><img src="${BOXIMG}" alt=""><b>×${gs.box}</b><span>${L("럭키박스", "Lucky Boxes")}</span></div>
          <div><svg><use href="#i-chips"/></svg><b>${fmt(gs.chips)}</b><span>${L("칩", "Chips")}</span></div>
          <div><svg><use href="#u-star"/></svg><b>×2</b><span>${L("판마다 칩·경험치", "Chips and XP per run")}</span></div></div>
        <div class="ps-x">${L(`무료 줄의 <b class="ko">${gs.x}배</b> 보상 · 지난 단계 보상도 바로`, `<b>${gs.x}×</b> the free track · past tiers pay out now`)}</div>${buyBtn("l")}</div>`;
    body.innerHTML = `
      <div class="ps-hero"><div class="tx"><span class="ps-tt${UI.kf(sNm)}">${sNm}</span><span class="ps-s">${UI.time(L(`${left(i.ends)} 남음`, `${left(i.ends)} left`))}</span>
        ${UI.bar({v: i.have, max: P.per, text: max ? L("최대", "MAX") : `${i.have} / ${P.per}`, h: 36})}
        <div class="note">${L("판 경험치 = 패스 점수 · 넘긴 파도 × 10, 이기면 +100", "Run XP fills the pass · waves × 10, +100 for a win")}</div></div><div class="lv"><small class="${UI.kf(L("단계", "TIER")).trim()}">${L("단계", "TIER")}</small><b>${i.tier}</b></div></div>
      ${gold}
      ${i.open > (freeOnly ? 1 : 0) ? `<div class="all">${UI.btn({t: L(`모두 받기 · ${i.open}개`, `Claim all · ${i.open}`), size: "l", sheen: true, data: 'data-all="1"'})}</div>` : ""}
      <div class="hd2">${`<span>${UI.tag(L("무료", "FREE"), "#5a4a3a", "lg")}</span><span></span><span>${UI.tag(freeOnly ? L("진행도", "PROGRESS") : L("골드", "GOLD"), freeOnly ? "#376747" : "#c9902c", "lg")}</span>`}</div>
      ${rows}
      ${i.gold || freeOnly ? "" : `<div class="ps-bar"><span>${L(`럭키박스 ${gs.box}개 · 칩 ${fmt(gs.chips)}개 · 판마다 2배`, `${gs.box} boxes · ${fmt(gs.chips)} chips · 2× every run`)}</span>${buyBtn()}</div>`}`;
  }
  // 받은 보상: 칩은 위로 튀는 숫자, 상자는 행운 상자 화면에서 카드를 뒤집고 다시 패스로
  function give(res, host){
    const chips = res.reduce((a, x) => a + (x.chips || 0), 0), out = res.flatMap(x => x.out || []);
    if (chips){ UI.hap("success"); S?.arp(784, [0, 4, 7, 12], .06, "square", .12); UI.got(host, `+${fmt(chips)}`, "i-chips"); }
    if (out.length){ window.BOX?.open(); window.BOX?.show(out, () => { const y = body.scrollTop; draw(); body.scrollTop = y; }); }
  }
  body.addEventListener("click", e => {
    const t = e.target.closest("[data-k]");
    if (t){ const r = SAVE.claimPass(+t.dataset.k, t.dataset.g === "1", POOL); if (!r) return; const y = body.scrollTop; draw(); body.scrollTop = y; give([r], document.getElementById("pt_" + t.dataset.k)); return; }
    if (e.target.closest("[data-all]")){ const i = SAVE.pass(), res = [];
      SAVE.batch(() => { for (let k = 1; k <= i.tier; k++) [false, true].forEach(g => { if (i.can(k, g)){ const r = SAVE.claimPass(k, g, POOL); if (r) res.push(r); } }); });
      const y = body.scrollTop; draw(); body.scrollTop = y; give(res, body.querySelector(".ps-hero")); return; }
    if (e.target.closest("[data-gold]")) window.STORE?.buy("goldpass");   // 현금 결제 (store.js). 들어오면 store.js 가 PASS.redraw 를 부른다
  });
  // 홈 PASS 단추 배지: 받을 보상 수
  function home(){ const b = document.getElementById("passBadge"); if (!b) return; const n = SAVE.pass().open; b.textContent = n; b.style.display = n ? "" : "none"; }
  SC.onclose = () => window.CREW?.home();
  window.PASS = {open(){ draw(); SC.open(); body.scrollTop = 0; }, home, redraw(){ const y = body.scrollTop; draw(); body.scrollTop = y; }};
  home();
  // 시즌이 바뀌며 지난 시즌에 안 받은 칸을 칩으로 넣었으면 한 번 알려 준다
  const back = SAVE.takePassBack(); if (back) setTimeout(() => UI.toast(L(`지난 시즌에 안 받은 보상 ${fmt(back)}칩을 넣었어요`, `Unclaimed rewards from last season: +${fmt(back)} chips`)), 1800);
})();
