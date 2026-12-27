// 처음 안내 (FTUE). 두 곳에서 쓴다.
// 1) 전투 (battle.html): 맨 처음 판에서 한 번 (SAVE.tutOn). 고무 호스 흰 장갑이 가리키고, 둘레는 어둡게(구멍만 밝게), 짧은 말풍선.
//    첫 체리의 공격 → 튼튼한 칩 → 셋 합치기 → 종과 클로버의 시너지. 시작·건너뛰기 뒤에는 실제 전투 확률을 쓴다.
//    안내 중 TUT.hold 가 켜져 있으면 적이 안 나오고 파도 시간도 안 간다 (battle.html tick).
// 2) 홈 (home.html): 안내가 끝난 뒤(또는 예전부터 하던 사람) 한 번, 첫 럭키박스 공짜 (SAVE.claimFirstBox).
// 자동 시험(#bot, #selftest …)에서는 SAVE 가 TEST 라 아무것도 안 뜬다.
(() => {
  const TUT = window.TUT = {hold: false, on: false, ev(){}};
  const GLOVE = `<svg viewBox="0 0 120 150" width="120" height="150"><g stroke="#1d1712" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M34 108 L30 140 Q60 150 92 140 L86 106 Z" fill="#fbf4e4"/><path d="M38 124 Q60 131 84 124" fill="none" stroke-width="4"/>
    <path d="M28 62 L28 16 Q28 4 40 4 Q52 4 52 16 L52 52" fill="#fffaf0"/>
    <path d="M24 64 Q16 60 12 70 Q10 82 22 92 Q30 112 60 112 Q92 112 98 84 Q100 70 92 64 Q92 52 80 52 Q72 46 64 52 Q56 46 48 54 L28 60 Z" fill="#fffaf0"/>
    <path d="M52 54 Q56 64 64 62 M64 52 Q68 64 78 62 M80 52 Q84 62 92 64" fill="none" stroke-width="4"/>
    <path d="M44 80 L44 96 M58 80 L58 98 M72 80 L72 96" fill="none" stroke-width="4"/></g>
    <path d="M34 14 Q34 9 39 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/></svg>`;
  const TIP = {x: 40, y: 6};   // 장갑 그림에서 손가락 끝

  if (document.getElementById("machine")) battle(); else if (document.querySelector(".phone")) home();

  // ===== 전투 =====
  function battle(){
    const css = `
#tut{position:absolute;inset:0;z-index:85;pointer-events:none;display:none}
#tut.on{display:block}
#tut .tt-hole{position:absolute;border-radius:26px;border:5px solid #1d1712;outline:8px dotted #f6d27c;outline-offset:3px;box-shadow:0 0 0 4000px rgba(14,8,6,.62),inset 0 0 0 4px #c9a23a,inset 0 0 24px rgba(246,210,124,.35);transition:left .25s,top .25s,width .25s,height .25s;animation:tt-pulse .8s ease-in-out infinite alternate}
@keyframes tt-pulse{to{outline-color:#fff3c4}}   /* 구멍 둘레: 금테 + 깜빡이는 전구 점 */
#tut .tt-blk{position:absolute;pointer-events:auto}
#tut .tt-glove{position:absolute;width:0;height:0;z-index:3;transition:left .25s,top .25s}
#tut .tt-glove .gi{position:absolute;left:${-TIP.x}px;top:${-TIP.y}px;transform-origin:${TIP.x}px ${TIP.y}px}
#tut .tt-glove .gt{animation:tt-tap .9s ease-in-out infinite}
@keyframes tt-tap{0%,100%{transform:translateY(22px)}45%{transform:translateY(0) scale(.94,1)}55%{transform:translateY(0)}}
#tut .tt-bub{position:absolute;z-index:4;width:628px;padding:18px 24px 16px;border-radius:28px;background:linear-gradient(#3e2c1f,#231614);border:6px solid #1d1712;box-shadow:inset 0 0 0 3px #f2c16f,inset 0 0 0 9px #453227,0 8px 0 #1d1712;font-family:Jua,sans-serif;color:#fbf4e4;pointer-events:auto;animation:tt-in .18s ease-out;word-break:keep-all}
@keyframes tt-in{from{opacity:.5}}
#tut .tt-bub::after{content:"";position:absolute;left:var(--tx,50%);width:30px;height:30px;margin-left:-15px;background:#3e2c1f;border:6px solid #1d1712;transform:rotate(45deg)}
#tut .tt-bub.dn::after{top:-20px;border-right:none;border-bottom:none;box-shadow:inset 3px 3px 0 #c9a23a}
#tut .tt-bub.up::after{bottom:-20px;border-left:none;border-top:none;background:#1d1712;box-shadow:inset -3px -3px 0 #c9a23a}
#tut .tt-hd{display:flex;align-items:center;gap:10px;margin-bottom:4px}
#tut .tt-st{letter-spacing:0;color:#fbf4e4;background:radial-gradient(ellipse at 50% 10%,#d65a42,#9a2e24 55%,#5e1812);border:3px solid #1d1712;box-shadow:inset 0 0 0 2px #c9a23a;border-radius:999px;padding:7px 16px;font:25px/1.2 Jua,sans-serif}
#tut .tt-dots{display:flex;gap:5px;flex:1}
#tut .tt-dots i{width:16px;height:16px;border-radius:50%;background:rgba(251,244,228,.15);border:3px solid rgba(201,162,58,.55)}
#tut .tt-dots i.on{border:3px solid #1d1712;background:radial-gradient(circle,#fbf4e4 0 34%,transparent 36%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg)}   /* 지난 단계: 금빛 칩 */
#tut .tt-recipe{display:flex;align-items:center;justify-content:center;gap:6px;flex:1;pointer-events:none}
#tut .tt-recipe i{position:relative;display:grid;place-items:center;width:52px;height:52px;border:3px dashed #ad855b;border-radius:50%;background:#251311}
#tut .tt-recipe img{display:block;width:48px;height:48px;object-fit:contain;opacity:.25}
#tut .tt-recipe i.tt-have{border:3px solid #ffd66b;background:radial-gradient(#ffedae,#d8893b);box-shadow:0 3px #150e0d}
#tut .tt-recipe i.tt-needed{border-color:#ffe29a;background:#84291f}
#tut .tt-recipe .tt-needed img{opacity:.62}
#tut .tt-recipe i.tt-next{border:3px solid #88e8ac;background:#175348}
#tut .tt-recipe .tt-next img,#tut .tt-recipe .tt-have img{opacity:1}
#tut .tt-recipe svg{width:32px;height:26px;fill:#ffda7a}
@media(prefers-reduced-motion:no-preference){
#tut .tt-recipe .tt-stamp{animation:tt-stamp .34s ease-out}
@keyframes tt-stamp{0%{transform:scale(.58)}60%{transform:scale(1.23)}100%{transform:scale(1)}}
}
#tut .tt-skip{position:relative;color:#1d1712;flex:none;white-space:nowrap;padding:10px 12px;border-radius:999px;border:3px solid #1d1712;background:linear-gradient(#fffaf0,#efe3cc);box-shadow:inset 0 0 0 2px #c9a23a;cursor:pointer;font:25px/1.1 Jua,sans-serif;min-width:108px;min-height:60px;touch-action:manipulation}
#tut .tt-skip::after{content:"";position:absolute;inset:-14px -10px}
#tut .tt-skip:active{transform:translateY(2px)}
#tut .tt-tx{font-size:37px;line-height:1.15}
#tut .tt-tx b{font-weight:400;color:#f6d27c}
#tut .tt-tx small{display:block;color:#f4e7d3;font:600 33px/1.23 "Riot Text",Jua,sans-serif;letter-spacing:-.015em;margin:7px 0 4px}
#tut .tt-ok{display:inline-flex;margin-top:10px;font-family:'Lilita One',sans-serif;font-size:36px;letter-spacing:1px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:4px solid #1d1712;border-radius:16px;box-shadow:inset 0 0 0 3px #c9a23a,0 5px 0 #1d1712;padding:8px 22px 6px;cursor:pointer;width:100%;min-height:82px;align-items:center;justify-content:center;min-width:220px;position:relative;overflow:hidden;touch-action:manipulation}
#tut .tt-ok.ko{font-family:Jua,sans-serif;-webkit-text-stroke:3px #1d1712}
#tut .tt-ok:active{transform:translateY(4px);box-shadow:inset 0 0 0 3px #c9a23a,0 1px 0 #1d1712}
#game.tt-practice #top,#game.tt-practice .tray,#game.tt-practice .mq,#game.tt-practice #oddsBtn{opacity:.48}
#game.tt-practice #info,#game.tt-practice #result{visibility:hidden}
#game.tt-practice #info+.tt-status{display:flex;position:absolute;align-items:center;justify-content:center;gap:17px;left:13px;right:13px;top:calc(90px - var(--e1)*1px);height:48px;color:#ffdfa3;font:26px/1 Jua,sans-serif}
.tt-status::before,.tt-status::after{content:"";height:3px;flex:1;background:linear-gradient(90deg,transparent,#d5a24f)}
.tt-status::after{transform:scaleX(-1)}
#tut.on.tt-aim .tt-hole,#tut.on.tt-select .tt-hole{box-shadow:0 0 0 2px #241710,0 0 22px #ffdc75,inset 0 0 0 4px #e0a83c}
#tut.on.tt-aim .tt-hole{border-radius:50%}
#tut .tt-clock{position:absolute;height:8px;inset:auto 4px 3px;background:#ffdf86;transform-origin:left center;border-radius:12px}
#tut.tt-wait{display:block;pointer-events:auto}
#tut.tt-wait>*{display:none}
@media(max-width:360px){#tut .tt-tx small{font-size:35px}}
.tt-practice .tt-foe,.tt-practice .tt-pair,.tt-practice .tt-status{pointer-events:none;position:absolute}
.tt-practice .tt-foe{left:0;top:0;width:98px;height:98px;margin:-49px;z-index:14}
.tt-practice .tt-foe.tt-blue{width:118px;height:118px;margin:-59px}
.tt-foe .mb-body:before{content:"";position:absolute;inset:80% 10% 0;border-radius:50%;background:#130f0b66}
.tt-foe.tt-chip .mb-body{border:6px solid var(--ink);border-radius:50%;background:radial-gradient(closest-side,#ffdd7e 57%,#532318 60% 68%,transparent 71%),repeating-conic-gradient(#b3362c 0 30deg,#fff7ce 30deg 45deg)}
.tt-foe.tt-chip.tt-blue .mb-body{background:radial-gradient(closest-side,#b7e3e4 57%,#162449 60% 68%,transparent 71%),repeating-conic-gradient(#3865b3 0 30deg,#fff7ce 30deg 45deg)}
.tt-foe .tt-life{display:flex;gap:4px;position:absolute;left:6%;right:6%;top:-20%;height:20px;padding:4px;background:var(--ink);border-radius:8px}
.tt-foe .tt-life i{flex:1;background:linear-gradient(#ffed9b 25%,#de4634 35%);border-radius:4px}
.tt-foe.tt-blue .tt-life i{background:linear-gradient(#c2ffe2 25%,#43bde6 35%)}
.tt-foe .tt-life i.tt-lost{opacity:.14}
.tt-foe.mb-out .tt-life{display:none}
.tt-practice .tt-pair{z-index:14;top:491px;left:50%;transform:translateX(-50%);color:#ffdf89;background:linear-gradient(#2b513c,#143128);border:4px solid #ffc657;box-shadow:0 0 0 5px #281b14,0 8px 0 #281b14;border-radius:64px;padding:10px 24px;font:30px/1.2 Jua,sans-serif;white-space:nowrap}
@media(prefers-reduced-motion:reduce){
 #tut .tt-hole,#tut .tt-bub,#tut .tt-glove,#tut .tt-glove .gt{transition:none;animation:none}
}
`;
    const stl = document.createElement("style"); stl.textContent = css; document.head.appendChild(stl);
    const W = document.getElementById("wrap"), lay = document.createElement("div"); lay.id = "tut";
    lay.innerHTML = `<div class="tt-hole"></div>${'<div class="tt-blk"></div>'.repeat(4)}<div class="tt-glove"><div class="gi"><div class="gt">${GLOVE}</div></div></div><div class="tt-bub"></div>`;
    W.appendChild(lay);
    // 말풍선을 누를 때 전투판의 바깥 탭 처리로 합치기 창과 건너뛰기 버튼이 이동하지 않게 한다.
    lay.querySelector(".tt-bub").addEventListener("pointerdown", e => e.stopPropagation());
    const hole = lay.querySelector(".tt-hole"), blk = [...lay.querySelectorAll(".tt-blk")], glove = lay.querySelector(".tt-glove"), gi = glove.querySelector(".gi"), bub = lay.querySelector(".tt-bub");
    const HERO = "cherry", NSTEP = 3;   // 안내 동안 나오는 영웅: 체리 쌍둥이 (일반 · 처음부터 가진 영웅)
    let st = null, cfg = null, raf = 0, lastKey = "";

    // 무대(720 기준) 좌표로 요소 사각형. 여러 개면 합친 사각형
    const rect = els => { const w = W.getBoundingClientRect(), s = w.width / 720; let r = null;
      els.filter(Boolean).forEach(e => { const b = e.getBoundingClientRect(); if (!b.width) return; const q = {l: (b.left - w.left) / s, t: (b.top - w.top) / s, r: (b.right - w.left) / s, b: (b.bottom - w.top) / s};
        r = r ? {l: Math.min(r.l, q.l), t: Math.min(r.t, q.t), r: Math.max(r.r, q.r), b: Math.max(r.b, q.b)} : q; });
      return r; };
    const ctr = e => { const r = rect([e]); return r && {x: (r.l + r.r) / 2, y: (r.t + r.b) / 2}; };
    const cherrySlot = () => slots.findIndex(s => s && s.id === HERO && s.r === 0);
    const fullSlot = () => slots.findIndex(s => s && s.id === HERO && s.r === 0 && s.units.length === 3);
    const modalOn = () => !!document.querySelector(".modal.on");
    const mergeOpen = () => $("pop").classList.contains("on");

    function recipe(step){
      const n=step===2?3:slots[cherrySlot()]?.units.length||0;
      const icons=Array.from({length:3},(_,k)=>`<i class="${k<n?"tt-have":n===2?"tt-needed":""}${k===n-1?" tt-stamp":""}"><img src="${ART(HERO)}" alt=""></i>`);
      const next=step===2?"tt-next tt-stamp":"";
      return `<span aria-hidden="true" class="tt-recipe">${icons.join("")}<svg viewBox="0 0 32 26"><path d="M1 9h15V1l15 12-15 12v-8H1Z"/></svg><i class="${next}"><img src="${ART("clover")}" alt=""></i></span>`;
    }
    function say(step, html, extra = ""){
      const dots = Array.from({length: NSTEP}, (_, i) => `<i class="${i < step ? "on" : ""}"></i>`).join(""), sn = L(`${step}/${NSTEP}단계`, `STEP ${step}/${NSTEP}`);
      const sk = REHEARSAL ? L("홈으로","Home") : step===2 ? L("셋 유지","Keep 3") : L("바로 전투","Fight now");
      const label = sk+" · "+(REHEARSAL ? L("연습 종료","End practice") : step===2
        ? L("체리 셋을 그대로 두고 전투 시작","Start the wave with all 3 Cherries unmerged")
        : L("지금 영웅으로 전투 시작","Start the wave with your current heroes"));
      bub.innerHTML = `<div class="tt-hd">${step ? `<span class="tt-st${UI.kf(sn)}">${sn}</span>` : ""}${step===1||step===2?recipe(step):`<span class="tt-dots">${step ? dots : ""}</span>`}${step && step < NSTEP ? `<button type="button" class="tt-skip${UI.kf(sk)}" aria-label="${label}">${sk}</button>` : ""}</div><div class="tt-tx" aria-live="polite">${html}</div>${extra}`;
      bub.style.animation = "none"; void bub.offsetWidth; bub.style.animation = "";
      bub.querySelector(".tt-skip")?.addEventListener("click", skip);
    }
    // 한 단계 보여 주기: tgt() = 밝힐 요소들, tip() = 장갑이 가리킬 요소
    function show(c){ cfg = c; lay.className="on"; lastKey = ""; layout(); UI.hap("light"); }
    function wait(){ cfg = null; lay.className="tt-wait"; TUT.allowPull = false; }
    function layout(){
      if (!cfg) return;
      if(modalOn()){
        if(!lay.style.visibility)lay.style.visibility="hidden";
        return;
      }
      if(lay.style.visibility)lay.style.visibility="";
      const H = W.offsetHeight, pad = 12, r0 = rect(cfg.tgt());
      if (!r0) return;
      const r = {l: r0.l - pad, t: r0.t - pad, r: r0.r + pad, b: r0.b + pad};
      const key = [r.l, r.t, r.r, r.b].map(Math.round).join(","); if (key === lastKey) return; lastKey = key;
      lay.classList.toggle("tt-aim",st==="pull");
      lay.classList.toggle("tt-select",st==="merge" && !mergeOpen());
      if (st === "merge"){
        const prompt = mergeOpen() ? L("합치기를 눌러요", "Tap MERGE") : L("체리 세 명을 눌러요", "Tap the Cherries");
        bub.querySelector(".tt-tx b").textContent = prompt;
        bub.querySelector(".tt-tx small").textContent = mergeOpen() ? L("레어 클로버 확정 · 100%", "Rare Clover · 100%") : L("체리 셋을 클로버 하나로 합쳐요.","Merge 3 Cherries into Clover.");
      }
      const light=st==="pull"?rect([cfg.tip()]):null;
      const box=light ? {l:light.l-14,t:light.t-14,r:light.r+14,b:light.b+14} : r;
      Object.assign(hole.style,{left:box.l+"px",top:box.t+"px",width:box.r-box.l+"px",height:box.b-box.t+"px"});
      const B = [[0, 0, 720, r.t], [0, r.b, 720, H - r.b], [0, r.t, r.l, r.b - r.t], [r.r, r.t, 720 - r.r, r.b - r.t]];
      blk.forEach((b, i) => Object.assign(b.style, {left: B[i][0] + "px", top: B[i][1] + "px", width: Math.max(0, B[i][2]) + "px", height: Math.max(0, B[i][3]) + "px"}));
      // 장갑: 아래쪽 대상이면 위에서 아래로 가리킨다. 오른쪽 끝이면 좌우를 뒤집는다
      const tp = ctr(cfg.tip ? cfg.tip() : cfg.tgt()[0]);
      glove.style.display = tp ? "" : "none";
      if (tp){ const down = tp.y > H * .55, flip = tp.x > 560; glove.style.left = tp.x + "px"; glove.style.top = tp.y + "px";
        gi.style.transform = `rotate(${down ? 180 + (flip ? -20 : 20) : (flip ? 20 : -20)}deg)${flip !== down ? " scaleX(-1)" : ""}`; }

      // 말풍선: 구멍 아래(위쪽 대상) 또는 위(아래쪽 대상). 꼬리는 구멍 가운데를 향한다
      const bw = bub.offsetWidth, cx = (r.l + r.r) / 2, left = Math.max(16, Math.min(720 - 16 - bw, cx - bw / 2)), below = (r.t + r.b) / 2 < H * .5;
      bub.style.left = left + "px"; bub.style.setProperty("--tx", Math.max(40, Math.min(bw - 40, cx - left)) + "px");
      bub.className = "tt-bub " + (below ? "dn" : "up");
      const gt = +getComputedStyle(W).getPropertyValue("--gt") || 0;
      if (below){ bub.style.top = Math.min(H - 260, r.b + (tp && !(tp.y > H * .55) ? 150 : 28)) + "px"; bub.style.bottom = ""; }
      else { bub.style.top = ""; bub.style.bottom = Math.min(H - gt - 260, H - r.t + (st==="pull"?90:tp && tp.y > H * .55 ? 150 : 28)) + "px"; }
    }
    // 길 위의 연습 칩은 화면 안에서만 움직인다. 전투의 적 목록, 처치, 보상, 각성 횟수에 들어가지 않는다.
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    const autoDelay=6500;
    let target, pair, strip, autoLeft=0, lastFrame=0, leverLabel;
    function chip(blue){
      const id=blue ? "chip_blue" : "chip_red", el=document.createElement("div"), image=PRE.image(Mob.sheet(id));
      el.className="tt-foe tt-chip"+(blue?" tt-blue":"");
      el.setAttribute("aria-hidden","true");
      el.innerHTML=Mob.body(id)+'<span class="tt-life">'+"<i></i>".repeat(blue?4:1)+"</span>";
      const loaded=()=>el.classList.remove("tt-chip");
      if(image.naturalWidth) loaded(); else image.addEventListener("load",loaded,{once:true});
      const enemy={mobId:id,el,cel:el.querySelector(".mb-cel"),ph:0,blue,x:blue?633:643,y:212,walked:0};
      if(reduced.matches) enemy.y=blue?372:320;
      el.style.translate=`${enemy.x}px ${enemy.y}px`;
      game.appendChild(el);
      return enemy;
    }
    function walkDemo(dt){
      if(!target || target.dead || reduced.matches || !dt) return;
      const end=target.blue?400:328;
      const step=Math.min(end-target.y, dt*(target.blue ? .075 : .133));
      if(step<=0) return;
      target.y+=step;
      target.walked+=step;
      target.el.style.translate=`${target.x}px ${target.y}px`;
      Mob.walk(target,target.walked);
    }
    function strike(i){
      const s=slots[i], u=s.units[s.units.length-1], en=target, last=s.id==="clover";
      if(!en || en.dead) return;
      const aim=()=>{
        if(!TUT.on || target!==en || en.dead || slots[i]!==s) return;
        u.rig.face(1);
        const delay=u.rig.play("attack",1.2,reduced.matches);
        const k=s.units.length-1, origin=mpos(u.rig,i,k);
        if(last && !reduced.matches) charge(origin,"#93e778",delay);
        setTimeout(()=>{
          if(!TUT.on || target!==en || en.dead || slots[i]!==s) return;
          SFX.atk(s.id);lunge(u,origin,en,false);
          FX.bullet(origin,()=>en,last?"#89eeb3":"#e83f42",last?235:210,()=>{
            if(!TUT.on || target!==en || en.dead) return;
            mobSound(en,"hit");
            if(en.blue && !last){
              Mob.recoil(en);
              const fill=en.el.querySelectorAll(".tt-life i:not(.tt-lost)");
              if(fill.length>1) fill[fill.length-1].classList.add("tt-lost");
              return;
            }
            en.dead=true;
            if(!en.blue) target=chip(true);
            if(last){
              if(!reduced.matches)FX.label(en.x,en.y-68,L("클로버!","CLOVER!"),"info");
              FX.ring(en.x,en.y,96,"#92ecab");
              FX.burst(en.x,en.y,"#f5c95e",10);
              UI.hap("medium");
            }
            mobSound(en,"death");
            setTimeout(()=>en.el.remove(),Mob.exit(en));
          },SH(s),last?1.9:1.4);
        },delay);
      };
      setTimeout(aim,last?240:130);
    }
    function presentPair(){
      if(!TUT.on || st!=="pair") return;
      strip.textContent=REHEARSAL ? L("연습 완료","PRACTICE COMPLETE") : L("첫 파도부터는 무작위 소환","RANDOM PULLS FROM WAVE 1");
      DemoStats.track("intro",run.metrics); pair=document.createElement("span");
      pair.className="tt-pair"; pair.textContent=L("종 + 클로버  ·  피해 +12%","Bell + Clover  ·  +12% DMG");
      game.appendChild(pair);
      const ok=REHEARSAL ? L("홈으로","Home") : L("전투 시작","Fight!");
      const title=REHEARSAL ? L("연습을 마쳤어요!","Practice complete!") : L("10파도를 막으세요!","Survive 10 waves!");
      const goal=REHEARSAL ? L("짝을 이루면 둘 다 강해져요.","Keep both heroes for the bonus.") : L("적이 60마리 쌓이면 패배해요.","You lose if 60 foes pile up.");
      autoLeft=REHEARSAL || reduced.matches ? 0 : autoDelay;
      say(3,`<b>${title}</b><small>${goal}</small>`,`<button type="button" class="tt-ok${UI.kf(ok)}">${ok}${autoLeft?'<i class="tt-clock"></i>':""}</button>`);
      show({tgt:() => [$("field")], tip:()=>null});
      bub.querySelector(".tt-ok").onclick=()=>finish();
    }
    let nextMeasure=0;
    const loop = time => {
      if (!TUT.on) return;
      if(!lastKey || time>=nextMeasure){
        layout();
        nextMeasure=time+80;
      }
      const dt=lastFrame ? Math.max(0,Math.min(64,time-lastFrame)) : 0;
      lastFrame=time;
      if(!document.hidden && running && !lay.style.visibility){
        walkDemo(dt);
        if(autoLeft && !reduced.matches && !bub.contains(document.activeElement)){
          autoLeft=Math.max(0,autoLeft-dt);
          bub.querySelector(".tt-clock").style.transform=`scaleX(${autoLeft/autoDelay})`;
          if(!autoLeft) return finish();
        }
      }
      raf=requestAnimationFrame(loop);
    };
    function guide(){
      if (!TUT.on) return;
      if (fullSlot() >= 0){
        st = "merge";
        strip.textContent=L("연습 무대 · 영웅 합치기","PRACTICE · HERO MERGE");
        say(2, `<b></b><small>${L("셋을 합쳐 더 강해져요.","Merge to get a stronger hero.")}</small>`);
        show({tgt: () => [mergeOpen() ? $("popMerge") : slotEls[fullSlot()]]});
        return;
      }
      st = "pull"; TUT.allowPull = true; force = {id: HERO};
      const n = slots[cherrySlot()]?.units.length || 0;
      const action=n===2?L("회전을 한 번 더 눌러요","Tap SPIN once more"):L("빨간 회전 칩을 눌러요","Tap the red spin chip");
      const tip=n===2 ? L("체리 2/3 · 셋이 모이면 합쳐요","2/3 Cherries · Merge at 3")
        : (n?L("체리가 자동으로 공격해요","Heroes fire on their own"):L("체리를 소환해요","Summon a Cherry"))+` · ${n}/3`;
      $("pull").setAttribute("aria-label",action+" · "+tip);
      say(1, `<b>${action}</b><small>${tip}</small>`);
      show({tgt: () => [$("pull")], tip: () => $("pull").querySelector(".knob")});
    }
    function finish(skipped=false){
      if (!TUT.on) return;
      if(!REHEARSAL) window.FirstJourney?.mark(skipped?"skip":"intro");
      TUT.on = TUT.hold = TUT.allowPull = false; st = cfg = null; cancelAnimationFrame(raf);
      autoLeft=lastFrame=0;
      game.querySelectorAll(".tt-foe").forEach(el=>el.remove());
      target=null; pair?.remove(); strip?.remove();
      game.classList.remove("tt-practice");
      $("pull").setAttribute("aria-label",leverLabel);
      lay.className=""; if (force?.id === HERO) force = null;
      closePop();
      if (REHEARSAL){ running = false; location.replace("home.html?from=battle"); return; }
      run.lesson = true; Venue.terrain(waveI);
      SAVE.batch(()=>{ SAVE.tutDone(true); WaveSave.queue(); });
      drawAM(); drawInfo(); UI.hap("light");
    }
    function skip(){ finish(true); }
    TUT.ev = (e, d = {}) => {
      if (!TUT.on) return;
      if (e === "pull") wait();
      if (e === "land" && d.id === HERO){
        strike(d.i);
        if(slots[d.i]?.units.length===3){
          const p=gpos(slotEls[d.i]);
          if(!reduced.matches)FX.ring(p.x,p.y,81,"#ffda77");
          UI.hap("medium");
        }
        guide();
      }
      if (e === "pop" && st === "merge") lastKey = "";
      if (e !== "merge" || st !== "merge") return;
      st = "pair"; wait(); strike(d.i);
      setTimeout(presentPair,910);
    };
    TUT.start = () => {
      TUT.on = TUT.hold = true;
      leverLabel=$("pull").getAttribute("aria-label");
      game.classList.add("tt-practice");
      strip=document.createElement("span");strip.className="tt-status";strip.textContent=L("연습 무대 · 체리 3명 확정","PRACTICE · GUARANTEED CHERRIES");
      $("info").after(strip);
      drawSlot(place("bell", 0, 1));
      target=chip(false);
      guide(); raf=requestAnimationFrame(loop);
    };
  }

  // ===== 홈: 첫 상자 선물 =====
  function home(){
    if (!window.SAVE?.firstBoxReady()) return;
    const SYM = DATA.symbols.symbols, RIDX = Object.fromEntries(DATA.rarities.rarities.map((r, i) => [r.id, i])), POOL = SYM.map(s => ({id: s.id, r: RIDX[s.grade]}));
    const css = `
.u-pnl .fb-hd{display:flex;justify-content:center;gap:2px;margin:-6px 0 2px;font-family:'Lilita One',sans-serif;font-size:56px;line-height:1.1;color:#f6d27c;-webkit-text-stroke:8px #1d1712;paint-order:stroke;text-shadow:0 6px 0 #1d1712;white-space:nowrap}
.u-pnl .fb-hd.ko{font-family:Jua,sans-serif;font-size:58px}
.u-pnl .fb-hd i{display:inline-block;font-style:normal}
.u-pnl .fb-hd i.sp{width:16px}
.u-pnl .fb-sub{text-align:center;font-size:22px;color:#6e5f4d;line-height:1.35;margin-bottom:4px}
.u-pnl .fb-stage{position:relative;height:330px;margin:0 0 14px;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:26px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712}   /* 상자 무대: 금테 펠트 */
.u-pnl .fb-stage::before{content:"";position:absolute;width:470px;height:470px;border-radius:50%;background:repeating-conic-gradient(rgba(224,168,60,.42) 0 9deg,transparent 9deg 18deg);animation:u-spin 14s linear infinite;-webkit-mask:radial-gradient(circle,#000 22%,transparent 68%);mask:radial-gradient(circle,#000 22%,transparent 68%)}
.u-pnl .fb-stage img{position:relative;height:290px;filter:drop-shadow(0 10px 0 rgba(29,23,18,.3));animation:fb-bob 1.1s ease-in-out infinite}
.u-pnl .fb-stage.go img{animation:fb-shake .08s linear infinite}
@keyframes fb-bob{50%{transform:translateY(-12px)}}
@keyframes fb-shake{25%{transform:translate(-6px,2px)}75%{transform:translate(6px,-2px)}}
.u-pnl .fb-stamp{position:absolute;right:26px;top:18px;width:132px;height:132px;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:32px;line-height:1;color:#fbf4e4;-webkit-text-stroke:5px #1d1712;paint-order:stroke;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);animation:fb-stamp .5s cubic-bezier(.3,1.8,.5,1) .35s backwards}   /* FREE! 빨간 별 딱지 */
.u-pnl .fb-stamp::before{content:"";position:absolute;inset:6px;clip-path:inherit;background:radial-gradient(circle at 40% 35%,#e8705c,#a8382b 70%);z-index:-1}
.u-pnl .fb-stamp{isolation:isolate}
@keyframes fb-stamp{from{transform:scale(3);opacity:0}}
.u-pnl .fb-spk{position:absolute;width:22px;height:22px;background:#f6d27c;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:fb-tw 1.4s ease-in-out infinite}
@keyframes fb-tw{50%{transform:scale(.3) rotate(45deg);opacity:.3}}
.u-pnl .fb-new{margin:0 0 18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;color:#483324;font:23px Jua,sans-serif}
.u-pnl .fb-new span{display:flex;align-items:center;gap:6px;padding:6px 14px;border-radius:16px;background:#e6d7b8;font-size:20px}
.u-pnl .fb-new svg{width:32px;height:32px}
.u-pnl .fb-open{position:relative}
.u-pnl .fb-open .glv{position:absolute;right:34px;bottom:-46px;width:104px;z-index:4;pointer-events:none;transform:rotate(-30deg);animation:fb-tap .9s ease-in-out infinite}
@keyframes fb-tap{50%{transform:rotate(-30deg) translate(-8px,-14px)}}
.u-pnl .fb-open{animation:fb-pulse 1s ease-in-out infinite}
@keyframes fb-pulse{50%{box-shadow:0 0 0 6px #f0b83d99,0 0 26px #efbf63}}
.u-pnl .fb-open{border-radius:34px}
@media(prefers-reduced-motion:reduce){.u-pnl .fb-open,.u-pnl .fb-open .glv,.u-pnl .fb-stage img,.fb-spk{animation:none!important}}
.u-pnl .fb-flash{position:absolute;inset:-40px;border-radius:40px;background:#fff;opacity:0;pointer-events:none;z-index:9;transition:opacity .25s}
`;
    const stl = document.createElement("style"); stl.textContent = css; document.head.appendChild(stl);
    // 한 글자씩 통통 튀는 제목
    const jump = t => [...t].map((c, k) => c === " " ? `<i class="sp"></i>` : `<i style="--k:${k}">${c}</i>`).join("");
    let offered = false;
    const open = () => {
      if (!SAVE.firstBoxReady()) return;
      offered = true;
      const fresh = TUT.unlocks || [];
      const news = fresh.length ? `<div class="fb-new">${L("새로 열렸어요", "Unlocked")}${fresh.map(f => `<span><svg><use href="#${f.icon}"/></svg>${f.name}</span>`).join("")}</div>` : "";
      const t = L("무료 럭키박스", "Free Lucky Box!"), hd = L("첫 도전 선물", "First Run Gift");
      const spk = [[60, 60], [520, 90], [90, 250], [540, 270], [300, 20]].map(([x, y], k) => `<span class="fb-spk" style="left:${x}px;top:${y}px;animation-delay:${k * .25}s"></span>`).join("");
      let reward;
      const p = UI.panel({color: "#6b3f8f", icon: "i-gift", t, onclose: () => {
        if (fresh.length){ SAVE.markUnlock(fresh.map(f => f.id)); TUT.unlocks = []; }
        // 여는 중 닫으면 흔들림만 건너뛰고 이미 받은 카드를 바로 공개한다.
        if (reward) FirstGift.home(reward[0]);
      }, body: `<div class="fb-hd${UI.kf(hd)}">${jump(hd)}</div>
        <div class="fb-sub">${L("럭키박스 하나를 공짜로 열어 드려요. 새 영웅이 나올지도!", "This Lucky Box is on the house. A new hero might be inside!")}</div>
        <div class="fb-stage">${spk}<img src="luckybox.png" alt=""><span class="fb-stamp${UI.kf(L("무료!", "FREE!"))}">${L("무료!", "FREE!")}</span></div>
        ${news}<div class="fb-open">${UI.btn({t: L("열기!", "OPEN IT!"), sub: L("공짜 · 럭키박스 1번", "Free · 1 Lucky Box"), color: "gold", size: "xl", sheen: true, data: 'data-fb="1"'})}<div class="glv">${GLOVE}</div></div><div class="fb-flash"></div>`});
      UI.hap("success"); window.SND?.arp?.(523, [0, 4, 7, 12, 16], .07, "triangle", .12);
      p.querySelector("[data-fb]").addEventListener("click", () => {
        const out = SAVE.claimFirstBox(POOL); if (!out){ UI.closePanel(); return; }
        // 누르면: 상자가 마구 흔들리고 → 번쩍 → 럭키박스 화면에서 카드 공개
        UI.hap("heavy"); window.SND?.noise?.(.3, .25, 900); window.SND?.arp?.(392, [0, 4, 7, 12, 16, 19], .05, "square", .1);
        p.querySelector(".fb-stage").classList.add("go"); p.querySelector(".fb-open").style.pointerEvents = "none";
        reward = out;
        const flash = p.querySelector(".fb-flash");
        setTimeout(() => { flash.style.opacity = 1; }, 650);
        setTimeout(() => { if (p.contains(flash)) UI.closePanel(); }, 900);
      }, {once: true});
    };
    // 로딩 화면이 있으면 사라진 뒤에, 다른 창이 떠 있지 않을 때
    let n = 0; const tryOpen = () => { if (offered || n++ > 120) return; if (document.getElementById("load") || document.querySelector(".u-pnl.on") || document.querySelector(".u-scr.on, #floors.on")) return setTimeout(tryOpen, 500); open(); };
    setTimeout(tryOpen, 300);
    TUT.freeBox = () => { if (SAVE.firstBoxReady() && !document.querySelector(".u-pnl.on")) open(); };   // 선물 창을 닫아 버렸어도 상자 단추에서 다시 연다
  }
})();
