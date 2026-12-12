// 녹음 효과음 틀기 (sfx.js 의 SFXDATA, Kenney CC0). 홈(sound.js)과 전투(battle.html)가 같이 쓴다.
// SFXP.init(오디오 컨텍스트, 내보낼 곳) 뒤 SFXP.play(이름, 크기, {rate, delay, gap}) → 틀었으면 true. 아직 못 풀었으면 false (부르는 쪽이 합성음을 낸다)
// gap: 같은 소리를 이 초 안에 또 부르면 건너뛴다 (영웅이 많을 때 공격·맞는 소리가 뭉개지지 않게)
window.SFXP = (() => {
  const BUF = {}, last = {}; let AC = null, OUT = null, done = false;
  function load(){
    if (done || !AC || !window.SFXDATA) return; done = true;
    for (const [k, list] of Object.entries({...window.SFXDATA, ...window.LR_CUES})) list.forEach((b64, i) => {
      const s = atob(b64), u = new Uint8Array(s.length); for (let j = 0; j < s.length; j++) u[j] = s.charCodeAt(j);
      try { AC.decodeAudioData(u.buffer, d => { (BUF[k] ||= [])[i] = d; }, () => {}); } catch (e) {}
    });
  }
  function init(ac, out){ if (AC !== ac){ AC = ac; OUT = out; done = false; } load(); }
  function play(k, v = .5, {rate = 1, delay = 0, gap = 0, out = OUT} = {}){
    if (!AC) return false; load(); const L = (BUF[k] || []).filter(Boolean); if (!L.length) return false;
    const now = AC.currentTime; if (gap && now - (last[k] ?? -9) < gap) return true; last[k] = now;
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = L[Math.random() * L.length | 0];
    s.playbackRate.value = rate * (k.startsWith("lr_") ? 1 : .97 + Math.random() * .06); g.gain.value = v; s.connect(g); g.connect(out); s.start(now + delay); return true;
  }
  return {init, play};
})();
