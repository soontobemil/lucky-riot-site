// 처음 켤 때 로딩 화면 (home.html 맨 끝에서 불러온다). 스스로 CSS와 화면을 만든다.
// 극장 커튼 앞에서 릴 세 개가 돌다가, 다 불러오면 하나씩 7-7-7 로 멈추고 → JACKPOT! → 커튼이 열리며 동그라미(아이리스)로 홈이 보인다.
// 앱을 켠 뒤 처음 한 번만 (전투에서 HOME 으로 돌아올 땐 안 나온다). home.html?load 로 열면 매번 나온다.
(() => {
  let seen = false; try { seen = sessionStorage.rr_loaded; sessionStorage.rr_loaded = 1; } catch (e) {}
  if ((seen || /from=battle/.test(location.search)) && !/load/.test(location.search)) return;

  const ART = n => `../mockups/rubberhose/cut/${n}.png`;
  const SYM = ["rh_cherry_1", "rh_lemon_1", "rh_bell_3", "rh_clover_1", "rh_diamond_1", "rh_bar_1", "rh_seven_3"], SEVEN = 6;
  const CH = 170, L = SYM.length * CH;                 // 칸 높이, 한 바퀴 길이 (무대 단위)
  const T = window.L || ((ko) => ko);   // 언어 (아래 L 은 릴 길이라서 이름이 다르다)
  const MSG = T(["릴에 기름칠하는 중…", "칩 세는 중…", "세븐이 대포 닦는 중…", "딜러 깨우는 중…", "체리 광내는 중…", "행운 충전 중…", "커튼 뒤에서 준비 중…"],
    ["Oiling the reels…", "Counting chips…", "Seven is polishing his cannon…", "Waking up the dealer…", "Shining the cherries…", "Charging up luck…", "Getting ready backstage…"]);
  const DONE = T("다 됐어요! 잭팟 가즈아!", "All set! Let's hit the jackpot!");
  const KO = T(" ko", ""), LD = p => T(`불러오는 중 ${p}%`, `LOADING ${p}%`);   // KO: 한국어면 .ko (Jua, Lilita·Shrikhand 에는 한글이 없다)
  const COIN = `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#e0a83c" stroke="#1d1712" stroke-width="5"/><circle cx="32" cy="32" r="16" fill="none" stroke="#1d1712" stroke-width="4" stroke-dasharray="6 5"/><circle cx="24" cy="24" r="5" fill="#f6d27c"/></svg>`;

  const css = `
#load{position:fixed;inset:0;z-index:999;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,#5c2420 0,#4a1c1c 45%,#2a0f0f 100%);
  font-family:Jua,sans-serif;-webkit-user-select:none;user-select:none;touch-action:none}
#load .rays{position:absolute;left:50%;top:44%;width:240vmax;height:240vmax;margin:-120vmax 0 0 -120vmax;border-radius:50%;
  background:repeating-conic-gradient(rgba(246,210,124,.12) 0 8deg,transparent 8deg 16deg);animation:lspin 40s linear infinite;
  -webkit-mask:radial-gradient(circle,#000 0 20%,transparent 55%);mask:radial-gradient(circle,#000 0 20%,transparent 55%)}
#load .stripes{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,.09) 0 3px,transparent 3px 44px)}
@keyframes lspin{to{transform:rotate(360deg)}}
/* 커튼 */
#load .curt{position:absolute;top:0;bottom:0;width:clamp(22px,7vw,140px);z-index:3;transition:transform .9s cubic-bezier(.6,0,.3,1);
  background:linear-gradient(90deg,rgba(0,0,0,.35),transparent 30%,transparent 70%,rgba(0,0,0,.35)),
  repeating-linear-gradient(90deg,#7a1616 0,#b03d2c 14px,#d0553f 20px,#b03d2c 26px,#7a1616 40px);border:0 solid #1d1712}
#load .curt.l{left:0;border-right-width:5px;border-radius:0 0 60% 0/0 0 18% 0}
#load .curt.r{right:0;border-left-width:5px;border-radius:0 0 0 60%/0 0 0 18%}
#load .curt::after{content:"";position:absolute;top:52%;width:120%;height:26px;background:#e0a83c;border:4px solid #1d1712;border-radius:13px;box-shadow:0 4px 0 #1d1712}
#load .curt.l::after{right:-12%;transform:rotate(-8deg)} #load .curt.r::after{left:-12%;transform:rotate(8deg)}
#load .val{position:absolute;left:-4%;right:-4%;top:0;height:max(9vh,calc(env(safe-area-inset-top) + 44px));z-index:4;transition:transform .9s cubic-bezier(.6,0,.3,1);
  background:repeating-linear-gradient(90deg,#8f1d1d 0,#b03d2c 22px,#8f1d1d 44px);border-bottom:5px solid #1d1712;
  -webkit-mask:radial-gradient(circle at 50% 0,#000 calc(100% - 1px),transparent) bottom/44px 40px repeat-x,linear-gradient(#000,#000) top/100% calc(100% - 20px) no-repeat;
  mask:radial-gradient(circle at 50% 0,#000 calc(100% - 1px),transparent) bottom/44px 40px repeat-x,linear-gradient(#000,#000) top/100% calc(100% - 20px) no-repeat}
#load.ld-open .curt.l{transform:translateX(-105%)} #load.ld-open .curt.r{transform:translateX(105%)} #load.ld-open .val{transform:translateY(-105%)}
/* 무대: 720×1280 으로 그려서 화면에 맞춘다 */
#lstage{position:absolute;left:50%;top:50%;width:720px;height:1280px;z-index:2}
#lstage .sh{font-family:'Lilita One',sans-serif;font-weight:400;line-height:1;-webkit-text-stroke:var(--sw,8px) #1d1712;paint-order:stroke}
#ltitle{position:absolute;left:0;right:0;top:150px;display:flex;flex-direction:column;align-items:center;opacity:0}
#ltitle .a{font-size:62px;color:#f6d27c;--sw:7px;transform:rotate(-5deg) translateX(-112px);margin-bottom:-18px;text-shadow:0 6px 0 #1d1712}
#ltitle .b{font-size:150px;color:#fbf4e4;--sw:9px;text-shadow:0 9px 0 #1d1712,0 0 30px rgba(246,210,124,.35)}
#load.ld-f #ltitle{opacity:1;animation:ldrop .8s cubic-bezier(.3,1.5,.5,1) both}
@keyframes ldrop{0%{transform:translateY(-260px) scale(.6,1.3)}60%{transform:translateY(0) scale(1.15,.82)}80%{transform:scale(.95,1.06)}100%{transform:none}}
/* 간판 + 릴 */
#lsign{position:absolute;left:80px;width:560px;top:430px;height:300px;background:#b03d2c;border:7px solid #1d1712;border-radius:34px;box-shadow:0 12px 0 #1d1712}
#lsign .bulbs i{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:#6b3a1e;border:3px solid #1d1712;animation:lbulb .9s steps(1) infinite}
@keyframes lbulb{0%{background:#fff3c4;box-shadow:0 0 14px #f6d27c}50%{background:#6b3a1e;box-shadow:none}}
#load.ld-win #lsign .bulbs i{animation:lbulb .18s steps(1) infinite}
#lwin{position:absolute;left:28px;right:28px;top:40px;bottom:40px;background:#fbf4e4;border:6px solid #1d1712;border-radius:18px;display:flex;gap:10px;padding:10px;overflow:hidden}
.lreel{flex:1;position:relative;overflow:hidden;border:5px solid #1d1712;border-radius:12px;background:linear-gradient(#e7dcc4,#fffaf0 30%,#fffaf0 70%,#e7dcc4)}
.lreel::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(29,23,18,.35),transparent 22%,transparent 78%,rgba(29,23,18,.35))}
.lstrip{position:absolute;left:0;right:0;top:4px;will-change:transform}
.lstrip.blur{filter:blur(2.4px)}
.lstrip div{height:${CH}px;display:flex;align-items:center;justify-content:center}
.lstrip img{width:86%;height:${CH - 26}px;object-fit:contain}
#lwin .line{position:absolute;left:0;right:0;top:50%;height:6px;margin-top:-3px;background:rgba(224,168,60,.0);pointer-events:none;transition:background .2s}
#load.ld-win #lwin .line{background:rgba(224,168,60,.85);box-shadow:0 0 14px #f6d27c}
.lreel.hit{animation:lhit .35s ease-out}
@keyframes lhit{30%{transform:translateY(8px)}}
/* 진행: 전구 줄 */
#lprog{position:absolute;left:110px;right:110px;top:790px;display:flex;justify-content:space-between;align-items:center}
#lprog i{width:30px;height:30px;border-radius:50%;background:#3a1515;border:4px solid #1d1712;transition:background .15s,box-shadow .15s,transform .15s}
#lprog i.on{background:#f6d27c;box-shadow:0 0 16px #f6d27c;transform:scale(1.12)}
#lpct{position:absolute;left:0;right:0;top:842px;text-align:center;font-family:'Lilita One',sans-serif;font-size:26px;letter-spacing:3px;color:#f6d27c;opacity:0}
#lmsg{position:absolute;left:0;right:0;top:880px;z-index:3;text-align:center;font-size:32px;color:#fbf4e4;-webkit-text-stroke:6px #1d1712;paint-order:stroke;opacity:0;transition:opacity .2s}   /* 마스코트보다 위에, 테두리로 또렷하게 */
#load.ld-f #lpct,#load.ld-f #lmsg{opacity:1}
#lprog{transition:opacity .2s}
#load.ld-win :is(#lprog,#lpct,#lmsg){opacity:0!important}
#lmsg.swap{opacity:0!important}
/* 마스코트 */
#lmas{position:absolute;left:215px;top:944px;width:290px;transform-origin:50% 100%;animation:lhop .62s ease-in-out infinite}
@keyframes lhop{0%,100%{transform:translateY(0) scale(1.04,.96)}50%{transform:translateY(-22px) scale(.97,1.04)}}
#load.ld-win #lmas{animation:ljump .5s cubic-bezier(.3,1.6,.5,1) 2}
@keyframes ljump{0%{transform:scale(1.15,.85)}50%{transform:translateY(-46px) rotate(-6deg) scale(.95,1.08)}100%{transform:none}}
/* 잭팟 */
#ljp{position:absolute;left:0;right:0;top:752px;text-align:center;font-size:100px;color:#f6d27c;--sw:10px;opacity:0;z-index:5;text-shadow:0 8px 0 #1d1712,0 0 40px #f6d27c}
#load.ld-win #ljp{opacity:1;animation:lstamp .5s cubic-bezier(.3,1.7,.5,1) both}
@keyframes lstamp{0%{transform:scale(3) rotate(-14deg);opacity:0}100%{transform:scale(1) rotate(-6deg);opacity:1}}
#load .coin{position:absolute;width:64px;height:64px;z-index:6;pointer-events:none}
#load .ring{position:absolute;z-index:9;border-radius:50%;border:16px solid #1d1712;pointer-events:none;display:none}
#ltap{position:absolute;left:0;right:0;top:1222px;text-align:center;color:rgba(251,244,228,.85);font-size:24px;z-index:5;-webkit-text-stroke:5px #1d1712;paint-order:stroke;opacity:0;transition:opacity .4s}
#load.ld-ready #ltap{opacity:1}
/* ===== 카지노 스타일 덧칠 (홈 화면들과 맞춤): 빨간 간판 · 금테 검은 릴 창 · 칩 진행 줄 · 금테 펠트 탁자 ===== */
#lsign{background:radial-gradient(ellipse at 50% 10%,#d65a42,#9a2e24 55%,#5e1812);box-shadow:inset 0 0 0 5px #c9a23a,0 12px 0 #1d1712}
#lwin{background:linear-gradient(#3e2c1f,#1d1712);box-shadow:inset 0 0 0 3px #c9a23a}
.lreel{box-shadow:0 0 0 3px #c9a23a}
#lprog i{width:34px;height:34px;border:4px solid #1d1712;background:radial-gradient(circle,#2a1410 0 40%,transparent 42%),repeating-conic-gradient(#4a2a20 0 30deg,#2a1410 30deg 45deg)}   /* 진행: 칩 12개 (안 찬 칩 = 어두운 칩) */
#lprog i.on{background:radial-gradient(circle,#fbf4e4 0 40%,transparent 42%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);box-shadow:0 0 16px #f6d27c}   /* 찬 칩 = 금빛 칩 */
#lpct{left:50%;right:auto;transform:translateX(-50%);padding:6px 22px 4px;border-radius:999px;background:linear-gradient(#3e2c1f,#1d1712);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 4px 0 #1d1712;white-space:nowrap;top:834px}   /* LOADING %: 금테 검은 알약 */
#lmsg{top:892px}
#load .ko{font-family:Jua,sans-serif!important;letter-spacing:0!important}
#ltable{position:absolute;left:70px;right:70px;top:1115px;height:150px;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#4f8a58,#2b4a31 75%);box-shadow:inset 0 0 0 6px #c9a23a,inset 0 0 0 11px #1d1712,0 10px 0 #1d1712}   /* 마스코트가 선 금테 펠트 탁자 */
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const strip = () => `<div class="lstrip">${[...SYM, ...SYM].map(n => `<div><img src="${ART(n)}" alt=""></div>`).join("")}</div>`;
  const bulbs = (() => {   // 간판 둘레에 전구 22개
    const W = 546, H = 286, pts = []; const per = 2 * (W + H), n = 22;
    for (let k = 0; k < n; k++){ let d = k * per / n, x, y;
      if (d < W){ x = d; y = 0; } else if ((d -= W) < H){ x = W; y = d; } else if ((d -= H) < W){ x = W - d; y = H; } else { d -= W; x = 0; y = H - d; }
      pts.push(`<i style="left:${x}px;top:${y}px;animation-delay:${-(k % 2) * .45}s"></i>`); }
    return pts.join("");
  })();
  const L_ = document.createElement("div"); L_.id = "load";
  L_.innerHTML = `<div class="rays"></div><div class="stripes"></div>
    <div id="lstage">
      <div id="ltitle"><span class="sh a${KO}">${T("럭키", "Lucky")}</span><span class="sh b${KO}">${T("라이엇", "RIOT")}</span></div>
      <div id="lsign"><div class="bulbs" style="position:absolute;left:0;top:0">${bulbs}</div>
        <div id="lwin"><div class="lreel">${strip()}</div><div class="lreel">${strip()}</div><div class="lreel">${strip()}</div><div class="line"></div></div></div>
      <div id="ljp" class="sh${KO}">${T("잭팟!", "JACKPOT!")}</div>
      <div id="lprog">${"<i></i>".repeat(12)}</div>
      <div id="lpct" class="${KO.trim()}">${LD(0)}</div>
      <div id="lmsg">${MSG[0]}</div>
      <div id="ltable"></div>
      <img id="lmas" src="${ART("lucky_C_1")}" alt="">
      <div id="ltap">${T("눌러서 바로 시작", "Tap to start")}</div>
    </div>
    <div class="val"></div><div class="curt l"></div><div class="curt r"></div>
    <div class="ring"></div>`;
  document.body.appendChild(L_);

  const stage = L_.querySelector("#lstage");
  let S = 1;
  // 커튼 안쪽에 무대 내용(가운데 600 폭)이 들어가게 맞춘다
  const fitL = () => { const cw = Math.min(140, Math.max(22, innerWidth * .07)); S = Math.min(innerWidth / 720, innerHeight / 1280, (innerWidth - 2 * cw - 16) / 600); stage.style.transform = `translate(-50%,-50%) scale(${S})`; };
  fitL(); addEventListener("resize", fitL);

  // 불러오기 진행: 홈 그림 + 글꼴
  const mine = new Set(L_.querySelectorAll("img"));
  const imgs = [...document.images].filter(i => !mine.has(i));
  // 홈에서 쓸 그림(영웅 전부·상자·난이도)과 홈 음악을 막대가 차는 동안 실제로 받아 둔다 (preload.js)
  let pre = {n: 0, all: 0};
  if (window.PRE && window.DATA) PRE.load(PRE.home(DATA), (k, n, all) => { pre = {n, all}; });
  let fontsOk = false;
  const fontsDone = () => { if (!fontsOk){ fontsOk = true; L_.classList.add("ld-f"); } };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fontsDone);
  setTimeout(fontsDone, 2500);   // 오프라인이면 글꼴 없이도 보여 준다

  const reels = [...L_.querySelectorAll(".lstrip")].map((el, i) => ({el, pos: i * 2 * CH + 40, v: 1900 + i * 260, stop: null, done: false}));
  reels.forEach(r => r.el.classList.add("blur"));
  const bar = [...L_.querySelectorAll("#lprog i")], pct = L_.querySelector("#lpct"), msg = L_.querySelector("#lmsg");
  const t0 = performance.now(), MIN = 1700, MAX = 8000;
  let phase = "spin", last = t0, mi = 0, msgT = t0, shown = 0, tickT = 0;
  const SN = window.SND;   // sound.js (없으면 조용히)
  SN?.noise(.08, .3, 2000); SN?.tone(180, .15, "sawtooth", .15, .5);   // 레버 당기는 소리
  const mark = p => { phase = p; document.documentElement.dataset.loader = (document.documentElement.dataset.loader || "") + `${p}@${Math.round(performance.now() - t0)} `; };
  const backOut = x => { const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  function frame(now){
    const dt = Math.min(50, now - last) / 1000; last = now;
    // 진행 표시
    const n = imgs.filter(i => i.complete).length + (fontsOk ? 2 : 0) + pre.n, all = imgs.length + 2 + pre.all;
    const real = n / all, p = phase === "spin" ? Math.min(real, (now - t0) / MIN) : 1;
    shown = Math.max(shown, p);
    bar.forEach((b, i) => b.classList.toggle("on", shown >= (i + 1) / bar.length - 1e-6));
    pct.textContent = LD(Math.round(shown * 100));
    if (phase === "spin" && now - msgT > 1100){ msgT = now; msg.classList.add("swap"); setTimeout(() => { msg.textContent = MSG[++mi % MSG.length]; msg.classList.remove("swap"); }, 200); }
    // 릴: 도는 동안 딸깍
    if (now - tickT > 75 && reels.some(r => !r.done)){ tickT = now; SN?.tone(1300 + Math.random() * 300, .02, "square", .03); }
    reels.forEach((r, i) => {
      if (r.done) return;
      if (r.stop){
        const k = Math.min(1, (now - r.stop.t) / r.stop.d);
        r.pos = r.stop.from + (r.stop.to - r.stop.from) * backOut(k);
        if (k > .35) r.el.classList.remove("blur");
        if (k >= 1){ r.done = true; r.pos = r.stop.to; r.el.parentElement.classList.add("hit"); SN?.noise(.06, .35, 200); SN?.tone(220 * Math.pow(2, i * 4 / 12), .14, "triangle", .3); }
      } else r.pos += r.v * dt;
      r.el.style.transform = `translateY(${-(((r.pos % L) + L) % L)}px)`;
    });
    if (phase === "spin" && ((real >= 1 && now - t0 > MIN) || now - t0 > MAX)) stopAll(now);
    if (phase !== "gone") requestAnimationFrame(frame);
  }
  function stopAll(now){
    mark("stopping"); L_.classList.add("ld-ready");
    msg.classList.add("swap"); setTimeout(() => { msg.textContent = DONE; msg.classList.remove("swap"); }, 200);
    reels.forEach((r, i) => setTimeout(() => {   // 지금 자리에서 두 칸 이상 더 돌고 7 에 선다
      const to = SEVEN * CH + L * Math.ceil((r.pos + 2 * CH - SEVEN * CH) / L);
      r.stop = {t: performance.now(), d: 560, from: r.pos, to};
    }, i * 380));
    setTimeout(jackpot, 2 * 380 + 600);
  }
  function jackpot(){
    if (phase !== "stopping") return;
    mark("win"); L_.classList.add("ld-win");
    SN?.arp(523, [0, 4, 7, 12, 16, 19, 24], .07, "square", .12); setTimeout(() => SN?.arp(1046, [0, 4, 7, 12, 16], .05, "triangle", .1), 520);
    for (let k = 0; k < 8; k++) SN?.tone(1760 + Math.random() * 900, .06, "square", .05, 0, .35 + k * .09);   // 동전 짤랑
    const sr = stage.getBoundingClientRect(), cx = sr.left + sr.width / 2, cy = sr.top + 600 * S;
    for (let k = 0; k < 26; k++){
      const c = document.createElement("div"); c.className = "coin"; c.innerHTML = COIN; L_.appendChild(c);
      const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.5, sp = (260 + Math.random() * 380) * S, sz = (40 + Math.random() * 30) * S;
      Object.assign(c.style, {left: cx - sz / 2 + "px", top: cy - sz / 2 + "px", width: sz + "px", height: sz + "px"});
      const dx = Math.cos(a) * sp, dy = Math.sin(a) * sp, r = (Math.random() - .5) * 900;
      c.animate([{transform: "translate(0,0) rotate(0)"}, {transform: `translate(${dx * .6}px,${dy * .7}px) rotate(${r * .5}deg)`, offset: .45},
        {transform: `translate(${dx}px,${dy + 700 * S}px) rotate(${r}deg)`}], {duration: 1300 + Math.random() * 400, easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards"});
    }
    setTimeout(reveal, 1100);
  }
  let reveal = function(){
    if (phase === "gone" || phase === "reveal") return;
    mark("reveal"); L_.classList.add("ld-open");
    SN?.noise(.5, .18, 500); SN?.music("Hep Cats", .28);   // 커튼 휙 + 홈 음악
    const sr = stage.getBoundingClientRect(), cx = sr.left + sr.width / 2, cy = sr.top + 600 * S, ring = L_.querySelector(".ring");
    const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 40, t1 = performance.now(), D = 750, th = 16;
    ring.style.display = "block";
    const step = now => {
      const k = Math.min(1, (now - t1) / D), e = k * k * (3 - 2 * k), R = far * e;
      const m = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${R}px, #000 ${R + 1}px)`;
      L_.style.webkitMaskImage = m; L_.style.maskImage = m;
      Object.assign(ring.style, {left: cx - R - th + "px", top: cy - R - th + "px", width: 2 * (R + th) + "px", height: 2 * (R + th) + "px"});
      if (k < 1) requestAnimationFrame(step); else { mark("gone"); L_.remove(); st.remove(); }
    };
    setTimeout(() => requestAnimationFrame(step), 250);
  }
  // 다 불러온 뒤엔 눌러서 건너뛰기
  L_.addEventListener("pointerdown", () => { if (phase === "stopping" || phase === "win") reveal(); });
  // 확인용: home.html?load=win → 잭팟 장면에서 멈춘다
  if (/load=win/.test(location.search)){
    fontsDone(); reels.forEach(r => { r.done = true; r.el.classList.remove("blur"); r.el.style.transform = `translateY(${-SEVEN * CH}px)`; });
    bar.forEach(b => b.classList.add("on")); pct.textContent = LD(100); msg.textContent = DONE;
    phase = "stopping"; L_.classList.add("ld-ready"); window.__reveal = reveal; reveal = () => {}; jackpot(); return;
  }
  requestAnimationFrame(frame);
})();
