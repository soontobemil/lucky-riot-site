// 자동 점검: 홈의 모든 화면·창·단추를 차례로 눌러 보고, 열린 화면과 오류를 기록한다.
// 주소에 ?smoke=1 이 있을 때만 ui.js 가 불러온다 (앱은 실행 인자 -smoke 로). 기록은 console 과 앱 기록("[web] SMOKE ...").
(() => {
  const log = m => { console.log("SMOKE " + m); try { window.webkit?.messageHandlers?.log?.postMessage("SMOKE " + m); } catch (e) {} };
  const errs = []; addEventListener("error", e => errs.push(`${e.message} @${(e.filename || "").split("/").pop()}:${e.lineno}`));
  const w = ms => new Promise(r => setTimeout(r, ms));
  const on = () => [...document.querySelectorAll(".u-scr.on,.u-pnl.on")].map(e => e.id || "panel").join(",") || "home";
  const $ = s => document.querySelector(s);
  const tap = async (sel, label, ms = 700) => { const el = typeof sel === "string" ? $(sel) : sel; if (!el){ log(`MISS ${label} (${sel})`); return false; }
    el.click(); await w(ms); const n = errs.length; log(`${label} -> [${on()}]${n ? " ERR " + errs.splice(0).join(" | ") : ""}`); return true; };
  const backAll = async () => { for (let k = 0; k < 4; k++){ const b = [...document.querySelectorAll(".u-scr.on .u-back")].pop(); if (b){ b.click(); await w(350); } }
    if ($(".u-pnl.on")) { UI.closePanel(); await w(300); } };
  async function run(){
    await w(2500); for (let k = 0; $("#load") && k < 60; k++){ $("#load").dispatchEvent(new PointerEvent("pointerdown", {bubbles: true})); $("#load").click(); await w(800); } await backAll();
    log("start [" + on() + "] chips=" + SAVE.chips);
    if (/[?&]smoke=box/.test(location.search)) return boxTest();
    // CREW: 목록 → 상세 → 넘기기 → 잠긴 영웅의 LUCKY BOX
    await tap("#crewKey", "crew");
    await tap('#crew [id^="cc_"]', "crew card");
    for (let k = 0; k < 3; k++) await tap('#crewhero.on [class*=next], #crewhero.on .nx, #crewhero.on [data-nav="1"]', "crew next", 500);
    if ($("#crew .locked")){ await backAll(); await tap("#crewKey", "crew again"); await tap("#crew .locked", "locked card", 1200); await tap("#crewhero.on [data-box]", "detail LUCKY BOX", 1500); }   // 목록을 다시 그리므로 잠긴 카드는 다시 찾는다
    await backAll();
    // SHOP (상자): 칩이 있으면 1번 열기
    await tap("#shopKey", "shop");
    await tap('#box [data-n="1"]', "box x1", 6000); await tap("#box .res .u-btn, #box [data-ok]", "box ok", 800);
    await backAll();
    await tap("#chipsKey", "chips"); await tap("#chips [data-jar]", "jar collect"); await tap('#chips [data-go="pass"]', "chips->pass"); await backAll();
    await tap("#passKey", "pass"); await tap("#pass [data-all]", "pass claim all", 4000); await backAll();
    for (const [id, nm] of [["tixCur", "tickets"], ["sDaily", "daily"], ["sMis", "missions"], ["sMail", "mail"], ["sRank", "rank"], ["sOffer", "offer"], ["sAch", "awards"]]){ await tap("#" + id, nm); await backAll(); }
    await tap("#gear", "settings"); await backAll();
    await tap(".dock .mode", "floors"); await backAll();
    await tap("#chipsCur", "chips pill"); await backAll();
    await tap("#starCur", "star pill"); await backAll();
    log("DONE [" + on() + "] chips=" + SAVE.chips + " errors=" + errs.length);
  }
  // 상자 연출만 (주소 ?smoke=box, 앱은 실행 인자 -boxtest): 가짜 결과로 1장·10장을 열어 본다. 기록은 안 바뀐다. 폰에서 연출 도중 화면이 죽는지 보려고 1초마다 한 줄 남긴다
  async function boxTest(){
    const S = DATA.symbols.symbols, G = ["common", "rare", "epic", "unique", "legendary"], of = r => S.filter(s => s.grade === G[r]);
    const beat = setInterval(() => log(`beat gx=[${$("#box .gx")?.className}] res=[${$("#box .res")?.className}]`), 1000);
    log(`box test ${innerWidth}x${innerHeight} dpr=${devicePixelRatio} audio=${window.SND?.state?.() ?? "?"}`);
    await tap("#shopKey", "shop", 1500);
    BOX.show([{id: of(0)[0].id, r: 0, fresh: false}]); await w(5000); await tap("#box .res .u-btn", "x1 ok", 1000);
    BOX.show([0, 1, 0, 2, 1, 0, 3, 0, 1, 4].map((r, i) => ({id: of(r)[i % of(r).length].id, r, fresh: r >= 3})));
    for (let k = 0; k < 25 && !$("#box .res .u-btn.on"); k++){ await w(1000); const sp = $("#box .spl.on"); if (sp){ await w(800); sp.click(); log("splash tapped"); } }
    await tap("#box .res .u-btn", "x10 ok", 1000); clearInterval(beat); await backAll(); log("BOX DONE [" + on() + "]");
  }
  run().catch(e => log("CRASH " + (e.stack || e)));
})();
