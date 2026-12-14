// 홈 SHOP: 행운 상자 (가챠). 칩으로 열면 영웅이 나온다: 없던 영웅이면 새로 얻고(NEW!), 있던 영웅이면 카드 +1 (CREW 레벨업에 씀). 유니크·레전더리가 겹치면 그 등급 공용 카드 +1
// 1번 300칩, 10번 2700칩 (10번엔 에픽 이상 1개 보장). 확률·저장은 save.js 의 SAVE.BOX / SAVE.openBox. 화면 부품은 ui.js.
// 여는 연출 (gx 막): 어두운 무대·조명 → 상자가 떨어져 점점 세게 흔들림 + 뒤 빛살 색이 이번에 나온 가장 높은 등급까지 한 단계씩 올라감
//   (회색→파랑→보라→주황→무지개, 유니크 이상은 마지막 단계 전에 잠깐 숨죽임) → 흰 번쩍 + 칩·종이꽃 터짐 → 카드가 자리로 날아가 차례로 뒤집힘
//   (에픽+ 빛기둥, 레전더리 무지개) → 새 유니크·레전더리는 전체 화면 소개 → 결과 + OK. SKIP 은 바로 결과로, 카드 판을 누르면 한 번에 다 뒤집기.
(() => {
  const SYM = DATA.symbols.symbols, RAR = DATA.rarities.rarities, RIDX = Object.fromEntries(RAR.map((r, i) => [r.id, i]));
  const POOL = SYM.map(s => ({id: s.id, r: RIDX[s.grade]})), byId = Object.fromEntries(SYM.map(s => [s.id, s]));
  const ART = id => "../mockups/rubberhose/" + byId[id].art, RC = UI.RC, S = window.SND, kf = UI.kf, RN = r => L(RAR[r].ko, RAR[r].en);   // RN: 등급 이름 (한국어면 한글)
  const BOXIMG = "luckybox.png", BOXOPEN = "luckybox_open.png";   // 행운 상자 그림 (상자가 보상인 곳은 모두 이 그림) · 열린 상자 (터지는 순간). Dreamina 그림을 tools/cutout.gd 로 오린 것 (닫힌 것 1000, 열린 것 1250 크기 → 몸통 너비가 같다)
  const TEASE = ["#e4ddce", "#5b8cc4", "#b48ce0", "#f09a4a", "rb"];   // 빛살 색 (등급 0~4, rb = 무지개). 어두운 무대에서 잘 보이게 RC 보다 밝게
  const SHK = [[3, .34], [7, .26], [12, .18], [18, .12]];               // 흔들림 단계: [폭 px, 한 번 도는 초]
  const RBW = ["#e0574a", "#e0a83c", "#7ab55c", "#4f8fd0", "#8a5cc8"];   // 무지개 (레전더리)
  const TINT = ["#e3dccd", "#c6d8ee", "#dccaf2", "#f7d2ac", "#f9e4a6"];   // 카드 앞면 빛살 색 (등급 0~4, 크림에 섞은 옅은 색)
  const HOP = [22, 38, 58, 84, 112];                                    // 흔들 때 상자가 뛰는 높이 px (등급이 오를수록 높이)
  const css = `
#box .u-body{display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;gap:18px;overflow:hidden;padding-top:4px}
/* 빛살 (메인 창·연출·소개 같이 씀) */
#box .lbx-sb{position:absolute;left:50%;top:50%;width:1500px;height:1500px;margin:-750px 0 0 -750px;animation:lbx-spin 16s linear infinite;pointer-events:none}
#box .lbx-sb.rb{animation-duration:6s}
@keyframes lbx-spin{to{transform:rotate(360deg)}}
/* 전구: 밝은 겉불이 차례로 켜졌다 꺼지며 돈다 */
#box .bl i,#box .arc i{position:relative;width:16px;height:16px;border-radius:50%;background:#8a5a22;border:3px solid #120d0a}
#box .bl i::after,#box .arc i::after{content:"";position:absolute;inset:-6px;border-radius:50%;background:radial-gradient(circle,#fff 0 28%,#f6d27c 42%,rgba(246,210,124,0) 70%);animation:lbx-chase .9s steps(1) infinite;animation-delay:calc(var(--k) * -.3s)}
@keyframes lbx-chase{0%{opacity:1}33.3%{opacity:0}100%{opacity:0}}
/* 간판: 빨간 칠 + 금테 + 둘레 전구, 글자는 한 자씩 금빛으로 물결치고, 설명은 간판 아래를 감싸는 리본 */
#box .mq{position:relative;align-self:center;width:540px;margin:12px 0 24px;padding:16px 0 40px;border-radius:30px;background:radial-gradient(ellipse at 50% 10%,#d65a42,#9a2e24 55%,#5e1812);border:6px solid #1d1712;box-shadow:inset 0 0 0 5px #c9a23a,inset 0 0 0 9px #1d1712,inset 0 14px 0 9px rgba(255,255,255,.12),0 10px 0 #1d1712,0 0 50px rgba(246,210,124,.35);text-align:center;flex:none;z-index:2}
#box .mq .bl{position:absolute;display:flex;justify-content:space-between}#box .mq .bl.t{left:22px;right:22px;top:-10px}
#box .mq .bl.l,#box .mq .bl.r{flex-direction:column;top:22px;bottom:34px}#box .mq .bl.l{left:-10px}#box .mq .bl.r{right:-10px}
#box .mq .tt{display:inline-flex;align-items:flex-end;height:62px}
#box .mq .tt i{position:relative;display:block;font-style:normal;font-family:'Lilita One',sans-serif;font-size:62px;line-height:1;color:#1d1712;-webkit-text-stroke:10px #1d1712;text-shadow:0 7px 0 #1d1712}
#box .mq .tt i::after{content:attr(data-t);position:absolute;left:0;top:0;-webkit-text-stroke:0;text-shadow:none;color:transparent;background:linear-gradient(#fffbe8 12%,#f6d27c 42%,#e0a83c 62%,#c4741e 92%);-webkit-background-clip:text;background-clip:text}
#box .mq .tt i.sp{width:20px}
#box .mq .tt.ko i{font-family:Jua,sans-serif;font-size:58px}
#box .mq .rbn>span{gap:10px}
#box .mq .st{position:absolute;top:30px;width:34px;height:34px;animation:lbx-twk 1.6s ease-in-out infinite}#box .mq .st.l{left:26px}#box .mq .st.r{right:26px;animation-delay:-.8s}
@keyframes lbx-twk{50%{transform:scale(.6) rotate(36deg)}}
#box .mq .rbn{position:absolute;left:-40px;right:-40px;bottom:-18px;height:50px;background:#1d1712;clip-path:polygon(0 0,100% 0,95% 50%,100% 100%,0 100%,5% 50%)}
#box .mq .rbn::before{content:"";position:absolute;inset:4px 5px;background:linear-gradient(#fffbe8,#efe0bf);clip-path:polygon(0 0,100% 0,95.2% 50%,100% 100%,0 100%,4.8% 50%)}
#box .mq .rbn>span{position:relative;display:flex;align-items:center;justify-content:center;height:100%;padding:0 50px;font-size:21px;color:#1d1712;white-space:nowrap}
/* 상품 기계 창: 둥근 아치 + 둘레 전구 + 빛살 + 조명 + 받침 */
#box .stage{position:relative;flex:1;min-height:300px;display:flex;justify-content:center;margin-top:-4px}
#box .lbx-win{position:relative;width:640px;height:100%;border-radius:320px 320px 30px 30px/172px 172px 30px 30px;border:7px solid #1d1712;box-shadow:0 10px 0 #1d1712,0 0 60px rgba(246,210,124,.25);overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 50% 45%,#8a5aa8 0,#5a2f72 40%,#2a1238 100%)}
#box .lbx-win::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 5px #c9a23a,inset 0 0 0 9px #1d1712,inset 0 0 50px rgba(0,0,0,.55);pointer-events:none;z-index:5}
#box .lbx-win .lbx-sb{top:56%;opacity:.42;animation-duration:30s}
#box .lbx-win .spot{position:absolute;left:50%;top:0;bottom:30px;width:600px;margin-left:-300px;background:linear-gradient(rgba(255,243,196,.5),rgba(255,243,196,.12) 85%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%)}
#box .lbx-win .ped{position:absolute;left:50%;bottom:22px;width:480px;height:78px;margin-left:-240px;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#7aab7f,#4b7a52 55%,#2f4f35);border:6px solid #1d1712;box-shadow:inset 0 0 0 4px #e0a83c,0 8px 0 #1d1712}
/* 창 안 무대: 양옆에 묶어 둔 벨벳 막 + 마루 (여는 연출 무대와 같은 색) */
#box .lbx-win .drp{position:absolute;top:0;bottom:0;width:150px;z-index:1;filter:drop-shadow(5px 0 0 #1d1712)}
#box .lbx-win .drp.r{right:0;transform:scaleX(-1)}
#box .lbx-win .drp i{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#6e1d18 0 10px,#a8382b 10px 26px,#c4503b 26px 31px,#8e2a22 31px 44px);clip-path:polygon(0 0,100% 0,82% 14%,44% 46%,30% 58%,46% 74%,56% 100%,0 100%)}
#box .lbx-win .drp b{position:absolute;left:12px;top:55%;width:42px;height:18px;border-radius:9px;background:#e0a83c;border:4px solid #1d1712;transform:rotate(-24deg)}
#box .lbx-win .flr{position:absolute;left:0;right:0;bottom:0;height:62px;border-top:5px solid #1d1712;background:repeating-linear-gradient(90deg,transparent 0 76px,rgba(0,0,0,.3) 76px 80px),linear-gradient(#5a3022,#2a140e)}
/* 상자 캐릭터: 두 번 통통 뛰고 몸을 흔든다. 누르면 뚜껑을 열어 보인다 (열린 그림을 같은 자리에 겹쳐 둠) */
#box .lbx-win .mw{position:absolute;left:0;right:0;bottom:58px;height:calc(100% - 110px);max-height:470px;display:flex;justify-content:center;z-index:2;pointer-events:none}
#box .lbx-win .msc{position:relative;flex:none;height:100%;aspect-ratio:840/905;transform-origin:50% 96%;animation:bhop 3.2s ease-in-out infinite;cursor:pointer;pointer-events:auto}
#box .lbx-win .msc img{position:absolute;inset:0;width:100%;height:100%}
#box .lbx-win .msc img.op{opacity:0;left:-11.07%;top:-29.28%;width:122.98%;height:129.61%}
#box .lbx-win .msc.peek{animation:lbx-peek .7s cubic-bezier(.3,1.6,.5,1)}
#box .lbx-win .msc.peek img.cl{opacity:0}
#box .lbx-win .msc.peek img.op{opacity:1}
@keyframes bhop{0%,24%,48%,100%{transform:none}12%,36%{transform:translateY(-16px) scale(.98,1.03)}}
@keyframes lbx-peek{0%{transform:scale(1.12,.86)}35%{transform:translateY(-22px) scale(.95,1.07)}100%{transform:none}}
#box .tw{position:absolute;width:36px;height:36px;z-index:3;animation:lbx-tw 1.8s ease-in-out infinite;animation-delay:var(--d);opacity:0}
#box .tw svg{width:100%;height:100%}
@keyframes lbx-tw{0%,100%{transform:scale(.2) rotate(0);opacity:0}50%{transform:scale(1) rotate(45deg);opacity:1}}
#box .arc{position:absolute;top:0;bottom:0;left:50%;width:640px;margin-left:-320px;pointer-events:none;z-index:4}
#box .arc i{position:absolute;margin:-11px 0 0 -11px;width:22px;height:22px}
/* 확률표: 초록 펠트 위 카지노 칩 5개 (등급 색 테두리, 가운데 확률). 레전더리 칩은 무지개 + 반짝 */
#box .pay{flex:none;position:relative;padding:30px 14px 14px;border-radius:24px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:5px solid #1d1712;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 7px 0 #0e0806}
#box .pay h4{position:absolute;left:50%;top:-20px;transform:translateX(-50%);padding:6px 22px 4px;border-radius:12px;background:#1d1712;box-shadow:inset 0 0 0 3px #c9a23a;font-weight:400;font-size:21px;color:#f6d27c;white-space:nowrap}
#box .pay .g{display:flex;justify-content:space-around;align-items:flex-end}
#box .pay .pc{display:flex;flex-direction:column;align-items:center;gap:8px}
#box .pay .chip{position:relative;display:flex;align-items:center;justify-content:center;width:96px;height:96px;border-radius:50%;border:5px solid #1d1712;box-shadow:0 7px 0 #1d1712,0 7px 0 2px rgba(0,0,0,.25);
  background:radial-gradient(circle,#fbf4e4 0 47%,#1d1712 48% 52%,transparent 53%),repeating-conic-gradient(var(--c) 0 30deg,#fbf4e4 30deg 45deg)}
#box .pay .chip b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:25px;color:#1d1712;letter-spacing:-.5px}
#box .pay .pc.lg .chip{background:radial-gradient(circle,#fbf4e4 0 47%,#1d1712 48% 52%,transparent 53%),conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a);animation:lbx-lgc 1.6s ease-in-out infinite}
@keyframes lbx-lgc{50%{box-shadow:0 7px 0 #1d1712,0 0 22px 6px rgba(246,210,124,.8)}}
#box .pay .pc.lg .chip::after{content:"";position:absolute;right:-8px;top:-10px;width:26px;height:26px;background:#fff6d6;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:lbx-tw 1.8s ease-in-out infinite}
#box .pay .pc .u-tag{font-size:13px;height:26px;padding:0 8px}
#box .pay small{display:block;text-align:center;margin-top:12px;font-size:17px;color:#e6dcc0;font-family:Jua,'Lilita One',sans-serif}
#box .pay small+small{margin-top:4px}
/* 사는 단추: 상자 그림이 단추 위로 튀어나온 큰 판. 칩이 모자라도 색은 두고 자물쇠 + 모자란 수를 보여 준다 */
#box .buys{flex:none;display:flex;gap:20px;padding-top:32px}
#box .grid.lbx-pick .rc:not(.flip):not(.tz) .cd{animation:lbx-pk 1.1s ease-in-out infinite;animation-delay:calc(var(--k) * -.13s);cursor:pointer}   /* 한 장씩: 아직 안 뒤집은 카드가 통통 */
@keyframes lbx-pk{50%{transform:translateY(-8px)}}
#box .lbx-ph{position:absolute;left:0;right:0;bottom:calc(var(--sb,0) * 1px + 150px);z-index:30;text-align:center;font-family:Jua,sans-serif;font-size:28px;color:#fbf4e4;-webkit-text-stroke:5px #1d1712;paint-order:stroke;pointer-events:none;opacity:0;transition:opacity .2s}
#box .lbx-ph.on{opacity:1;animation:lbx-phb 1s ease-in-out infinite}
@keyframes lbx-phb{50%{transform:translateY(-5px)}}
#box .lbx-all{position:absolute;left:50%;bottom:calc(var(--sb,0) * 1px + 36px);width:340px;margin-left:-170px;z-index:12;display:none}   /* 모두 뒤집기 단추: 덮인 카드가 2장 넘게 남았을 때만. 새 영웅 소개(.spl)보다는 아래 */
#box .lbx-all.on{display:block}
#box .lbx-buy{position:relative;flex:1;display:flex;align-items:center;height:150px;padding:0 16px 0 148px;border-radius:30px;border:5px solid #1d1712;box-shadow:0 10px 0 #1d1712;background:linear-gradient(var(--c1),var(--c2));color:#fbf4e4;cursor:pointer;isolation:isolate;transition:transform .08s,box-shadow .08s}
#box .lbx-buy .lbx-gs{position:absolute;inset:0;border-radius:25px;overflow:hidden;z-index:-1;pointer-events:none}   /* 윤기·반짝 줄은 단추 안에서만 (상자 그림은 단추 밖으로 튀어나와야 해서 단추는 overflow 를 열어 둔다) */
#box .lbx-buy .lbx-gs::before{content:"";position:absolute;left:8px;right:8px;top:6px;height:36%;border-radius:999px;background:rgba(255,255,255,.26)}
#box .lbx-buy:active{transform:translateY(7px);box-shadow:0 3px 0 #1d1712}
#box .lbx-buy .art{position:absolute;left:4px;bottom:16px;width:140px;height:156px;pointer-events:none}
#box .lbx-buy .art img{position:absolute;bottom:0;left:50%;width:118px;margin-left:-59px;transform-origin:50% 100%;animation:lbx-bob 1.4s ease-in-out infinite}
#box .lbx-buy.b10 .art img:nth-child(1){transform:translateX(-30px) scale(.82);animation:none;filter:brightness(.85)}
#box .lbx-buy.b10 .art img:nth-child(2){transform:translateX(30px) scale(.82);animation:none;filter:brightness(.85)}
#box .lbx-buy.b10 .art img:nth-child(3){animation-delay:-.7s}
@keyframes lbx-bob{50%{transform:translateY(-8px)}}
#box .lbx-buy .tx{flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}
#box .lbx-buy .t{font-family:'Lilita One',sans-serif;font-size:54px;line-height:.9;-webkit-text-stroke:7px #1d1712;paint-order:stroke}
#box .lbx-buy .pr{display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 16px 0 8px;border-radius:999px;background:#fbf4e4;border:4px solid #1d1712;color:#1d1712;font-family:'Lilita One',sans-serif;font-size:28px;line-height:1}
#box .lbx-buy .pr svg{width:34px;height:34px}
#box .lbx-buy .rib{position:absolute;right:-12px;top:-42px;padding:5px 14px 3px;border-radius:10px;background:#b03d2c;border:4px solid #1d1712;font-family:'Lilita One',sans-serif;font-size:19px;letter-spacing:.5px;box-shadow:0 4px 0 #1d1712;white-space:nowrap}
#box .lbx-buy .rib.ko{font-family:Jua,sans-serif;font-size:20px}
#box .lbx-buy.off .art{opacity:.7}
#box .lbx-buy.off .pr{background:#2a1d16;color:#f4b0a0;border-color:#1d1712}
#box .lbx-buy .need{font-family:Jua,sans-serif;font-size:19px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;white-space:nowrap}
#box .lbx-buy:not(.off) .lbx-gs::after{content:"";position:absolute;top:-20%;bottom:-20%;width:24%;left:-60%;transform:skewX(-14deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);animation:u-sheen 3.2s ease-in-out infinite}
/* 아래 계기판: 영웅 모음 (얼굴 수) + 레전더리 잭팟 (남은 상자 수를 숫자판으로) */
#box .lbx-mt{flex:none;display:grid;grid-template-columns:1fr 1.15fr;gap:14px;padding:14px;border-radius:24px;background:#1d1712;border:5px solid #1d1712;box-shadow:inset 0 0 0 4px #c9a23a,0 7px 0 #0e0806}
#box .lbx-mt>div{display:flex;flex-direction:column;gap:10px;justify-content:space-between;min-width:0;padding:10px 12px;border-radius:16px;background:#2e2119}
#box .lbx-mt .hd{display:flex;align-items:center;gap:10px;min-width:0}
#box .lbx-mt .hd svg{width:44px;height:44px;flex:none}
#box .lbx-mt .hd span{font-size:21px;color:#e9cfb4;white-space:nowrap}
#box .lbx-mt .hd b{margin-left:auto;font-family:'Lilita One',sans-serif;font-weight:400;font-size:30px;color:#fbf4e4;white-space:nowrap}
#box .lbx-mt .hd b small{font-size:20px;color:#bfa98f}
#box .lbx-mt .dg{display:flex;gap:4px;margin-left:auto;align-items:center}
#box .lbx-mt .dg i{display:flex;align-items:center;justify-content:center;width:36px;height:48px;border-radius:8px;border:3px solid #0e0806;background:linear-gradient(#fbf4e4 50%,#e6d8bd 50%);font-style:normal;font-family:'Lilita One',sans-serif;font-size:36px;color:#1d1712;box-shadow:0 3px 0 #0e0806}
#box .lbx-mt .dg em{font-style:normal;font-size:19px;color:#e9cfb4;margin-left:4px}
#box .lbx-mt .jp .u-bar>i{background:linear-gradient(90deg,#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8)}
#box .lbx-mt .jp .br{position:relative;padding-right:30px}
#box .lbx-mt .jp .br svg{position:absolute;right:-6px;top:50%;width:46px;height:46px;margin-top:-23px;filter:grayscale(.8) brightness(.7)}
#box .lbx-mt .jp.hot .br svg{filter:none;animation:lbx-lamp .9s ease-in-out infinite alternate}
#box .lbx-mt .jp.hot{box-shadow:0 0 0 3px #f6d27c,0 0 18px #f6d27c}
#box .lbx-mt .jp.hot .hd span{color:#f6d27c}

.u-pnl .lbx-short{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;margin-bottom:20px;padding:20px 18px 18px;border-radius:22px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 5px 0 #1d1712;font-family:Jua,sans-serif;color:#fbf4e4}   /* 칩 모자람: 금테 검은 판 */
.u-pnl .lbx-short b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:68px;line-height:1;color:#f6d27c;-webkit-text-stroke:7px #1d1712;paint-order:stroke}
.u-pnl .lbx-short span{font-size:24px}.u-pnl .lbx-short small{font-size:19px;color:#e9cfb4}
/* 이번 주 픽업 띠: 돌아가는 빛살 위로 영웅이 띠 밖까지 튀어나오고, 오른쪽 위엔 PICK UP! 별 딱지, 남은 시간은 전광판 */
#box .lbx-pu{flex:none;position:relative;display:flex;align-items:center;gap:14px;height:118px;padding:0 20px 0 150px;border-radius:24px;border:5px solid #1d1712;box-shadow:0 7px 0 #0e0806}
#box .lbx-pu .lbx-pbg{position:absolute;inset:0;border-radius:19px;overflow:hidden;background:linear-gradient(100deg,#6b3a8a,#3a1a4c 45%,#1d1712 88%);pointer-events:none}
#box .lbx-pu .lbx-pbg::before{content:"";position:absolute;left:72px;top:50%;width:440px;height:440px;margin:-220px 0 0 -220px;border-radius:50%;background:radial-gradient(circle,rgba(255,236,170,.7) 0 10%,rgba(246,210,124,0) 42%),repeating-conic-gradient(rgba(246,210,124,.3) 0 10deg,rgba(246,210,124,0) 10deg 20deg);animation:lbx-spin 14s linear infinite}
#box .lbx-pu .lbx-pbg::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 4px #e0a83c}
#box .lbx-pu .lbx-pbg i{position:absolute;top:-20%;bottom:-20%;width:16%;left:-60%;transform:skewX(-14deg);background:linear-gradient(90deg,transparent,rgba(255,246,214,.3),transparent);animation:u-sheen 3.6s ease-in-out infinite}
#box .lbx-pu .lbx-pf{position:absolute;left:6px;bottom:4px;width:140px;height:132px;z-index:2;pointer-events:none}
#box .lbx-pu .lbx-pf::before{content:"";position:absolute;left:22px;right:22px;bottom:-2px;height:16px;border-radius:50%;background:rgba(0,0,0,.45)}
#box .lbx-pu .lbx-pf img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;transform-origin:50% 100%;animation:lbx-bob 2.4s ease-in-out infinite}
#box .lbx-pu .lbx-pt{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:5px}
#box .lbx-pu .lbx-pt>small{font-size:19px;color:#f6d27c;white-space:nowrap}
#box .lbx-pu .lbx-pn{display:flex;max-width:100%}
#box .lbx-pu .lbx-pn b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:36px;line-height:1.05;color:#fbf4e4;-webkit-text-stroke:7px #1d1712;paint-order:stroke;text-shadow:0 4px 0 #1d1712;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#box .lbx-pu .lbx-pn b.ko{font-family:Jua,sans-serif;font-size:34px}
#box .lbx-pu .lbx-pl{display:flex;align-items:center;gap:8px;max-width:100%}
#box .lbx-pu .lbx-pl .u-tag{flex:none}
#box .lbx-pu .lbx-pl em{font-style:normal;font-size:17px;color:#e9cfb4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#box .lbx-pu .lbx-pr{position:relative;flex:none;align-self:flex-end;margin-bottom:10px}
#box .lbx-pu .u-time{background:#0e0806;color:#ff8a66;box-shadow:inset 0 0 0 2px #e0a83c;text-shadow:0 0 8px rgba(255,120,80,.9)}
#box .lbx-pu .u-time svg{filter:drop-shadow(0 0 4px rgba(246,210,124,.8))}
#box .lbx-pu .lbx-st{right:-16px;top:-30px;width:88px;height:88px}
#box .lbx-st{position:absolute;z-index:3;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);animation:lbx-stk 1.8s ease-in-out infinite}
#box .lbx-st::before{content:"";position:absolute;inset:6px;background:radial-gradient(circle at 40% 35%,#f06a52,#b03d2c 70%);clip-path:inherit}
#box .lbx-st b{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;font-family:'Lilita One',sans-serif;font-weight:400;font-size:21px;line-height:.95;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke}
@keyframes lbx-stk{50%{transform:scale(1.1)}}

/* ===== 여는 연출: 극장 무대 (벨벳 커튼 · 받침대 · 등급 전구) ===== */
#box .gx{position:absolute;inset:0;z-index:20;display:none;overflow:hidden;font-family:Jua,sans-serif;
  background:repeating-linear-gradient(45deg,rgba(246,210,124,.045) 0 2px,transparent 2px 46px),repeating-linear-gradient(-45deg,rgba(246,210,124,.045) 0 2px,transparent 2px 46px),radial-gradient(ellipse at 50% 40%,#5d3674 0,#2e173b 46%,#130a18 100%)}
#box .gx.on{display:block;animation:lbx-fade .14s ease-out}
@keyframes lbx-fade{from{opacity:0}}
#box.gxon>.u-hd,#box.gxon>.u-body{visibility:hidden}
#box .gx .stg{position:absolute;inset:0}
#box .gx .stg.qk{animation:lbx-qk .11s linear infinite}
@keyframes lbx-qk{0%,100%{transform:none}25%{transform:translate(-6px,3px)}50%{transform:translate(5px,-4px)}75%{transform:translate(-3px,-3px)}}
#box .gx .spot{position:absolute;left:50%;top:0;width:820px;height:calc(44% + 250px);margin-left:-410px;background:linear-gradient(rgba(255,243,196,.5),rgba(255,243,196,.05));clip-path:polygon(44% 0,56% 0,92% 100%,8% 100%);opacity:0;transition:opacity .35s}
#box .gx.g-lit .spot{opacity:1}
#box .gx.g-hush .spot{opacity:.25}
#box .gx .ctr{position:absolute;left:50%;top:44%;width:0;height:0}
/* 바닥: 마루 널 + 조명 웅덩이 */
#box .gx .flr{position:absolute;left:-400px;width:800px;top:240px;height:1300px;border-top:6px solid #1d1712;box-shadow:inset 0 5px 0 rgba(246,210,124,.22);
  background:repeating-linear-gradient(90deg,transparent 0 96px,rgba(0,0,0,.3) 96px 100px),linear-gradient(#40202f,#170b13 62%)}
#box .gx .floor{position:absolute;left:-330px;top:176px;width:660px;height:150px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,243,196,.38),transparent 70%);opacity:0;transition:opacity .35s}
#box .gx.g-lit .floor{opacity:1}
#box .gx.g-hush .floor{opacity:.3}
/* 받침대: 초록 펠트 원판 + 금테 */
#box .gx .pod{position:absolute;left:-270px;top:184px;width:540px;height:98px;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#86b88b,#4b7a52 55%,#2b4a31);border:6px solid #1d1712;box-shadow:inset 0 0 0 5px #e0a83c,0 16px 0 -1px #7a2a24,0 16px 0 5px #1d1712,0 34px 26px rgba(0,0,0,.5)}
#box .gx .rw{position:absolute;left:0;top:0;opacity:0;transition:opacity .35s}
#box .gx.g-rays .ctr .rw{opacity:1}
#box .gx.g-after .ctr .rw{opacity:.3}
#box .gx.g-hush .ctr .rw{opacity:.1}
#box .gx .rw.pop{animation:lbx-rpop .4s ease-out}
@keyframes lbx-rpop{from{transform:scale(1.35)}}
#box .gx .lbx-gl{position:absolute;left:-340px;top:-360px;width:680px;height:680px;border-radius:50%;background:radial-gradient(circle,var(--gc,#fff3c4) 0,transparent 62%);opacity:0;transition:opacity .3s}
#box .gx.g-rays .lbx-gl{opacity:.75}
#box .gx.g-hush .lbx-gl{opacity:.15}
#box .gx.g-after .lbx-gl{opacity:0}
/* 상자: 닫힌 그림 위에 열린 그림을 겹쳐 두고 터질 때 바꾼다 */
#box .gx .bx{position:absolute;left:-208px;top:-212px;width:417px;height:449px}   /* 닫힌 그림 840x905 의 절반 크기 */
#box .gx .bx img{position:absolute;inset:0;width:100%;height:100%;transform-origin:50% 96%}
#box .gx .bx img.op{opacity:0;left:-11.07%;top:-29.28%;width:122.98%;height:129.61%;transform-origin:49.7% 96.7%}   /* 열린 그림 1033x1173: 몸통이 닫힌 그림과 겹치게 (왼쪽 93, 위 265 만큼 더 크다) */
#box .gx .bx.drop{animation:lbx-drop .72s ease-in .62s both}
@keyframes lbx-drop{0%{transform:translateY(-1300px)}60%{transform:translateY(0)}72%{transform:scale(1.18,.8)}86%{transform:translateY(-44px) scale(.94,1.08)}100%{transform:none}}
#box .gx .bx.hop{animation:lbx-hop .44s ease-out}
@keyframes lbx-hop{0%{transform:scale(1.08,.9)}35%{transform:translateY(calc(var(--hop,30) * -1px)) scale(.93,1.09)}68%{transform:none}80%{transform:scale(1.12,.88)}100%{transform:none}}
#box .gx .bx.open img.cl{opacity:0}
#box .gx .bx.open img.op{opacity:1;animation:lbx-open .5s cubic-bezier(.3,1.8,.5,1)}
@keyframes lbx-open{0%{transform:scale(1.25,.7)}45%{transform:scale(.93,1.12) translateY(-24px)}100%{transform:none}}
#box .gx .bx.gone{animation:lbx-out .4s ease-in forwards}
@keyframes lbx-out{to{transform:translateY(90px) scale(.55);opacity:0}}
${SHK.map(([a, d], i) => `@keyframes lbx-s${i}{0%,100%{transform:none}25%{transform:translateX(-${a}px) scale(1.03,.97)}75%{transform:translateX(${a}px) scale(.97,1.03)}}#box .gx .bx img.shk${i}{animation:lbx-s${i} ${d}s linear infinite}`).join("\n")}
/* 터질 때: 상자 입에서 솟는 빛기둥 + 퍼지는 고리 */
#box .gx .beam{position:absolute;left:-210px;width:420px;top:-1500px;height:1424px;transform-origin:50% 100%;transform:scaleX(0);opacity:0;pointer-events:none;background:linear-gradient(90deg,transparent,var(--gc,#fff3c4) 26%,#fff 50%,var(--gc,#fff3c4) 74%,transparent);-webkit-mask:linear-gradient(to top,#000 35%,transparent);mask:linear-gradient(to top,#000 35%,transparent)}
#box .gx .beam.go{animation:lbx-pillar 1.1s ease-out forwards}
@keyframes lbx-pillar{0%{transform:scaleX(0);opacity:1}14%{transform:scaleX(1.2);opacity:1}40%{transform:scaleX(.8);opacity:.9}100%{transform:scaleX(.45);opacity:0}}
#box .gx .ring{position:absolute;left:-150px;top:-150px;width:300px;height:300px;border-radius:50%;border:18px solid #fff3c4;opacity:0;pointer-events:none}
#box .gx .ring.go{animation:lbx-ring .6s ease-out}
@keyframes lbx-ring{0%{transform:scale(.3);opacity:1}100%{transform:scale(4.4);opacity:0}}
/* 아래 계기판 (흔드는 동안): 등급 이름이 쾅 찍히고, 등급 칩 전구가 한 칸씩 켜지고, 눌러서 바로 열 수 있다고 알려 준다 */
#box .gx .hud{position:absolute;left:0;right:0;top:calc(44% + 322px);display:flex;flex-direction:column;align-items:center;gap:18px;transition:opacity .3s;pointer-events:none}
#box .gx.g-after .hud{opacity:0}
#box .gx .lvw{position:relative;height:76px;font-family:'Lilita One',sans-serif;font-weight:400;font-size:66px;line-height:1.1;color:#1d1712;-webkit-text-stroke:11px #1d1712;text-shadow:0 7px 0 #1d1712;white-space:nowrap;opacity:0}
#box .gx .lvw::after{content:attr(data-t);position:absolute;left:0;top:0;-webkit-text-stroke:0;text-shadow:none;color:transparent;background:var(--lf);-webkit-background-clip:text;background-clip:text}
#box .gx .lvw.pop{opacity:1;animation:lbx-lvp .42s cubic-bezier(.3,1.7,.5,1)}
@keyframes lbx-lvp{0%{transform:scale(2.4) rotate(-6deg);opacity:0}100%{transform:none;opacity:1}}
#box .gx .lvw.hu{opacity:1;animation:lbx-hu .7s ease-in-out infinite}
@keyframes lbx-hu{50%{transform:scale(1.08)}}
#box .gx .mtr{position:relative;display:flex;gap:16px;padding:22px 24px 14px;border-radius:26px;background:radial-gradient(ellipse at 50% 0,#3a2a1e,#1d1712 70%);border:5px solid #0e0806;box-shadow:inset 0 0 0 4px #c9a23a,0 8px 0 #0e0806,0 0 40px rgba(246,210,124,.18)}
#box .gx .mtr .bl{position:absolute;left:22px;right:22px;top:-10px;display:flex;justify-content:space-between}
#box .gx .mtr .lc{display:flex;flex-direction:column;align-items:center;gap:9px}
#box .gx .mtr .lc i{display:block;width:78px;height:78px;border-radius:50%;border:5px solid #0e0806;background:radial-gradient(circle,#3a2d24 0 44%,#0e0806 45% 50%,transparent 51%),repeating-conic-gradient(#4a3a2e 0 30deg,#2a1f18 30deg 45deg);box-shadow:0 6px 0 #0e0806}
#box .gx .mtr .lc .u-tag{height:26px;font-size:16px;padding:0 6px;opacity:.35;transition:opacity .2s}#box .gx .mtr .lc .u-tag:not(.ko){margin:0 -9px}   /* 영어 COMMON 은 칩(78px)보다 넓다: 칸을 밀지 않고 양옆 틈으로 넘긴다 */
#box .gx .mtr .lc.on i{background:radial-gradient(circle,#fbf4e4 0 44%,#1d1712 45% 50%,transparent 51%),repeating-conic-gradient(var(--c) 0 30deg,#fbf4e4 30deg 45deg);box-shadow:0 6px 0 #0e0806,0 0 26px 6px var(--lg);animation:lbx-lamp .4s cubic-bezier(.3,1.9,.5,1)}
#box .gx .mtr .lc.lg.on i{background:radial-gradient(circle,#fbf4e4 0 44%,#1d1712 45% 50%,transparent 51%),conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a)}
#box .gx .mtr .lc.on .u-tag{opacity:1}
@keyframes lbx-lamp{from{transform:scale(1.9)}}
#box .gx .tap{display:flex;align-items:center;height:52px;padding:0 26px;border-radius:999px;background:#fbf4e4;border:4px solid #1d1712;box-shadow:0 6px 0 #1d1712;font-family:'Lilita One',sans-serif;font-size:26px;letter-spacing:1px;color:#1d1712;animation:lbx-tap 1s ease-in-out infinite}
#box .gx .tap.ko{font-family:Jua,sans-serif;letter-spacing:0}
@keyframes lbx-tap{50%{transform:scale(1.08)}}
/* 커튼: 처음엔 닫혀 있다가 양옆으로 열린다. 윗막은 늘 걸려 있다 */
#box .gx .crt{position:absolute;top:0;bottom:0;width:56%;z-index:5;pointer-events:none;background:repeating-linear-gradient(90deg,#8d202c 0 34px,#6c1521 34px 54px,#a8303c 54px 70px);transition:transform .6s cubic-bezier(.55,0,.2,1)}
#box .gx .crt.l{left:0;border-right:6px solid #1d1712;box-shadow:inset -14px 0 0 #e0a83c,inset -20px 0 0 #1d1712}
#box .gx .crt.r{right:0;border-left:6px solid #1d1712;box-shadow:inset 14px 0 0 #e0a83c,inset 20px 0 0 #1d1712}
#box .gx.g-open .crt.l{transform:translateX(-85%)}
#box .gx.g-open .crt.r{transform:translateX(85%)}
#box .gx .val{position:absolute;left:0;right:0;top:0;height:calc(var(--sa,0) * 1px + 100px);z-index:6;pointer-events:none;background:repeating-linear-gradient(90deg,#8d202c 0 34px,#6c1521 34px 54px,#a8303c 54px 70px);border-bottom:6px solid #1d1712;box-shadow:inset 0 -14px 0 #e0a83c,inset 0 -20px 0 #1d1712}
#box .gx .val::after{content:"";position:absolute;left:0;right:0;top:calc(100% + 6px);height:40px;background:radial-gradient(circle at 50% 0,#8d202c 0 26px,#e0a83c 26px 30px,#1d1712 30px 35px,transparent 36px) 0 0/72px 40px repeat-x}
/* 결과가 나오면 무대를 어둡게 */
#box .gx .shade{position:absolute;inset:0;z-index:7;background:rgba(12,6,14,.62);opacity:0;pointer-events:none;transition:opacity .35s}
#box .gx.g-after .shade{opacity:1}
#box .gx .fx{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:30}
#box .gx .fx.go{animation:lbx-flash .65s ease-out}
#box .gx .fx.dim{animation:lbx-flash2 .3s ease-out}
@keyframes lbx-flash{0%{opacity:1}100%{opacity:0}}
@keyframes lbx-flash2{0%{opacity:.45}100%{opacity:0}}
#box .gx>canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:25}
#box .gx .skip{position:absolute;right:26px;top:calc(var(--sa,0) * 1px + 14px);z-index:40;display:flex;align-items:center;gap:6px;height:64px;padding:0 24px 0 28px;border-radius:999px;background:linear-gradient(#fffbe8,#efe0bf);border:4px solid #1d1712;box-shadow:0 6px 0 #1d1712;color:#1d1712;font-family:'Lilita One',sans-serif;font-size:28px;letter-spacing:2px;cursor:pointer}
#box .gx .skip.ko{font-size:26px}
#box .gx .skip::after{content:"";position:absolute;inset:-14px}
#box .gx .skip:active{transform:translateY(5px);box-shadow:0 1px 0 #1d1712}
/* 결과 판 */
#box .res{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:26px;z-index:10}
#box .res.on{display:flex}
#box .sum{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:14px;opacity:0;transform:translateY(-24px);transition:opacity .3s,transform .4s cubic-bezier(.3,1.5,.5,1)}
#box .sum.on{opacity:1;transform:none}
#box .grid{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 12px}
#box .rc{position:relative;flex:none;width:var(--cw,124px);height:var(--ch,178px);cursor:pointer}
#box .rc .pl{position:absolute;left:50%;bottom:-30px;width:220%;margin-left:-110%;height:1100px;z-index:0;transform-origin:50% 100%;transform:scaleY(0);opacity:0;pointer-events:none;background:linear-gradient(90deg,transparent,var(--pc) 32%,#fff 50%,var(--pc) 68%,transparent);-webkit-mask:linear-gradient(to top,transparent 0,#000 14%,transparent 85%);mask:linear-gradient(to top,transparent 0,#000 14%,transparent 85%)}
#box .rc.r4 .pl{background:linear-gradient(90deg,transparent,#e0574a 18%,#e0a83c 32%,#fff 50%,#4f8fd0 68%,#8a5cc8 82%,transparent)}
#box .rc.pil .pl{animation:lbx-pil .8s ease-out forwards}
#box .rc.pil.now .pl{animation:none;transform:none;opacity:.5}
@keyframes lbx-pil{0%{transform:scaleY(0);opacity:1}35%{transform:scaleY(1);opacity:1}100%{transform:scaleY(1);opacity:.5}}
#box .rc .cd{position:absolute;inset:0;z-index:1;perspective:800px;transition:transform .5s cubic-bezier(.2,1.25,.4,1) var(--fd,0s),opacity .15s var(--fd,0s)}
#box .rc .cd.fly{transform:translate(var(--fx),var(--fy)) scale(.2) rotate(var(--fr));opacity:0;transition:none}
#box .rc.tz .cd{animation:lbx-tz .09s linear infinite}
@keyframes lbx-tz{0%,100%{transform:none}25%{transform:translate(-3px,1px)}75%{transform:translate(3px,-1px)}}
#box .rc .halo{position:absolute;inset:-9px;padding:10px;border-radius:25px;background:var(--rc);opacity:0;transition:opacity .25s;overflow:hidden;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
#box .rc.tz .bk{box-shadow:inset 0 0 0 5px #e0a83c,inset 0 0 0 8px #1d1712,0 0 34px var(--glow)}
#box .rc.r4 .halo::before{content:"";position:absolute;left:-50%;top:-50%;width:200%;height:200%;background:conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a);animation:lbx-spin 1.4s linear infinite}
#box .rc.tz .halo,#box .rc.hi.flip .halo{opacity:1}
#box .rc .in{position:absolute;inset:0;transition:transform .45s cubic-bezier(.3,1.3,.5,1);transform-style:preserve-3d}
#box .rc.flip .in{transform:rotateY(180deg)}
#box .rc.now .in{transition:none}
#box .rc .fr,#box .rc .bk{position:absolute;inset:0;border-radius:18px;border:5px solid #1d1712;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
#box .rc .bk{background:repeating-linear-gradient(45deg,transparent 0 11px,rgba(246,210,124,.18) 11px 13px),repeating-linear-gradient(-45deg,transparent 0 11px,rgba(246,210,124,.18) 11px 13px),#7a2a24;box-shadow:inset 0 0 0 5px #e0a83c,inset 0 0 0 8px #1d1712;display:flex;align-items:center;justify-content:center}
#box .rc .bk span{width:60%;aspect-ratio:1;border-radius:50%;border:5px solid #1d1712;background:radial-gradient(circle,#fbe39a 0 30%,#e0a83c 37%,#1d1712 38% 43%,transparent 44%),repeating-conic-gradient(#b03d2c 0 30deg,#fbf4e4 30deg 45deg);box-shadow:0 6px 0 rgba(0,0,0,.35),0 0 0 4px #e0a83c,0 0 0 8px #1d1712;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:40px;line-height:1;padding-top:6px;color:#fbf4e4;-webkit-text-stroke:6px #1d1712;paint-order:stroke}   /* 뒷면: 빨강·크림 카지노 칩 + 가운데 금빛 ? */
#box .grid.one .rc .bk span{font-size:110px;border-width:7px;padding-top:16px;-webkit-text-stroke:9px #1d1712}
#box .rc .fr{transform:rotateY(180deg);padding:7px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;
  background:radial-gradient(circle at 50% 42%,rgba(251,244,228,0) 22%,#fbf4e4 80%),repeating-conic-gradient(from -6deg at 50% 42%,var(--rt,#e3dccd) 0 12deg,#fbf4e4 12deg 24deg)}
#box .rc .fr::before{content:"";position:absolute;inset:0;border:7px solid transparent;border-radius:13px;background:var(--rc) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
#box .rc .fr img{position:absolute;left:4%;top:10px;width:92%;height:calc(100% - 20px - var(--ch,178px) * .2);object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 5px 0 rgba(29,23,18,.18))}
#box .rc .fr b{position:relative;align-self:stretch;height:calc(var(--ch,178px) * .15);display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);box-shadow:inset 0 3px 0 #e0a83c;color:#f6d27c;border-radius:0 0 7px 7px;font-weight:400;font-size:22px;line-height:1;white-space:nowrap}   /* 이름판: 금줄 두른 검은 판 + 금빛 글자 */
#box .rc .fr .lbx-st{right:4px;top:4px;width:calc(var(--ch,178px) * .3);height:calc(var(--ch,178px) * .3);z-index:2}   /* 새 영웅: 오른쪽 위 NEW! 별 딱지 (뒤집히면 튀어나옴) */
#box .rc .fr .lbx-st b{font-size:calc(var(--ch,178px) * .072);-webkit-text-stroke:calc(var(--ch,178px) * .018) #1d1712}
#box .rc.flip .fr .lbx-st{animation:lbx-nw .45s cubic-bezier(.3,1.8,.5,1) .25s both,lbx-stk 1.8s ease-in-out .7s infinite}
#box .rc.now .fr .lbx-st{animation:lbx-stk 1.8s ease-in-out infinite}
@keyframes lbx-nw{from{transform:scale(0) rotate(-90deg)}}
#box .rc .fr .sh{position:absolute;inset:0;overflow:hidden;border-radius:13px;pointer-events:none;z-index:1}   /* 유니크·레전더리 앞면: 반짝 줄이 지나감 */
#box .rc .fr .sh::after{content:"";position:absolute;top:-20%;bottom:-20%;width:30%;left:-60%;transform:skewX(-16deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:u-sheen 2.6s ease-in-out infinite}
#box .rc .fr .u-tag{position:relative;z-index:1;height:28px;font-size:17px;padding:0 8px;margin-bottom:-5px}
#box .grid.one .rc .fr .u-tag{height:36px;font-size:19px;padding:0 16px;margin-bottom:-8px}
#box .rc .fl{position:absolute;top:9px;left:9px;transform-origin:0 0;z-index:2;display:flex;flex-direction:column;align-items:flex-start;gap:3px}
#box .grid.one .rc .fl{transform:scale(1.5);top:20px;left:18px}
#box .rc.flip.hi .fr{box-shadow:0 0 30px var(--glow)}
#box .res .u-btn{width:320px;opacity:0;pointer-events:none;transition:opacity .3s}
#box .res .u-btn.on{opacity:1;pointer-events:auto}
#box .res .tocrew{display:none;margin-top:-10px;height:46px;padding:0 20px;border-radius:999px;background:#4b7a52;border:4px solid #1d1712;box-shadow:0 4px 0 #1d1712;color:#fbf4e4;font-family:Jua,'Lilita One',sans-serif;font-size:21px;align-items:center;cursor:pointer}
#box .res .tocrew.on{display:flex}
/* 새 유니크·레전더리 소개 */
#box .spl{position:absolute;inset:0;z-index:20;display:none;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 42%,rgba(70,36,84,.75),rgba(8,4,10,.95) 70%);cursor:pointer}
#box .spl.on{display:flex;animation:lbx-fade .2s ease-out}
#box .gx:has(.spl.on) .res{visibility:hidden}
/* 소개: 등급 간판이 쾅 → 영웅이 초록 받침대 위로 튀어나옴 (뒤에 빛살, 옆에 NEW HERO! 딱지) → 이름판 → 눌러서 계속 */
#box .spl{gap:34px}
#box .spl .mq{margin:0;animation:lbx-slam .45s cubic-bezier(.3,1.6,.5,1) .15s both}
#box .spl .mq .tt i{font-size:56px}
#box .spl .mq.u{background:radial-gradient(ellipse at 50% 10%,#f4a35a,#d0702a 55%,#86400f)}
#box .spl .mq.lg{border-color:transparent;background:radial-gradient(ellipse at 50% 10%,#d65a42,#9a2e24 55%,#5e1812) padding-box,conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a) border-box;border-width:9px;box-shadow:0 0 0 4px #1d1712,inset 0 0 0 4px #1d1712,inset 0 14px 0 4px rgba(255,255,255,.12),0 10px 0 4px #1d1712,0 0 60px rgba(246,210,124,.55)}
@keyframes lbx-slam{from{transform:rotate(-4deg) scale(3);opacity:0}}
#box .spl .hero{position:relative;width:520px;height:500px;animation:lbx-hero .6s cubic-bezier(.3,1.5,.5,1) .3s both}
#box .spl .hero .rw{left:50%;top:50%;opacity:1}
#box .spl .lbx-sb{opacity:.9;animation-duration:9s}
#box .spl .hero .pd{position:absolute;left:50%;bottom:-30px;width:440px;height:86px;margin-left:-220px;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#86b88b,#4b7a52 55%,#2b4a31);border:6px solid #1d1712;box-shadow:inset 0 0 0 5px #e0a83c,0 14px 0 -1px #7a2a24,0 14px 0 5px #1d1712,0 30px 24px rgba(0,0,0,.5)}
#box .spl .hero img{position:relative;width:100%;height:100%;object-fit:contain;object-position:50% 100%;transform-origin:50% 100%;animation:lbx-bob 1.8s ease-in-out .9s infinite}
@keyframes lbx-hero{from{transform:scale(.1) rotate(-25deg);opacity:0}}
@keyframes lbx-bob{50%{transform:translateY(-14px)}}
#box .spl .hero .lbx-st{right:-6px;top:10px;width:138px;height:138px}
#box .spl .hero .lbx-st b{font-size:31px;-webkit-text-stroke:5px #1d1712}
#box .spl .np{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:16px;padding:16px 44px 14px;border-radius:24px;background:radial-gradient(ellipse at 50% 0,#3a2a1e,#1d1712 70%);border:5px solid #0e0806;box-shadow:inset 0 0 0 4px #c9a23a,0 8px 0 #0e0806;animation:lbx-up .4s ease-out .7s both}
#box .spl .np b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:56px;line-height:1.1;color:#f6d27c;-webkit-text-stroke:8px #1d1712;paint-order:stroke;text-shadow:0 5px 0 #1d1712;white-space:nowrap}
#box .spl .np b.ko{font-family:Jua,sans-serif;font-size:58px}
#box .spl .np .u-tag{height:36px;font-size:19px;padding:0 16px}
@keyframes lbx-up{from{transform:translateY(30px);opacity:0}}
#box .spl .tap{position:absolute;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(var(--sb,0) * 1px + 64px);animation:lbx-up .4s ease-out 1s both,lbx-tap 1s ease-in-out 1.4s infinite}
/* ===== 잉크 글씨 (목업 A안): 작은 숫자·이름표에 크림 글씨 + 검은 외곽선, 분모는 작게 금색 ===== */
#box .lbx-pu .lbx-pt>small{font-family:'Lilita One',Jua,sans-serif;font-size:20px;letter-spacing:.5px;-webkit-text-stroke:4px #1d1712;paint-order:stroke}
#box .lbx-pu .lbx-pl em{font-size:18px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke}
#box .pay .chip b{font-size:27px;color:#fbf4e4;-webkit-text-stroke:5px #1d1712;paint-order:stroke;text-shadow:0 2px 0 #1d1712}
#box .pay .chip{background:radial-gradient(circle,#2e2119 0 50%,#1d1712 51% 54%,transparent 55%),repeating-conic-gradient(var(--c) 0 30deg,#fbf4e4 30deg 45deg)}   /* 칩 가운데를 검게: 크림 숫자가 또렷 (CREW 레벨 칩과 같게) */
#box .pay .pc.lg .chip{background:radial-gradient(circle,#2e2119 0 50%,#1d1712 51% 54%,transparent 55%),conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a)}
#box .pay .pc .u-tag{font-size:15px;height:28px;padding:0 7px}#box .pay .pc .u-tag.ko{font-size:17px}   /* 영어 COMMON 은 17px 이면 칸을 넘는다 */
#box .pay small{font-size:18px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke}
#box .lbx-buy .rib{-webkit-text-stroke:4px #1d1712;paint-order:stroke}
#box .lbx-buy .pr{box-shadow:inset 0 -3px 0 rgba(0,0,0,.12)}
#box .lbx-mt .hd span{font-family:'Lilita One',Jua,sans-serif;font-size:22px;letter-spacing:.5px;color:#f6d27c}
#box .lbx-mt .hd b{font-size:32px;-webkit-text-stroke:5px #1d1712;paint-order:stroke;text-shadow:0 3px 0 #0e0806}
#box .lbx-mt .hd b small{color:#f6d27c;-webkit-text-stroke:3px #1d1712}
#box .lbx-mt .dg em{font-family:'Lilita One',Jua,sans-serif;font-size:20px;color:#f6d27c}
#box .rc .fr b{color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke}
/* ===== 빛 효과: 간판·상자 창 뒤 숨 쉬는 빛, 상자 뒤 후광, 전구 번짐, 확률 칩·사기 단추 빛. 움직이는 건 opacity/transform 만 */
@keyframes lbx-halo{from{opacity:.4;transform:scale(.985)}to{opacity:1;transform:scale(1.01)}}
@keyframes lbx-beam{from{opacity:.6}to{opacity:1}}
#box .mq::after{content:"";position:absolute;inset:-8px;border-radius:36px;box-shadow:0 0 40px 8px rgba(255,120,80,.5);pointer-events:none;will-change:opacity,transform;animation:lbx-halo 2.4s ease-in-out infinite alternate}
#box .bl i::after,#box .arc i::after{box-shadow:0 0 14px 4px rgba(255,214,120,.75)}
#box .stage::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:640px;margin-left:-320px;border-radius:320px 320px 30px 30px/172px 172px 30px 30px;box-shadow:0 0 54px 12px rgba(255,200,110,.5);pointer-events:none;will-change:opacity,transform;animation:lbx-halo 2.8s ease-in-out infinite alternate}
#box .lbx-win .spot{will-change:opacity;animation:lbx-beam 2.2s ease-in-out infinite alternate}
#box .lbx-win .mw::before{content:"";position:absolute;left:50%;top:6%;width:460px;height:460px;margin-left:-230px;border-radius:50%;background:radial-gradient(circle,rgba(255,244,200,.85),rgba(255,200,110,.3) 42%,transparent 68%);pointer-events:none;will-change:opacity,transform;animation:lbx-halo 1.6s ease-in-out infinite alternate}
#box .pay::after,#box .lbx-pu::after{content:"";position:absolute;inset:-8px;border-radius:30px;box-shadow:0 0 30px 4px rgba(255,210,120,.42);pointer-events:none;will-change:opacity,transform;animation:lbx-halo 2.6s ease-in-out infinite alternate}
#box .lbx-pu::after{box-shadow:0 0 30px 5px rgba(190,120,240,.55);animation-delay:-1.3s}
#box .pay .pc:not(.lg) .chip{box-shadow:0 7px 0 #1d1712,0 0 18px 3px var(--c)}
#box .lbx-buy:not(.off)::after{content:"";position:absolute;inset:-9px;border-radius:38px;box-shadow:0 0 30px 6px var(--c1);pointer-events:none;will-change:opacity,transform;animation:lbx-halo 1.5s ease-in-out infinite alternate}
#box .lbx-buy.b10:not(.off)::after{animation-delay:-.75s}
#box .lbx-buy:active::after{display:none}
#box .lbx-mt{box-shadow:inset 0 0 0 4px #c9a23a,0 7px 0 #0e0806,0 0 24px 2px rgba(246,210,124,.28)}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const SC = UI.screen("box", {bg: {b1: "#6b3f8f", b2: "#3a1f4a", b3: "#1d1020"}}), el = SC.el, body = SC.body;
  const BL = n => Array.from({length: n}, (_, i) => `<i style="--k:${i % 3}"></i>`).join("");
  // 간판 (메인 화면 제목·뽑기 결과 제목): 글자 한 자씩 물결 + 아래 리본 (sub 는 글이나 꼬리표)
  const SIGN = (t, sub, cls = "") => `<div class="mq${cls}"><div class="bl t">${BL(12)}</div><div class="bl l">${BL(3)}</div><div class="bl r">${BL(3)}</div><svg class="st l"><use href="#u-star"/></svg><svg class="st r"><use href="#u-star"/></svg>
    <span class="tt${kf(t)}">${[...t].map((c, i) => c === " " ? `<i class="sp"></i>` : `<i style="--i:${i}" data-t="${c}">${c}</i>`).join("")}</span><div class="rbn"><span>${sub}</span></div></div>`;
  // 기계 창 둘레 전구: 위는 반타원(창의 둥근 모서리를 따라), 양옆은 세로줄
  const ARC = (() => { const n = 14; let h = "";
    for (let i = 0; i <= n; i++){ const a = Math.PI * i / n; h += `<i style="left:${(320 - 314 * Math.cos(a)).toFixed(1)}px;top:${(172 - 166 * Math.sin(a)).toFixed(1)}px;--k:${i % 3}"></i>`; }
    for (let j = 1; j <= 3; j++){ const y = `calc(172px + (100% - 212px) * ${j / 4})`; h += `<i style="left:6px;top:${y};--k:${(3 - j % 3) % 3}"></i><i style="left:634px;top:${y};--k:${(n + j) % 3}"></i>`; }
    return h; })();
  const TW = [[70, 38, 0], [560, 60, .6], [120, 62, 1.1], [520, 30, 1.5], [36, 80, .3]];   // 반짝이 [x px, y %, 늦춤 s]

  // ----- 연출 막 -----
  const gx = document.createElement("div"); gx.className = "gx";
  gx.innerHTML = `<div class="stg"><div class="ctr"><div class="rw"><canvas class="lbx-sb"></canvas></div><div class="flr"></div><div class="floor"></div><div class="lbx-gl"></div><div class="beam"></div>
      <div class="pod"></div><div class="bx"><img class="cl" alt=""><img class="op" alt=""></div><div class="ring"></div></div>
      <div class="spot"></div><div class="hud"><b class="lvw"></b><div class="mtr"><div class="bl">${BL(10)}</div>${TEASE.map((c, r) => `<span class="lc${c === "rb" ? " lg" : ""}" style="--c:${RC[r]};--lg:${c === "rb" ? "#f6d27c" : c}"><i></i>${UI.tag(RN(r), RC[r])}</span>`).join("")}</div><span class="tap"></span></div></div>
    <div class="crt l"></div><div class="crt r"></div><div class="val"></div><div class="shade"></div>
    <div class="res"><div class="sum"></div><div class="grid"></div>${UI.btn({t: L("확인", "OK"), size: "l"})}<div class="tocrew" data-crew="1"></div></div>
    <div class="spl"></div><canvas></canvas><div class="fx"></div><div class="skip"></div><div class="lbx-ph"></div><div class="lbx-all">${UI.btn({t: L("모두 뒤집기", "Reveal all"), color: "gold"})}</div>`;
  el.appendChild(gx);
  const $ = s => gx.querySelector(s);
  const stg = $(".stg"), ctr = $(".ctr"), rw = $(".ctr .rw"), sb = $(".ctr .lbx-sb"), gl = $(".lbx-gl"), bx = $(".bx"), bimg = $(".bx img.cl"), pil = $(".beam"), ring = $(".ring"), lamps = [...gx.querySelectorAll(".mtr .lc")], lvw = $(".lvw"), tap = $(".hud .tap");
  const res = $(".res"), sum = $(".sum"), grid = $(".grid"), ok = $(".res .u-btn"), spl = $(".spl"), cv = gx.querySelector(":scope>canvas"), fx = $(".fx"), skip = $(".skip"), all = $(".lbx-all");

  let T = [], G = null;                                    // G: 지금 여는 판 {out, back, best, k: 다음에 뒤집을 카드, ph: 단계, q: 소개 줄}
  const at = (ms, f) => { T.push(setTimeout(f, ms)); };
  const halt = () => { T.forEach(clearTimeout); T = []; };
  const re = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };   // 같은 애니메이션 다시 틀기
  // 화면 비율(무대 확대)과 상관없이 gx 기준 좌표
  const pos = e => { const g = gx.getBoundingClientRect(), r = e.getBoundingClientRect(), k = g.width / gx.offsetWidth || 1;
    return {x: (r.left + r.width / 2 - g.left) / k, y: (r.top + r.height / 2 - g.top) / k}; };
  // 빛살: 작은 캔버스에 그려서 크게 늘려 돌린다 (큰 div 에 그라디언트로 그리면 아이폰에서 그 크기만큼 버퍼를 잡는다). cols: 색 하나 또는 무지개
  function paintRays(c, cols){
    const N = 640, h = N / 2, n = 20, st = Math.PI * 2 / n, x = c.getContext("2d"); c.width = c.height = N;
    for (let k = 0; k < n; k++){ const col = cols[k % cols.length], g = x.createRadialGradient(h, h, 0, h, h, h);
      g.addColorStop(0, col); g.addColorStop(.1, col); g.addColorStop(.4, col + "8c"); g.addColorStop(.86, col + "00"); g.addColorStop(1, col + "00");
      x.fillStyle = g; x.beginPath(); x.moveTo(h, h); x.arc(h, h, h, k * st, k * st + st / 2); x.closePath(); x.fill(); }
  }
  const setRays = (e, lv) => { const rb = TEASE[lv] === "rb"; e.classList.toggle("rb", rb); paintRays(e, rb ? RBW : [TEASE[lv]]); };

  // ----- 칩·종이꽃·별 터짐 (캔버스 하나, 다 떨어지면 멈춤) -----
  const cx = cv.getContext("2d"), CHIP = ["#b03d2c", "#2e5a8a", "#e0a83c", "#4b7a52", "#6b3f8f"], CONF = ["#e0574a", "#e0a83c", "#f6d27c", "#7ab55c", "#4f8fd0", "#8a5cc8", "#fbf4e4"];
  let P = [], raf = 0, last = 0;
  function boom(x, y, n, pow = 1){
    for (let i = 0; i < n; i++){ const a = Math.random() * Math.PI * 2, v = (5 + Math.random() * 15) * pow, k = Math.random(), t = k < .35 ? 0 : k < .85 ? 1 : 2;
      P.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7 * pow, t, c: t ? CONF[Math.random() * 7 | 0] : CHIP[Math.random() * 5 | 0], z: t === 0 ? 14 + Math.random() * 7 : t === 1 ? 6 + Math.random() * 4 : 12 + Math.random() * 8,
        s: Math.random() * 6, sv: .12 + Math.random() * .25, r: Math.random() * 6, rv: (Math.random() - .5) * .35, life: 0, max: 60 + Math.random() * 50}); }
    if (P.length > 260) P.splice(0, P.length - 260);
    if (!raf){ last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function star(z){ cx.beginPath(); for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4, d = i % 2 ? z * .32 : z; cx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } cx.closePath(); }
  function tick(now){
    const f = Math.min(3, (now - last) / 16.7), dr = Math.pow(.97, f); last = now;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    P = P.filter(p => (p.life += f) < p.max);
    for (const p of P){
      p.vx *= dr; p.vy = p.vy * dr + .5 * f; p.x += p.vx * f; p.y += p.vy * f; p.s += p.sv * f; p.r += p.rv * f;
      cx.globalAlpha = Math.min(1, (p.max - p.life) / 18); cx.setTransform(1, 0, 0, 1, p.x, p.y); cx.rotate(p.r);
      if (p.t === 0){      // 칩: 동전처럼 돌면서 납작해짐
        cx.scale(1, .2 + Math.abs(Math.cos(p.s)) * .8); cx.beginPath(); cx.arc(0, 0, p.z, 0, 7); cx.fillStyle = p.c; cx.fill(); cx.lineWidth = 4; cx.strokeStyle = "#1d1712"; cx.stroke();
        cx.beginPath(); cx.arc(0, 0, p.z * .58, 0, 7); cx.lineWidth = 3; cx.strokeStyle = "#fbf4e4"; cx.setLineDash([4, 4]); cx.stroke(); cx.setLineDash([]);
      } else if (p.t === 1){ cx.scale(Math.cos(p.s), 1); cx.fillStyle = p.c; cx.fillRect(-p.z / 2, -p.z, p.z, p.z * 2); }
      else { cx.scale(.6 + Math.abs(Math.sin(p.s)) * .5, .6 + Math.abs(Math.sin(p.s)) * .5); star(p.z); cx.fillStyle = "#f6d27c"; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = "#1d1712"; cx.stroke(); }
    }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1;
    raf = P.length ? requestAnimationFrame(tick) : 0;
  }

  // ----- 1. 커튼이 열리고 상자가 받침대에 떨어져 흔들림 -----
  const VO = (id, v = 1) => window.VOICE?.play(id, {tone: window.SND?.tone, noise: window.SND?.noise, P: window.SND?.play}, v);   // 영웅 목소리 (voices.js)
  function run(out, back){
    halt(); const best = Math.max(...out.map(o => o.r)); UI.log(`BOX run n=${out.length} best=${best}`);
    G = {out, back, best, k: 0, ph: "tease", q: [], man: out.length > 1};   // man: 10장은 늘 한 장씩 눌러 뒤집는다 (건너뛰기 = 바로 결과)
    $(".lbx-ph").classList.remove("on"); all.classList.remove("on");
    if(!bimg.hasAttribute("src")){ bimg.src=BOXIMG; bx.querySelector(".op").src=BOXOPEN; }
    gx.className = "gx on"; at(260, () => el.classList.add("gxon"));   // 다 덮이면 밑 화면은 숨겨 일 줄이기
    res.classList.remove("on"); spl.classList.remove("on"); spl.onclick = null; sum.classList.remove("on"); ok.classList.remove("on"); $(".tocrew").classList.remove("on"); grid.innerHTML = "";
    skip.style.display = ""; const sk = L("건너뛰기 »", "SKIP »"); skip.className = "skip" + kf(sk); skip.textContent = sk;
    cv.width = gx.offsetWidth; cv.height = gx.offsetHeight;
    lamps.forEach(l => l.classList.remove("on")); lvw.className = "lvw"; const tp = L("눌러서 바로 열기!", "TAP TO OPEN!"); tap.className = "tap" + kf(tp); tap.textContent = tp; pil.classList.remove("go"); ring.classList.remove("go"); setRays(sb, 0);
    bx.className = "bx"; bimg.className = "cl"; stg.className = "stg"; void bx.offsetWidth; bx.classList.add("drop");
    at(260, () => { gx.classList.add("g-open"); S?.noise(.5, .12, 500); });   // 커튼 스르륵
    at(620, () => S?.tone(1300, .5, "sine", .05, .2));                       // 휘이잉
    at(1060, () => { gx.classList.add("g-lit"); S?.play("metal", .5) || S?.noise(.14, .4, 150); S?.tone(95, .22, "square", .16, .5); UI.hap("heavy"); const c = pos(ctr); boom(c.x, c.y + 220, 14, .5); });
    let t = 1420;
    for (let lv = 0; lv <= best; lv++){
      if (lv === best && best >= 3){ at(t, hush); t += 760; }             // 유니크 이상: 마지막 단계 전에 숨죽임
      const v = lv; at(t, () => tease(v)); t += lv >= 2 ? 600 : 480;
    }
    at(t + 140, burst);
  }
  function tease(lv){
    setRays(sb, lv); gl.style.setProperty("--gc", TEASE[lv] === "rb" ? "#fff3c4" : TEASE[lv]);
    gx.classList.add("g-rays"); gx.classList.remove("g-hush"); re(rw, "pop");
    word(lv); lamps[lv].classList.add("on"); bx.style.setProperty("--hop", HOP[lv]); re(bx, "hop"); UI.hap(lv >= 3 ? "heavy" : lv >= 1 ? "medium" : "light");
    bimg.className = "cl shk" + Math.min(3, lv); stg.classList.toggle("qk", lv >= 2);
    S?.arp(330 * Math.pow(2, lv * 3 / 12), [0, 4, 7, 12].slice(0, 2 + Math.min(lv, 2)), .06, "triangle", .13);
    for (let j = 0; j < 3; j++) at(j * 130, () => S?.noise(.05, .1 + lv * .03, 1800));      // 덜컹덜컹
    if (lv >= 3){ re(fx, "dim"); const c = pos(ctr); boom(c.x, c.y, 8 + lv * 6, .7); }
    if (lv >= 4) S?.arp(784, [0, 4, 7, 12, 16, 19, 24], .04, "square", .08);
  }
  // 등급 이름: 칠은 등급 색 (레전더리는 무지개), 숨죽일 땐 ??? 가 두근거림
  const LVW = [L("일반", "COMMON"), L("레어!", "RARE!"), L("에픽!", "EPIC!"), L("유니크!!", "UNIQUE!!"), L("레전더리!!", "LEGENDARY!!")];
  function word(lv, t){ const c = TEASE[lv]; lvw.textContent = lvw.dataset.t = t || LVW[lv];
    lvw.style.setProperty("--lf", t ? "linear-gradient(#fbf4e4,#bfa98f)" : c === "rb" ? `linear-gradient(90deg,${RBW.join()})` : `linear-gradient(#fff 8%,${c} 55%)`); lvw.className = "lvw" + kf(lvw.dataset.t); void lvw.offsetWidth; lvw.classList.add(t ? "hu" : "pop"); }
  function hush(){ gx.classList.add("g-hush"); word(0, "???"); bimg.className = "cl shk0"; stg.classList.remove("qk"); S?.tone(62, .2, "sine", .45); at(340, () => S?.tone(62, .2, "sine", .45)); }

  // ----- 2. 번쩍 + 터짐 -----
  function burst(){
    if (G?.ph !== "tease") return; halt(); G.ph = "cards"; UI.log("BOX burst");
    const c = pos(ctr), b = G.best;
    re(fx, "go"); bx.className = "bx open"; bimg.className = "cl"; stg.classList.remove("qk"); gx.classList.remove("g-hush"); gx.classList.add("g-open", "g-lit", "g-rays");
    lamps.forEach((l, i) => l.classList.toggle("on", i <= b)); word(b);             // 흔드는 중에 눌러 바로 터뜨렸으면 전구도 끝까지
    setRays(sb, b); pil.style.setProperty("--gc", TEASE[b] === "rb" ? "#fff3c4" : TEASE[b]); gl.style.setProperty("--gc", TEASE[b] === "rb" ? "#fff3c4" : TEASE[b]);
    re(pil, "go"); re(ring, "go"); UI.hap("heavy");
    boom(c.x, c.y - 60, 70 + b * 16, 1.05);
    S?.play("boom", .45) || S?.noise(.4, .4, 500); S?.play("chips", .5, {delay: .12}); S?.arp(523, [0, 4, 7, 12, 16, 19, 24].slice(0, 3 + b), .05, "square", .11);
    at(480, () => { bx.classList.add("gone"); gx.classList.remove("g-rays"); gx.classList.add("g-after"); cards(false); });
  }

  // ----- 3. 카드가 자리로 날아가 차례로 뒤집힘 -----
  const PC = ["#fff", "#fff", "#b48ce0", "#f09a4a", "#fff"];
  function cards(instant){
    const out = G.out, one = out.length === 1;
    grid.className = "grid" + (one ? " one" : "");   // 패스 "모두 받기"는 몇 장이든 올 수 있어 줄 수·크기를 맞춘다
    // 카드 크기: 화면 너비(684)와 높이(850)에 맞춰 될 수 있는 한 크게. 6~12장은 4칸씩 (10장 = 4·4·2, 마지막 줄은 가운데로), 그보다 많으면 5칸
    const cols = one ? 1 : out.length <= 5 ? out.length : out.length <= 12 ? 4 : 5, rows = Math.ceil(out.length / cols);
    const cw = one ? 300 : Math.min(Math.floor((684 - (cols - 1) * 12) / cols), Math.round(Math.min(280, Math.floor((850 - (rows - 1) * 14) / rows)) * .7)), ch = one ? 430 : Math.round(cw / .7);
    grid.style.cssText = `width:${cols * cw + (cols - 1) * 12}px;--ch:${ch}px;--cw:${cw}px`;
    const nm = o => L(byId[o.id].ko, byId[o.id].name), fs = t => Math.floor(Math.min(one ? 34 : Math.min(22, ch * .095), (cw - 34) / (t.length * (/[가-힣]/.test(t) ? .95 : .52))));   // 긴 이름은 이름판 안에 들어가게 줄인다
    grid.innerHTML = out.map((o, k) => `<div class="rc r${o.r}${o.r >= 2 ? " hi" : ""}" style="--rc:${RC[o.r]};--rt:${TINT[o.r]};--glow:${o.r >= 4 ? "#f6d27c" : RC[o.r]};--pc:${PC[o.r]};--k:${k}"><div class="pl"></div><div class="cd${instant ? "" : " fly"}"><div class="halo"></div><div class="in"><div class="bk"><span>?</span></div>
      <div class="fr">${o.r >= 3 ? `<span class="sh"></span>` : ""}<span class="fl">${o.fresh ? "" : o.pool ? UI.tag(L("+1 공용 카드", "+1 SHARED"), "#8a5cc8") : UI.tag(L("+1 카드", "+1 CARD"), "#4b7a52")}${o.pick ? UI.tag(L("픽업", "PICK UP"), "#e0a83c") : ""}</span><img src="${ART(o.id)}" alt="">${o.fresh ? `<span class="lbx-st"><b class="${kf(L("새로!", "NEW!")).trim()}"><span>${L("새로!", "NEW!")}</span></b></span>` : ""}${UI.tag(RN(o.r), RC[o.r])}<b class="${kf(nm(o)).trim()}" style="font-size:${fs(nm(o))}px">${nm(o)}</b></div></div></div></div>`).join("");
    res.classList.add("on"); G.k = 0;
    const cs = [...grid.children];
    if (instant){ cs.forEach((c, k) => { c.classList.add("flip", "now"); if (out[k].r >= 2) c.classList.add("pil"); }); G.k = cs.length; return done(); }
    const O = pos(ctr);
    cs.forEach((c, k) => { const d = c.querySelector(".cd"), p = pos(c);
      d.style.setProperty("--fx", (O.x - p.x).toFixed(0) + "px"); d.style.setProperty("--fy", (O.y - 70 - p.y).toFixed(0) + "px");
      d.style.setProperty("--fr", (Math.random() * 60 - 30).toFixed(0) + "deg"); d.style.setProperty("--fd", (k * .06).toFixed(2) + "s"); });
    void grid.offsetWidth; cs.forEach(c => c.querySelector(".cd").classList.remove("fly"));
    cs.forEach((c, k) => at(k * 60, () => S?.noise(.06, .08, 2500)));        // 휙휙
    at(cs.length * 60 + 480, G.man ? pickReady : flipNext);
  }
  // 한 장씩: 카드가 자리에 서면 하나씩 눌러서 뒤집는다 (건너뛰기 = 한 번에 다)
  function pickReady(){ G.ph = "pick"; grid.classList.add("lbx-pick"); const ph = $(".lbx-ph"), t = L("카드를 눌러 한 장씩 열어요", "Tap a card to flip it"); ph.className = "lbx-ph on" + kf(t); ph.textContent = t; all.classList.add("on"); }
  function pickOne(k){
    const o = G.out[k], c = grid.children[k]; if (!c || c.classList.contains("flip")) return;
    G.ph = "picking";
    const after = () => { G.k++; if (G.out.length - G.k < 2) all.classList.remove("on"); if (G.k >= G.out.length){ $(".lbx-ph").classList.remove("on"); grid.classList.remove("lbx-pick"); return at(350, done); } G.ph = "pick"; };
    const go = () => { flip(k); VO(o.id, .8); if (o.fresh && o.r >= 3) return at(700, () => splash(o, after)); at(o.r >= 3 ? 300 : 80, after); };
    if (o.r >= 3){ c.classList.add("tz"); S?.tone(220, .45, "sawtooth", .06, 3); return at(520, go); }   // 유니크+: 떨다가 뒤집힘
    go();
  }
  // 모두 뒤집기: 덮인 카드를 80ms 간격으로 차례로 뒤집는다 (등급 효과·소리는 한 장씩 뒤집을 때와 같다). 새 유니크+ 소개는 줄 세워 이어서, 그다음 결과
  function pickAll(){
    if (G?.ph !== "pick") return; G.ph = "chain"; all.classList.remove("on"); $(".lbx-ph").classList.remove("on"); grid.classList.remove("lbx-pick");
    const ks = G.out.map((o, k) => k).filter(k => !grid.children[k].classList.contains("flip"));
    ks.forEach((k, i) => at(i * 80, () => { const o = G.out[k]; flip(k); if (o.fresh && o.r >= 3) G.q.push(o); G.k++; }));
    at(ks.length * 80 + 370, () => drain(done));
  }
  all.addEventListener("click", e => { e.stopPropagation(); pickAll(); });
  function flip(k, quiet){
    const o = G.out[k], c = grid.children[k]; c.classList.remove("tz"); c.classList.add("flip"); if (o.r >= 2) c.classList.add("pil");
    if (quiet) return;
    S?.tone(700 + o.r * 160, .08, "triangle", .14);
    if (o.r >= 2){ S?.arp(523, [0, 4, 7, 12, 16].slice(0, 2 + o.r), .05, "square", .1); const p = pos(c); boom(p.x, p.y, 4 + o.r * 8, .4 + o.r * .12); }
    if (o.r >= 4){ re(fx, "go"); S?.arp(392, [0, 4, 7, 12, 16, 19, 24], .07, "square", .12); }
  }
  function flipNext(){
    const cs = grid.children, k = G.k; if (k >= cs.length) return done();
    const o = G.out[k], c = cs[k];
    if (o.r >= 3 && !c.classList.contains("tz")){ c.classList.add("tz"); S?.tone(220, .45, "sawtooth", .06, 3); return at(520, flipNext); }   // 유니크+: 뒤집기 전에 떨며 색 살짝
    flip(k); if (cs.length === 1) VO(o.id, .8); G.k++;
    if (o.fresh && o.r >= 3){ G.q.push(o); return at(700, () => drain(() => at(250, flipNext))); }   // 소개 줄에 먼저 넣어 둠: 그 사이 판을 눌러도 빠지지 않게
    at(o.r >= 3 ? 450 : cs.length === 1 ? 0 : 170, flipNext);
  }
  grid.addEventListener("click", e => {                                    // 누르면 한 번에 다 뒤집기 (새 유니크+ 소개는 이어서). 한 장씩 모드면 누른 카드만
    if (G?.ph === "pick"){ const c = e.target.closest(".rc"); if (c) pickOne([...grid.children].indexOf(c)); return; }
    if (G?.ph !== "cards") return; halt(); const cs = grid.children; let top = -1;
    [...cs].forEach(c => c.querySelector(".cd").classList.remove("fly"));
    while (G.k < cs.length){ const o = G.out[G.k]; flip(G.k, true); top = Math.max(top, o.r); if (o.fresh && o.r >= 3) G.q.push(o); G.k++; }
    if (top >= 0){ S?.arp(523, [0, 4, 7, 12, 16].slice(0, 2 + top), .05, "square", .1); if (top >= 2){ const p = pos(grid); boom(p.x, p.y, 20 + top * 8, .8); } if (top >= 4) re(fx, "go"); }
    G.ph = "chain"; at(450, () => drain(done));
  });
  function drain(next){ const o = G.q.shift(); if (!o) return next(); splash(o, () => at(350, () => drain(next))); }   // 밀린 소개를 차례로

  // ----- 4. 새 유니크·레전더리 전체 화면 소개 -----
  function splash(o, next){
    const prev = G.ph, lg = o.r >= 4, nm = L(byId[o.id].ko, byId[o.id].name), tp = L("눌러서 계속", "Tap to continue"); G.ph = "splash";
    spl.className = "spl on r" + o.r;
    spl.innerHTML = `${SIGN(lg ? L("레전더리!!", "LEGENDARY!!") : L("유니크!", "UNIQUE!"), L("새 영웅이 들어왔어요!", "A new hero joins the crew!"), lg ? " lg" : " u")}
      <div class="hero"><div class="rw"><canvas class="lbx-sb"></canvas></div><div class="pd"></div><img src="${ART(o.id)}" alt=""><span class="lbx-st"><b class="${kf(L("새", "NEW")).trim()}"><span>${L("새", "NEW")}</span><span>${L("영웅!", "HERO!")}</span></b></span></div>
      <div class="np"><b class="${kf(nm).trim()}">${nm}</b>${UI.tag(RN(o.r), RC[o.r])}</div><span class="tap${kf(tp)}">${tp}</span>`;
    setRays(spl.querySelector(".lbx-sb"), o.r); UI.hap("success"); at(450, () => VO(o.id));
    S?.noise(.3, .3, 700); S?.play(lg ? "jackpot" : "win", .6) || S?.arp(392, lg ? [0, 4, 7, 12, 7, 12, 16, 19, 24] : [0, 4, 7, 12, 16, 19], .08, "square", .12);
    at(300, () => { const p = pos(spl); boom(p.x, p.y * .85, lg ? 110 : 70, 1.1); S?.tone(lg ? 1046 : 784, .5, "triangle", .12); });
    if (lg) at(900, () => { const p = pos(spl); boom(p.x - 220, p.y * .6, 40, .8); boom(p.x + 220, p.y * .6, 40, .8); });
    const t0 = Date.now();
    spl.onclick = () => { if (Date.now() - t0 < 700) return; spl.onclick = null; spl.classList.remove("on"); G.ph = prev; S?.tone(520, .06, "triangle", .12); next(); };
  }

  // ----- 5. 결과 + OK -----
  function done(){
    if (!G || G.ph === "sum") return; G.ph = "sum"; skip.style.display = "none"; all.classList.remove("on"); UI.log("BOX result shown");
    const n = G.out.length, nw = G.out.filter(o => o.fresh).length, dup = n - nw, tt = L("뽑기 결과!", "Your Pull!"), x = c => n > 1 ? ` ×${c}` : "";
    sum.innerHTML = SIGN(tt, (nw ? UI.tag((n > 1 ? L("새로!", "NEW!") : L("새 영웅!", "NEW HERO!")) + x(nw), "#b03d2c", "lg") : "") + (dup ? UI.tag(L("+1 카드", "+1 CARD") + x(dup), "#4b7a52", "lg") : ""));
    at(200, () => sum.classList.add("on")); at(450, () => ok.classList.add("on"));
    // 방금 뽑은 카드로 레벨을 올릴 수 있는 영웅이 있으면 CREW 로 바로 가는 단추
    const up = [...new Set(G.out.map(o => o.id))].filter(id => SAVE.canUp(id) || SAVE.canStar(id)).length, tc = $(".tocrew");
    tc.innerHTML = up ? L(`지금 올릴 수 있는 영웅 ${up}명 · 크루 가기 ▸`, `${up} hero${up > 1 ? "es" : ""} ready to level up · Go to CREW ▸`) : ""; tc.classList.toggle("on", !!up);
  }
  $(".tocrew").addEventListener("click", e => { e.stopPropagation(); if (G?.ph !== "sum") return; halt(); G = null; P = [];
    gx.className = "gx"; el.classList.remove("gxon"); res.classList.remove("on"); $(".tocrew").classList.remove("on"); SC.close(); window.CREW?.home(); window.CREW?.open(); });
  skip.addEventListener("click", e => {                                    // 무엇을 하든 바로 결과로
    e.stopPropagation(); if (!G || G.ph === "sum") return; halt();
    spl.onclick = null; spl.classList.remove("on"); bx.className = "bx open gone"; bimg.className = "cl"; stg.classList.remove("qk");
    gx.classList.remove("g-hush", "g-rays"); gx.classList.add("g-open", "g-lit", "g-after"); setRays(sb, G.best); lamps.forEach((l, i) => l.classList.toggle("on", i <= G.best));
    G.ph = "cards"; $(".lbx-ph").classList.remove("on"); S?.tone(520, .06, "triangle", .12); cards(true);
  });
  gx.addEventListener("click", e => { if (G?.ph === "tease" && !e.target.closest(".skip")) burst(); });   // 흔드는 중에 누르면 바로 터뜨리기
  ok.addEventListener("click", () => {
    if (G?.ph !== "sum") return; const back = G.back; halt(); G = null; P = []; UI.log("BOX ok");
    gx.className = "gx"; el.classList.remove("gxon"); res.classList.remove("on");
    if (back){ SC.close(); back(); return; }                                // back: 패스처럼 다른 화면에서 왔으면 그리로
    draw(); window.CREW?.home();
  });

  // ----- 메인 화면 -----
  // 남은 시간: 하루 넘으면 "3일 4시간", 아니면 h:mm:ss
  const left = ms => { const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); return d ? L(`${d}일 ${h}시간`, `${d}d ${h}h`) : UI.mmss(ms); };
  function pickup(){
    const p = SAVE.pickup(POOL); if (!p) return ""; const s = byId[p.id], nm = L(s.ko, s.name), hd = L("이번 주 픽업", "This week's pickup");
    const sub = L(`${RAR[p.r].ko} 등급이면 50%`, `50% of ${RAR[p.r].en.toLowerCase()} pulls`);
    return `<div class="lbx-pu"><span class="lbx-pbg"><i></i></span><div class="lbx-pf"><img src="${ART(p.id)}" alt=""></div><span class="lbx-st"><b class="${kf(L("픽업", "PICK")).trim()}">${L("<span>픽업!</span>", "<span>PICK</span><span>UP!</span>")}</b></span>
      <div class="lbx-pt"><small class="${kf(hd).trim()}">${hd}</small><div class="lbx-pn"><b class="${kf(nm).trim()}">${nm}</b></div><div class="lbx-pl">${UI.tag(RN(p.r), RC[p.r])}<em class="${kf(sub).trim()}">${sub}</em></div></div>
      <div class="lbx-pr">${UI.time(left(p.ends)).replace('"u-time"', `"u-time${kf(left(p.ends))}"`)}</div></div>`;
  }
  // 사는 단추: 상자 그림 (10번은 세 개를 부채꼴로) + ×n + 가격. 칩이 모자라면 자물쇠 대신 '칩 n개 더'
  function buy(n, cost){
    const off = SAVE.chips < cost, nd = L(`칩 ${UI.fmt(cost - SAVE.chips)}개 더`, `Need ${UI.fmt(cost - SAVE.chips)} more`), rb = L("에픽+ 보장", "EPIC+ SURE");
    const [c1, c2] = UI.COL[n === 1 ? "gold" : "purple"];
    return `<div class="lbx-buy b${n}${off ? " off" : ""}" style="--c1:${c1};--c2:${c2}" data-n="${n}"><span class="lbx-gs"></span><div class="art">${`<img src="${BOXIMG}" alt="">`.repeat(n === 1 ? 1 : 3)}</div>
      <div class="tx"><span class="t">×${n}</span>${off ? `<span class="need${kf(nd)}">${nd}</span>` : ""}<span class="pr">${off ? `<svg><use href="#i-lock"/></svg>` : `<svg><use href="#i-chips"/></svg>`}${UI.fmt(cost)}</span></div>${n === 10 ? `<span class="rib${kf(rb)}">${rb}</span>` : ""}</div>`;
  }
  function draw(){
    const has = POOL.filter(h => SAVE.owns(h.id)).length, c1 = SAVE.BOX.cost[1], c10 = SAVE.BOX.cost[10], pt = SAVE.pity();
    const oh = L("상자 1번에 나오는 등급", "Odds per box"), hh = L("보유 영웅", "Heroes"), jh = L("레전더리까지", "Legendary in"), un = L("번", "boxes"), nx = L("다음 상자 확정!", "Next box!");
    SC.head(L("럭키박스", "Lucky Box"), UI.cur({n: SAVE.chips}));
    body.innerHTML = `
      ${SIGN(L("럭키박스!", "Lucky Box!"), L("새 영웅 얻기 · 있는 영웅이면 카드 +1", "New hero, or +1 card if you have it"))}
      ${pickup()}
      <div class="stage"><div class="lbx-win"><canvas class="lbx-sb"></canvas><div class="spot"></div><div class="drp l"><i></i><b></b></div><div class="drp r"><i></i><b></b></div><div class="flr"></div><div class="ped"></div>
        <div class="mw"><div class="msc"><img class="cl" src="${BOXIMG}" alt=""><img class="op" src="${BOXOPEN}" alt=""></div></div>
        ${TW.map(([x, y, d]) => `<span class="tw" style="left:${x}px;top:${y}%;--d:${d}s"><svg><use href="#u-star"/></svg></span>`).join("")}</div><div class="arc">${ARC}</div></div>
      <div class="pay"><h4 class="${kf(oh).trim()}">${oh}</h4><div class="g">${SAVE.BOX.odds.map((p, r) => `<div class="pc${r === 4 ? " lg" : ""}" style="--c:${RC[r]}"><span class="chip"><b>${+(p * 100).toFixed(1)}%</b></span>${UI.tag(RN(r), RC[r])}</div>`).join("")}</div><small>${L(`출전 명단 영웅의 카드는 ${SAVE.BOX.teamW}배 잘 나와요`, `Lineup heroes drop ${SAVE.BOX.teamW}× as often`)}</small><small>${L("유니크·레전더리는 겹치면 공용 카드 (그 등급 누구에게나 써요)", "Repeat Uniques and Legendaries become shared cards for that grade")}</small></div>
      <div class="buys">${buy(1, c1)}${buy(10, c10)}</div>
      <div class="lbx-mt"><div><div class="hd"><svg viewBox="0 0 64 64"><use href="#i-crew"/></svg><span class="${kf(hh).trim()}">${hh}</span><b>${has}<small>/${POOL.length}</small></b></div>${UI.bar({v: has, max: POOL.length, h: 26, color: "#8a5cc8", text: ""})}</div>
        <div class="jp${pt.left <= 1 ? " hot" : ""}"><div class="hd"><span class="${kf(jh).trim()}">${jh}</span>${pt.left <= 1 ? `<b class="${kf(nx).trim()}" style="font-size:26px;color:#f6d27c">${nx}</b>` : `<span class="dg">${[...String(pt.left)].map(d => `<i>${d}</i>`).join("")}<em class="${kf(un).trim()}">${un}</em></span>`}</div>
          <div class="br">${UI.bar({v: pt.have, max: pt.max, h: 26, text: ""})}<svg viewBox="0 0 64 64"><use href="#u-star"/></svg></div></div></div>`;
    paintRays(body.querySelector(".lbx-win .lbx-sb"), ["#f6d27c"]);
  }
  // 상자를 누르면 뚜껑을 잠깐 열어 보인다. 아이폰 웹뷰는 그림 탭이 click 으로 안 올 때가 있어 pointerdown 으로 받는다
  body.addEventListener("pointerdown", e => {
    const m = e.target.closest(".msc"); if (!m || m.classList.contains("peek")) return;
    m.classList.add("peek"); UI.log("BOX peek"); UI.hap("light"); S?.play("pop", .5) || S?.tone(660, .08, "square", .12); S?.play("coins", .35, {delay: .08});
    setTimeout(() => m.classList.remove("peek"), 700);
  });
  body.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b) return;
    const n = +b.dataset.n, out = SAVE.openBox(n, POOL); UI.log(`BOX buy x${n} ${out ? "ok" : "short"} chips=${SAVE.chips}`);
    if (!out){ UI.hap("error"); S?.tone(160, .14, "square", .2); short(SAVE.BOX.cost[n]); return; }
    UI.hap("medium");
    el.querySelector(".u-cur b").textContent = UI.fmt(SAVE.chips);
    S?.noise(.08, .3, 2000); S?.tone(180, .15, "sawtooth", .15, .5);       // 레버 철컥
    run(out);
  });
  // 칩이 모자랄 때: 단추만 흔들면 고장처럼 보여서, 얼마가 모자란지와 칩 얻는 곳을 창으로 알려 준다
  function short(cost){
    const need = cost - SAVE.chips;
    UI.panel({color: "#6b3f8f", icon: "i-chips", t: L("칩이 모자라요", "Not enough chips"),
      body: `<div class="lbx-short"><b>${UI.fmt(need)}</b><span>${L(`칩이 더 있어야 열 수 있어요 (지금 ${UI.fmt(SAVE.chips)} / ${UI.fmt(cost)})`, `more chips needed (you have ${UI.fmt(SAVE.chips)} / ${UI.fmt(cost)})`)}</span>
        <small>${L("판을 하거나 칩 저금통·매일 선물에서 칩을 받아요", "Earn chips from runs, the chip jar and daily gifts")}</small></div>
        ${UI.btn({t: L("칩 받으러 가기", "Get chips"), color: "gold", size: "l", sheen: true, data: 'data-lbxchips="1"'})}`});
  }
  document.addEventListener("click", e => { if (!e.target.closest(".u-pnl [data-lbxchips]")) return; UI.closePanel(); SC.close(); window.CHIPS?.open(); });
  SC.onclose = () => window.CREW?.home();
  window.BOX = {open(){ draw(); SC.open(); }, show(out, back){ run(out, back); }};   // show: 특가·패스처럼 밖에서 연 상자 결과 보여 주기
})();
