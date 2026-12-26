// 화면 효과 모음. 전투 시험판(battle.html)과 설정 카드(templates)가 같이 쓴다.
// 좌표는 효과를 담는 칸(container) 안의 px. FX.use(container)로 담을 곳을 정한다.
// 글자 효과(pow·label·cutin·bigwin·warn·tint)는 DOM 그대로, 나머지는 칸마다 한 장 얹는 캔버스에 그린다 (1930년대 고무호스 만화풍: 굵은 잉크 테두리 + 납작한 색). 시험: fxlab.html
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const css = `
.fx-sig,.fx-sig *{pointer-events:none}
.fx-sig{z-index:32}
.fx-sig svg{position:absolute;left:-130px;top:-130px;width:260px;height:260px;overflow:visible;animation:fx-seal 990ms ease-out both}
.fx-sig .fx-sat{transform-origin:0 0;animation:fx-orbit 950ms cubic-bezier(.15,.7,.36,.97) both}
@keyframes fx-orbit{to{transform:rotate(var(--turn))}}
@keyframes fx-seal{0%{transform:scale(.55);opacity:0}19%{transform:scale(1.05);opacity:.38}55%{opacity:.28}100%{opacity:0;transform:scale(1.22)}}
.fx-sig aside{position:absolute;display:flex;align-items:center;gap:9px;background:linear-gradient(105deg,var(--shade),#271712 90%);height:70px;border:5px solid #23150e;box-shadow:0 0 0 3px var(--lit),0 6px 0 #23150e,inset 0 0 0 2px #fffcdf5e;border-radius:36px;padding:0 19px 0 8px;color:#fff5d4;text-shadow:0 3px #20120f;font:31px/1.1 'Lilita One',Jua,sans-serif;white-space:nowrap;animation:fx-credit 1.2s both}
.fx-sig img{height:83px;width:76px;object-fit:contain}
.fx-sig aside i{font:24px 'Lilita One',Jua;color:var(--lit)}
@keyframes fx-credit{0%{translate:0 12px;opacity:0}14%,78%{translate:0 0;opacity:1}100%{translate:0 -9px;opacity:0}}
@media(prefers-reduced-motion:reduce){.fx-sig svg{display:none}.fx-sig aside{animation:none}}

.fx{position:absolute;pointer-events:none;z-index:30}
@keyframes fx-pud{0%{opacity:0}10%{opacity:1}80%{opacity:1}100%{opacity:0}}
#game>.fx-tint{inset:96px 12px auto;height:616px;border-radius:30px;z-index:24}
.fx-tint{inset:0;background:var(--c);mix-blend-mode:multiply;animation:fx-pud var(--t,2s) forwards}
.fx-label{transform:translate(-50%,-100%);font-family:Jua,sans-serif;font-size:20px;line-height:1;color:#fbf4e4;padding:6px 14px 5px;border:4px solid #1d1712;border-radius:12px;box-shadow:0 4px 0 #1d1712;white-space:nowrap;-webkit-text-stroke:3px #1d1712;paint-order:stroke;animation:fx-up 1.1s ease-out forwards}
.fx-label.epic{background:#6b3f8f}.fx-label.legendary{background:linear-gradient(90deg,#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8)}.fx-label.info{background:#1d1712;color:#f6d27c}
.fx-label.warn{background:#b03d2c;color:#fbf4e4;font-size:24px;z-index:31}   /* 보스 기술 경고 */
@keyframes fx-up{0%{transform:translate(-50%,-60%) scale(.6);opacity:0}15%{transform:translate(-50%,-100%) scale(1.1);opacity:1}75%{opacity:1}100%{transform:translate(-50%,-160%);opacity:0}}
.fx-cut{inset:0;display:flex;align-items:center;justify-content:center;background:rgba(29,23,18,.55);animation:fx-pud 1.2s forwards;z-index:55}
.fx-cut .band{position:relative;width:120%;height:200px;background:var(--bg);border-top:6px solid #1d1712;border-bottom:6px solid #1d1712;display:flex;align-items:center;justify-content:center;gap:24px;animation:fx-band 1.2s ease-out forwards}
.fx-cut img{height:230px;margin-top:-30px;filter:drop-shadow(0 6px 0 rgba(0,0,0,.3))}
.fx-cut b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:56px;color:#fbf4e4;-webkit-text-stroke:6px #1d1712;paint-order:stroke}
/* 만화 효과 글자 (POW! BANG!): 잉크 별 모양 바탕 + Shrikhand 글자 */
.fx-pow{width:0;height:0;z-index:40}
.fx-pow i,.fx-pow s{position:absolute;left:50%;top:50%;width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);clip-path:polygon(50% 0,61% 22%,85% 9%,78% 35%,100% 42%,80% 58%,93% 82%,66% 76%,55% 100%,44% 78%,18% 92%,24% 66%,0 55%,20% 41%,8% 16%,34% 24%)}
.fx-pow i{background:#1d1712;transform:scale(1.14)}
.fx-pow s{background:var(--c)}
.fx-pow b.ko,.fx-win b.ko{font-family:Jua,sans-serif}   /* 한글: Shrikhand·Lilita 에는 없다 */
.fx-pow b{position:absolute;left:50%;top:50%;transform:translate(-50%,-52%) rotate(var(--r));font-family:'Lilita One',sans-serif;font-weight:400;font-size:var(--f);line-height:1;white-space:nowrap;color:#fbf4e4;-webkit-text-stroke:calc(var(--f) / 5) #1d1712;paint-order:stroke;text-shadow:0 3px 0 #1d1712}
.fx-pow{animation:fx-pow .62s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes fx-pow{0%{transform:scale(.1) rotate(calc(var(--r) * -2));opacity:1}22%{transform:scale(1.22) rotate(var(--r))}38%{transform:scale(1) rotate(var(--r))}78%{transform:scale(1) rotate(var(--r));opacity:1}100%{transform:scale(1.1) translateY(-14px) rotate(var(--r));opacity:0}}
@keyframes fx-band{from{transform:translateX(100%)}25%,80%{transform:translateX(0)}to{transform:translateX(-100%)}}
/* ===== 카지노 연출: 동전·칩 분수 · 큰 승리 간판 · 보스 경고 컷인 · 반짝 별 터짐 ===== */
.fx-win{width:0;height:0;z-index:58}
.fx-win .ry{position:absolute;left:-280px;top:-280px;width:560px;height:560px;border-radius:50%;background:repeating-conic-gradient(rgba(246,210,124,.55) 0 10deg,transparent 10deg 20deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 66%);mask:radial-gradient(circle,#000 8%,transparent 66%);animation:fx-wry 1.2s linear forwards}
@keyframes fx-wry{0%{transform:rotate(0) scale(.3);opacity:0}15%,80%{opacity:1}100%{transform:rotate(70deg) scale(1.1);opacity:0}}
.fx-win .pl{position:absolute;left:0;top:0;padding:14px 36px 12px;border-radius:24px;white-space:nowrap;text-align:center;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 70%);border:6px solid #1d1712;
  box-shadow:inset 0 0 0 4px #c9a23a,0 8px 0 #1d1712,0 0 44px rgba(246,210,124,.6);animation:fx-win 1.2s cubic-bezier(.2,1.3,.4,1) forwards}
.fx-win .pl::before,.fx-win .pl::after{content:"";position:absolute;left:20px;right:20px;height:12px;background:radial-gradient(circle,#fff6cf 0 3px,#f6d27c 4px,transparent 5.5px) 0 50%/20px 12px repeat-x;animation:fx-bl .16s steps(2) infinite}
.fx-win .pl::before{top:-9px}.fx-win .pl::after{bottom:-9px;animation-direction:reverse}
@keyframes fx-bl{to{background-position:10px 50%}}
.fx-win b{display:block;font-family:'Lilita One',sans-serif;font-weight:400;font-size:66px;line-height:1.05;color:#f6d27c;-webkit-text-stroke:8px #1d1712;paint-order:stroke;text-shadow:0 6px 0 #1d1712}
.fx-win.mega b{color:#ffb36a}.fx-win.jp b{font-size:80px;color:#fff3c4}
.fx-win small{display:block;margin-top:2px;font-family:Jua,sans-serif;font-size:22px;color:#fbf4e4}
@keyframes fx-win{0%{transform:translate(-50%,-50%) rotate(-4deg) scale(.2);opacity:0}18%{transform:translate(-50%,-50%) rotate(-4deg) scale(1.12);opacity:1}30%,82%{transform:translate(-50%,-50%) rotate(-4deg) scale(1);opacity:1}100%{transform:translate(-50%,-50%) rotate(-4deg) scale(1.3);opacity:0}}
/* 보스 포스터. 밝은 무대와 전구만 움직이고 글자와 그림은 똑바로 둔다. */
.fx-warn{inset:0;z-index:56;overflow:hidden;pointer-events:none;background:linear-gradient(transparent 4%,#170e0dcc 26%,#170e0d9e 43%,transparent 64%);animation:fx-showbill 1.55s both}
.fx-warn *{pointer-events:none}
.fx-warn .fx-bill{position:absolute;left:23px;right:23px;height:308px;margin-top:-154px;display:flex;align-items:center;gap:14px;padding:20px 24px 20px 8px;border-radius:48px;border:7px solid #241411;background:radial-gradient(ellipse at 54% -45%,var(--bill),#291617 92%);box-shadow:0 10px #170d08,0 0 0 4px #ecbd66,inset 0 0 0 5px #975e2b,inset 0 0 0 10px #ffdd8d,inset 0 0 0 15px #291616}
.fx-warn .fx-bill::before,.fx-warn .fx-bill::after{content:"";position:absolute;left:46px;right:46px;height:18px;top:17px;background:radial-gradient(circle,#fff9d8 0 4px,#dca346 5px,#eeb45644 6px,transparent 9px) 0 50%/32px 18px;animation:fx-footlights .85s steps(2) infinite}
.fx-warn .fx-bill::after{top:auto;bottom:17px;animation-direction:reverse}
.fx-warn .fx-portrait{position:relative;flex:none;width:264px;height:264px;display:flex;align-items:center;justify-content:center}
.fx-warn .fx-portrait::before{content:"";position:absolute;inset:16px;border-radius:50%;border:6px solid #2a1514;background:repeating-conic-gradient(#fffcdd22 0deg 11.25deg,transparent 11.25deg 22.5deg),radial-gradient(#fff3ae 20%,#de9133 86%);box-shadow:0 0 0 5px #ffda88,0 0 0 9px #321811;animation:fx-halo 1.6s ease-out both}
.fx-warn .fx-portrait img{position:relative;object-fit:contain;width:275px;height:296px;max-width:none}
.fx-warn .fx-type{flex:1;min-width:0;text-align:center;display:flex;align-items:center;flex-direction:column;gap:10px}
.fx-warn .fx-type em{padding:6px 20px 5px;background:#ffe4a1;border-radius:30px;border:4px solid #201412;color:#4c2018;font:23px/1 'Lilita One',Jua,sans-serif;letter-spacing:1px}
.fx-warn .fx-type b{font:46px/1.1 'Lilita One',Jua,sans-serif;color:#fff5da;-webkit-text-stroke:7px #1d110c;paint-order:stroke;text-shadow:0 6px #1d110c;white-space:nowrap}
.fx-warn .fx-type b.ko{font-family:Jua,sans-serif}
.fx-warn .fx-type small{font:24px/1.2 Jua,sans-serif;color:#ffdc89;padding-top:10px;border-top:2px solid #f7c67799;width:96%;text-wrap:balance}
@keyframes fx-footlights{50%{background-position:16px 50%}}
@keyframes fx-halo{from{transform:rotate(-26deg)}to{transform:rotate(12deg)}}
@keyframes fx-showbill{0%{opacity:0;transform:translateY(26px)}12%,82%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-16px)}}
@media(prefers-reduced-motion:reduce){.fx-warn,.fx-warn .fx-bill::before,.fx-warn .fx-bill::after,.fx-warn .fx-portrait::before{animation:none}}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  let box = document.body;
  // "--c" 같은 CSS 변수는 Object.assign 으로는 안 들어간다 (조용히 무시됨) → setProperty 로 넣는다
  const mk = (cls, x, y, style = {}) => { const d = document.createElement("div"); d.className = "fx " + cls; if (x != null){ d.style.left = x + "px"; d.style.top = y + "px"; }
    for (const k in style) k.startsWith("--") ? d.style.setProperty(k, style[k]) : d.style[k] = style[k]; box.appendChild(d); return d; };
  const gone = (d, ms) => setTimeout(() => d.remove(), ms);

  // ===================== 캔버스 렌더러 =====================
  // 칸(container)마다 캔버스 한 장을 얹고, rAF 하나로 살아 있는 칸만 그린다. 아무것도 없으면 멈추고 캔버스를 숨긴다.
  // 그림은 셋: 효과(E: 제 손으로 그리는 모양) · 알갱이(P: 미리 그려 둔 조각을 찍는다, 모두 합쳐 500개까지) · 피해 숫자.
  // 사라질 때는 흐려지지 않고 작아진다 (셀 만화처럼). 삐죽한 모양은 60~70ms 마다 씨앗을 바꿔 손그림처럼 떨린다.
  const INK = "#1d1712", CREAM = "#fbf4e4", WHITE = "#fffbea", GOLD = "#f6d27c", GOLD2 = "#e0a83c", RED = "#b03d2c", ORG = "#ff8a3a";
  const SMK = [CREAM, "#efe3c8", CREAM, "#b3a691"], GREY = ["#8d8277", "#a89c8c", "#6e645c"];
  const PI = Math.PI, TAU = PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const hash = n => { n = Math.sin(n * 127.1 + 31.7) * 43758.5453; return n - Math.floor(n); };
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => clamp((t - a) / (b - a));
  const eo = k => 1 - (1 - k) ** 3, back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const cvs = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  // 색: 어떤 CSS 색이 와도 #rrggbb 로 바꿔서 섞는다
  let probe = null; const hexC = new Map();
  const hex = col => { let v = hexC.get(col); if (v) return v; probe = probe || cvs(1, 1).getContext("2d"); probe.fillStyle = "#000"; probe.fillStyle = col; v = probe.fillStyle;
    if (v[0] !== "#"){ const m = v.match(/[\d.]+/g) || [0, 0, 0]; v = "#" + m.slice(0, 3).map(n => (+n | 256).toString(16).slice(1)).join(""); } hexC.set(col, v); return v; };
  const ch = (h, i) => parseInt(h.substr(i, 2), 16);
  const mix = (a, b, t) => { a = hex(a); b = hex(b); const p = i => Math.round(ch(a, i) * (1 - t) + ch(b, i) * t); return `rgb(${p(1)},${p(3)},${p(5)})`; };
  const rgba = (col, al) => { col = hex(col); return `rgba(${ch(col, 1)},${ch(col, 3)},${ch(col, 5)},${al})`; };

  // ----- 모양 그리기 -----
  // 삐죽삐죽 만화 별. jit = 흐트러짐(0이면 반듯한 별), sd = 씨앗
  function burstPath(c, x, y, R, r, n, rot, jit, sd){ c.beginPath();
    for (let i = 0; i < n * 2; i++){ const a = rot + (i + (jit ? (hash(sd + i * 3.1) - .5) * jit : 0)) * PI / n, q = (i & 1 ? r : R) * (jit ? 1 + (hash(sd + i * 7.7) - .5) * jit * (i & 1 ? .5 : 1) : 1); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); }
  // 잉크 테두리(바깥쪽 lw px) + 색 채우기
  const inkFill = (c, fill, lw) => { c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = fill; c.fill(); };
  // 탄 모양 (bullet 의 big 자리에 이름을 넘긴다). 원점 = 탄 머리, x축 = 날아가는 쪽. up = 돌리지 않고 늘 바로 선다
  const SHOTS = {
    arrow(c, n, col, hi){ const l = Math.min(n, 36); c.beginPath(); c.moveTo(-l, 0); c.lineTo(4, 0); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = "#e9d2a0"; c.stroke();
      c.beginPath(); c.moveTo(17, 0); c.lineTo(2, -8); c.lineTo(6, 0); c.lineTo(2, 8); c.closePath(); inkFill(c, col, 2.5);
      c.beginPath(); c.moveTo(-l, 0); c.lineTo(-l - 8, -7); c.lineTo(-l + 4, -7); c.lineTo(-l + 10, 0); c.lineTo(-l + 4, 7); c.lineTo(-l - 8, 7); c.closePath(); inkFill(c, hi, 2); },
    coin(c, n, col, hi, t){ const w = Math.abs(Math.cos(t / 55)) * 9 + 2; c.beginPath(); c.ellipse(0, 0, w, 10, 0, 0, TAU); inkFill(c, "#f6d27c", 3); c.beginPath(); c.ellipse(0, 0, w * .55, 6, 0, 0, TAU); c.lineWidth = 2; c.strokeStyle = "#b8860b"; c.stroke(); },
    star(c, n, col, hi, t){ c.rotate(t / 70); c.beginPath(); for (let i = 0; i < 10; i++){ const a = i * PI / 5, r = i % 2 ? 5.5 : 13; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); inkFill(c, col, 3); c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fillStyle = hi; c.fill(); },
    leaf(c, n, col, hi, t){ c.rotate(Math.sin(t / 45) * .7); c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, -12, 14, 0); c.quadraticCurveTo(0, 12, -14, 0); c.closePath(); inkFill(c, col, 3); c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.lineWidth = 2; c.strokeStyle = hi; c.stroke(); },
    orb(c, n, col, hi, t){ const r = 9 + Math.sin(t / 40) * 1.5; c.beginPath(); c.arc(0, 0, r + 6, 0, TAU); c.globalAlpha = .3; c.fillStyle = col; c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, r, 0, TAU); inkFill(c, col, 3); c.beginPath(); c.arc(-3, -3, r * .35, 0, TAU); c.fillStyle = hi; c.fill(); },
    flame(c, n, col, hi, t){ const f = 1 + Math.sin(t / 28) * .18; c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(2, -11 * f, -24 * f, 0); c.quadraticCurveTo(2, 11 * f, 10, 0); c.closePath(); inkFill(c, col, 3); c.beginPath(); c.moveTo(7, 0); c.quadraticCurveTo(1, -5, -11 * f, 0); c.quadraticCurveTo(1, 5, 7, 0); c.closePath(); c.fillStyle = "#ffe9a0"; c.fill(); },
    bubble(c, n, col, hi){ c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.globalAlpha = .6; c.fillStyle = hi; c.fill(); c.globalAlpha = 1; c.lineWidth = 2.5; c.strokeStyle = col; c.stroke(); c.beginPath(); c.arc(-3.5, -3.5, 2.6, 0, TAU); c.fillStyle = WHITE; c.fill(); },
    pellet(c, n, col, hi){ c.beginPath(); c.moveTo(-9, 0); c.lineTo(-9 - Math.min(n, 20), 0); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(0, 0, 7.5, 0, TAU); inkFill(c, col, 3); c.beginPath(); c.arc(-2, -2.5, 2.4, 0, TAU); c.fillStyle = hi; c.fill(); },
    note(c, n, col){ c.beginPath(); c.moveTo(4, 5); c.lineTo(4, -15); c.lineTo(13, -11); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = col; c.stroke(); c.beginPath(); c.ellipse(-2, 6, 7, 5.5, -.3, 0, TAU); inkFill(c, col, 3); },
  };
  ["coin", "star", "bubble", "orb", "note"].forEach(k => SHOTS[k].up = true);
  const spiky = c => { c.lineJoin = "miter"; c.miterLimit = 4; };
  // 울퉁불퉁한 닫힌 곡선 (점 사이 가운데를 이어 둥글게). sy = 세로 눌림
  function blobPath(c, x, y, R, n, sy){ const X = i => x + Math.cos(i / n * TAU) * R(i % n), Y = i => y + Math.sin(i / n * TAU) * R(i % n) * sy; c.beginPath(); c.moveTo((X(n - 1) + X(0)) / 2, (Y(n - 1) + Y(0)) / 2);
    for (let i = 0; i < n; i++) c.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2); c.closePath(); }
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ----- 미리 그려 두는 조각 (2배 크기, 가운데가 원점) -----
  const SS = 2, sprites = new Map();
  const spr = (key, size, draw) => { let s = sprites.get(key); if (s) return s; if (sprites.size > 240) sprites.clear();
    s = cvs(size * SS, size * SS); const c = s.getContext("2d"); c.scale(SS, SS); c.translate(size / 2, size / 2); c.lineJoin = c.lineCap = "round"; draw(c); sprites.set(key, s); return s; };
  // 뭉게구름: 동그라미 여덟 개를 겹친 덩어리. 잉크판은 조금 크게 찍어 테두리가 된다 (여러 개가 겹치면 한 덩어리로 보인다)
  const lumps = v => { const o = [[0, 0, 15]]; for (let i = 0; i < 7; i++){ const a = i / 7 * TAU + hash(v * 9 + i) * .5, r = 8.5 + hash(v * 17 + i) * 4.5; o.push([Math.cos(a) * (24 - r), Math.sin(a) * (24 - r), r]); } return o; };
  const blob = (c, B, dx = 0, dy = 0, gr = 0) => { c.beginPath(); for (const [x, y, r] of B){ c.moveTo(x + dx + r + gr, y + dy); c.arc(x + dx, y + dy, r + gr, 0, TAU); } };
  const sInk = v => spr("pi" + v, 64, c => { c.fillStyle = INK; blob(c, lumps(v)); c.fill(); });
  const sPuff = (v, col) => spr("pf" + v + col, 64, c => { const B = lumps(v); blob(c, B); c.fillStyle = mix(col, INK, .24); c.fill(); c.save(); c.clip(); blob(c, B, -2.5, -3.5, -1); c.fillStyle = col; c.fill(); c.restore();
    c.fillStyle = mix(col, "#ffffff", .7); c.beginPath(); c.ellipse(-9, -11, 6.5, 3.6, -.6, 0, TAU); c.fill();
    c.strokeStyle = mix(col, INK, .5); c.lineWidth = 2.2; c.beginPath(); c.arc(6, 4, 7, .2, 3.5); c.stroke(); c.beginPath(); c.arc(-9, 8, 4.5, 1.2, 3.9); c.stroke(); });
  const sStar = col => spr("st" + col, 32, c => { burstPath(c, 0, 0, 13.5, 4.4, 4, -PI / 2, 0, 0); inkFill(c, col, 2.2); burstPath(c, 0, 0, 6.5, 2.2, 4, -PI / 2, 0, 0); c.fillStyle = mix(col, "#ffffff", .75); c.fill(); });
  const sGlow = col => spr("gl" + col, 64, c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 32); g.addColorStop(0, rgba(col, .95)); g.addColorStop(.4, rgba(col, .45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-32, -32, 64, 64); });
  const sCoin = () => spr("coin", 32, c => { c.beginPath(); c.arc(0, 0, 12.5, 0, TAU); inkFill(c, GOLD, 2.4); c.beginPath(); c.arc(0, 0, 8.4, 0, TAU); c.lineWidth = 2; c.strokeStyle = GOLD2; c.stroke();
    burstPath(c, 0, 0, 5.2, 2.3, 5, -PI / 2, 0, 0); c.fillStyle = GOLD2; c.fill(); c.beginPath(); c.arc(0, 0, 10.4, 3.5, 4.9); c.lineWidth = 2.2; c.strokeStyle = "#fff6cf"; c.stroke(); });
  const sChip = col => spr("chip" + col, 32, c => { c.beginPath(); c.arc(0, 0, 12.5, 0, TAU); inkFill(c, col, 2.4); c.lineCap = "butt"; c.setLineDash([4.9, 5.9]); c.beginPath(); c.arc(0, 0, 10.3, 0, TAU); c.lineWidth = 4.4; c.strokeStyle = CREAM; c.stroke();
    c.setLineDash([]); c.beginPath(); c.arc(0, 0, 5.8, 0, TAU); c.lineWidth = 1.8; c.stroke(); });
  // 칩 조각: 깨진 쐐기 (바깥 호 + 들쭉날쭉한 안쪽)
  const sShard = (col, v) => spr("sh" + v + col, 32, c => { const a0 = v * 2.1, sp = 1.2 + v * .25, m = a0 + sp / 2; c.translate(-Math.cos(m) * 8, -Math.sin(m) * 8);
    c.beginPath(); c.arc(0, 0, 14, a0, a0 + sp); c.lineTo(Math.cos(a0 + sp * .7) * 4, Math.sin(a0 + sp * .7) * 4); c.lineTo(Math.cos(m) * 7, Math.sin(m) * 7); c.lineTo(Math.cos(a0 + sp * .25) * 2.5, Math.sin(a0 + sp * .25) * 2.5); c.closePath(); inkFill(c, col, 2.3);
    c.lineCap = "butt"; c.setLineDash([4, 4.5]); c.beginPath(); c.arc(0, 0, 11.2, a0 + .15, a0 + sp - .15); c.lineWidth = 3.4; c.strokeStyle = CREAM; c.stroke(); });
  // 불꽃 혀: 끝이 휜 물방울. 잉크 → 주황 → 노랑·흰 심 세 겹으로 찍는다
  const tear = (c, s, oy) => { c.beginPath(); c.moveTo(5 * s, oy - 28 * s); c.bezierCurveTo(7 * s, oy - 14 * s, 17 * s, oy - 5 * s, 16 * s, oy + 8 * s); c.arc(0, oy + 8 * s, 16 * s, 0, PI); c.bezierCurveTo(-17 * s, oy - 4 * s, -5 * s, oy - 13 * s, 5 * s, oy - 28 * s); c.closePath(); };
  const sFlame = i => spr("fl" + i, 64, c => { if (i === 2){ tear(c, .6, 7); c.fillStyle = GOLD; c.fill(); tear(c, .3, 13); c.fillStyle = WHITE; c.fill(); } else { tear(c, 1, 0); c.fillStyle = i ? ORG : INK; c.fill(); } });

  // ----- 칸마다 한 장 -----
  const LAY = new WeakMap(), pool = []; let PMAX = 500, act = [], raf = 0, last = 0, frozen = false, stale = 0, PN = 0, noCv = false, cost = 0, nraf = 0, due = false; const RAF0 = window.requestAnimationFrame;
  // 밀집 전투 중 24프레임 평균이 25ms보다 길면 다음 밀도 전환까지 효과 레이어의 픽셀 수만 줄인다.
  let slowFrames=0, frameTime=0, economize=false;
  function watchDraw(dt){
    if(PMAX>110 || economize || dt<1)return;
    frameTime+=Math.min(dt,50);
    if(++slowFrames<24)return;
    if(frameTime>600){economize=true;stale++;}
    slowFrames=frameTime=0;
  }
  function mkLayer(el, z){ let cv, c; try { cv = document.createElement("canvas"); c = cv.getContext("2d"); if (!c) return null; cv.width = cv.height = 1; cv.className = z===30 ? "fx-cv mx-field" : "fx-cv";
      cv.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;display:none;z-index:" + z; el.appendChild(cv); } catch (e) { c = null; }
    return c ? {el, cv, c, fx: [], ps: [], nm: [], on: false, w: 0, h: 0, K: 1, top: 0, bot: 0, ver: -1, n: 0, z2: z !== 30} : null; }
  // z 를 주면 창(모달) 위에 띄우는 둘째 장 (동전 분수·별 터짐을 창 위에 뿌릴 때)
  function getLayer(z){ if (noCv || !box) return null; let o = LAY.get(box); if (!o) LAY.set(box, o = {}); const key = z ? "t" : "m"; let L = o[key];
    if (L === undefined){ L = o[key] = mkLayer(box, z || 30); if (!L) noCv = true; } if (L && z) L.cv.style.zIndex = z; return L; }
  // 크기 맞추기: 칸의 논리 크기 × (기기 배율 × 화면에 보이는 축소율, 보통 1~2). 긴 화면(--gt/--gb)에서는 위아래로 그만큼 넓힌다. 칸에 크기가 없으면 false.
  // 깨어날 때, 창 크기가 바뀔 때, 그리는 동안은 1.5초쯤마다 다시 잰다
  function fit(L){ const el = L.el, w = el.clientWidth, h = el.clientHeight; if (!w || !h) return false; if (L.cv.parentNode !== el) el.appendChild(L.cv);
    const cs = getComputedStyle(el), open = cs.overflow === "visible", bt = Math.max(0, open && +cs.getPropertyValue("--gt") || 0), bb = Math.max(0, open && +cs.getPropertyValue("--gb") || 0), hh = h + bt + bb;
    // 밀집 전투에서 축소된 저해상도 화면은 효과만 0.625배까지 허용한다. 실제 표시 픽셀 수보다 크게 그리는 비용을 줄인다.
    const constrained = window.__ANDROID && !L.z2 && PMAX <= 110;
    const limit = constrained ? (economize ? .68 : .95) : economize && !L.z2 ? .8 : PMAX <= 110 ? 1.2 : PMAX <= 220 ? 1.6 : 2;
    const K = Math.min(clamp((window.devicePixelRatio || 1) * (window.__VS || 1) * (el.getBoundingClientRect().width / (el.offsetWidth || w) || 1), PMAX <= 110 ? .625 : 1, limit), Math.sqrt(6e6 / (w * hh))), W = Math.round(w * K), H = Math.round(hh * K);
    if (L.cv.width !== W || L.cv.height !== H){ L.cv.width = W; L.cv.height = H; } L.W = W; L.H = H;
    const s = L.cv.style; s.top = -bt + "px"; s.width = w + "px"; s.height = hh + "px"; L.w = w; L.h = h; L.K = K; L.top = bt; L.bot = bb; L.ver = stale; return true; }
  // 깨어날 때: 화면 크기가 그대로면(stale 같음) 전에 잰 크기를 그대로 쓴다. 싸움이 많으면 껐다 켜기를 계속해서, 매번 재면 그것만으로 프레임이 밀렸다
  function wake(L){ if (!L.on){ if (L.ver === stale && L.W){ if (L.cv.width !== L.W){ L.cv.width = L.W; L.cv.height = L.H; } } else if (!fit(L)) return false; L.on = true; act.push(L); L.cv.style.display = "block"; }
    if (!raf && !frozen){ last = performance.now(); raf = requestAnimationFrame(tick); } return true; }
  // 화면이 안 보일 때(다른 탭)는 그리지 않는다: rAF 가 멈춘 사이 효과가 쌓였다가 한꺼번에 터지지 않게
  function lay(z){ if (document.hidden) return null; const L = getLayer(z); return L && wake(L) ? L : null; }
  // 시계는 지금의 requestAnimationFrame 을 따른다 (자동 시험 #bot·#selftest 는 이것을 setTimeout 으로 바꿔 빨리 돌린다).
  // 그렇게 바뀌어 있으면 매번 그리지 않고, 브라우저의 진짜 rAF 가 한 번 돌 때마다 한 번만 그린다: 효과의 시간·onHit 은 그대로 가고, 안 보이는 화면을 그리느라 시험이 느려지지 않는다
  function tick(){ raf = 0; if (frozen) return; raf = -1; const now = performance.now(), dt = clamp(now - last, 0, 100), real = window.requestAnimationFrame === RAF0 || !!window.requestAnimationFrame.__real; last = now;
    if (!real && !nraf) nraf = RAF0.call(window, () => { nraf = 0; due = true; });
    if(real)watchDraw(dt);
    step(dt, real || due); due = false; cost = performance.now() - now; raf = act.length ? requestAnimationFrame(tick) : 0; }
  // 고리는 늘 하나: 그리는 중(raf = -1)에 효과가 새 효과를 불러도(wake) 고리를 하나 더 걸지 않는다. 전에는 그때마다 고리가 하나씩 늘어 폰에서 한 프레임에 수백 번 다시 그렸다 (효과가 다 끝나야 풀림)
  // 효과 하나가 그리다 오류를 내도 화면이 얼어붙지 않게: 그 칸의 효과를 비우고 오류는 따로 던진다
  function step(dt, draw){ for (let i = act.length - 1; i >= 0; i--){ const L = act[i];
      try { frame(L, dt, draw); } catch (err){ L.fx.length = L.nm.length = 0; for (const p of L.ps){ pool.push(p); PN--; } L.ps.length = 0; setTimeout(() => { throw err; }); }
      if (!L.fx.length && !L.ps.length && !L.nm.length){ L.on = false; act.splice(i, 1); L.cv.style.display = "none"; if (L.z2) L.cv.width = L.cv.height = 1; else if (!draw){ L.c.setTransform(1, 0, 0, 1, 0, 0); L.c.clearRect(0, 0, L.cv.width, L.cv.height); } } } }
  addEventListener("resize", () => { stale++; });
  const T0 = L => L.c.setTransform(L.K, 0, 0, L.K, 0, L.top * L.K);
  const TR = (L, x, y, a, sx = 1, sy = sx) => { const k = L.K, co = Math.cos(a) * k, si = Math.sin(a) * k; L.c.setTransform(co * sx, si * sx, -si * sy, co * sy, x * k, (y + L.top) * k); };
  // 끝날 때 부르는 함수(onHit 등)는 그 효과가 있던 칸을 담을 곳으로 잡고 부른다. 거기서 난 오류가 그리기를 멈추지 않게 따로 던진다
  function fire(L, fn, a){ const b = box; box = L.el; try { fn(a); } catch (err){ setTimeout(() => { throw err; }); } box = b; }

  // 효과: d ms 동안 매 프레임 f(c, k(0~1), t(ms), e) 로 그린다. z 0 = 바닥, 1 = 보통, 2 = 맨 위. end = 끝나는 순간 한 번
  function E(L, d, z, f, delay = 0){ const e = {t: -delay, d, z, f, end: null, nw: 1}; L.fx.push(e); return e; }
  const after = (L, ms, fn) => { E(L, ms, 9, null).end = fn; };
  // 알갱이. k 0 = 뭉게(잉크·속·심 겹쳐 찍기) · 1 = 조각 한 장(별·동전·파편) · 2 = 꼬리 달린 불똥/잉크 속도선.
  // 손맛(FX.juice)이 꺼져 있으면 알갱이는 만들지 않는다 (효과의 큰 모양만 남아 가볍다).
  // o: d 늦게 시작 · g 중력 · dr 감속 · r/vr 돌기 · i/i1/i2 조각 · c 색 · fl 바닥(튕김) · sp 동전 뒤집기 · sh 줄어들기 시작(0~1) · gw 커짐 · lo 덜 중요(붐비면 뺀다)
  function P(L, k, x, y, vx, vy, l, s, o){ if (!FX.juice || PN >= PMAX || (o.lo && PN > PMAX * .7)) return null; const p = pool.pop() || {}; PN++;
    p.k = k; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = l; p.s = s; p.a = -(o.d || 0); p.g = o.g || 0; p.dr = o.dr || 0; p.r = o.r || 0; p.vr = o.vr || 0; p.q = 0;
    p.i = o.i || null; p.i1 = o.i1 || null; p.i2 = o.i2 || null; p.c = o.c || GOLD; p.fl = o.fl == null ? 1e9 : o.fl; p.sp = o.sp || 0; p.sh = o.sh || .55; p.gw = o.gw || 0; p.m = o.flip ? -1 : 1; L.ps.push(p); return p; }
  const puff = (L, x, y, vx, vy, l, s, col = CREAM, d = 0, g = -30) => { const v = Math.random() * 3 | 0; return P(L, 0, x, y, vx, vy, l, s, {d, g, dr: 4.5, r: rnd(0, TAU), vr: rnd(-2.5, 2.5), i: sInk(v), i1: sPuff(v, col), sh: .4, gw: .3}); };
  const spark = (L, x, y, a, v, l, s, col, d = 0) => P(L, 2, x, y, Math.cos(a) * v, Math.sin(a) * v, l, s, {c: col, g: 520, dr: 3, lo: 1, d});
  const inkline = (L, x, y, a, v, l, s) => P(L, 2, x, y, Math.cos(a) * v, Math.sin(a) * v, l, s, {c: INK, dr: 7, lo: 1});
  const star = (L, x, y, vx, vy, l, s, col, d = 0, g = 0) => P(L, 1, x, y, vx, vy, l, s, {i: sStar(col), dr: 4, vr: rnd(-7, 7), r: rnd(0, TAU), d, g, sh: .6});
  const glow = (L, x, y, d, col, al) => { const c = L.c; c.globalAlpha = al; c.drawImage(sGlow(col), x - d / 2, y - d / 2, d, d); c.globalAlpha = 1; };
  // 불똥 한 개의 모양: 나아가는 쪽이 뭉툭하고 뒤로 가늘어지는 연 꼴
  function kite(c, p){ const v = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / v, uy = p.vy / v, w = p.s * p.q * .5 + .5, n = clamp(v * .06, p.s * 1.2, 64) * (.4 + p.q * .6) * Math.min(1, .5 + p.a / 120), x = p.x, y = p.y;
    c.moveTo(x - ux * n, y - uy * n); c.lineTo(x - uy * w, y + ux * w); c.lineTo(x + ux * w * 1.3, y + uy * w * 1.3); c.lineTo(x + uy * w, y - ux * w); c.closePath(); }

  function drawPs(L, dt, draw){ const ps = L.ps, c = L.c, s = dt / 1000; let w = 0, n0 = 0, n1 = 0, n2 = 0, n3 = 0;
    for (let i = 0; i < ps.length; i++){ const p = ps[i]; p.a += dt; if (p.a >= p.l){ pool.push(p); PN--; continue; } ps[w++] = p; if (p.a < 0){ p.q = 0; continue; }
      p.vy += p.g * s; if (p.dr){ const f = 1 - Math.min(1, p.dr * s); p.vx *= f; p.vy *= f; } p.x += p.vx * s; p.y += p.vy * s; p.r += p.vr * s;
      if (p.y > p.fl && p.vy > 0){ p.y = p.fl; p.vy *= -.5; p.vx *= .6; p.vr *= .5; if (p.vy > -70){ p.vy = p.g = p.vx = p.vr = 0; } }
      const k = p.a / p.l; p.q = p.k === 2 ? 1 - k : (k < .15 ? back(k / .15) : 1) * (1 + p.gw * k) * (k > p.sh ? 1 - ((k - p.sh) / (1 - p.sh)) ** 2 : 1);
      p.k === 0 ? (n0++, p.i2 && n3++) : p.k === 1 ? n1++ : n2++; }
    ps.length = w; if (!draw) return;
    if (n0){ for (let i = 0; i < w; i++){ const p = ps[i]; if (p.k || p.q <= 0) continue; const d = p.s * p.q, o = d + Math.min(8.5, d * .3); TR(L, p.x, p.y, p.r, p.m, 1); c.drawImage(p.i, -o / 2, -o / 2, o, o); }
      for (let i = 0; i < w; i++){ const p = ps[i]; if (p.k || p.q <= 0) continue; const d = p.s * p.q; TR(L, p.x, p.y, p.r, p.m, 1); c.drawImage(p.i1, -d / 2, -d / 2, d, d); }
      if (n3) for (let i = 0; i < w; i++){ const p = ps[i]; if (p.k || !p.i2 || p.q <= 0) continue; const d = p.s * p.q; TR(L, p.x, p.y, p.r, p.m, 1); c.drawImage(p.i2, -d / 2, -d / 2, d, d); }
      T0(L); }
    if (n2){ let cur = null, any = 0; c.beginPath(); for (let i = 0; i < w; i++){ const p = ps[i]; if (p.k === 2 && p.q > 0 && p.c !== INK){ kite(c, p); any = 1; } }
      if (any){ c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); }
      for (let i = 0; i < w; i++){ const p = ps[i]; if (p.k !== 2 || p.q <= 0) continue; if (p.c !== cur){ if (cur) c.fill(); cur = p.c; c.fillStyle = cur; c.beginPath(); } kite(c, p); } if (cur) c.fill(); }
    if (n1){ for (let i = 0; i < w; i++){ const p = ps[i]; if (p.k !== 1 || p.q <= 0) continue; const d = p.s * p.q, sx = p.sp ? Math.cos(p.a * p.sp) : 1; TR(L, p.x, p.y, p.r, sx > -.12 && sx < .12 ? .12 : sx, 1); c.drawImage(p.i, -d / 2, -d / 2, d, d); } T0(L); } }

  // ----- 피해 숫자: 글자는 뜰 때 한 번만 큰 판(칸 48개)에 그려 두고, 매 프레임 그 칸을 찍는다. 48개를 넘으면 가장 오래된 것부터 덮어쓴다 -----
  // [글자 크기, 위 색, 아래 색(없으면 한 색), 테두리, 머무는 ms, 떠오르는 px]
  const NK = {"": [26, CREAM, null, 5.5, 700, 56], crit: [38, "#ffe08a", "#e2452c", 7, 860, 66], huge: [52, "#ffd27a", "#e2452c", 8, 960, 72], heal: [34, "#9be07a", null, 6, 800, 56], blk: [22, "#9ad7ff", null, 5, 700, 44]};
  const NS = 1.5, NW = 256, NH = 128, NCOL = 6, NMAX = 48, nOwn = new Array(NMAX).fill(null); let NA = null, NC = null, nNext = 0;
  function numTile(i, text, st){ if (!NA){ NA = cvs(NW * NCOL, NH * NMAX / NCOL); NC = NA.getContext("2d"); try { document.fonts.load("26px 'Lilita One'"); } catch (e) {} }
    const c = NC, x0 = i % NCOL * NW, y0 = (i / NCOL | 0) * NH, fs = st[0] * NS, lw = st[3] * NS; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(x0, y0, NW, NH);
    c.font = fs + "px 'Lilita One',Jua,sans-serif"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; const s = Math.min(1, (NW - 6) / (c.measureText(text).width + lw + 4));
    c.setTransform(s, 0, 0, s, x0 + NW / 2, y0 + NH / 2 + fs * .34); c.strokeStyle = INK; c.lineWidth = lw; c.strokeText(text, 0, 2.6 * NS); c.strokeText(text, 0, 0);
    if (st[2]){ const g = c.createLinearGradient(0, -fs * .74, 0, 0); g.addColorStop(.2, st[1]); g.addColorStop(.95, st[2]); c.fillStyle = g; } else c.fillStyle = st[1]; c.fillText(text, 0, 0); }
  function drawNums(L, dt, draw){ const nm = L.nm, c = L.c; let w = 0;
    for (let i = 0; i < nm.length; i++){ const n = nm[i]; n.nw ? n.nw = 0 : n.t += dt; if (n.dead || n.t >= n.d){ if (nOwn[n.i] === n) nOwn[n.i] = null; continue; } nm[w++] = n; if (!draw) continue;
      const k = n.t / n.d, sc = k < .12 ? .45 + k / .12 * .9 : k < .26 ? 1.35 - (k - .12) / .14 * .35 : 1, x = n.x + n.dx * k, y = n.y - n.rise * eo(k); c.globalAlpha = k > .72 ? (1 - k) / .28 : 1;
      // 치명타: 글자 뒤에 삐죽한 별이 튀어나왔다 줄어든다
      if (n.big && k < .7){ const q = 20 * n.big * sc * (1 - seg(k, .3, .7) ** 2); spiky(c); TR(L, x, y - 2, n.rot, 1.45, 1); burstPath(c, 0, 0, q * 1.2, q * .68, 9, k * 1.5, .45, n.sd + (n.t / 80 | 0)); inkFill(c, n.big > 1 ? GOLD : "#fff6cf", 3); T0(L); c.lineJoin = "round"; }
      const dw = NW / NS * sc, dh = NH / NS * sc; c.drawImage(NA, n.i % NCOL * NW, (n.i / NCOL | 0) * NH, NW, NH, x - dw / 2, y - dh / 2, dw, dh); }
    nm.length = w; c.globalAlpha = 1; }

  // 한 프레임. draw 가 아니면 시간만 보낸다 (효과 나이·끝남·알갱이 움직임·숫자 나이)
  function frame(L, dt, draw){ const c = L.c, fx = L.fx, n = fx.length; let w = 0, dead = null;
    for (let i = 0; i < n; i++){ const e = fx[i]; e.nw ? e.nw = 0 : e.t += dt; if (e.t >= e.d){ if (e.end) (dead = dead || []).push(e); } else fx[w++] = e; }
    fx.length = w; if (dead) for (const e of dead) fire(L, e.end);
    if (!draw){ if (L.ps.length) drawPs(L, dt, false); if (L.nm.length) drawNums(L, dt, false); return; }
    // A timer waiting for an impact must still run, but needs no pixels of its own.
    if (window.__ANDROID && !L.ps.length && !L.nm.length && !fx.some(e=>e.f && e.z<3 && e.t>=0)){
      if (!L.empty){ c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,L.cv.width,L.cv.height); L.empty=true; }
      return;
    }
    L.empty=false;
    if (L.ver !== stale || performance.now() - (L.ft || 0) > 1500){ L.ft = performance.now(); fit(L); }   // 그리는 동안은 1.5초마다 다시 잰다 (프레임 수로 세면 느린 폰에서 더 자주 쟀다)
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, L.cv.width, L.cv.height); T0(L); c.lineJoin = c.lineCap = "round";
    for (let z = 0; z < 3; z++){ for (let i = 0; i < fx.length; i++){ const e = fx[i]; if (e.z === z && e.t >= 0){ e.f(c, e.t / e.d, e.t, e); c.globalAlpha = 1; } } if (z === 1 && L.ps.length) drawPs(L, dt, true); }
    if (L.nm.length) drawNums(L, dt, true); }

  // ===================== 캔버스 효과 (첫 인자 L 은 아래에서 자동으로 채운다) =====================
  // 그림만 추가하고 기존 탄의 end와 피해 콜백은 그대로 둔다. 겹칠 때는 작은 여운부터 줄인다.
  function heroArt(c,id,t,hit,x,y,angle,size){
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size);
    AttackArt.draw(c,id,t,hit); c.restore();
  }
  function contact(L,id,x,y,angle,size,delay=0){
    if (!FX.juice || reduced.matches || !window.AttackArt) return;
    if (PMAX<=220 && L.fx.length>(PMAX<=110 ? 34 : 62)) return;
    E(L,195,2,(c,t)=>heroArt(c,id,t,true,x,y,angle,size),delay);
  }
  const C = {
    strike(L,id,from,to,scale=1){
      if (!window.AttackArt) return;
      const x=to.x, y=to.aimY ?? to.y, angle=Math.atan2(y-from.y,x-from.x);
      const size=scale*(PMAX<=110 ? .85 : 1.16);
      E(L,162,1,(c,t)=>{
        const d=42*(1-t)*(1-t);
        c.globalAlpha=Math.min(1,(1-t)*3);
        heroArt(c,id,t,false,x-d*Math.cos(angle),y-d*Math.sin(angle),angle,size);
      });
      contact(L,id,x,y,angle,scale,54);
    },
    spell(L,id,x,y,ult=false,scale=1){
      if (!window.SkillArt) return false;
      const clock=performance.now(), small=PMAX<=220;
      const stamps=L.stamps ||= new Map(), key=ult?id+"!":id;
      if (clock-(stamps.get(key) ?? -2000)<(small?710:380)) return false;
      if (!ult && clock-(L.lastSpell ?? -2000)<(PMAX<=110?260:small?130:65)) return false;
      stamps.set(key,clock); L.lastSpell=clock;
      const size=scale*(ult?1.08:small ? .77 : .94);
      if (L.el.id==="game"){ x=clamp(x,80,640); y=clamp(y,194,648); }
      E(L,ult?1050:720,1,(c,t)=>{
        c.save(); c.translate(x,y); c.scale(size,size);
        SkillArt.draw(c,id,t,ult); c.restore();
      });
      return true;
    },
    // 폭발: 흰 임팩트 한 장 → 주황·노랑·흰 삐죽 별이 튀어나왔다 → 줄어들며 뭉게 연기가 말려 나간다 + 불똥 + 잉크 속도선
    boom(L, x, y, r = 60){ const sd = rnd(0, 99), rot = rnd(0, TAU), n = r > 75 ? 11 : 9, np = clamp(r / 9 | 0, 4, 11), ns = clamp(r / 8 | 0, 4, 12);
      E(L, 240, 0, (c, k) => glow(L, x, y, r * 3.6 * (.6 + k * .4), ORG, .55 * (1 - k)));
      E(L, 460, 1, (c, k, t) => { spiky(c);
        if (t < 50){ const q = r * (.8 + t / 50 * .45); burstPath(c, x, y, q * 1.25, q * .5, n + 3, rot, .55, sd); inkFill(c, WHITE, 5); }
        else { const b = sd + (t / 70 | 0) * 13, s = seg(t, 150, 430), q = r * (1.2 - .2 * eo(seg(t, 50, 150))), m1 = 1 - s * s, m2 = 1 - clamp(s * 1.4) ** 2, m3 = 1 - clamp(s * 2) ** 2;
          if (m1 > .03){ burstPath(c, x, y, q * m1, q * .62 * m1, n, rot + s, .45, b); inkFill(c, ORG, 4.5); }
          if (m2 > .03){ burstPath(c, x, y, q * .74 * m2, q * .44 * m2, n - 2, rot + .4 - s, .4, b + 5); c.fillStyle = GOLD; c.fill(); }
          if (m3 > .03){ burstPath(c, x, y, q * .44 * m3, q * .24 * m3, n - 3, rot + .9, .35, b + 9); c.fillStyle = WHITE; c.fill(); } }
        c.lineJoin = "round"; });
      for (let i = 0; i < np; i++){ const a = i / np * TAU + rnd(0, .7), v = r * rnd(3, 4.6); puff(L, x + Math.cos(a) * r * .25, y + Math.sin(a) * r * .25, Math.cos(a) * v, Math.sin(a) * v * .85, rnd(430, 640), r * rnd(.62, .98), SMK[i % 4], rnd(50, 120)); }
      for (let i = 0; i < ns; i++){ const a = rnd(0, TAU); spark(L, x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, a, r * rnd(6, 11), rnd(260, 420), clamp(r * .07, 3.5, 6), i % 3 ? GOLD : WHITE, 30); }
      for (let i = 0; i < 7; i++){ const a = i / 7 * TAU + rnd(0, .6); inkline(L, x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05, a, r * rnd(7, 10), 190, clamp(r * .06, 3, 5)); } },
    // 고리: 잉크 테두리 띠가 퍼지며 가늘어지다 끝에서 토막토막 끊긴다
    ring(L, x, y, r = 80, color = GOLD, opacity = 1){ color = color || GOLD; const hi = mix(color, "#ffffff", .6), w0 = clamp(r * .16, 5, 15), nd = Math.max(8, Math.round(r / 7));
      E(L, 520, 0, (c, k) => { const q = r * (.15 + .85 * eo(k)), w = w0 * (1 - k) ** 1.3 + 1.2, br = seg(k, .45, 1), ar = TAU * q / nd; c.globalAlpha = opacity * Math.min(1, (1 - k) / .15);
        if (br > 0){ c.setLineDash([ar * (1 - br * .8), ar * br * .8]); c.lineDashOffset = -q * .5; }
        c.beginPath(); c.arc(x, y, q, 0, TAU); c.lineWidth = w + 6 - 2 * k; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = color; c.stroke();
        if (w > 3.5){ c.beginPath(); c.arc(x, y, q + w * .14, 3.5, 5.3); c.lineWidth = w * .32; c.strokeStyle = hi; c.stroke(); }
        if (br > 0) c.setLineDash([]); }); },
    // 바닥 충격파: 납작한 고리 + 양옆으로 차이는 먼지 + 위로 튀는 잉크 선
    shock(L, x, y, w = 120){ const np = clamp(w / 40 | 0, 2, 7), sz = clamp(w * .17, 14, 32);
      E(L, 360, 0, (c, k) => { const rx = w / 2 * (.2 + 1.1 * eo(k)), ry = clamp(rx * .24, 5, 30), bw = clamp(w * .09, 5, 13) * (1 - k) + 1; if (k > .75) c.globalAlpha = (1 - k) * 4;
        c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.lineWidth = bw + 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = bw; c.strokeStyle = GOLD; c.stroke();
        c.beginPath(); c.ellipse(x, y, rx, ry, 0, PI * 1.08, PI * 1.55); c.lineWidth = bw * .4; c.strokeStyle = WHITE; c.stroke(); });
      for (let i = 0; i < np; i++){ const d = i % 2 ? 1 : -1, v = w * rnd(1.6, 3.2); puff(L, x + d * w * .12, y + rnd(-3, 3), d * v, rnd(-70, -15), rnd(300, 420), sz * rnd(.8, 1.2), CREAM, rnd(0, 50)); }
      for (let i = 0; i < 3 + (np >> 1); i++) inkline(L, x + rnd(-w, w) * .35, y - 6, -PI / 2 + rnd(-.5, .5), rnd(260, 420), 170, 3); },
    // 맞는 순간: 흰 삐죽 별 한 장 + 불똥 넷
    hitspark(L, x, y, sc = 1){ const rot = rnd(0, TAU), sd = rnd(0, 99);
      E(L, 220, 1, (c, k) => { const q = 21 * sc * (k < .25 ? .7 + 1.2 * k : 1 - ((k - .25) / .75) ** 2); spiky(c); burstPath(c, x, y, q, q * .42, 6, rot + k, .4, sd); inkFill(c, WHITE, Math.min(3, q * .22)); c.lineJoin = "round"; });
      for (let i = 0; i < 4; i++) spark(L, x, y, rot + i * 1.57 + rnd(-.4, .4), rnd(260, 430) * sc, rnd(170, 240), 4 * sc, i % 2 ? GOLD : WHITE); },
    // 쏘는 순간: 색 별이 펑 + 잉크 고리
    muzzle(L, x, y, col, sc = 1){ col = col || GOLD; const rot = rnd(0, TAU), sd = rnd(0, 99);
      E(L, 170, 1, (c, k) => { const q = 18 * sc * (k < .3 ? .6 + 1.4 * k : 1.02 - ((k - .3) / .7) ** 2); spiky(c); burstPath(c, x, y, q, q * .48, 7, rot, .25, sd); inkFill(c, col, Math.min(3, q * .22)); burstPath(c, x, y, q * .55, q * .27, 5, rot + .5, .2, sd + 3); c.fillStyle = WHITE; c.fill(); c.lineJoin = "round";
        c.beginPath(); c.arc(x, y, (10 + 16 * k) * sc, 0, TAU); c.lineWidth = 2.6 * (1 - k); c.strokeStyle = INK; c.stroke(); }); },
    // 반짝이: 네 갈래 별이 하나씩 튀어나와 돌며 작아진다
    sparkle(L, x, y, n = 6){ for (let i = 0; i < n; i++){ const a = rnd(0, TAU), v = rnd(140, 330); star(L, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(480, 680), rnd(18, 28), i % 3 === 2 ? WHITE : GOLD, i * 40); } },
    // 반짝 별 터짐: 가운데 펑 + 별이 사방으로 (합치기·레벨업·별 얻기). 최대 14개
    burst(L, x, y, color = GOLD, n = 10){ n = Math.min(n, 14); C.muzzle(L, x, y, color, 1.7);
      for (let i = 0; i < n; i++){ const a = i / n * TAU + rnd(0, .4), v = rnd(60, 110) * 4.4; star(L, x, y, Math.cos(a) * v, Math.sin(a) * v, 620, rnd(24, 40), i % 2 ? "#fff6cf" : color); } },
    // 번쩍: 흰 삐죽 별 한 장 → 길고 가는 네 갈래 빛살이 줄어든다 + 잉크 속도선
    flash(L, x, y){ const rot = rnd(0, TAU), sd = rnd(0, 99);
      E(L, 260, 0, (c, k) => glow(L, x, y, 250 * (.7 + .3 * k), "#fff3c4", .7 * (1 - k)));
      E(L, 450, 1, (c, k, t) => { c.lineJoin = "miter"; c.miterLimit = 8;
        if (t < 60){ burstPath(c, x, y, 94, 34, 12, rot, .5, sd); inkFill(c, WHITE, 4.5); }
        else { const s = seg(t, 60, 450), q = 120 * (1 - s) ** 1.6 + 3; burstPath(c, x, y, q * .5, q * .1, 4, PI / 4 + s, 0, 0); inkFill(c, GOLD, 3); burstPath(c, x, y, q, q * .13, 4, s * .5, 0, 0); inkFill(c, WHITE, 3.5); }
        c.lineJoin = "round"; });
      for (let i = 0; i < 8; i++){ const a = i / 8 * TAU + rnd(0, .5); inkline(L, x + Math.cos(a) * 70, y + Math.sin(a) * 70, a, rnd(520, 820), 210, 4); } },
    // 운석: 바닥에 줄어드는 과녁과 그림자 → 불꼬리 달린 돌이 비스듬히 떨어진다 → 폭발 (그때 onHit)
    meteor(L, x, y, onHit){ const x0 = x + 160, y0 = y - 300, ang = Math.atan2(300, -160), sd = rnd(0, 99); let lp = 0;
      E(L, 420, 0, (c, k) => { const rx = 66 - 24 * k; c.beginPath(); c.ellipse(x, y + 6, 44 * k, 15 * k, 0, 0, TAU); c.fillStyle = "rgba(29,23,18,.4)"; c.fill();
        c.setLineDash([14, 10]); c.lineDashOffset = k * 70; c.beginPath(); c.ellipse(x, y + 6, rx, rx * .36, 0, 0, TAU); c.lineWidth = 8.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = "#ff6a4a"; c.stroke(); c.setLineDash([]); });
      E(L, 420, 1, (c, k, t) => { const q = k * k, mx = x0 + (x - x0) * q, my = y0 + (y - y0) * q, n = 70 + 100 * k, b = sd + (t / 55 | 0) * 7, wv = i => (hash(b + i) - .5) * 10;
        TR(L, mx, my, ang);
        c.beginPath(); c.moveTo(8, -25); c.quadraticCurveTo(-n * .4, -31 + wv(1), -n * .72, -13 + wv(2)); c.lineTo(-n * .6, -5 + wv(5)); c.lineTo(-n, wv(3)); c.lineTo(-n * .64, 6 + wv(6)); c.lineTo(-n * .78, 15 + wv(4)); c.quadraticCurveTo(-n * .4, 31, 8, 25); c.closePath(); inkFill(c, ORG, 4);
        c.beginPath(); c.moveTo(6, -16); c.quadraticCurveTo(-n * .3, -18, -n * .55, wv(7)); c.quadraticCurveTo(-n * .3, 18, 6, 16); c.closePath(); c.fillStyle = GOLD; c.fill();
        c.beginPath(); c.arc(0, 0, 25, 0, TAU); inkFill(c, RED, 4); c.fillStyle = "#7e2a20"; for (const [px, py, pr] of [[7, 9, 6], [-10, -3, 4.2], [11, -10, 3.4]]){ c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); }
        c.beginPath(); c.arc(0, 0, 18.5, .5, 1.9); c.lineWidth = 4; c.strokeStyle = "#e58a5c"; c.stroke(); T0(L);
        if (t - lp > 45){ lp = t; puff(L, mx + n * .45, my - n * .84, rnd(-20, 20), rnd(-30, 0), 340, rnd(22, 34), GREY[t / 45 & 1]); spark(L, mx + n * .4, my - n * .75, ang + PI + rnd(-.8, .8), rnd(120, 260), 260, 4, GOLD); } }
      ).end = () => { C.boom(L, x, y, 80); C.shock(L, x, y + 8, 170); C.debris(L, x, y, "#7e2a20", 5); onHit && onHit(); }; },
    // 광선: 굵은 흰 임팩트 한 장 → 색 띠 + 흰 심이 가늘어진다. 맞은 곳에 삐죽 별
    beam(L, a, b, color = "#9ad7ff", w = 10){ const rot = rnd(0, TAU), sd = rnd(0, 99), ax = a.x, ay = a.y, bx = b.x, by = b.y;
      E(L, 260, 1, (c, k, t) => { const hot = t < 45, s = hot ? 1.8 : 1.3 * (1 - seg(t, 45, 260) ** 2), lw = w * s; if (lw < .6) return;
        c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineWidth = lw + Math.min(7, lw); c.strokeStyle = INK; c.stroke(); c.lineWidth = lw; c.strokeStyle = hot ? WHITE : color; c.stroke(); if (!hot){ c.lineWidth = lw * .42; c.strokeStyle = WHITE; c.stroke(); }
        const q = (w * 1.6 + 9) * (hot ? 1.3 : s); spiky(c); burstPath(c, bx, by, q, q * .45, 6, rot + k * 2, .5, sd + (t / 60 | 0)); inkFill(c, WHITE, Math.min(3, q * .2)); c.lineJoin = "round";
        c.beginPath(); c.arc(ax, ay, lw * .62 + 1, 0, TAU); inkFill(c, WHITE, Math.min(2.5, lw * .3)); });
      for (let i = 0; i < 4; i++) spark(L, bx, by, rnd(0, TAU), rnd(200, 380), 220, 3.5, i % 2 ? color : WHITE); },
    // 총알: to 는 과녁의 지금 자리를 돌려주는 함수(또는 점). ms 뒤에 닿아 onHit(자리). big = 포물선으로 나는 포탄 (연기 꼬리)
    // big: true = 포물선으로 던지는 폭탄, 글자 = 탄 모양 (SHOTS: arrow·coin·star·leaf·orb·flame·bubble·pellet·note). 영웅마다 기본 공격이 달라 보이게
    bullet(L, from, to, color, ms = 160, onHit, big, sc = 1){ color = color || GOLD; const hero=big?.hero, shape=typeof big==="string" ? SHOTS[big] : null;
      big = big === true || !!big?.arc; const tgt = typeof to === "function" ? to : () => to, hi = mix(color, "#ffffff", .62), fx = from.x, fy = from.y; let q = tgt(), lp = 0;
      C.muzzle(L, fx, fy, ch(hex(color), 1) + ch(hex(color), 3) + ch(hex(color), 5) < 200 ? GOLD : color, sc);
      E(L, ms, big ? 2 : 1, (c, k, t) => { q = tgt() || q; const ty = q.aimY ?? q.y, x = fx + (q.x - fx) * k, y = fy + (ty - fy) * k - (big ? Math.sin(k * PI) * 40 : 0);
        if (hero && window.AttackArt){
          const angle=Math.atan2(ty-fy-(big?Math.cos(k*PI)*40*PI:0),q.x-fx);
          const size=clamp(.53+sc*.49,.8,1.68)*(PMAX<=110 ? .85 : 1);
          heroArt(c,hero,k,false,x,y,angle,size); return;
        }
        if (big){ const r = 15 * sc; c.beginPath(); c.arc(x, y, r, 0, TAU); inkFill(c, color, 3); c.beginPath(); c.arc(x, y, r * .72, 3.4, 5); c.lineWidth = r * .22; c.strokeStyle = GOLD; c.stroke(); c.beginPath(); c.arc(x - r * .3, y - r * .34, r * .16, 0, TAU); c.fillStyle = WHITE; c.fill();
          if (t - lp > 42){ lp = t; puff(L, x, y, rnd(-15, 15), rnd(-25, 5), 320, rnd(18, 27) * sc, GREY[1]); } return; }
        const n = Math.min(Math.hypot(x - fx, y - fy) + 4, 46); TR(L, x, y, shape && shape.up ? 0 : Math.atan2(ty - fy, q.x - fx), sc);
        if (shape){ shape(c, n, color, hi, t); T0(L); return; }
        c.beginPath(); c.moveTo(-n, 0); c.quadraticCurveTo(-n * .3, -8, 2, -6.5); c.arc(2, 0, 6.5, -PI / 2, PI / 2); c.quadraticCurveTo(-n * .3, 8, -n, 0); c.closePath(); inkFill(c, color, 3);
        c.beginPath(); c.moveTo(-n * .55, 0); c.quadraticCurveTo(-n * .15, -3.4, 3, -3); c.arc(3, 0, 3, -PI / 2, PI / 2); c.quadraticCurveTo(-n * .15, 3.4, -n * .55, 0); c.closePath(); c.fillStyle = hi; c.fill();
        c.beginPath(); c.moveTo(-n * 1.15, -11); c.lineTo(-n * .5, -11); c.moveTo(-n * 1.3, 10); c.lineTo(-n * .7, 10); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); T0(L); }
      ).end = () => { q = tgt() || q;
        const id=hero, y=q.aimY ?? q.y;
        if (id && window.AttackArt) contact(L,id,q.x,y,Math.atan2(y-fy,q.x-fx),Math.min(1.45,sc));
        else C.hitspark(L,q.x,y,sc);
        onHit && onHit(q); }; },
    // 쓰러질 때 연기: 뭉게 몇 덩이가 퍼지며 말려 작아진다
    poof(L, x, y, n = 4, size = 1){ for (let i = 0; i < n; i++){ const a = i / n * TAU + rnd(0, 1), v = rnd(30, 50) * size * 5.2; puff(L, x, y, Math.cos(a) * v, Math.sin(a) * v * .7, rnd(460, 560), rnd(30, 50) * size, i % 3 === 2 ? SMK[1] : CREAM, i * 12); }
      for (let i = 0; i < 3; i++) inkline(L, x, y, rnd(0, TAU), rnd(200, 300) * size, 180, 3); },
    // 발밑 먼지
    dust(L, x, y){ for (let i = 0; i < 5; i++){ const d = i % 2 ? 1 : -1; puff(L, x + d * rnd(4, 18), y + rnd(-4, 4), d * rnd(90, 300), rnd(-60, -10), rnd(360, 470), rnd(24, 38), i % 2 ? CREAM : SMK[1], i * 14); } },
    // 빛기둥 (합치기·스킬): 바닥에서 솟았다 가늘어진다. 위쪽은 빛이 옅어지고 바닥에 삐죽 별, 별과 잉크 선이 따라 오른다
    pillar(L, x, y, color = GOLD, w = 90){ const sd = rnd(0, 99), rot = rnd(0, TAU), hi = mix(color, "#ffffff", .7), G = (col, a0, a1) => { const g = L.c.createLinearGradient(0, y - 340, 0, y); g.addColorStop(0, rgba(col, 0)); g.addColorStop(.55, rgba(col, a0)); g.addColorStop(1, rgba(col, a1)); return g; };
      const g1 = G(color, .8, .95), g2 = G("#fffbea", .85, 1), g3 = G(INK, .7, 1);
      E(L, 700, 1, (c, k, t) => { const sx = k < .2 ? back(k / .2) * 1.1 : 1.1 * (1 - seg(k, .2, 1)) ** 1.5, H = 340, hw = w / 2 * sx; if (hw < .6) return;
        const b = sd + (t / 70 | 0) * 3, wv = i => (hash(b + i) - .5) * hw * .24, col = (f, o) => { c.beginPath(); c.moveTo(x - hw * f, y); c.lineTo(x - hw * f + wv(1 + o), y - H * .5); c.lineTo(x - hw * f * .85 + wv(2 + o), y - H); c.lineTo(x + hw * f * .85 + wv(3 + o), y - H); c.lineTo(x + hw * f + wv(4 + o), y - H * .5); c.lineTo(x + hw * f, y); };
        col(1, 0); c.lineWidth = 7; c.strokeStyle = g3; c.stroke(); c.fillStyle = g1; c.fill(); col(.45, 4); c.fillStyle = g2; c.fill();
        spiky(c); TR(L, x, y, 0, 1, .36); burstPath(c, 0, 0, w * .95 * sx, w * .55 * sx, 9, rot, .45, b); inkFill(c, hi, 4); burstPath(c, 0, 0, w * .55 * sx, w * .3 * sx, 7, rot + 1, .4, b + 3); c.fillStyle = WHITE; c.fill(); T0(L); c.lineJoin = "round"; });
      for (let i = 0; i < 6; i++) star(L, x + rnd(-.5, .5) * w, y - rnd(0, 60), rnd(-20, 20), -rnd(500, 1100), rnd(480, 680), rnd(16, 26), i % 2 ? hi : color, i * 45);
      for (let i = 0; i < 4; i++) inkline(L, x + (i % 2 ? 1 : -1) * w * rnd(.55, .8), y - rnd(20, 120), -PI / 2, rnd(900, 1400), 260, 3.5); },
    // 동전·칩 분수: (x, y)에서 위로 솟았다가 떨어진다. 동전은 빙글 뒤집히며 포물선. 최대 24개
    fountain(L, x, y, n = 16){ n = Math.min(n, 24); const CH = [RED, "#2e5a8a", "#4b7a52", "#6b3f8f"];
      for (let i = 0; i < n; i++) P(L, 1, x, y, rnd(-260, 260), -rnd(760, 1120), rnd(950, 1250), 36, {i: i % 3 === 2 ? sChip(CH[i % 4]) : sCoin(), g: 1900, d: i * 22, sp: rnd(.012, .03), sh: .86, r: rnd(-.5, .5)});
      C.sparkle(L, x, y, 4); },
    // 산성 웅덩이: 울퉁불퉁한 납작 덩어리가 출렁이고 방울이 보글보글 올라와 터진다
    puddle(L, x, y, r = 50, ms = 2000, col){ const C1 = col || "#c3cb30", C2 = col ? mix(col, "#ffffff", .3) : "#e3e75c", C3 = col ? mix(col, "#ffffff", .85) : "#fafcd2", C4 = col ? mix(col, "#ffffff", .55) : "#f1f392", sd = rnd(0, 99), ti = Math.min(220, ms * .15), to = Math.min(320, ms * .2);
      E(L, ms, 0, (c, k, t) => { const s = t < ti ? back(t / ti) : t > ms - to ? (ms - t) / to : 1; if (s <= .03) return; const R = f => i => r * s * f * (1 + .07 * Math.sin(i * 2.4 + t / 240 + sd) + (hash(sd + i) - .5) * .18);
        blobPath(c, x, y, R(1), 12, .45); inkFill(c, C1, 3.5); blobPath(c, x - r * .05 * s, y - r * .04 * s, R(.74), 12, .45); c.fillStyle = C2; c.fill();
        c.beginPath(); c.ellipse(x - r * .36 * s, y - r * .15 * s, r * .17 * s, r * .05 * s, -.15, 0, TAU); c.fillStyle = C3; c.fill();
        for (let j = 0; j < 3; j++){ const u = t / 640 + hash(sd + j * 5), ph = u % 1, h = sd + j * 9 + (u | 0) * 3.3, bx = x + (hash(h) - .5) * r * 1.1 * s, by = y + (hash(h + 1) - .5) * r * .36 * s - ph * 7, br = (1.5 + 4.5 * ph) * s;
          if (ph < .9){ c.beginPath(); c.arc(bx, by, br, 0, TAU); inkFill(c, C4, 1.8); }
          else { c.beginPath(); for (let m = 0; m < 4; m++){ const a = -PI / 2 + (m - 1.5) * .7; c.moveTo(bx + Math.cos(a) * 5, by + Math.sin(a) * 5); c.lineTo(bx + Math.cos(a) * 9, by + Math.sin(a) * 9); } c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); } } }); },
    // 얼음: 각진 얼음덩이가 튀어나와 가두고, 끝에 금이 가며 조각으로 깨진다
    ice(L, x, y, ms = 3000){ const V = [[-30, -20], [-12, -41], [17, -37], [36, -13], [31, 25], [9, 41], [-23, 35], [-38, 9]], poly = (c, a) => { c.beginPath(); for (const p of a) c.lineTo(p[0], p[1]); c.closePath(); };
      E(L, ms, 1, (c, k, t) => { const s = t < 170 ? back(t / 170) : 1, end = t > ms - 220, jx = end ? (hash(t | 0) - .5) * 5 : 0; TR(L, x + jx, y, 0, s);
        poly(c, V); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.fillStyle = "rgba(160,214,250,.82)"; c.fill();
        poly(c, [V[0], V[1], V[2], [8, -18], [-15, -6]]); c.fillStyle = "rgba(233,247,255,.9)"; c.fill(); poly(c, [V[3], V[4], V[5], [10, 16], [19, -6]]); c.fillStyle = "rgba(110,176,226,.85)"; c.fill();
        c.beginPath(); c.moveTo(8, -18); c.lineTo(19, -6); c.lineTo(10, 16); c.lineTo(-15, -6); c.closePath(); c.moveTo(-15, -6); c.lineTo(-38, 9); c.moveTo(10, 16); c.lineTo(-23, 35); c.moveTo(8, -18); c.lineTo(17, -37); c.lineWidth = 1.8; c.strokeStyle = "rgba(29,23,18,.4)"; c.stroke();
        c.beginPath(); c.moveTo(-24, 2); c.lineTo(-13, -22); c.moveTo(-14, 6); c.lineTo(-8, -7); c.lineWidth = 5; c.strokeStyle = "#ffffff"; c.stroke();
        if (end){ c.beginPath(); c.moveTo(-6, -40); c.lineTo(4, -14); c.lineTo(-8, 2); c.lineTo(6, 20); c.lineTo(-2, 40); c.moveTo(4, -14); c.lineTo(26, -4); c.moveTo(-8, 2); c.lineTo(-32, 14); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } T0(L); }
      ).end = () => { for (let i = 0; i < 8; i++){ const a = -PI / 2 + rnd(-1.5, 1.5), v = rnd(200, 420); P(L, 1, x + rnd(-20, 20), y + rnd(-20, 20), Math.cos(a) * v, Math.sin(a) * v, rnd(520, 720), rnd(18, 30), {i: sShard("#bfe6ff", i % 3), g: 1500, vr: rnd(-12, 12), r: rnd(0, TAU), fl: y + rnd(30, 48), sh: .75}); }
        C.poof(L, x, y, 3, .8); };
      for (let i = 0; i < 5; i++){ const a = rnd(0, TAU); star(L, x + Math.cos(a) * 30, y + Math.sin(a) * 30, Math.cos(a) * 160, Math.sin(a) * 160, 520, rnd(16, 24), "#ffffff", 60 + i * 30); } },
    // 가로막: 금·검정 빗금 막대가 바닥에서 쿵 솟았다가(먼지) 끝에 쑥 꺼진다
    wall(L, x, y, w = 30, h = 90, ms = 3000){ const ti = Math.min(240, ms * .1), by = y + h / 2;
      E(L, ms, 1, (c, k, t) => { const s = t < ti ? back(t / ti) : t > ms - ti ? (ms - t) / ti : 1; if (s <= .03) return; const hh = h * s, ww = w * (t < ti ? 1.3 - .3 * t / ti : 1), x0 = x - ww / 2, y0 = by - hh;
        rr(c, x0, y0, ww, hh, Math.min(9, ww / 3, hh / 2)); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#2a2420"; c.fill(); c.save(); c.clip();
        c.beginPath(); for (let q = -8; q < hh + ww; q += 30){ c.moveTo(x0, y0 + q); c.lineTo(x0 + ww, y0 + q - ww * .7); c.lineTo(x0 + ww, y0 + q - ww * .7 + 14); c.lineTo(x0, y0 + q + 14); c.closePath(); } c.fillStyle = GOLD2; c.fill();
        c.fillStyle = "rgba(255,246,207,.4)"; c.fillRect(x0 + 3, y0, Math.max(3, ww * .16), hh); c.fillStyle = "rgba(29,23,18,.3)"; c.fillRect(x0 + ww * .78, y0, ww * .22, hh); c.restore(); }
      ).end = () => C.poof(L, x, by - 6, 3, .7);
      after(L, ti * .5, () => { C.dust(L, x, by); C.shock(L, x, by, w * 2.4); }); },

    // ===== 새 효과 =====
    // 칼 휘두름: 초승달 모양 잔상이 ang 쪽으로 쓸고 지나간다 (size < 0 이면 반대로 돈다)
    slash(L, x, y, ang = 0, size = 120, color = "#fff6cf"){ const dir = size < 0 ? -1 : 1, R = Math.abs(size) / 2, S = 1.35, cx = x - Math.cos(ang) * R * .55, cy = y - Math.sin(ang) * R * .55;
      const cres = (c, mid, s, r, th) => { const d = r * th * 2.4, ex = r * Math.cos(s) + d, ey = r * Math.sin(s), be = Math.atan2(ey, ex); c.beginPath(); c.arc(cx, cy, r, mid - s, mid + s); c.arc(cx - Math.cos(mid) * d, cy - Math.sin(mid) * d, Math.hypot(ex, ey), mid + be, mid - be, true); c.closePath(); };
      E(L, 300, 1, (c, k, t) => { const h = -S + 2 * S * eo(seg(t, 0, 100)), tl = -S + 2 * S * seg(t, 90, 300) ** 1.6, s = (h - tl) / 2, mid = ang + dir * (h + tl) / 2; if (s < .1) return;
        c.lineJoin = "miter"; c.miterLimit = 3; cres(c, mid, s, R, .14 + .24 * s / S); inkFill(c, color, 4); cres(c, mid, s * .82, R * .95, .06 + .1 * s / S); c.fillStyle = "#ffffff"; c.fill(); c.lineJoin = "round";
        const ha = ang + dir * h; c.beginPath(); c.arc(cx, cy, R * 1.16, ha - dir * .1, ha - dir * (.1 + s * .7), dir > 0); c.moveTo(cx + Math.cos(ha - dir * .3) * R * 1.3, cy + Math.sin(ha - dir * .3) * R * 1.3); c.arc(cx, cy, R * 1.3, ha - dir * .3, ha - dir * (.3 + s * .4), dir > 0); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); });
      for (let i = 0; i < 4; i++){ const a = ang + dir * rnd(.2, 1.2); spark(L, cx + Math.cos(a) * R, cy + Math.sin(a) * R, a + dir * 1.2, rnd(220, 420), 240, 4, i % 2 ? color : GOLD, 70); } },
    // 기 모으기 (마법사가 쏘기 전): 줄기가 모여들고 고리가 조여 오며 구슬이 커진다. ms 뒤에 펑
    charge(L, x, y, color = "#9ad7ff", ms = 300){ const sd = rnd(0, 99), hi = mix(color, "#ffffff", .6);
      E(L, ms, 1, (c, k, t) => { glow(L, x, y, 40 + 70 * k, color, .5); c.beginPath();
        for (let i = 0; i < 10; i++){ const u = k * 2.2 + hash(sd + i), ph = u % 1, a = hash(sd + i * 3 + (u | 0) * 7) * TAU, co = Math.cos(a), si = Math.sin(a), r1 = 62 * (1 - ph * ph) + 10, n = 12 + 16 * (1 - ph), w = 2.2 + 2.6 * ph;
          c.moveTo(x + co * (r1 + n), y + si * (r1 + n)); c.lineTo(x + co * r1 - si * w, y + si * r1 + co * w); c.lineTo(x + co * (r1 - 4), y + si * (r1 - 4)); c.lineTo(x + co * r1 + si * w, y + si * r1 - co * w); c.closePath(); }
        c.lineWidth = 4.6; c.strokeStyle = INK; c.stroke(); c.fillStyle = hi; c.fill();
        const rk = k * 2 % 1; c.beginPath(); c.arc(x, y, 48 * (1 - rk) + 10 * k, 0, TAU); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = color; c.stroke();
        const q = (5 + 13 * eo(k)) * (1 + .09 * Math.sin(t / 22)); c.beginPath(); c.arc(x, y, q, 0, TAU); inkFill(c, color, 3.5); c.beginPath(); c.arc(x - q * .12, y - q * .14, q * .56, 0, TAU); c.fillStyle = WHITE; c.fill(); }
      ).end = () => C.muzzle(L, x, y, color, 1.6); },
    // 번개: a → b 로 꺾인 줄 (45ms 마다 모양이 바뀌고 한 번 깜빡인다) + 곁가지 + 맞은 곳 별
    zap(L, a, b, color = "#9ad7ff"){ const ax = a.x, ay = a.y, bx = b.x, by = b.y, len = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / len, uy = (by - ay) / len, n = clamp(len / 36 | 0, 3, 14), amp = Math.min(34, len * .22), sd = rnd(0, 99), rot = rnd(0, TAU);
      const pt = (s, i) => { const mid = i % n, o = mid ? (i & 1 ? 1 : -1) * amp * (.15 + 1.05 * hash(s + i * 1.7)) : 0, f = (i + (mid ? (hash(s + i * 5.3) - .5) * .8 : 0)) / n; return [ax + (bx - ax) * f - uy * o, ay + (by - ay) * f + ux * o]; };
      const three = (c, w, col) => { c.lineWidth = w + 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.lineWidth = w * .4; c.strokeStyle = WHITE; c.stroke(); };
      E(L, 250, 1, (c, k, t) => { const fr = t / 45 | 0, s = sd + fr * 9, w = t < 45 ? 9 : 6.5 * (1 - seg(t, 45, 250)) + 1.5; if (fr === 3) return; c.lineJoin = "miter"; c.miterLimit = 3;
        const j = n * (.35 + hash(s) * .3) | 0, p = pt(s, j), d = (hash(s + 2) < .5 ? 1 : -1) * .7, co = Math.cos(d), si = Math.sin(d), vx = ux * co - uy * si, vy = ux * si + uy * co, m = Math.min(70, len * .3);
        c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + vx * m * .4 - vy * 9, p[1] + vy * m * .4 + vx * 9); c.lineTo(p[0] + vx * m * .7 + vy * 6, p[1] + vy * m * .7 - vx * 6); c.lineTo(p[0] + vx * m, p[1] + vy * m); three(c, w * .55, color);
        c.beginPath(); for (let i = 0; i <= n; i++){ const q = pt(s, i); c.lineTo(q[0], q[1]); } three(c, w, t < 45 ? WHITE : color);
        const q = 20 * (t < 45 ? 1.3 : 1 - k * .7); burstPath(c, bx, by, q, q * .42, 6, rot + fr, .5, s); inkFill(c, WHITE, Math.min(3, q * .2)); c.lineJoin = "round"; });
      for (let i = 0; i < 5; i++) spark(L, bx, by, rnd(0, TAU), rnd(220, 420), 240, 4, i % 2 ? color : WHITE); },
    // 불 (불붙은 적): ms 동안 불꽃 혀가 올라가며 가늘어진다 + 불티 + 가끔 검은 연기. size = 크기 배율
    flame(L, x, y, ms = 1000, size = 1){ let lt = 0, a1 = 99, a2 = 99, a3 = 0, a4 = 0; const I = [sFlame(0), sFlame(1), sFlame(2)];
      const tongue = (dx, vy, l, s) => P(L, 0, x + dx * size, y - s * size * .36, rnd(-14, 14) * size, -vy * size, l, s * size, {i: I[0], i1: I[1], i2: I[2], dr: .6, r: rnd(-.2, .2), vr: rnd(-1.2, 1.2), sh: .2, gw: -.15, flip: Math.random() < .5});
      E(L, ms, 1, (c, k, t) => { const d = t - lt; lt = t; if (t > ms - 160) return; a1 += d; a2 += d; a3 += d; a4 += d;
        if (a1 > 95){ a1 = 0; tongue(rnd(-5, 5), rnd(10, 30), rnd(240, 300), rnd(44, 54)); }
        if (a2 > 48){ a2 = 0; tongue(rnd(-13, 13), rnd(90, 170), rnd(300, 460), rnd(26, 40)); }
        if (a3 > 170){ a3 = 0; P(L, 2, x + rnd(-12, 12) * size, y - 26 * size, rnd(-40, 40), -rnd(160, 300), rnd(300, 460), 4, {c: GOLD, g: -120, dr: 1, lo: 1}); }
        if (a4 > 300){ a4 = 0; puff(L, x + rnd(-8, 8) * size, y - 52 * size, rnd(-15, 15), -rnd(50, 90), 520, rnd(18, 26) * size, GREY[2], 0, -60); } }); },
    // 바닥 마법진 (시전자 발밑): 납작하게 누운 두 겹 고리 + 눈금 + 맞물린 세모 둘이 서로 반대로 돈다. 반짝이가 피어오른다
    magic(L, x, y, r = 70, color = "#a77bd6", ms = 900){ const hi = mix(color, "#ffffff", .6), fl = rgba(mix(color, INK, .75), .34), rot = rnd(0, TAU), ti = Math.min(200, ms * .25), to = Math.min(220, ms * .25); let lp = 0;
      E(L, ms, 0, (c, k, t) => { const s = t < ti ? back(t / ti) : t > ms - to ? ((ms - t) / to) ** .7 : 1; if (s < .03) return; const R = r * s, a = rot + t / 520; TR(L, x, y, 0, 1, .42); c.lineJoin = "miter";
        c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = fl; c.fill(); c.lineWidth = 13; c.strokeStyle = INK; c.stroke();
        const B = () => { c.beginPath(); c.arc(0, 0, R * .78, 0, TAU); c.moveTo(R * .3, 0); c.arc(0, 0, R * .3, 0, TAU);
          for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++){ const q = -a * 1.3 + j * PI / 3 + i * TAU / 3; c[i ? "lineTo" : "moveTo"](Math.cos(q) * R * .76, Math.sin(q) * R * .76); } };
        B(); c.lineWidth = 9; c.stroke(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.lineWidth = 6.5; c.strokeStyle = color; c.stroke(); B(); c.lineWidth = 3.4; c.stroke();
        c.beginPath(); for (let i = 0; i < 12; i++){ const q = a + i * TAU / 12; c.moveTo(Math.cos(q) * R * .83, Math.sin(q) * R * .83); c.lineTo(Math.cos(q) * R * .95, Math.sin(q) * R * .95); } c.lineWidth = 3; c.strokeStyle = hi; c.stroke(); T0(L); c.lineJoin = "round";
        if (t - lp > 110 && t < ms - to){ lp = t; star(L, x + rnd(-.8, .8) * r, y + rnd(-.3, .3) * r, 0, -rnd(200, 420), rnd(420, 600), rnd(12, 20), hi); } }); },
    // 화면 가득 속도선 (레전더리 궁극기): 가장자리에서 가운데(또는 fx, fy)를 향하는 쐐기들이 60ms 마다 바뀐다
    speedlines(L, ms = 600, color = CREAM, fx, fy){ const board = L.el.id === "game", cx = fx == null ? L.w / 2 : fx, cy = fy == null ? (board ? 404 : L.h * .4) : fy, D = Math.hypot(L.w, L.h + L.top + L.bot), N = 48, sd = rnd(0, 99), ex = L.w * .5, ey = board ? 304 : L.h * .34;
      E(L, ms, 2, (c, k, t) => { if (board){ c.save(); c.beginPath(); c.rect(10,96,700,616); c.clip(); c.globalAlpha = .67; }
        const b = sd + (t / 60 | 0) * 17, io = Math.min(1, t / 90, (ms - t) / 150);
        for (let p = 0; p < 2; p++){ c.beginPath(); for (let i = p; i < N; i += 2){ const a = (i + hash(b + i) * .9) / N * TAU, wd = .01 + hash(b + i * 3) * .028, f = .7 + hash(b + i * 5) * .55 + (1 - io) * 1.6, co = Math.cos(a), si = Math.sin(a);
            c.moveTo(cx + co * ex * f, cy + si * ey * f); c.lineTo(cx + Math.cos(a - wd) * D, cy + Math.sin(a - wd) * D); c.lineTo(cx + Math.cos(a + wd) * D, cy + Math.sin(a + wd) * D); c.closePath(); } c.fillStyle = p ? color : INK; c.fill(); } if (board) c.restore(); }); },
    // 칩 파편 (적이 쓰러질 때): 깨진 칩 조각(넷에 하나는 작은 칩 한 닢)이 튀어올라 바닥에 두어 번 튕긴다. 최대 12개
    debris(L, x, y, color = RED, n = 6){ n = Math.min(n, 12); for (let i = 0; i < n; i++){ const a = -PI / 2 + rnd(-1.25, 1.25), v = rnd(240, 500);
      P(L, 1, x + rnd(-8, 8), y + rnd(-8, 4), Math.cos(a) * v, Math.sin(a) * v, rnd(620, 860), rnd(24, 36), {i: i % 4 === 3 ? sChip(color) : sShard(color, i % 3), sp: i % 4 === 3 ? .02 : 0, g: 1500, vr: rnd(-14, 14), r: rnd(0, TAU), fl: y + rnd(16, 36), sh: .8}); } },
    // 연기: 잿빛 뭉게가 차례로 피어올라 말려 사라진다
    smoke(L, x, y, n = 5, size = 1){ for (let i = 0; i < n; i++) puff(L, x + rnd(-10, 10) * size, y + rnd(-6, 6) * size, rnd(-40, 40) * size, -rnd(120, 260) * size, rnd(620, 900), rnd(30, 48) * size, GREY[i % 3], i * 55, -60); },
    // 동전 터짐: 금화가 튀어올라 뒤집히며 떨어져 바닥에 튕긴다. 최대 16개
    coinburst(L, x, y, n = 8){ n = Math.min(n, 16); for (let i = 0; i < n; i++) P(L, 1, x + rnd(-6, 6), y, rnd(-190, 190), -rnd(380, 660), rnd(800, 1050), rnd(26, 32), {i: sCoin(), g: 1700, d: i * 14, sp: rnd(.012, .026), fl: y + rnd(16, 40), sh: .85, r: rnd(-.4, .4)});
      C.sparkle(L, x, y - 10, 3); },
    // 피해 숫자. kind: "" | "crit"(크게, 금→빨강, 뒤에 별) | "huge" | "heal" | "blk"
    num(L, x, y, text, kind = ""){
      // 밀집전에는 치명타·큰 피해 표시에도 상한을 둔다. 방어·회복 신호는 보존한다.
      if (PMAX <= 220 && kind !== "heal" && kind !== "blk"){
        const limit = PMAX <= 110 ? 9 : 15;
        if (L.nm.length >= limit + (kind === "huge" ? 3 : kind === "crit" ? 2 : 0)) return;
      }
      if (PMAX <= 220 && (kind === "crit" || kind === "huge")){
        const size=kind==="huge"?1.35:1;
        for(const n of L.nm){
          if(n.dead || n.t>460 || Math.abs(n.x-x)>126 || Math.abs(n.y-y)>97)continue;
          if(n.big>size)return;
          n.dead=1;
        }
      }
      if (PMAX <= 220 && (!kind || kind === "link")){
        if(L.nm.some(n=>!n.dead && (n.big?n.t<580:n.t<210) && Math.abs(n.x-x)<(n.big?115:74) && Math.abs(n.y-y)<(n.big?98:54)))return;
      }
      const st=NK[kind]||NK[""], i=nNext++%NMAX; if (nOwn[i]) nOwn[i].dead = 1; numTile(i, String(text) + (kind === "crit" ? "!" : ""), st);
      L.nm.push(nOwn[i] = {i, x, y: y + st[0] * .6, t: 0, d: PMAX<=110 ? Math.min(kind?590:350,st[4]) : PMAX<=220 ? Math.min(kind?710:430,st[4]) : st[4], rise: st[5], big: kind === "crit" ? 1 : kind === "huge" ? 1.35 : 0, dx: rnd(-9, 9), rot: rnd(-.14, .14), sd: rnd(0, 99), dead: 0, nw: 1}); },

    // ===== 영웅 고유 기술 효과 (battle.html ATK·EPIC·ULT) =====
    // 올리브 꼬치: 이쑤시개가 a → b 로 쭉 뻗고, 꿴 자리(pts)마다 올리브가 톡 끼워진다
    skewer(L, a, b, pts = []){ const ang = Math.atan2(b.y - a.y, b.x - a.x), len = Math.hypot(b.x - a.x, b.y - a.y) + 26, ux = Math.cos(ang), uy = Math.sin(ang);
      E(L, 380, 1, (c, k, t) => { const l = len * eo(seg(t, 0, 90)), w = 6.5 * (1 - seg(t, 240, 380)) + .5, ex = a.x + ux * l, ey = a.y + uy * l;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(ex, ey); c.lineWidth = w + 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = "#e3c58a"; c.stroke();
        c.beginPath(); c.moveTo(ex + ux * 12, ey + uy * 12); c.lineTo(ex - uy * w, ey + ux * w); c.lineTo(ex + uy * w, ey - ux * w); c.closePath(); inkFill(c, "#e3c58a", 2.2);
        for (const p0 of pts){ const d = Math.max(20, (p0.x - a.x) * ux + (p0.y - a.y) * uy), p = {x: a.x + ux * d, y: a.y + uy * d}; if (d > l) continue; const s = (seg(t, d / len * 90, d / len * 90 + 120) < 1 ? back(seg(t, d / len * 90, d / len * 90 + 120)) : 1) * (1 - seg(t, 260, 380) ** 2); if (s < .05) continue;
          TR(L, p.x, p.y, ang, s); c.beginPath(); c.ellipse(0, 0, 13, 10.5, 0, 0, TAU); inkFill(c, "#7a8f34", 3); c.beginPath(); c.ellipse(-3, -3.5, 5, 2.4, -.3, 0, TAU); c.fillStyle = "#b6c86a"; c.fill();
          c.beginPath(); c.arc(6, 0, 4, 0, TAU); c.fillStyle = "#d84a3a"; c.fill(); T0(L); } }); },
    // 바나나 껍질: 길 위에 놓인 껍질 (세 갈래). ms 동안 살짝 들썩이고, 끝날 때 쏙 줄어든다. 돌려준 e 의 d 를 줄이면 일찍 끝난다
    peel(L, x, y, ms = 8000){ const rot = rnd(-.5, .5), A = [-2.55, -.6, 1.35], petal = (c, a, l) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-10, -l * .6, -1, -l); c.quadraticCurveTo(9, -l * .62, 7, 0); c.closePath(); c.restore(); };
      return E(L, ms, 0, (c, k, t, e) => { const s = (t < 220 ? back(t / 220) : 1) * clamp((e.d - t) / 200), bob = 1 + .05 * Math.sin(t / 160); if (s < .03) return; TR(L, x, y, rot, s * bob * 1.3, s * .85);
        for (const a of A){ petal(c, a, 26); inkFill(c, "#f2d34a", 3); } for (const a of A){ petal(c, a, 15); c.fillStyle = "#fff2a8"; c.fill(); const q = 25; c.beginPath(); c.arc(Math.cos(a - PI / 2) * q, Math.sin(a - PI / 2) * q, 3.2, 0, TAU); c.fillStyle = "#6a4a22"; c.fill(); }
        c.beginPath(); c.ellipse(0, 0, 10, 8, 0, 0, TAU); inkFill(c, "#e8c23a", 2.6); c.beginPath(); c.rect(-2.5, -15, 5, 9); inkFill(c, "#8a6a2a", 1.8); T0(L); }); },
    // 말굽 부메랑: 빙글빙글 도는 금 말굽이 날아가 맞는다 (뒤로 반짝이)
    shoe(L, from, to, ms = 170, onHit, sc = 1){ const tgt = typeof to === "function" ? to : () => to, fx = from.x, fy = from.y; let q = tgt(), lp = 0;
      E(L, ms, 1, (c, k, t) => { q = tgt() || q; const x = fx + (q.x - fx) * k, y = fy + (q.y - fy) * k - Math.sin(k * PI) * 26; if(window.AttackArt){ heroArt(c,"horseshoe",k,false,x,y,Math.atan2(q.y-fy,q.x-fx),Math.min(1.32,sc)); return; }
        TR(L, x, y, t * .045, sc);
        c.beginPath(); c.arc(0, 0, 12, PI * .82, PI * .18); c.lineWidth = 12; c.strokeStyle = INK; c.lineCap = "butt"; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = "#e0b84a"; c.stroke();
        c.beginPath(); c.arc(0, 0, 12, PI * 1.15, PI * 1.5); c.lineWidth = 2.4; c.strokeStyle = "#fff3c4"; c.stroke(); c.lineCap = "round";
        c.fillStyle = INK; for (const a of [PI * .95, PI * 1.3, PI * 1.7, PI * 2.05]){ c.beginPath(); c.arc(Math.cos(a) * 12, Math.sin(a) * 12, 1.6, 0, TAU); c.fill(); } T0(L);
        if (t - lp > 50){ lp = t; star(L, x, y, rnd(-30, 30), rnd(-30, 30), 320, rnd(10, 15), GOLD); } }
      ).end = () => { q = tgt() || q;
        const id="horseshoe", y=q.aimY ?? q.y;
        if (id && window.AttackArt) contact(L,id,q.x,y,Math.atan2(y-fy,q.x-fx),Math.min(1.45,sc));
        else C.hitspark(L,q.x,y,sc);
        onHit && onHit(q); }; },
    // 파인애플 가시 폭풍: 가시 고리가 돌며 퍼진다. n = 맞은 적 수 (많을수록 가시가 많고 굵다)
    spikes(L, x, y, r = 130, n = 1){ const m = clamp(8 + n * 2, 8, 20), rot = rnd(0, TAU), w = clamp(9 + n * 1.2, 9, 16);
      E(L, 440, 0, (c, k) => { const q = r * (.25 + .8 * eo(k)), a0 = rot + k * 3.2, s = 1 - seg(k, .6, 1) ** 2; if (s < .05) return; TR(L, x, y, 0, 1, .55);
        c.beginPath(); c.arc(0, 0, q * .9, 0, TAU); c.lineWidth = 4; c.strokeStyle = rgba("#e0a83c", .5 * s); c.stroke();
        for (let i = 0; i < m; i++){ const a = a0 + i / m * TAU, co = Math.cos(a), si = Math.sin(a), b = q - 6, h = w * 2.2 * s;
          c.beginPath(); c.moveTo(co * (b + h), si * (b + h)); c.lineTo(co * b - si * w * s, si * b + co * w * s); c.lineTo(co * b + si * w * s, si * b - co * w * s); c.closePath(); inkFill(c, i % 2 ? "#e0a83c" : "#f2d34a", 2.4); }
        T0(L); });
      for (let i = 0; i < 6; i++){ const a = rnd(0, TAU); P(L, 1, x, y - 10, Math.cos(a) * rnd(220, 380), Math.sin(a) * rnd(120, 240) - 160, rnd(420, 560), rnd(18, 26), {i: sLeaf(), g: 900, vr: rnd(-9, 9), r: a, sh: .6}); } },
    // 팝콘 알: from 에서 to 로 통 떨어져 wait ms 동안 바르르 떨다가 뻥! (onPop)
    kernel(L, from, to, wait = 700, onPop){ const fl = 240, d = fl + wait, fx = from.x, fy = from.y, rot = rnd(0, TAU);
      E(L, d, 1, (c, k, t) => { const f = Math.min(1, t / fl), x = fx + (to.x - fx) * f, y = fy + (to.y - fy) * f - Math.sin(f * PI) * 70, sh = t > fl ? seg(t, fl, d) : 0, j = sh * sh * 5;
        if(window.AttackArt && t<fl){ heroArt(c,"popcorn",f,false,x,y,Math.atan2(to.y-fy,to.x-fx),.91); return; }
        TR(L, x + (hash(t / 30 | 0) - .5) * j, y, rot + (f < 1 ? t * .02 : Math.sin(t / 30) * sh * .5), 1 + sh * .35);
        c.beginPath(); c.moveTo(0, -11); c.quadraticCurveTo(10, -9, 9, 2); c.quadraticCurveTo(7, 11, 0, 11); c.quadraticCurveTo(-7, 11, -9, 2); c.quadraticCurveTo(-10, -9, 0, -11); c.closePath(); inkFill(c, mix("#f2b632", "#ff6a2a", sh * .6), 2.6);
        c.beginPath(); c.ellipse(0, -6, 5, 4, 0, 0, TAU); c.fillStyle = "#fff6d8"; c.fill(); T0(L);
        if (t > fl && t < fl + 60){ c.beginPath(); c.ellipse(to.x, to.y + 10, 14, 4, 0, 0, TAU); c.fillStyle = "rgba(29,23,18,.3)"; c.fill(); } }
      ).end = () => { contact(L,"popcorn",to.x,to.y,0,1); C.poof(L, to.x, to.y - 6, 4, .8); for (let i = 0; i < 4; i++){ const a = -PI / 2 + rnd(-1.3, 1.3); P(L, 1, to.x, to.y - 6, Math.cos(a) * rnd(160, 320), Math.sin(a) * rnd(260, 420), rnd(560, 720), rnd(22, 30), {i: sCorn(), g: 1400, vr: rnd(-8, 8), r: rnd(0, TAU), fl: to.y + rnd(10, 24), sh: .8}); }
        onPop && onPop(to); }; },
    // 비눗방울: 움직이는 적(pos 함수)을 감싸 ms 동안 떠 있다가 톡 터진다 (onPop)
    bubble(L, pos, ms = 1500, onPop, r = 34){ const sd = rnd(0, 99); let q = pos() || {x: 0, y: 0};
      E(L, ms, 2, (c, k, t) => { q = pos() || q; const s = (t < 180 ? back(t / 180) : 1) * (1 + .05 * Math.sin(t / 110)), R = r * s, x = q.x, y = q.y - 6 - Math.sin(t / 260) * 4; if (R < 6) return;
        c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = "rgba(150,215,245,.32)"; c.fill(); c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = "#9be0f0"; c.beginPath(); c.arc(x, y, R - 3, .3, 2.2); c.stroke();
        c.beginPath(); c.arc(x, y, R * .74, 3.6, 4.6); c.lineWidth = 4.5; c.strokeStyle = "#ffffff"; c.stroke(); c.beginPath(); c.arc(x - R * .32, y - R * .52, 3, 0, TAU); c.fillStyle = "#ffffff"; c.fill();
        for (let i = 0; i < 3; i++){ const u = (t / 900 + hash(sd + i)) % 1, bx = x + (hash(sd + i * 3) - .5) * R, by = y + R * .6 - u * R * 1.3; c.beginPath(); c.arc(bx, by, 2 + u * 2, 0, TAU); c.lineWidth = 1.5; c.strokeStyle = "rgba(255,255,255,.85)"; c.stroke(); } }
      ).end = () => { q = pos() || q; C.ring(L, q.x, q.y - 6, r * 1.6, "#9be0f0"); for (let i = 0; i < 8; i++){ const a = i / 8 * TAU + rnd(0, .4); P(L, 2, q.x + Math.cos(a) * r, q.y - 6 + Math.sin(a) * r, Math.cos(a) * rnd(260, 400), Math.sin(a) * rnd(260, 400), 260, 4, {c: i % 2 ? "#9be0f0" : WHITE, g: 600, dr: 3}); } onPop && onPop(q); }; },
    // 골드바: 그림자가 커지고 금괴가 쿵 떨어진다 → 먼지·동전 (onHit)
    ingot(L, x, y, onHit){ const rot = rnd(-.25, .25), y0 = y - 340;
      E(L, 320, 0, (c, k) => { c.beginPath(); c.ellipse(x, y + 12, 42 * k, 12 * k, 0, 0, TAU); c.fillStyle = "rgba(29,23,18,.4)"; c.fill(); });
      E(L, 320, 2, (c, k) => { const yy = y0 + (y - y0) * k * k; TR(L, x, yy, rot * (1 - k), 1.15);
        c.beginPath(); c.moveTo(-30, 14); c.lineTo(30, 14); c.lineTo(22, -12); c.lineTo(-22, -12); c.closePath(); inkFill(c, "#e0a83c", 4);
        c.beginPath(); c.moveTo(-22, -12); c.lineTo(22, -12); c.lineTo(17, -22); c.lineTo(-17, -22); c.closePath(); inkFill(c, "#f6d27c", 4);
        const ko = (window.L || (k => "BAR"))("바", "BAR") !== "BAR"; c.font = ko ? "16px Jua,sans-serif" : "15px 'Lilita One',sans-serif"; c.textAlign = "center"; c.fillStyle = "#8a5a12"; c.fillText(ko ? "바" : "BAR", 0, 8); c.beginPath(); c.moveTo(-13, -19); c.lineTo(-3, -19); c.lineWidth = 2.6; c.strokeStyle = "#fffbe0"; c.stroke(); T0(L);
        if (k < .85) P(L, 2, x + rnd(-20, 20), yy - 20, 0, -rnd(200, 360), 200, 3.5, {c: GOLD, dr: 4, lo: 1}); }
      ).end = () => { C.shock(L, x, y + 12, 170); C.coinburst(L, x, y - 6, 6); C.flash(L, x, y - 10); onHit && onHit({x, y}); }; },
    // 시한폭탄: 적(pos 함수) 머리 위에 다이너마이트 셋이 붙고, 심지 불꽃이 타 들어가며 3·2·1 → 쾅 (onEnd)
    fuse(L, pos, ms = 2500, onEnd){ let q = pos() || {x: 0, y: 0}; const sd = rnd(0, 99);
      E(L, ms, 2, (c, k, t) => { q = pos() || q; const x = q.x, y = q.y - 58, s = t < 160 ? back(t / 160) : 1 + (k > .7 ? Math.sin(t / 40) * .06 * seg(k, .7, 1) : 0); TR(L, x, y, Math.sin(t / 90) * .08, s);
        for (const [dx, a] of [[-10, -.12], [0, 0], [10, .12]]){ c.save(); c.translate(dx, 0); c.rotate(a); rr(c, -6, -16, 12, 32, 4); inkFill(c, "#c8402e", 2.6); c.fillStyle = "#e87a5a"; c.fillRect(-3.5, -13, 2.4, 24); c.restore(); }
        c.beginPath(); c.rect(-15, -4, 30, 7); inkFill(c, "#3a2a20", 2);
        const fl = 1 - k, fx2 = 4 + Math.sin(fl * 7) * 6, fy2 = -16 - fl * 26; c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(10, -16 - fl * 16, fx2, fy2); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = "#d9c79a"; c.stroke();
        burstPath(c, fx2, fy2, 9 + hash(sd + (t / 50 | 0)) * 5, 4, 6, t / 60, .5, sd + (t / 50 | 0)); inkFill(c, (t / 80 | 0) % 2 ? GOLD : ORG, 2); T0(L);
        const n = Math.ceil((1 - k) * ms / 1000); c.font = "30px 'Lilita One',sans-serif"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(n, x, y - 52); c.fillStyle = n <= 1 ? "#ff6a4a" : CREAM; c.fillText(n, x, y - 52);
        if ((t / 70 | 0) !== ((t - 17) / 70 | 0)) spark(L, x + fx2, y + fy2, -PI / 2 + rnd(-1, 1), rnd(120, 240), 200, 3, GOLD); }
      ).end = () => { q = pos() || q; C.boom(L, q.x, q.y, 120); C.shock(L, q.x, q.y + 12, 260); C.debris(L, q.x, q.y, "#c8402e", 6); onEnd && onEnd(q); }; },
    // 댄스 플로어: 바닥에 눕힌 동그란 무대. 칸 색이 박자마다 바뀌고 음표가 떠오른다
    disco(L, x, y, r = 150, ms = 3000){ const PAL = ["#e0574a", "#f6d27c", "#7ab55c", "#4f8fd0", "#d86a9a", "#8a5cc8"]; let lp = 0;
      E(L, ms, 0, (c, k, t) => { const s = t < 220 ? back(t / 220) : t > ms - 240 ? (ms - t) / 240 : 1; if (s < .03) return; const R = r * s, beat = t / 230 | 0; TR(L, x, y, 0, 1, .42);
        c.beginPath(); c.arc(0, 0, R, 0, TAU); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.save(); c.clip(); const g = 34;
        for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++){ if ((i * i + j * j) * g * g > (R + g) * (R + g)) continue; c.fillStyle = rgba(PAL[(i * 3 + j * 5 + beat + 60) % 6], .5); c.fillRect(i * g - g / 2 + 1, j * g - g / 2 + 1, g - 2, g - 2); }
        c.restore(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.lineWidth = 5; c.strokeStyle = GOLD; c.stroke(); T0(L);
        glow(L, x + Math.cos(t / 300) * R * .5, y + Math.sin(t / 300) * R * .2, 120, PAL[beat % 6], .45);
        if (t - lp > 140 && t < ms - 240){ lp = t; P(L, 1, x + rnd(-.8, .8) * r, y + rnd(-.3, .3) * r, rnd(-40, 40), -rnd(160, 260), rnd(620, 820), rnd(22, 30), {i: sNote(PAL[beat % 6]), vr: rnd(-2, 2), r: rnd(-.3, .3), sh: .7}); } }); },
    // 음표 몇 개가 위로 (주크박스 공격)
    notes(L, x, y, n = 3, col = "#d86a9a"){ for (let i = 0; i < n; i++) P(L, 1, x + rnd(-20, 20), y, rnd(-70, 70), -rnd(180, 300), rnd(520, 700), rnd(20, 28), {i: sNote(i % 2 ? col : "#f6d27c"), vr: rnd(-3, 3), r: rnd(-.4, .4), d: i * 50, sh: .65}); },
    // 굴러가는 수박: pos(k) 를 따라 ms 동안 구른다. 줄무늬가 돌고 뒤로 흙먼지
    roll(L, pos, ms = 1000, r = 46){ let lp = 0, px = null, ang = 0;
      E(L, ms, 2, (c, k, t) => { const q = pos(k); if (px) ang += Math.hypot(q.x - px.x, q.y - px.y) / r * Math.sign(q.x - px.x || 1); px = q; const s = t < 140 ? back(t / 140) : t > ms - 120 ? (ms - t) / 120 : 1, R = r * s; if (R < 2) return;
        c.beginPath(); c.ellipse(q.x, q.y + R * .8, R * .9, R * .22, 0, 0, TAU); c.fillStyle = "rgba(29,23,18,.3)"; c.fill();
        TR(L, q.x, q.y, ang); c.beginPath(); c.arc(0, 0, R, 0, TAU); inkFill(c, "#5fa64a", 4.5); c.save(); c.clip();
        for (let i = -3; i <= 3; i++){ c.beginPath(); for (let j = -10; j <= 10; j++){ const yy = j / 10 * R, xx = i * R * .32 + Math.sin(j * 1.3 + i) * 4; j === -10 ? c.moveTo(xx, yy) : c.lineTo(xx, yy); } c.lineWidth = R * .13; c.strokeStyle = "#2f6a2a"; c.stroke(); }
        c.restore(); T0(L); c.beginPath(); c.arc(q.x - R * .3, q.y - R * .38, R * .22, 3.4, 5.2); c.lineWidth = 5; c.strokeStyle = "rgba(255,255,255,.7)"; c.stroke();
        if (t - lp > 55){ lp = t; puff(L, q.x, q.y + R * .7, rnd(-40, 40), rnd(-50, -10), 380, rnd(22, 32), SMK[1]); } }); },
    // 붉은 실: 두 적(pa·pb 함수)을 잇는 출렁이는 실 + 가운데 뛰는 하트. 한쪽이 없으면 그리지 않는다
    link(L, pa, pb, ms = 5000){ const sd = rnd(0, 99);
      E(L, ms, 1, (c, k, t) => { const a = pa(), b = pb(); if (!a || !b) return; const al = t < 200 ? t / 200 : t > ms - 300 ? (ms - t) / 300 : 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + 26 + Math.sin(t / 180) * 10;
        c.globalAlpha = al; c.setLineDash([10, 7]); c.lineDashOffset = -t / 20; c.beginPath(); c.moveTo(a.x, a.y - 10); c.quadraticCurveTo(mx, my, b.x, b.y - 10); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = "#ff6a8a"; c.stroke(); c.setLineDash([]);
        const hb = 1 + .18 * Math.max(0, Math.sin(t / 95)), hx = (a.x + 2 * mx + b.x) / 4, hy = (a.y - 10 + 2 * my + b.y - 10) / 4; c.drawImage(sHeart(), hx - 15 * hb, hy - 15 * hb, 30 * hb, 30 * hb);
        for (const p of [a, b]) c.drawImage(sHeart(), p.x - 8, p.y - 52, 16, 16); c.globalAlpha = 1; }); },
    // 유령: 꼬리 흔들며 날아가 맞으면 초록 펑 (onHit)
    ghost(L, from, to, ms = 520, onHit){ const tgt = typeof to === "function" ? to : () => to, fx = from.x, fy = from.y - 20; let q = tgt(), lp = 0;
      E(L, ms, 2, (c, k, t) => { q = tgt() || q; const e = eo(k), x = fx + (q.x - fx) * e + Math.sin(k * 9) * 14, y = fy + (q.y - fy) * e - Math.sin(k * PI) * 90, d = Math.sign(q.x - fx) || 1, s = k < .2 ? back(k / .2) : 1; TR(L, x, y, Math.sin(t / 80) * .15, s * d, s);
        c.beginPath(); c.moveTo(-15, 6); c.arc(0, -4, 15, PI, 0); c.lineTo(15, 12); for (let i = 0; i < 4; i++){ const wv = Math.sin(t / 60 + i) * 3; c.quadraticCurveTo(11 - i * 7.5, 20 + wv, 7.5 - i * 7.5, 13); } c.closePath(); inkFill(c, "#e9ffe0", 3);
        c.fillStyle = INK; c.beginPath(); c.ellipse(-5, -5, 2.6, 4, 0, 0, TAU); c.ellipse(5, -5, 2.6, 4, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 4, 3, 3.6, 0, 0, TAU); c.fill(); T0(L);
        glow(L, x, y, 70, "#9be07a", .45); if (t - lp > 45){ lp = t; puff(L, x - d * 10, y + 10, rnd(-20, 20), rnd(-10, 20), 300, rnd(12, 18), "#c8f5b0"); } }
      ).end = () => { q = tgt() || q; C.ring(L, q.x, q.y, 90, "#9be07a"); C.poof(L, q.x, q.y, 3, .7); onHit && onHit(q); }; },
    // 큰 7: 바닥에 과녁 → 빨강 7 이 비스듬히 쾅 (onHit)
    seven(L, x, y, onHit){ const rot = rnd(-.4, .4), V = [[-24, -34], [28, -34], [28, -21], [4, 36], [-14, 36], [9, -19], [-24, -19]];
      E(L, 400, 0, (c, k) => { const rx = 70 - 26 * k; c.setLineDash([14, 10]); c.lineDashOffset = k * 80; c.beginPath(); c.ellipse(x, y + 10, rx, rx * .36, 0, 0, TAU); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = "#ff6a4a"; c.stroke(); c.setLineDash([]); });
      E(L, 400, 2, (c, k) => { const q = k * k, yy = y - 420 + 420 * q; TR(L, x, yy - 20, rot * (1 - q), 1.7);
        c.beginPath(); for (const p of V) c.lineTo(p[0], p[1]); c.closePath(); c.lineJoin = "miter"; inkFill(c, "#e0574a", 4.5); c.beginPath(); c.moveTo(-19, -29); c.lineTo(22, -29); c.lineWidth = 3.4; c.strokeStyle = "#ffd0a0"; c.stroke();
        c.beginPath(); c.moveTo(20, -18); c.lineTo(0, 30); c.lineWidth = 3.4; c.strokeStyle = "#a8302a"; c.stroke(); c.lineJoin = "round"; T0(L);
        if (k < .9) for (let i = 0; i < 2; i++) P(L, 2, x + rnd(-30, 30), yy - 60, 0, -rnd(260, 420), 220, 4, {c: i ? GOLD : "#ff8a5a", dr: 4, lo: 1}); }
      ).end = () => { C.boom(L, x, y, 110); C.shock(L, x, y + 10, 240); C.burst(L, x, y - 20, GOLD, 10); onHit && onHit({x, y}); }; },
    // 레이저 휩쓸기: o 에서 a0 → a1 각도로 len 길이 광선이 ms 동안 쓸고 지나간다
    sweep(L, o, a0, a1, len = 900, ms = 1200, color = "#ff4a6a"){ const sd = rnd(0, 99); let lp = 0;
      E(L, ms, 2, (c, k, t) => { const a = a0 + (a1 - a0) * k, w = (t < 120 ? t / 120 : t > ms - 160 ? (ms - t) / 160 : 1) * (22 + Math.sin(t / 25) * 3), ex = o.x + Math.cos(a) * len, ey = o.y + Math.sin(a) * len; if (w < .5) return;
        glow(L, o.x, o.y, 160, color, .6); c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(ex, ey); c.lineWidth = w + 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = color; c.stroke(); c.lineWidth = w * .4; c.strokeStyle = WHITE; c.stroke();
        c.beginPath(); c.arc(o.x, o.y, w * .9, 0, TAU); inkFill(c, WHITE, 3); spiky(c); burstPath(c, o.x, o.y, w * 1.8, w * .8, 8, t / 50, .4, sd + (t / 60 | 0)); c.lineWidth = 3; c.strokeStyle = color; c.stroke(); c.lineJoin = "round";
        if (t - lp > 40){ lp = t; const f = rnd(.2, .95); spark(L, o.x + Math.cos(a) * len * f, o.y + Math.sin(a) * len * f, a + PI / 2 * (Math.random() < .5 ? 1 : -1), rnd(200, 360), 240, 4, Math.random() < .5 ? color : GOLD); } }); },
    // 용: pos(u) 길을 따라 머리가 ms 동안 날아간다. 몸통 마디가 뒤따르고 입에서 불똥
    dragon(L, pos, ms = 1600, body = .2){ const N = 16; let lp = 0;
      E(L, ms, 2, (c, k, t) => { const s = t < 160 ? t / 160 : t > ms - 200 ? (ms - t) / 200 : 1, P2 = [];
        for (let i = N; i >= 0; i--){ const u = k * (1 + body) - i / N * body; P2.push([pos(clamp(u)), i]); }
        const Y = (q, i) => q.y + Math.sin(t / 90 + i * .7) * 7, W = i => (18 + 24 * (1 - i / N)) * s, seg2 = (j, w, col) => { const [a, i] = P2[j], [b2, i2] = P2[j + 1]; c.beginPath(); c.moveTo(a.x, Y(a, i)); c.lineTo(b2.x, Y(b2, i2)); c.lineWidth = w(i); c.strokeStyle = col; c.stroke(); };
        if (W(N) < 1) return;
        for (let j = 0; j < P2.length - 1; j++){ if (j % 2) continue; const [a, i] = P2[j], [b2] = P2[j + 1], an = Math.atan2(b2.y - a.y, b2.x - a.x), r = W(i) / 2; TR(L, a.x, Y(a, i), an); c.beginPath(); c.moveTo(-r * .5, -r * .7); c.lineTo(r * .15, -r * 1.75); c.lineTo(r * .7, -r * .7); c.closePath(); inkFill(c, GOLD, 2.4); T0(L); }
        for (let j = 0; j < P2.length - 1; j++) seg2(j, i => W(i) + 7, INK);
        for (let j = 0; j < P2.length - 1; j++) seg2(j, W, "#d8442e");
        for (let j = 0; j < P2.length - 1; j++) seg2(j, i => W(i) * .34, "#f6d27c");
        for (let j = 0; j < P2.length - 1; j += 2){ const [a, i] = P2[j]; c.beginPath(); c.arc(a.x, Y(a, i) - W(i) * .18, W(i) * .3, 3.5, 5.9); c.lineWidth = 2.2; c.strokeStyle = "#ff8a6a"; c.stroke(); }
        { const [tq, ti] = P2[0]; c.beginPath(); burstPath(c, tq.x, Y(tq, ti), 16 * s, 6 * s, 5, t / 200, .3, 7); inkFill(c, ORG, 2.4); }
        const h = P2[P2.length - 1][0], h2 = P2[P2.length - 2][0], a = Math.atan2(h.y - h2.y, h.x - h2.x), R = 30 * s; if (R < 3) return; TR(L, h.x, h.y + Math.sin(t / 90) * 7, a, 1, Math.cos(a) < 0 ? -1 : 1);
        c.beginPath(); c.moveTo(-R * .4, -R * .6); c.quadraticCurveTo(-R * 1.5, -R * 1.6, -R * 1.3, -R * 2); c.moveTo(-R * .1, -R * .7); c.quadraticCurveTo(-R * .8, -R * 1.8, -R * .5, -R * 2.2); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = GOLD; c.stroke();
        c.beginPath(); c.moveTo(-R, -R * .7); c.quadraticCurveTo(R * .4, -R * 1.1, R * 1.5, -R * .3); c.lineTo(R * 1.6, R * .15); c.lineTo(R * .6, R * .25); c.lineTo(R * 1.3, R * .55); c.quadraticCurveTo(0, R * 1.05, -R, R * .7); c.closePath(); inkFill(c, "#d8442e", 3.5);
        c.beginPath(); c.arc(R * .2, -R * .35, R * .24, 0, TAU); inkFill(c, WHITE, 2); c.beginPath(); c.arc(R * .28, -R * .35, R * .11, 0, TAU); c.fillStyle = INK; c.fill();
        c.beginPath(); c.moveTo(R * 1.2, R * .1); c.quadraticCurveTo(R * 2, R * .9 + Math.sin(t / 70) * 8, R * 2.6, R * .4); c.moveTo(R * 1.1, -R * .2); c.quadraticCurveTo(R * 2, -R * 1 + Math.sin(t / 80) * 8, R * 2.5, -R * .7); c.lineWidth = 2.6; c.strokeStyle = GOLD; c.stroke(); T0(L);
        if (t - lp > 35){ lp = t; const fx2 = h.x + Math.cos(a) * R * 1.6, fy2 = h.y + Math.sin(a) * R * 1.6; spark(L, fx2, fy2, a + rnd(-.5, .5), rnd(300, 500), 260, 5, Math.random() < .5 ? ORG : GOLD); if (Math.random() < .5) puff(L, fx2, fy2, Math.cos(a) * 120, Math.sin(a) * 120, 300, rnd(18, 26), ORG); } }); },
  };
  // 새 효과에 쓰는 조각: 잎(파인애플) · 터진 팝콘 · 음표 · 하트
  function sLeaf(){ return spr("leaf", 32, c => { c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(8, 0, 0, 13); c.quadraticCurveTo(-8, 0, 0, -13); c.closePath(); inkFill(c, "#5f9a3a", 2.2); c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 9); c.lineWidth = 1.6; c.strokeStyle = "#9bd06a"; c.stroke(); }); }
  function sCorn(){ return spr("corn", 32, c => { c.beginPath(); for (const [x, y, r] of [[-5, -3, 7], [5, -4, 7.5], [0, 5, 7], [-6, 5, 5], [6, 5, 5]]){ c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.lineWidth = 4.4; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#fff6d8"; c.fill();
    c.beginPath(); c.arc(1, 1, 3, 0, TAU); c.fillStyle = "#f2b632"; c.fill(); }); }
  function sNote(col){ return spr("note" + col, 32, c => { c.beginPath(); c.ellipse(-4, 8, 6, 4.6, -.4, 0, TAU); c.moveTo(1.5, 7); c.lineTo(1.5, -12); c.quadraticCurveTo(9, -9, 8, -2); c.lineWidth = 5.5; c.strokeStyle = INK; c.stroke(); c.fill();
    c.beginPath(); c.ellipse(-4, 8, 6, 4.6, -.4, 0, TAU); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(1.5, 7); c.lineTo(1.5, -12); c.quadraticCurveTo(9, -9, 8, -2); c.lineWidth = 2.4; c.strokeStyle = col; c.stroke(); }); }
  function sHeart(){ return spr("heart", 32, c => { c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-16, 2, -12, -13, 0, -5); c.bezierCurveTo(12, -13, 16, 2, 0, 12); c.closePath(); inkFill(c, "#ff5a7a", 2.4); c.beginPath(); c.ellipse(-5, -4, 3, 2, -.5, 0, TAU); c.fillStyle = "#ffd0dc"; c.fill(); }); }

  // 전설 영웅 전용 문양. 시계와 왕관은 똑바로, 고리의 장식만 회전한다.
  const crest = {
    crown:["#ffd85b","#7f3020",87,"M-19 -11L-9 0L0 -19L9 0L19 -11L14 12H-14ZM-13 17H13"],
    seven:["#ff9981","#901e23",145,"M-15 -16H15V-7L-2 18H-13L4 -7H-15Z"],
    star:["#a1eeff","#2d4889",-300,"M0 -19A19 19 0 1 1 0 19A19 19 0 1 1 0 -19M0 -14V0L11 5"],
    blackcat:["#e1b5ff","#542978",-98,"M-16 -18L-6 -10H6L16 -18V7Q0 26 -16 7ZM-11 -1L-3 3M11 -1L3 3"],
    robot:["#ff7e85","#7a223b",218,"M-19 -6V-17H-7M7 -17H19V-6M19 6V17H7M-7 17H-19V6M0 -10V10M-10 0H10"],
    goose:["#fff299","#8d5619",72,"M0 -20C13 -17 26 16 0 18C-26 16 -13 -17 0 -20ZM-9 2L-3 -3L4 3L10 -2"],
    dragon:["#ffac45","#8a2b13",-165,"M-5 18C-25 4 -5 -4 -7 -19Q4 -15 5 -1L13 -9Q23 11 5 18Q8 8 0 4Q-7 11 -5 18Z"]
  };
  function seal(id, x, y, title, img){
    if (!FX.juice || FX.lite || !crest[id]) return;
    const [lit,shade,turn,mark] = crest[id], now = performance.now();
    const prev = box.querySelector(".fx-sig aside");
    if (prev && now - prev._start < 340){
      prev.querySelector("i").textContent = "×" + (++prev._total); return;
    }
    prev?.remove();
    const d = mk("fx-sig",x,y,{"--lit":lit,"--shade":shade,"--turn":turn+"deg"});
    const rings = id === "star" ? 12 : id === "robot" ? 4 : 8;
    const dots = Array.from({length:rings},(_,i)=>`<path transform="rotate(${360*i/rings}) translate(0 -91)" d="M0 -12L6 0L0 12L-6 0Z"/>`).join("");
    const stamp = [-90,0,90,180].map(a=>`<g transform="rotate(${a}) translate(0 -91) rotate(${-a})"><circle r="24" fill="${shade}" stroke="${lit}"/><path d="${mark}" transform="scale(.84)" stroke="${lit}" fill="none" stroke-width="5"/></g>`).join("");
    d.innerHTML = `<svg viewBox="-130 -130 260 260" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" stroke="#271511" fill="${lit}">
      <circle r="92" fill="none" stroke="${shade}" stroke-width="11"/><circle r="92" fill="none" stroke="${lit}"/>
      <g class="fx-sat"><circle r="74" fill="none" stroke="${lit}" stroke-dasharray="29 10"/>${dots}</g>${stamp}</svg>`;
    if (!box.querySelector(".fx-warn")){
      const a = document.createElement("aside");
      a.style.top = ((y > 400 ? 174 : 583) - y) + "px";
      if (x > 360) a.style.left = (54 - x) + "px"; else a.style.right = (x - 666) + "px";
      a.innerHTML = `<img src="${img}" alt=""><span>${title}</span><i></i>`;
      a._start = now; a._total = 1; d.appendChild(a);
    }
    gone(d,1220);
  }
  const screenShake=window.SAVE?.pref?.("screenShake")!==0;
  let powLast = 0, shakeUntil = 0, shakeEl = null;
  const FX = {
    signature: seal, get reduced(){ return reduced.matches; },
    get camera(){ return !reduced.matches && screenShake; },
    juice: !location.search.includes("nojuice"),   // ?nojuice = 손맛 효과 끄기 (전후 비교)
    // 자동 시험용(봇 등): true 면 아무것도 만들지도 그리지도 않는다 (캔버스·rAF·DOM 없음). 총알·운석의 onHit 만 setTimeout 으로 제때 부른다
    lite: false,
    use(el){ box = el; },
    // 만화 효과 글자. 같은 순간 너무 많이 뜨지 않게 90ms에 하나, 화면에 4개까지.
    pow(x, y, word, color = "#f6d27c", size = 1){ if (!FX.juice || FX.lite) return; const t = performance.now();
      if (t - powLast < 90 || box.querySelectorAll(".fx-pow").length >= 4) return; powLast = t;
      const f = Math.round(26 * size), d = Math.round(f * ([...word].reduce((n, ch) => n + (/[가-힣]/.test(ch) ? 1 : .62), 0) + 1.6));   // 한글 한 자는 영문보다 넓다
      const el = mk("fx-pow", x + (Math.random() * 30 - 15), y, {"--c": color, "--f": f + "px", "--d": d + "px", "--r": (Math.random() * 16 - 8).toFixed(1) + "deg"});
      el.innerHTML = `<i></i><s></s><b class="${/[가-힣]/.test(word) ? "ko" : ""}">${word}</b>`; gone(el, 640); },
    // 화면 흔들림: 요소의 translate만 흔든다 (transform은 건드리지 않음). 약한 흔들림이 강한 것을 덮지 않는다.
    shake(el, px = 5, ms = 180){ if (!FX.juice || FX.lite || !FX.camera || !el) return; const t = performance.now();
      if (t < shakeUntil && el === shakeEl && px <= (shakeEl._px || 0)) return; shakeUntil = t + ms; shakeEl = el; el._px = px;
      const k = []; for (let i = 0; i <= 6; i++){ const d = px * (1 - i / 6); k.push({translate: i === 6 ? "0 0" : `${(Math.random() * 2 - 1) * d}px ${(Math.random() * 2 - 1) * d}px`}); }
      el._shk?.cancel(); const a = el._shk = el.animate(k, {duration: ms, easing: "linear"}); a.id = "shake"; a.onfinish = () => { el._px = 0; }; },
    tint(color, ms = 2000){ if (FX.lite || reduced.matches) return; gone(mk("fx-tint", null, null, {"--c": color, "--t": ms + "ms"}), ms); },
    label(x, y, text, kind = "epic"){ if (FX.lite) return; const d = mk("fx-label " + kind, x, y); d.textContent = text; gone(d, 1100); },
    cutin(img, name, bg = "linear-gradient(90deg,#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8)"){ if (FX.lite) return;
      const d = mk("fx-cut", null, null); d.innerHTML = `<div class="band" style="--bg:${bg}"><img src="${img}"><b>${name}</b></div>`; gone(d, 1200); },

    // ===== 카지노 연출 (FX.juice 가 꺼지면 모두 꺼짐 → 봇·시험은 빠르게) =====
    // 큰 승리 간판 (BIG WIN! 같은 것): 전구 테 두른 검은 간판이 튀어나왔다가 1.2초 뒤 사라진다. kind: "" | "mega" | "jp"
    bigwin(x, y, word, sub = "", kind = ""){ if (!FX.juice || FX.lite) return; box.querySelectorAll(".fx-win").forEach(e => e.remove());
      const d = mk("fx-win " + kind, x, y); d.innerHTML = `<div class="ry"></div><div class="pl"><b class="${/[가-힣]/.test(word) ? "ko" : ""}">${word}</b>${sub ? `<small>${sub}</small>` : ""}</div>`; gone(d, 1220); },
    // 보스 포스터. 릴과 HUD를 가리지 않고 판 가운데서만 등장한다.
    warn(img, name, move, title, y, color, id){
      if (!FX.juice || FX.lite) return;
      box.querySelectorAll(".fx-warn").forEach(e => e.remove());
      const d = mk("fx-warn", null, null, {"--bill": color});
      d.innerHTML = `<div class="fx-bill" style="top:${y}px"><div class="fx-portrait"><img src="${img}" alt=""></div>
        <div class="fx-type"><em>${title}</em><b class="${/[가-힣]/.test(name) ? "ko" : ""}">${name}</b><small>${move}</small></div></div>`;
      window.Entrance?.paint(d, id);
      gone(d, 1550);
    },

    // 시험용 (fxlab.html): 지금 떠 있는 효과를 ms 만큼 돌린 한 장에서 멈춘다 · 살아 있는 개수와 마지막 프레임을 그리는 데 든 ms
    _freeze(ms){ frozen = true; if (raf) cancelAnimationFrame(raf); raf = 0; step(0, true); for (let t = 0; t < ms;){ const d = Math.min(1000 / 60, ms - t); step(d, true); t += d; } for (const L of act) L.on = false; act = []; },
    cap(n = 500){ if (n !== PMAX){ PMAX = n; slowFrames=frameTime=0; economize=false; stale++; } },
    fade(ms = 200){ for (const L of act) for (const e of L.fx) if (e.f) e.d = Math.min(e.d, Math.max(0, e.t) + ms); },   // 떠 있는 캔버스 효과를 ms 안에 모두 끝낸다 (다시 하기: 이전 판 웅덩이·구슬이 새 판에 남지 않게)   // 입자 상한: 전투에서 영웅이 많으면 줄인다 (battle.html crowd)
    _stat(){ let fx = 0, nm = 0; for (const L of act){ fx += L.fx.length; nm += L.nm.length; } return {fx, parts: PN, nums: nm, layers: act.length, ms: act.length ? cost : 0}; },
  };
  // 캔버스 효과를 FX 에 건다. 손맛 전용은 juice 가 꺼지면 건너뛰고, 캔버스를 못 쓰거나 칸에 크기가 없으면 그림 없이 넘어간다 (총알·운석의 onHit 은 제때 부른다).
  // burst(x, y, color, n, z) · fountain(x, y, n, z) 의 z: 창(모달) 위에 띄울 때의 z-index
  const JUICE = {strike: 1, spell: 1, pillar: 1, fountain: 1, burst: 1, poof: 1, slash: 1, charge: 1, zap: 1, flame: 1, magic: 1, speedlines: 1, debris: 1, smoke: 1, coinburst: 1}, ZARG = {burst: 4, fountain: 3};
  // 그림 없이도 제때 불러야 하는 것 (게임 규칙이 걸린 끝): 총알·운석·말굽·팝콘 알·방울·골드바·시한폭탄·유령·큰 7
  const at = (to, ms, fn) => fn && setTimeout(() => fn(typeof to === "function" ? to() : to), ms);
  const BARE = {bullet(from, to, color, ms = 160, onHit){ at(to, ms, onHit); }, meteor(x, y, onHit){ onHit && setTimeout(onHit, 420); }, shoe(from, to, ms = 170, onHit){ at(to, ms, onHit); }, kernel(from, to, wait = 700, onPop){ at(to, 240 + wait, onPop); },
    bubble(pos, ms = 1500, onPop){ at(pos, ms, onPop); }, ingot(x, y, onHit){ at({x, y}, 320, onHit); }, fuse(pos, ms = 2500, onEnd){ at(pos, ms, onEnd); }, ghost(from, to, ms = 520, onHit){ at(to, ms, onHit); }, seven(x, y, onHit){ at({x, y}, 400, onHit); }};
  Object.assign(JUICE, {spikes: 1, notes: 1, disco: 1, roll: 1, link: 1, sweep: 1, dragon: 1, skewer: 1});
  // Coalesce decoration only. Every projectile, hit callback and signature still runs.
  const gaps={beam:70,ring:180,boom:150,hitspark:85,flash:120,shock:95,zap:76};
  const recent=new Map();
  function overlaps(kind,a){
    if(PMAX>220 || !gaps[kind])return false;
    const end=kind==="beam" || kind==="zap"?a[1]:null;
    const x=end?end.x:a[0], y=end?end.y:a[1];
    const cell=kind+":"+Math.floor(x/104)+":"+Math.floor(y/104);
    const t=performance.now();
    if(t-recent.get(cell)<gaps[kind]*(PMAX<=110?1:.65))return true;
    if(recent.size>320)recent.clear();
    recent.set(cell,t);
    if(PMAX<=110){
      if(kind==="beam")a[3]=Math.min(6,(a[3]||10)*.58);
      if(kind==="boom")a[2]=Math.min(66,(a[2]||60)*.8);
      if(kind==="ring")a[4]=(a[4]??1)*.64;
      if(kind==="hitspark")a[2]=Math.min(.84,a[2]??1);
    }
    return false;
  }
  for(const k in C)FX[k]=(...a)=>{
    if(JUICE[k] && (!FX.juice || reduced.matches))return;
    if(FX.lite){if(BARE[k])BARE[k](...a);return;}
    if(overlaps(k,a))return;
    const L=lay(k in ZARG && a[ZARG[k]] || 0);
    if(L)return C[k](L,...a);
    if(BARE[k])BARE[k](...a);
  };
  window.FX = FX;
})();
