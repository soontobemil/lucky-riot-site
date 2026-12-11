// 관리자(시험) 모드. 홈과 전투가 같이 불러온다.
// 켜는 법: 프로필(홈 왼쪽 위 얼굴)에서 프로필 사진이나 맨 아래 "Lucky Riot · v1.0" 줄을 2초 안에 5번 누르기 (이름 칸은 키보드가 떠서 안 씀), 또는 주소에 ?admin. 한 번 켜면 이 폰에 남는다 (끄기는 관리자 창 맨 아래).
// 앱 스토어·TestFlight 판에서는 안 켜진다 (App.swift 가 개발자 설치본에만 __DEVBUILD = true). 브라우저에서는 늘 켤 수 있다
// 홈: 왼쪽 위 ADMIN 단추 → 칩·티켓·카드·레벨·층·패스·시간을 바로 고친다 (save.js 의 SAVE.admin).
// 전투: 판 아래 시험 줄 (토큰 더하기, 적 지우기, 파도 넘기기, 바로 이기기 …). 숫자는 battle.html 의 ADMIN_OPS 가 고친다.
(() => {
  const KEY = "lr_admin";
  const allowed = () => window.__DEVBUILD !== false;
  const isOn = () => { if (!allowed()) return false; try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  const set = v => { try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {} };
  if (/[?&]admin/.test(location.search)) set(true);
  const L = (ko, en) => (window.UI?.lang?.() === "en" ? en : ko);
  // 무제한: 관리자 모드가 켜져 있으면 칩·판 티켓을 안 깎는다 (save.js 가 ADMIN.free 를 본다). 관리자 창 맨 위 단추로 끈다
  const free = () => { if (!isOn()) return false; try { return localStorage.getItem(KEY + "_inf") !== "0"; } catch (e) { return true; } };
  window.ADMIN = {on: isOn, free};

  // ----- 전투: 시험 줄을 보이게만 한다 (단추는 battle.html 이 만든다) -----
  if (document.getElementById("game")){ if (isOn()) document.body.classList.add("dev"); return; }

  // ----- 홈 -----
  const css = `
#prof .pc .av,#prof .cred{cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#admBtn{position:absolute;left:14px;top:calc(var(--st,0px) + 150px);z-index:40;height:44px;padding:0 16px;border-radius:999px;background:#1d1712;border:3px solid #f6d27c;color:#f6d27c;
  font-family:'Lilita One',sans-serif;font-size:20px;letter-spacing:1.5px;display:flex;align-items:center;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.4)}
.u-pnl .adm{max-height:1040px;overflow-y:auto;-webkit-overflow-scrolling:touch;margin:0 -8px;padding:0 8px 4px}
.u-pnl .adm h4{font-family:'Lilita One',Jua,sans-serif;font-weight:400;font-size:22px;letter-spacing:1px;color:#5a4a3a;margin:12px 0 6px;display:flex;align-items:center;gap:10px}
.u-pnl .adm h4:not(:empty)::before{content:"";flex:none;width:28px;height:28px;border-radius:50%;border:3px solid #1d1712;background:radial-gradient(circle,#fbf4e4 0 40%,#1d1712 41% 48%,transparent 49%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);box-shadow:0 3px 0 #1d1712}   /* 줄머리: 금빛 칩 */
.u-pnl .adm h4 b{margin-left:auto;font-weight:400;font-size:22px;color:#f6d27c;padding:4px 14px 2px;border-radius:999px;background:linear-gradient(#3e2c1f,#1d1712);box-shadow:inset 0 0 0 2px #c9a23a}   /* 지금 값: 금테 검은 알약 */
.u-pnl .adm .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}   /* 줄을 조금 낮춰 단추 전부가 스크롤 없이 한 화면에 (전에는 "시간·기타"와 끄기 줄이 아래로 넘어가 안 보였다) */
.u-pnl .adm .g.two{grid-template-columns:repeat(2,1fr)}
.u-pnl .adm .g div{min-height:56px;padding:6px 8px;border-radius:16px;background:linear-gradient(#fffaf0,#efe3cc);border:4px solid #1d1712;box-shadow:inset 0 0 0 2px rgba(224,168,60,.55),0 4px 0 #1d1712;display:flex;align-items:center;justify-content:center;text-align:center;
  font-family:Jua,'Lilita One',sans-serif;font-size:21px;line-height:1.15;color:#1d1712;cursor:pointer}
.u-pnl .adm .g div:active{transform:translateY(3px);box-shadow:inset 0 0 0 2px rgba(224,168,60,.55),0 1px 0 #1d1712}
.u-pnl .adm .g div.red{background:radial-gradient(ellipse at 50% 10%,#d65a42,#9a2e24 55%,#5e1812);color:#fbf4e4;box-shadow:inset 0 0 0 2px #c9a23a,0 4px 0 #1d1712}   /* 위험: 빨간 간판 */
.u-pnl .adm .g div.gold{background:radial-gradient(ellipse at 50% 20%,#fbe29a,#e0a83c 70%);box-shadow:inset 0 0 0 2px #fbf4e4,0 4px 0 #1d1712}
.u-pnl .adm .g div.green{background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);color:#fbf4e4;box-shadow:inset 0 0 0 2px #c9a23a,0 4px 0 #1d1712}   /* 펠트 */
.u-pnl .adm > .g:first-child div{background:linear-gradient(#3e2c1f,#1d1712);color:#fbf4e4;box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712}   /* 무제한 스위치: 꺼짐 = 금테 검은 판 */
.u-pnl .adm > .g:first-child div.gold{background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);color:#f6d27c}   /* 켜짐 = 펠트 */
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const SYM = () => DATA.symbols.symbols, ids = () => SYM().map(s => s.id), pool = () => SYM().map(s => ({id: s.id, r: ["common", "rare", "epic", "unique", "legendary"].indexOf(s.grade)}));
  const refresh = () => { ["CHIPS", "CREW", "FLOORS", "PASS", "TIX", "PROFILE", "ACH"].forEach(k => { try { window[k]?.home?.(); } catch (e) {} }); try { window.EXTRA?.badges?.(); window.UNLOCK?.gates?.(); } catch (e) {} };   // gates: 층을 깨거나 지우면 홈 단추 자물쇠(업적·랭킹)도 바로 맞춘다

  let armed = -1e9;
  const OPS = {
    c1k: () => SAVE.admin.chips(1000), c10k: () => SAVE.admin.chips(10000), c100k: () => SAVE.admin.chips(100000), c0: () => SAVE.admin.chips(-SAVE.chips),
    t5: () => SAVE.admin.tix(5), t99: () => SAVE.admin.tix(99), t0: () => SAVE.admin.tix(0),
    own: () => SAVE.admin.own(ids()), k10: () => SAVE.admin.cards(ids(), 10), k100: () => SAVE.admin.cards(ids(), 100), k0: () => SAVE.admin.cards(ids(), -1e6),
    l1: () => { SAVE.admin.lv(ids(), 1); SAVE.admin.star(ids(), 0); }, l5: () => SAVE.admin.lv(ids(), 5), l10: () => SAVE.admin.lv(ids(), 10), s3: () => { SAVE.admin.lv(ids(), 10); SAVE.admin.star(ids(), 3); },
    fe: () => SAVE.admin.floors("easy", 6), fn: () => { SAVE.admin.floors("easy", 6); SAVE.admin.floors("normal", 6); }, fh: () => ["easy", "normal", "hard"].forEach(m => SAVE.admin.floors(m, 6)),
    fd: () => SAVE.MODES.forEach(m => SAVE.admin.floors(m, 6)), f0: () => SAVE.MODES.forEach(m => SAVE.admin.floors(m, 0)),
    xp: () => SAVE.admin.xp(1000), gold: () => SAVE.admin.gold(), day: () => SAVE.admin.days(), jar: () => SAVE.admin.jar(), pity: () => SAVE.admin.pity(SAVE.BOX.pity - 1), tut: () => SAVE.admin.tut(),
    box: () => { const out = SAVE.openBox(10, pool(), 0); UI.closePanel(); if (out){ window.BOX.open(); window.BOX.show(out); } return "skip"; },
    // 앱 안에서는 confirm 창이 안 떠서, 3초 안에 한 번 더 눌러야 지운다
    inf: () => { try { free() ? localStorage.setItem(KEY + "_inf", "0") : localStorage.removeItem(KEY + "_inf"); } catch (e) {} },
    reset: () => { if (performance.now() - armed > 3000){ armed = performance.now(); UI.toast(L("한 번 더 누르면 기록을 전부 지워요", "Tap again to erase the whole save")); return "skip"; } SAVE.admin.reset(); location.replace("home.html?from=battle"); return "skip"; },
    off: () => { set(false); UI.closePanel(); document.getElementById("admBtn")?.remove(); UI.toast(L("관리자 모드를 껐어요", "Admin mode off")); return "skip"; },
  };
  function body(){
    const own = SYM().filter(s => SAVE.owns(s.id)).length, t = SAVE.tix();
    const b = (op, ko, en, c = "") => `<div data-adm="${op}" class="${c}">${L(ko, en)}</div>`;
    const inf = free(), real = SAVE.admin.dump().chips;
    return `<div class="adm">
      <div class="g two" style="grid-template-columns:1fr">${b("inf", inf ? "칩·티켓 무제한: 켜짐 (눌러서 끄기)" : "칩·티켓 무제한: 꺼짐 (눌러서 켜기)", inf ? "Unlimited chips and tickets: ON (tap to turn off)" : "Unlimited chips and tickets: OFF (tap to turn on)", inf ? "gold" : "")}</div>
      <h4>${L("칩", "Chips")}<b>${inf ? L("무제한 · 진짜 ", "Unlimited · real ") : ""}${UI.fmt(real)}</b></h4><div class="g">${b("c1k", "+1,000", "+1,000")}${b("c10k", "+10,000", "+10,000")}${b("c100k", "+100,000", "+100,000")}</div>
      <h4>${L("판 티켓", "Tickets")}<b>${inf ? L("무제한 · 진짜 ", "Unlimited · real ") : ""}${SAVE.admin.dump().tix.n} / ${t.max}</b></h4><div class="g">${b("t5", "5장으로", "Set 5")}${b("t99", "99장으로", "Set 99")}${b("t0", "0장으로", "Set 0", "red")}</div>
      <h4>${L("영웅", "Heroes")}<b>${own} / ${SYM().length}</b></h4><div class="g">${b("own", "전부 얻기", "Unlock all", "green")}${b("k10", "카드 +10", "Cards +10")}${b("k100", "카드 +100", "Cards +100")}
        ${b("l1", "모두 레벨 1", "All Lv.1", "red")}${b("l5", "모두 레벨 5", "All Lv.5")}${b("l10", "모두 레벨 10", "All Lv.10")}${b("s3", "모두 ★3", "All ★3", "gold")}${b("box", "상자 10번 공짜", "Free box ×10", "gold")}${b("pity", "다음 상자 레전더리", "Next box legendary")}</div>
      <h4>${L("층", "Floors")}<b>★ ${SAVE.allStars()} / ${SAVE.STARS_MAX}</b></h4><div class="g">${b("fe", "쉬움 다 깨기", "Clear Easy")}${b("fn", "보통까지", "Up to Normal")}${b("fh", "어려움까지 · 악마 열림", "Up to Hard · opens Devil")}${b("fd", "악마까지 전부", "Clear all", "gold")}${b("f0", "층 기록 지우기", "Reset floors", "red")}${b("xp", "경험치 +1,000", "XP +1,000")}${b("gold", SAVE.pass().gold ? "골드 패스 끄기" : "골드 패스 켜기", SAVE.pass().gold ? "Gold Pass off" : "Gold Pass on", "gold")}</div>
      <h4>${L("시간·기타", "Time and misc")}</h4><div class="g">${b("day", "하루 넘기기", "Next day")}${b("jar", "저금통 가득", "Fill chip jar")}${b("tut", "처음 안내 다시", "Replay tutorial")}${b("c0", "칩 0", "Chips to 0", "red")}${b("k0", "카드 0", "Cards to 0", "red")}${b("reset", "기록 전부 지우기", "Erase save", "red")}</div>
      <h4></h4><div class="g two">${b("off", "관리자 모드 끄기", "Turn admin off")}<div data-adm="close" class="green">${L("닫기", "Close")}</div></div>
    </div>`;
  }
  function open(){ UI.panel({color: "#1d1712", icon: "i-lock", t: L("관리자", "ADMIN"), body: body(), onclose: refresh}); }
  function redraw(){ const pn = document.querySelector(".u-pnl .pn .adm"); if (!pn) return; const y = pn.scrollTop; pn.outerHTML = body(); const n = document.querySelector(".u-pnl .pn .adm"); if (n) n.scrollTop = y; }
  document.addEventListener("click", e => {
    const a = e.target.closest(".u-pnl [data-adm]"); if (!a) return;
    if (a.dataset.adm === "close"){ UI.closePanel(); return; }
    const r = OPS[a.dataset.adm]?.(); if (r === "skip") return;
    if (a.dataset.adm !== "inf") UI.toast(a.textContent);   // 화면에 바뀌는 게 안 보이는 단추(카드·레벨·천장·하루 넘기기 …)도 눌린 걸 알 수 있게
    UI.hap?.("success"); window.SND?.tone(880, .06, "triangle", .12); refresh(); redraw();
  });
  function button(){
    if (document.getElementById("admBtn")) return; const b = document.createElement("div"); b.id = "admBtn"; b.textContent = L("관리자", "ADMIN"); b.className = UI.kf(b.textContent).trim();
    (document.querySelector(".phone") || document.body).appendChild(b); b.addEventListener("click", open);
  }
  // 프로필 사진이나 맨 아래 줄을 3초 안에 5번 누르면 켜진다 (2번째부터 "n/5" 를 띄워 눌리는 게 보이게)
  // 아이폰: 그림·글자를 누르면 click 이 document 까지 안 오고, 빨리 연달아 누르면 pointerup 대신 pointercancel 이 오기도 해서 pointerdown 으로 센다
  let taps = [];
  document.addEventListener("pointerdown", e => {
    if (!e.target.closest("#prof .cred,#prof .pc .av")) return;
    if (!allowed()){ UI.toast(L("이 설치본은 관리자 모드가 꺼져 있어요", "Admin mode is off in this build")); return; }
    const t = performance.now(); taps = taps.filter(x => t - x < 3000).concat(t);
    if (taps.length < 5){ if (taps.length >= 2) UI.toast(L(`관리자 ${taps.length}/5`, `ADMIN ${taps.length}/5`)); return; }
    taps = []; if (!isOn()){ set(true); button(); refresh(); } document.getElementById("pfName")?.blur(); UI.hap?.("heavy");
    UI.toast(L("관리자 모드를 켰어요 (홈 왼쪽 위 관리자 단추)", "Admin mode on (ADMIN, top left of Home)"));
  }, {passive: true});
  if (isOn()) button();
  if (free()) refresh();   // 홈은 이 파일보다 먼저 그려져서, 무제한 숫자로 다시 그린다
  window.ADMIN = {on: isOn, free, open};
})();
