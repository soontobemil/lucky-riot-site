// 홈 왼쪽·오른쪽 동그란 단추: DAILY(매일 선물) · MISSIONS(오늘의 미션) · MAIL(우편) · RANK(내 기록) · OFFER(오늘의 특가)
// 가운데 창(UI.panel) 하나에 내용만 바꿔 그린다. 막대·단추·띠는 ui.js 부품. 기록은 save.js.
(() => {
  const SYM = DATA.symbols.symbols, RAR = DATA.rarities.rarities, RIDX = Object.fromEntries(RAR.map((r, i) => [r.id, i]));
  const POOL = SYM.map(s => ({id: s.id, r: RIDX[s.grade]})), fmt = UI.fmt, S = window.SND;
  const MAILS = [
    {id: "welcome", ic: "i-gift", c: "#b03d2c", t: L("반란군에 온 걸 환영해요!", "Welcome to the Riot!"), b: L("하우스를 무너뜨리러 왔죠? 첫 상자 값은 우리가 낼게요.", "Here to topple the House? Your first box is on us."), chips: 300},
    {id: "box", ic: "i-shop", c: "#e0a83c", t: L("럭키박스가 열렸어요", "Lucky Boxes are open"), b: L("상점 상자에서 새 영웅이 나와요. 겹치면 카드 → 크루 레벨업", "New heroes in SHOP boxes. Repeats become cards for CREW level-ups."), chips: 100},
    {id: "floors", ic: "u-star", c: "#6b3f8f", t: L("층마다 별 3개", "3 stars on every floor"), b: L("깨기 · 적 30 이하 · 7분 안에. 6층 끝에 더 하우스가 있어요.", "Clear it, stay at 30 enemies or fewer, beat 7:00. The House waits on 6F."), chips: 0},
  ];
  // 우편 (서버 없이): 공개 저장소 soontobemil/lucky-riot-site 의 mail.json 을 켤 때 받아 와 정해진 편지 뒤에 붙인다.
  // 어드민이 보내는 법: 이 저장소 site/mail.json 에 편지를 넣고 tools/site_push.sh (ios/APPSTORE.md "Mail"). 모든 플레이어가 같은 편지를 받는다 (한 사람만 골라 보내기는 없음)
  // 편지: {id, t_ko, t_en, b_ko, b_en, chips, from?: "2026-12-10", until?: "2027-01-10"}. 받은 id 는 save.js d.mail 에 "r:" + id 로 남는다
  const MAIL_URL = "https://soontobemil.github.io/lucky-riot-site/mail.json", MAIL_KEY = "lr_mail_remote";
  const esc = v => String(v ?? "").replace(/[<>&"]/g, c => ({"<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;"})[c]);
  const remote = list => { const n = new Date(), p2 = v => String(v).padStart(2, "0"), today = `${n.getFullYear()}-${p2(n.getMonth() + 1)}-${p2(n.getDate())}`;   // 이 폰의 날짜 (toISOString 은 UTC 라 한국에선 오전 9시에 바뀐다)
    return (Array.isArray(list) ? list : []).filter(m => m && /^[\w-]{1,60}$/.test(m.id) && (m.t_ko || m.t_en)).map(m => ({id: "r:" + m.id, ic: "i-mail", c: "#2e5a8a",
      t: esc(L(m.t_ko || m.t_en, m.t_en || m.t_ko)), b: esc(L(m.b_ko || m.b_en || "", m.b_en || m.b_ko || "")), chips: Math.max(0, Math.min(100000, Math.floor(+m.chips || 0))), from: m.from || "", until: m.until || ""}))
      .filter(m => (!m.from || m.from <= today) && (!m.until || today <= m.until || SAVE.mailGot(m.id))).reverse(); };   // 새 편지가 위로
  let RMAIL = []; try { RMAIL = remote(JSON.parse(localStorage.getItem(MAIL_KEY) || "[]")); } catch (e) {}
  const allMail = () => [...RMAIL, ...MAILS];
  fetch(MAIL_URL, {cache: "no-store"}).then(r => r.ok ? r.json() : null).then(j => { if (!j || !Array.isArray(j.mails)) return;
    try { localStorage.setItem(MAIL_KEY, JSON.stringify(j.mails)); } catch (e) {} RMAIL = remote(j.mails); badges(); if (document.querySelector(".u-pnl.on .ml-top")) mail(); }).catch(() => {});   // 인터넷이 없으면 지난번에 받은 편지로
  const MIS_IC = {runs: "u-tix", merges: "i-crew", kills: "i-trophy", all: "u-star", wins: "i-trophy", boxes: "i-shop"};   // 미션 그림
  const MIS_EN = {runs: "Play 3 runs", merges: "Merge heroes 10 times", kills: "Defeat 300 enemies", all: "Finish all 3 regular missions"};
  const TIERS = [[0, "견습 딜러", "Rookie Dealer"], [3, "홀 직원", "Floor Staff"], [9, "플로어 매니저", "Floor Manager"], [18, "VIP 하이롤러", "VIP High Roller"], [36, "카지노의 전설", "Casino Legend"]];
  const css = `
.u-pnl .days{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.u-pnl .day{position:relative;height:150px;border-radius:20px;border:4px solid #1d1712;background:linear-gradient(#fffaf0,#efe3cc);box-shadow:0 5px 0 #1d1712,inset 0 0 0 3px rgba(224,168,60,.45);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.u-pnl .day.big{grid-column:span 2;background:radial-gradient(ellipse at 50% 10%,#d65a42,#9a2e24 55%,#5e1812);border-width:5px;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 7px #1d1712,0 5px 0 #1d1712,0 0 22px rgba(246,210,124,.35);color:#f6d27c}   /* 7일째: 빨간 간판 + 위아래 전구 */
.u-pnl .day.big::before,.u-pnl .day.big::after{content:"";position:absolute;top:18px;bottom:18px;width:12px;background:radial-gradient(circle,#fff8d0 0 3.6px,#f6d27c 4.6px,#9a5f14 6px,transparent 7px) 50% 0/12px 16px repeat-y,radial-gradient(circle,#7a5a2a 0 3.6px,#4a3418 6px,transparent 7px) 50% 8px/12px 16px repeat-y;animation:x-chasev .8s steps(1) infinite;pointer-events:none}.u-pnl .day.big::before{left:9px}.u-pnl .day.big::after{right:9px;animation-delay:-.4s}
@keyframes x-chasev{50%{background-position:50% 8px,50% 0}}
.u-pnl .day.big b{font-size:38px;-webkit-text-stroke:6px #1d1712;paint-order:stroke}
.u-pnl .day.big.got::after{top:0;bottom:0;left:0;right:0;width:auto;animation:none;background:#fbf4e4}
.u-pnl .day .u-tag{height:26px;font-size:14px}
.u-pnl .day svg{width:56px;height:56px}
.u-pnl .day b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:28px}
.u-pnl .day.got>*{opacity:.4}   /* 받은 날: 칸은 흐리게, 그 위에 출석 도장 */
.u-pnl .day.got::after{content:"";position:absolute;inset:0;background:#b03d2c;-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='none' stroke='%23000' stroke-width='3'/><circle cx='20' cy='20' r='13' fill='none' stroke='%23000' stroke-width='1.2' stroke-dasharray='2.2 1.8'/><path d='M12.5 20.5 l5 5 10 -11' fill='none' stroke='%23000' stroke-width='4.2' stroke-linecap='round' stroke-linejoin='round'/></svg>") center/96px no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='none' stroke='%23000' stroke-width='3'/><circle cx='20' cy='20' r='13' fill='none' stroke='%23000' stroke-width='1.2' stroke-dasharray='2.2 1.8'/><path d='M12.5 20.5 l5 5 10 -11' fill='none' stroke='%23000' stroke-width='4.2' stroke-linecap='round' stroke-linejoin='round'/></svg>") center/96px no-repeat;transform:rotate(-14deg)}   /* 출석 도장: 빨간 잉크 동그라미 + 체크 (7일째 빨간 칸에서는 크림색) */
@keyframes x-stamp{from{transform:rotate(-14deg) scale(2.4);opacity:0}60%{transform:rotate(-14deg) scale(.9);opacity:1}}
.u-pnl .day.got.x-new::after{animation:x-stamp .4s ease-in backwards}   /* 방금 찍은 도장: 위에서 쾅 */
.u-pnl .day.x-nx{box-shadow:0 5px 0 #1d1712,inset 0 0 0 3px #e0a83c,0 0 0 4px #f6d27c}   /* 내일 받을 칸: 금테 */
.u-pnl .day.now{background:radial-gradient(ellipse at 50% 0,#6fae76,#3d6745 80%);color:#fbf4e4;box-shadow:0 5px 0 #1d1712,inset 0 0 0 3px #c9a23a,0 0 0 6px #f6d27c,0 0 26px #f6d27c;animation:xpulse .6s infinite alternate}   /* 오늘 받을 칸: 초록 펠트 */
.u-pnl .day.now b{-webkit-text-stroke:5px #1d1712;paint-order:stroke}
.u-pnl .day.big.now{background:radial-gradient(ellipse at 50% 10%,#d65a42,#9a2e24 55%,#5e1812);box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 7px #1d1712,0 5px 0 #1d1712,0 0 0 6px #f6d27c,0 0 26px #f6d27c}
@keyframes xpulse{to{transform:scale(1.04)}}
.u-pnl .pn>.u-btn{margin-top:24px}
.u-pnl .u-row .u-btn{flex:none;min-width:132px}
.u-pnl .u-row .u-btn .pr2{display:flex;align-items:center;gap:6px;font-family:'Lilita One',sans-serif;font-size:24px;-webkit-text-stroke:5px #1d1712;paint-order:stroke}
.u-pnl .u-row .u-btn .pr2 svg{width:30px;height:30px}
.u-pnl .tier{display:flex;align-items:center;gap:18px;padding:20px 22px;border-radius:24px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:5px solid #1d1712;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 6px 0 #1d1712;color:#fbf4e4;margin-bottom:18px}   /* 지금 등급: 금테 초록 펠트 */
.u-pnl .tier .st{position:relative;width:112px;height:112px;flex:none;border-radius:50%;background:radial-gradient(circle,#fbf4e4 0 54%,#1d1712 55% 59%,transparent 60%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);border:4px solid #1d1712;box-shadow:0 5px 0 #1d1712}
.u-pnl .tier .st svg{position:absolute;inset:12px;width:calc(100% - 24px);height:calc(100% - 24px)}
.u-pnl .tier .st b{position:absolute;inset:9px 0 0;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-weight:400;font-size:38px;color:#1d1712}
.u-pnl .tier .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
.u-pnl .tier .tx>b{font-weight:400;font-size:34px;color:#f6d27c;-webkit-text-stroke:6px #1d1712;paint-order:stroke}
.u-pnl .stats{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.u-pnl .stats div{padding:12px 16px;border-radius:18px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712;color:#f6d27c;display:flex;flex-direction:column;gap:2px}   /* 전체 기록: 금테 검은 판 */
.u-pnl .stats div span{font-size:18px;color:#e9cfb4}.u-pnl .stats div b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:32px}
.u-pnl .ofr{position:relative;display:flex;align-items:center;gap:18px;padding:24px 22px;border-radius:24px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:5px solid #1d1712;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 6px 0 #1d1712;color:#fbf4e4}   /* 특가: 금테 초록 펠트 */
.u-pnl .ofr img{width:170px;flex:none}
.u-pnl .ofr .tx{display:flex;flex-direction:column;gap:8px}
.u-pnl .ofr .tx>b{font-weight:400;font-size:32px;-webkit-text-stroke:5px #1d1712;paint-order:stroke}
.u-pnl .ofr .pz{display:flex;align-items:center;gap:12px}
.u-pnl .ofr s{font-family:'Lilita One',sans-serif;font-size:26px;color:#e6dcc0;opacity:.8}
.u-pnl .ofr em{font-style:normal;font-family:'Lilita One',sans-serif;font-size:50px;color:#f6d27c;-webkit-text-stroke:6px #1d1712;paint-order:stroke;line-height:1}
.u-pnl .ofr .off{position:absolute;right:-22px;top:-26px;z-index:2;width:104px;height:104px;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:27px;color:#fbf4e4;-webkit-text-stroke:5px #1d1712;paint-order:stroke;animation:x-st 1s ease-in-out infinite}   /* -50%: 빨간 별 딱지 */
.u-pnl .ofr .off::before{content:"";position:absolute;inset:6px;background:radial-gradient(circle at 40% 35%,#e8705c,#a8382b 70%);clip-path:inherit}
.u-pnl .ofr .off span{position:relative}
.u-pnl .x-st{position:absolute;left:-14px;top:-16px;z-index:2;width:46px;height:46px;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);display:flex;align-items:center;justify-content:center;font-style:normal;font-family:'Lilita One',sans-serif;font-size:24px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;animation:x-st 1s ease-in-out infinite;pointer-events:none}   /* 받을 수 있음: 빨간 ! 별 딱지 */
.u-pnl .x-st::before{content:"";position:absolute;inset:4px;background:radial-gradient(circle at 40% 35%,#e8705c,#a8382b 70%);clip-path:inherit}
.u-pnl .x-st span{position:relative}
@keyframes x-st{0%,100%{transform:rotate(-10deg) scale(1)}50%{transform:rotate(-10deg) scale(1.1)}}
.u-pnl .lead .u-time{vertical-align:-6px;margin-left:4px}
/* 우편: 왼쪽 그림 타일 + NEW 딱지, 받은 편지는 흐리게 */
.u-pnl .ml{padding-left:14px}
.u-pnl .ml::before{display:none}
.u-pnl .ml .mi{--cc:#b03d2c;position:relative;width:80px;height:80px;flex:none;border-radius:50%;border:7px solid transparent;background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,repeating-conic-gradient(var(--cc) 0 30deg,#fbf4e4 30deg 45deg) border-box;box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712;display:flex;align-items:center;justify-content:center}   /* 편지 그림: 편지 색 카지노 칩 */
.u-pnl .ml .mi svg{width:44px;height:44px;filter:drop-shadow(0 2px 0 rgba(29,23,18,.3))}
.u-pnl .ml .nw{position:absolute;left:-16px;top:-20px;z-index:2;width:52px;height:52px;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);display:flex;align-items:center;justify-content:center;font-style:normal;font-family:'Lilita One',sans-serif;font-size:14px;color:#fbf4e4;-webkit-text-stroke:3px #1d1712;paint-order:stroke;animation:ml-nw 1s ease-in-out infinite}   /* 새 편지: 빨간 별 딱지 */
.u-pnl .ml .nw::before{content:"";position:absolute;inset:4px;background:radial-gradient(circle at 40% 35%,#e8705c,#a8382b 70%);clip-path:inherit}
.u-pnl .ml .nw span{position:relative}
@keyframes ml-nw{0%,100%{transform:rotate(-12deg) scale(1)}50%{transform:rotate(-12deg) scale(1.1)}}
.u-pnl .ml .tx{gap:5px}
.u-pnl .ml .tx b{font-size:25px}
.u-pnl .ml.read{background:#e9dfcc;box-shadow:0 3px 0 #1d1712}
.u-pnl .ml.read .mi{filter:grayscale(.85);opacity:.7}
.u-pnl .ml.read .tx{opacity:.7}
.u-pnl .ml-top{display:flex;align-items:center;justify-content:space-between;margin:6px 0 16px;padding:10px 20px 8px;border-radius:999px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712;font-size:22px;color:#e9cfb4}   /* 안 읽은 편지 수: 금테 검은 띠 */
.u-pnl .ml-top b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:28px;color:#f6d27c;-webkit-text-stroke:4px #1d1712;paint-order:stroke}
/* 내 등급: 지금 등급 카드 + 등급 사다리 5칸 + 기록 6칸 (그림 · 이름 · 큰 숫자) */
.u-pnl .week{margin:0 0 18px;padding:16px 16px 18px;border-radius:22px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 5px 0 #1d1712}   /* 이번 주: 금테 검은 판 */
.u-pnl .week .wh{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px}
.u-pnl .week .wh b{font-weight:400;font-size:26px;color:#f6d27c}.u-pnl .week .wh span{font-size:18px;color:#e9cfb4;font-family:Jua,sans-serif}
.u-pnl .week .wgs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
.u-pnl .week .wg{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:16px;background:linear-gradient(#fffaf0,#efe3cc);border:4px solid #1d1712;box-shadow:inset 0 0 0 2px rgba(224,168,60,.45);color:#7a6a58;opacity:.8}
.u-pnl .week .wg b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:24px;color:#1d1712}
.u-pnl .week .wg span{display:flex;align-items:center;gap:3px;font-family:'Lilita One',Jua,sans-serif;font-size:20px}.u-pnl .week .wg span svg{width:26px;height:26px}
.u-pnl .week .wg.can{opacity:1;background:radial-gradient(ellipse at 50% 0,#6fae76,#3d6745);color:#fbf4e4;box-shadow:inset 0 0 0 2px #c9a23a,0 4px 0 #0e0806,0 0 14px rgba(155,224,122,.7);cursor:pointer;animation:u-pulse .5s infinite alternate}
.u-pnl .week .wg.can b{color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke}
.u-pnl .week .wg.got{opacity:.55}
.u-pnl .week .wst{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.u-pnl .week .wst div{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
.u-pnl .week .wst div{padding:8px 2px 6px;border-radius:14px;background:rgba(14,8,6,.45);box-shadow:inset 0 0 0 2px rgba(201,162,58,.35)}
.u-pnl .week .wst span{font-size:15px;color:#e9cfb4;line-height:1.15;white-space:nowrap}.u-pnl .week .wst b{font-family:'Lilita One',Jua,sans-serif;font-weight:400;font-size:26px;line-height:1;color:#f6d27c}
@keyframes u-pulse{to{transform:translateY(-3px)}}
.u-pnl .ladder{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:0 0 16px;position:relative}
.u-pnl .ladder::before{content:"";position:absolute;left:10%;right:10%;top:29px;height:8px;border-radius:4px;background:#1d1712;box-shadow:inset 0 0 0 2px #c9a23a}
.u-pnl .rung{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
.u-pnl .rung .md{width:62px;height:62px;border-radius:50%;border:6px solid transparent;background:radial-gradient(circle,#e4d6bc 0 60%,#cdbf9f) padding-box,repeating-conic-gradient(#8a8170 0 30deg,#fbf4e4 30deg 45deg) border-box;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:18px;color:#7a6a58;box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712}   /* 등급 사다리: 카지노 칩 (지난 등급 금빛 · 지금 보라) */
.u-pnl .rung .md svg{width:30px;height:30px}
.u-pnl .rung.done .md{background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg) border-box;color:#1d1712;font-size:26px}
.u-pnl .rung.now .md{width:72px;height:72px;margin-top:-5px;background:radial-gradient(circle at 50% 35%,#c59be8,#6b3f8f) padding-box,repeating-conic-gradient(#e0a83c 0 30deg,#6b3f8f 30deg 45deg) border-box;color:#fbf4e4;box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712,0 0 0 8px #f6d27c,0 0 24px #f6d27c;animation:rk-now 1.1s ease-in-out infinite}
@keyframes rk-now{50%{transform:scale(1.07)}}
.u-pnl .rung small{font-size:16px;line-height:1.2;color:#6e5f4d;white-space:nowrap}
.u-pnl .rung.now small{color:#1d1712}
.u-pnl .rsec{display:flex;align-items:center;gap:10px;font-family:'Lilita One',sans-serif;font-size:21px;letter-spacing:1.5px;color:#1d1712;margin:4px 4px 10px;text-transform:uppercase}
.u-pnl .rsec::before{content:"";width:26px;height:26px;flex:none;border-radius:50%;border:3px solid #1d1712;background:radial-gradient(circle,#fbf4e4 0 40%,#1d1712 41% 48%,transparent 49%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);box-shadow:0 3px 0 #1d1712}
.u-pnl .rsec::after{content:"";flex:1;height:4px;border-radius:2px;background:linear-gradient(90deg,#c9a23a,rgba(201,162,58,0))}
.u-pnl.ko .rsec{font-family:Jua,sans-serif;letter-spacing:0}
.u-pnl .stats{grid-template-columns:repeat(3,1fr);gap:8px}
.u-pnl .stats div{align-items:center;gap:2px;padding:10px 4px 8px;text-align:center}
.u-pnl .stats div svg{width:46px;height:46px;padding:6px;box-sizing:border-box;flex:none;margin:2px 0 6px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fffaf0,#e4d3b3);box-shadow:0 0 0 3px #1d1712,0 0 0 5px #c9a23a}
.u-pnl .stats div p{display:flex;flex-direction:column-reverse;align-items:center;gap:2px;min-width:0;margin:0}
.u-pnl .stats div span{font-size:15px;color:#e9cfb4;white-space:nowrap}
.u-pnl .stats div b{font-size:28px;line-height:1}.u-pnl .stats div b small{color:#bfa98f!important}
.u-pnl .mall{margin-top:18px}
.u-pnl .x-rtab{margin-bottom:16px}.u-pnl .x-rtab .u-seg>span,.u-pnl .x-lbseg .u-seg>span{font-family:Jua,sans-serif;font-size:24px}
.u-pnl .x-lbw{margin-top:14px;min-height:300px}
.u-pnl .x-lbl{display:flex;flex-direction:column;gap:6px}
.u-pnl .x-lbr{display:flex;align-items:center;gap:14px;height:54px;padding:0 18px 0 10px;border-radius:16px;background:linear-gradient(#fffaf0,#efe3cc);border:3px solid #1d1712;font-size:22px}
.u-pnl .x-lbr .rk{width:40px;height:40px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:20px;background:#1d1712;color:#f6d27c}
.u-pnl .x-lbr.t1 .rk{background:#e0a83c;color:#1d1712;box-shadow:0 0 0 3px #1d1712,0 0 12px rgba(246,210,124,.9)}.u-pnl .x-lbr.t2 .rk{background:#c9c2b6;color:#1d1712}.u-pnl .x-lbr.t3 .rk{background:#c27a3a;color:#1d1712}
.u-pnl .x-lbr .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.u-pnl .x-lbr .nm i{font-style:normal;font-size:16px;padding:2px 10px;border-radius:999px;background:#b03d2c;color:#fbf4e4;vertical-align:2px}
.u-pnl .x-lbr b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:24px}
.u-pnl .x-lbr.me{background:linear-gradient(#fff6d0,#f6dc96);box-shadow:0 0 0 3px #f6d27c}
.u-pnl .x-lbgap{text-align:center;font-size:22px;color:#7a6a58;line-height:1}
.u-pnl .x-lbt{margin-top:12px;text-align:center;font-size:19px;color:#5a4a3a}
.u-pnl .x-lbn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;min-height:260px;padding:0 30px;text-align:center;font-size:22px;line-height:1.35;color:#5a4a3a;border-radius:20px;background:rgba(29,23,18,.06);border:3px dashed rgba(29,23,18,.2)}
.u-pnl .x-mtab .u-seg>span{font-family:Jua,sans-serif;font-size:24px}
.u-pnl .x-mtab .x-mn{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;margin-left:8px;padding:0 6px;border-radius:999px;background:#b03d2c;color:#fbf4e4;font-style:normal;font-size:18px}
/* 오늘의 미션: 미션 그림 칩 + 받을 때 ! 딱지, 위 안내는 금테 검은 띠 */
.u-pnl .x-bar{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0 18px;padding:10px 20px 8px;border-radius:999px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712;font-size:21px;color:#e9cfb4}
.u-pnl .ms{padding-left:14px}.u-pnl .ms::before{display:none}
.u-pnl .ms .mc{--cc:#8a8170;position:relative;width:72px;height:72px;flex:none;border-radius:50%;border:6px solid transparent;background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,repeating-conic-gradient(var(--cc) 0 30deg,#fbf4e4 30deg 45deg) border-box;box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712;display:flex;align-items:center;justify-content:center}
.u-pnl .ms .mc svg{width:40px;height:40px}
.u-pnl .ms.can{background:linear-gradient(#fff6d0,#f6dc96);box-shadow:0 5px 0 #1d1712,inset 0 0 0 3px #c9a23a,0 0 0 4px #f6d27c,0 0 18px rgba(246,210,124,.8)}
.u-pnl .ms.can .mc{--cc:#e0a83c}
.u-pnl .ms.done{background:linear-gradient(#e9dfcb,#d9ccb2)}.u-pnl .ms.done .mc{--cc:#4b7a52}.u-pnl .ms.done .tx{opacity:.6}
.u-pnl .ms:not(.can):not(.done) .mc svg{filter:grayscale(1) opacity(.6)}
.u-pnl .mq-top{display:flex;align-items:center;gap:14px;margin:6px 0 15px;padding:12px 16px 12px 10px;background:radial-gradient(ellipse at top left,#4f8071,#173a33);color:#fff2d6;border:5px solid #201612;box-shadow:inset 0 0 0 3px #dfb150,0 4px #291b16;border-radius:23px}
.u-pnl .mq-top.mq-tour{background:radial-gradient(ellipse at top left,#78538c,#331f44)}
.u-pnl .mq-top.mq-week{background:radial-gradient(ellipse at top left,#9c4334,#411e1c)}
.u-pnl .mq-top img{width:80px;height:86px;object-fit:contain;flex:none}
.u-pnl .mq-top>div{flex:1;min-width:0;text-align:left}
.u-pnl .mq-top b{font-size:25px;line-height:1.12;font-weight:400;display:block}
.u-pnl .mq-top small{display:flex;gap:8px;align-items:center;font:19px/1.18 Jua;color:#ffe19e;margin-top:5px}
.u-pnl .mq-top strong{font:31px 'Lilita One';color:#ffda86;flex:none}
.u-pnl .mq-row{min-height:104px;padding:10px 12px;gap:13px;flex-shrink:0}
.u-pnl .mq-row .mc img{height:72px;width:68px;object-fit:contain}
.u-pnl .mq-row .tx b{font-size:22px;line-height:1.12;word-break:keep-all}
.u-pnl .mq-bonus .tx>small{font:18px/1 'Lilita One',Jua;color:#8d3821;display:block}
.u-pnl .mq-bonus:not(.can):not(.done){background:linear-gradient(135deg,#fff6d6,#ffd995)}
.u-pnl .mq-medals{position:absolute;bottom:-11px;display:flex;gap:2px;left:2px}
.u-pnl .mq-medals i{width:17px;height:17px;border:3px solid #251a15;border-radius:50%;background:#9e8366}
.u-pnl .mq-medals .won{background:#ffcb52;box-shadow:inset 0 0 0 2px #fff1bb}
/* ===== 매일 선물 빛 효과: 창 둘레 숨 쉬는 금빛, 7일째 간판 빛·전구 번짐, 칩 그림 빛, 받기 단추 빛. 창 둘레 빛은 opacity/transform 만 움직임 */
@keyframes x-halo{from{opacity:.4;transform:scale(.99)}to{opacity:1;transform:scale(1.008)}}
@keyframes x-bglow{50%{box-shadow:0 10px 0 #1d1712,0 0 28px 8px rgba(155,235,150,.85)}}
.u-pnl .pn:has(.days)::before{content:"";position:absolute;inset:-12px;border-radius:44px;box-shadow:0 0 46px 10px rgba(255,210,120,.55);pointer-events:none;will-change:opacity,transform;animation:x-halo 2.4s ease-in-out infinite alternate}
.u-pnl .pn:has(.days) .ph{box-shadow:0 7px 0 #1d1712,0 0 26px 6px rgba(255,140,100,.6)}
.u-pnl .day.big:not(.got):not(.now){box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 7px #1d1712,0 5px 0 #1d1712,0 0 28px 6px rgba(255,150,100,.6)}
.u-pnl .day.big::before,.u-pnl .day.big:not(.got)::after{filter:drop-shadow(0 0 4px rgba(255,220,130,.95))}
.u-pnl .day:not(.got) svg{filter:drop-shadow(0 0 8px rgba(255,214,120,.85))}
.u-pnl .day.big:not(.got) svg{filter:drop-shadow(0 0 12px rgba(255,226,150,.95))}
.u-pnl [data-a="daily"]{animation:x-bglow 1.5s ease-in-out infinite}
.u-pnl [data-a="daily"]:active{animation:none}
/* ===== 미션 빛 효과: 창 둘레 숨 쉬는 초록·금빛, 받을 수 있는 줄은 둘레 금빛이 숨 쉬고 받기 단추가 빛남, 다 한 미션 그림 빛 */
@keyframes x-sglow{50%{box-shadow:0 6px 0 #1d1712,0 0 20px 6px rgba(155,235,150,.9)}}
.u-pnl .pn:has(.ms)::before{content:"";position:absolute;inset:-12px;border-radius:44px;box-shadow:0 0 46px 10px rgba(170,230,140,.45);pointer-events:none;will-change:opacity,transform;animation:x-halo 2.6s ease-in-out infinite alternate}
.u-pnl .pn:has(.ms) .ph{box-shadow:0 7px 0 #1d1712,0 0 26px 6px rgba(155,224,122,.6)}
.u-pnl .pn:has(.ms) .x-bar{box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712,0 0 16px 2px rgba(246,210,124,.4)}
.u-pnl .pn:has(.ms) .u-rows{margin:-12px;padding:12px}   /* 줄 둘레 빛이 스크롤 칸에 잘리지 않게 여백 (자리는 그대로) */
.u-pnl .ms.can::after{content:"";position:absolute;inset:-7px;border-radius:28px;box-shadow:0 0 24px 6px rgba(246,210,124,.85);pointer-events:none;will-change:opacity,transform;animation:x-halo 1.2s ease-in-out infinite alternate}
.u-pnl .ms.can .mc{box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712,0 0 16px 4px rgba(246,210,124,.8)}
.u-pnl .ms.can .u-btn:not(.off){animation:x-sglow 1.2s ease-in-out infinite}
.u-pnl .ms.done .mc{box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712,0 0 12px 3px rgba(155,224,122,.6)}
.u-pnl .mall .u-btn{animation:x-bglow 1.5s ease-in-out infinite}
.u-pnl .ms .u-btn:active,.u-pnl .mall .u-btn:active{animation:none}
/* ===== 우편 빛 효과: 창 둘레 파랑·금빛, 안 읽은 편지 줄 둘레 금빛 숨쉬기, 편지 그림 색 빛, NEW! 딱지 빛, 받기·읽기 단추 빛 */
@keyframes x-gglow{50%{box-shadow:0 6px 0 #1d1712,0 0 20px 6px rgba(255,214,120,.9)}}
.u-pnl .pn:has(.ml)::before{content:"";position:absolute;inset:-12px;border-radius:44px;box-shadow:0 0 46px 10px rgba(140,190,255,.42);pointer-events:none;will-change:opacity,transform;animation:x-halo 2.6s ease-in-out infinite alternate}
.u-pnl .pn:has(.ml) .ph{box-shadow:0 7px 0 #1d1712,0 0 26px 6px rgba(120,170,240,.6)}
.u-pnl .ml-top{box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712,0 0 16px 2px rgba(246,210,124,.4)}
.u-pnl .pn:has(.ml) .u-rows{margin:-12px;padding:12px}   /* 줄 둘레 빛이 스크롤 칸에 잘리지 않게 */
.u-pnl .ml:not(.read)::after{content:"";position:absolute;inset:-7px;border-radius:28px;box-shadow:0 0 22px 5px rgba(246,210,124,.75);pointer-events:none;will-change:opacity,transform;animation:x-halo 1.4s ease-in-out infinite alternate}
.u-pnl .ml:not(.read) .mi{box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712,0 0 16px 4px var(--cc)}
.u-pnl .ml:not(.read) .u-btn:not(.off){animation:x-gglow 1.4s ease-in-out infinite}
.u-pnl .ml .u-btn:active{animation:none}
/* ===== 기록(랭크) 빛 효과: 창 둘레 보라·금빛, 별 칩 후광, 지금 등급 칩·지난 등급 칩 빛, 이번 주 판·기록 칸 은은한 금빛 */
.u-pnl .pn:has(.ladder)::before{box-shadow:0 0 46px 10px rgba(190,140,240,.45)}
.u-pnl .pn:has(.ladder) .ph{box-shadow:0 7px 0 #1d1712,0 0 26px 6px rgba(190,140,240,.6)}
.u-pnl .tier{box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 6px 0 #1d1712,0 0 22px 3px rgba(246,210,124,.4)}
.u-pnl .tier .st::after{content:"";position:absolute;inset:-8px;border-radius:50%;box-shadow:0 0 22px 6px rgba(246,210,124,.8);pointer-events:none;will-change:opacity,transform;animation:x-halo 1.6s ease-in-out infinite alternate}
.u-pnl .ladder::before{box-shadow:inset 0 0 0 2px #c9a23a,0 0 10px 2px rgba(246,210,124,.55)}
.u-pnl .rung.now .md{box-shadow:0 0 0 3px #1d1712,0 4px 0 3px #1d1712,0 0 0 8px #f6d27c,0 0 30px 6px #f6d27c}
.u-pnl .rung.done .md{filter:drop-shadow(0 0 8px rgba(246,210,124,.8))}
.u-pnl .week,.u-pnl .stats div{box-shadow:inset 0 0 0 3px #c9a23a,0 5px 0 #1d1712,0 0 16px 2px rgba(246,210,124,.3)}
.u-pnl .stats div svg{filter:drop-shadow(0 0 8px rgba(246,210,124,.7))}
/* ===== 특가 빛 효과: 창 둘레 주황 금빛, 상자 판 후광, 상자 뒤 빛, -50% 딱지·값 빛, 열기 단추 빛 */
@keyframes x-oglow{50%{box-shadow:0 10px 0 #1d1712,0 0 28px 8px rgba(255,214,120,.85)}}
.u-pnl .pn:has(.ofr)::before{box-shadow:0 0 46px 10px rgba(255,190,90,.55)}
.u-pnl .ofr::after{content:"";position:absolute;inset:-8px;border-radius:30px;box-shadow:0 0 28px 6px rgba(255,214,120,.7);pointer-events:none;will-change:opacity,transform;animation:x-halo 1.8s ease-in-out infinite alternate}
.u-pnl .ofr img{filter:drop-shadow(0 0 16px rgba(255,236,160,.9))}
.u-pnl .ofr em{text-shadow:0 0 18px rgba(255,214,120,.9)}
.u-pnl [data-a="offer"]:not(.off){animation:x-oglow 1.5s ease-in-out infinite}
.u-pnl [data-a="offer"]:active{animation:none}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const CHIP = `<svg><use href="#i-chips"/></svg>`;
  const ding = () => S?.arp(784, [0, 4, 7, 12], .06, "square", .12);
  const pn = () => document.querySelector(".u-pnl .pn");
  function got(n){ ding(); UI.got(pn(), `+${fmt(n)}`, "i-chips"); window.CREW?.home(); badges(); }
  let openFn = null, dayStr = new Date().toDateString();   // 지금 열려 있는 창을 다시 그리는 함수 (날짜가 바뀌면 다시 그린다)
  const panel = (color, icon, t, body) => UI.panel({color, icon, t, body, onclose: () => { openFn = null; badges(); window.CREW?.home(); }});
  // 칩 받기 단추 (줄 오른쪽): 받을 수 있음 / 아직 / 받음
  const claim = (state, chips, data) => state === "done" ? UI.btn({t: L("완료", "Completed"), color: "cream", size: "s", off: true})
    : `<div class="u-btn s${state === "off" ? " off" : " sheen"}" style="--c1:#6fae76;--c2:#3d6745" ${data}><span class="pr2">${CHIP}${chips}</span></div>`;

  // ----- 화면들 -----
  // 출석판: 지난 날은 도장, 오늘 칸은 초록 펠트, 내일 칸은 금테, 7일째는 잭팟. 위 띠 = 며칠째인지 + 다음 선물까지 남은 시간, 아래 단추 = 오늘 받을 칩 / 내일 받을 칩
  function daily(fresh){ openFn = daily; const i = SAVE.daily(), D = SAVE.DAILY, n = i.idx + 1, nx = D[n % 7];
    const tiles = D.map((c, k) => { const done = i.can ? k < i.idx : k <= i.idx, now = i.can && k === i.idx, next = k === n, jp = k === 6 ? L(" · 잭팟", " · JACKPOT") : "";
      const tg = (now ? L("오늘", "TODAY") : next ? L("내일", "TOMORROW") : L(`${k + 1}일째`, `DAY ${k + 1}`)) + jp;
      return `<div class="day${k === 6 ? " big" : ""}${done ? " got" : ""}${now ? " now" : ""}${next ? " x-nx" : ""}${fresh === true && k === i.idx ? " x-new" : ""}">${UI.tag(tg, now || k === 6 ? "#b03d2c" : "#1d1712")}<svg><use href="#i-chips"/></svg><b>${c}</b></div>`; }).join("");
    panel("#b03d2c", "i-gift", L("매일 선물", "Daily Gift"), `<div class="lead">${L("매일 출석 도장을 찍고 그날 선물을 받아요. 하루 빠지면 1일째부터 다시!", "Check in every day for that day's gift. Miss a day and you start over at Day 1.")}</div>
      <div class="x-bar">${i.can ? L(`7일 중 ${n}일째 · 오늘 선물을 받을 수 있어요`, `DAY ${n} of 7 · today's gift is ready`) : `${L(`7일 중 ${n}일째 출석 완료 · 다음 선물까지`, `DAY ${n} of 7 stamped · next gift in`)} <span id="xpT">${UI.time(UI.left())}</span>`}</div>
      <div class="days">${tiles}</div>
      ${i.can ? UI.btn({t: L("출석 도장 찍기", "Check in"), sub: L(`${n}일째 선물 +${D[i.idx]}칩`, `Day ${n} gift: +${D[i.idx]} chips`), size: "l", sheen: true, data: 'data-a="daily"', sc: "#fbf4e4"})
              : UI.btn({t: L("내일 또 와요", "Come back tomorrow"), sub: n === 7 ? L(`내일 새 출석판 · 1일째 +${nx}칩`, `New board tomorrow · Day 1: +${nx} chips`) : L(`내일 ${n + 1}일째 선물 +${nx}칩`, `Tomorrow, Day ${n + 1}: +${nx} chips`), color: "gray", size: "l", off: true})}`); }
  // 미션과 업적 양쪽에서 같은 수령 기록을 읽는다.
  let misTab = "day";
  const rewardable = x => x.done && !x.got;
  const misGroups = () => ({day:SAVE.mis(), week:SAVE.wmis(), tour:SAVE.paths()});
  const misArt = id => "../mockups/rubberhose/" + SYM.find(x => x.id===id).art.replace("cut/","cut_s/");
  const misRow = x => {
    const state = x.got ? "done" : x.done ? "can" : "off";
    const art = x.art ? `<img src="${misArt(x.art)}" alt="">` : `<svg><use href="#${MIS_IC[x.id] || "u-star"}"/></svg>`;
    const marks = x.step ? `<span class="mq-medals">${[1,2,3].map(i=>`<i class="${i<x.step || i===x.step && x.got ? "won" : ""}"></i>`).join("")}</span>` : "";
    const extra = x.alternatives ? L(`보스 ${x.alternatives[0]} · 상자 ${x.alternatives[1]}`,`Bosses ${x.alternatives[0]} · Boxes ${x.alternatives[1]}`) : "";
    return `<div class="u-row ms mq-row ${state==="off"?"":state}${x.bonus?" mq-bonus":""}">
      <span class="mc">${art}${state==="can"?'<i class="x-st"><span>!</span></i>':""}${marks}</span>
      <div class="tx">${x.bonus?`<small>${L("추가 미션","BONUS")}</small>`:""}<b>${L(x.ko,x.en || MIS_EN[x.id])}</b>
      ${UI.bar({v:x.have,max:x.n,h:29,text:extra || `${fmt(x.have)} / ${fmt(x.n)}`})}</div>
      ${claim(state,x.chips,`data-a="mq-claim" data-id="${x.id}"`)}</div>`;
  };
  function missions(){
    openFn = missions;
    const groups = misGroups(), m = groups[misTab], open = m.filter(rewardable);
    const wk = misTab==="week", tour = misTab==="tour";
    const tabs = [["day",L("오늘","Today")],["week",L("이번 주","Week")],["tour",L("성장","Mastery")]].map(([id,t])=>{
      const n = groups[id].filter(rewardable).length;
      return [id,t+(n ? ` <i class="x-mn">${n}</i>` : "")];
    });
    const end = SAVE.wmisEnds(), dd = Math.floor(end/864e5), hh = Math.floor(end%864e5/36e5);
    const info = tour ? L("누적 기록 · 업적과 보상을 공유해요","Lifetime goals · Same rewards as Awards")
      : wk ? L(`이번 주 · ${dd}일 ${hh}시간 남음`,`This week · ${dd}d ${hh}h left`)
      : `${L("오늘 남은 시간","Time left today")} <span id="xpT">${UI.time(UI.left())}</span>`;
    const visible = tour ? [...new Set(m.map(x=>x.path))].map(id=>{
      const track = m.filter(x=>x.path===id); return track.find(x=>!x.got) || track[track.length-1];
    }) : m;
    const priority = x => x.got ? 4 : x.done ? 0 : x.bonus ? 1 : x.id==="all" ? 3 : 2;
    visible.sort((a,b)=>priority(a)-priority(b) || b.have/b.n-a.have/a.n);
    const done = m.filter(x=>x.done).length, total = open.reduce((v,x)=>v+x.chips,0);
    const guide = tour ? L("세 단계에 도전해요","Three milestones per goal") : L("전투가 끝나면 기록돼요","Progress saves after each run");
    const tip = open.length ? L(`받을 수 있는 칩 +${fmt(total)}`,`${fmt(total)} chips ready`) : done===m.length ? L("목표를 모두 달성했어요","All goals complete") : guide;
    const hero = tour ? "crown" : wk ? "seven" : m.find(x=>x.bonus).art;
    panel("#4b7a52","i-scroll",L("미션","Missions"),`<div class="x-mtab">${UI.seg(tabs,misTab,'data-a="mistab"')}</div>
      <div class="mq-top mq-${misTab}"><img alt="" src="${misArt(hero)}"><div><b>${tip}</b><small>${info}</small></div><strong>${done}/${m.length}</strong></div>
      <div class="u-rows">${visible.map(misRow).join("")}</div>
      ${open.length>1 ? `<div class="mall">${UI.btn({t:L("모두 받기","Claim all"),sub:`+${fmt(total)} ${L("칩","chips")}`,size:"l",sheen:true,data:'data-a="mq-all"',sc:"#fbf4e4"})}</div>` : ""}`);
  }
  function openMissions(){
    const groups=misGroups();
    misTab=Object.keys(groups).find(k=>groups[k].some(rewardable)) || "day";
    missions();
  }
  function claimGoals(id){
    const claimOne = {day:SAVE.claimMis,week:SAVE.claimWmis,tour:SAVE.claimAch}[misTab];
    let chips = 0;
    SAVE.batch(()=>misGroups()[misTab].forEach(x=>{
      if (rewardable(x) && (!id || id===x.id)) chips += claimOne(x.id);
    }));
    missions(); badges(); window.ACH?.home(); if (chips) got(chips);
  }
  document.addEventListener("pointerup", e=>{
    const tab = e.target.closest('.u-pnl [data-a="mistab"] [data-v]');
    if (tab && tab.dataset.v !== misTab){ misTab=tab.dataset.v; missions(); }
  });
  function mail(){ const M = allMail(), un = M.filter(m => !SAVE.mailGot(m.id)), can = un.filter(m => m.chips), sum = can.reduce((a, m) => a + m.chips, 0);
    const rows = [...un, ...M.filter(m => SAVE.mailGot(m.id))];   // 안 읽은 편지가 위로
    panel("#2e5a8a", "i-mail", L("우편함", "Mail"), `<div class="ml-top"><span>${un.length ? L(`안 읽은 편지 <b>${un.length}</b>통`, `<b>${un.length}</b> unread`) : L("새 편지가 없어요", "No new mail")}</span></div>
      <div class="u-rows">${rows.map(m => { const g = SAVE.mailGot(m.id);
      return `<div class="u-row ml${g ? " read" : ""}"><div class="mi" style="--cc:${m.c}"><svg><use href="#${m.ic}"/></svg>${g ? "" : `<i class="nw"><span class="${UI.kf(L("새로!", "NEW!")).trim()}">${L("새로!", "NEW!")}</span></i>`}</div><div class="tx"><b>${m.t}</b><small>${m.b}</small></div>${m.chips ? claim(g ? "done" : "can", m.chips, `data-a="mail" data-id="${m.id}"`)
        : g ? UI.btn({t: L("읽음", "Read"), color: "cream", size: "s", off: true}) : UI.btn({t: L("읽기", "Read"), color: "blue", size: "s", data: `data-a="mail" data-id="${m.id}"`})}</div>`; }).join("")}</div>
      ${can.length > 1 ? `<div class="mall">${UI.btn({t: L("모두 받기", "Claim all"), sub: `+${fmt(sum)} ${L("칩", "chips")}`, size: "l", sheen: true, data: 'data-a="mailall"', sc: "#fbf4e4"})}</div>` : ""}`); }
  // 이번 주 기록: 주간 점수 막대 + 목표 보상 셋 + 이번 주 승리·최고 층·가장 빠른 클리어·지난주 점수. 월요일마다 처음부터
  const stName = st => { if (!st) return "-"; const m = DATA.floors.modes[Math.floor((st - 1) / 6)], f = (st - 1) % 6 + 1; return L(m.ko, m.en) + " " + (m.id === "devil" ? L(`지하 ${f}층`, "B" + f) : L(`${f}층`, f + "F")); };
  // 순위 (Game Center): 판이 끝날 때마다 save.js 가 주간 점수 · 모은 별 · 승리 수를 올린다. RANK 창 "순위" 칸에서 1~10등과 내 자리를 앱(App.swift "top")에 물어 그린다
  const gcHas = () => !!window.webkit?.messageHandlers?.gc;
  const LB = [["weekly", L("주간 점수", "Weekly score")], ["stars", L("모은 별", "Stars")], ["wins", L("승리", "Wins")]], LBP = "com.soontobemil.reelrebels.";
  let rankTab = "lb", lbTab = "weekly", lbData = {};
  const lbAsk = k => { lbData[k] = lbData[k] && !lbData[k].wait ? {...lbData[k], wait: 1} : {wait: 1}; try { window.webkit.messageHandlers.gc.postMessage({op: "top", id: LBP + k}); } catch (e) {} };
  function lbRows(){ const v = lbData[lbTab];
    const note = (t, btn) => `<div class="x-lbn">${t}${btn ? `<div>${btn}</div>` : ""}</div>`;
    if (!gcHas()) return note(window.__ANDROID ? L("안드로이드 판에는 아직 다른 플레이어 순위가 없어요", "Player rankings are not in the Android version yet") : L("다른 플레이어 순위는 아이폰 앱에서 Game Center 로 보여요", "Player rankings show in the iPhone app through Game Center"));
    if (!v || (v.wait && !v.top)) return note(L("순위를 불러오는 중…", "Loading rankings…"));
    if (v.off) return note(L("Game Center 에 로그인하면 다른 플레이어와 순위를 겨뤄요", "Sign in to Game Center to rank against other players"), UI.btn({t: L("로그인", "Sign in"), color: "purple", size: "s", data: 'data-a="gc"', sc: "#fbf4e4"}));
    if (v.err && !v.top) return note(L("순위를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요", "Couldn't load rankings. Try again in a moment"));
    if (!v.top.length) return note(L("아직 아무도 없어요. 한 판 하면 1등이에요!", "Nobody here yet. Play a run and take first place!"));
    const row = r => `<div class="x-lbr${r.me ? " me" : ""}${r.rank <= 3 ? " t" + r.rank : ""}"><span class="rk">${r.rank}</span><span class="nm">${esc(r.name)}${r.me ? ` <i>${L("나", "YOU")}</i>` : ""}</span><b>${fmt(r.score)}</b></div>`;
    const meIn = v.top.some(r => r.me);
    return `<div class="x-lbl">${v.top.map(row).join("")}${v.me && !meIn ? `<div class="x-lbgap">⋯</div>${row({...v.me, me: true})}` : ""}</div>
      <div class="x-lbt">${L(`전체 ${fmt(v.total || 0)}명`, `${fmt(v.total || 0)} players`)}${v.me ? L(` · 내 순위 ${fmt(v.me.rank)}등`, ` · You are #${fmt(v.me.rank)}`) : L(" · 한 판 하면 내 순위가 생겨요", " · Play a run to get ranked")}</div>`; }
  function lbHTML(){ return `<div class="x-bar">${L("층 판이 끝날 때마다 점수가 올라가요 · 주간 점수는 월요일에 0부터", "Scores post after every floor run · weekly score resets Monday")}</div>
      <div class="x-lbseg">${UI.seg(LB, lbTab, 'data-a="lbtab"')}</div><div class="x-lbw">${lbRows()}</div>
      ${gcHas() && window.__GC?.ok ? `<div class="mall">${UI.btn({t: L("Game Center 에서 전체 보기", "See all in Game Center"), color: "purple", size: "m", data: 'data-a="gc"', sc: "#fbf4e4"})}</div>` : ""}`; }
  addEventListener("gctop", e => { const v = e.detail || {}, k = String(v.id || "").replace(LBP, ""); lbData[k] = v; const w = document.querySelector(".u-pnl.on .x-lbw"); if (w && k === lbTab) w.innerHTML = lbRows(); });
  addEventListener("gc", e => { if (e.detail === "off") UI.toast(L("Game Center 를 쓸 수 없어요. 설정 → Game Center 에서 로그인해 주세요", "Game Center is unavailable. Sign in under Settings → Game Center"));
    else if (document.querySelector(".u-pnl.on .x-rtab")){ lbData = {}; rank(); } });
  function weekHTML(){
    const w = SAVE.week(), goals = w.goals, nx = goals.find(g => !g.done), top = goals[goals.length - 1].n, dd = Math.floor(w.ends / 864e5), hh = Math.floor(w.ends % 864e5 / 36e5);
    const g = goals.map(x => `<div class="wg${x.got ? " got" : x.done ? " can" : ""}" ${x.done && !x.got ? `data-a="week" data-id="${x.i}"` : ""}><b>${fmt(x.n)}</b><span>${x.got ? L("받음", "Claimed") : CHIP + x.chips}</span></div>`).join("");
    const cell = (k, v) => `<div><b>${v}</b><span class="fit">${k}</span></div>`;
    return `<div class="week"><div class="wh"><b>${L("이번 주 기록", "This week")}</b><span>${L(`${dd}일 ${hh}시간 뒤 새로 시작`, `Resets in ${dd}d ${hh}h`)}</span></div>
      ${UI.bar({v: Math.min(w.pts, top), max: top, text: nx ? L(`주간 점수 ${fmt(w.pts)} · 다음 보상까지 ${fmt(nx.n - w.pts)}`, `Weekly score ${fmt(w.pts)} · ${fmt(nx.n - w.pts)} to next reward`) : L(`주간 점수 ${fmt(w.pts)} · 이번 주 목표 완료!`, `Weekly score ${fmt(w.pts)} · all goals done!`), h: 34, color: "#b03d2c"})}
      <div class="wgs">${g}</div>
      <div class="wst">${cell(L("승리", "Wins"), w.wins)}${cell(L("최고 층", "Top floor"), stName(w.top))}${cell(L("가장 빠른 클리어", "Fastest clear"), w.fast ? UI.mmss(w.fast * 1000) : "-")}${cell(L("지난주 점수", "Last week"), w.last ? fmt(w.last) : "-")}</div></div>`;
  }
  function rank(){
    const stars = SAVE.allStars(), ti = TIERS.filter(t => stars >= t[0]).length - 1, tier = TIERS[ti], next = TIERS[ti + 1];   // 쉬움·보통·어려움·악마 모두
    const floors = SAVE.allCleared(), lvMax = Math.max(...SYM.map(s => SAVE.owns(s.id) ? SAVE.lv(s.id) : 0));
    const ladder = TIERS.map((t, k) => `<div class="rung${k < ti ? " done" : k === ti ? " now" : ""}"><span class="md">${k < ti ? "✓\uFE0E" : k === ti ? `<svg viewBox="0 0 64 64"><use href="#u-star"/></svg>` : "★" + t[0]}</span><small class="fit">${L(t[1], t[2])}</small></div>`).join("");
    const st = (ic, k, v) => `<div><svg viewBox="0 0 64 64"><use href="#${ic}"/></svg><p><span class="fit">${k}</span><b class="${UI.kf(v).trim()}">${v}</b></p></div>`;
    const tabs = `<div class="x-rtab">${UI.seg([["lb", L("순위", "Rankings")], ["me", L("내 기록", "My record") + (SAVE.weekOpen() > 0 ? ` <i class="x-mn">${SAVE.weekOpen()}</i>` : "")]], rankTab, 'data-a="rtab"')}</div>`;
    if (rankTab === "lb"){ if (gcHas() && !lbData[lbTab]) lbAsk(lbTab); return panel("#6b3f8f", "i-trophy", L("랭킹", "Rank"), tabs + lbHTML()); }
    panel("#6b3f8f", "i-trophy", L("랭킹", "Rank"), `${tabs}<div class="tier"><div class="st"><svg viewBox="0 0 64 64"><use href="#u-star"/></svg><b>${stars}</b></div><div class="tx"><b>${L(tier[1], tier[2])}</b>
        ${next ? UI.bar({v: stars - tier[0], max: next[0] - tier[0], text: L(`다음 등급까지 별 ${next[0] - stars}개`, `${next[0] - stars} more stars to rank up`), h: 34}) : UI.tag(L("최고 등급!", "Top rank!"), "#b03d2c", "lg")}</div></div>
      <div class="ladder">${ladder}</div>${weekHTML()}
      <div class="rsec${UI.kf(L("전체 기록", "All time"))}">${L("전체 기록", "All time")}</div><div class="stats">${st("i-trophy", L("최고 파도", "Best wave"), SAVE.best || "-")}${st("u-star", L("깬 층", "Floors cleared"), `${floors}<small style="font-size:20px;color:#7a6a58"> / ${SAVE.MODES.length * 6}</small>`)}
        ${st("u-tix", L("판 · 승리", "Runs · Wins"), `${SAVE.runs} · ${SAVE.wins}`)}${st("i-crew", L("보유 영웅", "Heroes"), `${SYM.filter(s => SAVE.owns(s.id)).length}<small style="font-size:20px;color:#7a6a58"> / ${SYM.length}</small>`)}
        ${st("i-gem", L("최고 영웅 레벨", "Top hero level"), L(`레벨 ${lvMax}`, "Lv." + lvMax))}${st("i-coin", L("플레이어 레벨", "Player level"), L(`레벨 ${SAVE.xp.lv}`, "Lv." + SAVE.xp.lv))}</div>`); }
  function offer(){ openFn = offer; const open = SAVE.offerOpen();
    panel("#e0a83c", "i-tag", L("오늘만 특가", "Today Only"), `<div class="x-bar">${L("오늘의 특가 · 하루 한 번 · 남은 시간", "Daily deal · once a day · ends in")} <span id="xpT">${UI.time(UI.left())}</span></div>
      <div class="ofr"><span class="off"><span>-50%</span></span><img src="luckybox.png" alt=""><div class="tx"><b>${L("럭키박스 1번", "1 Lucky Box")}</b><div class="pz"><s>${SAVE.BOX.cost[1]}</s><em>${SAVE.OFFER}</em></div></div></div>
      ${open ? UI.btn({t: L("열기", "Open"), size: "l", price: SAVE.OFFER, off: SAVE.chips < SAVE.OFFER, sheen: true, data: 'data-a="offer"'})
             : UI.btn({t: L("내일 또 열려요", "Back tomorrow"), color: "gray", size: "l", off: true})}`); }

  document.addEventListener("click", e => {
    if (!e.target.closest(".u-pnl")) return;
    const a = e.target.closest("[data-a]"); if (!a) return;
    const k = a.dataset.a;
    if (k === "daily"){ const n = SAVE.claimDaily(); if (n){ daily(true); got(n); setTimeout(() => { if (document.querySelector(".u-pnl.on [data-a='daily'], .u-pnl.on .days")) UI.closePanel(); }, 1400); } }   // 받고 나면 창이 저절로 닫힌다
    if (k === "mq-claim" || k === "mq-all"){ claimGoals(k==="mq-claim" ? a.dataset.id : null); return; }
    if (k === "rtab"){ const v = e.target.closest("[data-v]")?.dataset.v; if (v && v !== rankTab){ rankTab = v; rank(); } return; }
    if (k === "lbtab"){ const v = e.target.closest("[data-v]")?.dataset.v; if (v && v !== lbTab){ lbTab = v; if (gcHas()) lbAsk(v); rank(); } return; }
    if (k === "gc"){ try { window.webkit.messageHandlers.gc.postMessage({op: "show"}); } catch (e) {} }
    if (k === "week"){ const n = SAVE.claimWeek(+a.dataset.id); if (n){ rank(); got(n); } }
    if (k === "mail"){ const m = allMail().find(x => x.id === a.dataset.id); if (!m) return; const n = SAVE.claimMail(m.id, m.chips); mail(); if (n) got(n); else badges(); }
    if (k === "mailall"){ let n = 0; SAVE.batch(() => allMail().forEach(m => { if (!SAVE.mailGot(m.id)) n += SAVE.claimMail(m.id, m.chips) || 0; })); mail(); if (n) got(n); else badges(); }
    if (k === "offer"){ if (SAVE.chips < SAVE.OFFER){ UI.shake(a); UI.toast(L("칩이 모자라요", "Not enough chips")); return; }
      const out = SAVE.buyOffer(POOL); if (out){ UI.closePanel(); window.BOX?.open(); window.BOX?.show(out); } }
  });

  // 단추 배지: 받을 게 있으면 숫자. 특가 단추 위 알약은 자정까지 남은 시간이 매초 줄어든다
  function badges(){
    const set = (id, v) => { const b = document.getElementById(id); if (!b) return; b.textContent = v; b.style.display = v ? "" : "none"; };
    set("b_daily", SAVE.daily().can ? "1" : "");
    const m = SAVE.missionCount(); set("b_mis", m ? String(m) : "");
    const ml = allMail().filter(x => !SAVE.mailGot(x.id)).length; set("b_mail", ml ? String(ml) : "");
    const wk = SAVE.weekOpen(); set("b_rank", wk ? String(wk) : "");
    const o = document.getElementById("b_offer"); if (o){ const op = SAVE.offerOpen(); o.textContent = op ? UI.left() : L("내일", "Tmrw"); o.classList.toggle("done", !op); }
  }
  setInterval(() => { badges(); const t = document.querySelector("#xpT .u-time span"); if (t) t.textContent = UI.left();
    const dn = new Date().toDateString(); if (dn !== dayStr){ dayStr = dn; if (openFn && document.querySelector(".u-pnl.on")) openFn(); } }, 1000);
  const on = (id, fn) => document.getElementById(id)?.addEventListener("click", () => { S?.tone(660, .06, "triangle", .12); fn(); });
  on("sDaily", daily); on("sMis", openMissions); on("sMail", mail); on("sRank", () => { rankTab = !gcHas() || SAVE.weekOpen() > 0 ? "me" : "lb"; rank(); });   // 받을 주간 보상이 있으면 그 탭부터 (보상 단추는 "내 기록" 탭에만 있다)
  on("sOffer", offer);
  window.EXTRA = {badges};
  if (SAVE.runs && new URLSearchParams(location.search).get("missions")==="1"){
    window.addEventListener("DOMContentLoaded", openMissions, {once:true});
  }
  badges();
})();
