// 판 밖 성장 기록: 칩, 영웅 레벨, 만난 영웅(도감), 최고 기록. 홈과 전투가 같이 쓴다.
// 폰 브라우저 저장소(localStorage)에 두고, 아이폰 앱에서는 앱 쪽(UserDefaults)에도 같이 적는다.
// 앱은 페이지를 열 때 window.__LR_NATIVE_SAVE 로 앱 쪽 사본을 넣어 준다. 둘 중 더 최근(t) 것을 쓴다.
// 자동 시험(#bot, #selftest …)에서는 읽지도 쓰지도 않는다 (늘 1레벨 기준).
(() => {
  const KEY = "lr_demo_v1", TEST = window.__DEVBUILD !== false && /test|bot|view/.test(location.hash);
  // mode/fsel: 고른 난이도와 난이도마다 고른 층. fl[난이도][층] = {s: [깨기, 적 30 이하, 8분 안], best: 최고 파도}
  // own: 가진 영웅 (처음엔 STARTERS 7명, 나머지는 럭키박스), cards: 겹쳐 나온 영웅 카드 수 (레벨업에 씀)
  // pity: 레전더리 없이 연 상자 수, star: 영웅 별(0~3), boxes·merges·kills: 모든 판을 합친 기록 (업적), ach: 받은 업적
  const STARTERS = ["bell", "cherry", "lemon", "clover", "bar", "heart", "seven"];   // 일반 3 + 레어·에픽·유니크·레전더리 1명씩
  const blank = () => ({v: 1, t: 0, chips: 0, lv: {}, seen: [], best: 0, runs: 0, wins: 0, mode: "easy", fsel: {easy: 1}, fl: {}, own: STARTERS.slice(), cards: {}, daily: {last: "", streak: 0}, mis: {day: "", runs: 0, merges: 0, kills: 0, got: []}, mail: [], offer: "", xp: 0, jar: 0, pass: null, tix: {n: 5, t: 0}, pity: 0, star: {}, boxes: 0, merges: 0, kills: 0, ach: [], tut: 0, fbox: 0, team: null, pref: {lang: /^ko\b/i.test(globalThis.navigator?.language || "ko") ? "ko" : "en", name: "PLAYER", av: "cherry", sfx: 1, vib: 1, bgm: ""}});
  const parse = s => { try { const o = typeof s === "string" ? JSON.parse(s) : s; return o && o.v === 1 ? o : null; } catch (e) { return null; } };
  const hasOpening = o => o?.opening?.id==="opening-week-1" && Number.isSafeInteger(o.opening.at) && o.opening.at>0;
  const paidIDs = o => Array.isArray(o?.iap) ? o.iap.map(String) : [];
  const preservesPurchases = (before, after) => {
    if (!before?.iap?.length) return true;
    const next = new Set(paidIDs(after));
    return paidIDs(before).every(id=>{
      const old=before.iapItems?.[id], item=after?.iapItems?.[id];
      return next.has(id) && (!old || (item && item.id===old.id && item.quantity===old.quantity &&
        item.revision>=old.revision && (item.revision!==old.revision || item.refund===old.refund)));
    });
  };
  const WEB = !TEST && !!window.__WEB, TAB = KEY + "_tab";
  let d = blank(), storage = "saved", base = null;
  if (!TEST){
    let a = null; try { a = parse(localStorage.getItem(KEY)); } catch (e) { if (WEB) storage = "off"; }
    // 저장 공간이 부족했던 탭만 임시 사본을 사용한다. 원래 기록이 바뀌었다면 그 기록을 우선한다.
    base = a?.t ?? null;
    if (WEB) try {
      const tab = JSON.parse(sessionStorage.getItem(TAB));
      if (parse(tab?.save) && (tab.base === base || storage === "off")){ a = tab.save; base = tab.base; storage = "session"; }
      else if (tab) sessionStorage.removeItem(TAB);
    } catch (e) {}
    const b = parse(window.__LR_NATIVE_SAVE);
    const prog = o => (o.runs || 0) + (o.xp || 0) + (o.boxes || 0) + (o.iap?.length || 0);   // 0 = 아무것도 안 한 빈 기록
    // 같은 기기에서 결제 직후 저장한 사본이 시각이 늦은 예전 사본에 밀리지 않게 한다.
    const newest = [a, b].filter(Boolean).sort((x, y) => (prog(y) > 0) - (prog(x) > 0) || y.t - x.t)[0];
    const preferred = b && !preservesPurchases(b,a) ? b : a && !preservesPurchases(a,b) ? a :
      b?.iap?.length && b.t === a?.t ? b : newest;
    d = Object.assign(blank(), preferred || {});   // 진행이 있는 기록이 빈 기록보다 먼저, 그다음 더 최근 것. 예전 기록엔 없는 칸을 채운다
    const receipt=[a,b].find(hasOpening);
    if (receipt && !hasOpening(d)) d.opening=receipt.opening;
    d.own = [...new Set([...d.own, ...Object.keys(d.lv).filter(id => d.lv[id] > 1)])];        // 이미 레벨을 올린 영웅은 가진 걸로
    if (!d.xp && d.runs) d.xp = d.runs * 60;
    if (!d.fselFix){ d.fselFix = 1; for (const m in d.fsel){ const n = d.fsel[m]; if (n < 6 && d.fl[m]?.[n]?.s?.[0] && !d.fl[m]?.[n + 1]?.s?.[0]) d.fsel[m] = n + 1; } }   // 예전 기록: 깬 층에 머물러 있으면 다음 층으로 (한 번만)                                                    // 레벨이 생기기 전 기록: 판 수만큼 대충 채운다
    if (d.hw - Date.now() > 2 * 864e5) d.hw = Date.now();                                   // 폰 시계가 한 번 크게 앞으로 갔다 돌아왔으면(이틀 넘게) 그 시각에 묶이지 않게 풀어 준다. 안 풀면 티켓·저금통·매일 선물이 그날까지 멈춘다
    if (d.runs && !d.tut && !d.tutForce) d.tut = 1;                                                            // 이미 판을 해 본 사람은 처음 안내(튜토리얼)를 건너뛴다 (첫 상자 선물은 받는다)
  }
  // ----- 출전 명단 (team): 전투에는 등급마다 TEAM_N 명까지만 나온다. 가진 영웅이 늘어도 같은 영웅 3명을 모아 합치는 손맛이 그대로이게 -----
  // 처음엔 등급마다 가진 영웅을 표 차례대로 채운다. 새 영웅을 얻었을 때 그 등급에 빈자리가 있으면 바로 들어간다
  const TEAM_N = 3;
  const syms = () => window.DATA?.symbols?.symbols || [];
  const teamFix = () => { const D = syms(); if (!D.length) return d.team || [];
    let t = (d.team || []).filter(id => D.some(x => x.id === id) && (TEST || d.own.includes(id)));
    ["common", "rare", "epic", "unique", "legendary"].forEach(g => { const all = D.filter(x => x.grade === g).map(x => x.id), mine = TEST ? all : all.filter(id => d.own.includes(id));
      let in_ = t.filter(id => all.includes(id)); if (in_.length > TEAM_N){ const drop = in_.slice(TEAM_N); t = t.filter(id => !drop.includes(id)); in_ = in_.slice(0, TEAM_N); }
      if (!d.team || !in_.length) mine.filter(id => !in_.includes(id)).slice(0, TEAM_N - in_.length).forEach(id => t.push(id)); });
    if (JSON.stringify(t) !== JSON.stringify(d.team)){ d.team = t; } return t; };
  addEventListener("pageshow", e => { if (e.persisted) location.reload(); });   // 브라우저 뒤로 가기로 예전 화면이 살아나면 최신 기록으로 다시 연다
  let stale=false;
  // 다른 탭이 전투를 정산하거나 이어받으면 오래된 판이 보상이나 저장본을 다시 쓰지 못하게 한다.
  if (WEB) addEventListener("storage", event=>{
    if(event.key!==KEY || storage!=="saved" || event.newValue===null) return;
    const next=parse(event.newValue);
    if(next && (next.battle?.rev!==d.battle?.rev || next.runs!==d.runs || next.fbox!==d.fbox ||
        (next.wk?.totalBoss||0)!==(d.wk?.totalBoss||0) || (next.wk?.bossPaid?.length||0)!==(d.wk?.bossPaid?.length||0) ||
        JSON.stringify(next.crownPaid)!==JSON.stringify(d.crownPaid) ||
        JSON.stringify(next.look)!==JSON.stringify(d.look) || next.pref?.confetti!==d.pref?.confetti)){
      stale=true;
      location.reload();
    }
  });
  let hold = 0, dirty = false;   // SAVE.batch 안에서는 쓰기를 모았다가 끝에 한 번만 (모두 받기가 저장을 수십 번 앱으로 보내지 않게)
  function persist(o){
    if(stale) return false;
    const s = JSON.stringify(o);
    let ok = false;
    try {
      if (WEB && storage !== "saved" && (parse(localStorage.getItem(KEY))?.t ?? null) !== base){
        storage = "off"; return false;
      }
      localStorage.setItem(KEY, s); base = o.t; ok = true;
    } catch (e) {}
    if (!WEB){
      try { if (window.webkit?.messageHandlers?.save){ window.webkit.messageHandlers.save.postMessage(s); ok = true; } } catch (e) {}
      return ok;
    }
    if (ok){
      if (storage !== "saved") try { sessionStorage.removeItem(TAB); } catch (e) {}
      storage = "saved";
      return true;
    }
    try { sessionStorage.setItem(TAB, JSON.stringify({base, save:o})); storage = "session"; return true; }
    catch (e){ storage = "off"; return false; }
  }
  const write = () => {
    if (TEST) return; if (hold){ dirty = true; return; } d.t = Date.now(); d.hw = Math.max(d.hw || 0, d.t);
    persist(d);
  };
  // 시계: 폰 시계를 앞뒤로 돌려 저금통·티켓·매일 선물을 다시 받지 못하게, 지금까지 본 가장 늦은 시각(d.hw)보다 뒤로는 안 간다
  const NOW = () => Math.max(Date.now(), d.hw || 0);
  // 관리자 무제한 (admin.js 의 ADMIN.free): 칩과 판 티켓을 안 깎고 늘 넉넉한 걸로 본다. 저장된 진짜 숫자는 그대로 둔다 (끄면 원래 숫자로 돌아온다)
  const FREE = () => !!window.ADMIN?.free?.(), RICH = 9999999, has = c => FREE() || d.chips >= c, pay = c => { if (!FREE()) d.chips -= c; };
  const MAX = 10;
  // Game Center (아이폰 앱만): 순위표에 점수를 올린다. 앱이 아니거나 로그인이 안 돼 있으면 아무 일도 없다
  // 순위표 ID 는 App Store Connect 에 같은 이름으로 만들어야 한다: …reelrebels.weekly (주간 점수, 매주 초기화) · .stars (모은 별) · .wins (승리 수)
  const gc = (id, v) => { if (TEST) return; try { window.webkit?.messageHandlers?.gc?.postMessage({op: "score", id: "com.soontobemil.reelrebels." + id, v: Math.round(v)}); } catch (e) {} };
  // ----- 영웅 키우기: 같은 영웅 카드를 여러 장 모아야 레벨이 오른다. 흔한 등급일수록 많이 든다 -----
  // NEED[등급][지금 레벨 - 1] = 다음 레벨에 드는 카드 수. 일반 Lv1→2 는 2장, 그다음 3장 … (합: 일반 72 · 레어 41 · 에픽 22 · 유니크 13 · 레전더리 9). tools/boxsim.py 로 맞춤
  // 상자에서 나오는 빈도에 맞춰, 어느 등급이든 같은 날짜쯤에 같은 레벨이 되게 잡았다 (귀한 등급일수록 장수는 적지만 한 장이 훨씬 드물다)
  // COST[등급][지금 레벨 - 1] = 같이 드는 칩. 레벨마다 피해 +PER.lv, 별마다 +PER.star
  const NEED = [[2, 3, 4, 5, 7, 9, 11, 14, 17], [1, 2, 2, 3, 4, 5, 6, 8, 10], [1, 1, 1, 2, 2, 3, 3, 4, 5], [1, 1, 1, 1, 1, 2, 2, 2, 2], [1, 1, 1, 1, 1, 1, 1, 1, 1]];
  const STEP = [1, 2, 3, 5, 8, 12, 17, 23, 30], BASE = [30, 45, 70, 110, 160];
  const COST = BASE.map(b => STEP.map(k => b * k));
  const SNEED = [[15, 25, 35], [8, 14, 20], [5, 7, 11], [2, 3, 4], [1, 2, 3]];   // 별 (Lv.10 뒤): 등급마다 ★1·★2·★3 에 드는 카드
  const PER = {lv: .15, star: .25};
  const RID = ["common", "rare", "epic", "unique", "legendary"]; let gmap = null;
  const gr = id => { if (!gmap){ const D = window.DATA?.symbols?.symbols; if (!D) return 0; gmap = {}; D.forEach(x => gmap[x.id] = RID.indexOf(x.grade)); } return gmap[id] ?? 0; };   // 영웅의 등급 번호 0~4
  const PICK = {start: new Date(2026, 11, 1).getTime(), len: 7 * 864e5};   // 픽업: 2026-12-01 부터 한 주씩
  const PASS = {tiers: 30, per: 800, gold: 3000, len: 28 * 864e5, start: new Date(2026, 11, 1).getTime()};   // 28일 시즌, 2026-12-01 시작
  const season = () => Math.max(0, Math.floor((NOW() - PASS.start) / PASS.len)) + 1;
  // 하루 단위로 다시 열리는 것(매일 선물·특가·미션·티켓 채우기): 날짜가 바뀌었고, 받은 날의 다음 자정(실제 시각)도 지나야 한다.
  // 날짜만 보면 시간대를 하와이로 바꿔 '어제'로 돌아가 또 받을 수 있다
  const nextMid = () => { const n = new Date(NOW()); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1).getTime(); };
  const newDay = (last, next) => last !== day() && NOW() >= (next || 0);
  const day = (k = 0) => { const n = new Date(NOW()), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + k);   // 달력으로 계산 (서머타임 날도 맞게)
     return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };   // 이 폰의 날짜
  // 시즌이 바뀌면 처음부터. 지난 시즌에 못 받은 칸은 칩으로 넣어 준다 (상자 1번 = 300칩으로 쳐서)
  const rollPass = () => { const s = season(); if (d.pass && d.pass.s === s) return;
    if (d.pass){ const p = d.pass, tier = Math.min(PASS.tiers, Math.floor(p.pts / PASS.per)), val = r => r.chips || (r.box || 0) * 300; let back = 0;
      for (let k = 1; k <= tier; k++){ if (!p.f.includes(k)) back += val(PASS.free(k)); if (p.gold && !p.g.includes(k)) back += val(PASS.goldR(k)); }
      if (back > 0){ d.chips += back; d.passBack = back; } }
    d.pass = {s, pts: 0, gold: 0, f: [], g: []}; };
  const rollMis = () => { if (newDay(d.mis.day, d.mis.next)) d.mis = {day: day(), next: nextMid(), runs: 0, merges: 0, kills: 0, got: []}; };
  const SAVE = {
    MAX,
    get storage(){ return storage; },
    backup: () => TEST || !d.t ? null : JSON.parse(JSON.stringify(d)),
    preservesPurchases: o => preservesPurchases(d,o),
    restore(o){
      if (TEST || !parse(o) || !preservesPurchases(d,o)) return false;
      const copy={...parse(o),t:Date.now()};
      // Restoring an older save must not erase a receipt or grant another 3,000.
      if (hasOpening(d) && !hasOpening(copy)) copy.opening=d.opening;
      return persist(copy);
    },
    get chips(){ return FREE() ? RICH : d.chips; }, get best(){ return d.best; }, get runs(){ return d.runs; }, get wins(){ return d.wins; },
    lv: id => d.lv[id] || 1,
    NEED, COST, SNEED, PER,
    // 피해 배수: 레벨마다 +15% (Lv10 = +135%) + 별마다 +25% + 등급 세트(그 등급 영웅을 다 가지면) +5%. 다 키우면 ×3.15
    mul: id => 1 + PER.lv * ((d.lv[id] || 1) - 1) + PER.star * SAVE.star(id) + SAVE.setOf(id),
    cost: id => COST[gr(id)][(d.lv[id] || 1) - 1] ?? 0,
    seen: id => d.seen.includes(id),
    TEAM_N,
    team: () => teamFix().slice(),
    inTeam: id => teamFix().includes(id),
    // 명단에 넣기/빼기. 돌려주는 것: "ok" | "full"(그 등급이 이미 3명) | "last"(그 등급의 마지막 한 명은 못 뺀다) | "no"
    setTeam(id, on){ const t = teamFix(), D = syms(), g = D.find(x => x.id === id)?.grade; if (!g || !SAVE.owns(id)) return "no";
      const same = t.filter(x => D.find(y => y.id === x)?.grade === g);
      if (on){ if (t.includes(id)) return "ok"; if (same.length >= TEAM_N) return "full"; d.team = [...t, id]; }
      else { if (!t.includes(id)) return "ok"; if (same.length <= 1) return "last"; d.team = t.filter(x => x !== id); if(id===d.firstHero)delete d.debut; }
      write(); return "ok"; },
    owns: id => TEST || d.own.includes(id),                       // 자동 시험은 모두 가진 걸로 (예전 균형 그대로)
    mine: id => d.cards[id] || 0,                                  // 이 영웅 이름이 적힌 카드
    cards: id => (d.cards[id] || 0) + (gr(id) >= 3 ? SAVE.gcard(gr(id)) : 0),   // 레벨·별에 쓸 수 있는 카드 (유니크·레전더리는 공용 카드 포함)
    need: id => NEED[gr(id)][(d.lv[id] || 1) - 1] ?? 0,           // 다음 레벨에 드는 같은 영웅 카드 수
    canUp: id => SAVE.owns(id) && SAVE.lv(id) < MAX && has(SAVE.cost(id)) && SAVE.cards(id) >= SAVE.need(id),
    up(id){ if (!SAVE.canUp(id)) return false; pay(SAVE.cost(id)); spend(id, SAVE.need(id)); d.lv[id] = SAVE.lv(id) + 1; write(); return true; },
    // ----- 럭키박스 (가챠): 1번 300칩, 10번 2700칩 (에픽 이상 1개 보장). 가볍게(하루 4판) 하면 레전더리 카드가 2주에 1장쯤 -----
    // 천장: 레전더리 없이 59번 열면 60번째 상자는 레전더리 확정. 레전더리가 나오면 (확정이든 운이든) 0부터 다시
    // 이번 주 픽업: 픽업 영웅 등급이 나오면 50% 로 픽업 영웅, 나머지 50% 는 같은 등급의 다른 영웅
    BOX: {cost: {1: 300, 10: 2700}, odds: [.50, .30, .15, .04, .01], pity: 60, teamW: 2},   // 등급 0(일반)~4(레전더리). teamW: 출전 명단 영웅은 같은 등급 안에서 2배 잘 나온다
    pity: () => ({have: d.pity, max: SAVE.BOX.pity, left: SAVE.BOX.pity - d.pity}),   // left: 레전더리까지 남은 상자 (1 = 다음 상자 확정)
    // pool: [{id, r}] 모든 영웅. 돌려주는 것: [{id, r, fresh, pick}] (fresh = 새로 얻음, 아니면 카드 +1. pick = 픽업으로 나옴)
    openBox(n, pool, price){
      const cost = price ?? SAVE.BOX.cost[n]; if (cost == null || (cost > 0 && !has(cost))) return null; pay(cost); rollWmis();   // price 0 = 공짜 상자 (패스 보상)
      const roll = min => { let w = SAVE.BOX.odds.map((p, r) => r >= min ? p : 0), x = Math.random() * w.reduce((a, b) => a + b); for (let r = 0; r < 5; r++){ if ((x -= w[r]) < 0) return r; } return 4; };
      const out = [], pu = SAVE.pickup(pool), tm = teamFix();
      const wpick = g => { let x = Math.random() * g.reduce((a, h) => a + (tm.includes(h.id) ? SAVE.BOX.teamW : 1), 0); for (const h of g){ if ((x -= tm.includes(h.id) ? SAVE.BOX.teamW : 1) < 0) return h; } return g[g.length - 1]; };
      for (let k = 0; k < n; k++){
        d.pity++; d.boxes++;
        const r = d.pity >= SAVE.BOX.pity ? 4 : roll(n === 10 && k === n - 1 && !out.some(o => o.r >= 2) ? 2 : 0);
        if (r === 4) d.pity = 0;
        const pick = !!pu && pu.r === r && Math.random() < .5, g = pool.filter(h => h.r === r && (!pu || h.id !== pu.id || pick)), h = pick ? pu : wpick(g);
        const fresh = !d.own.includes(h.id), shared = !fresh && r >= 3; if (fresh){ d.own.push(h.id); SAVE.setTeam(h.id, true); } else if (shared) gpool()[r] = SAVE.gcard(r) + 1; else d.cards[h.id] = SAVE.mine(h.id) + 1;
        out.push({id: h.id, r, fresh, pick, pool: shared});   // pool: 유니크·레전더리가 겹치면 등급 공용 카드
      }
      write(); return out;
    },
    // 이번 주 픽업 영웅: 2026-12-01 부터 7일마다 바뀐다. 에픽·유니크·레전더리 9명을 레전더리 → 유니크 → 에픽 차례로 돌아가며
    pickup(pool){
      const hi = [4, 3, 2].map(r => pool.filter(h => h.r === r)), list = [];
      for (let i = 0; i < Math.max(...hi.map(g => g.length)); i++) hi.forEach(g => g[i] && list.push(g[i]));
      if (!list.length) return null;
      const wk = Math.max(0, Math.floor((NOW() - PICK.start) / PICK.len));
      return {...list[wk % list.length], ends: PICK.start + (wk + 1) * PICK.len - NOW()};
    },
    see(id){ if (TEST || d.seen.includes(id)) return false; d.seen.push(id); write(); return true; },   // 처음 만나면 true
    endRun(chips, wave, won){ rollWmis(); d.chips += chips; d.runs++; if (won) d.wins++; d.best = Math.max(d.best, wave); rollPass(); const xp = (10 * wave + (won ? 100 : 0)) * (d.pass.gold ? 2 : 1); d.xp += xp; d.pass.pts += xp; write(); },   // 골드 패스: 판 경험치 2배 (칩 2배는 battle.html pay 가 SAVE.boost 로 곱해서 넘긴다)
    // 플레이어 레벨: 판마다 경험치 (넘긴 파도 × 10, 이기면 +100). 다음 레벨까지 100 + 50 × 지금 레벨
    get xp(){ let x = d.xp, lv = 1; while (x >= 100 + 50 * lv){ x -= 100 + 50 * lv; lv++; } return {lv, have: x, need: 100 + 50 * lv}; },
    // 설정: lang(ko/en), name, av(프로필 영웅), sfx, vib
    pref(k, v){ d.pref = Object.assign(blank().pref, d.pref); if (v === undefined) return d.pref[k]; d.pref[k] = v; write(); return v; },
    // 한 판 보상: 기본 2 + 넘긴 파도 × 2 + 미니보스 5·보스 10 + 이기면 20. 여기에 층·난이도 배수(battle.html FREW)
    reward: (cleared, minis, bosses, won) => cleared < 1 ? 0 : 2 + 2 * cleared + 5 * minis + 10 * bosses + (won ? 20 : 0),   // 파도를 하나도 못 넘기면 0 (시작하자마자 그만두기로 칩 벌기 막음)
    // ----- 층과 별 -----
    sel: () => ({mode: d.mode, floor: d.fsel[d.mode] || 1}),
    select(mode, floor){ d.mode = mode; d.fsel[mode] = floor; write(); },
    fselOf: mode => d.fsel[mode] || 1,
    fl: (mode, n) => d.fl[mode]?.[n] || {s: [0, 0, 0], best: 0},
    cleared: (mode, n) => !!SAVE.fl(mode, n).s[0],
    stars: mode => [1, 2, 3, 4, 5, 6].reduce((a, n) => a + SAVE.fl(mode, n).s.filter(Boolean).length, 0),
    modeOpen: mode => mode === "easy" || (mode === "normal" && SAVE.cleared("easy", 6)) || (mode === "hard" && SAVE.cleared("normal", 6)) || (mode === "devil" && SAVE.cleared("hard", 6)),
    floorOpen: (mode, n) => SAVE.modeOpen(mode) && (n === 1 || SAVE.cleared(mode, n - 1)),
    // 판 끝: 최고 파도와 별을 더한다. 새로 딴 별 번호들을 돌려준다
    finish(mode, n, wave, stars){
      const f = SAVE.fl(mode, n), fresh = stars.map((x, i) => x && !f.s[i] ? i : -1).filter(i => i >= 0);
      d.fl[mode] = d.fl[mode] || {}; d.fl[mode][n] = {s: f.s.map((x, i) => x || stars[i] ? 1 : 0), best: Math.max(f.best, wave)};
      if (stars[0] && !f.s[0] && n < 6 && (d.fsel[mode] || 1) === n) d.fsel[mode] = n + 1;   // 처음 깬 층이면 다음 층을 골라 둔다 (홈 PULL 이 바로 다음 층)
      write(); return fresh;
    },
  };
  // ----- 매일 선물: 7일 연속 (하루 빠지면 처음부터) -----
  SAVE.DAILY = [30, 40, 50, 60, 80, 100, 150];
  SAVE.daily = () => { const can = newDay(d.daily.last, d.daily.next), keep = d.daily.last === day(-1) || d.daily.last === day() || NOW() < (d.daily.next || 0) + 864e5; const streak = keep ? d.daily.streak : 0;
    return {can, streak, idx: can ? streak % 7 : (streak + 6) % 7}; };
  SAVE.claimDaily = () => { const i = SAVE.daily(); if (!i.can) return 0; const amt = SAVE.DAILY[i.idx]; d.chips += amt; d.daily = {last: day(), streak: i.streak + 1, next: nextMid()}; write(); return amt; };
  // ----- 오늘의 미션 (매일 처음부터) -----
  SAVE.MIS = [{id: "runs", ko: "판 3번 하기", n: 3, chips: 40}, {id: "merges", ko: "영웅 합치기 10번", n: 10, chips: 40}, {id: "kills", ko: "적 300마리 잡기", n: 300, chips: 50}, {id: "all", ko: "기본 미션 3개 완료", n: 3, chips: 80}];
  // 보너스 목표는 기존 완주 보상과 독립적이다. 같은 날짜에는 같은 목표가 뜬다.
  const spotlight = [
    ["duos","짝 효과를 한 번 발동해요","Activate a duo",1,"clover"],
    ["bosses","미니 보스나 보스를 잡아요","Beat a mini boss or boss",1,"bar"],
    ["ups","전투 중 세 번 강화해요","Buy 3 battle upgrades",3,"bell"],
    ["wave5","파도 5에 도달해요","Reach wave 5",1,"cherry"],
    ["trio","세 직업을 함께 배치해요","Field all 3 classes together",1,"lemon"]
  ];
  const dailyExtra = () => {
    const [y,m,date] = d.mis.day.split("-").map(Number);
    const [id,ko,en,n,art] = spotlight[Math.floor(Date.UTC(y,m-1,date)/864e5) % spotlight.length];
    return {id,ko,en,n,art,chips:20,bonus:true};
  };
  const mission = (m,v,got) => ({...m,have:Math.max(0,Math.min(m.n,v || 0)),done:v >= m.n,got:got.includes(m.id)});
  SAVE.mis = () => {
    rollMis(); const x = d.mis, done = SAVE.MIS.slice(0,3).filter(m => x[m.id] >= m.n).length;
    return [...SAVE.MIS,dailyExtra()].map(m => mission(m,m.id === "all" ? done : x[m.id],x.got));
  };
  SAVE.addStats = o => {
    if (TEST) return;
    rollMis(); rollWmis();
    if (o.awakens) d.wmis.awakens = (d.wmis.awakens || 0) + o.awakens;
    for (const key of ["runs","merges","kills","duos","ups","wave5","trio","bosses","ults"]){
      const n = o[key] || 0; if (!n) continue;
      d.mis[key] = (d.mis[key] || 0) + n;
      if (key === "bosses" || key === "ults") d.wmis[key] = (d.wmis[key] || 0) + n;
      if (["merges","kills","duos","bosses","ults"].includes(key)) d[key] = (d[key] || 0) + n;
    }
    write();
  };
  SAVE.claimMis = id => { const m = SAVE.mis().find(x => x.id === id); if (!m || !m.done || m.got) return 0; d.chips += m.chips; d.mis.got.push(id); write(); return m.chips; };
  // ----- 우편: 한 번 받는 선물 -----
  SAVE.mailGot = id => d.mail.includes(id);
  SAVE.founding = () => hasOpening(d);
  SAVE.openingGift = (start, stamp) => {
    if (TEST || WEB || stale || hold || window.__DEVBUILD!==false || hasOpening(d) ||
        !Number.isSafeInteger(start) || start<=0 || !Number.isSafeInteger(stamp) ||
        stamp<start || stamp-start>=604800 || !Number.isSafeInteger(d.chips) || !Number.isSafeInteger(d.chips+3000)) return false;
    const next={...d,t:Date.now(),chips:d.chips+3000,opening:{id:"opening-week-1",at:stamp}};
    if (!persist(next)) return false;
    d=next;
    return true;
  };
  SAVE.claimMail = (id, chips) => { if (d.mail.includes(id)) return 0; d.mail.push(id); d.chips += chips || 0; write(); return chips || 0; };
  // ----- 오늘의 특가: 하루 한 번 럭키박스 반값 -----
  SAVE.OFFER = 150;
  SAVE.offerOpen = () => newDay(d.offer, d.offerNext);
  SAVE.buyOffer = pool => { if (!SAVE.offerOpen()) return null; const out = SAVE.openBox(1, pool, SAVE.OFFER); if (out){ d.offer = day(); d.offerNext = nextMid(); write(); } return out; };
  // ----- 칩 저금통 (CHIPS): 4분에 1칩씩 차고 120칩(8시간)에서 멈춘다 -----
  SAVE.JAR = {per: 240000, cap: 120};
  SAVE.jar = () => { if (!d.jar) d.jar = NOW() - 30 * SAVE.JAR.per;   // 처음엔 30칩 들어 있게 (여기서는 저장하지 않는다: 빈 기록이 앱·iCloud 의 진짜 기록을 덮지 않게)
    if (d.jar > NOW()){ d.jar = NOW(); write(); }   // 폰 시계가 뒤로 갔으면 지금부터 다시 (음수 칩 방지)
    const {per, cap} = SAVE.JAR, n = Math.max(0, Math.min(cap, Math.floor((NOW() - d.jar) / per)));
    return {n, cap, full: n >= cap, next: n >= cap ? 0 : per - (NOW() - d.jar) % per, toFull: Math.max(0, d.jar + cap * per - NOW())}; };
  SAVE.claimJar = () => { const j = SAVE.jar(); if (!j.n) return 0; d.chips += j.n; d.jar = j.full ? NOW() : d.jar + j.n * SAVE.JAR.per; write(); return j.n; };
  // ----- 카드 교환 (CHIPS): Lv.10 까지 쓸 카드를 빼고 남는 카드만 칩으로 -----
  SAVE.CARD = [10, 15, 25, 40, 60];                                          // 등급마다 카드 1장 값
  // toMax: Lv.10 ★3 까지 아직 쓸 카드 (레벨 카드 + 별 카드). 남는 카드(spare)는 그보다 더 있는 카드만
  SAVE.toMax = id => { const r = gr(id); let n = 0; for (let l = SAVE.lv(id); l < MAX; l++) n += NEED[r][l - 1]; for (let k = SAVE.star(id); k < SAVE.STAR.max; k++) n += SNEED[r][k]; return n; };
  SAVE.spare = id => SAVE.owns(id) ? Math.max(0, SAVE.mine(id) - SAVE.toMax(id)) : 0;   // 공용 카드는 팔지 않는다
  SAVE.sellSpare = (id, r) => { const n = SAVE.spare(id); if (!n) return 0; d.cards[id] -= n; const c = n * SAVE.CARD[r]; d.chips += c; write(); return c; };
  // ----- 공용 카드 · 레전더리 조각 (tools/boxsim.py legend 로 맞춤) -----
  // 유니크·레전더리가 겹쳐 나오면 그 등급 공용 카드가 돼서 그 등급 아무 영웅에나 쓴다 (레전더리 카드가 7명에게 나뉘어 레벨업이 막히던 것).
  // 남는 카드(Lv.10 ★3 까지 쓰고도 남는 것)와 출전 명단 밖 영웅 카드는 레전더리 조각으로 바꿀 수 있다. 조각 80개 = 레전더리 공용 카드 1장
  const gpool = () => d.gc || (d.gc = {});
  SAVE.gcard = r => gpool()[r] || 0;
  function spend(id, n){ const k = Math.min(n, SAVE.mine(id)); d.cards[id] = SAVE.mine(id) - k; if (n > k) gpool()[gr(id)] = SAVE.gcard(gr(id)) - (n - k); }   // 이름 카드부터 쓰고 모자라면 공용 카드
  SAVE.SHARD = {rate: [1, 2, 5, 12, 0], need: 80};                          // 등급마다 카드 1장 = 조각 몇 개 (레전더리는 안 바꿈)
  SAVE.shards = () => d.sh || 0;
  SAVE.free = id => !SAVE.owns(id) || !SAVE.SHARD.rate[gr(id)] ? 0 : SAVE.inTeam(id) ? SAVE.spare(id) : SAVE.mine(id);   // 조각으로 바꿀 수 있는 카드
  SAVE.toShards = id => { const n = SAVE.free(id); if (!n) return null; d.cards[id] = SAVE.mine(id) - n; d.sh = SAVE.shards() + n * SAVE.SHARD.rate[gr(id)];
    let leg = 0; while (d.sh >= SAVE.SHARD.need){ d.sh -= SAVE.SHARD.need; gpool()[4] = SAVE.gcard(4) + 1; leg++; } write(); return {n, sh: n * SAVE.SHARD.rate[gr(id)], leg}; };   // leg: 새로 생긴 레전더리 공용 카드
  // ----- 시즌 패스 (PASS): 판에서 얻은 경험치 = 패스 점수. 800점마다 1단계, 30단계. 골드 줄은 현금 결제로만 (SAVE.iapGrant) -----
  SAVE.PASS = PASS;
  PASS.free = k => k % 5 === 0 ? {box: 1} : {chips: 20 + 10 * Math.ceil(k / 10)};
  PASS.goldR = k => k === 30 ? {box: 10} : k % 5 === 0 ? {box: 1} : {chips: 60 + 20 * Math.ceil(k / 10)};
  // 조합은 전투를 마친 뒤에만 저장한다. 1은 발견, 2는 보상 수령.
  SAVE.COMBO_REWARD=30;
  SAVE.comboStatus=id=>d.combos?.[id] || 0;
  SAVE.recordCombos=ids=>{
    if(TEST) return;
    let changed=false;
    for(const id of ids){
      if(SAVE.comboStatus(id)) continue;
      (d.combos ||= {})[id]=1; changed=true;
    }
    if(changed) write();
  };
  SAVE.claimCombo=id=>{
    if(TEST || SAVE.comboStatus(id)!==1) return 0;
    d.combos[id]=2;
    d.chips+=SAVE.COMBO_REWARD;
    write();
    return SAVE.COMBO_REWARD;
  };
  SAVE.batch = fn => { hold++; try { return fn(); } finally { if (--hold === 0 && dirty){ dirty = false; write(); } } };
  SAVE.takePassBack = () => { if (TEST) return 0; rollPass(); const b = d.passBack || 0; if (b){ d.passBack = 0; write(); } return b; };   // 지난 시즌 보상을 칩으로 넣은 양 (한 번만 알려 주고 지운다)
  SAVE.boost = () => { rollPass(); return d.pass.gold ? 2 : 1; };   // 골드 패스 혜택: 판에서 얻는 칩·경험치 배수
  SAVE.pass = () => { rollPass(); const p = d.pass, tier = Math.min(PASS.tiers, Math.floor(p.pts / PASS.per));
    const ends = PASS.start + season() * PASS.len - NOW();
    const can = k => k <= tier && !p.f.includes(k), canG = k => p.gold && k <= tier && !p.g.includes(k);
    let open = 0; for (let k = 1; k <= tier; k++) open += (can(k) ? 1 : 0) + (canG(k) ? 1 : 0);
    return {s: p.s, pts: p.pts, tier, have: tier >= PASS.tiers ? PASS.per : p.pts % PASS.per, gold: !!p.gold, ends, open,
      got: (k, g) => (g ? p.g : p.f).includes(k), can: (k, g) => g ? canG(k) : can(k)}; };
  // 한 칸 받기. 돌려주는 것: {chips} 또는 {out: 상자 결과}
  SAVE.claimPass = (k, g, pool) => { const i = SAVE.pass(); if (!i.can(k, g)) return null; const r = g ? PASS.goldR(k) : PASS.free(k);
    if (r.box){ const out = SAVE.openBox(r.box, pool, 0); if (!out) return null; (g ? d.pass.g : d.pass.f).push(k); write(); return {out}; }
    (g ? d.pass.g : d.pass.f).push(k); d.chips += r.chips; write(); return {chips: r.chips}; };
  // ----- 앱 안 결제 (store.js · App.swift Store): 현금으로만. 칩 묶음 넷 + 이번 시즌 골드 패스 -----
  // 같은 거래(tid)는 두 번 주지 않는다. 골드 패스를 이미 가진 시즌에 또 들어오면 (드문 경우) 칩 3,000개로 준다
  SAVE.IAP = {"chips.s": {chips: 1000}, "chips.m": {chips: 5500, bonus: 10}, "chips.l": {chips: 12000, bonus: 20}, "chips.xl": {chips: 65000, bonus: 30}, "goldpass": {gold: 1}};
  // 환불은 스토어에서 확인된 누적 수량 기준이다. 이미 쓴 칩은 빚으로 만들지 않는다.
  function adjust(item,refund,revision) {
    if (item.gold){
      const owns=d.pass?.s===item.season && d.pass?.purchase===item.tid;
      if (owns) d.pass={...d.pass,gold:refund===0?1:0};
    } else {
      const wanted=Math.round(item.chips*refund/(item.quantity*100000));
      const delta=Math.max(-item.removed,Math.min(d.chips,wanted-item.target));
      d.chips-=delta;
      item.removed+=delta;
      item.target=wanted;
    }
    item.refund=refund;
    item.revision=revision;
  }
  function validUpdate(quantity,refund,revision){
    return Number.isSafeInteger(refund) && refund>=0 && refund<=quantity*100000 &&
      Number.isSafeInteger(revision) && revision>=0 && (!refund || revision>0);
  }
  SAVE.iapAdjust = change=>{
    if (!change || WEB || TEST || stale || hold || (window.__ANDROID && !window.__PLAY_BILLING)) return;
    const {tid,id,quantity,refund,revision}=change;
    const item=d.iapItems?.[tid];
    if (!item || item.tid!==tid || item.id!==id || quantity!==item.quantity ||
        !validUpdate(quantity,refund,revision) || revision<=item.revision) return;
    const before=d,next={...item};
    d={...d,iapItems:{...d.iapItems,[tid]:next},t:Math.max(Date.now(),(d.t||0)+1)};
    adjust(next,refund,revision);
    if (Number.isSafeInteger(d.chips) && persist(d)) return {refund:refund>0};
    d=before;return {retry:true};
  };
  SAVE.iapGrant = (tid, pid, quantity = 1, refund = 0, revision = 0) => {
    const prefix = "com.soontobemil.reelrebels.";
    const play = window.__ANDROID && window.__PLAY_BILLING === true;
    if (TEST || WEB || (window.__ANDROID && !play) || typeof pid !== "string" || !pid.startsWith(prefix) ||
        typeof tid !== "string" || !(play ? /^gp:[a-zA-Z0-9_-]{43}$/ : /^[1-9][0-9]{0,19}$/).test(tid) ||
        !Number.isSafeInteger(quantity) || quantity < 1 || (!play && quantity !== 1)) return null;
    const k = pid.slice(prefix.length);
    if (!Object.prototype.hasOwnProperty.call(SAVE.IAP, k)) return null;
    const p = SAVE.IAP[k], ids = paidIDs(d);
    if ((p.gold && quantity !== 1) || quantity>1000 || !validUpdate(quantity,refund,revision)) return null;
    if (hold || stale || !Number.isSafeInteger(d.chips) || d.chips < 0) return {retry:true};
    // 거래번호와 지급 내역을 한 번에 적는다. 재전송 시에도 앱 쪽 사본을 다시 건넨다.
    if (ids.includes(tid)){
      const current=d.iapItems?.[tid];
      if (current && (current.id!==pid || current.quantity!==quantity)) return null;
      const update=SAVE.iapAdjust({tid,id:pid,quantity,refund,revision});
      return update?.retry || !persist(d) ? {retry:true} : {dup:true};
    }
    const before = d;
    d = {...d, iap: [...ids, tid]};
    let r;
    if (p.gold){
      rollPass();
      if (d.pass.gold){ d.chips += PASS.gold; r = {chips: PASS.gold}; }
      else { d.pass = {...d.pass, gold:1,purchase:tid}; r = {gold:true}; }
    } else { const chips = p.chips * quantity; d.chips += chips; r = {chips}; }
    const item={id:pid,tid,quantity,gold:!!r.gold,season:d.pass?.s,chips:r.chips||0,target:0,removed:0};
    d.iapItems={...d.iapItems,[tid]:item};
    adjust(item,refund,revision);
    if(refund) r=item.gold || item.removed===item.chips ? {refunded:true} : {chips:item.chips-item.removed};
    d.t = Math.max(Date.now(), (before.t || 0) + 1);
    d.hw = Math.max(d.hw || 0, d.t);
    if (Number.isSafeInteger(d.chips) && persist(d)) return r;
    d = before;
    return {retry:true};
  };
  // ----- 판 티켓: 판을 시작할 때 1장. 30분마다 1장씩 차고 5장에서 멈춘다 -----
  SAVE.TIX = {max: 5, per: 30 * 60e3, refill: 200, prices: [200, 400, 800, 1600]};   // 채우기 값: 할 때마다 두 배, 네 번째부터는 그날 계속 1600 (횟수 제한 없음, 다음 날 200부터)
  SAVE.tix = () => { const {max, per} = SAVE.TIX, x = d.tix = d.tix || {n: max, t: 0}, now = NOW();
    if (x.n >= max || x.t > now) x.t = now;   // 가득이거나 폰 시계가 뒤로 갔으면 지금부터
    else { const k = Math.floor((now - x.t) / per); if (k > 0){ x.n = Math.min(max, x.n + k); x.t = x.n >= max ? now : x.t + k * per; write(); } }
    const used = d.tixBuy && !newDay(d.tixBuy.day, d.tixBuy.next) ? d.tixBuy.n : 0, price = SAVE.TIX.prices[Math.min(used, SAVE.TIX.prices.length - 1)];   // used: 오늘 채운 횟수. 값 표 끝을 넘으면 마지막 값 그대로
    const n = FREE() ? max : x.n;
    return {n, max, full: n >= max, next: n >= max ? 0 : per - (now - x.t), price, used}; };
  SAVE.useTix = () => { if (TEST || FREE()) return true; const i = SAVE.tix(); if (i.n < 1) return false; if (i.full) d.tix.t = NOW(); d.tix.n--; write(); return true; };
  SAVE.refillTix = () => { const i = SAVE.tix(); if (i.full || !has(i.price)) return false; pay(i.price); d.tix = {n: SAVE.TIX.max, t: NOW()}; d.tixBuy = {day: day(), next: nextMid(), n: i.used + 1}; write(); return true; };
  // ----- 별 (★0~3): Lv.10(MAX) 이 된 뒤 겹친 카드로 올린다. 별마다 피해 +25%. 카드 수는 등급마다 다르다 (SNEED) -----
  SAVE.STAR = {max: 3, cost: SNEED, per: PER.star};
  SAVE.star = id => Math.min(SAVE.STAR.max, d.star[id] || 0);
  SAVE.starNeed = id => SNEED[gr(id)][SAVE.star(id)] ?? 0;                      // 다음 별에 드는 카드 (★3 이면 0)
  SAVE.canStar = id => SAVE.owns(id) && SAVE.lv(id) >= MAX && SAVE.star(id) < SAVE.STAR.max && SAVE.cards(id) >= SAVE.starNeed(id);
  SAVE.starUp = id => { if (TEST || !SAVE.canStar(id)) return false; spend(id, SAVE.starNeed(id)); d.star[id] = SAVE.star(id) + 1; write(); return true; };
  // ----- 등급 세트: 한 등급의 영웅을 모두 가지면 그 등급 영웅 피해 +5% (자동 시험에선 없음) -----
  SAVE.SET = .05;
  SAVE.setOf = id => { const D = window.DATA?.symbols?.symbols; if (TEST || !D) return 0; const g = D.find(s => s.id === id)?.grade;
    return g && D.filter(s => s.grade === g).every(s => d.own.includes(s.id)) ? SAVE.SET : 0; };
  // 영웅 숙련은 외형만 해금한다. 일반·무한 전투의 정산에서 영웅별로 최대 세 번 인정한다.
  SAVE.MARKS=[0,3,9,21];
  SAVE.mastery=id=>{
    const max=SAVE.MARKS[3], pts=Math.max(0,Math.min(max,d.fame?.[id]||0));
    const rank=SAVE.MARKS.filter(n=>n<=pts).length-1;
    const choice=d.look?.[id], auto=choice==null;
    return {pts,rank,max,auto,next:SAVE.MARKS[rank+1]||max,worn:auto?rank:Math.min(choice,rank)};
  };
  SAVE.CROWN_CHIPS=40;
  SAVE.crownPaid=id=>Array.isArray(d.crownPaid) && d.crownPaid.includes(id);
  SAVE.claimCrown=id=>{
    if(TEST || stale || !syms().some(s=>s.id===id) || !SAVE.owns(id) ||
       SAVE.mastery(id).rank!==3 || SAVE.crownPaid(id))return 0;
    if(!Array.isArray(d.crownPaid))d.crownPaid=[];
    d.crownPaid.push(id);
    d.chips+=SAVE.CROWN_CHIPS;
    write();
    return SAVE.CROWN_CHIPS;
  };
  SAVE.look=(id,rank)=>{
    if(TEST || !SAVE.owns(id) || !syms().some(s=>s.id===id))return false;
    if(rank!==null && (!Number.isInteger(rank) || rank<0 || rank>SAVE.mastery(id).rank))return false;
    d.look=d.look||{};
    if(rank===null)delete d.look[id];else d.look[id]=rank;
    write();return true;
  };
  SAVE.applause=(hits,boss,awakeAt)=>{
    if(TEST || !(awakeAt>0))return [];
    const tally=[];
    for(const s of syms()){
      const id=s.id;
      if(!SAVE.owns(id))continue;
      const h=hits?.[id]||0, star=h>=awakeAt, focus=boss?.[id]>0;
      if(h<1 && !focus)continue;
      const prev=SAVE.mastery(id);
      const pts=Math.min(prev.max,prev.pts+(h>0?1:0)+(star?1:0)+(focus?1:0));
      if(pts===prev.pts)continue;
      (d.fame??={})[id]=pts;
      const rank=SAVE.mastery(id).rank;
      tally.push({id,pts,gain:pts-prev.pts,rank,promoted:rank>prev.rank});
    }
    if(tally.length)write();
    return tally;
  };
  // ----- 별 합계: 난이도 4개 (쉬움·보통·어려움·악마) × 6층 × 별 3 = 72 -----
  const MODES = ["easy", "normal", "hard", "devil"], FLS = [1, 2, 3, 4, 5, 6];
  // 일일 도전: 같은 날짜에 같은 층, 같은 레벨과 대여 명단. 이기면 하루 한 번 칩 (battle.html ?daily=1)
  SAVE.DCH = [
    {id: "fast", ko: "빠른 적", en: "Speed Rush", tx: "적이 30% 빨라요", tx_en: "Enemies move 30% faster", fx: {spd: 1.3}},
    {id: "tank", ko: "단단한 적", en: "Iron Chips", tx: "적 체력 1.5배 · 파도 보너스 토큰 3배", tx_en: "Enemies 1.5x HP · 3x wave bonus tokens", fx: {hp: 1.5, wb: 3}},
    {id: "horde", ko: "떼거리", en: "Swarm", tx: "적이 1.5배 많고 체력은 70%", tx_en: "1.5x enemies with 70% HP", fx: {cnt: 1.5, hp: .7}},
    {id: "rich", ko: "부자 출발", en: "High Roller", tx: "토큰 150개로 시작 · 당기기 +2", tx_en: "Start with 150 tokens · pulls cost +2", fx: {tok: 150, cost: 2}},
    {id: "troupe", ko: "합체 금지", en: "No Merging", tx: "합치기 불가 · 세 명이면 피해 2배", tx_en: "No merging · trios deal 2× damage", fx: {noMerge: true, trio: 2}},
    {id: "rookies", ko: "신인 무대", en: "Rookies Only", tx: "일반만 · 합체 금지 · 피해 8배", tx_en: "Commons only · no merges · 8× damage", fx: {common: true, noMerge: true, power: 8}}];
  SAVE.DCH_CHIPS = 250;
  const hash = s => { let h = [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); h = Math.imul(h ^ h >>> 13, 0x5bd1e995) >>> 0; return (h ^ h >>> 15) >>> 0; };   // 섞기: 날짜가 하루씩 바뀌어도 규칙이 순서대로 돌지 않게
  SAVE.dch = () => {
    const k=day(), h=hash("show2/"+k), x=d.dch||{};
    const n=new Date(NOW()), serial=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);
    const r=SAVE.DCH[serial%SAVE.DCH.length], all=syms();
    const grades=r.fx.common?["common"]:RID;
    const crew=grades.flatMap(grade=>all.filter(s=>s.grade===grade)
      .map(s=>({id:s.id,order:hash(k+"/"+s.id)})).sort((a,b)=>a.order-b.order)
      .slice(0,r.fx.common?7:3).map(s=>s.id));
    return {...r, day:k, seed:h, floor:1+hash("venue/"+k)%6, crew, level:2, mult:1+PER.lv,
      done:!newDay(x.last,x.next), open:SAVE.allCleared()>0 || SAVE.unlAll()};
  };
  SAVE.dchToday = k => day()===k;
  SAVE.dchWin = k => {
    if(TEST || !SAVE.dchToday(k) || (!SAVE.unlAll() && SAVE.allCleared()<1) || !newDay(d.dch?.last,d.dch?.next))return 0;
    d.dch={last:k,next:nextMid()}; write(); return SAVE.DCH_CHIPS;
  };
  // 무한 모드: 고른 난이도·층에서 파도 20 뒤에도 계속. 최고 파도를 "easy-3" 처럼 층마다 기록
  SAVE.inf = key => d.inf?.[key] || 0;
  SAVE.setInf = (key, w) => { if (TEST) return; d.inf = d.inf || {}; if (w > (d.inf[key] || 0)){ d.inf[key] = w; write(); } };
  SAVE.MODES = MODES; SAVE.STARS_MAX = MODES.length * FLS.length * 3;
  SAVE.allStars = () => MODES.reduce((a, m) => a + SAVE.stars(m), 0);
  SAVE.allCleared = () => MODES.reduce((a, m) => a + FLS.filter(n => SAVE.cleared(m, n)).length, 0);
  // ----- 주간 기록: 월요일 0시마다 처음부터. 판마다 주간 점수가 쌓이고 (이기면 40 × 단계 보정, 지면 넘긴 파도 × 보정), 점수 목표 셋에 칩 보상 -----
  // 서버가 없어서 다른 사람과의 순위는 아니다. 이번 주의 내 기록판 (승리 · 가장 높이 깬 층 · 가장 빠른 클리어) + 지난주 점수와 견주기
  // 주 번호는 현지 날짜로, 남은 시간은 다음 월요일 자정으로 계산한다. 일광 절약 시간 전환에도 자정을 지킨다.
  const weekIndex = () => {
    const t = new Date(NOW());
    return Math.floor((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2026,10,30)) / (7 * 864e5));
  };
  const weekLeft = w => Math.max(0,new Date(2026,10,30 + 7*(w+1)).getTime() - NOW());   // 2026-11-30 은 월요일
  // 보스 흥행전은 기존 주간 점수와 달리, 개인 누적 피해만 쓴다. 월요일에는 미수령분을 자동 정산한다.
  const bounty=[[50000,75],[500000,150],[2000000,300]];
  const rollWk = () => {
    const w=weekIndex(), old=d.wk;
    if(old && w<=old.w)return;
    const bank=bounty.reduce((n,[goal,chips],i)=>n+((old?.totalBoss||0)>=goal && !old?.bossPaid?.includes(i)?chips:0),0);
    d.wk={w,pts:0,wins:0,runs:0,top:0,fast:0,got:[],last:old?.w===w-1?old.pts:0,bank};
    if(bank && !TEST){d.chips+=bank;write();}
  };
  SAVE.bossSupply=w=>{
    const offset=((w+Math.floor(w/6))%3+3)%3;
    const split=[0,6,-6][offset];
    return Array.from({length:11},(_,i)=>10+Math.sign(5-i)*split);
  };
  SAVE.supplyText=(w,ko)=>{
    const a=SAVE.bossSupply(w);
    if(a[0]===10)return ko?"5초마다 토큰 +10":"+10 tokens every 5s";
    return ko?`5초마다 +${a[0]} · 30초 +10 · 이후 +${a[10]}`:`Every 5s +${a[0]} · 30s +10 · then +${a[10]}`;
  };
  SAVE.showdown=()=>{
    rollWk();
    const k=d.wk, total=k.totalBoss||0;
    const goals=bounty.map(([n,chips],i)=>({i,n,chips,done:total>=n,got:!!k.bossPaid?.includes(i)}));
    return {week:k.w,ends:weekLeft(k.w),floor:1+((k.w%6)+6)%6,total,goals,
      best:k.bossBest||0,tries:k.bossTries||0,bank:k.bank||0,open:d.runs>0};
  };
  SAVE.scoreBoss=(value,week=null)=>{
    if(TEST || !Number.isFinite(value) || value<0)return null;
    const x=SAVE.showdown(), timed=week!=null, scored=Math.floor(value);
    if(!x.open || (timed && week!==x.week))return null;
    if(!Number.isSafeInteger(x.total+scored))return null;
    d.wk.totalBoss=x.total+scored;
    if(timed){
      d.wk.bossBest=Math.max(x.best,scored);
      d.wk.bossTries=x.tries+1;
    }
    write();
    return {scored,prev:x.total,record:timed && scored>x.best,after:SAVE.showdown()};
  };
  SAVE.takeBoss=(week,i)=>{
    if(TEST || !Number.isInteger(i))return 0;
    const x=SAVE.showdown(), g=x.goals[i];
    if(x.week!==week || !g?.done || g.got)return 0;
    (d.wk.bossPaid??=[]).push(i);
    d.chips+=g.chips;write();return g.chips;
  };
  SAVE.WEEK = {goals: [[300, 100], [1000, 250], [2500, 600]]};          // [주간 점수, 칩]
  SAVE.week = () => { rollWk(); const k = d.wk; return {...k, ends: weekLeft(k.w), goals: SAVE.WEEK.goals.map(([n, chips], i) => ({i, n, chips, done: k.pts >= n, got: k.got.includes(i)}))}; };
  // 판이 끝날 때 (battle.html pay). st = 단계 번호 1~24 (쉬움 1층 = 1 … 악마 B6 = 24). 돌려주는 것: 이번 판 주간 점수
  SAVE.weekRun = (mode, floor, wave, won, sec) => { if (TEST) return 0; rollWk(); const k = d.wk, st = MODES.indexOf(mode) * 6 + floor, pts = Math.round((won ? 40 : wave) * (1 + .15 * (st - 1)));
    k.pts += pts; k.runs++; if (won){ k.wins++; if (st > k.top) k.top = st; if (!k.fast || sec < k.fast) k.fast = Math.round(sec); } write();
    gc("weekly", k.pts); gc("stars", SAVE.allStars()); gc("wins", d.wins); return pts; };
  SAVE.claimWeek = i => { rollWk(); const g = SAVE.WEEK.goals[i]; if (!g || d.wk.pts < g[0] || d.wk.got.includes(i)) return 0; d.wk.got.push(i); d.chips += g[1]; write(); return g[1]; };
  SAVE.weekOpen = () => SAVE.week().goals.filter(g => g.done && !g.got).length;
  // ----- 이번 주 미션 (월요일 0시마다 새로): 이번 주에 쌓인 수 = 지금까지의 합 - 주가 시작할 때 적어 둔 합 -----
  SAVE.WMIS = [{id: "wins", ko: "판 5번 이기기", en: "Win 5 runs", n: 5, chips: 150}, {id: "merges", ko: "영웅 합치기 60번", en: "Merge heroes 60 times", n: 60, chips: 150},
    {id: "kills", ko: "적 2,000마리 잡기", en: "Defeat 2,000 enemies", n: 2000, chips: 200}, {id: "boxes", ko: "럭키박스 10번 열기", en: "Open 10 Lucky Boxes", n: 10, chips: 150},
    {id: "all", ko: "기본 미션 4개 완료", en: "Finish all 4 regular missions", n: 4, chips: 400}];
  const tot = () => ({wins: d.wins, merges: d.merges || 0, kills: d.kills || 0, boxes: d.boxes || 0});
  // 주가 바뀐 뒤 처음 쌓이는 판·상자보다 먼저 불러야 그 수가 새 주에 들어간다 (endRun·addStats·openBox 가 먼저 부른다). 시간대를 바꿔 주 번호가 줄면 그대로 둔다
  const rollWmis = () => { const w = weekIndex(); if (!d.wmis || w > d.wmis.w) d.wmis = {w, base: tot(), got: []}; };
  SAVE.wmis = () => {
    rollWmis(); const t = tot(), x = d.wmis;
    const main = SAVE.WMIS.slice(0,4).map(m => {
      const v = Math.max(0,t[m.id] - (x.base[m.id] || 0));
      if (m.id !== "boxes") return mission(m,v,x.got);
      // 기존 상자 진행도와 수령 표시를 그대로 두고, 전투만으로도 같은 보상을 받을 수 있게 한다.
      const bosses = x.bosses || 0;
      return mission({...m,ko:"보스 10마리 또는 상자 10개",en:"10 bosses or 10 boxes",art:"bar",
        alternatives:[Math.min(10,bosses),Math.min(10,v)]},Math.max(v,bosses),x.got);
    });
    const all = mission(SAVE.WMIS[4],main.filter(m=>m.done).length,x.got);
    const extra = mission({id:"ults",ko:"궁극기 7번 발동하기",en:"Use 7 ultimates",n:7,art:"seven",chips:80,bonus:true},x.ults,x.got);
    const awakens=mission({id:"awakens",ko:"영웅 각성 10회 · 한 판에 같은 영웅 30회 공격",en:"Awaken 10 heroes · 30 attacks per hero in a run",n:10,art:"cherry",chips:80,bonus:true},x.awakens,x.got);
    return [...main,all,extra,awakens];
  };
  SAVE.wmisEnds = () => { rollWmis(); return weekLeft(d.wmis.w); };
  SAVE.claimWmis = id => { const m = SAVE.wmis().find(x => x.id === id); if (!m || !m.done || m.got) return 0; d.chips += m.chips; d.wmis.got.push(id); write(); return m.chips; };
  // ----- 홈 단추 단계별 열림 (unlock.js): 이미 소개한 단추 목록. 예전부터 하던 사람(판 수가 있음)은 모두 소개한 걸로 친다 -----
  const unl = () => { if (!d.unl){ d.unl = d.runs > 0 ? ["*"] : []; write(); } return d.unl; };   // 처음 한 번 정해서 바로 적어 둔다 ("*" = 예전부터 하던 사람: 전부 열림)
  SAVE.unlAll = () => TEST || unl().includes("*");
  SAVE.freshUnlock = ids => TEST || unl().includes("*") ? [] : ids.filter(id => !d.unl.includes(id));   // 아직 소개 안 한 것
  SAVE.markUnlock = ids => { if (TEST) return; const u = unl(); ids.forEach(id => { if (!u.includes(id)) u.push(id); }); write(); };
  // ----- 처음 안내(튜토리얼): 첫 판에서 한 번. 끝나거나 건너뛰면 tut = 1. 그 뒤 홈에서 첫 럭키박스 공짜 한 번 (fbox) -----
  // 전투와 티켓은 같은 저장본에 쓴다. 안내가 끝나도 정산 전에는 첫 판을 소진하지 않는다.
  SAVE.tutOn = () => !TEST && !d.tut;
  SAVE.firstPending = () => !TEST && !!d.firstBattle && !d.runs;
  SAVE.battle = () => {
    const b=d.battle;
    if(TEST || !b || b.v!==1 || b.runs!==d.runs || (b.daily && (b.daily!==day() || b.deal?.v!==2 || b.deal.seed!==hash("show2/"+b.daily)))) return null;
    if(!["easy","normal","hard","devil"].includes(b.mode) || !Number.isInteger(b.floor) || b.floor<1 || b.floor>6 ||
       !Number.isInteger(b.wave) || b.wave<1 || b.wave>(b.endless?200:20) || !Array.isArray(b.board) || b.board.length!==18) return null;
    return b;
  };
  SAVE.battleURL = b => b.daily ? "battle.html?daily=1" :
    `battle.html?mode=${b.mode}&floor=${b.floor}${b.endless?"&endless=1":""}`;
  SAVE.saveBattle = record => {
    if(TEST || (record.daily && record.daily!==day())) return;
    d.battle={...record, v:1, runs:d.runs, daily:record.daily ? day() : ""};
    write();
  };
  SAVE.closeBattle = () => {
    if(TEST) return;
    delete d.battle; delete d.firstBattle; write();
  };
  SAVE.tutDone = (inPlay=false) => { if (TEST || d.tut) return; if(inPlay && !d.runs) d.firstBattle=1; d.tut = 1; delete d.tutForce; write(); };
  // 첫 선물의 등급은 그대로 추첨하고, 동의한 경우에만 해당 등급의 첫 영웅을 지정한다.
  SAVE.debutHero = () => d.debut && d.firstHero && SAVE.inTeam(d.firstHero) ? d.firstHero : null;
  SAVE.debutChoice = id => !!id && d.firstHero===id && !d.debutUsed && SAVE.owns(id);
  SAVE.debut = (id,on) => {
    if(!SAVE.debutChoice(id) || (on && !SAVE.inTeam(id))) return false;
    d.debut=!!on;write();return true;
  };
  SAVE.debutDone = id => {
    if(!id || d.firstHero!==id || !d.debut) return;
    delete d.debut;d.debutUsed=true;write();
  };
  SAVE.firstBoxReady = () => !TEST && !!d.tut && !d.fbox && !SAVE.firstPending();
  SAVE.claimFirstBox = pool => SAVE.batch(() => {
    if (!SAVE.firstBoxReady()) return null;
    const out = SAVE.openBox(1, pool, 0);
    if (out){ d.fbox = 1; if(out[0]?.fresh)d.firstHero=out[0].id; write(); }
    return out;
  });
  // ----- 업적: 한 번 받는 칩 보상. v = 지금 값, n = 목표 -----
  const anyClear = n => MODES.some(m => SAVE.cleared(m, n));
  SAVE.ACH = [
    {id: "win1", ko: "첫 승리", en: "First win", n: 1, chips: 50, v: () => d.wins},
    {id: "fl3", ko: "3층 깨기", en: "Clear 3F", n: 1, chips: 100, v: () => +anyClear(3)},
    {id: "fl6", ko: "6층 더 하우스 쓰러뜨리기", en: "Beat The House on 6F", n: 1, chips: 300, v: () => +anyClear(6)},
    {id: "star3", ko: "한 층에서 별 3개", en: "3 stars on one floor", n: 1, chips: 100, v: () => +MODES.some(m => FLS.some(f => SAVE.fl(m, f).s.every(Boolean)))},
    {id: "stars18", ko: "별 18개 모으기", en: "Collect 18 stars", n: 18, chips: 200, v: () => SAVE.allStars()},
    {id: "own10", ko: "영웅 10명 모으기", en: "Own 10 heroes", n: 10, chips: 150, v: () => d.own.length},
    {id: "own15", ko: "영웅 20명 모으기", en: "Own 20 heroes", n: 20, chips: 300, v: () => d.own.length},
    {id: "own35", ko: "영웅 모두 모으기", en: "Own every hero", get n(){ return syms().length || 35; }, chips: 1000, v: () => d.own.length},
    {id: "box10", ko: "럭키박스 10번 열기", en: "Open 10 Lucky Boxes", n: 10, chips: 50, v: () => d.boxes},
    {id: "box50", ko: "럭키박스 50번 열기", en: "Open 50 Lucky Boxes", n: 50, chips: 200, v: () => d.boxes},
    {id: "merge500", ko: "영웅 합치기 500번", en: "Merge heroes 500 times", n: 500, chips: 200, v: () => d.merges},
    {id: "kill5k", ko: "적 5,000마리 잡기", en: "Defeat 5,000 enemies", n: 5000, chips: 200, v: () => d.kills},
    {id: "plv10", ko: "플레이어 레벨 10", en: "Reach player Lv.10", n: 10, chips: 200, v: () => SAVE.xp.lv},
    {id: "hlv10", ko: "영웅 하나 레벨 10 (최대)", en: "Max a hero to Lv.10", n: 1, chips: 150, v: () => +Object.values(d.lv).some(l => l >= MAX)},
    {id: "hstar3", ko: "영웅 하나 ★3", en: "Get a hero to ★3", n: 1, chips: 300, v: () => +Object.values(d.star).some(k => k >= SAVE.STAR.max)},
  ];
  // 장기 목표의 보상 ID는 업적과 공유한다. 두 화면 중 어디서 받아도 한 번만 지급한다.
  const paths = [
    ["pairs","짝 효과를 쓴 판","Runs with a duo","clover", [3,15,50], () => d.duos || 0],
    ["boss","보스 처치","Bosses defeated","bar",[5,25,100], () => d.bosses || 0],
    ["cast","궁극기 발동","Ultimates used","seven",[5,50,200], () => d.ults || 0],
    ["stars","모은 별","Stars collected","star",[12,36,72], () => SAVE.allStars()],
    ["clear","승리한 판","Runs won","crown",[5,30,100], () => d.wins]
  ];
  paths.forEach(([key,ko,en,art,goals,v])=>goals.forEach((n,i)=>{
    SAVE.ACH.push({id:"path_"+key+"_"+n,path:key,step:i+1,art,ko:ko+" · "+(i+1)+"단계",en:en+" · "+(i+1),n,chips:[40,100,250][i],v});
  }));
  SAVE.paths = () => SAVE.ACH.filter(a=>a.path).map(a=>mission(a,a.v(),d.ach));
  SAVE.missionCount = () => [...SAVE.mis(),...SAVE.wmis(),...SAVE.paths()].filter(m=>m.done && !m.got).length;
  SAVE.ach = () => SAVE.ACH.map(a => { const v = a.v() || 0; return {...a, have: Math.min(a.n, v), done: v >= a.n, got: d.ach.includes(a.id)}; });
  SAVE.achOpen = () => SAVE.ach().filter(a => a.done && !a.got).length;        // 받을 수 있는 업적 수 (배지)
  SAVE.claimAch = id => { const a = SAVE.ach().find(x => x.id === id); if (TEST || !a || !a.done || a.got) return 0; d.chips += a.chips; d.ach.push(id); write(); return a.chips; };
  // ----- 관리자(시험용): admin.js 가 쓴다. 숫자를 바로 고친다 -----
  SAVE.admin = {
    chips: n => { d.chips = Math.max(0, d.chips + n); write(); },
    tix: n => { d.tix = {n: Math.max(0, n), t: NOW()}; write(); },
    own: ids => { ids.forEach(id => { if (!d.own.includes(id)) d.own.push(id); }); write(); },
    cards: (ids, n) => { ids.forEach(id => { if (d.own.includes(id)) d.cards[id] = Math.max(0, (d.cards[id] || 0) + n); }); if (n < 0){ d.gc = {}; d.sh = 0; } write(); },   // 0장으로: 공용 카드·조각도 비움
    lv: (ids, n) => { ids.forEach(id => { if (d.own.includes(id)) d.lv[id] = Math.max(1, Math.min(MAX, n)); }); write(); },
    star: (ids, n) => { ids.forEach(id => { if (d.own.includes(id)) d.star[id] = Math.max(0, Math.min(3, n)); }); write(); },
    floors: (mode, upto) => { d.fl[mode] = d.fl[mode] || {}; for (let n = 1; n <= 6; n++){ if (n <= upto) d.fl[mode][n] = {s: [1, 1, 1], best: 20}; else delete d.fl[mode][n]; } d.fsel[mode] = Math.min(6, upto + 1); if (!SAVE.modeOpen(d.mode)) d.mode = "easy"; write(); },   // 고른 난이도가 잠기면 (층 기록 지우기) 쉬움으로
    gold: () => { rollPass(); d.pass.gold = d.pass.gold ? 0 : 1; write(); },                      // 시험: 이번 시즌 골드 패스 켜고 끄기
    xp: n => { d.xp += n; rollPass(); d.pass.pts += n; write(); },
    pity: n => { d.pity = n; write(); },
    days: () => { d.daily.last = d.daily.last ? day(-1) : ""; d.daily.next = 0; delete d.tixBuy;   // 어제 받은 걸로: 연속 출석이 이어져 2~7일째 선물도 볼 수 있다. 티켓 채우기 횟수도 새로
       d.offer = ""; d.offerNext = 0; d.mis.day = ""; d.mis.next = 0; d.dch = {}; write(); },                 // 하루 지난 걸로 (매일 선물·미션·특가 다시)
    jar: () => { d.jar = NOW() - SAVE.JAR.cap * SAVE.JAR.per; write(); },                 // 저금통 가득
    tut: () => { delete d.battle; delete d.firstBattle; d.tut = 0; d.fbox = 0; d.tutForce = 1; write(); },   // tutForce: 판을 해 본 기록이어도 다음 판에 처음 안내가 뜨게                                            // 처음 안내·첫 상자 다시
    reset: () => { const pref = d.pref; d = blank(); d.pref = pref; d.wipe = 1; write(); },   // wipe: 앱이 iCloud 사본도 빈 기록으로 덮게 (안 그러면 예전 기록이 되살아난다)
    dump: () => JSON.parse(JSON.stringify(d)),
  };
  window.SAVE = SAVE;
})();
