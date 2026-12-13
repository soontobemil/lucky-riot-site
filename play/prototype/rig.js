// 컷아웃 애니메이션: 그림 한 장을 다각형으로 잘라 팔·다리·무기를 따로 움직인다.
// 리그 표: data/rigs.json (data.js의 DATA.rigs). 전투 시험판과 리그 미리보기가 같이 쓴다.
// RIG.make(id, 높이px) → {el, play(이름) → 때리는 순간 ms, face(-1|1)}   이름: attack | cast | hurt. RIG.juice=false면 예전 동작
(function () {
  const css = `
.rig{position:relative;flex:none}
.rig .in{position:absolute;inset:0;transform-origin:50% 100%;animation:rig-bob 1.6s ease-in-out infinite;animation-delay:var(--d,0s)}
.rig .fl{position:absolute;inset:0;transform-origin:50% 100%}
.rig .lay{position:absolute;inset:0;background-size:100% 100%;background-repeat:no-repeat}
.rig .p{animation:rig-sway var(--t,1.6s) ease-in-out infinite alternate;animation-delay:var(--d,0s)}
/* 영웅이 많을 때(body.crowd, battle.html): 잘라 낸 조각 5~6장 대신 통그림 한 장. 아이폰은 잘린 그림 층이 많으면 버벅인다. 몸 찌그러짐(공격)은 그대로 보인다 */
.rig .flat{display:none}
body.crowd .rig .flat{display:block}
body.crowd .rig .lay:not(.flat){display:none}
@media(prefers-reduced-motion:reduce){.rig .p,.rig .in{animation:none}}
.rig.dbg .p{filter:sepia(1) hue-rotate(var(--h,0deg)) saturate(4) brightness(.95)}
@keyframes rig-bob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-2.5%) scale(1.015,.985)}}
@keyframes rig-sway{from{transform:rotate(calc(var(--a,3deg) * -1))}to{transform:rotate(var(--a,3deg))}}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const IDLE = {armL:{a:"5deg", t:"1.6s"}, armR:{a:"-5deg", t:"1.6s"}, legL:{a:"3deg", t:".8s"}, legR:{a:"-3deg", t:".8s"}, weapon:{a:"1deg", t:"1.6s"}};
  const HUE = {armL:"0deg", armR:"120deg", legL:"200deg", legR:"280deg", weapon:"60deg"};
  const R = deg => `rotate(${deg}deg)`;
  // 공격 동작: 부위마다 [키프레임], 몸(in) 키프레임
  const MOVES = {
    shoot_both: {armL:[R(0), R(22), R(0)], armR:[R(0), R(-22), R(0)], in:["scale(1,1)", "scale(1.06,.92)", "scale(1,1)"], ms:260},
    shoot_L:    {armL:[R(0), R(14), R(-4), R(0)], in:["translateX(0)", "translateX(3%) scale(1.04,.95)", "translateX(0)"], ms:300},
    swing_R:    {armR:[R(-25), R(80), R(70), R(0)], in:["rotate(0)", "rotate(4deg) scale(1.04,.94)", "rotate(0)"], ms:360},
    tip_hat:    {armR:[R(0), R(-28), R(12), R(0)], armL:[R(0), R(-10), R(0)], in:["translateY(0)", "translateY(-6%)", "translateY(0)"], ms:420},
    slam:       {armL:[R(0), R(-30), R(75), R(0)], armR:[R(0), R(30), R(-75), R(0)], in:["translateY(0) scale(1,1)", "translateY(-5%) scale(.96,1.05)", "translateY(3%) scale(1.1,.86)", "translateY(0) scale(1,1)"], ms:380},
    beam_lean:  {armL:[R(0), R(-25), R(0)], armR:[R(0), R(25), R(0)], in:["rotate(0) scale(1)", "rotate(-7deg) scale(1.06)", "rotate(0) scale(1)"], ms:320},
    cannon:     {weapon:["translateX(0) rotate(0)", "translateX(-9%) rotate(-8deg)", "translateX(0) rotate(0)"], armL:[R(0), R(-15), R(0)], armR:[R(0), R(-20), R(0)], in:["scale(1,1)", "scale(1.08,.9)", "scale(1,1)"], ms:420},
    cast:       {armL:[R(0), R(55), R(55), R(0)], armR:[R(0), R(-55), R(-55), R(0)], legL:[R(0), R(-12), R(0)], legR:[R(0), R(12), R(0)], in:["translateY(0) scale(1)", "translateY(-18%) scale(1.12)", "translateY(-14%) scale(1.1)", "translateY(0) scale(1)"], ms:620},
    hurt:       {in:["translateX(0)", "translateX(-5%) rotate(-5deg)", "translateX(3%)", "translateX(0)"], ms:220},
  };
  // 손맛 버전: [가만 → 움츠림(준비) → 때림 → 지나침(튕김) → 가만]. 때리는 순간은 길이의 HIT(45%) 지점.
  // 팔은 너무 크게 돌리면 자른 이음새가 보여서, 큰 힘은 몸(in)을 찌그러뜨리고 늘려서 낸다.
  const HIT = .45, OFF = [0, .3, HIT, .7, 1], EASE = ["ease-out", "cubic-bezier(.7,0,1,.6)", "cubic-bezier(.2,.9,.3,1)", "ease-in-out"];
  const REST = "translate(0,0) rotate(0deg) scale(1,1)";
  const JUICY = {
    shoot_both: {armL:[R(0), R(-14), R(26), R(-6), R(0)], armR:[R(0), R(14), R(-26), R(6), R(0)],
                 in:[REST, "translate(0,2%) rotate(0deg) scale(1.08,.9)", "translate(0,-3%) rotate(0deg) scale(.9,1.12)", "translate(0,0) rotate(0deg) scale(1.04,.96)", REST], ms:340},
    shoot_L:    {armL:[R(0), R(-12), R(18), R(-5), R(0)],
                 in:[REST, "translate(-2%,2%) rotate(-3deg) scale(1.06,.92)", "translate(5%,-2%) rotate(4deg) scale(.92,1.1)", "translate(-1%,0) rotate(-1deg) scale(1.03,.97)", REST], ms:360},
    swing_R:    {armR:[R(0), R(-45), R(50), R(38), R(0)],
                 in:[REST, "translate(0,-3%) rotate(-7deg) scale(.95,1.07)", "translate(0,3%) rotate(9deg) scale(1.16,.84)", "translate(0,0) rotate(-2deg) scale(.98,1.03)", REST], ms:420},
    tip_hat:    {armR:[R(0), R(10), R(-32), R(8), R(0)], armL:[R(0), R(4), R(-12), R(3), R(0)],
                 in:[REST, "translate(0,3%) rotate(0deg) scale(1.08,.9)", "translate(0,-10%) rotate(0deg) scale(.93,1.1)", "translate(0,1%) rotate(0deg) scale(1.04,.96)", REST], ms:460},
    slam:       {armL:[R(0), R(-35), R(42), R(30), R(0)], armR:[R(0), R(35), R(-42), R(-30), R(0)],
                 in:[REST, "translate(0,-9%) rotate(0deg) scale(.9,1.12)", "translate(0,5%) rotate(0deg) scale(1.24,.74)", "translate(0,-1%) rotate(0deg) scale(.97,1.04)", REST], ms:440},
    beam_lean:  {armL:[R(0), R(-10), R(-28), R(-20), R(0)], armR:[R(0), R(10), R(28), R(20), R(0)],
                 in:[REST, "translate(0,1%) rotate(6deg) scale(.94,1.06)", "translate(0,0) rotate(-10deg) scale(1.1,1.1)", "translate(0,0) rotate(-6deg) scale(1.05,1.05)", REST], ms:380},
    cannon:     {weapon:["translate(0,0) rotate(0deg)", "translate(3%,0) rotate(4deg)", "translate(-13%,0) rotate(-13deg)", "translate(2%,0) rotate(2deg)", "translate(0,0) rotate(0deg)"],
                 armL:[R(0), R(6), R(-18), R(4), R(0)], armR:[R(0), R(6), R(-22), R(4), R(0)],
                 in:[REST, "translate(1%,1%) rotate(0deg) scale(.94,1.07)", "translate(-5%,1%) rotate(0deg) scale(1.16,.84)", "translate(0,0) rotate(0deg) scale(.98,1.02)", REST], ms:480},
    cast:       {armL:[R(0), R(-10), R(60), R(52), R(0)], armR:[R(0), R(10), R(-60), R(-52), R(0)], legL:[R(0), R(4), R(-14), R(-6), R(0)], legR:[R(0), R(-4), R(14), R(6), R(0)],
                 in:[REST, "translate(0,5%) rotate(0deg) scale(1.12,.86)", "translate(0,-24%) rotate(0deg) scale(.9,1.16)", "translate(0,-15%) rotate(0deg) scale(1.08,.95)", REST], ms:680},
  };

  // 준비할 때의 기울기, 발을 떼는 높이, 손목의 회전량, 뒷발 반동. 타격 프레임은 기존 공격 판정과 같다.
  const MOTION = {
    bell:[-5,4,8,6], cherry:[3,3,5,4], lemon:[-4,6,10,7], orange:[-9,7,11,10],
    horseshoe:[6,4,15,9], clover:[-3,9,6,11], bar:[5,3,7,5], grape:[-6,2,7,4],
    diamond:[3,8,8,5], watermelon:[-6,11,5,9], heart:[-4,8,10,12], skull:[7,10,6,6],
    crown:[3,5,9,6], seven:[-7,2,8,6], star:[4,6,4,4], plum:[-8,6,9,9],
    olive:[-11,3,14,8], banana:[9,7,11,12], match:[4,8,10,8], pineapple:[-7,4,11,5],
    luckycat:[5,6,12,8], popcorn:[-4,10,8,9], soda:[4,12,7,10], strawberry:[-10,4,14,10],
    dynamite:[8,3,14,6], trumpet:[-6,3,5,5], jukebox:[8,6,9,9], piggy:[-8,12,0,0],
    dart:[-9,3,13,8], jester:[10,10,12,12], genie:[-5,14,8,4], blackcat:[-12,9,6,11],
    robot:[-3,1,5,2], goose:[8,9,12,9], dragon:[-9,13,8,5]
  };
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const sequence = (a, b, c) => [R(0), R(a), R(b), R(c), R(0)];
  const poses = new Map();
  function pose(id, key, ultimate){
    const index = id + "/" + key + (ultimate ? "/ult" : "");
    if (poses.has(index)) return poses.get(index);
    const src = JUICY[key], [lean, lift, reach, kick] = MOTION[id] || [0,0,0,0];
    const mv = {...src}, dir = lean < 0 ? 1 : -1;
    const y = ultimate ? 9 : lift, x = ultimate ? 0 : lean;
    mv.in = [REST, R(x) + " " + src.in[1], `translateY(-${y}%) rotate(${-x*.65}deg) ${src.in[2]}`,
      `translateY(-${y*.28}%) rotate(${x*.35}deg) ${src.in[3]}`, REST];
    if (!ultimate && reach){
      const side = src.armR && !src.armL ? "armL" : "armR";
      if (!src[side]) mv[side] = sequence(-reach, reach*1.4, -reach*.3);
      mv[dir > 0 ? "legL" : "legR"] = sequence(-kick*dir, 1.25*kick*dir, -kick*.4*dir);
    }
    const out = Object.keys(mv).filter(k => k !== "ms").map(k => [k, mv[k].map((transform,i) =>
      ({transform,offset:OFF[i],easing:EASE[i] || "linear"}))]);
    poses.set(index, out); return out;
  }

  function path(poly, w, h){ return poly.map(([x, y], i) => `${i ? "L" : "M"}${(x * w / 100).toFixed(1)} ${(y * h / 100).toFixed(1)}`).join(" ") + " Z"; }

  function make(id, height, opts = {}){
    // 리그가 아직 없는 영웅(새 그림 전)은 통짜 그림 한 장: 몸만 숨쉬고 찌그러진다 (역할별 동작)
    const sym = DATA.symbols.symbols.find(x => x.id === id), base = opts.base || "../mockups/rubberhose/";
    const rig = DATA.rigs.rigs[id] || {art: sym.art, aspect: .85, parts: [], attack: {melee: "slam", archer: "shoot_L", mage: "beam_lean"}[sym.class] || "slam"};
    const h = height, w = Math.round(height * rig.aspect), url = `url("${base}${window.RIG?.small ? rig.art.replace(/^cut\//, "cut_s/") : rig.art}")`;   // RIG.small: 전투는 작은 그림(cut_s, 320px)
    const el = document.createElement("div"); el.className = "rig"; el.style.width = w + "px"; el.style.height = h + "px";
    const fl = document.createElement("div"); fl.className = "fl"; el.appendChild(fl);
    const inn = document.createElement("div"); inn.className = "in"; inn.style.setProperty("--d", -Math.random() * 1.6 + "s"); fl.appendChild(inn);
    const cuts = opts.parts || rig.parts;
    const holes = cuts.map(p => path(p.poly, w, h)).join(" ");
    const body = document.createElement("div"); body.className = "lay"; body.style.backgroundImage = url;
    body.style.clipPath = `path(evenodd, "M0 0 H${w} V${h} H0 Z ${holes}")`; inn.appendChild(body);
    const flat = document.createElement("div"); flat.className = "lay flat"; flat.style.backgroundImage = url; inn.appendChild(flat);
    const parts = {in:inn};
    cuts.forEach(p => {
      const d = document.createElement("div"); d.className = "lay p"; d.style.backgroundImage = url;
      d.style.clipPath = `path("${path(p.poly, w, h)}")`;
      d.style.transformOrigin = `${p.pivot[0] * w / 100}px ${p.pivot[1] * h / 100}px`;
      const idle = IDLE[p.role] || {}; d.style.setProperty("--a", idle.a); d.style.setProperty("--t", idle.t); d.style.setProperty("--d", -Math.random() * 1.6 + "s"); d.style.setProperty("--h", HUE[p.role]);
      if (p.role.startsWith("leg")) inn.insertBefore(d, body); else inn.appendChild(d);   // 다리는 몸 뒤, 팔·무기는 몸 앞
      parts[p.role] = d;
    });
    let flip = false, casting = 0;
    return {
      el, w, h, joints:parts,
      // 반환값: 때리는 순간까지 걸리는 ms (총알·피해는 이때 나가야 맞는다)
      play(name, speed = 1, timingOnly = false){
        const attack = name === "attack", key = attack ? rig.attack : name;
        const juicy = window.RIG.juice && JUICY[key], mv = juicy || MOVES[key]; if (!mv) return 0;
        const ms = mv.ms / speed, contact = juicy ? Math.round(ms * HIT) : 0, now = performance.now();
        if (timingOnly || (attack && now < casting)) return contact;
        if (!attack) casting = now + ms * .82;
        const flat = document.body.classList.contains("crowd");
        const frames = juicy ? pose(id,key,!attack) : Object.keys(mv).filter(k=>k!=="ms").map(k=>[k,mv[k].map(transform=>({transform}))]);
        for (const [k, seq] of frames){
          const tgt = k === "in" ? inn : parts[k];
          if (!tgt || (k !== "in" && (flat || quiet.matches))) continue;
          tgt._mv?.cancel();
          tgt._mv = quiet.matches ? tgt.animate([{transform:"scale(1)"},{transform:"scale(1.035)"},{transform:"scale(1)"}],ms)
            : tgt.animate(seq, {duration:ms,easing:juicy ? "linear" : "cubic-bezier(.3,.7,.4,1)"});
        }
        return contact;
      },
      face(dir){ if (rig.noflip) return; flip = (rig.faces === "L" ? -dir : dir) < 0; fl.style.transform = flip ? "scaleX(-1)" : ""; },
      // 탄이 나가는 곳 (화면 좌표). 무기가 없으면 null → 몸 가운데에서 쏜다
      muzzle(){ if (!rig.muzzle) return null; const b = el.getBoundingClientRect(), [mx, my] = rig.muzzle;
        return {x: b.left + b.width * (flip ? 100 - mx : mx) / 100, y: b.top + b.height * my / 100}; },
      // 같은 곳을 리그 상자 안 좌표(px)로: 화면을 재지 않는다 (전투는 자리 좌표에 더해 쓴다. 쏠 때마다 화면을 재면 배치 계산이 강제로 돈다)
      muzzleLocal(){ if (!rig.muzzle) return null; const [mx, my] = rig.muzzle; return {x: w * (flip ? 100 - mx : mx) / 100, y: h * my / 100, w, h}; },
      debug(on){ el.classList.toggle("dbg", on); },
    };
  }
  window.RIG = {make, MOVES, JUICY, juice: !location.search.includes("nojuice")};   // ?nojuice = 예전 동작
})();
