// 홈·로딩 화면 소리 (전투는 battle.html 안에 따로 있다). 효과음은 녹음(sfx.js, Kenney CC0)이 있으면 그것, 없으면 Web Audio 로 만든 소리. 음악은 앱에 넣어 둔 music/*.m4a (lr_ 로 시작하는 자체 제작곡 + Kevin MacLeod · incompetech.com · CC BY 4.0).
// 아이폰 앱(WKWebView)은 손대지 않아도 재생되게 설정돼 있다. 브라우저가 막으면 첫 터치 때 다시 시도한다.
// 음악 켜짐/꺼짐은 전투의 음악 단추와 같은 설정(localStorage rr_music)을 따른다.
window.SND = (() => {
  let AC = null, master = null;
  const ctx = () => {
    try { if (!AC){ AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination); }
          if (AC.state === "suspended") AC.resume(); window.SFXP?.init(AC, master); } catch (e) {}
    return AC;
  };
  const sfxOn = () => { try { return window.SAVE?.pref("sfx") !== 0; } catch (e) { return true; } };
  let tone = function(f, d, type = "square", v = .2, slide = 0, delay = 0){ if (!sfxOn() || !ctx()) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let noise = function(d, v = .25, hp = 800, delay = 0){ if (!sfxOn() || !ctx()) return; const t = AC.currentTime + delay, n = AC.sampleRate * d | 0, b = AC.createBuffer(1, n, AC.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = "highpass"; f.frequency.value = hp; g.gain.value = v; s.connect(f); f.connect(g); g.connect(master); s.start(t); }
  const arp0 = (base, steps, gap, type = "triangle", v = .14, d = .14) => steps.forEach((s, i) => tone0(base * Math.pow(2, s / 12), d, type, v, 0, i * gap));
  // 녹음 효과음(sfxplay.js)이 풀려 있으면 흔한 합성음을 바꿔 낸다: 짧은 딸깍 → click, 아주 짧은 높은 딸깍 → chip, 레버(낮은 톱니파) → lever,
  // 올라가는 화음(보상) → reward / 긴 것은 fanfare, 짧은 높은 쉭 → slide. 못 틀면 원래 합성음
  const P = (k, v, o) => sfxOn() && window.SFXP?.play(k, v, o);
  const tone0 = tone;
  tone = (f, d, type = "square", v = .2, slide = 0, delay = 0) => {
    const k = type === "triangle" && d <= .04 && f >= 1100 ? "chip" : type === "triangle" && d <= .08 && f >= 400 ? "click" : type === "sawtooth" && f <= 200 && d <= .2 && slide ? "lever" : null;
    if (k && P(k, k === "chip" ? .3 : k === "lever" ? .6 : .4, {delay, gap: k === "chip" ? .04 : 0})) return; tone0(f, d, type, v, slide, delay); };
  const arp = (base, steps, gap, type, v, d) => { if (P(steps.length >= 6 ? "fanfare" : "reward", .55)) return; arp0(base, steps, gap, type, v, d); };
  const noise0 = noise;
  noise = (d, v = .25, hp = 800, delay = 0) => { if (d <= .1 && hp >= 1500 && P("slide", .45, {delay})) return; noise0(d, v, hp, delay); };

  // ----- 음악 -----
  const MU = n => "music/" + n.toLowerCase().replace(/ /g, "_") + ".m4a";   // 앱 안 파일이라 바로 나온다
  const on = () => { try { return localStorage.getItem("rr_music") !== "off"; } catch (e) { return true; } };
  const bgm = new Audio(); bgm.loop = true; bgm.preload = "auto";
  let want = null, vol = .3, fadeT = 0, stopT = 0;
  function fade(to, ms = 1200){ clearInterval(fadeT); const from = bgm.volume, t0 = performance.now();
    fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); bgm.volume = from + (to - from) * k; if (k >= 1) clearInterval(fadeT); }, 40); }
  const pick = n => { try { return n && window.SAVE?.pref("bgm") || n; } catch (e) { return n; } };   // 설정에서 고른 곡 (SAVE.pref("bgm"), 파일 이름). 비어 있으면 자동 = 부른 곡 그대로
  function music(name, v = .3){ clearTimeout(stopT); want = name; vol = v; if (!on() || !name || document.hidden) return; name = pick(name);
    if (!bgm.src.endsWith(MU(name))){ bgm.src = MU(name); resume(MU(name)); }
    bgm.volume = 0; bgm.play().then(() => fade(vol)).catch(() => {}); }          // 막히면 첫 터치 때 다시
  // 페이지를 옮겨도 같은 곡이면 듣던 자리부터 이어 튼다 (홈 ↔ 전투 시작 카드는 둘 다 lr_marquee). 떠날 때 위치를 적어 둔다
  function resume(src){ try { const m = JSON.parse(sessionStorage.getItem("rr_bgm") || "null"); if (!m || m.f !== src) return; const t = m.t + (Date.now() - m.at) / 1000;
    bgm.addEventListener("loadedmetadata", () => { try { bgm.currentTime = bgm.duration ? t % bgm.duration : t; } catch (e) {} }, {once: true}); } catch (e) {} }
  addEventListener("pagehide", () => { if (!bgm.paused && want) try { sessionStorage.setItem("rr_bgm", JSON.stringify({f: MU(pick(want)), t: bgm.currentTime, at: Date.now()})); } catch (e) {} });
  function stop(){ want = null; fade(0, 300); stopT = setTimeout(() => bgm.pause(), 320); }
  // 브라우저가 소리를 막았으면 첫 터치에 풀어 준다
  const unlock = () => { ctx(); if (want && on() && bgm.paused) music(want, vol); };
  addEventListener("pointerdown", unlock, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) bgm.pause(); else if (want && on()) music(want, vol); });
  // 설정에서 음악을 켜고 끌 때
  function setMusic(on){ try { localStorage.setItem("rr_music", on ? "on" : "off"); } catch (e) {} if (on){ if (want) music(want, vol); } else { bgm.pause(); } }
  const timbre = (id,kind) => sfxOn() && ctx() && window.Timbres?.play(AC,master,id,kind,1.5);
  return {ctx, timbre, tone: (...a) => tone(...a), noise: (...a) => noise(...a), arp, play: (k, v, o) => P(k, v, o), music, stop, setMusic, on, get bgm(){ return bgm; }};
})();
