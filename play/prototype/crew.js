// 홈의 CREW: 가진 영웅 + 칩·카드로 영구 레벨업 (save.js). 화면 부품은 ui.js (머리줄 · 막대 · 단추 · 띠).
// 화면은 .phone 안(720×1280 무대)에 그려서 홈과 같이 커지고 줄어든다.
// - 목록(#crew): 등급별 수집 카드. 누르면 영웅 화면(#crewhero)
// - 영웅 화면: 큰 그림 무대(햇살·전구) + 능력치 + 스킬 미리보기(작은 경기장에서 공격 되풀이) + 레벨업 (아래 고정)
// - 영웅 몸짓은 전투와 같은 컷아웃 리그(rig.js)를 쓴다. 못 불러오면 통짜 그림.
// - 크루의 연습 상대와 자동 시연은 여기서 관리하며, 수동 재생은 전투와 같은 도안과 소리를 쓴다.
(() => {
  const SYM = DATA.symbols.symbols, RAR = DATA.rarities.rarities, RIDX = Object.fromEntries(RAR.map((r, i) => [r.id, i]));
  const CLS = {melee: ["근접", "Melee", "#b03d2c"], archer: ["궁수", "Archer", "#4b7a52"], mage: ["마법사", "Mage", "#6b3f8f"]};
  const ART = s => "../mockups/rubberhose/" + s.art, ARTS = s => ART(s).replace("/cut/", "/cut_s/"), GR = s => RIDX[s.grade], NM = s => L(s.ko, s.name);
  const fmt = UI.fmt, clsTag = s => UI.tag(L(CLS[s.class][0], CLS[s.class][1]), CLS[s.class][2]);
  const fmtD = v => v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10);
  const RAY = ["#d6cfbd", "#8cb8ea", "#c09ae6", "#f2a066", "#f6d27c"];                       // 등급별 햇살 색
  const GRD = [["#77705f", "#2a2620"], ["#3a6c9e", "#11253d"], ["#7c4ba3", "#26133a"], ["#c0632a", "#45200d"], ["#b88426", "#3a2408"]];   // 무대 바탕
  const SKN = {ring: ["종 울림", "Bell Ring"], twin_shot: ["쌍둥이 연발", "Twin Shot"], acid: ["산성 즙", "Acid Squirt"], jab: ["원투 펀치", "One-Two Jab"],
    boomerang: ["말굽 부메랑", "Boomerang"], leaf: ["잎 마법", "Leaf Magic"], shockwave: ["충격파", "Shockwave"], buckshot: ["포도 산탄", "Buckshot"],
    beam: ["관통 광선", "Piercing Beam"], body_slam: ["몸통 박치기", "Body Slam"], arrow: ["하트 화살", "Heart Arrow"], curse: ["저주탄", "Curse Shot"],
    sword: ["왕의 검", "Royal Sword"], cannon: ["대포", "Cannon"], starfall: ["별똥", "Starfall"]};
  const PWK = {"BONG!": "댕!", "POP!": "퐁!", "SPLAT!": "철퍽!", "JAB!": "잽!", "CLANG!": "쨍!", "THWIP!": "슉!", "WHAM!": "쾅!", "BLAM!": "탕!", "ZAP!": "지직!", "THUD!": "쿵!",
    "ZING!": "핑!", "HEX!": "저주!", "SLASH!": "챙!", "BOOM!": "펑!", "SHINE!": "반짝!", "BONK!": "콩!", "POKE!": "콕!", "THWACK!": "철썩!", "FSSH!": "치익!", "SPIN!": "빙글!",
    "CHING!": "짤랑!", "CRUNCH!": "와삭!", "FIZZ!": "보글!", "STAB!": "푹!", "KABOOM!": "쾅!", "TOOT!": "빠밤!", "BOP!": "둠칫!", "OINK!": "꿀꿀!", "THUNK!": "퍽!", "HAHA!": "하하!",
    "POOF!": "뿅!", "HISS!": "하악!", "CHA-CHING!": "짤랑짤랑!", "HONK!": "꽥!", "ROAR!": "크앙!"};   // 맞을 때 뜨는 만화 글자 (data impact.word) 한국어
  const PW = w => L(PWK[w] || w, w);
  const gotK = (h, t) => { UI.got(h, t); if (UI.kf(t)) h.lastElementChild?.classList.add("ko"); };   // UI.got 글자는 Shrikhand: 한글이면 .ko (Jua)
  const byId = Object.fromEntries(SYM.map(s => [s.id, s]));
  const ORDER = RAR.flatMap((g, r) => SYM.filter(s => GR(s) === r));                         // 목록과 같은 순서 (넘기기용)
  const STARS = id => `<span class="cw-stars">${[0, 1, 2].map(k => `<svg class="${k < SAVE.star(id) ? "" : "no"}"><use href="#u-star"/></svg>`).join("")}</span>`;   // ★0~3
  const canAny = s => SAVE.canUp(s.id, GR(s)) || SAVE.canStar(s.id);                         // 레벨 또는 별을 지금 올릴 수 있음

  const bulbs = (sz, gap) => `radial-gradient(circle,#fff8d0 0 ${sz * .3}px,#f6d27c ${sz * .38}px,#9a5f14 ${sz * .5}px,transparent ${sz * .5 + 1}px) 0 50%/${gap}px ${sz}px repeat-x,radial-gradient(circle,#7a5a2a 0 ${sz * .3}px,#4a3418 ${sz * .5}px,transparent ${sz * .5 + 1}px) ${gap / 2}px 50%/${gap}px ${sz}px repeat-x`;
  const css = `
#crew .stats{display:flex;gap:10px;margin:2px 0 4px}
#crew .stats div{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px;border-radius:18px;background:rgba(0,0,0,.28);border:3px solid rgba(246,210,124,.3)}
#crew .stats span{font-size:18px;color:#e9cfb4}#crew .stats b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:30px;color:#f6d27c}
#crew .u-sec .cnt{order:2;margin-left:-4px;height:34px;padding:2px 12px 0;display:flex;align-items:center;border-radius:999px;background:#1d1712;box-shadow:inset 0 0 0 2px #c9a23a;font-family:'Lilita One',sans-serif;font-size:21px;color:#f6d27c;-webkit-text-stroke:0}
#crew .u-sec::before{width:30px;height:30px;transform:none;border-radius:50%;border:3px solid #1d1712;background:radial-gradient(circle,#fbf4e4 0 40%,#1d1712 41% 48%,transparent 49%),repeating-conic-gradient(var(--cc) 0 30deg,#fbf4e4 30deg 45deg);box-shadow:0 3px 0 #1d1712}   /* 줄머리: 등급 색 칩 */
#crew .u-sec.r4::before{background:radial-gradient(circle,#fbf4e4 0 40%,#1d1712 41% 48%,transparent 49%),conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a)}
#crew .u-sec::after{order:4}
#crew .u-sec .cw-set{order:3;height:34px;padding:1px 14px 0;display:flex;align-items:center;gap:6px;border-radius:999px;border:3px dashed rgba(246,210,124,.45);background:rgba(14,8,6,.4);font-size:18px;-webkit-text-stroke:0;color:#bfa98f;white-space:nowrap}   /* 세트 보너스: 다 모으기 전엔 점선 빈 칸, 모으면 초록으로 켜짐 */
#crew .u-sec .cw-set.on{border:3px solid #1d1712;background:linear-gradient(#7fc486,#3d6745);color:#fbf4e4;box-shadow:0 3px 0 #1d1712,0 0 14px rgba(155,224,122,.7);-webkit-text-stroke:3px #1d1712;paint-order:stroke}
/* 별 (★0~3): 채운 별은 금색, 빈 별은 어둡게 */
.cw-stars{display:flex;gap:2px;pointer-events:none}
.cw-stars svg{width:var(--sz,24px);height:var(--sz,24px);filter:drop-shadow(0 2px 0 #1d1712)}
.cw-stars svg.no{filter:grayscale(1) brightness(.35) opacity(.75)}
.hc .cw-stars{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);z-index:3;--sz:26px}
.hc .ft .mx.st3{background:linear-gradient(#fff3c4,#e0a83c);box-shadow:0 0 12px #f6d27c}
#crew .row{display:grid;grid-template-columns:repeat(3,1fr);gap:18px 14px}
@keyframes cw-chase{50%{background-position:var(--g2,6px) 50%,0 50%}}
@keyframes cw-gl{0%{transform:translateX(-160%) skewX(-16deg)}55%,100%{transform:translateX(420%) skewX(-16deg)}}
@keyframes cw-glow{from{opacity:.35}to{opacity:1}}
@keyframes cw-upb{0%,100%{transform:rotate(8deg) translateY(0)}50%{transform:rotate(8deg) translateY(-6px)}}
/* 목록 카드: 등급색 틀 + 햇살 창 + 이름판 */
.hc{position:relative;cursor:pointer}
.hc .fr{position:relative;display:flex;flex-direction:column;gap:8px;padding:9px 8px 10px;border-radius:24px;background:var(--rf);border:5px solid #1d1712;box-shadow:0 7px 0 #1d1712,inset 0 4px 0 rgba(255,255,255,.3),inset 0 -5px 0 rgba(0,0,0,.25)}
.hc:active .fr{transform:translateY(4px);box-shadow:0 3px 0 #1d1712,inset 0 4px 0 rgba(255,255,255,.3),inset 0 -5px 0 rgba(0,0,0,.25)}
.hc .bl{position:absolute;left:16px;right:16px;top:-1px;height:10px;--g2:7px;background:${bulbs(10, 14)};animation:cw-chase .8s steps(1) infinite}
.hc .cww{position:relative;height:186px;border-radius:15px;border:4px solid #1d1712;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;background:radial-gradient(circle at 50% 62%,#fffaf0 0,#f3e6c8 55%,#d9c49a 100%)}
.hc .cww::before{content:"";position:absolute;left:-60%;top:-60%;width:220%;height:220%;background:repeating-conic-gradient(from 0deg at 50% 56%,var(--ray) 0 8deg,transparent 8deg 16deg);opacity:.42}
.hc .cww::after{content:"";position:absolute;left:18%;right:18%;bottom:6px;height:18px;border-radius:50%;background:rgba(29,23,18,.22)}
.hc .cww img{position:relative;z-index:1;height:164px;max-width:94%;object-fit:contain;object-position:50% 100%;margin-bottom:6px}
.hc .cwg{position:absolute;top:-20%;bottom:-20%;left:0;width:30%;z-index:2;background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);animation:cw-gl 3.4s ease-in-out infinite;pointer-events:none}
.cw-deck{position:relative;margin:26px 0 6px;padding:30px 12px 14px;border-radius:24px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:5px solid #1d1712;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 7px 0 #0e0806}   /* 출전 명단: 초록 펠트 판 + 금테, 자리는 카지노 칩 */
.cw-deck .dh{display:flex;align-items:center;gap:10px;margin:0 6px 12px;font-family:Jua,'Lilita One',sans-serif}
.cw-deck .dh b{position:absolute;left:50%;top:-22px;transform:translateX(-50%);padding:6px 24px 4px;border-radius:12px;background:#1d1712;box-shadow:inset 0 0 0 3px #c9a23a;font-weight:400;font-size:23px;color:#f6d27c;white-space:nowrap}
.cw-deck .dh span{flex:1;font-size:18px;color:#e6dcc0}.cw-deck .dh i{font-style:normal;font-family:'Lilita One',sans-serif;font-size:22px;color:#f6d27c;padding:2px 12px 0;height:32px;display:flex;align-items:center;border-radius:999px;background:#1d1712;box-shadow:inset 0 0 0 2px #c9a23a}
.cw-deck .dg{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.cw-deck .dc{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 4px 12px;border-radius:16px;background:rgba(14,8,6,.28);box-shadow:inset 0 3px 0 rgba(0,0,0,.25)}
.cw-deck .dc .u-tag{height:26px;font-size:16px;padding:0 7px;margin-bottom:2px}
.cw-deck .da{width:86px;height:86px;border-radius:50%;border:7px solid transparent;background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,repeating-conic-gradient(var(--cc) 0 30deg,#fbf4e4 30deg 45deg) border-box;box-shadow:0 0 0 3px #1d1712,0 5px 0 3px #1d1712;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;cursor:pointer}
.cw-deck .dc.r4 .da{background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a) border-box}
.cw-deck .da img{width:92%;height:92%;object-fit:contain;object-position:50% 100%}
.cw-deck .dc .da.e{align-items:center;background:radial-gradient(circle,rgba(14,8,6,.55) 0 60%,rgba(14,8,6,.4)) padding-box,repeating-conic-gradient(rgba(251,244,228,.28) 0 30deg,transparent 30deg 45deg) border-box;box-shadow:0 0 0 3px rgba(14,8,6,.6);color:rgba(251,244,228,.7);font-family:'Lilita One',sans-serif;font-size:36px}
.hc .tm{cursor:pointer;opacity:.92;background:#e0a83c;}   /* 넣기 딱지: 금색 "+ 출전" / 넣은 것: 초록 ✓ "출전" */
.hc .tm svg{width:16px;height:16px;margin-right:3px;vertical-align:-2px}
.cw-deck .cw-how{margin:12px 6px 0;text-align:center;font-family:Jua,'Lilita One',sans-serif;font-size:18px;color:#e6dcc0}   /* 명단 아래 한 줄 설명 */
.u-pnl .cw-sr{display:flex;justify-content:center;gap:14px}   /* 명단 창 (누가 쉴까요 · 빼기/보기): 칩 줄 */
.u-pnl .cw-sp{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px 8px 14px;border-radius:20px;background:#efe3cc;border:4px solid #1d1712;box-shadow:0 6px 0 #1d1712;font-size:22px;cursor:pointer}
.u-pnl .cw-sp:active{transform:translateY(4px);box-shadow:0 2px 0 #1d1712}
.u-pnl .cw-sp>.fit{max-width:100%}
.u-pnl .cw-sc{width:120px;height:120px;flex:none;border-radius:50%;border:9px solid transparent;background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,repeating-conic-gradient(var(--cc) 0 30deg,#fbf4e4 30deg 45deg) border-box;box-shadow:0 0 0 3px #1d1712,0 5px 0 3px #1d1712;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.u-pnl .cw-sc.r4{background:radial-gradient(circle at 50% 35%,#fbf4e4,#e4d3b3) padding-box,conic-gradient(#e0574a,#e0a83c,#7ab55c,#4f8fd0,#8a5cc8,#e0574a) border-box}
.u-pnl .cw-sc img{width:92%;height:92%;object-fit:contain;object-position:50% 100%}
.u-pnl .cw-so .lead span{color:#b03d2c}
.u-pnl .cw-so .lead{margin:20px 0}
.u-pnl .cw-sb{display:flex;gap:14px}
.u-pnl .cw-sb .u-btn{flex:1}
.hc .tm::after{content:"";position:absolute;inset:-8px}
.hc .tm.on{background:#4b7a52;opacity:1}
.hc .tm{position:absolute;left:5px;bottom:5px;z-index:3;height:28px;padding:0 9px;border-radius:9px;border:3px solid #1d1712;color:#fbf4e4;font-family:Jua,'Lilita One',sans-serif;font-size:17px;line-height:22px;letter-spacing:.5px}
.cw-team{display:flex;align-items:center;gap:5px;height:40px;padding:0 14px 0 8px;border-radius:999px;background:rgba(29,23,18,.72);border:3px solid #bfae98;color:#e9dcc4;font-family:Jua,'Lilita One',sans-serif;font-size:19px;letter-spacing:.5px;cursor:pointer;position:relative}
.cw-team::after{content:"";position:absolute;inset:-10px}
.cw-team svg{width:24px;height:24px}
.cw-team.on{background:#4b7a52;border-color:#1d1712;color:#fbf4e4;box-shadow:0 3px 0 #1d1712}
.hc .ct{position:absolute;left:5px;top:5px;z-index:3}.hc .ct .u-tag{height:26px;font-size:15px;padding:0 8px}
.hc .lv{position:absolute;right:3px;top:3px;z-index:3;width:50px;height:50px;border-radius:50%;background:radial-gradient(circle,#fbf4e4 0 50%,#1d1712 51% 56%,transparent 57%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);border:3px solid #1d1712;box-shadow:0 3px 0 #1d1712;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:19px;line-height:.85;color:#1d1712}   /* 레벨: 금빛 카지노 칩 */
.hc .lv small{font-size:13px;letter-spacing:0}
.hc .lv{background:radial-gradient(circle,#1d1712 0 56%,transparent 57%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);color:#fbf4e4;font-size:22px;-webkit-text-stroke:4px #1d1712;paint-order:stroke}   /* 잉크 글씨: 검은 칩 안에 크림 숫자 */
.hc .lv small{color:#f6d27c;-webkit-text-stroke:0}
.hc .tm{-webkit-text-stroke:3px #1d1712;paint-order:stroke}
.hc .np{color:#fbf4e4;-webkit-text-stroke:5px #1d1712;paint-order:stroke;text-shadow:0 3px 0 #1d1712}
#crew .stats b{color:#fbf4e4;-webkit-text-stroke:5px #1d1712;paint-order:stroke;text-shadow:0 3px 0 #1d1712}
.hc .ft{height:34px}.hc .ct .u-tag{height:28px;font-size:16px}
.hc .upb{top:-32px}#crew .u-sec{margin-bottom:30px}   /* 별 딱지가 위 줄 제목(COMMON 4/7)을 가리지 않게 */
/* 빛 효과: 명단 판 뒤 따뜻한 빛, 카드마다 등급색 빛, 전구 번짐. 움직이는 건 opacity/transform 만 (폰 부담 적게) */
@keyframes cw-halo{from{opacity:.4;transform:scale(.985)}to{opacity:1;transform:scale(1.01)}}
@keyframes cw-beam{from{opacity:.55}to{opacity:1}}
.cw-deck::after{content:"";position:absolute;inset:-10px;border-radius:32px;box-shadow:0 0 36px 6px rgba(255,200,110,.5);pointer-events:none;will-change:opacity,transform;animation:cw-halo 2.6s ease-in-out infinite alternate}
.cw-deck .da:not(.e){box-shadow:0 0 0 3px #1d1712,0 5px 0 3px #1d1712,0 0 18px 4px rgba(255,214,120,.55)}
#crew .u-sec::before{box-shadow:0 3px 0 #1d1712,0 0 14px 2px var(--cc)}
.hc:not(.locked) .fr::after{content:"";position:absolute;inset:-6px;border-radius:29px;box-shadow:0 0 22px 3px var(--rf);opacity:.5;pointer-events:none}
.hc.r2:not(.locked) .fr::after{opacity:.7}
.hc.r3:not(.locked) .fr::after,.hc.r4:not(.locked) .fr::after{box-shadow:0 0 28px 6px var(--rf);will-change:opacity,transform;animation:cw-halo 1.8s ease-in-out infinite alternate}
.hc.r4:not(.locked) .fr::after{box-shadow:0 0 28px 6px #f6d27c}
.hc .bl,#crewhero .stg .bulbs{filter:drop-shadow(0 0 5px rgba(255,220,130,.95))}
.hc:not(.locked) .lv{box-shadow:0 3px 0 #1d1712,0 0 12px 2px rgba(246,210,124,.75)}
#crewhero .sf::after{content:"";position:absolute;inset:-8px;border-radius:40px;box-shadow:0 0 40px 8px var(--rf);opacity:.7;pointer-events:none;will-change:opacity,transform;animation:cw-halo 2.2s ease-in-out infinite alternate}
#crewhero .stg::after{content:"";position:absolute;left:50%;top:-40px;width:520px;height:440px;margin-left:-260px;z-index:1;pointer-events:none;background:radial-gradient(ellipse 50% 70% at 50% 0,rgba(255,240,196,.42),rgba(255,226,150,.12) 55%,transparent 75%);will-change:opacity;animation:cw-beam 2.4s ease-in-out infinite alternate}
#crewhero .stg.locked::after{display:none}
#crewhero .stg .spot{will-change:opacity,transform;animation:cw-halo 2.2s ease-in-out infinite alternate}
#crewhero .stg .lvr{box-shadow:0 5px 0 #1d1712,0 0 18px 4px rgba(246,210,124,.75)}
.hc .lock{position:absolute;z-index:3;left:50%;top:44%;width:58px;height:58px;margin:-29px 0 0 -29px}
.hc.locked .cww{background:radial-gradient(circle at 50% 62%,#8b8271 0,#5d564a 70%)}
.hc.locked .cww::before{opacity:.18}
.hc.locked .cww img{filter:brightness(0) opacity(.55)}
.hc .np{height:42px;border-radius:13px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);color:#f6d27c;display:flex;align-items:center;justify-content:center;padding:0 6px;font-family:'Lilita One',sans-serif;font-size:22px;letter-spacing:.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:inset 0 3px 0 #e0a83c}   /* 이름판: 금줄 + 금빛 글자 */
.hc .np.ko{font-size:23px}
.hc .ft{height:30px;display:flex;align-items:center;justify-content:center}
.hc .ft .u-bar{width:100%;border-width:3px}
.hc .ft .mx,.hc .ft .lk{height:30px;padding:0 14px;border-radius:999px;border:3px solid #1d1712;font-family:'Lilita One',sans-serif;font-size:17px;letter-spacing:1px;display:flex;align-items:center;color:#fbf4e4;-webkit-text-stroke:3px #1d1712;paint-order:stroke}
.hc .ft .mx{background:linear-gradient(#f8da8a,#e0a83c)}.hc .ft .lk{background:linear-gradient(#b48ce0,#5e3580)}
.hc.can::before{content:"";position:absolute;inset:-9px -8px -4px;border-radius:30px;box-shadow:0 0 0 5px #9be07a,0 0 26px 8px rgba(155,224,122,.8);animation:cw-glow .9s ease-in-out infinite alternate;pointer-events:none}
.hc .upb{position:absolute;right:-16px;top:-50px;z-index:5;width:80px;height:80px;background:#1d1712;clip-path:polygon(50.0% 0.0%,57.6% 11.7%,69.1% 3.8%,71.7% 17.6%,85.4% 14.6%,82.4% 28.3%,96.2% 30.9%,88.3% 42.4%,100.0% 50.0%,88.3% 57.6%,96.2% 69.1%,82.4% 71.7%,85.4% 85.4%,71.7% 82.4%,69.1% 96.2%,57.6% 88.3%,50.0% 100.0%,42.4% 88.3%,30.9% 96.2%,28.3% 82.4%,14.6% 85.4%,17.6% 71.7%,3.8% 69.1%,11.7% 57.6%,0.0% 50.0%,11.7% 42.4%,3.8% 30.9%,17.6% 28.3%,14.6% 14.6%,28.3% 17.6%,30.9% 3.8%,42.4% 11.7%);display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:21px;color:#fbf4e4;-webkit-text-stroke:4px #1d1712;paint-order:stroke;animation:cw-upb 1s ease-in-out infinite}   /* 올릴 수 있음: 초록 별 딱지 */
.hc .upb::before{content:"";position:absolute;inset:6px;background:radial-gradient(circle at 40% 35%,#9ad69f,#3d6745 70%);clip-path:inherit}
.hc .upb span{position:relative}
.hc .upb span.ko{font-size:18px;-webkit-text-stroke:4px #1d1712}
.hc.pop{animation:cardpop .45s cubic-bezier(.3,1.7,.5,1)}
@keyframes cardpop{0%{transform:scale(.92)}50%{transform:scale(1.08) rotate(-2deg)}100%{transform:none}}
:is(#crew,#crewhero) .cspk{position:absolute;z-index:20;width:16px;height:16px;margin:-8px;border-radius:50%;background:#f6d27c;border:3px solid #1d1712;pointer-events:none}

#crew.cw-hold *,#crew.cw-hold *::before,#crew.cw-hold *::after{animation-play-state:paused!important}   /* 영웅 화면에 가려 있는 동안 목록 반짝이 멈춤 */
/* 영웅 화면 */
#crewhero .u-body{padding:2px 24px 24px}
body.tall #crewhero .u-body{padding-bottom:24px}
#crewhero .hf{position:relative;z-index:4;flex:none;display:flex;flex-direction:column;gap:12px;padding:12px 24px 22px;background:linear-gradient(rgba(42,15,15,0),rgba(42,15,15,.94) 26px)}
body.tall #crewhero .hf{padding-bottom:calc(18px + var(--sb)*1px)}
#crewhero .hf .cb{display:flex;align-items:center;gap:12px}
#crewhero .hf .cb .u-bar{flex:1}
#crewhero .hf .nx{height:40px;padding:2px 16px 0;display:flex;align-items:center;gap:6px;border-radius:999px;background:#1d1712;box-shadow:inset 0 0 0 3px #c9a23a;font-family:'Lilita One',sans-serif;font-size:23px;color:#f6d27c;white-space:nowrap}
#crewhero .hf .nx i{font-style:normal;color:#9be07a}
@keyframes cw-spin{to{transform:rotate(360deg)}}
@keyframes cw-bob{0%,100%{transform:translateY(0) scale(1.05,.95)}12%{transform:translateY(-6px) scale(.97,1.04)}50%{transform:translateY(-22px) scale(.98,1.02)}88%{transform:translateY(-4px) scale(1.01,.99)}}
@keyframes cw-shd{0%,100%{transform:scale(1.06);opacity:.5}50%{transform:scale(.8);opacity:.32}}
@keyframes cw-wig{0%,84%,100%{transform:none}87%{transform:rotate(-4deg) scale(1.04,.96)}90%{transform:rotate(3.5deg) scale(.97,1.03)}93%{transform:rotate(-2deg)}96%{transform:rotate(1deg)}}
#crewhero .sf{position:relative;padding:9px;border-radius:34px;background:var(--rf);border:6px solid #1d1712;box-shadow:0 9px 0 #1d1712,inset 0 4px 0 rgba(255,255,255,.3)}
#crewhero .stg{position:relative;height:388px;border-radius:24px;border:5px solid #1d1712;box-shadow:0 0 0 3px #c9a23a;overflow:hidden;background:radial-gradient(ellipse at 50% 70%,var(--g1) 0,var(--g2) 78%);touch-action:pan-y}
#crewhero .stg .cwr{position:absolute;left:50%;top:60%;width:1000px;height:1000px;margin:-500px 0 0 -500px;background:repeating-conic-gradient(var(--ray) 0 7.5deg,transparent 7.5deg 15deg);opacity:.38;animation:cw-spin 48s linear infinite}
#crewhero .stg .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 62%,transparent 36%,rgba(10,5,3,.55) 100%)}
#crewhero .stg .spot{position:absolute;left:50%;bottom:6px;width:420px;height:96px;margin-left:-210px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,246,214,.55) 0,rgba(255,246,214,0) 70%)}
#crewhero .stg .shd{position:absolute;left:50%;bottom:30px;width:210px;height:34px;margin-left:-105px;border-radius:50%;background:#1d1712;animation:cw-shd 2.2s ease-in-out infinite}
#crewhero .stg .bulbs{position:absolute;left:22px;right:22px;height:16px;z-index:4;--g2:13px;background:${bulbs(16, 26)};animation:cw-chase .7s steps(1) infinite}
#crewhero .stg .bulbs.t{top:4px}#crewhero .stg .bulbs.b{bottom:4px}
#crewhero .stg .big{position:absolute;left:0;right:0;bottom:40px;z-index:2;display:flex;justify-content:center;cursor:pointer}
#crewhero .stg .wig{transform-origin:50% 92%;animation:cw-wig 4.2s ease-in-out infinite}
#crewhero .stg .bob{transform-origin:50% 100%;animation:cw-bob 2.2s ease-in-out infinite}
#crewhero .stg .bob>img{display:block;height:300px}
#crewhero .stg.locked .big{filter:brightness(0) opacity(.72)}
#crewhero .stg .tl{position:absolute;left:16px;top:28px;z-index:3;display:flex;flex-direction:column;align-items:flex-start;gap:8px}
#crewhero .stg .lvr{position:absolute;right:14px;top:24px;z-index:3;width:92px;height:92px;border-radius:50%;background:radial-gradient(circle,#fbf4e4 0 54%,#1d1712 55% 59%,transparent 60%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);border:5px solid #1d1712;box-shadow:0 5px 0 #1d1712;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;color:#1d1712;line-height:.85}
#crewhero .stg .lvr small{font-size:14px;letter-spacing:1px}#crewhero .stg .lvr b{font-weight:400;font-size:34px}   /* LV: 금빛 카지노 칩 */
#crewhero .stg .lock{position:absolute;right:20px;top:26px;z-index:3;width:76px;height:76px}
#crewhero .stg .cw-stars{position:absolute;right:8px;top:118px;z-index:3;--sz:32px}
#crewhero .stg .cw-flash{position:absolute;inset:0;z-index:6;background:radial-gradient(circle at 50% 55%,#fff6d0,rgba(246,210,124,.5) 40%,transparent 75%);pointer-events:none;animation:cw-fl .7s ease-out forwards}
@keyframes cw-fl{from{opacity:1}to{opacity:0}}
#crewhero .stg.cw-boost .cwr{animation-duration:3s;opacity:.7}
#crewhero .cw-fly{position:absolute;z-index:7;width:120px;height:120px;margin:-60px 0 0 -60px;pointer-events:none}
#crewhero .cw-fly svg{width:100%;height:100%;filter:drop-shadow(0 0 14px #f6d27c)}
#crewhero .hf .cw-rule{font-size:19px;line-height:1.3;color:#e9cfb4;text-align:center}
#crewhero .hf .cw-rule b{font-weight:400;color:#f6d27c}
/* 시너지 짝 */
#crewhero .cw-syn{margin-top:22px}
#crewhero .cw-syn .skh{display:flex;align-items:center;gap:10px}
#crewhero .cw-syn .skh b{font-weight:400;font-size:28px;flex:1;color:#f6d27c;-webkit-text-stroke:5px #1d1712;paint-order:stroke}
#crewhero .cw-syn .cw-pl{display:flex;flex-wrap:wrap;gap:16px;margin-top:12px}
#crewhero .cw-syn .cw-p{display:flex;align-items:center;gap:12px;padding:6px 18px 6px 6px;border-radius:999px;background:#efe3cc;border:4px solid #1d1712;box-shadow:0 4px 0 #0e0806;color:#1d1712;cursor:pointer}
#crewhero .cw-syn .cw-p:active{transform:translateY(3px)}
#crewhero .cw-syn .cw-p i{position:relative;width:72px;height:72px;flex:none;border-radius:50%;background:var(--rf);border:4px solid #1d1712;overflow:hidden}
#crewhero .cw-syn .cw-p img{position:absolute;left:6%;bottom:-4%;width:88%;height:96%;object-fit:contain;object-position:50% 100%}
#crewhero .cw-syn .cw-p.locked img{filter:brightness(0) opacity(.6)}
#crewhero .cw-syn .cw-p span{font-family:'Lilita One',sans-serif;font-size:24px;white-space:nowrap}
#crewhero .cw-syn .cw-p span.ko{font-size:25px}
#crewhero .cw-syn small{display:block;margin-top:12px;font-size:19px;line-height:1.35;color:#e6dcc0}#crewhero .cw-syn small b{font-weight:400;color:#f6d27c}
#crewhero .stg .nav{position:absolute;top:50%;z-index:5;width:66px;height:66px;margin-top:-33px;border-radius:50%;background:#fbf4e4;border:5px solid #1d1712;box-shadow:0 5px 0 #1d1712;display:flex;align-items:center;justify-content:center;cursor:pointer}
#crewhero .stg .nav svg{width:34px;height:34px}#crewhero .stg .nav.p{left:12px}#crewhero .stg .nav.n{right:12px}#crewhero .stg .nav.n svg{transform:scaleX(-1)}
#crewhero .stg .nav::after{content:"";position:absolute;inset:-18px}
#crewhero .stg .nav:active{transform:translateY(4px);box-shadow:0 1px 0 #1d1712}
#crewhero .stg .pg{position:absolute;left:50%;bottom:26px;z-index:3;transform:translateX(-50%);height:32px;padding:1px 16px 0;border-radius:999px;background:#1d1712;box-shadow:inset 0 0 0 2px #c9a23a;color:#f6d27c;font-family:'Lilita One',sans-serif;font-size:18px;letter-spacing:1px;display:flex;align-items:center}
#crewhero .hn{position:relative;text-align:center;margin:24px 0 16px;padding:12px 60px 14px;border-radius:20px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);box-shadow:inset 0 0 0 3px #c9a23a,inset 0 0 0 7px #1d1712,0 6px 0 #0e0806;font-family:'Lilita One',sans-serif;font-size:52px;line-height:1.05;color:#f6d27c;-webkit-text-stroke:8px #1d1712;paint-order:stroke;text-shadow:0 5px 0 #0e0806;white-space:nowrap}   /* 이름판: 금테 + 양옆 별 */
#crewhero .hn .hst{position:absolute;top:50%;width:36px;height:36px;margin-top:-18px;filter:drop-shadow(0 2px 0 #0e0806);animation:cw-tw 1.6s ease-in-out infinite alternate}
#crewhero .hn .hst.l{left:16px}#crewhero .hn .hst.r{right:16px;animation-delay:-.8s}
@keyframes cw-tw{from{transform:scale(.8) rotate(-10deg)}to{transform:scale(1.05) rotate(10deg)}}
#crewhero .hn.ko{font-size:52px;-webkit-text-stroke:7px #1d1712}
#crewhero .hn.sm{font-size:42px}
#crewhero .hs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px}
#crewhero .hs .st{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 6px 10px;border-radius:20px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 80%);border:5px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a,0 6px 0 #0e0806;color:#f6d27c}   /* 스탯: 금테 검은 판 */
#crewhero .hs svg{width:50px;height:50px;padding:5px;border-radius:50%;background:#fbf4e4;box-shadow:0 0 0 3px #1d1712,0 0 0 6px #c9a23a;margin-bottom:6px}
#crewhero .hs span{font-size:19px;color:#e9cfb4;white-space:nowrap}
#crewhero .hs b{font-family:'Lilita One',sans-serif;font-weight:400;font-size:36px;line-height:1.05;display:flex;align-items:baseline;gap:5px}
#crewhero .hs b small{font-size:19px;color:#9be07a}#crewhero .hs b small.u{color:#bfa98f}#crewhero .hs b small.u.ko{font-size:18px}
#crewhero .sk,#crewhero .cw-syn{padding:20px 20px 22px;border-radius:24px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);color:#fbf4e4;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 7px 0 #0e0806}   /* 스킬·시너지: 초록 펠트 + 금테 */
#crewhero .sk .skh{display:flex;align-items:center;gap:10px}
#crewhero .sk .skn{font-family:'Lilita One',sans-serif;font-size:32px;color:#f6d27c;-webkit-text-stroke:5px #1d1712;paint-order:stroke;line-height:1.1;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#crewhero .sk .skn.ko{font-size:31px}
#crewhero .cw-awake{display:flex;align-items:center;gap:12px;margin-top:12px;padding:10px 13px;border:2px solid #e2b464;border-radius:14px;background:#20332a;color:#fff7db;font-size:22px;line-height:1.15}
#crewhero .cw-awake b{font-weight:400;color:#ffdb76;flex:none}
#crewhero .sk .skd{margin-top:6px;font-size:22px;line-height:1.35;color:#e6dcc0}

/* 스킬 미리보기 경기장: 위는 벽(전구), 아래는 초록 펠트 */
#crewhero .cw-demo{display:flex;gap:10px;margin:13px 0 5px}
#crewhero .cw-demo button{flex:1;min-width:0;display:flex;justify-content:center;align-items:center;gap:12px;min-height:78px;border:4px solid #1d1712;border-radius:19px;font:27px 'Lilita One',Jua,sans-serif;background:linear-gradient(#fff5d1,#e8bd7a);color:#381e14;box-shadow:inset 0 -5px #ab7340,0 4px #241c15;touch-action:manipulation;cursor:pointer}
#crewhero .cw-demo button.ko,#crewhero .cw-play.ko{font-family:Jua,sans-serif}
#crewhero .cw-demo button::before{content:"";border:11px solid transparent;border-right:0;border-left:17px solid currentColor;pointer-events:none}
#crewhero .cw-demo button[data-demo=ultimate]{background:linear-gradient(#ffe980,#f89932)}
#crewhero .cw-demo button:active,#crewhero .cw-demo .playing{background:#62dbb8;box-shadow:inset 0 5px #409f83;transform:translateY(3px)}
#crewhero .cw-play{position:absolute;left:10px;top:31px;max-width:96%;font:24px 'Lilita One',Jua,sans-serif;color:#fff0b7;border:3px solid #c9984f;padding:5px 13px;background:#2d191b;border-radius:16px;pointer-events:none;white-space:nowrap}
#crewhero .ar{position:relative;height:300px;margin-top:14px;border-radius:18px;border:5px solid #1d1712;overflow:hidden;
  background:repeating-linear-gradient(90deg,rgba(0,0,0,.12) 0 3px,transparent 3px 40px) 0 0/100% 118px no-repeat,linear-gradient(#3a1414 0,#5c2420 112px,#1d1712 112px,#1d1712 120px,#5f9466 120px,#4b7a52 190px,#3d6745 100%)}
#crewhero .ar::before{content:"";position:absolute;left:12px;right:12px;top:6px;height:14px;--g2:12px;background:${bulbs(14, 24)};animation:cw-chase .8s steps(1) infinite}
#crewhero .ar::after{content:"";position:absolute;left:0;right:0;top:120px;bottom:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.06) 0 2px,transparent 2px 9px)}
#crewhero .ai{position:absolute;inset:0;z-index:1}
#crewhero .fxl{position:absolute;inset:0;z-index:600;pointer-events:none}
#crewhero .ah,#crewhero .en{position:absolute;width:0;height:0}
#crewhero .ah .ahi{position:absolute;left:0;bottom:0;transform:translateX(-50%)}
#crewhero .ah .ahi>img{display:block;height:140px}
#crewhero .ah.sil .ahi{filter:brightness(0) opacity(.8)}
#crewhero .ar .esh{position:absolute;left:-42px;top:-10px;width:84px;height:18px;border-radius:50%;background:rgba(29,23,18,.35)}
#crewhero .en .ei{position:absolute;left:-42px;bottom:0;width:84px;height:92px;transform-origin:50% 100%}
#crewhero .en.cu .ei{filter:drop-shadow(0 0 5px #9be07a) drop-shadow(0 0 3px #9be07a)}
@keyframes cx-wob{from{transform:rotate(-3deg) scale(1,1)}to{transform:rotate(3deg) scale(1.03,.97)}}
#crewhero .pips{position:absolute;left:14px;top:30px;z-index:5;display:flex;gap:6px;padding:5px 8px;border-radius:999px;background:rgba(29,23,18,.7)}
#crewhero .pips i{width:16px;height:16px;border-radius:50%;background:#5a4a3a;border:3px solid #1d1712;transition:background .15s}
#crewhero .pips i.on{background:#f6d27c}#crewhero .pips i.st.on{background:#fff6d0;box-shadow:0 0 10px #f6d27c}
#crewhero .stn{position:absolute;left:-30px;top:-118px;width:60px;height:60px;transform:scaleY(.4)}
#crewhero .stn>div{width:100%;height:100%;animation:cw-spin .55s linear infinite}
#crewhero .stn svg{position:absolute;width:20px;height:20px}

/* 효과 (fx.js 와 같은 모양, 이 화면 전용) */
.cx{position:absolute;pointer-events:none}
.cx-p{left:0;top:0;width:0;height:0}
.cx-p>svg{position:absolute;left:0;top:0;transform:translate(-50%,-50%);overflow:visible}
.cx-p.pill::before,.cx-p.drop::before{content:"";position:absolute;left:-14px;top:-7px;width:28px;height:14px;border-radius:999px;background:var(--c);border:3px solid #1d1712;box-sizing:border-box;box-shadow:-11px 0 0 -2px var(--t),-20px 0 0 -4px var(--t)}
.cx-p.drop::before{left:-13px;top:-9px;width:26px;height:18px;border-radius:50% 70% 70% 50%}
.cx-p.grape::before{content:"";position:absolute;left:-10px;top:-10px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#c9a6ee 0 22%,#8a5cc8 48%,#5e3580);border:3px solid #1d1712;box-sizing:border-box}
.cx-p.ball::before{content:"";position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 34% 32%,#8a7f70 0 14%,#2a2420 45%);border:3px solid #1d1712;box-sizing:border-box;box-shadow:0 0 0 4px rgba(255,138,58,.45),0 0 16px 4px rgba(255,138,58,.5)}
.cx-p.gw::before{content:"";position:absolute;left:-46px;top:-12px;width:92px;height:24px;border-radius:50%;border:5px solid #1d1712;background:rgba(246,210,124,.75);box-sizing:border-box}
.cx-p.star>svg{filter:drop-shadow(0 0 8px #f6d27c)}
.cx-p.skl>svg{filter:drop-shadow(0 0 6px #9be07a)}
.cx-mz{width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;background:radial-gradient(circle,#fff 0 25%,var(--c,#f6d27c) 45%,transparent 70%);animation:cx-boom .18s ease-out forwards}
.cx-hs{width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:conic-gradient(#fff 0 7deg,transparent 7deg 45deg,#fff 45deg 52deg,transparent 52deg 90deg,#fff 90deg 97deg,transparent 97deg 135deg,#fff 135deg 142deg,transparent 142deg 180deg,#fff 180deg 187deg,transparent 187deg 225deg,#fff 225deg 232deg,transparent 232deg 270deg,#fff 270deg 277deg,transparent 277deg 315deg,#fff 315deg 322deg,transparent 322deg);-webkit-mask:radial-gradient(circle,transparent 28%,#000 32%);mask:radial-gradient(circle,transparent 28%,#000 32%);animation:cx-boom .24s ease-out forwards}
.cx-sw{height:20px;margin-top:-10px;border-radius:50%;border:5px solid #1d1712;background:rgba(246,210,124,.7);box-sizing:border-box;animation:cx-sw .38s ease-out forwards}
@keyframes cx-sw{from{transform:scaleX(.2);opacity:1}to{transform:scaleX(1.3);opacity:0}}
.cx-boom{border-radius:50%;background:radial-gradient(circle,#fff6d0 0 18%,#f6c04a 30%,#e0682a 55%,rgba(176,61,44,0) 70%);animation:cx-boom .48s ease-out forwards}
@keyframes cx-boom{from{transform:scale(.2);opacity:1}to{transform:scale(1.25);opacity:0}}
.cx-ring{border-radius:50%;border:9px solid var(--c);box-sizing:border-box;box-shadow:0 0 0 3px #1d1712,inset 0 0 0 3px #1d1712;animation:cx-ring .52s ease-out forwards}
@keyframes cx-ring{from{transform:scale(.15);opacity:1}70%{opacity:1}to{transform:scale(1);opacity:0}}
.cx-pud{border-radius:50%;background:radial-gradient(ellipse,rgba(222,200,40,.9),rgba(160,190,40,.6) 60%,rgba(160,190,40,0) 72%);transform:scaleY(.4);animation:cx-pud var(--t,2s) ease-in forwards}
@keyframes cx-pud{0%{opacity:0}10%{opacity:1}80%{opacity:1}100%{opacity:0}}
.cx-beam{left:0;top:0;height:var(--w);margin-top:calc(var(--w) / -2);transform-origin:0 50%;border-radius:999px;border:3px solid #1d1712;box-sizing:content-box;background:linear-gradient(#fff,var(--c) 40%,var(--c) 60%,#fff);box-shadow:0 0 16px var(--c)}
.cx-flash{width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,255,255,0) 65%);animation:cx-boom .42s ease-out forwards}
.cx-spark{width:22px;height:22px;margin:-11px 0 0 -11px;animation:cx-spark .7s ease-out forwards}
.cx-spark::before,.cx-spark::after{content:"";position:absolute;left:9px;top:0;width:4px;height:22px;background:var(--c,#f6d27c);border-radius:3px}
.cx-spark::after{transform:rotate(90deg)}
@keyframes cx-spark{from{transform:scale(.2) rotate(0);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1) rotate(90deg);opacity:0}}
.cx-dust{width:130px;height:40px;margin:-20px 0 0 -65px;border-radius:50%;background:radial-gradient(ellipse,rgba(251,244,228,.95),rgba(251,244,228,0) 70%);animation:cx-boom .45s ease-out forwards}
.cx-puff{width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);border-radius:50%;background:#fbf4e4;border:4px solid #1d1712;animation:cx-puff .5s ease-out forwards}
@keyframes cx-puff{0%{transform:translate(0,0) scale(.3);opacity:1}60%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}
.cx-slash{width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);border-radius:50%;border-right:36px solid #fff6d0;border-top:14px solid transparent;border-bottom:14px solid transparent;filter:drop-shadow(0 0 2px #1d1712) drop-shadow(0 0 1px #1d1712) drop-shadow(0 0 10px #f6d27c);animation:cx-slash .34s ease-out forwards}
@keyframes cx-slash{from{transform:rotate(-80deg) scale(.7);opacity:1}70%{opacity:1}to{transform:rotate(50deg) scale(1.05);opacity:0}}
.cx-num{transform:translate(-50%,0);font-family:'Lilita One',sans-serif;font-size:30px;letter-spacing:1px;color:#fbf4e4;-webkit-text-stroke:6px #1d1712;paint-order:stroke;white-space:nowrap;animation:cx-num .75s ease-out forwards;z-index:6}
.cx-num.crit{font-size:40px;color:#f6d27c}.cx-num.crit::after{content:'!'}
.cx-num.huge{font-size:58px;color:#ff8a5a;-webkit-text-stroke:7px #1d1712}
.cx-num.tick{font-size:22px;color:#e8e070;-webkit-text-stroke:5px #1d1712}
.cx-num.cu{color:#b6f09a}
@keyframes cx-num{0%{transform:translate(-50%,0) scale(.6);opacity:1}30%{transform:translate(-50%,-24px) scale(1.15)}100%{transform:translate(-50%,-60px);opacity:0}}
.cx-lab{transform:translate(-50%,-100%);font-family:'Lilita One',sans-serif;font-size:20px;letter-spacing:1px;line-height:1;color:var(--c,#f6d27c);background:#1d1712;padding:6px 12px 5px;border-radius:999px;white-space:nowrap;animation:cx-up 1s ease-out forwards;z-index:3}
@keyframes cx-up{0%{transform:translate(-50%,-60%) scale(.6);opacity:0}15%{transform:translate(-50%,-100%) scale(1.1);opacity:1}75%{opacity:1}100%{transform:translate(-50%,-150%);opacity:0}}
.cx-pow{width:0;height:0;z-index:4;animation:cx-pow .66s cubic-bezier(.2,1.4,.4,1) forwards}
.cx-pow i,.cx-pow s{position:absolute;left:50%;top:50%;width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);clip-path:polygon(50% 0,61% 22%,85% 9%,78% 35%,100% 42%,80% 58%,93% 82%,66% 76%,55% 100%,44% 78%,18% 92%,24% 66%,0 55%,20% 41%,8% 16%,34% 24%)}
.cx-pow i{background:#1d1712;transform:scale(1.14)}
.cx-pow s{background:var(--c)}
.cx-pow b{position:absolute;left:50%;top:50%;transform:translate(-50%,-52%) rotate(var(--r));font-family:'Lilita One',sans-serif;font-weight:400;font-size:var(--f);line-height:1;white-space:nowrap;color:#fbf4e4;-webkit-text-stroke:calc(var(--f) / 5) #1d1712;paint-order:stroke;text-shadow:0 3px 0 #1d1712}
@keyframes cx-pow{0%{transform:scale(.1) rotate(calc(var(--r) * -2));opacity:1}22%{transform:scale(1.22) rotate(var(--r))}38%{transform:scale(1) rotate(var(--r))}78%{transform:scale(1) rotate(var(--r));opacity:1}100%{transform:scale(1.1) translateY(-14px) rotate(var(--r));opacity:0}}
/* 영웅별 고유 기술 미리보기 */
#crewhero .en.cx-slw .ei{filter:drop-shadow(0 0 6px #8cd8ff) drop-shadow(0 0 2px #8cd8ff)}
#crewhero .en.cx-slw img{animation-duration:2.4s}
#crewhero .en.cx-wine .ei{filter:drop-shadow(0 0 7px #b05ad8) drop-shadow(0 0 2px #b05ad8)}
#crewhero .en.cx-link .ei{filter:drop-shadow(0 0 7px #ff6f86) drop-shadow(0 0 2px #ff6f86)}
#crewhero .en.cx-burn .ei{filter:drop-shadow(0 0 8px #ff8a3a) drop-shadow(0 0 3px #ffb14a)}
#crewhero .en.cx-dance img{animation:cx-dance .3s ease-in-out infinite alternate}
@keyframes cx-dance{from{transform:rotate(-14deg) translateY(0)}to{transform:rotate(14deg) translateY(-12px) scale(1.04,.96)}}
#crewhero .ah.cx-pwr .ahi{filter:drop-shadow(0 0 10px #ffd84a) drop-shadow(0 0 4px #fff2a0)}
.cx-skw{position:absolute;left:-34px;top:-66px;width:66px;height:5px;z-index:2;background:#e9cfa0;border:2px solid #1d1712;border-radius:3px;transform:rotate(-12deg)}
.cx-skw i{position:absolute;top:-8px;width:17px;height:15px;margin-left:-8px;border-radius:50%;background:radial-gradient(circle,#d8443a 0 22%,#7a9a3e 32%,#4f6e2a);border:2.5px solid #1d1712;box-sizing:border-box}
.cx-bub{position:absolute;left:-12px;top:-16px;width:108px;height:108px;z-index:3;border-radius:50%;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.95) 0 7%,rgba(255,255,255,0) 13%),radial-gradient(circle,rgba(140,216,255,.1) 56%,rgba(140,216,255,.55) 70%,rgba(225,247,255,.95) 74%,rgba(140,216,255,0) 79%);animation:cx-bub 1.5s ease-in-out forwards}
@keyframes cx-bub{0%{transform:scale(.2);opacity:0}15%{transform:scale(1.1);opacity:1}30%{transform:scale(1)}65%{transform:scale(1.05,.95)}100%{transform:scale(1.12)}}
.cx-tnt{position:absolute;left:54px;top:-2px;z-index:2;transform:rotate(16deg)}
.cx-tnt::after{content:"";position:absolute;left:12px;top:-8px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,#fff 0 25%,#ffb14a 45%,transparent 70%);animation:cx-fz .12s steps(2) infinite}
@keyframes cx-fz{from{transform:scale(.7)}to{transform:scale(1.4)}}
.cx-tnt b{position:absolute;left:-34px;top:-30px;font-family:'Lilita One',sans-serif;font-size:30px;color:#ff6a4a;-webkit-text-stroke:6px #1d1712;paint-order:stroke;transform:rotate(-16deg)}
.cx-pud.wine{background:radial-gradient(ellipse,rgba(150,60,170,.85),rgba(110,40,140,.6) 60%,rgba(110,40,140,0) 72%)}
.cx-disco{border-radius:50%;background:repeating-conic-gradient(#e0574a 0 22.5deg,#f6d27c 0 45deg,#5ec8e8 0 67.5deg,#c09ae6 0 90deg);box-shadow:0 0 0 5px #1d1712,0 0 34px 12px rgba(192,154,230,.7);animation:cx-disco 3s linear forwards}
@keyframes cx-disco{0%{transform:scaleY(.34) rotate(0) scale(.2);opacity:0}8%{transform:scaleY(.34) rotate(20deg) scale(1);opacity:.6}88%{opacity:.6}100%{transform:scaleY(.34) rotate(240deg);opacity:0}}
.cx-str{left:0;top:0;height:5px;margin-top:-2.5px;transform-origin:0 50%;border-radius:3px;background:#ff5a74;box-shadow:0 0 0 2px #1d1712,0 0 12px 3px rgba(255,90,116,.7)}
.cx-7{left:0;top:0;width:0;height:0;z-index:5}
.cx-7 b{position:absolute;left:0;top:0;transform:translate(-50%,-62%);font-family:'Lilita One',sans-serif;font-weight:400;font-size:120px;line-height:1;color:#e0574a;-webkit-text-stroke:12px #1d1712;paint-order:stroke;text-shadow:0 6px 0 #1d1712,0 0 30px #f6d27c}
.cx-num.link{color:#ff9aa8}
.cx-tint{left:0;top:0;right:0;bottom:0;background:var(--c);animation:cx-pud 1.4s ease-out forwards}
.cx-drg img{position:absolute;left:0;top:0;height:170px;transform:translate(-50%,-50%) scaleX(var(--fx,1));filter:drop-shadow(0 0 14px #ff8a3a)}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const SC = UI.screen("crew"), list = SC.body;
  const HS = UI.screen("crewhero"), hb = HS.body;                 // crew 다음에 만들어서 그 위에 뜬다
  const foot = document.createElement("div"); foot.className = "hf"; HS.el.appendChild(foot);

  function makeHero(s, h){
    if (window.RIG && DATA.rigs?.rigs){ try { return RIG.make(s.id, h); } catch (e) {} }
    const el = document.createElement("img"); el.src = ART(s); el.alt = "";
    return {el, play(){ el.animate([{transform: "none"}, {transform: "scale(1.12,.88)"}, {transform: "scale(.94,1.06)"}, {transform: "none"}], {duration: 300}); return 120; }, muzzle: () => null, face(){}};
  }

  // ----- 목록 -----
  function card(s, i){
    const r = GR(s), own = SAVE.owns(s.id), lv = SAVE.lv(s.id), max = lv >= SAVE.MAX, can = canAny(s), cards = SAVE.cards(s.id), nm = own ? NM(s) : "???";
    const st = SAVE.star(s.id), need = max ? SAVE.starNeed(s.id) : SAVE.need(s.id);   // MAX 뒤에는 다음 별에 드는 카드
    const lb = L("럭키박스", "LUCKY BOX"), mx = L("최대", "MAX"), lvT = L("레벨", "LV"), up = max ? L("★강화", "★UP!") : L("강화!", "UP!");
    const ft = !own ? `<div class="lk${UI.kf(lb)}">${lb}</div>` : max && st >= SAVE.STAR.max ? `<div class="mx st3${UI.kf(mx)}">${mx}</div>`
      : UI.bar({v: cards, max: need, text: max ? `\u2605 ${cards}/${need}` : `${cards}/${need}`, color: max ? "#e0a83c" : "#6b3f8f", h: 34});
    return `<div class="hc r${r}${own ? "" : " locked"}${can ? " can" : ""}" id="cc_${s.id}" data-hero="${s.id}" style="--rf:${UI.RC[r]};--ray:${RAY[r]}">
      <div class="fr">${r >= 3 ? `<i class="bl"></i>` : ""}
        <div class="cww"><img src="${ARTS(s)}" alt="">${r >= 2 && own ? `<i class="cwg" style="animation-delay:${-(i * .7).toFixed(1)}s"></i>` : ""}
          <span class="ct">${clsTag(s)}</span>${own ? `<span class="tm${SAVE.inTeam(s.id) ? " on" : ""}" data-tm="${s.id}">${SAVE.inTeam(s.id) ? `<svg viewBox="0 0 24 24"><path d="M4 12l5 5 11-11" fill="none" stroke="#fbf4e4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>${L("출전", "IN")}` : L("+ 출전", "+ ADD")}</span>` : ""}${own ? `<span class="lv"><small class="${UI.kf(lvT).trim()}">${lvT}</small>${lv}</span>` : `<svg class="lock"><use href="#i-lock"/></svg>`}${own && (max || st) ? STARS(s.id) : ""}</div>
        <div class="np fit self${UI.kf(nm)}">${nm}</div>
        <div class="ft">${ft}</div></div>${can ? `<span class="upb"><span class="${UI.kf(up).trim()}">${up}</span></span>` : ""}</div>`;
  }
  // 맨 위 출전 명단: 등급 5칸 × 3자리. 그림을 누르면 빼기/보기 창, 빈자리(+)를 누르면 그 등급 줄로 내려간다
  function lineup(){
    const own = SYM.filter(s => SAVE.owns(s.id)).length, T = SAVE.team(), N = SAVE.TEAM_N;
    return `<div class="cw-deck"><div class="dh"><b>${L("출전 명단", "Lineup")}</b><span>${L(`전투에는 등급마다 ${N}명만 나와요`, `Only ${N} heroes per tier fight`)}</span><i>${own}/${SYM.length}</i></div>
      <div class="dg">${RAR.map((g, r) => { const ids = T.filter(id => byId[id] && GR(byId[id]) === r);
        return `<div class="dc r${r}" style="--cc:${UI.RC[r]}">${UI.tag(L(g.ko, g.en), UI.RC[r])}${Array.from({length: N}, (_, k) => { const h = byId[ids[k]];
          return h ? `<span class="da" data-hero="${h.id}"><img src="${ARTS(h)}" alt=""></span>` : `<span class="da e" data-empty="${r}">+</span>`; }).join("")}</div>`; }).join("")}</div>
      <div class="cw-how fit">${L("아래 영웅의 '+ 출전'을 눌러 넣어요 · 여기 영웅을 누르면 뺄 수 있어요", "Tap + ADD on a hero below. Tap a hero here to bench or view it.")}</div></div>`;
  }
  // 목록 카드의 출전 딱지를 누르면 상세를 열지 않고 바로 넣고 뺀다
  function quickTeam(id){
    const on = SAVE.inTeam(id), r = SAVE.setTeam(id, !on);
    if (r === "full") return swapOpen(id);
    if (r === "last"){ UI.hap("error"); UI.toast(L("등급마다 한 명은 출전해야 해요", "Each tier needs at least one hero in the lineup")); return; }
    UI.hap("success"); window.SND?.tone(on ? 440 : 880, .07, "triangle", .12); const y = list.scrollTop; draw(); list.scrollTop = y;
  }
  // 명단 창 둘. tmId = 지금 창이 다루는 영웅
  // 1) 누가 쉴까요: 등급이 꽉 찼는데 넣으려 할 때. 그 등급 출전 영웅 3명 중 하나를 누르면 그 영웅을 빼고 새 영웅을 넣는다
  // 2) 명단 판의 영웅을 눌렀을 때: 대기로 빼기 / 영웅 보기
  let tmId = null;
  const tmChip = h => `<span class="cw-sc r${GR(h)}" style="--cc:${UI.RC[GR(h)]}"><img src="${ARTS(h)}" alt=""></span>`;
  const tmOf = r => SAVE.team().map(x => byId[x]).filter(h => h && GR(h) === r);
  function swapOpen(id){
    const s = byId[id]; tmId = id; UI.hap("light"); window.SND?.tone(620, .05, "triangle", .1);
    UI.panel({color: "#4b7a52", icon: "i-swap", t: L("누가 쉴까요?", "Who sits out?"), body: `<div class="cw-so">
      <div class="lead">${L(`이 등급은 ${SAVE.TEAM_N}명이 다 찼어요.<br>쉴 영웅을 누르면 대신 <span>${NM(s)}</span> 출전!`, `This tier is full.<br>Tap a hero to bench it and put <span>${NM(s)}</span> in.`)}</div>
      <div class="cw-sr">${tmOf(GR(s)).map(h => `<div class="cw-sp" data-cwout="${h.id}">${tmChip(h)}<span class="fit self">${NM(h)}</span>${UI.tag(L("빼기", "BENCH"), "#b03d2c")}</div>`).join("")}</div></div>`});
  }
  function chipOpen(id){
    const h = byId[id], last = tmOf(GR(h)).length <= 1; tmId = id; window.SND?.tone(620, .05, "triangle", .1);
    UI.panel({color: "#4b7a52", icon: "i-crew", t: NM(h), body: `<div class="cw-so"><div class="cw-sr">${tmChip(h)}</div>
      <div class="lead">${last ? L("등급마다 한 명은 출전해야 해요", "Each tier needs at least one hero in the lineup") : L("대기로 빼면 전투에 나오지 않아요", "Benched heroes stay out of battle")}</div>
      <div class="cw-sb">${UI.btn({t: L("대기로 빼기", "Bench"), color: "red", data: 'data-cwact="bench"', off: last})}${UI.btn({t: L("영웅 보기", "View hero"), color: "blue", data: 'data-cwact="view"'})}</div></div>`});
  }
  document.addEventListener("click", e => {
    const o = e.target.closest(".u-pnl [data-cwout]"), a = e.target.closest(".u-pnl [data-cwact]"); if (!o && !a || !tmId) return;
    const id = tmId, h = byId[id];
    if (a && a.dataset.cwact === "view"){ UI.closePanel(); window.SND?.tone(620, .05, "triangle", .1); return openHero(id); }
    if (a){ if (SAVE.setTeam(id, false) !== "ok"){ UI.hap("error"); UI.shake(a); return UI.toast(L("등급마다 한 명은 출전해야 해요", "Each tier needs at least one hero in the lineup")); }
      UI.toast(L("대기로 뺐어요", "Moved to the bench")); }
    else { const out = byId[o.dataset.cwout]; SAVE.setTeam(out.id, false); SAVE.setTeam(id, true); UI.toast(L(`${NM(out)} 대신 ${NM(h)} 출전!`, `${NM(h)} in for ${NM(out)}`)); }
    UI.closePanel(); UI.hap("success"); window.SND?.tone(880, .07, "triangle", .12); redraw();
    const c = hb.querySelector(".cw-team"); if (c) c.outerHTML = teamChip(ORDER[cur]);   // 상세 화면에서 바꿨으면 그 화면의 출전 칩도
  });
  function draw(){
    const own = SYM.filter(s => SAVE.owns(s.id)).length;
    SC.head(L("크루", "Crew"), UI.cur({n: SAVE.chips}));
    list.innerHTML = lineup()+Combos.shelf()
      + RAR.map((g, r) => { const gs = SYM.filter(s => GR(s) === r), set = SAVE.setOf(gs[0].id), pc = Math.round(SAVE.SET * 100);
        const st = set ? L(`세트 보너스 +${pc}%`, `Set bonus +${pc}%`) : L(`다 모으면 피해 +${pc}%`, `Own all: +${pc}% dmg`);
        return `<div class="u-sec r${r}" id="cwsec_${r}" style="--cc:${UI.RC[r]}">${UI.tag(L(g.ko, g.en), UI.RC[r], "lg")}<span class="cnt">${gs.filter(s => SAVE.owns(s.id)).length}/${gs.length}</span><span class="cw-set${set ? " on" : ""}${UI.kf(st)}">${st}</span></div><div class="row">${gs.map((s, i) => card(s, i + r)).join("")}</div>`; }).join("");
  }
  const redraw = () => { const y = list.scrollTop; draw(); list.scrollTop = y; };
  // 홈 위쪽 칩 숫자와 CREW 단추의 배지(지금 올릴 수 있는 영웅 수)
  function home(){
    Combos.applyCostume();
    const n = document.getElementById("chipsN"); if (n) n.textContent = fmt(SAVE.chips);
    const b = document.getElementById("crewBadge"), k = SYM.filter(canAny).length+Combos.pending();
    if (b){ b.textContent = k; b.style.display = k ? "" : "none"; }
    window.EXTRA?.badges(); window.ACH?.home(); window.PROFILE?.home(); window.FLOORS?.home(); window.CHIPS?.home(); window.PASS?.home();
    const sb = document.getElementById("shopBadge"); if (sb) sb.style.display = SAVE.firstBoxReady() || SAVE.pity().left <= 1 ? "" : "none";   // 공짜 첫 상자나 다음 상자 레전더리 확정일 때만 ! (늘 떠 있으면 아무도 안 본다)
  }
  function burst(c, top = "35%"){
    for (let k = 0; k < 12; k++){ const p = document.createElement("i"); p.className = "cspk"; p.style.left = "50%"; p.style.top = top; c.appendChild(p);
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
      p.animate([{transform: "translate(0,0) scale(1)"}, {transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.3)`, opacity: 0}], {duration: 600, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards"});
      setTimeout(() => p.remove(), 650); }
  }
  list.addEventListener("click", e => {
    const combo=e.target.closest("[data-cxm]");
    if(combo){
      const opening=combo.getAttribute("aria-expanded")==="false";
      Combos.handle(combo);
      redraw();
      if(opening) list.scrollTop=list.querySelector(".cxm-shelf").offsetTop-24;
      return;
    }
    const tm = e.target.closest("[data-tm]"); if (tm) return quickTeam(tm.dataset.tm);
    const em = e.target.closest("[data-empty]"); if (em){ document.getElementById("cwsec_" + em.dataset.empty)?.scrollIntoView({behavior: "smooth", block: "start"}); UI.toast(L("넣을 영웅의 '+ 출전'을 누르세요", "Tap '+ ADD' on a hero to put it in")); return; }
    const dk = e.target.closest(".cw-deck [data-hero]"); if (dk) return chipOpen(dk.dataset.hero);
    const c = e.target.closest("[data-hero]"); if (c){ window.SND?.tone(620, .05, "triangle", .1); openHero(c.dataset.hero); } });
  SC.onclose = home;

  // 럭키박스는 box.js 가 따로 그린다: 상자 화면이 닫히면 이쪽을 다시 그린다
  function watchBox(){
    const b = document.getElementById("box"); if (!b || b._cw) return; b._cw = 1;
    new MutationObserver(() => { if (b.classList.contains("on")) return; redraw(); if (HS.el.classList.contains("on")){ refreshHero(); if (!A) startArena(ORDER[cur]); } }).observe(b, {attributes: true, attributeFilter: ["class"]});
  }

  // ----- 영웅 화면 -----
  let cur = 0, big = null, shownOwn = false;
  const IC = {
    dmg: `<svg viewBox="0 0 64 64"><path d="M36 4 L12 36 H29 L24 60 L52 24 H34 Z" fill="#e0a83c" stroke="#1d1712" stroke-width="5" stroke-linejoin="round"/></svg>`,
    spd: `<svg viewBox="0 0 32 32"><circle cx="16" cy="17" r="12" fill="#fbf4e4" stroke="#1d1712" stroke-width="3"/><path d="M16 10 V17 L21 20" stroke="#b03d2c" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M12 3 H20" stroke="#1d1712" stroke-width="3.4" stroke-linecap="round"/></svg>`,
    rng: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#fbf4e4" stroke="#1d1712" stroke-width="5"/><circle cx="32" cy="32" r="16" fill="#b03d2c" stroke="#1d1712" stroke-width="4"/><circle cx="32" cy="32" r="6" fill="#fbf4e4" stroke="#1d1712" stroke-width="3"/></svg>`,
  };
  function openHero(id){
    cur = Math.max(0, ORDER.findIndex(s => s.id === id));
    renderHero(0); HS.open(); SC.el.classList.add("cw-hold");
  }
  const VO = (id, v = 1) => window.VOICE?.play(id, {tone: window.SND?.tone, noise: window.SND?.noise, P: window.SND?.play}, v);   // 영웅 목소리 (voices.js)
  function go(d){ cur = (cur + d + ORDER.length) % ORDER.length; window.SND?.tone(560 + d * 60, .05, "triangle", .1); renderHero(d); hb.scrollTop = 0; VO(ORDER[cur].id, .6); }
  function renderHero(dir){
    stopArena();
    const s = ORDER[cur], r = GR(s), own = SAVE.owns(s.id), a = s.attack, nm = own ? NM(s) : "???", skn = a.name ? L(a.name, a.name_en) : L(...SKN[a.kind]);
    shownOwn = own;
    HS.head(L("크루", "Crew"), UI.cur({n: SAVE.chips}));
    hb.innerHTML = `<div class="sf" style="--rf:${UI.RC[r]};--ray:${own ? RAY[r] : "#8a8478"};--g1:${own ? GRD[r][0] : "#5a554c"};--g2:${own ? GRD[r][1] : "#1f1c18"}">
      <div class="stg${own ? "" : " locked"}"><i class="cwr"></i><i class="vig"></i><i class="spot"></i><i class="shd"></i><i class="bulbs t"></i><i class="bulbs b"></i>
        <div class="big"><div class="wig"><div class="bob"></div></div></div>
        <div class="tl">${UI.tag(L(RAR[r].ko, RAR[r].en), UI.RC[r], "lg")}${clsTag(s)}${own ? teamChip(s) : ""}</div>
        ${own ? `<div class="lvr"><small class="${UI.kf(L("레벨", "LV")).trim()}">${L("레벨", "LV")}</small><b>${SAVE.lv(s.id)}</b></div>${STARS(s.id)}` : `<svg class="lock"><use href="#i-lock"/></svg>`}
        <div class="nav p" data-nav="-1"><svg><use href="#i-back"/></svg></div><div class="nav n" data-nav="1"><svg><use href="#i-back"/></svg></div>
        <div class="pg">${cur + 1} / ${ORDER.length}</div></div></div>
      <div class="hn${UI.kf(nm)}${nm.length > 12 ? " sm" : ""}"><svg class="hst l"><use href="#u-star"/></svg>${nm}<svg class="hst r"><use href="#u-star"/></svg></div>
      <div class="hs"></div>
      ${own?Mastery.entry(s.id):""}
      <div class="u-card sk"><div class="skh"><span class="skn${UI.kf(skn)}">${skn}</span>${UI.tag(L("스킬", "SKILL"), CLS[s.class][2])}</div>
        <div class="skd">${L(a.desc, a.desc_en)}</div>
        <div class="cw-awake${UI.kf(Awakening.trait(s.id))}"><b>${L(`각성 · 공격 ${Awakening.goal}회`,`Awaken · ${Awakening.goal} attacks`)}</b>${Awakening.trait(s.id)}</div>
        <div class="ar"><div class="ai"></div></div>
        <div class="cw-demo" data-hero="${s.id}">${demoButtons(s)}</div></div>${synergy(s)}`;
    if(own) GrowthAura.paint(hb.querySelector(".stg"),s.id);
    const replay = own && window.Victory && window.RIG && Victory.ids.includes(s.id);
    big = replay ? Victory.make(s.id,280) : makeHero(s,300);
    if(own)Costume.dress(s.id,big);
    hb.querySelector(".bob").appendChild(big.el);
    if(replay){
      const rig = big;
      hb.querySelector(".stg").appendChild(Victory.button(L("승리 포즈","Victory"),()=>{
        if(swiped || rig!==big)return;
        Victory.play(s.id,rig);VO(s.id,.72);
      }));
    }
    if (dir) hb.querySelector(".big").animate([{transform: `translateX(${dir * 300}px) rotate(${dir * 12}deg)`, opacity: 0}, {transform: "none", opacity: 1}], {duration: 320, easing: "cubic-bezier(.3,1.35,.5,1)"});
    stats(); footer(); startArena(s);
  }
  // 출전 명단: 전투에는 등급마다 3명까지만 나온다. 누르면 넣고 뺀다
  function teamChip(s){ const on = SAVE.inTeam(s.id); return `<div class="cw-team${on ? " on" : ""}" data-team="1"><svg viewBox="0 0 24 24"><path d="${on ? "M4 12l5 5 11-11" : "M12 4v16M4 12h16"}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>${on ? L("출전 중", "IN LINEUP") : L("대기 중", "BENCHED")}</div>`; }
  function teamTap(){
    const s = ORDER[cur], on = SAVE.inTeam(s.id), r = SAVE.setTeam(s.id, !on);
    if (r === "full") return swapOpen(s.id);
    if (r === "last"){ UI.hap("error"); UI.toast(L("등급마다 한 명은 출전해야 해요", "Each tier needs at least one hero in the lineup")); return; }
    UI.hap("success"); window.SND?.tone(on ? 440 : 880, .07, "triangle", .12);
    const c = hb.querySelector(".cw-team"); if (c) c.outerHTML = teamChip(s);
    UI.toast(on ? L("대기로 뺐어요", "Moved to the bench") : L("출전 명단에 넣었어요", "Added to the lineup")); draw();
  }
  function refreshHero(burst=""){
    const s = ORDER[cur]; if (SAVE.owns(s.id) !== shownOwn) return renderHero(0);
    HS.head(L("크루", "Crew"), UI.cur({n: SAVE.chips})); stats(); footer();
    if(shownOwn) GrowthAura.paint(hb.querySelector(".stg"),s.id,0,0,burst);
    const b = hb.querySelector(".lvr b"); if (b) b.textContent = SAVE.lv(s.id);
    const sr = hb.querySelector(".stg .cw-stars"); if (sr) sr.outerHTML = STARS(s.id);
  }
  // 시너지 짝 (data 의 synergy): 전투에서 짝과 함께 판 위에 있으면 둘 다 피해 +12%. 누르면 그 영웅으로
  function synergy(s){
    const ids = (s.synergy || []).filter(id => byId[id]); if (!ids.length) return "";   // 아직 그림이 없어 빠진 영웅은 건너뛴다
    const ps = ids.map(id => { const p = byId[id]; if (!p) return ""; const own = SAVE.owns(id), nm = own ? NM(p) + (id === s.id ? " \u00d72" : "") : "???";
      return `<div class="cw-p${own ? "" : " locked"}" data-go="${id}" style="--rf:${UI.RC[GR(p)]}"><i><img src="${ARTS(p)}" alt=""></i><span class="${UI.kf(nm).trim()}">${nm}</span></div>`; }).join("");
    return `<div class="u-card cw-syn"><div class="skh"><b>${L("시너지 짝", "Synergy partners")}</b>${UI.tag(L("시너지", "SYNERGY"), "#e0a83c")}</div><div class="cw-pl">${ps}</div>
      <small>${L("짝과 함께 판 위에 있으면 <b>둘 다 피해 +12%</b>. 둘 다 출전 명단에 넣어야 만나요.", "On the board together, <b>both deal +12% damage</b>. Put both in your lineup so they can meet.")}</small></div>`;
  }
  function stats(){
    const s = ORDER[cur], a = s.attack, own = SAVE.owns(s.id), max = SAVE.lv(s.id) >= SAVE.MAX && SAVE.star(s.id) >= SAVE.STAR.max, u = L("칸", "tiles");
    hb.querySelector(".hs").innerHTML = [
      [IC.dmg, L("피해", "Damage"), fmtD(a.dmg * SAVE.mul(s.id)), own && !max ? `<small>+${fmtD(a.dmg * (SAVE.lv(s.id) >= SAVE.MAX ? SAVE.STAR.per : SAVE.PER.lv))}</small>` : ""],
      [IC.spd, L("초당 공격", "Attacks/s"), fmtD(a.rate), ""],
      [IC.rng, L("사거리", "Range"), fmtD(a.range), `<small class="u${UI.kf(u)}">${u}</small>`],
    ].map(([ic, t, v, x]) => `<div class="st">${ic}<span>${t}</span><b>${v}${x}</b></div>`).join("");
  }
  function footer(){
    const s = ORDER[cur], r = GR(s), own = SAVE.owns(s.id), lv = SAVE.lv(s.id), max = lv >= SAVE.MAX, cards = SAVE.cards(s.id), need = SAVE.need(s.id), more = need - cards;
    const lvl = L("레벨", "Lv"), bar = own && !max ? `<div class="cb"><span class="nx${UI.kf(lvl)}">${lvl} ${lv} <i>&#9656; ${lv + 1}</i></span>${UI.bar({v: cards, max: need, text: L(`카드 ${cards}/${need}`, `Cards ${cards}/${need}`), color: "#6b3f8f", h: 40})}</div>` : "";
    if (own && max) return starFoot(s);
    const gn = own ? shared(r) : "";
    const btn = !own ? UI.btn({t: L("럭키박스", "LUCKY BOX"), sub: L("럭키박스에서 얻어요", "Find it in a Lucky Box"), color: "purple", data: "data-box=1", sheen: true, sc: "#fbf4e4"})
      : more > 0 ? UI.btn({t: L("카드 부족", "Need cards"), sub: L(`카드 ${more}장 더 · 럭키박스 열기`, `${more} more card${more > 1 ? "s" : ""} · open a Lucky Box`), color: "purple", data: "data-box=1", sc: "#fbf4e4"})   // 누르면 럭키박스로
      : UI.btn({t: L("레벨 업", "LEVEL UP"), color: "green", price: SAVE.cost(s.id, r), data: "data-up=1", off: !SAVE.canUp(s.id, r), sheen: SAVE.canUp(s.id, r)});
    foot.innerHTML = gn + bar + btn;
  }
  // 유니크·레전더리: 겹친 카드는 등급 공용 (save.js SAVE.gcard). 카드 수에 이미 들어 있다
  const shared = r => r < 3 ? "" : `<div class="cw-rule">${L(`${r === 4 ? "레전더리" : "유니크"} 공용 카드 <b>${SAVE.gcard(r)}장</b> 포함 · 같은 등급 누구에게나 써요`, `Includes <b>${SAVE.gcard(r)}</b> shared ${r === 4 ? "Legendary" : "Unique"} card${SAVE.gcard(r) === 1 ? "" : "s"}`)}</div>`;
  // Lv.10 뒤: 겹친 카드로 별 올리기 (카드 수는 등급마다 다름, 별마다 피해 +25%)
  function starFoot(s){
    const st = SAVE.star(s.id), top = st >= SAVE.STAR.max, cards = SAVE.cards(s.id), need = SAVE.starNeed(s.id), more = need - cards, c = SAVE.STAR.cost[GR(s)], pc = Math.round(SAVE.STAR.per * 100);
    const rule = `<div class="cw-rule">${L(`레벨 10 뒤엔 겹친 카드로 <b>별</b>을 올려요 · 카드 ${c.join(" / ")}장 · 별마다 <b>피해 +${pc}%</b>`, `After Lv.10, repeat cards buy <b>stars</b> · ${c.join(" / ")} · <b>+${pc}% dmg</b> each`)}</div>`;
    const bar = top ? "" : `<div class="cb"><span class="nx">\u2605${st} <i>&#9656; \u2605${st + 1}</i></span>${UI.bar({v: cards, max: need, text: L(`카드 ${cards}/${need}`, `Cards ${cards}/${need}`), color: "#e0a83c", h: 40})}</div>`;
    const btn = top ? UI.btn({t: L("최대", "MAX"), sub: L("최고 레벨 · 별 3개 모두!", "Top level · all 3 stars!"), color: "gold"})
      : more > 0 ? UI.btn({t: L("카드 부족", "Need cards"), sub: L(`카드 ${more}장 더면 별 +1 · 럭키박스 열기`, `${more} more for a star · open a Lucky Box`), color: "purple", data: "data-box=1", sc: "#fbf4e4"})   // 누르면 럭키박스로
      : UI.btn({t: L("별 올리기", "STAR UP"), sub: L(`카드 ${need}장 · 피해 +${pc}%`, `${need} cards · +${pc}% damage`), color: "gold", data: "data-star=1", sheen: true});
    foot.innerHTML = (top ? "" : shared(GR(s)) + rule) + bar + btn;
  }
  // 별 올리기 축하: 큰 별이 무대 가운데서 튀어 올라 별 자리로 날아가 박히고, 무대가 번쩍 + 햇살이 빨라진다
  function starFx(s){
    const stg = hb.querySelector(".stg"), k = SAVE.star(s.id) - 1, slot = stg.querySelectorAll(".cw-stars svg")[k];
    const sr = stg.getBoundingClientRect(), sc = stg.offsetWidth / sr.width;
    const fl = document.createElement("i"); fl.className = "cw-flash"; stg.appendChild(fl); setTimeout(() => fl.remove(), 720);
    stg.classList.add("cw-boost"); setTimeout(() => stg.classList.remove("cw-boost"), 1600);
    const f = document.createElement("div"); f.className = "cw-fly"; f.innerHTML = `<svg><use href="#u-star"/></svg>`; f.style.left = "50%"; f.style.top = "52%"; stg.appendChild(f);
    let to = "translate(0,-40px)";
    if (slot){ const r = slot.getBoundingClientRect(); to = `translate(${((r.left + r.width / 2 - sr.left) * sc - stg.offsetWidth / 2).toFixed(0)}px,${((r.top + r.height / 2 - sr.top) * sc - stg.offsetHeight * .52).toFixed(0)}px)`; slot.style.visibility = "hidden"; }
    f.animate([{transform: "scale(.1) rotate(-200deg)", opacity: 0}, {transform: "scale(1.6) rotate(0)", opacity: 1, offset: .35}, {transform: "scale(1.4) rotate(0)", offset: .6}, {transform: `${to} scale(.27) rotate(360deg)`}],
      {duration: 1100, easing: "cubic-bezier(.4,0,.3,1)", fill: "forwards"});
    setTimeout(() => { f.remove(); if (slot){ slot.style.visibility = ""; slot.animate([{transform: "scale(2.2)"}, {transform: "scale(1)"}], {duration: 380, easing: "cubic-bezier(.3,1.7,.5,1)"}); }
      burst(stg, "20%"); window.SND?.tone(1320, .12, "triangle", .12); UI.hap("success"); }, 1100);
    burst(stg, "55%"); setTimeout(() => burst(stg, "45%"), 180); big?.play("attack"); gotK(stg, L("별 올리기!", "STAR UP!"));
    window.SND?.arp(523, [0, 4, 7, 12, 16, 19, 24], .07, "square", .1);
  }
  foot.addEventListener("click", e => {
    if (e.target.closest("[data-box]")){ stopArena(); window.BOX?.open(); watchBox(); return; }   // 상자 화면에 가려진 동안은 기술 미리보기를 멈춘다 (닫히면 watchBox 가 다시 켠다)
    const sb = e.target.closest("[data-star]");
    if (sb){ const s = ORDER[cur]; if (!SAVE.starUp(s.id)){ UI.shake(sb); UI.hap("error"); return; } UI.hap("heavy"); refreshHero("star"); starFx(s); return; }
    const u = e.target.closest("[data-up]"); if (!u) return;
    const s = ORDER[cur], r = GR(s);
    if (!SAVE.up(s.id, r)){ UI.shake(u); const noCard = SAVE.cards(s.id) < SAVE.need(s.id); UI.toast(noCard ? L("카드가 모자라요", "Not enough cards") : L("칩이 모자라요", "Not enough chips")); return; }
    refreshHero("level");
    const stg = hb.querySelector(".stg"), lvr = stg.querySelector(".lvr");
    lvr?.animate([{transform: "scale(1)"}, {transform: "scale(1.45) rotate(-12deg)"}, {transform: "scale(1)"}], {duration: 450, easing: "cubic-bezier(.3,1.7,.5,1)"});
    burst(stg, "55%"); big?.play("attack"); gotK(stg, L(`레벨 ${SAVE.lv(s.id)}!`, `Lv.${SAVE.lv(s.id)}!`));
    window.SND?.arp(523 * Math.pow(2, SAVE.lv(s.id) / 12), [0, 4, 7, 12], .06, "square", .08);
  });
  // 무대: 화살표·옆으로 밀기로 넘기고, 영웅을 누르면 한 번 휘두른다
  let sx = null, swiped = false;
  hb.addEventListener("pointerdown", e => { swiped = false; if (e.target.closest(".stg")) sx = e.clientX; });   // 아이폰은 민 뒤에 click 이 안 와서 swiped 가 남는다: 새로 누를 때마다 지운다
  hb.addEventListener("pointerup", e => {
    if (sx == null) return; const stg = hb.querySelector(".stg"), k = stg.offsetWidth / stg.getBoundingClientRect().width, dx = (e.clientX - sx) * k; sx = null;
    if (Math.abs(dx) > 70){ swiped = true; go(dx < 0 ? 1 : -1); }
  });
  hb.addEventListener("pointercancel", () => { sx = null; });
  hb.addEventListener("click", e => {
    if (swiped){ swiped = false; return; }
    const outfit=e.target.closest("[data-ac-hero]");
    if(outfit){
      const id=outfit.dataset.acHero;
      return Mastery.open(id,()=>{
        if(id!==ORDER[cur].id || !big)return;
        Costume.dress(id,big);outfit.outerHTML=Mastery.entry(id);
      });
    }
    if (e.target.closest("[data-team]")) return teamTap();
    const demo = e.target.closest("[data-demo]");
    if (demo && A){ stopArena(); startArena(ORDER[cur],demo.dataset.demo); return; }
    const n = e.target.closest("[data-nav]"); if (n) return go(+n.dataset.nav);
    const g = e.target.closest("[data-go]"); if (g){ const i = ORDER.findIndex(x => x.id === g.dataset.go); if (i >= 0 && i !== cur){ cur = i; window.SND?.tone(620, .05, "triangle", .1); renderHero(1); hb.scrollTop = 0; VO(ORDER[cur].id, .6); } return; }
    if (e.target.closest(".big") && big){ const s = ORDER[cur], stg = hb.querySelector(".stg"), t = big.play("attack") || 120; VO(s.id);
      if (SAVE.owns(s.id)) setTimeout(() => pow(stg.offsetWidth / 2 + 60, 120, PW(s.impact.word), s.impact.color, 1.5, stg), t); }
  });
  HS.onclose = () => { stopArena(); hb.innerHTML = ""; big = null; SC.el.classList.remove("cw-hold"); redraw(); };

  // ----- 스킬 미리보기: 작은 경기장에서 같은 공격을 되풀이 -----
  // 좌표는 경기장(.ai) 안의 px. 적 4마리는 오른쪽에 서 있고, 맞으면 숫자·찌그러짐·밀림만 (죽지 않음).
  const ENI = ["card", "dice", "drone", "chip_blue"], EP = [[328, 236], [414, 222], [498, 240], [576, 226]], HX = 92, HY = 240;
  let gen = 0, A = null; const TM = new Set();
  const later = (fn, ms) => { const g = gen, id = setTimeout(() => { TM.delete(id); if (g === gen) fn(); }, ms); TM.add(id); };
  function stopArena(){ gen++; TM.forEach(clearTimeout); TM.clear(); if (A){ FX.use(null); A.ai.innerHTML = ""; A = null; } }
  function demoButtons(s){
    const keys=[["attack",L("기본 공격","Attack")],["skill",L("스킬","Skill")]];
    if (s.legendary) keys.push(["ultimate",L("궁극기","Ultimate")]);
    return keys.map(([key,label])=>`<button type="button" class="${UI.kf(label).trim()}" data-demo="${key}">${label}</button>`).join("");
  }
  function demoPlay(a,kind){
    const {s,fx,hero,E}=a, basic=kind==="attack", ult=kind==="ultimate", direct=AttackArt.direct(s.id);
    const name=ult ? NM(s.legendary) : !basic && s.epic ? NM(s.epic) : hb.querySelector(".skn").textContent;
    const label=document.createElement("span");
    label.className="cw-play"+UI.kf(name); label.textContent=name; fx.appendChild(label);
    const x=basic ? E[0].x : E[1].x, y=basic ? 180 : 146;
    const release=()=>{
      window.SND?.timbre(s.id,kind);
      if (FX.reduced){
        const still=document.createElement("canvas"); still.width=still.height=260;
        still.style.cssText=`position:absolute;left:${x-130}px;top:${y-130}px;pointer-events:none`;
        const c=still.getContext("2d"); if (!c) return;
        c.translate(130,130); c.scale(basic?2:1.15,basic?2:1.15);
        if(basic) AttackArt.draw(c,s.id,.35); else SkillArt.draw(c,s.id,.45,ult);
        fx.appendChild(still); later(()=>still.remove(),1150);
      } else if (!basic) FX.spell(s.id,x,y,ult,1.2);
      else {
        const from=src(a), to={x,y};
        if (direct) FX.strike(s.id,from,to,1.55);
        else FX.bullet(from,to,s.color,310,null,{hero:s.id,arc:s.attack.kind==="lob"},1.65);
        later(()=>hit(a,E[0],D(a)),direct?55:310);
      }
    };
    const delay=FX.reduced ? 0 : hero.play(basic?"attack":"cast") || 120;
    later(release,delay);
    hb.querySelectorAll("[data-demo]").forEach(b=>b.classList.toggle("playing",b.dataset.demo===kind));
    later(()=>{ label.remove(); hb.querySelector(".cw-demo .playing")?.classList.remove("playing"); },delay+1300);
  }
  function startArena(s,kind){
    const ai = hb.querySelector(".ai"); if (!ai) return;
    const r = GR(s); ai.innerHTML = `<div class="fxl"></div>`; const fx = ai.firstChild; FX.use(fx);
    const E = EP.map(([x, y], i) => { const el = document.createElement("div"); el.className = "en"; el.style.cssText = `left:${x}px;top:${y}px;z-index:${y}`;
      el.innerHTML = `<i class="esh"></i><div class="ei">${Mob.body(ENI[i])}</div>`; ai.insertBefore(el, fx);
      return {x, y, el, ei: el.querySelector(".ei"), type: ENI[i], cel: el.querySelector(".mb-cel"), ph: i*.21, cu: 0}; });
    const hw = document.createElement("div"); hw.className = "ah" + (SAVE.owns(s.id) ? "" : " sil"); hw.style.cssText = `left:${HX}px;top:${HY}px;z-index:${HY}`;
    const hero = makeHero(s, 140); hero.face?.(1); hw.innerHTML = `<i class="esh"></i><div class="ahi"></div>`; hw.lastChild.appendChild(hero.el); ai.insertBefore(hw, fx);
    if (s.id === "bell") fx.insertAdjacentHTML("beforebegin", `<div class="pips"><i></i><i></i><i></i><i class="st"></i></div>`);   // 4번째마다 기절: 몇 번째인지
    A = {ai, fx, s, r, hero, hw, E, n: 0, bs: 1 + r * .22};
    const per = Math.max(950, Math.min(2600, 1250 / s.attack.rate)), a = A;
    const loop = () => { a.n++; const x = (ID[s.id] || KIND[s.attack.kind] || KIND.leaf)(a); later(loop, per + (+x || 0)); };   // ID 기술은 끝까지 보이게 쉬는 시간(ms)을 돌려줄 수 있음
    if (kind) demoPlay(a,kind);
    if (!FX.reduced){
      later(loop, kind ? 1850 : 450);
      const march=()=>{
        if(!document.hidden) E.forEach(e=>Mob.walk(e,performance.now()*.065));
        later(march,75);
      };
      march();
    }
  }
  // 효과 부품
  const mk = (cls, x, y, st = "", host = A.fx) => { const d = document.createElement("div"); d.className = "cx " + cls; d.style.cssText = (x != null ? `left:${x}px;top:${y}px;` : "") + st; host.appendChild(d); return d; };
  const gone = (d, ms) => setTimeout(() => d.remove(), ms);
  const muzzle = (p, c = "#f6d27c", sc = 1) => gone(mk("cx-mz", p.x, p.y, `--c:${c};scale:${sc}`), 200);
  const hspark = (p, sc = 1) => gone(mk("cx-hs", p.x, p.y, `scale:${sc}`), 260);
  const ring = (x, y, r, c) => gone(mk("cx-ring", x - r, y - r, `width:${r * 2}px;height:${r * 2}px;--c:${c}`), 540);
  const shock = (x, y, w = 120) => gone(mk("cx-sw", x - w / 2, y, `width:${w}px`), 400);
  const boom = (x, y, r = 60) => gone(mk("cx-boom", x - r, y - r, `width:${r * 2}px;height:${r * 2}px`), 500);
  const flash = (x, y, d = 160) => gone(mk("cx-flash", x, y, `--d:${d}px`), 440);
  const dust = (x, y) => gone(mk("cx-dust", x, y), 460);
  const puddle = (x, y, r, ms) => gone(mk("cx-pud", x - r, y - r, `width:${r * 2}px;height:${r * 2}px;--t:${ms}ms`), ms);
  const slash = (x, y, d) => gone(mk("cx-slash", x, y, `--d:${d}px`), 360);
  const label = (x, y, t, c = "#f6d27c") => { const d = mk("cx-lab" + UI.kf(t), x, y, `--c:${c}`); d.textContent = t; gone(d, 1000); };
  const sparkle = (x, y, n = 5, c = "#f6d27c") => { for (let i = 0; i < n; i++){ const a = Math.random() * 6.28, d = 30 + Math.random() * 40; gone(mk("cx-spark", x, y, `--c:${c};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;animation-delay:${i * 40}ms`), 900); } };
  const puffs = (p, n = 4) => { for (let i = 0; i < n; i++){ const a = i / n * 6.28 + Math.random(), r = 24 + Math.random() * 16; gone(mk("cx-puff", p.x, p.y, `--d:${18 + Math.random() * 12 | 0}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r * .7}px`), 520); } };
  function pow(x, y, word, color, size = 1, host){
    const ko = UI.kf(word), k = word.length * (ko ? .95 : .62) + 1.6, f = Math.round(Math.min(27 * size, (host ? 220 : 140) / k)), d = Math.round(f * k);   // 경기장에선 너무 커지지 않게
    const W = (host || A.fx).offsetWidth; x = Math.max(d / 2 + 4, Math.min(W - d / 2 - 4, x + (Math.random() * 24 - 12)));   // 가장자리에서 잘리지 않게
    const el = mk("cx-pow", x, y, `--c:${color};--f:${f}px;--d:${d}px;--r:${(Math.random() * 16 - 8).toFixed(1)}deg`, host || A.fx);
    el.innerHTML = `<i></i><s></s><b class="${ko.trim()}">${word}</b>`; gone(el, 680);
  }
  function beam(a, b, c, w){
    const len = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, d = mk("cx-beam", null, null, `left:${a.x}px;top:${a.y}px;width:${len}px;--c:${c};--w:${w}px`);
    d.animate([{transform: `rotate(${ang}deg) scale(.1,1.5)`}, {transform: `rotate(${ang}deg) scale(1,1.4)`, offset: .2}, {transform: `rotate(${ang}deg) scale(1,0)`, opacity: .3}], {duration: 320, easing: "ease-out", fill: "forwards"}); gone(d, 330);
  }
  // 날아가는 것: 경로를 키프레임으로 (arc = 위로 휘는 높이, spin = 도는 각도)
  function shot(a, b, cls, ms, onHit, o = {}){
    if (onHit && !o.quiet && !o.noMz && !o.fade && !o.html){
      FX.bullet(a,b,o.c || A.s.color,ms,null,{hero:A.s.id,arc:!!o.arc},Math.min(1.55,o.sc||1));
      later(()=>onHit(b),ms);
      return;
    }
    const d = mk("cx-p " + cls, null, null, o.c ? `--c:${o.c};--t:${o.c}88` : ""); if (o.html) d.innerHTML = o.html;
    const N = o.arc ? 10 : 1, k = [], dx = b.x - a.x, dy = b.y - a.y, sc = o.sc || 1;
    for (let i = 0; i <= N; i++){ const t = i / N, x = a.x + dx * t, y = a.y + dy * t - Math.sin(t * Math.PI) * (o.arc || 0);
      const rot = o.spin != null ? o.spin * t : Math.atan2(dy - Math.cos(t * Math.PI) * Math.PI * (o.arc || 0), dx) * 180 / Math.PI;
      k.push({transform: `translate(${x}px,${y}px) rotate(${rot}deg) scale(${sc})`, opacity: o.fade && i === N ? 0 : 1}); }
    d.animate(k, {duration: ms, easing: o.ease || "linear", fill: "forwards"});
    if (!o.noMz) muzzle(a, o.c, sc);
    later(() => { d.remove(); if (!o.quiet) hspark(b, sc); onHit && onHit(b); }, ms);
  }
  const SV = (w, h, s) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
  const ARROW = SV(70, 26, `<path d="M5 13 H50" stroke="#1d1712" stroke-width="8" stroke-linecap="round"/><path d="M5 13 H50" stroke="#e9cfa0" stroke-width="3.5"/><path d="M3 5 L12 13 L3 21" fill="none" stroke="#1d1712" stroke-width="7" stroke-linejoin="round"/><path d="M3 5 L12 13 L3 21" fill="none" stroke="#fbf4e4" stroke-width="2.5"/><path transform="rotate(-90 56 13)" d="M56 23 C43 14 45 4 51 4 C54 4 56 7 56 8 C56 7 58 4 61 4 C67 4 69 14 56 23 Z" fill="#d84a5a" stroke="#1d1712" stroke-width="3.5" stroke-linejoin="round"/>`);
  const STAR = SV(44, 44, `<path d="M22 2 L27.5 15.5 L42 16.5 L31 26 L34.5 40.5 L22 32.5 L9.5 40.5 L13 26 L2 16.5 L16.5 15.5 Z" fill="#f6d27c" stroke="#1d1712" stroke-width="3.5" stroke-linejoin="round"/><circle cx="17" cy="17" r="3" fill="#fff"/>`);
  const SHOE = SV(36, 36, `<path d="M9 30 V17 a9 9 0 0 1 18 0 V30" fill="none" stroke="#1d1712" stroke-width="13" stroke-linecap="round"/><path d="M9 30 V17 a9 9 0 0 1 18 0 V30" fill="none" stroke="#e0b84a" stroke-width="6" stroke-linecap="round"/><circle cx="9" cy="21" r="1.5" fill="#1d1712"/><circle cx="27" cy="21" r="1.5" fill="#1d1712"/>`);
  const LEAF = SV(38, 24, `<path d="M2 12 C10 0 30 0 36 12 C30 24 10 24 2 12 Z" fill="#7ab55c" stroke="#1d1712" stroke-width="3"/><path d="M5 12 H31" stroke="#3f7a45" stroke-width="2.5"/>`);
  const SKULL = SV(34, 34, `<circle cx="17" cy="17" r="14" fill="#9be07a" stroke="#1d1712" stroke-width="3.5"/><circle cx="12" cy="15" r="3.4" fill="#1d1712"/><circle cx="22" cy="15" r="3.4" fill="#1d1712"/><path d="M13 24 h8" stroke="#1d1712" stroke-width="3" stroke-linecap="round"/>`);
  const STUN = [0, 120, 240].map(d => `<svg viewBox="0 0 20 20" style="left:${20 + 22 * Math.cos(d * Math.PI / 180)}px;top:${20 + 22 * Math.sin(d * Math.PI / 180)}px"><path d="M10 1 L12.6 7 L19 7.6 L14 11.8 L15.6 18.4 L10 15 L4.4 18.4 L6 11.8 L1 7.6 L7.4 7 Z" fill="#f6d27c" stroke="#1d1712" stroke-width="2"/></svg>`).join("");

  const now = () => performance.now();
  const P = e => ({x: e.x, y: e.y - 46});
  const near = (a, x, R) => a.E.filter(e => Math.abs(e.x - x) <= R);
  const D = a => a.s.attack.dmg * SAVE.mul(a.s.id);
  function src(a){   // 탄이 나가는 곳: 리그의 총구 (없으면 몸 가운데)
    const m = a.hero.muzzle?.(); if (!m) return {x: HX + 44, y: HY - 80};
    const r = a.ai.getBoundingClientRect(), k = a.ai.offsetWidth / r.width; return {x: (m.x - r.left) * k, y: (m.y - r.top) * k};
  }
  function hit(a, e, v, o = {}){
    const cu = e.cu > now(); v *= cu ? 1.3 : 1;
    const d = mk("cx-num " + (o.k || (cu ? "cu" : "")), e.x + (Math.random() * 24 - 12), e.y - 120); d.textContent = fmtD(v); gone(d, 760);
    if (o.soft) return;
    const kb = o.kb || 8, big = o.k === "huge" || o.k === "crit";
    e.ei.animate(kb > 12
      ? [{transform: "none"}, {transform: `translateX(${kb * .6}px) scale(1.25,.75)`, offset: .12}, {transform: `translateX(${kb}px) scale(.92,1.08)`, offset: .3}, {transform: `translateX(${kb}px)`, offset: .55}, {transform: "none"}]
      : [{transform: big ? "scale(1.35,.65)" : "scale(1.2,.8)"}, {transform: `translateX(${kb}px) scale(.92,1.08)`, offset: .5}, {transform: "none"}], {duration: kb > 12 ? 760 : big ? 240 : 180, easing: "ease-out"});
    Mob.recoil(e,big);
  }
  function stun(e, ms){ const d = document.createElement("div"); d.className = "stn"; d.innerHTML = `<div>${STUN}</div>`; e.el.appendChild(d); setTimeout(() => d.remove(), ms); }
  function curse(a, e){ e.cu = now() + 3000; e.el.classList.add("cu"); later(() => { if (e.cu <= now() + 30) e.el.classList.remove("cu"); }, 3000); }
  function shake(a, px, ms){ const k = []; for (let i = 0; i <= 6; i++){ const d = px * (1 - i / 6); k.push({translate: i === 6 ? "0 0" : `${(Math.random() * 2 - 1) * d}px ${(Math.random() * 2 - 1) * d}px`}); } a.ai.animate(k, {duration: ms}); }
  function word(a, p, sz = 1){   // 캐릭터별 만화 글자 (data impact)
    const im = a.s.impact; pow(p.x - 50, Math.max(60, p.y - 90), PW(im.word), im.color, (.9 + im.power * .08 + a.r * .05) * sz);
    if (im.power >= 2) shake(a, im.power === 3 ? 9 : 5, im.power === 3 ? 260 : 170);
  }
  // 근접: 뒤로 움츠렸다가 앞으로 달려들어 치고 돌아온다 (hitAt: 때리는 순간, hold: 머무는 길이, jump: 뛰어오르는 높이)
  function lunge(a, dx, ms, hitAt, fn, {jump = 0, hold = .2} = {}){
    const k = [{transform: "translate(0,0) scale(1,1)", offset: 0}, {transform: "translate(-18px,0) scale(1.1,.9)", offset: .16}];
    if (jump) k.push({transform: `translate(${dx * .55}px,${-jump}px) scale(.9,1.12)`, offset: (hitAt + .16) / 2});
    k.push({transform: `translate(${dx}px,0) scale(${jump ? "1.2,.82" : "1.08,.94"})`, offset: hitAt}, {transform: `translate(${dx}px,0) scale(1,1)`, offset: Math.min(.85, hitAt + hold)}, {transform: "translate(0,0) scale(1,1)", offset: 1});
    a.hw.animate(k, {duration: ms, easing: "ease-in-out"}); later(() => a.hero.play("attack"), ms * hitAt * .45); later(fn, ms * hitAt);
  }
  // 원거리: 리그가 휘두르는 순간에 쏜다
  const fire = (a, fn) => { const t = a.hero.play("attack") || 120; later(() => fn(src(a)), t); };
  const KIND = {
    // 종: 망치로 땡 → 둘레 고리, 4번째마다 기절
    ring(a){ const dx = a.E[0].x - 104 - HX; lunge(a, dx, 640, .42, () => { const c = {x: HX + dx + 40, y: HY - 56}, R = 172, stn = a.n % 4 === 0;
      ring(c.x, c.y, R, "#f6d27c"); if (stn) ring(c.x, c.y, R * .6, "#fff6d0");
      near(a, c.x, R).forEach(e => { hit(a, e, D(a), {kb: stn ? 16 : 8}); if (stn) stun(e, 800); });
      a.ai.querySelectorAll(".pips i").forEach((p, i) => p.classList.toggle("on", i < ((a.n - 1) % 4) + 1)); if (stn) label(c.x + 170, c.y - 110, L("기절!", "STUN!"));
      word(a, P(a.E[0])); }); },
    // 체리: 두 발 연달아
    twin_shot(a){ fire(a, c => { const e = a.E[0]; [-7, 7].forEach((o, m) => later(() => shot({x: c.x, y: c.y + o}, {x: e.x, y: P(e).y + o}, "pill", 190, q => { hit(a, e, D(a)); if (m) word(a, q); }, {c: "#b03d2c", sc: a.bs}), m * 90)); }); },
    // 레몬: 즙이 날아가 맞은 자리에 웅덩이 (2.5초 동안 따끔)
    acid(a){ fire(a, c => { const e = a.E[0]; shot(c, P(e), "drop", 240, q => { hit(a, e, D(a)); word(a, q); puddle(e.x, e.y - 4, 54, 2500);
      for (let k = 1; k <= 4; k++) later(() => hit(a, e, D(a) * .8 * .6, {k: "tick", soft: true}), k * 600); }, {c: "#d9b52a", sc: a.bs, arc: 34}); }); },
    // 오렌지: 원투 펀치, 살짝 밀기
    jab(a){ const e = a.E[0], dx = e.x - 96 - HX; lunge(a, dx, 720, .3, () => { shock(e.x - 8, e.y - 12, 50 * a.bs); hit(a, e, D(a) / 2, {kb: 10}); hspark(P(e));
      later(() => { a.hero.play("attack"); shock(e.x - 4, e.y - 12, 64 * a.bs); hspark({x: e.x, y: e.y - 56}, 1.2); hit(a, e, D(a) / 2, {kb: 26}); word(a, P(e)); }, 170); }, {hold: .3}); },
    // 말굽: 부메랑이 맞고 옆 적에게 튕겼다가 돌아온다
    boomerang(a){ fire(a, c => { const [e, e2] = a.E; shot(c, P(e), "shoe", 250, q => { hit(a, e, D(a)); word(a, q);
      shot(q, P(e2), "shoe", 200, q2 => { hit(a, e2, D(a) * .7); shot(q2, {x: HX + 20, y: HY - 90}, "shoe", 420, null, {html: SHOE, spin: 1080, arc: 70, sc: a.bs, noMz: true, quiet: true, fade: true}); }, {html: SHOE, spin: 720, sc: a.bs, noMz: true}); },
      {html: SHOE, spin: 900, sc: a.bs, c: "#c9a23a"}); }); },
    // 클로버: 잎이 빙글 날아감
    leaf(a){ fire(a, c => { const e = a.E[0]; shot(c, P(e), "", 260, q => { hit(a, e, D(a)); word(a, q); sparkle(q.x, q.y, 3, "#7ab55c"); }, {html: LEAF, spin: 600, arc: 28, sc: a.bs, c: "#7ab55c"}); }); },
    // BAR: 주먹으로 땅을 쳐서 충격파 → 맞은 적과 뒤 하나를 크게 밀어냄
    shockwave(a){ const [e, e2] = a.E, dx = e.x - 100 - HX; lunge(a, dx, 760, .42, () => { shock(e.x - 34, e.y - 10, 100 * a.bs); dust(e.x - 40, e.y);
      shot({x: e.x - 40, y: e.y - 8}, {x: e2.x + 40, y: e2.y - 8}, "gw", 220, null, {noMz: true, quiet: true, fade: true});
      [e, e2].forEach((t, i) => later(() => { shock(t.x, t.y - 10, 80); hit(a, t, D(a), {kb: 48}); }, i * 100)); word(a, P(e)); }); },
    // 포도: 4알 산탄이 앞쪽 적들에게 흩어짐
    buckshot(a){ fire(a, c => { muzzle(c, "#8a5cc8", 1.6); [a.E[0], a.E[1], a.E[2], a.E[0]].forEach((e, m) => later(() => { const t = P(e);
      shot({x: c.x, y: c.y + (m - 1.5) * 8}, {x: t.x + (Math.random() * 16 - 8), y: t.y + (Math.random() * 24 - 12)}, "grape", 170 + m * 14, q => { hit(a, e, D(a)); if (m === 3) word(a, q); }, {sc: a.bs * .85, noMz: true}); }, m * 30)); }); },
    // 다이아: 관통 광선 (맞은 적 뒤까지)
    beam(a){ fire(a, c => { const [e, e2] = a.E, w = 10 * a.bs; beam(c, P(e2), "#9ad7ff", w); beam(c, P(e), "#9ad7ff", w * 1.2); flash(c.x, c.y, 90);
      hspark(P(e), 1.1); hit(a, e, D(a)); later(() => { hspark(P(e2)); hit(a, e2, D(a)); }, 60); word(a, P(e)); }); },
    // 수박: 뛰어올라 몸통 박치기 → 둘레 모두
    body_slam(a){ const e = a.E[0], dx = e.x - 96 - HX; lunge(a, dx, 800, .52, () => { const x = e.x - 30; shock(x, e.y - 8, 160); ring(x, e.y - 34, 120, "#7ab55c"); dust(x - 20, e.y);
      near(a, x, 135).forEach(t => hit(a, t, D(a), {kb: 24})); word(a, P(e)); }, {jump: 80}); },
    // 하트: 멀리 있는 적 하나를 세게
    arrow(a){ fire(a, c => { const e = a.E[3]; shot(c, P(e), "", 170, q => { hit(a, e, D(a), {k: "crit", kb: 22}); word(a, q, 1.1); sparkle(q.x, q.y, 3, "#e0574a"); }, {html: ARROW, sc: a.bs * .9, c: "#d84a5a"}); }); },
    // 해골: 저주탄 → 둘레 적이 3초 동안 피해 +30%
    curse(a){ fire(a, c => { const e = a.E[1]; shot(c, P(e), "skl", 280, q => { ring(q.x, q.y, 96, "#9be07a"); const hs = near(a, q.x, 100), fresh = hs.some(t => t.cu <= now());
      hs.forEach(t => { curse(a, t); hit(a, t, D(a)); }); if (fresh) label(q.x, q.y - 92, "+30%", "#9be07a"); word(a, q); }, {html: SKULL, arc: 34, sc: a.bs * .9, c: "#9be07a"}); }); },
    // 왕관: 앞쪽 넓게 베기
    sword(a){ const e = a.E[0], dx = e.x - 104 - HX; lunge(a, dx, 740, .42, () => { slash(e.x + 10, e.y - 60, 250); shock(e.x + 30, e.y - 10, 230); flash(e.x + 10, e.y - 50, 170);
      near(a, e.x + 30, 190).forEach((t, i) => later(() => hit(a, t, D(a), {kb: 26}), i * 40)); word(a, P(e)); }); },
    // 세븐: 느린 대포, 한 방이 큼
    cannon(a){ fire(a, c => { const e = a.E[0]; puffs({x: c.x, y: c.y}, 5); muzzle(c, "#ff8a3a", 2);
      shot(c, P(e), "ball", 560, q => { boom(q.x, q.y, 70 * a.bs * .8); puffs(q, 6); near(a, q.x, 70).forEach(t => hit(a, t, D(a), {k: "huge", kb: 40})); word(a, q, 1.15); }, {arc: 130, sc: a.bs * .8, noMz: true}); }); },   // 세븐의 대포는 몸 왼쪽(리그 noflip)이라 머리 위로 높이 넘긴다
    // 별: 하늘에서 작은 별똥 → 둘레 피해
    starfall(a){ fire(a, c => { const e = a.E[1], p = P(e); muzzle(c, "#f6d27c", 1.4); sparkle(c.x, c.y, 2);
      shot({x: p.x + 90, y: -40}, p, "star", 360, q => { boom(q.x, q.y, 56 * a.bs * .8); sparkle(q.x, q.y, 5); near(a, q.x, 95).forEach(t => hit(a, t, D(a))); word(a, q); },
        {html: STAR, spin: 420, sc: a.bs * .85, ease: "cubic-bezier(.55,0,1,1)", noMz: true}); }); },
  };

  // ----- 영웅별 고유 기술 미리보기 (전투 battle.html 의 ATK·EPIC·ULT 를 줄여 보여 줌). 에픽 이상은 3번째마다 스킬·궁극기 -----
  const PEEL = SV(50, 34, `<path d="M25 31 C14 31 8 22 3 9 C12 15 18 19 22 22 C20 12 21 6 25 2 C29 6 30 12 28 22 C32 19 38 15 47 9 C42 22 36 31 25 31 Z" fill="#f6d84a" stroke="#1d1712" stroke-width="3.5" stroke-linejoin="round"/><path d="M25 31 v-7" stroke="#8a6a1a" stroke-width="3"/>`);
  const KERN = SV(32, 30, `<circle cx="10" cy="12" r="7" fill="#fff6dc" stroke="#1d1712" stroke-width="3"/><circle cx="21" cy="11" r="7" fill="#fff6dc" stroke="#1d1712" stroke-width="3"/><circle cx="16" cy="19" r="8" fill="#fbf0c8" stroke="#1d1712" stroke-width="3"/><path d="M11 22 q5 7 10 0" fill="#f2b630" stroke="#1d1712" stroke-width="2.5"/>`);
  const INGOT = SV(66, 36, `<path d="M13 4 H53 L63 31 H3 Z" fill="#f2c94c" stroke="#1d1712" stroke-width="4" stroke-linejoin="round"/><path d="M15 9 H51 L55 19 H11 Z" fill="#ffe89a"/><path d="M8 26 H58" stroke="#c9962a" stroke-width="3"/>`);
  const TNT = SV(26, 44, `<rect x="4" y="12" width="18" height="30" rx="4" fill="#d8443a" stroke="#1d1712" stroke-width="3.5"/><rect x="4" y="23" width="18" height="6" fill="#1d1712"/><path d="M13 12 q2 -6 8 -8" fill="none" stroke="#1d1712" stroke-width="3"/>`);
  const NOTE = c => SV(28, 30, `<path d="M9 24 V5 L23 2 V20" fill="none" stroke="#1d1712" stroke-width="4" stroke-linejoin="round"/><ellipse cx="6" cy="24" rx="5" ry="4" fill="${c}" stroke="#1d1712" stroke-width="3"/><ellipse cx="20" cy="21" rx="5" ry="4" fill="${c}" stroke="#1d1712" stroke-width="3"/>`);
  const MELON = SV(72, 72, `<circle cx="36" cy="36" r="31" fill="#6aa646" stroke="#1d1712" stroke-width="5"/><path d="M36 6 C22 20 22 52 36 66 M36 6 C50 20 50 52 36 66 M10 24 C20 32 20 42 10 50 M62 24 C52 32 52 42 62 50" fill="none" stroke="#2f5a2a" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="22" r="5" fill="#bfe39a"/>`);
  const GHOST = SV(42, 48, `<path d="M4 46 V19 a17 17 0 0 1 34 0 V46 l-5 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 Z" fill="#c8f5b0" stroke="#1d1712" stroke-width="3.5" stroke-linejoin="round"/><circle cx="15" cy="20" r="3.6" fill="#1d1712"/><circle cx="27" cy="20" r="3.6" fill="#1d1712"/><ellipse cx="21" cy="30" rx="4" ry="5" fill="#1d1712"/>`);
  const COIN = SV(26, 26, `<circle cx="13" cy="13" r="10.5" fill="#f6d27c" stroke="#1d1712" stroke-width="3"/><circle cx="13" cy="13" r="5" fill="none" stroke="#c9962a" stroke-width="2.5"/>`);
  function tag(e, c, ms){ e.el.classList.add(c); clearTimeout(e[c]); e[c] = setTimeout(() => e.el.classList.remove(c), ms); }
  const badge = (a, t, c) => label(HX + 10, HY - 150, t, c);
  function coins(a, p, n){ for (let i = 0; i < n; i++) later(() => shot(p, {x: 40, y: 40}, "", 560, null, {html: COIN, arc: 90 + i * 12, spin: 540, noMz: true, quiet: true, fade: true}), i * 70);
    label(p.x, p.y - 60, L("토큰 +" + n, "+" + n + (n > 1 ? " TOKENS" : " TOKEN")), "#f6d27c"); }
  function tint(a, c){ gone(mk("cx-tint", null, null, `--c:${c}`), 1400); }
  function skew(e, c){ let k = e.el.querySelector(".cx-skw"); if (c === 1 && k){ k.remove(); k = null; }
    if (!k){ k = document.createElement("div"); k.className = "cx-skw"; e.el.appendChild(k); }
    const o = document.createElement("i"); o.style.left = (c * 17 - 6) + "px"; k.appendChild(o); o.animate([{transform: "scale(0)"}, {transform: "scale(1.4)"}, {transform: "none"}], {duration: 240});
    if (c === 3) setTimeout(() => k.remove(), 1500); }
  function string(a, e1, e2, ms){ const p = {x: e1.x, y: e1.y - 58}, q = {x: e2.x, y: e2.y - 58}, len = Math.hypot(q.x - p.x, q.y - p.y), ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    const d = mk("cx-str", p.x, p.y, `width:${len}px`); d.animate([{transform: `rotate(${ang}deg) scaleX(0)`}, {transform: `rotate(${ang}deg) scaleX(1)`, offset: .12}, {transform: `rotate(${ang}deg) scaleX(1)`, opacity: 1, offset: .85}, {transform: `rotate(${ang}deg) scaleX(1)`, opacity: 0}], {duration: ms, fill: "forwards"}); gone(d, ms);
    [e1, e2].forEach(e => tag(e, "cx-link", ms)); }
  const ID = {
    // 자두: 같은 적 3번째 꿀밤 = 멍 (×2.5, 잠깐 기절)
    plum(a){ const e = a.E[0], dx = e.x - 96 - HX, c = (a.n - 1) % 3 + 1; lunge(a, dx, 640, .34, () => { const big = c === 3, q = P(e);
      hspark(q, big ? 1.4 : 1); shock(e.x - 6, e.y - 12, (big ? 90 : 50) * a.bs); hit(a, e, D(a) * (big ? 2.5 : 1), {k: big ? "crit" : "", kb: big ? 30 : 10});
      if (!big) return label(q.x, q.y - 96, c + " / 3", "#c09ae6");
      ring(q.x, q.y - 20, 64, "#8a5cc8"); sparkle(q.x, q.y - 30, 5, "#c09ae6"); stun(e, 700); label(q.x, q.y - 96, L("멍 ×2.5", "BRUISE ×2.5"), "#c09ae6"); word(a, q); }); },
    // 올리브: 3번 꽂으면 꼬치 완성 → 크게 느려짐
    olive(a){ const e = a.E[0], dx = e.x - 100 - HX, c = (a.n - 1) % 3 + 1; lunge(a, dx, 620, .36, () => { const q = P(e);
      beam({x: q.x - 80, y: q.y + 4}, {x: q.x + 30, y: q.y - 6}, "#e9cfa0", 5); hspark(q); hit(a, e, D(a)); skew(e, c);
      if (c === 3){ tag(e, "cx-slw", 1500); label(q.x, q.y - 96, L("꼬치!", "KEBAB!"), "#9bd06a"); sparkle(q.x, q.y - 20, 4, "#8cd8ff"); word(a, q); } }); },
    // 바나나: 2번째마다 껍질을 깔면 적이 밟고 미끄러져 기절
    banana(a){ const drop = a.n % 2 === 0; fire(a, c => { const e = a.E[0];
      shot(c, P(e), "pill", 230, q => { hit(a, e, D(a)); if (!drop) word(a, q); }, {c: "#f2d04a", sc: a.bs, arc: 20});
      if (!drop) return; const g = {x: e.x - 64, y: e.y - 8};
      later(() => shot(c, g, "", 380, () => { const pl = mk("cx-p", null, null, `transform:translate(${g.x}px,${g.y}px)`); pl.innerHTML = PEEL; gone(pl, 1300);
        pl.animate([{transform: `translate(${g.x}px,${g.y}px) scale(1.5,.5)`}, {transform: `translate(${g.x}px,${g.y}px)`}], {duration: 200});
        later(() => { e.ei.animate([{transform: "none"}, {transform: "translateX(-60px) rotate(-20deg)", offset: .3}, {transform: "translateX(-64px) rotate(-380deg) scale(1.1,.8)", offset: .7}, {transform: "none"}], {duration: 800, easing: "ease-in-out"});
          later(() => { const q = P(e); dust(e.x - 60, e.y); hit(a, e, D(a) * 2, {soft: true}); stun(e, 700); label(q.x - 40, q.y - 96, L("미끌!", "SLIP!"), "#f6d84a"); pl.remove(); }, 420); }, 380); },
        {html: PEEL, arc: 70, spin: 540, sc: a.bs, noMz: true, quiet: true}), 140); }); return drop ? 700 : 0; },
    // 오렌지: 콤보가 쌓여 12타째 어퍼컷 (×5)
    orange(a){ const e = a.E[0], dx = e.x - 96 - HX; a.cb = (a.cb || 0) + 2;
      if (a.cb < 12){ KIND.jab(a); later(() => badge(a, L(a.cb + "연타", a.cb + " HIT"), "#f2a066"), 380); return; }
      a.cb = 0; badge(a, L("12연타", "12 HIT"), "#f2a066");
      lunge(a, dx, 820, .5, () => { const q = P(e); flash(q.x, q.y, 220); shock(e.x, e.y - 10, 150); hit(a, e, D(a) * 5, {k: "huge", kb: 4}); stun(e, 900);
        e.ei.animate([{transform: "none"}, {transform: "translateY(-110px) rotate(-25deg)", offset: .35, easing: "ease-in"}, {transform: "translateY(0) scale(1.25,.75)", offset: .75}, {transform: "none"}], {duration: 900});
        later(() => dust(e.x, e.y), 650); pow(q.x - 40, 70, L("어퍼컷!", "UPPERCUT!"), "#f2a066", 1.2); shake(a, 9, 260); }, {jump: 90}); return 500; },
    // 말굽: 처음 한 번은 꼭 튕기고, 그다음은 반반 (최대 6번), 4번째에 LUCKY!
    horseshoe(a){ const seq = [0, 1]; while (seq.length < 6 && Math.random() < .5){ let j; do j = Math.random() * 4 | 0; while (j === seq[seq.length - 1]); seq.push(j); }
      fire(a, c => { const go = (i, from) => { const e = a.E[seq[i]]; shot(from, P(e), "shoe", i ? 170 : 240, q => { hit(a, e, D(a) * .85 ** i); if (!i) word(a, q);
          if (i === 3){ label(q.x, q.y - 80, L("럭키!", "LUCKY!"), "#9bd06a"); sparkle(q.x, q.y, 5, "#9bd06a"); }
          if (i + 1 < seq.length) go(i + 1, q); else shot(q, {x: HX + 20, y: HY - 90}, "shoe", 420, null, {html: SHOE, spin: 1080, arc: 70, sc: a.bs, noMz: true, quiet: true, fade: true}); },
        {html: SHOE, spin: 720, sc: a.bs, noMz: i > 0, c: "#c9a23a"}); }; go(0, c); }); return (seq.length - 2) * 180; },
    // 파인애플: 둘레 적이 많을수록 세게 (적 1마리당 +12%, 최대 ×2)
    pineapple(a){ const dx = a.E[0].x - 120 - HX; lunge(a, dx, 720, .42, () => { const c = {x: HX + dx + 40, y: HY - 50}, hs = near(a, c.x, 230), m = Math.min(2, 1 + .12 * hs.length);
      a.hero.el.animate([{transform: "rotate(0)"}, {transform: "rotate(720deg)"}], {duration: 420, easing: "ease-out"});
      ring(c.x, c.y, 150, "#e0b84a"); ring(c.x, c.y, 100, "#9bd06a"); sparkle(c.x, c.y, 10, "#e0b84a");
      hs.forEach((t, i) => later(() => hit(a, t, D(a) * m, {kb: 18}), i * 35)); label(c.x + 60, c.y - 100, "×" + m.toFixed(2), "#e0b84a"); word(a, P(a.E[0])); }); },
    // 팝콘: 적이 갈 자리에 세 알을 던져 두면 잠시 뒤 뻥
    popcorn(a){ fire(a, c => [0, 1, 2].forEach(m => later(() => { const e = a.E[m], g = {x: e.x - 46, y: e.y - 6};
      shot(c, g, "", 300 + m * 60, () => { const k = mk("cx-p", null, null, `transform:translate(${g.x}px,${g.y - 10}px)`); k.innerHTML = KERN;
        k.animate([{transform: `translate(${g.x}px,${g.y - 10}px) rotate(-14deg)`}, {transform: `translate(${g.x}px,${g.y - 14}px) rotate(14deg)`}], {duration: 90, iterations: 5, direction: "alternate"});
        later(() => { k.remove(); flash(g.x, g.y - 16, 120); puffs({x: g.x, y: g.y - 16}, 5); near(a, g.x + 46, 66).forEach(t => hit(a, t, D(a) * 1.2)); if (!m) pow(g.x, 96, L("뻥!", "POP!"), "#f6d27c", .9); }, 460); },
        {html: KERN, arc: 60, spin: 360, sc: a.bs, noMz: m > 0, quiet: true}); }, m * 70))); return 400; },
    // 소다: 탄산으로 느리게, 3번째마다 거품에 가뒀다가 터뜨림 (×3)
    soda(a){ const bub = a.n % 3 === 0; fire(a, c => { const e = a.E[1]; shot(c, P(e), "drop", 230, q => { hit(a, e, D(a)); sparkle(q.x, q.y, 4, "#8cd8ff"); near(a, q.x, 100).forEach(t => tag(t, "cx-slw", 1500));
        if (!bub) return word(a, q); const b = document.createElement("div"); b.className = "cx-bub"; e.ei.appendChild(b); label(q.x, q.y - 110, L("거품!", "BUBBLE!"), "#8cd8ff");
        const fl = e.ei.animate([{transform: "none"}, {transform: "translateY(-28px)"}], {duration: 400, fill: "forwards", easing: "ease-out"});
        later(() => { b.remove(); fl.cancel(); ring(q.x, q.y - 24, 90, "#8cd8ff"); sparkle(q.x, q.y - 24, 8, "#bfeaff"); near(a, q.x, 90).forEach(t => hit(a, t, D(a) * 3, {k: t === e ? "crit" : ""})); word(a, q); }, 1500); },
      {c: "#5ec8e8", sc: a.bs, arc: 26}); }); return bub ? 900 : 0; },
    // BAR 스킬: 골드바가 떨어짐 (×4, 기절, 둘레 ×2), 잡으면 토큰
    bar(a){ if (a.n % 3) return KIND.shockwave(a); const e = a.E[0]; a.hero.play("attack");
      shot({x: e.x - 30, y: -50}, {x: e.x, y: e.y - 30}, "", 420, () => { shock(e.x, e.y - 8, 160); dust(e.x, e.y); flash(e.x, e.y - 40, 170); sparkle(e.x, e.y - 50, 8);
        hit(a, e, D(a) * 4, {k: "huge", kb: 6}); stun(e, 600); near(a, e.x, 110).filter(t => t !== e).forEach(t => hit(a, t, D(a) * 2)); shake(a, 7, 220);
        pow(e.x - 40, 80, L("골드!", "GOLD!"), "#f6d27c", 1.1); coins(a, {x: e.x, y: e.y - 60}, 1); }, {html: INGOT, spin: 360, sc: a.bs, ease: "cubic-bezier(.55,0,1,1)", noMz: true, quiet: true}); return 500; },
    // 포도 스킬: 포도송이 폭탄 + 포도주 웅덩이 (받는 피해 +20%)
    grape(a){ if (a.n % 3) return KIND.buckshot(a); fire(a, c => { const e = a.E[1];
      shot(c, P(e), "grape", 440, q => { ring(q.x, q.y, 100, "#8a5cc8"); sparkle(q.x, q.y, 8, "#c09ae6"); near(a, q.x, 110).forEach(t => { hit(a, t, D(a) * 3, {k: "crit", kb: 14}); tag(t, "cx-wine", 3000); });
        gone(mk("cx-pud wine", e.x - 150, e.y - 150, "width:300px;height:300px;--t:3000ms;z-index:1", a.ai), 3000); label(q.x, q.y - 96, L("피해 +20%", "+20% DMG"), "#c09ae6"); word(a, q); },
      {arc: 90, sc: a.bs * 2.2, noMz: true}); }); return 1200; },
    // 다이너마이트 스킬: 가장 튼튼한 적에게 시한폭탄 → 2.5초 뒤 쾅 (×6, 둘레 ×4)
    dynamite(a){ if (a.n % 3) return KIND.cannon(a); fire(a, c => { const e = a.E[2];
      shot(c, {x: e.x + 8, y: e.y - 66}, "", 380, () => { const t = document.createElement("div"); t.className = "cx-tnt"; t.innerHTML = TNT + "<b>3</b>"; e.ei.appendChild(t); label(e.x, e.y - 130, L("시한폭탄", "TIME BOMB"), "#ff8a3a");
          [2, 1].forEach((v, i) => later(() => { t.lastChild.textContent = v; t.animate([{scale: "1.4"}, {scale: "1"}], {duration: 200}); }, (i + 1) * 700));
          later(() => { t.remove(); const q = P(e); boom(q.x, q.y, 120); flash(q.x, q.y, 260); puffs(q, 8); hit(a, e, D(a) * 6, {k: "huge", kb: 30});
            near(a, q.x, 170).filter(x => x !== e).forEach(x => hit(a, x, D(a) * 4, {kb: 30})); shake(a, 12, 320); pow(q.x - 30, 80, L("쾅!", "KABOOM!"), "#ff8a3a", 1.25); }, 2100); },
        {html: TNT, arc: 80, spin: 540, sc: a.bs, quiet: true}); }); return 1900; },
    // 주크박스: 음표 파동 (느려짐), 스킬: 디스코 바닥 3초 (춤추느라 거의 멈춤 + 계속 피해)
    jukebox(a){ const disco = a.n % 3 === 0; fire(a, c => { [0, 1, 2].forEach(m => later(() => { const e = a.E[m];
        shot(c, P(e), "", 300, q => { ring(q.x, q.y, 54, "#c09ae6"); hit(a, e, D(a)); tag(e, "cx-slw", 2000); if (!m) word(a, q); }, {html: NOTE(["#c09ae6", "#5ec8e8", "#f6d27c"][m]), arc: 40 - m * 30, spin: 40, sc: a.bs, noMz: m > 0}); }, m * 90));
      if (!disco) return; later(() => { const x = (a.E[1].x + a.E[2].x) / 2, y = a.E[1].y - 4, R = 170;
        gone(mk("cx-disco", x - R, y - R, `width:${R * 2}px;height:${R * 2}px;z-index:1`, a.ai), 3000); label(x, y - 140, L("춤!", "DANCE!"), "#c09ae6"); tint(a, "rgba(192,154,230,.18)");
        const hs = near(a, x, R); hs.forEach(t => tag(t, "cx-dance", 3000));
        for (let k = 1; k <= 5; k++) later(() => { hs.forEach(t => hit(a, t, D(a) * .4, {k: "tick", soft: true})); sparkle(x + (Math.random() * 200 - 100), y - 80, 2, ["#e0574a", "#f6d27c", "#5ec8e8"][k % 3]); }, k * 550); }, 450); });
      return disco ? 2400 : 0; },
    // 수박 스킬: 큰 수박이 길을 거꾸로 굴러 부딪힌 적 모두 ×4 + 기절
    watermelon(a){ if (a.n % 3) return KIND.body_slam(a); const W = a.ai.offsetWidth, y = 200, x0 = W + 50, x1 = 190, ms = 1100; a.hero.play("attack"); badge(a, L("수박 굴리기!", "MELON ROLL!"), "#7ab55c");
      shot({x: x0, y}, {x: x1, y}, "", ms, null, {html: MELON, spin: -1000, sc: a.bs * 1.1, noMz: true, quiet: true, fade: true});
      a.E.slice().reverse().forEach((e, i) => later(() => { hspark(P(e), 1.2); dust(e.x, e.y); hit(a, e, D(a) * 4, {k: "huge", kb: 6}); stun(e, 600); shake(a, 5, 150); }, (x0 - e.x) / (x0 - x1) * ms));
      return 700; },
    // 하트 스킬: 붉은 실로 두 적을 묶음 → 한쪽이 맞으면 다른 쪽도 60%
    heart(a){ const tie = a.n % 3 === 0; fire(a, c => { const e = a.E[3]; shot(c, P(e), "", 170, q => { hit(a, e, D(a), {k: "crit", kb: 22}); sparkle(q.x, q.y, 3, "#e0574a");
        if (tie){ a.tie = now() + 2500; string(a, a.E[3], a.E[1], 2500); label((e.x + a.E[1].x) / 2, e.y - 140, L("붉은 실", "RED STRING"), "#ff7a8a"); }
        if (a.tie > now()) later(() => { const o = a.E[1]; hit(a, o, D(a) * .6, {k: "link"}); hspark(P(o), .8); }, 140); if (!tie) word(a, q, 1.1); },
      {html: ARROW, sc: a.bs * .9, c: "#d84a5a"}); }); },
    // 해골: 저주받은 적이 죽으면 망령이 되어 다른 적을 덮침 (×2 + 저주)
    skull(a){ KIND.curse(a); if (a.n % 3) return; const e = a.E[1], o = a.E[3];
      later(() => { const fd = e.ei.animate([{opacity: 1}, {opacity: 0, transform: "scale(.6,1.3) translateY(-20px)", filter: "brightness(3)"}], {duration: 380, fill: "forwards"}); label(e.x, e.y - 130, L("부활!", "RISE!"), "#9be07a");
        later(() => shot({x: e.x, y: e.y - 60}, P(o), "skl", 650, q => { ring(q.x, q.y, 80, "#9be07a"); hit(a, o, D(a) * 2, {k: "crit"}); curse(a, o); word(a, q); }, {html: GHOST, arc: 90, sc: a.bs, noMz: true, quiet: true, ease: "ease-in-out"}), 260);
        later(() => { fd.cancel(); e.ei.animate([{opacity: 0, transform: "scale(.3)"}, {opacity: 1, transform: "none"}], {duration: 300}); }, 1500); }, 600); return 900; },
    // 지니 스킬: 소원 셋을 돌아가며 (파괴 · 부자 · 힘)
    genie(a){ if (a.n % 3) return KIND.starfall(a); const w = (a.n / 3 - 1) % 3, h = {x: HX + 10, y: HY - 80}; a.hero.play("attack"); puffs(h, 6);
      if (w === 0){ pow(HX + 60, 70, L("파멸!", "DOOM!"), "#c09ae6", 1.1); [1, 2, 3].forEach((j, m) => later(() => { const q = P(a.E[j]); boom(q.x, q.y, 80); ring(q.x, q.y, 70, "#c09ae6"); hit(a, a.E[j], D(a) * 4, {k: "huge", kb: 20}); }, 250 + m * 180)); }
      else if (w === 1){ pow(HX + 60, 70, L("부자!", "RICHES!"), "#f6d27c", 1.1); coins(a, {x: HX + 60, y: HY - 110}, 5); sparkle(h.x, h.y, 8); }
      else { pow(HX + 60, 70, L("힘!", "POWER!"), "#e0574a", 1.1); a.hw.classList.add("cx-pwr"); later(() => a.hw.classList.remove("cx-pwr"), 2200); label(HX + 10, HY - 170, L("모두 +25%", "+25% ALL"), "#ffd84a"); later(() => KIND.starfall(a), 500); }
      return 700; },
    // 세븐 궁극기: 가장 튼튼한 적 셋 위로 거대한 7 (×7), 끝나면 행운 +3
    seven(a){ if (a.n % 3) return KIND.cannon(a); a.hero.play("attack"); tint(a, "rgba(224,87,74,.16)"); pow(HX + 60, 70, "777!", "#e0574a", 1.2);
      [1, 2, 3].forEach((j, m) => later(() => { const e = a.E[j], g = mk("cx-7"); g.innerHTML = "<b>7</b>";
        g.animate([{transform: `translate(${e.x}px,-140px) rotate(-30deg) scale(1.5)`}, {transform: `translate(${e.x}px,${e.y - 40}px) rotate(0) scale(1)`}], {duration: 380, easing: "cubic-bezier(.55,0,1,1)", fill: "forwards"});
        later(() => { g.animate([{opacity: 1}, {opacity: 0, transform: `translate(${e.x}px,${e.y - 40}px) scale(1.4)`}], {duration: 300, fill: "forwards"}); gone(g, 320);
          boom(e.x, e.y - 40, 90); flash(e.x, e.y - 40, 200); near(a, e.x, 60).forEach(t => hit(a, t, D(a) * 7, {k: "huge", kb: 20})); shake(a, m === 2 ? 12 : 7, 240); }, 380); }, 200 + m * 300));
      later(() => badge(a, L("행운 +3", "LUCK +3"), "#9bd06a"), 1400); return 1200; },
    // 로봇 궁극기: 레이저가 휩쓸며 모두 ×8, 잡은 수만큼 토큰
    robot(a){ if (a.n % 3) return KIND.twin_shot(a); fire(a, o => { const a0 = -38, a1 = 30, ms = 900; tint(a, "rgba(255,90,74,.14)"); flash(o.x, o.y, 120);
      const d = mk("cx-beam", null, null, `left:${o.x}px;top:${o.y}px;width:720px;--c:#ff3b3b;--w:18px`);
      d.animate([{transform: `rotate(${a0}deg) scaleX(.2)`}, {transform: `rotate(${a0}deg)`, offset: .1}, {transform: `rotate(${a1}deg)`, offset: .9}, {transform: `rotate(${a1}deg)`, opacity: 0}], {duration: ms, fill: "forwards"}); gone(d, ms);
      a.E.forEach((e, i) => { const q = P(e), g = Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI, t = .1 + .8 * Math.max(0, Math.min(1, (g - a0) / (a1 - a0)));
        later(() => { hspark(q, 1.3); flash(q.x, q.y, 110); hit(a, e, D(a) * 8, {k: "huge", kb: 10}); }, t * ms + i * 110); });
      later(() => { pow(o.x + 120, 70, L("잭팟!", "JACKPOT!"), "#ff5a4a", 1.1); coins(a, P(a.E[1]), 4); }, ms); }); return 1100; },
    // 용 궁극기: 용이 길 전체를 날며 모두 ×8 + 화상 + 기절
    dragon(a){ if (a.n % 3) return KIND.beam(a); const W = a.ai.offsetWidth, ms = 1400, X = t => -110 + (W + 220) * t, Y = t => 66 + Math.sin(t * Math.PI * 2) * 14;
      a.hero.play("attack"); a.hw.animate([{transform: "none", opacity: 1}, {transform: "translateY(-160px) scale(.7)", opacity: 0, offset: .12}, {transform: "translateY(-160px) scale(.7)", opacity: 0, offset: .88}, {transform: "none", opacity: 1}], {duration: ms + 500}); tint(a, "rgba(255,110,40,.2)"); const d = mk("cx-p cx-drg"); d.innerHTML = `<img src="${ARTS(a.s)}" alt="">`; const k = [];
      for (let i = 0; i <= 14; i++){ const t = i / 14; k.push({transform: `translate(${X(t)}px,${Y(t)}px) rotate(${16 + Math.cos(t * Math.PI * 2) * 7}deg)`}); }
      d.animate(k, {duration: ms, fill: "forwards"}); gone(d, ms);
      for (let m = 1; m < 14; m++) later(() => { const t = m / 14; gone(mk("cx-boom", X(t) - 110, Y(t) + 6, "width:84px;height:84px"), 500); }, m * ms / 14);
      a.E.forEach(e => later(() => { const t = (e.x + 110) / (W + 220), q = P(e); beam({x: X(t), y: Y(t) + 20}, q, "#ff8a3a", 16); boom(q.x, q.y, 70);
        hit(a, e, D(a) * 8, {k: "huge", kb: 12}); tag(e, "cx-burn", 2500); stun(e, 600); }, (e.x + 110) / (W + 220) * ms));
      later(() => pow(W / 2, 80, L("용!", "DRAGON!"), "#ff8a3a", 1.2), ms + 80); later(() => shake(a, 8, 300), ms * .4); return 1200; },
  };

  window.CREW = {open(id){ draw(); SC.open(); if(typeof id==='string' && byId[id])openHero(id); }, home};
  home();
})();
