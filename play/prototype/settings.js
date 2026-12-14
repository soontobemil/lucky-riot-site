// 프로필 · 설정 화면 (홈 왼쪽 위 프로필이나 톱니바퀴를 누르면). 기록은 save.js 의 SAVE.pref / SAVE.xp.
// 이름 · 프로필 영웅(가진 영웅 중에서) · 레벨과 경험치 · 언어(한국어/English) · 음악 · 효과음 · 기록 백업(기록 코드 복사/넣기) · 음악 출처.
(() => {
  const SYM = DATA.symbols.symbols, byId = Object.fromEntries(SYM.map(s => [s.id, s]));
  // 설정 줄 아이콘 (만화 선 그림)
  const IC = {
    lang: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#5b8cc4" stroke="#1d1712" stroke-width="3.5"/><path d="M5 20 H35 M20 5 C 12 13 12 27 20 35 M20 5 C 28 13 28 27 20 35" fill="none" stroke="#1d1712" stroke-width="3"/></svg>`,
    music: `<svg viewBox="0 0 40 40"><path d="M15 29 V9 L32 5 V25" fill="none" stroke="#1d1712" stroke-width="4" stroke-linejoin="round"/><circle cx="11" cy="29" r="5.5" fill="#e0a83c" stroke="#1d1712" stroke-width="3.5"/><circle cx="28" cy="25" r="5.5" fill="#e0a83c" stroke="#1d1712" stroke-width="3.5"/></svg>`,
    vib: `<svg viewBox="0 0 40 40"><rect x="12" y="5" width="16" height="30" rx="4" fill="#5b8cc4" stroke="#1d1712" stroke-width="3.5"/><path d="M6 13 L3 17 L6 21 L3 25 M34 13 L37 17 L34 21 L37 25" fill="none" stroke="#1d1712" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    sfx: `<svg viewBox="0 0 40 40"><path d="M6 15 H13 L22 7 V33 L13 25 H6 Z" fill="#de6a52" stroke="#1d1712" stroke-width="3.5" stroke-linejoin="round"/><path d="M27 13 C 31 17 31 23 27 27 M31 9 C 37 15 37 25 31 31" fill="none" stroke="#1d1712" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    bak: `<svg viewBox="0 0 40 40"><path d="M7 7 H28 L33 12 V33 H7 Z" fill="#4b7a52" stroke="#1d1712" stroke-width="3.5" stroke-linejoin="round"/><rect x="12" y="7" width="13" height="9" fill="#fbf4e4" stroke="#1d1712" stroke-width="3"/><rect x="11" y="21" width="18" height="12" fill="#fbf4e4" stroke="#1d1712" stroke-width="3"/></svg>`,
    load: `<svg viewBox="0 0 40 40"><rect x="8" y="8" width="24" height="27" rx="4" fill="#e0a83c" stroke="#1d1712" stroke-width="3.5"/><rect x="14" y="4" width="12" height="7" rx="2" fill="#fbf4e4" stroke="#1d1712" stroke-width="3"/><path d="M20 15 V28 M14 23 L20 29 L26 23" fill="none" stroke="#1d1712" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
  const ART = id => "../mockups/rubberhose/" + (byId[id] || byId.cherry).art.replace(/^cut\//, "cut_s/");
  const css = `
#prof .u-body{display:flex;flex-direction:column;gap:22px}
#prof .pc{display:flex;align-items:center;gap:22px;padding:24px;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);color:#fbf4e4;box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 7px 0 #1d1712}   /* 프로필 카드: 금테 초록 펠트 */
#prof .pc .av{position:relative;width:150px;height:150px;flex:none;border-radius:50%;border:9px solid transparent;background:radial-gradient(circle at 50% 40%,#6fae76,#3d6745) padding-box,repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg) border-box;box-shadow:0 0 0 4px #1d1712,0 6px 0 4px #1d1712;overflow:hidden}   /* 얼굴: 금빛 카지노 칩 테두리 */
#prof .pc .av img{position:absolute;left:-8%;top:8%;width:116%}
#prof .pc .lvb{position:absolute;left:120px;top:118px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle,#fbf4e4 0 54%,#1d1712 55% 59%,transparent 60%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);border:3px solid #1d1712;box-shadow:0 3px 0 #1d1712;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',sans-serif;font-size:26px;color:#1d1712;z-index:2}
#prof .pc .mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
#prof .nm{display:flex;align-items:center;gap:10px}
#prof .nm input{flex:1;min-width:0;height:62px;border:4px solid #1d1712;border-radius:16px;background:#fffaf0;box-shadow:inset 0 0 0 3px rgba(224,168,60,.5);padding:0 16px;font-family:Jua,sans-serif;font-size:30px;color:#1d1712;outline:none}
#prof .nm input:focus{box-shadow:0 0 0 5px #f6d27c}
#prof .pc small{font-size:20px;color:#e6dcc0}
#prof .avs{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;padding:20px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);box-shadow:inset 0 0 0 4px #c9a23a,0 7px 0 #1d1712}   /* 프로필 영웅 고르기: 금테 검은 판 */
#prof .avs span{position:relative;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fbf4e4,#e4d3b3);border:4px solid #1d1712;overflow:hidden;cursor:pointer}
#prof .avs span img{position:absolute;left:-8%;top:8%;width:116%}
#prof .avs span.on{border:7px solid transparent;background:radial-gradient(circle at 50% 40%,#6fae76,#3d6745) padding-box,repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg) border-box;box-shadow:0 0 0 3px #1d1712,0 0 0 7px #f6d27c,0 0 18px #f6d27c}
#prof .avs span.lock{cursor:default;background:rgba(14,8,6,.5);border-color:rgba(201,162,58,.35)}
#prof .avs span.lock img{filter:brightness(0) opacity(.4)}
#prof .set{display:flex;flex-direction:column;padding:6px 22px;box-shadow:inset 0 0 0 3px rgba(224,168,60,.45),0 7px 0 #1d1712}
#prof .set>div{display:flex;align-items:center;gap:16px;min-height:96px;border-bottom:3px dashed #d9ccb2}
#prof .set>div:last-child{border-bottom:0}
#prof .set .k{flex:1;display:flex;flex-direction:column;gap:4px;font-size:27px}
#prof .set .k small{font-size:19px;color:#6e5f4d}
#prof .set .ic{width:62px;height:62px;flex:none;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fffaf0,#e4d3b3);box-shadow:0 0 0 3px #1d1712,0 0 0 6px #c9a23a,0 4px 0 6px #1d1712;display:flex;align-items:center;justify-content:center}   /* 설정 아이콘: 금테 크림 칩 */
#prof .set .ic svg{width:40px;height:40px}
#prof .set .u-seg{width:290px}
#prof .set .u-btn{flex:none;min-width:150px}
#prof .pf-trk{display:flex;align-items:center;gap:5px;width:370px;flex:none;padding:5px;border-radius:999px;background:#1d1712}   /* 음악 곡 고르기: ‹ 곡 이름 › */
#prof .pf-trk i{position:relative;flex:none;width:56px;height:48px;border-radius:999px;background:#f6d27c;box-shadow:inset 0 -4px 0 #c9902c;display:flex;align-items:center;justify-content:center;cursor:pointer}
#prof .pf-trk i::after{content:"";position:absolute;inset:-14px -6px}
#prof .pf-trk i:active{transform:translateY(2px)}
#prof .pf-trk i svg{width:26px;height:26px}
#prof .pf-trk i:last-child svg{transform:scaleX(-1)}
#prof .pf-trk span{flex:1;min-width:0;text-align:center;font-size:20px;color:#fbf4e4}   /* 가장 긴 곡 이름(Happy Happy Game Show)이 한 줄에 들어가는 크기 */
.u-pnl .bk textarea{display:block;width:100%;height:220px;box-sizing:border-box;border:4px solid #1d1712;border-radius:16px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);box-shadow:inset 0 0 0 3px #c9a23a;padding:14px 16px;font-family:Menlo,monospace;font-size:20px;line-height:1.35;color:#f6d27c;resize:none;outline:none;word-break:break-all;-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}   /* 코드 상자: 금테 검은 판 · 금빛 글자 */
.u-pnl .bk textarea::placeholder{color:rgba(251,244,228,.35)}
.u-pnl .bk textarea:focus{box-shadow:inset 0 0 0 3px #c9a23a,0 0 0 5px #f6d27c}
.u-pnl .bk .lead b{display:inline-block;margin-top:10px;padding:6px 18px 4px;border-radius:999px;font-weight:400;color:#fbf4e4;background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%);border:3px solid #1d1712;box-shadow:inset 0 0 0 2px #c9a23a,0 3px 0 #1d1712}   /* 기록 요약: 금테 펠트 알약 */
.u-pnl .bk .bts{display:flex;gap:14px;margin-top:22px}
.u-pnl .bk .bts .u-btn{flex:1}
.u-pnl .bk .sum{display:flex;flex-direction:column;gap:10px;margin-bottom:4px}
.u-pnl .bk .sum div{display:flex;align-items:center;gap:14px;padding:12px 18px;border-radius:16px;background:radial-gradient(ellipse at 50% 0,#4a3424,#1d1712 75%);border:4px solid #1d1712;box-shadow:inset 0 0 0 3px #c9a23a;font-size:24px;color:#fbf4e4}   /* 지금 = 금테 검은 판, 코드 = 금테 펠트 */
.u-pnl .bk .sum div b{flex:none;width:120px;font-weight:400;color:#f6d27c;font-size:20px}
.u-pnl .bk .sum div.new{background:radial-gradient(ellipse at 50% 0,#4f8a58,#2b4a31 75%)}
#prof .u-sec::before{width:30px;height:30px;transform:none;border-radius:50%;border:3px solid #1d1712;background:radial-gradient(circle,#fbf4e4 0 40%,#1d1712 41% 48%,transparent 49%),repeating-conic-gradient(#e0a83c 0 30deg,#fbf4e4 30deg 45deg);box-shadow:0 3px 0 #1d1712}   /* 줄머리: 금빛 칩 */
#prof .cred{text-align:center;font-size:19px;color:#e9cfb4;line-height:1.5;padding:4px 0 10px}
/* 빛 효과: 프로필 판·얼굴 빛, 레벨 칩 빛, 고른 얼굴 숨 쉬는 금빛, 설정 아이콘 빛 */
@keyframes pf-on{50%{box-shadow:0 0 0 3px #1d1712,0 0 0 7px #f6d27c,0 0 30px 8px #f6d27c}}
#prof .pc{box-shadow:inset 0 0 0 4px #c9a23a,inset 0 0 0 8px #1d1712,0 7px 0 #1d1712,0 0 26px 3px rgba(246,210,124,.4)}
#prof .pc .av{box-shadow:0 0 0 4px #1d1712,0 6px 0 4px #1d1712,0 0 28px 8px rgba(246,210,124,.6)}
#prof .pc .lvb{box-shadow:0 3px 0 #1d1712,0 0 14px 3px rgba(246,210,124,.85)}
#prof .avs{box-shadow:inset 0 0 0 4px #c9a23a,0 7px 0 #1d1712,0 0 22px 2px rgba(246,210,124,.3)}
#prof .avs span.on{animation:pf-on 1.4s ease-in-out infinite}
#prof .set .ic{box-shadow:0 0 0 3px #1d1712,0 0 0 6px #c9a23a,0 4px 0 6px #1d1712,0 0 16px 6px rgba(246,210,124,.45)}
#prof .u-sec::before{box-shadow:0 3px 0 #1d1712,0 0 14px 2px #f6d27c}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const S = UI.screen("prof");
  // 음악 곡: SAVE.pref("bgm") = "" (자동) 이나 music/ 의 파일 이름. sound.js · battle.html 이 읽는다
  const BGM = [["", ""], ["lr_marquee", "Marquee Waltz"], ["lr_clover", "Clover Stomp"], ["lr_velvet", "Velvet Shuffle"], ["lr_house", "House Call"], ["hep_cats", "Hep Cats"], ["darxieland", "DarxieLand"], ["maple_leaf_rag", "Maple Leaf Rag"], ["circus_tent", "Circus Tent"], ["super_circus", "Super Circus"], ["happy_happy_game_show", "Happy Happy Game Show"]];
  const bgmAt = () => Math.max(0, BGM.findIndex(b => b[0] === SAVE.pref("bgm"))), bgmName = () => BGM[bgmAt()][1] || L("자동", "Auto");

  function draw(){
    const x = SAVE.xp, av = SAVE.pref("av"), name = SAVE.pref("name"), lang = UI.lang(), mus = window.SND ? SND.on() : true, sfx = SAVE.pref("sfx") !== 0;
    S.head(L("프로필", "Profile"), UI.cur({n: SAVE.chips}));
    const owned = SYM.filter(s => SAVE.owns(s.id)).length;
    S.body.innerHTML = `
      <div class="u-card pc"><div class="av"><img src="${ART(av)}" alt=""></div><span class="lvb">${x.lv}</span>
        <div class="mid"><div class="nm"><input id="pfName" maxlength="10" value="${name.replace(/"/g, "&quot;")}" enterkeyhint="done" autocomplete="off" spellcheck="false"></div>
          ${UI.bar({v: x.have, max: x.need, text: L(`레벨 ${x.lv} · 경험치 ${x.have} / ${x.need}`, `Lv.${x.lv} · ${x.have} / ${x.need} XP`), h: 34})}
          <small>${L(`판 ${SAVE.runs} · 승리 ${SAVE.wins} · 영웅 ${owned}/${SYM.length}`, `Runs ${SAVE.runs} · Wins ${SAVE.wins} · Heroes ${owned}/${SYM.length}`)}</small></div></div>
      <div class="u-sec">${L("설정", "Settings")}</div>
      <div class="u-card set">
        <div><span class="ic">${IC.lang}</span><span class="k">${L("언어", "Language")}</span>${UI.seg([["ko", "한국어"], ["en", "English"]], lang, 'data-k="lang"')}</div>
        <div><span class="ic">${IC.music}</span><span class="k">${L("음악", "Music")}<small>${L("홈과 전투 배경 음악", "Home and battle music")}</small></span>${UI.toggle(mus, 'data-k="music"')}</div>
        <div><span class="ic">${IC.music}</span><span class="k">${L("음악 곡", "Music track")}</span><span class="pf-trk"><i data-bgm="-1"><svg><use href="#i-back"/></svg></i><span class="fit">${bgmName()}</span><i data-bgm="1"><svg><use href="#i-back"/></svg></i></span></div>
        <div><span class="ic">${IC.vib}</span><span class="k">${L("진동", "Vibration")}<small>${L("레버 · 합치기 · 뽑기 손맛", "Lever, merges and pulls")}</small></span>${UI.toggle(SAVE.pref("vib") !== 0, 'data-k="vib"')}</div>
        <div><span class="ic">${IC.sfx}</span><span class="k">${L("효과음", "Sound effects")}<small>${L("릴 · 공격 · 단추 소리", "Reels, hits and buttons")}</small></span>${UI.toggle(sfx, 'data-k="sfx"')}</div>
        <div><span class="ic"><svg viewBox="0 0 40 40" fill="#97dac6" stroke="#201b14" stroke-width="3.5" stroke-linecap="round"><rect x="10" y="10" width="20" height="20" rx="4"/><path d="M5 10L2 17L6 23L3 30M35 10L38 17L34 23L37 30" fill="none"/></svg></span><span class="k">${L("화면 흔들림", "Screen shake")}<small>${L("전투 중 흔들림과 순간 확대","Battle shake and zoom")}</small></span>${UI.toggle(SAVE.pref("screenShake")!==0, 'data-k="screenShake"')}</div>
        <div><span class="ic"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#f6d27c" stroke="#201b14" stroke-width="3.5"/><path d="M16 11L13 29M26 11L23 29M11 16H30M10 24H29" stroke="#201b14" stroke-width="3.5" stroke-linecap="round"/></svg></span><span class="k">${L("피해 숫자","Damage numbers")}<small>${L("회복·방어 표시는 유지해요","Healing and blocks stay visible")}</small></span>${UI.toggle(SAVE.pref("damageText")!==0, 'data-k="damageText"')}</div>
        <div><span class="ic"><svg><use href="#i-scroll"/></svg></span><span class="k">${L("게임 방법 다시 보기", "How to play")}<small>${L("처음 안내를 연습 판으로 다시 해 봐요", "Replay the first-run tutorial")}</small></span>${UI.btn({t: L("보기", "Play"), color: "green", size: "s", data: 'data-tut="1"'})}</div>
      </div>
      ${UI.feedback()}
      <div class="u-sec">${L("프로필 영웅", "Profile hero")}</div>
      <div class="u-card avs">${SYM.map(s => { const own = SAVE.owns(s.id); return `<span class="${s.id === av ? "on" : ""}${own ? "" : " lock"}" ${own ? `data-av="${s.id}"` : ""}><img src="${ART(s.id)}" alt=""></span>`; }).join("")}</div>
      <div class="u-sec">${L("기록 백업", "Save backup")}</div>
      ${saveNote() ? `<div class="u-card set"><div><span class="k">${saveNote()}</span></div></div>` : ""}
      <div class="u-card set">
        <div><span class="ic">${IC.bak}</span><span class="k">${L("기록 코드 복사", "Copy save code")}<small>${L("메모에 붙여 두면 폰을 바꿔도 이어서", "Keep it in Notes to move to a new phone")}</small></span>${UI.btn({t: L("복사", "Copy"), color: "gold", size: "s", data: 'data-bk="copy"'})}</div>
        <div><span class="ic">${IC.load}</span><span class="k">${L("기록 코드 넣기", "Load save code")}<small>${L("지금 기록을 코드의 기록으로 바꿔요", "Replaces the save on this phone")}</small></span>${UI.btn({t: L("넣기", "Load"), color: "red", size: "s", data: 'data-bk="load"'})}</div>
      </div>
      <div class="u-sec">${L("개인정보", "Privacy")}</div>
      <div class="u-card set"><div><span class="k">${L("이 게임은 개인정보를 모으지 않아요", "This game collects no personal data")}<small>${window.__WEB ? L("기록은 서버에 보내지 않아요. 다른 기기에서 이어 하려면 기록 코드를 복사하세요.", "Saves stay in your browser. Copy your save code to switch devices.") : window.__ANDROID ? L("기록은 이 기기에 저장돼요.", "Progress is saved on this device.") : L("기록은 이 폰과 내 iCloud 에만 남아요. 광고·추적·계정이 없어요", "Progress stays on this phone and in your own iCloud. No ads, tracking or accounts")}</small></span></div></div>
      <div class="cred">Music: Kevin MacLeod (incompetech.com) · CC BY 4.0<br>Sounds: Kenney (kenney.nl) · CC0<br>${L("럭키 라이엇", "Lucky Riot")} · v${window.__VER || "1.0"}</div>`;
    const inp = S.body.querySelector("#pfName");
    const save = () => { const v = inp.value.trim().slice(0, 10) || L("플레이어", "PLAYER"); if (v !== SAVE.pref("name")){ SAVE.pref("name", v); home(); } };
    inp.addEventListener("change", save); inp.addEventListener("blur", save);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") inp.blur(); });
  }
  S.body.addEventListener("click", e => {
    const a = e.target.closest("[data-av]");
    if (a){ SAVE.pref("av", a.dataset.av); window.SND?.tone(880, .06, "triangle", .12); draw(); home(); return; }
    const t = e.target.closest(".u-tog");
    if (t){ const on = !t.classList.contains("on"); t.classList.toggle("on", on);
      if (t.dataset.k === "music") window.SND?.setMusic(on);
      if (["screenShake","damageText"].includes(t.dataset.k)) SAVE.pref(t.dataset.k,on?1:0);
      if (t.dataset.k === "vib"){ SAVE.pref("vib", on ? 1 : 0); if (on) UI.hap("medium"); }
      if (t.dataset.k === "sfx"){ SAVE.pref("sfx", on ? 1 : 0); if (on) window.SND?.tone(880, .06, "triangle", .12); }
      return; }
    const m = e.target.closest("[data-bgm]");
    if (m){ SAVE.pref("bgm", BGM[(bgmAt() + +m.dataset.bgm + BGM.length) % BGM.length][0]); m.parentElement.querySelector("span").textContent = bgmName();
      window.SND?.tone(660, .06, "triangle", .12); window.SND?.setMusic(SND.on()); return; }   // 켜져 있으면 고른 곡으로 바로 바꿔 튼다
    if (e.target.closest("[data-tut]")){ window.SND?.tone(660, .06, "triangle", .12); window.SND?.stop();
      setTimeout(() => location.href = "battle.html?mode=easy&floor=1&learn=practice", 160); return; }
    const sg = e.target.closest(".u-seg span");
    if (sg && sg.closest("[data-k=lang]") && sg.dataset.v !== UI.lang()){
      SAVE.pref("lang", sg.dataset.v);
      location.replace(location.pathname + "?from=battle&prof=1");   // 모든 글자를 새 언어로 다시 그린다 (로딩 화면은 건너뜀)
    }
  });
  S.onclose = () => home();

  // ----- 기록 백업: 기록 코드 = 기록 JSON(localStorage lr_save_v1)을 base64 로. 앱에서는 클립보드가 막힐 수 있어 코드를 글상자에도 보여 준다 -----
  const saveNote = () => SAVE.storage === "off"
    ? L("저장 차단됨 · 브라우저에서 사이트 데이터를 허용하세요", "Saving blocked. Allow site data in your browser.")
    : SAVE.storage === "session"
      ? L("이 탭에만 저장돼요 · 닫기 전에 기록 코드를 복사하세요", "Saved in this tab only. Copy your save code before closing.")
      : "";
  addEventListener("DOMContentLoaded", () => {
    const line = document.querySelector(".lr-debut .lr-poster > span");
    if (line && saveNote()) line.textContent = SAVE.storage === "off" ? L("저장하려면 사이트 데이터를 허용하세요", "Allow site data to save progress") : L("이 탭을 닫으면 기록이 사라져요", "Progress lasts only in this tab");
  });
  const current = () => SAVE.backup();
  const parse = s => { try { const o = typeof s === "string" ? JSON.parse(s) : s; return o && typeof o === "object" && o.v === 1 ? o : null; } catch (e) { return null; } };
  const enc = s => { const b = new TextEncoder().encode(s); let x = ""; for (let i = 0; i < b.length; i += 8192) x += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(x); };
  const dec = c => { try { const x = atob(c.replace(/\s+/g, "")); return parse(new TextDecoder().decode(Uint8Array.from(x, ch => ch.charCodeAt(0)))); } catch (e) { return null; } };
  const lvOf = xp => { let x = +xp || 0, lv = 1; while (x >= 100 + 50 * lv){ x -= 100 + 50 * lv; lv++; } return lv; };   // save.js 의 SAVE.xp 와 같은 셈
  const sum = o => `${L(`레벨 ${lvOf(o.xp)}`, `Lv.${lvOf(o.xp)}`)} · ${L("칩", "Chips")} ${UI.fmt(o.chips)} · ${L("판", "Runs")} ${UI.fmt(o.runs)}`;
  let code = "", pend = null;
  async function clip(){
    const ta = document.getElementById("bkCode"); let ok = false;
    try { await navigator.clipboard.writeText(code); ok = true; } catch (e) {}
    if (!ok && ta){ try { ta.focus(); ta.setSelectionRange(0, code.length); ok = document.execCommand("copy"); } catch (e) {} }   // 옛 방식 (앱 안 file:// 에서 clipboard 가 없을 때)
    if (ta && !ok) ta.setSelectionRange(0, code.length);
    UI.hap(ok ? "success" : "light");
    UI.toast(ok ? L("기록 코드를 복사했어요", "Save code copied") : L("코드를 길게 눌러 복사하세요", "Long-press the code to copy"));
  }
  function copyOpen(){
    const o = current(); if (!o){ UI.toast(L("아직 기록이 없어요", "No save yet")); return; }
    code = enc(JSON.stringify(o));
    UI.panel({color: "#4b7a52", icon: "i-scroll", t: L("기록 코드", "Save code"), body: `<div class="bk">
      <div class="lead">${L("이 코드를 메모나 메일에 붙여 두세요.<br>다른 폰에서 '기록 코드 넣기'로 되살려요.", "Keep this code in Notes or email.<br>Use 'Load save code' on any phone to bring it back.")}<br><b>${sum(o)}</b></div>
      <textarea id="bkCode" readonly>${code}</textarea>
      <div class="bts">${UI.btn({t: L("다시 복사", "Copy again"), color: "gold", size: "s", data: 'data-bk="recopy"'})}</div></div>`});
    clip();
  }
  function loadOpen(){
    pend = null;
    UI.panel({color: "#b03d2c", icon: "i-scroll", t: L("기록 코드 넣기", "Load save code"), body: `<div class="bk">
      <div class="lead">${L("복사해 둔 기록 코드를 붙여 넣으세요.", "Paste a save code you copied before.")}</div>
      <textarea id="bkIn" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="eyJ2IjoxLC..."></textarea>
      <div class="bts">${UI.btn({t: L("확인", "Check"), color: "green", size: "s", data: 'data-bk="check"'})}</div></div>`});
  }
  function check(btn){
    const o = dec(document.getElementById("bkIn")?.value || "");
    if (!o){ UI.hap("error"); UI.shake(btn); UI.toast(L("기록 코드가 맞지 않아요", "That code doesn't work")); return; }
    const now = current();
    // 지금 기록보다 뒤처진 코드는 받지 않는다 (상자를 열어 보고 마음에 안 들면 되돌리는 것 막음). 새 폰(판 0)과 관리자 모드는 그대로 받는다
    if (now && (now.runs || 0) > 0 && !window.ADMIN?.on() && ((o.boxes || 0) < (now.boxes || 0) || (o.xp || 0) < (now.xp || 0))){ UI.hap("error"); UI.shake(btn); UI.toast(L("이 폰의 기록이 코드보다 더 앞서 있어요", "The save on this phone is ahead of that code")); return; }
    pend = o;
    document.querySelector(".u-pnl .bk").innerHTML = `<div class="lead">${L("지금 이 폰의 기록이 지워지고 코드의 기록으로 바뀌어요.<br>되돌릴 수 없어요.", "The save on this phone will be replaced.<br>This can't be undone.")}</div>
      <div class="sum"><div><b>${L("지금", "Now")}</b>${now ? sum(now) : L("기록 없음", "No save")}</div><div class="new"><b>${L("코드", "Code")}</b>${sum(o)}</div></div>
      <div class="bts">${UI.btn({t: L("취소", "Cancel"), color: "gray", size: "s", data: 'data-bk="cancel"'})}${UI.btn({t: L("바꾸기", "Replace"), color: "red", size: "s", data: 'data-bk="apply"'})}</div>`;
  }
  function apply(){
    if (!pend) return;
    if (!SAVE.restore(pend)){ UI.hap("error"); UI.toast(L("저장 실패 · 브라우저 저장 공간을 확인하세요", "Save failed. Check browser storage.")); return; }
    UI.hap("success");
    location.replace(location.pathname + "?from=battle&prof=1");   // 새 기록으로 다시 연다 (로딩 화면은 건너뜀)
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-bk]"); if (!b) return;
    window.SND?.tone(660, .06, "triangle", .12);
    const k = b.dataset.bk;
    if (k === "copy") copyOpen(); else if (k === "recopy") clip(); else if (k === "load") loadOpen();
    else if (k === "check") check(b); else if (k === "cancel") UI.closePanel(); else if (k === "apply") apply();
  });

  // 홈 위쪽 프로필: 영웅 얼굴 · 레벨 · 경험치 고리
  function home(){
    const x = SAVE.xp, img = document.getElementById("avImg"); if (!img) return;
    if(!document.body.classList.contains("lr-debut")) img.src = ART(SAVE.pref("av")); document.getElementById("pLv").textContent = x.lv;
    document.getElementById("avatar").style.setProperty("--xp", Math.round(x.have / x.need * 100));   // 아바타 둘레 경험치 고리
  }
  const open = () => { draw(); S.open(); };
  ["avatar", "who", "gear"].forEach(id => document.getElementById(id)?.addEventListener("click", () => { window.SND?.tone(660, .06, "triangle", .12); open(); }));
  window.PROFILE = {open, home};
  home();
  if (/[?&]prof=1/.test(location.search)) open();   // 언어를 바꾼 뒤 다시 열린 화면
})();
