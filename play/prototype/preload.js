// 그림·음악 미리 불러오기. 로딩 화면(loader.js)과 전투 시작 카드(battle.html)가 같이 쓴다.
// PRE.load(목록, 진행 알림) → 다 되면 풀리는 Promise. 그림은 받아서 미리 풀어 두고(decode), 음악은 바로 틀 수 있을 만큼 받는다.
// 한 파일이 4초 넘게 걸리면 기다리지 않고 넘어간다 (화면이 멈춰 있지 않게).
window.PRE = (() => {
  const keep = new Map();   // 풀어 둔 그림을 붙잡아 둔다 (놓으면 브라우저가 버리고 다시 푼다)
  const one = src => keep.get(src) || keep.set(src, new Promise(done => {
    const t = setTimeout(done, 4000), ok = () => { clearTimeout(t); done(); };
    if (/\.(m4a|mp3|ogg)$/.test(src)){ const a = new Audio(); a.preload = "auto"; a.addEventListener("canplaythrough", ok, {once: true}); a.addEventListener("error", ok, {once: true}); a.src = src; a.load(); one.au.push(a); return; }
    const im = new Image(); im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(ok); im.onerror = ok; im.src = src; one.im.set(src,im);
  })).get(src);
  one.im = new Map(); one.au = [];
  // 한 번에 6개씩 (폰에서 한꺼번에 풀면 화면이 버벅인다)
  function load(list, onProg, width=6){
    const all = [...new Set(list.filter(Boolean))]; let n = 0, i = 0;
    const tell = () => { try { onProg?.(all.length ? n / all.length : 1, n, all.length); } catch (e) {} };
    return new Promise(res => {
      if (!all.length){ tell(); return res(); }
      const next = () => { if (i >= all.length) return; one(all[i++]).then(() => { n++; tell(); if (n >= all.length) res(); else next(); }); };
      for (let k = 0; k < Math.min(width,all.length); k++) next();
    });
  }
  const R = "../mockups/rubberhose/", small = a => a.startsWith("art/") ? a : a.startsWith("cut/") && a.endsWith(".png") ? "art/reels/" + a.slice(4,-4) + ".webp" : R+a, big = a => R + a;
  // 홈에서 쓰는 것: 영웅 작은 그림 전부, 상자·난이도 그림, 홈 음악
  const home = D => [...D.symbols.symbols.map(s => small(s.art)), big("cut/lucky_C_1.png"), "luckybox.png", "luckybox_open.png", ...["easy", "normal", "hard", "devil"].map(m => big(`cut/em_${m}_1.png`)), "music/lr_marquee.m4a"];
  // 전투에서 쓰는 것: 영웅·적·보스 작은 그림, 이 층 음악
  const atlas = devil => "art/" + (devil ? "devil" : "tower") + ".webp";
  const battle = (D, music = [], devil = false) => [atlas(devil), ...D.symbols.symbols.map(s => small(s.art)), ...D.enemies.enemies.map(e => Mob.sheet(e.id)), Mob.sheet("pip"), small(D.enemies.enemies[0].art), ...D.enemies.bosses.map(b => b.art && small(b.art)),
    ...["cut/lucky_C_1.png", "cut/rh_chips_1.png"].map(small), ...music];
  const mural = (floor, devil) => `<span class="lr-mural" aria-hidden="true" data-floor="${floor}" data-set="${devil?"devil":"tower"}" style="background-image:url('${atlas(devil)}')"></span>`;
  function image(src){ one(src); return one.im.get(src); }
  // 첫 안내는 무대, 출전 영웅과 연습 상대만 기다린다. 나머지는 플레이하면서 순차적으로 준비한다.
  const lesson = D => [small("cut/rh_cherry_1.png"), small("cut/rh_bell_3.png"), small("cut/rh_clover_1.png"),
    "art/move-chip_red.webp", atlas(false), ...D.symbols.symbols.filter(h=>SAVE.inTeam(h.id)).map(h=>small(h.art))];
  const scripts = new Set();
  function audioPack(file){
    if(scripts.has(file))return;
    scripts.add(file);
    const script=document.createElement("script");
    script.src=file+".js";script.async=true;script.fetchPriority="low";
    script.onerror=()=>scripts.delete(file);
    document.head.appendChild(script);
  }
  return {load, home, battle, lesson, audioPack, small, big, mural, image};
})();
