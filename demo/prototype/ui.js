// 홈·전투가 같이 쓰는 화면 부품. 모든 크기는 720×1280 무대 기준 px.
// - UI.safe(): 노치(다이내믹 아일랜드)·홈 막대 높이 (앱은 window.__SAFE 로 넣어 주고, 브라우저는 CSS env 로 잰다)
// - L(ko, en): 설정한 언어로 글자 고르기
// - 부품: cur(돈 알약) · bar(진행 막대) · btn(큰 단추) · tag(작은 띠) · toggle · seg(고르기) · screen(전체 화면) · panel(가운데 창) · toast
// 한글은 늘 Jua 로 (Shrikhand·Lilita One 에는 한글이 없다): 부품이 글자를 보고 알아서 고른다.
(() => {
  // 오류를 앱 기록으로 (App.swift LogBridge). 브라우저에서는 아무 일도 안 함
  const nlog = m => { try { window.webkit?.messageHandlers?.log?.postMessage(String(m).slice(0, 600)); } catch (e) {} };
  addEventListener("error", e => nlog(`ERR ${e.message} @${(e.filename || "").split("/").pop()}:${e.lineno}:${e.colno}`));
  addEventListener("unhandledrejection", e => nlog(`REJ ${e.reason && (e.reason.stack || e.reason)}`));
  if (window.__DEVBUILD !== false && /[?&]smoke=/.test(location.search)) addEventListener("load", () => { const sc = document.createElement("script"); sc.src = "smoke.js"; document.body.appendChild(sc); });   // 자동 점검
  // ----- 확실한 탭 -----
  // 아이폰 WebKit 은 누르는 동안 화면이 바뀌면(애니메이션이 요소를 넣고 빼는 중) 그 탭을 "마우스 올림"으로 보고 click 을 안 보낼 때가 있다.
  // 그래서 손가락을 떼면(거의 안 움직였고 0.7초 안) 우리가 직접 click 을 보내고, 뒤따라오는 진짜 click 은 그 자리면 버린다.
  // 글자 칸·링크처럼 기본 동작이 필요한 것은 건드리지 않는다.
  const NATIVE = "input,textarea,select,a,label,[contenteditable]";
  let tdn = null, tap = null;
  addEventListener("pointerdown", e => {
    const exact=e.target.closest?.("[data-tap-exact]");
    tdn=e.isPrimary ? {x:e.clientX,y:e.clientY,t:performance.now(),el:e.target,exact,locked:exact?.classList.contains("no")} : null;
  }, {capture:true,passive:true});
  addEventListener("pointercancel", () => { tdn = null; }, true);
  addEventListener("pointerup", e => { const d = tdn; tdn = null; if (!d || !e.isPrimary || d.el.closest?.(NATIVE)) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || performance.now() - d.t > 700) return;
    const x = e.clientX, y = e.clientY; tap = {x, y, t: performance.now()};
    setTimeout(() => {
      // 강화 같은 결제 버튼은 처음 누른 버튼이 사라졌거나 당시 잠겨 있었다면 같은 위치의 새 버튼에 탭을 넘기지 않는다.
      if (d.exact && (d.locked || !d.exact.isConnected || !d.exact.contains(d.el))) return;
      const el = d.el.isConnected ? d.el : document.elementFromPoint(x, y); if (!el || el.closest?.(NATIVE)) return;
      el.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window, clientX: x, clientY: y})); }, 0); }, true);
  addEventListener("click", e => { if (!e.isTrusted || !tap) return; if (performance.now() - tap.t < 900 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 40 && !e.target.closest?.(NATIVE)){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  // 브라우저에서 시험할 때 주소에 ?safe=62,34 를 붙이면 아이폰 17 Pro Max 처럼 잰다
  const q = /[?&]safe=(\d+),(\d+)/.exec(location.search); if (q) window.__SAFE = {t: +q[1], b: +q[2]};
  const pref = (k, d) => { try { const v = window.SAVE?.pref(k); return v ?? d; } catch (e) { return d; } };
  const lang = () => pref("lang", "ko");
  const L = (ko, en) => lang() === "en" && en != null ? en : ko;
  const HAN = /[가-힣]/, fmt = n => (+n || 0).toLocaleString("en-US");
  const kf = s => HAN.test(String(s)) ? " ko" : "";                    // 한글이면 .ko (Jua)
  const RC = ["#9a9a92", "#2e5a8a", "#6b3f8f", "#d0702a", "linear-gradient(135deg,#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8)"];
  const COL = {green: ["#6fae76", "#3d6745"], gold: ["#f8da8a", "#e0a83c"], red: ["#de6a52", "#a8362a"], blue: ["#5b8cc4", "#24497a"], purple: ["#b48ce0", "#5e3580"], cream: ["#fffaf0", "#e4d3b3"], gray: ["#b9ae9e", "#8a7f70"]};

  function safe(){
    const s = window.__SAFE, k = window.__VS || 1; if (s && (s.t || s.b)) return {t: s.t / k, b: s.b / k};   // 앱이 주는 값은 폰 pt → 페이지 px (viewport.js)
    const e = document.getElementById("safe"); if (!e) return {t: 0, b: 0};
    const r = e.getBoundingClientRect(); return {t: r.top, b: Math.max(0, innerHeight - r.bottom)};
  }

  const css = `
.lr-feedback{position:relative;display:flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;flex-shrink:0;min-height:86px;padding:0 36px;border:4px solid #1d1712;border-radius:22px;background:#fbf4e4;box-shadow:0 5px #1d1712;color:#4b3124;text-decoration:none;font:28px Jua,sans-serif;touch-action:manipulation}
.lr-feedback:active{transform:translateY(4px);box-shadow:0 1px #1d1712}
.lr-feedback svg{width:38px;height:38px;pointer-events:none}
.lr-note{display:flex;flex-direction:column;gap:18px;text-align:center;font:27px/1.3 Jua,sans-serif;word-break:keep-all}
.lr-note-scene{align-self:center;background:#1d1712;color:#f6d27c;padding:7px 22px;border-radius:32px;font-size:23px}
.lr-note textarea,.lr-note-address{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
.lr-note textarea{box-sizing:border-box;width:100%;height:204px;border:4px solid #1d1712;border-radius:17px;padding:16px;font:30px/1.25 Jua,sans-serif;resize:none;color:#1d1712;background:#fffaf0}
.lr-note-actions{display:flex;gap:14px}
.lr-note-actions>*{flex:1;display:flex;align-items:center;justify-content:center;min-height:86px;background:#f6d27c;border:4px solid #1d1712;box-shadow:0 5px #1d1712;border-radius:20px;color:#1d1712;cursor:pointer;text-decoration:none;font:27px Jua,sans-serif}
.lr-note-actions a{background:#376747;color:white}
.lr-note [role=status]{font-size:23px;color:#58412d;margin-top:6px;min-height:2.6em}
.lr-note-address{font-size:25px;color:#24497a}
/* 아이폰에서 그림을 길게 눌러 끌기·글자 고르기·확대 막기 */
html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;overscroll-behavior:none}
img,svg{-webkit-user-drag:none;user-drag:none}
input{-webkit-user-select:text;user-select:text}
.ko{font-family:Jua,sans-serif!important;letter-spacing:0!important}
.fit{white-space:nowrap}
@keyframes u-in{from{transform:translateY(50px);opacity:0}}
@keyframes u-pop{from{transform:scale(.82);opacity:0}}
@keyframes u-sheen{0%{left:-60%}55%,100%{left:130%}}
@keyframes u-badge{0%,80%,100%{transform:scale(1)}88%{transform:scale(1.25)}}
@keyframes u-shake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
@keyframes u-up{0%{opacity:0;transform:translate(-50%,24px) scale(.6)}25%{opacity:1;transform:translate(-50%,0) scale(1.15)}100%{opacity:0;transform:translate(-50%,-90px)}}
.u-shake{animation:u-shake .25s}

/* 돈 알약: 검은 알약에 금테. 아이콘은 알약 안 왼쪽 동그라미에, + 는 오른쪽 안에. 밑에 작은 시계(.tm)를 달 수 있다 */
.u-cur{position:relative;display:inline-flex;align-items:center;gap:8px;height:58px;padding:0 16px 0 5px;border-radius:999px;background:linear-gradient(#3e2c1f,#1d1712);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 5px 0 #1d1712;color:#fbf4e4;cursor:pointer;flex:none}
.u-cur.plus{padding-right:5px}
.u-cur>.ic{width:42px;height:42px;flex:none;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fffaf0,#e4d3b3);border:3px solid #1d1712;display:flex;align-items:center;justify-content:center}
.u-cur>.ic svg{width:36px;height:36px}
.u-cur b{flex:1;text-align:center;font-family:'Lilita One',sans-serif;font-weight:400;font-size:27px;letter-spacing:.5px;line-height:1;padding-top:2px;color:#fbf4e4;white-space:nowrap}
.u-cur b small{font-size:18px;color:#c9a23a}
.u-cur>i{width:36px;height:36px;flex:none;border-radius:50%;background:linear-gradient(#6fae76,#3d6745);border:3px solid #1d1712;color:#fbf4e4;display:flex;align-items:center;justify-content:center;font-style:normal;font-family:'Lilita One',sans-serif;font-size:26px;line-height:1;padding-bottom:2px}
.u-cur .tm{position:absolute;left:50%;bottom:-19px;transform:translateX(-50%);height:26px;padding:0 10px 0 6px;border-radius:999px;background:#1d1712;border:3px solid #c9a23a;color:#f6d27c;font-family:'Lilita One',sans-serif;font-size:18px;line-height:1;display:flex;align-items:center;white-space:nowrap;font-variant-numeric:tabular-nums}
.u-cur .tm:empty{display:none}
.u-cur .tm svg{width:17px;height:17px;margin-right:3px;flex:none}
.u-cur::after{content:"";position:absolute;inset:-12px -4px}
.u-cur:active{transform:translateY(4px);box-shadow:inset 0 0 0 3px #c9a23a,0 1px 0 #1d1712}

/* 진행 막대: 어두운 카지노 홈에 금테, 채운 부분은 사선 줄무늬가 흐르고 위에 광택. 다 차면 초록 + 반짝 */
.u-bar{position:relative;height:var(--h,30px);border-radius:999px;background:linear-gradient(#2a1d16,#3e2c1f);border:4px solid #1d1712;box-shadow:inset 0 0 0 2px rgba(201,162,58,.55),inset 0 5px 0 rgba(0,0,0,.35),0 3px 0 #1d1712;overflow:hidden}
.u-bar>i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;min-width:calc(var(--h,30px) * .6);
  background:repeating-linear-gradient(-45deg,rgba(255,255,255,.22) 0 9px,transparent 9px 18px) 0 0/26px 26px,var(--c,#e0a83c);
  box-shadow:inset 0 -5px 0 rgba(0,0,0,.2),inset 0 0 0 2px rgba(29,23,18,.35);animation:u-stripe .9s linear infinite}
.u-bar>i[style*="width:0%"]{min-width:0}
.u-bar>i::after{content:"";position:absolute;left:6px;right:6px;top:3px;height:32%;border-radius:999px;background:rgba(255,255,255,.4)}
@keyframes u-stripe{to{background-position:26px 0,0 0}}
.u-bar>span{position:relative;display:flex;align-items:center;justify-content:center;height:100%;font-family:Jua,sans-serif;font-size:calc(var(--h,30px) * .56);letter-spacing:.3px;color:#fbf4e4;-webkit-text-stroke:3px #1d1712;paint-order:stroke;line-height:1;white-space:nowrap;padding-top:1px}
.u-bar.full>i{--c:#5fa86a}
.u-bar.full::after{content:"";position:absolute;top:-20%;bottom:-20%;width:22%;left:-30%;transform:skewX(-18deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:u-sheen 2.4s ease-in-out infinite}

/* 큰 단추: 위는 밝고 아래는 그림자, 반짝이 지나감. 크기 s/m/l */
.u-btn{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:var(--bh,84px);padding:0 18px;border-radius:calc(var(--bh,84px) * .3);border:5px solid #1d1712;box-shadow:0 8px 0 #1d1712;background:linear-gradient(var(--c1),var(--c2));color:#fbf4e4;cursor:pointer;overflow:hidden;isolation:isolate;text-align:center}
.u-btn::before{content:"";position:absolute;left:6px;right:6px;top:5px;height:38%;border-radius:999px;background:rgba(255,255,255,.26);z-index:-1}
.u-btn.sheen::after{content:"";position:absolute;top:-20%;bottom:-20%;width:28%;left:-60%;transform:skewX(-14deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent);animation:u-sheen 3.2s ease-in-out infinite}
.u-btn .t{font-family:'Lilita One',sans-serif;font-weight:400;font-size:calc(var(--bh,84px) * .44);line-height:1;-webkit-text-stroke:6px #1d1712;paint-order:stroke;white-space:nowrap}
.u-btn .t.ko{font-size:calc(var(--bh,84px) * .34);-webkit-text-stroke:5px #1d1712}
.u-btn .s{font-family:Jua,sans-serif;font-size:calc(var(--bh,84px) * .22);line-height:1;color:var(--sc,#1d1712);white-space:nowrap}
.u-btn .pr{display:inline-flex;align-items:center;gap:6px;height:calc(var(--bh,84px) * .34);padding:0 14px 0 8px;border-radius:999px;background:rgba(251,244,228,.94);border:3px solid #1d1712;color:#1d1712;font-family:'Lilita One',sans-serif;font-size:calc(var(--bh,84px) * .2);line-height:1}
.u-btn .pr svg{width:calc(var(--bh,84px) * .26);height:calc(var(--bh,84px) * .26)}
.u-btn .rib{position:absolute;top:14px;right:-36px;transform:rotate(32deg);background:#b03d2c;color:#fbf4e4;border-top:3px solid #1d1712;border-bottom:3px solid #1d1712;padding:2px 40px;font-size:16px;font-family:Jua,sans-serif;z-index:2}
.u-btn:active{transform:translateY(6px);box-shadow:0 2px 0 #1d1712}
.u-btn.off{background:linear-gradient(#b9ae9e,#8a7f70);--sc:#2a2119;box-shadow:0 8px 0 #1d1712}   /* 못 누르는 단추: 회색 바탕, 글씨는 그대로 또렷하게 */
.u-btn.off .t{-webkit-text-stroke-color:#3d3328}
.u-btn.s{--bh:60px;border-width:4px;box-shadow:0 6px 0 #1d1712}
.u-btn.l{--bh:120px;border-width:6px;box-shadow:0 10px 0 #1d1712}
.u-btn.xl{--bh:176px;border-width:6px;box-shadow:0 10px 0 #1d1712;gap:6px}
.u-btn.xl .t{font-size:64px}.u-btn.xl .s{font-size:24px}.u-btn.xl .pr{height:50px;font-size:28px}.u-btn.xl .pr svg{width:36px;height:36px}

/* 작은 띠 (등급·직업·상태) */
.u-tag{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 11px;border-radius:999px;border:3px solid #1d1712;background:var(--tc,#1d1712);color:#fbf4e4;font-family:Jua,sans-serif;font-size:16px;letter-spacing:.5px;line-height:1;white-space:nowrap;padding-top:1px}
.u-tag.ko{font-size:15px}
.u-tag.lg{height:36px;font-size:20px;padding:0 15px}
.u-badge{position:absolute;top:-12px;right:-12px;min-width:38px;height:38px;padding:0 9px;border-radius:999px;background:#b03d2c;border:4px solid #1d1712;color:#fbf4e4;font-family:'Lilita One',sans-serif;font-size:20px;display:flex;align-items:center;justify-content:center;z-index:5;animation:u-badge 3s ease-in-out infinite}

/* 켜기·끄기 */
.u-tog{position:relative;width:104px;height:54px;flex:none;border-radius:999px;border:4px solid #1d1712;background:#b9ae9e;box-shadow:inset 0 3px 0 rgba(0,0,0,.15);cursor:pointer;transition:background .15s}
.u-tog::after{content:"";position:absolute;left:4px;top:50%;box-sizing:border-box;width:38px;height:38px;margin-top:-19px;border-radius:50%;background:#fbf4e4;border:4px solid #1d1712;box-shadow:0 2px 0 rgba(0,0,0,.25);transition:left .15s}   /* 손잡이는 테두리까지 38px (::after 는 * 의 border-box 를 안 받아 46px 로 커져 3px 처져 있었다). 위아래·양옆 4px 씩 */
.u-tog.on{background:#4b7a52}.u-tog.on::after{left:calc(100% - 42px)}   /* 켜짐: 오른쪽도 4px 띄움 (전에는 8px 떠서 비뚤어 보였다) */
/* 여럿 중 하나 고르기 */
.u-seg{display:flex;padding:5px;gap:5px;border-radius:999px;background:#1d1712}
.u-seg>span{flex:1;height:48px;padding:0 18px;border-radius:999px;display:flex;align-items:center;justify-content:center;color:#cbbba3;font-size:22px;cursor:pointer;white-space:nowrap}
.u-seg>span.on{background:#f6d27c;color:#1d1712;box-shadow:inset 0 -4px 0 #c9902c}

/* 전체 화면 (CREW · 행운 상자 · 설정 …): 같은 머리줄(뒤로 · 제목 · 칩) */
.u-scr{position:absolute;left:0;right:0;top:0;bottom:0;z-index:150;display:none;flex-direction:column;font-family:Jua,sans-serif;letter-spacing:.2px;color:#fbf4e4;
  background:radial-gradient(ellipse at 50% 30%,var(--b1,#5c2420) 0,var(--b2,#4a1c1c) 50%,var(--b3,#2a0f0f) 100%)}
.u-scr::before{content:"";position:absolute;inset:0;pointer-events:none;
  background:repeating-linear-gradient(45deg,rgba(246,210,124,.07) 0 2px,transparent 2px 46px),repeating-linear-gradient(-45deg,rgba(246,210,124,.07) 0 2px,transparent 2px 46px),radial-gradient(ellipse at 50% 40%,transparent 45%,rgba(0,0,0,.45))}
/* 카지노 조명: 위에서 천천히 도는 햇살 */
.u-scr>.u-rays{position:absolute;left:50%;top:-520px;width:1400px;height:1400px;margin-left:-700px;pointer-events:none;opacity:.16;
  display:block;animation:u-spin 60s linear infinite}
@keyframes u-spin{to{transform:rotate(360deg)}}
@keyframes u-bulb{50%{opacity:.25}}
body.tall .u-scr{top:calc(var(--gt)*-1px);bottom:calc(var(--gb)*-1px);padding-top:calc(var(--sa)*1px)}
.u-scr.on{display:flex;animation:u-in .28s cubic-bezier(.3,1.3,.5,1)}
.u-cov{visibility:hidden!important}   /* 전체 화면에 가려진 홈·화면: 그리지 않음 (cover) */
.u-hd{position:relative;flex:none;height:108px;display:flex;align-items:center;gap:16px;padding:14px 24px 0;z-index:3}
/* 머리줄 밑 전구 줄 (두 겹이 번갈아 깜빡) */
.u-hd::before,.u-hd::after{content:"";position:absolute;left:24px;right:24px;bottom:-12px;height:16px;border-radius:8px;pointer-events:none}
.u-hd::before{background:#1d1712;box-shadow:inset 0 0 0 3px #c9a23a}
.u-hd::after{left:30px;right:30px;bottom:-12px;background:radial-gradient(circle,#fff6cf 0 3px,#f6d27c 4px 5px,transparent 6px) 0 50%/24px 16px repeat-x,radial-gradient(circle,#e0a83c 0 3px,transparent 4px) 12px 50%/24px 16px repeat-x;animation:u-bulb .7s steps(1) infinite}
.u-back{width:78px;height:78px;border-radius:50%;background:#fbf4e4;border:5px solid #1d1712;box-shadow:0 6px 0 #1d1712;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.u-back svg{width:40px;height:40px}
.u-back::after{content:"";position:absolute;width:110px;height:110px}
.u-back:active{transform:translateY(5px);box-shadow:0 1px 0 #1d1712}
.u-title{flex:1;min-width:0;font-family:'Lilita One',sans-serif;font-weight:400;font-size:58px;line-height:1;color:#f6d27c;-webkit-text-stroke:8px #1d1712;paint-order:stroke;text-shadow:0 7px 0 #1d1712;white-space:nowrap;overflow:visible}
.u-title.ko{font-size:52px}
.u-body{position:relative;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:26px 24px 40px}
body.tall .u-body{padding-bottom:calc(40px + var(--sb)*1px)}
.u-sec{display:flex;align-items:center;gap:12px;margin:24px 2px 14px;font-size:24px;color:#f6d27c;-webkit-text-stroke:5px #1d1712;paint-order:stroke}
.u-sec::before{content:"";width:16px;height:16px;flex:none;transform:rotate(45deg);background:#f6d27c;border:3px solid #1d1712;box-shadow:0 0 10px #f6d27c}
.u-sec::after{content:"";flex:1;height:4px;border-radius:2px;background:linear-gradient(90deg,#c9a23a,rgba(201,162,58,0))}

/* 글꼴 나눔: 제목·숫자(b, h2~h4)는 Lilita One, 그 밖의 작은 글은 본문 글꼴(Jua = 영어는 Fredoka). Lilita 는 작게 쓰면 뭉개진다 */
:is(.u-scr,.u-pnl .pn) :is(b,h2,h3,h4){font-family:'Lilita One',Jua,sans-serif}
/* 크림색 판 (카드·줄) */
.u-card{position:relative;background:#fbf4e4;color:#1d1712;border:5px solid #1d1712;border-radius:22px;box-shadow:0 7px 0 #1d1712}
.u-row{position:relative;display:flex;align-items:center;gap:16px;padding:16px 18px 16px 22px;border-radius:22px;background:linear-gradient(#fffaf0,#efe3cc);border:4px solid #1d1712;box-shadow:0 5px 0 #1d1712,inset 0 0 0 3px rgba(224,168,60,.35);color:#1d1712}
.u-row::before{content:"";position:absolute;left:7px;top:14px;bottom:14px;width:6px;border-radius:3px;background:linear-gradient(#f6d27c,#c9902c)}
.u-row .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.u-row .tx b{font-weight:400;font-size:27px;line-height:1.15;letter-spacing:.4px}
.u-row .tx small{font-family:Jua,sans-serif;font-size:20px;color:#4f4234;line-height:1.38;letter-spacing:0}

/* 가운데 창 */
.u-pnl{position:absolute;inset:0;z-index:170;display:none;align-items:center;justify-content:center}
.u-pnl.on{display:flex}
.u-pnl .dim{position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(14,8,6,.74)}
body.tall .u-pnl .dim{top:calc(var(--gt)*-1px);bottom:calc(var(--gb)*-1px)}
.u-pnl .pn{position:relative;width:640px;border-radius:34px;background:#fbf4e4;border:7px solid #1d1712;box-shadow:inset 0 0 0 5px #e0a83c,inset 0 0 0 9px #fbf4e4,0 12px 0 #1d1712;padding:92px 30px 32px;color:#1d1712;font-family:Jua,sans-serif;letter-spacing:.2px;animation:u-pop .3s cubic-bezier(.3,1.5,.5,1)}
.u-pnl .pn::after{content:"";position:absolute;inset:-2px;border-radius:34px;pointer-events:none;border:7px dotted #fff3c4;opacity:.9;-webkit-mask:linear-gradient(#000 0 0);animation:u-bulb .7s steps(1) infinite}
@keyframes u-halo{from{opacity:.4;transform:scale(.99)}to{opacity:1;transform:scale(1.008)}}
.u-pnl .pn::before{content:"";position:absolute;inset:-12px;border-radius:44px;box-shadow:0 0 46px 10px rgba(255,210,120,.45);pointer-events:none;will-change:opacity,transform;animation:u-halo 2.6s ease-in-out infinite alternate}   /* 모든 가운데 창: 둘레 숨 쉬는 금빛 (창마다 색은 각 파일에서 덮어씀) */
.u-pnl .ph{box-shadow:0 7px 0 #1d1712,0 0 26px 6px rgba(255,214,120,.5)}
.u-pnl .ph{z-index:4;position:absolute;left:50%;top:-36px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;height:92px;padding:0 34px 0 14px;border-radius:999px;background:var(--hc,#b03d2c);border:6px solid #1d1712;box-shadow:0 7px 0 #1d1712;white-space:nowrap}
.u-pnl .ph .ic{width:64px;height:64px;border-radius:50%;background:#fbf4e4;border:4px solid #1d1712;display:flex;align-items:center;justify-content:center}
.u-pnl .ph .ic svg{width:40px;height:40px}
.u-pnl .ph b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:44px;color:#fbf4e4;-webkit-text-stroke:6px #1d1712;paint-order:stroke}
.u-pnl .ph b.ko{font-size:40px}
.u-pnl .x{position:absolute;right:-18px;top:-18px;width:64px;height:64px;border-radius:50%;background:#fbf4e4;border:5px solid #1d1712;box-shadow:0 5px 0 #1d1712;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2}
.u-pnl .x svg{width:28px;height:28px}
.u-pnl .x::after{content:"";position:absolute;inset:-16px}
.u-pnl.ko .pn{font-family:Jua,sans-serif;letter-spacing:0}   /* 한국어 창: 글은 Jua (영어 낱말이 섞여도 한 글꼴로). 숫자·제목은 각 칸에서 Lilita */
.u-pnl .lead{text-align:center;font-size:23px;color:#4f4234;margin-bottom:20px;line-height:1.35;letter-spacing:.4px}
.u-rows{display:flex;flex-direction:column;gap:12px;max-height:760px;overflow-y:auto}
.u-got{position:absolute;left:50%;top:40%;transform:translateX(-50%);font-family:'Lilita One',sans-serif;font-size:64px;color:#f6d27c;-webkit-text-stroke:7px #1d1712;paint-order:stroke;white-space:nowrap;pointer-events:none;animation:u-up 1s ease-out forwards;z-index:9}
.u-fly{position:fixed;z-index:999;pointer-events:none;will-change:transform}
.u-fly svg{width:100%;height:100%}
.u-pulse{animation:u-pulse .35s cubic-bezier(.3,1.7,.5,1)}
@keyframes u-pulse{50%{transform:scale(1.18)}}
.u-toast{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);z-index:300;background:#1d1712;color:#f6d27c;font-family:Jua,sans-serif;font-size:30px;padding:14px 30px;border-radius:40px;opacity:0;transition:opacity .2s;pointer-events:none;width:max-content;max-width:640px;text-align:center;line-height:1.25}
.u-toast.on{opacity:1}
/* 시계 알약 (남은 시간) */
.u-time{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px 0 8px;border-radius:999px;background:#1d1712;color:#f6d27c;font-family:'Lilita One',Jua,sans-serif;font-size:19px;letter-spacing:.5px;line-height:1;font-variant-numeric:tabular-nums}
.u-time svg{width:22px;height:22px}
/* ===== 잉크 글씨 (목업 A안): 작은 숫자·이름표도 제목처럼 크림 글씨 + 검은 외곽선 + 아래 그림자. 분모(/5)는 작게 금색 ===== */
.u-cur b{-webkit-text-stroke:5px #1d1712;paint-order:stroke;text-shadow:0 3px 0 #1d1712}
.u-cur b small{color:#f6d27c}
.u-cur .tm{color:#fbf4e4;-webkit-text-stroke:3px #1d1712;paint-order:stroke}
.u-bar>span{font-family:'Lilita One',Jua,sans-serif;font-size:calc(var(--h,30px) * .6);letter-spacing:.6px;-webkit-text-stroke:4px #1d1712;text-shadow:0 2px 0 #1d1712}
.u-btn .s{color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;letter-spacing:.4px}
.u-tag{-webkit-text-stroke:3px #1d1712;paint-order:stroke;letter-spacing:1px}
.u-badge{-webkit-text-stroke:4px #1d1712;paint-order:stroke}
.u-time{color:#fbf4e4;box-shadow:inset 0 0 0 2px #c9a23a}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  // 아이콘 몇 개 (홈의 i-* 와 별개로 어디서나 쓰게)
  document.addEventListener("DOMContentLoaded", () => {
    const sv = document.createElement("div"); sv.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    sv.innerHTML = `<svg><defs>
      <symbol id="u-note" viewBox="0 0 40 40"><path d="M5 5H35V28H19L10 35V28H5Z" fill="#f6d27c" stroke="#1d1712" stroke-width="3.5" stroke-linejoin="round"/><path d="M12 13H28M12 20H22" stroke="#1d1712" stroke-width="3.5" stroke-linecap="round"/></symbol>
      <symbol id="u-x" viewBox="0 0 32 32"><path d="M8 8 L24 24 M24 8 L8 24" stroke="#1d1712" stroke-width="6" stroke-linecap="round"/></symbol>
      <symbol id="u-clock" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#fbf4e4" stroke="#f6d27c" stroke-width="3"/><path d="M16 9 V16 L21 19" stroke="#1d1712" stroke-width="3.4" fill="none" stroke-linecap="round"/></symbol>
      <symbol id="u-star" viewBox="0 0 64 64"><path d="M32 6 l7.6 16 17.4 2.2 -12.8 12 3.3 17.3 -15.5 -8.5 -15.5 8.5 3.3 -17.3 -12.8 -12 17.4 -2.2z" fill="#f6d27c" stroke="#1d1712" stroke-width="5" stroke-linejoin="round"/><path d="M24 22 l5 -3" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></symbol>
      <symbol id="u-tix" viewBox="0 0 64 64"><path d="M6 18 H58 V27 a5 5 0 0 0 0 10 V46 H6 V37 a5 5 0 0 0 0 -10 Z" fill="#b03d2c" stroke="#1d1712" stroke-width="5" stroke-linejoin="round"/><path d="M22 19 V45" stroke="#f6d27c" stroke-width="3" stroke-dasharray="4 4"/><path d="M40 24 l2.6 5.4 6 .8 -4.4 4.2 1.1 6 -5.3 -2.9 -5.3 2.9 1.1 -6 -4.4 -4.2 6 -.8z" fill="#f6d27c" stroke="#1d1712" stroke-width="2.5" stroke-linejoin="round"/></symbol>
      <symbol id="u-gear" viewBox="0 0 64 64"><path d="M26.8 12.7 L28.1 4.3 L35.9 4.3 L37.2 12.7 L42.0 14.7 L48.9 9.6 L54.4 15.1 L49.3 22.0 L51.3 26.8 L59.7 28.1 L59.7 35.9 L51.3 37.2 L49.3 42.0 L54.4 48.9 L48.9 54.4 L42.0 49.3 L37.2 51.3 L35.9 59.7 L28.1 59.7 L26.8 51.3 L22.0 49.3 L15.1 54.4 L9.6 48.9 L14.7 42.0 L12.7 37.2 L4.3 35.9 L4.3 28.1 L12.7 26.8 L14.7 22.0 L9.6 15.1 L15.1 9.6 L22.0 14.7Z" fill="#9aa09a" stroke="#1d1712" stroke-width="4.5" stroke-linejoin="round"/><circle cx="32" cy="32" r="9" fill="#fbf4e4" stroke="#1d1712" stroke-width="4.5"/></symbol>
    </defs></svg>`;
    document.body.prepend(sv);
  });

  // ----- 글자를 만드는 부품들 (모두 HTML 문자열) -----
  const cur = ({icon = "i-chips", n = 0, id = "", plus = false, of = null}) =>
    `<div class="u-cur${plus ? " plus" : ""}"${id ? ` id="${id}"` : ""}><span class="ic"><svg><use href="#${icon}"/></svg></span><b>${fmt(n)}${of != null ? `<small>/${of}</small>` : ""}</b>${plus ? "<i>+</i>" : ""}</div>`;
  // 남은 시간 ms → m:ss (1시간 넘으면 h:mm:ss)
  const mmss = ms => { const t = Math.max(0, Math.ceil(ms / 1000)), h = t / 3600 | 0, m = (t / 60 | 0) % 60, x = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
  const bar = ({v = 0, max = 1, text = null, color = "#e0a83c", h = 30}) =>
    `<div class="u-bar${v >= max ? " full" : ""}" style="--h:${h}px;--c:${color}"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></i><span class="${kf(text ?? "").trim()}">${text ?? `${fmt(v)} / ${fmt(max)}`}</span></div>`;
  const btn = ({t, sub = "", color = "green", size = "", price = null, data = "", off = false, rib = "", sheen = false, sc = ""}) => {
    const [c1, c2] = COL[color] || COL.green;
    return `<div class="u-btn ${size}${off ? " off" : ""}${sheen ? " sheen" : ""}" style="--c1:${c1};--c2:${c2}${sc ? `;--sc:${sc}` : ""}" ${data}>${rib ? `<span class="rib">${rib}</span>` : ""}<span class="t${kf(t)}">${t}</span>${sub ? `<span class="s">${sub}</span>` : ""}${price != null ? `<span class="pr"><svg><use href="#i-chips"/></svg>${fmt(price)}</span>` : ""}</div>`;
  };
  const tag = (t, bg = "#1d1712", cls = "") => `<span class="u-tag${kf(t)} ${cls}" style="--tc:${bg}">${t}</span>`;
  const toggle = (on, data = "") => `<span class="u-tog${on ? " on" : ""}" ${data}></span>`;
  const seg = (opts, val, data = "") => `<div class="u-seg" ${data}>${opts.map(([v, t]) => `<span class="${v === val ? "on" : ""}" data-v="${v}">${t}</span>`).join("")}</div>`;
  const time = s => `<span class="u-time"><svg><use href="#u-clock"/></svg><span>${s}</span></span>`;
  const title = t => `<span class="u-title${kf(t)}">${t}</span>`;
  // 자정까지 남은 시간 h:mm:ss
  const left = () => { const t = new Date(), m = new Date(t); m.setHours(24, 0, 0, 0); const s = Math.max(0, (m - t) / 1000 | 0);
    return `${s / 3600 | 0}:${String((s / 60 | 0) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

  // ----- 전체 화면: 머리줄(뒤로 · 제목 · 오른쪽) + 스크롤되는 몸 -----
  // 도는 햇살: 512px 캔버스에 한 번 그려 CSS 로 키운다. CSS 그라디언트로 1400px 짜리를 돌리면 폰에서 한 장에 50MB 가까이(마스크 포함) 쓴다.
  // n 줄기, duty 줄기 굵기 비율, rgb + a, 가운데에서 r0(반지름 비율)까지 진하고 r1 에서 사라짐
  function rays(cls, {n = 20, duty = .4, rgb = "246,210,124", a = 1, r0 = .25, r1 = .88} = {}){
    const S = 512, h = S / 2, c = document.createElement("canvas"); c.width = c.height = S; c.className = cls;
    const x = c.getContext("2d"), g = x.createRadialGradient(h, h, 0, h, h, h);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(r0, `rgba(${rgb},${a})`); g.addColorStop(r1, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; const st = Math.PI * 2 / n;
    for (let k = 0; k < n; k++){ x.beginPath(); x.moveTo(h, h); x.arc(h, h, h, k * st, k * st + st * duty); x.closePath(); x.fill(); }
    return c;
  }
  function screen(id, {bg = null} = {}){
    const el = document.createElement("div"); el.id = id; el.className = "u-scr";
    if (bg) Object.entries(bg).forEach(([k, v]) => el.style.setProperty("--" + k, v));
    el.innerHTML = `<div class="u-hd"><div class="u-back"><svg><use href="#i-back"/></svg></div><span class="hdt"></span><span class="hdr"></span></div><div class="u-body"></div>`;
    el.prepend(rays("u-rays", {n: 20, duty: 7 / 18, r0: .25, r1: .88}));
    (document.querySelector(".phone") || document.body).appendChild(el);
    const api = {el, body: el.querySelector(".u-body"),
      head(t, right = ""){ el.querySelector(".hdt").outerHTML = `<span class="hdt" style="flex:1;min-width:0;display:flex">${title(t)}</span>`; el.querySelector(".hdr").innerHTML = right; },
      open(){ el.classList.add("on"); nlog("SCR open " + id); }, close(){ el.classList.remove("on"); nlog("SCR close " + id); api.onclose?.(); }, onclose: null};
    el.querySelector(".u-back").addEventListener("click", () => { window.SND?.tone(520, .06, "triangle", .12); api.close(); });
    return api;
  }
  // ----- 가려진 것은 그리지 않기 -----
  // 아이폰은 웹 화면이 쓰는 메모리가 한도를 넘으면 화면을 통째로 꺼 버린다 (빨간 화면 → 홈으로 튕김). 충돌 기록도 안 남는다.
  // 전체 화면(.u-scr)이 열려 있으면 그 밑의 홈·다른 화면은 안 보이므로, 다 열린 뒤 visibility:hidden 으로 그리기를 멈춘다. 닫으면 바로 다시 보인다.
  const zOf = e => parseInt(getComputedStyle(e).zIndex) || 0;
  let covT = 0, covSig = "";
  function cover(){
    const ph = document.querySelector(".phone"); if (!ph) return;
    const kids = [...ph.children], ons = kids.filter(e => (e.classList.contains("u-scr") || e.id === "floors") && e.classList.contains("on"));   // 화면을 꽉 채우는 것들
    const sig = ons.map(e => e.id).join() + "|" + kids.length; if (sig === covSig) return; covSig = sig;
    let top = null, tz = -1e9; for (const e of ons){ const z = zOf(e); if (z >= tz){ top = e; tz = z; } }
    const ti = kids.indexOf(top);
    const hide = top ? kids.filter((e, i) => e !== top && !e.classList.contains("u-pnl") && !e.classList.contains("u-toast") && (zOf(e) < tz || (zOf(e) === tz && i < ti))) : [];
    clearTimeout(covT);
    kids.forEach(e => { if (!hide.includes(e)) e.classList.remove("u-cov"); });   // 보여야 할 것은 바로 (그리기 전에)
    if (hide.length) covT = setTimeout(() => hide.forEach(e => e.classList.add("u-cov")), 350);   // 새 화면이 다 열린 뒤에 숨김
  }
  new MutationObserver(recs => { if (recs.some(r => r.type === "childList" || r.target.parentElement?.classList.contains("phone"))) cover(); })
    .observe(document.documentElement, {subtree: true, childList: true, attributes: true, attributeFilter: ["class"]});
  // ----- 가운데 창 (하나를 돌려 씀) -----
  let pnl = null;
  function panel({color = "#b03d2c", icon = "i-gift", t, body, onclose = null}){
    if (!pnl){ pnl = document.createElement("div"); pnl.className = "u-pnl"; (document.querySelector(".phone") || document.getElementById("wrap") || document.body).appendChild(pnl);
      pnl.addEventListener("click", e => { if (e.target.closest(".x") || e.target.classList.contains("dim")) closePanel(); }); }
    pnl._close = onclose; pnl.classList.toggle("ko", lang() !== "en");
    pnl.innerHTML = `<div class="dim"></div><div class="pn"><div class="ph" style="--hc:${color}"><span class="ic"><svg><use href="#${icon}"/></svg></span><b class="${kf(t).trim()}">${t}</b></div><div class="x"><svg><use href="#u-x"/></svg></div>${body}</div>`;
    pnl.classList.add("on"); return pnl;
  }
  function closePanel(){ if (!pnl) return; pnl.classList.remove("on"); const f = pnl._close; pnl._close = null; f?.(); }
  // 받은 숫자가 위로 튀어 오르는 글자
  // icon 을 주면 그 아이콘 여러 개가 받은 자리에서 위쪽 돈 알약으로 날아간다 (칩 → 칩 알약, 티켓 → 티켓 알약)
  function got(host, text, icon = null){ const f = document.createElement("div"); f.className = "u-got" + kf(text); f.textContent = text; host.appendChild(f); setTimeout(() => f.remove(), 1000); if (icon) fly(host, icon); }
  function fly(from, icon = "i-chips", n = 9){
    const vis = e => e && e.offsetParent !== null;
    let to = [...document.querySelectorAll(".u-scr.on .u-hd .u-cur")].pop();
    if (icon === "u-tix" || !vis(to)) to = document.getElementById(icon === "u-tix" ? "tixCur" : "chipsCur");
    if (!vis(to) || !from) return;
    const a = from.getBoundingClientRect(), tr = (to.querySelector(".ic") || to).getBoundingClientRect(), sz = tr.width;
    const x0 = a.left + a.width / 2 - sz / 2, y0 = a.top + a.height / 2 - sz / 2, x1 = tr.left, y1 = tr.top;
    for (let k = 0; k < n; k++){
      const c = document.createElement("div"); c.className = "u-fly"; c.style.cssText = `left:${x0}px;top:${y0}px;width:${sz}px;height:${sz}px`;
      c.innerHTML = `<svg><use href="#${icon}"/></svg>`; document.body.appendChild(c);
      const ang = Math.random() * Math.PI * 2, r = 50 + Math.random() * 60, mx = Math.cos(ang) * r, my = Math.sin(ang) * r - 30;
      c.animate([{transform: "translate(0,0) scale(.4)", opacity: 0}, {transform: `translate(${mx}px,${my}px) scale(1.15)`, opacity: 1, offset: .3},
        {transform: `translate(${x1 - x0}px,${y1 - y0}px) scale(.8)`, opacity: 1}], {duration: 650 + k * 45, easing: "cubic-bezier(.5,0,.6,1)", fill: "forwards"});
      setTimeout(() => { c.remove(); to.classList.remove("u-pulse"); void to.offsetWidth; to.classList.add("u-pulse"); if (k % 3 === 0) window.SND?.tone(1200 + k * 40, .03, "triangle", .05); }, 650 + k * 45);
    }
  }
  let tt = 0;
  function toast(msg){ let t = document.querySelector(".u-toast"); if (!t){ t = document.createElement("div"); t.className = "u-toast"; (document.querySelector(".phone") || document.body).appendChild(t); }
    t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 1100); }
  // 진동 (아이폰 앱에서만. 설정의 진동이 꺼져 있으면 안 울림). 너무 잦으면 40ms 안의 것은 건너뜀
  let hapT = 0;
  const hap = (k = "light") => { if (pref("vib", 1) === 0) return; const t = performance.now(); if (t - hapT < 40) return; hapT = t;
    try { window.webkit?.messageHandlers?.hap?.postMessage(k); } catch (e) {} };
  const shake = el => { el.classList.remove("u-shake"); void el.offsetWidth; el.classList.add("u-shake"); };

  // ----- 한 줄 글자 맞추기 -----
  // 단추 글씨·막대 글씨·띠·제목·.fit 은 줄바꿈 없이 한 줄. 자리보다 길면 (영어 "Come back tomorrow" 처럼) 글자를 그만큼 줄인다 (최소 55%).
  // 글이 바뀌거나 새로 그려질 때마다 바뀐 곳만 다시 잰다.
  const FIT = ".u-btn .t,.u-btn .s,.u-bar>span,.u-tag,.u-title,.u-pnl .ph b,.fit";
  const rg = document.createRange(), FIGHT = /battle\.html/.test(location.pathname);
  function fitOne(el){
    const p = el.matches(".self") ? el : el.parentElement; if (!p || !el.isConnected) return;   // .fit.self: 자기 상자 안에 맞춘다 (이름판처럼 글이 바로 들어 있는 칸)
    el.style.fontSize = ""; const pw = p.getBoundingClientRect().width; if (!pw || !p.offsetWidth) return;
    const cs = getComputedStyle(p), k = pw / p.offsetWidth;
    let room = (p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * k;
    if (el.matches(".u-bar>span")) room -= 20 * k;   // 막대 양 끝 둥근 곳
    if (el.matches(".u-tag,.fit")) room = Math.min(room, (parseFloat(el.dataset.max) || 1e9) * k);
    if (el.matches(".fit:not(.self)") && /flex/.test(cs.display) && !/column/.test(cs.flexDirection)){ const gap = (parseFloat(cs.columnGap) || 0) * k;   // 한 줄 옆 칸(별 · 그림)이 쓰는 자리는 빼고
      for (const sb of p.children) if (sb !== el) room -= sb.getBoundingClientRect().width + gap; }
    if (el.matches(".fit:not(.self)")){ const ec = getComputedStyle(el); room -= (parseFloat(ec.paddingLeft) + parseFloat(ec.paddingRight)) * k; }   // 딱지처럼 안쪽 여백이 있는 글은 그 여백도 빼고
    rg.selectNodeContents(el); const w = rg.getBoundingClientRect().width;
    if (w > room + 1){ const fs = parseFloat(getComputedStyle(el).fontSize); el.style.fontSize = Math.max(fs * .55, fs * room / w * .97) + "px"; }
  }
  const fitIn = root => { if (!root) return; if (root.nodeType !== 1) root = root.parentElement; if (!root?.isConnected) return; const up = root.closest(FIT); if (up) fitOne(up); root.querySelectorAll(FIT).forEach(fitOne); };
  let fitQ = new Set(), fitRaf = 0;
  const fitLater = n => { fitQ.add(n); if (!fitRaf) fitRaf = requestAnimationFrame(() => { fitRaf = 0; const q = [...fitQ]; fitQ.clear(); q.forEach(fitIn); }); };
  new MutationObserver(recs => { for (const r of recs){
      if (r.type === "attributes" ? !r.target.matches(".u-scr,.u-pnl,.modal,.fit") : r.target.closest?.("#field,#arena,.u-fly")) continue;   // 창이 열릴 때(보이게 될 때)는 다시 잰다. 전투 판 안은 안 본다
      if (FIGHT && !r.target.closest?.(".modal,.u-pnl")) continue;   // 전투 화면: 창(멈춤·결과·시작 카드)만. 매 프레임 바뀌는 판·효과는 건드리지 않는다
      fitLater(r.target); } })
    .observe(document.documentElement, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"]});
  document.fonts?.ready.then(() => fitLater(document.body));
  addEventListener("resize", () => fitLater(document.body));

  // 단추를 누르면 가볍게 툭
  document.addEventListener("pointerdown", e => { if (e.target.closest(".u-btn:not(.off),.u-back,.u-cur,.u-tog,.u-seg>span,.key,.side .chip,#play,.mode")) hap("select"); }, {passive: true});
  // 지정된 설문을 우선 사용한다. 파일럿 웹판은 플레이어가 직접 복사하거나 메일 앱에서 전송한다.
  const SURVEY = "";
  const feedback = () => {
    const t = L("의견 보내기", "Give feedback");
    if (/^https:\/\/(forms\.gle\/|docs\.google\.com\/forms\/|tally\.so\/)/i.test(SURVEY)){
      const a = document.createElement("a");
      a.className = "lr-feedback"; a.href = SURVEY; a.rel = "noopener noreferrer";
      if (!window.webkit?.messageHandlers?.save) a.target = "_blank";
      a.textContent = t;
      return a.outerHTML;
    }
    return window.__WEB ? `<button type="button" class="lr-feedback" data-note><svg aria-hidden="true"><use href="#u-note"/></svg>${t}</button>` : "";
  };
  if (window.__WEB) document.addEventListener("click", e => {
    const trigger = e.target.closest("button[data-note]");
    if (!trigger) return;
    const to = "usajaysim@gmail.com";
    const label = trigger.dataset.note || L("홈", "Home");
    const title = L("플레이 의견", "Feedback");
    const hint = L("어디서 막혔나요? 다시 해 보고 싶은 순간도 알려 주세요.", "Where did you get stuck? What made you want another run?");
    const p = panel({t:title, icon:"u-note", color:"#2e5a8a", body:`
      <div class="lr-note">
        <span class="lr-note-scene"></span>
        <label for="lr-note-text">${hint}</label>
        <textarea id="lr-note-text" maxlength="300" placeholder="${L("개인정보는 적지 마세요", "Leave out personal details")}"></textarea>
        <div class="lr-note-actions">
          <button type="button">${L("의견 복사", "Copy text")}</button>
          <a>${L("메일 앱 열기", "Open mail app")}</a>
        </div>
        <span role="status"></span>
        <span class="lr-note-address">${to}</span>
      </div>`, onclose:()=>{ document.removeEventListener("keydown", escape); trigger.focus({preventScroll:true}); }});
    const form = p.querySelector(".lr-note"), field = form.querySelector("textarea");
    const status = form.querySelector('[role="status"]'), link = form.querySelector("a");
    form.querySelector(".lr-note-scene").textContent = label;
    const escape = ev => { if (ev.key === "Escape") closePanel(); };
    document.addEventListener("keydown", escape);
    const update = () => {
      const subject = "Lucky Riot · " + label;
      link.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(field.value.replace(/[\uD800-\uDFFF]/gu, "�"));
      status.textContent = L("메일 앱에서 직접 보내거나 복사해서 댓글로 남겨 주세요.", "Send in your mail app or copy your note into a comment.");
    };
    update(); field.addEventListener("input", update);
    form.querySelector("button").onclick = async () => {
      const text = field.value.trim();
      if (!text){ field.focus(); return; }
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = L("복사했어요. 모집 글에 댓글로 붙여 넣어 주세요.", "Copied! Paste your note in the playtest thread.");
      } catch (e) {
        field.focus(); field.setSelectionRange(0, field.value.length);
        status.textContent = L("선택한 글을 길게 누르거나 Ctrl/Cmd+C로 복사하세요.", "Long-press the selection or use Ctrl/Cmd+C to copy.");
      }
    };
  });
  window.UI = {feedback, rays, safe, L, lang, fmt, kf, mmss, RC, COL, cur, bar, btn, tag, toggle, seg, time, title, left, screen, panel, closePanel, got, fly, toast, shake, hap, log: nlog};
  window.L = L;
})();
