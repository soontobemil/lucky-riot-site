// 영웅마다 고유 효과음 ("목소리"). 전투(소환·합치기), CREW(영웅을 누르거나 넘길 때), 행운 상자(한 장씩 뒤집을 때·새 영웅 소개)에서 낸다.
// 홈은 sound.js(SND), 전투는 battle.html 의 tone/noise 를 넘겨서 부른다: VOICE.play(id, {tone, noise, P}, 크기)
// 한 영웅: w 파형 · b 기본 음 · n 반음 차례 · g 음 사이(초) · d 길이 · v 크기 · sl 미끄러짐(끝 음 배수) · s 녹음 소리 [이름, 빠르기] · z 잡음 [길이, 크기, 높이 거름]
// 홈의 SND.tone 은 짧은 세모파(0.08초 이하)를 딸깍 녹음으로 바꿔 내서, 세모파는 0.09초 이상으로 둔다
window.VOICE = (() => {
  const V = {
    bell:       {w: "sine", b: 1318, n: [0, 12], g: .12, d: .45, v: .12},
    cherry:     {w: "square", b: 988, n: [0, 0, 7], g: .07, d: .07, v: .06},
    lemon:      {w: "sawtooth", b: 660, n: [0], d: .25, v: .07, sl: .55},
    orange:     {w: "square", b: 220, n: [0, -5], g: .1, d: .1, v: .1, s: ["punch", .8]},
    horseshoe:  {w: "sine", b: 1568, n: [0, 4], g: .08, d: .3, v: .09, s: ["metal", 1.3]},
    clover:     {w: "triangle", b: 784, n: [0, 4, 7, 12], g: .06, d: .1, v: .12},
    bar:        {w: "square", b: 147, n: [0, 0], g: .12, d: .14, v: .12},
    grape:      {w: "triangle", b: 523, n: [0, 3, 7, 3], g: .07, d: .1, v: .12},
    diamond:    {w: "sine", b: 2093, n: [0, 7, 12], g: .05, d: .25, v: .07, s: ["shine", 1.1]},
    watermelon: {w: "sine", b: 110, n: [0, -2], g: .15, d: .25, v: .25, z: [.1, .2, 120]},
    heart:      {w: "sine", b: 659, n: [0, 4, 7], g: .1, d: .2, v: .12, sl: 1.15},
    skull:      {w: "triangle", b: 392, n: [0, 6, 0, 6], g: .09, d: .12, v: .12},
    crown:      {w: "square", b: 523, n: [0, 4, 7, 12], g: .09, d: .12, v: .07},
    seven:      {w: "square", b: 262, n: [0, 7], g: .1, d: .15, v: .09, s: ["boom", 1.2]},
    star:       {w: "triangle", b: 1046, n: [0, 4, 7, 11, 14], g: .05, d: .12, v: .1, s: ["zap", 1.4]},
    plum:       {w: "square", b: 196, n: [0], d: .12, v: .1, s: ["punch", .7]},
    olive:      {w: "triangle", b: 587, n: [0, 5], g: .09, d: .1, v: .12, s: ["slice", .9]},
    banana:     {w: "triangle", b: 440, n: [0], d: .3, v: .14, sl: 2},
    match:      {w: "sawtooth", b: 880, n: [0], d: .2, v: .05, sl: 1.5, z: [.25, .15, 1200]},
    pineapple:  {w: "sawtooth", b: 330, n: [0, 0, 3], g: .07, d: .09, v: .06},
    luckycat:   {w: "sine", b: 880, n: [0, 5], g: .14, d: .22, v: .1, sl: 1.3, s: ["chip", 1.5]},
    popcorn:    {w: "square", b: 1200, n: [0, 5, 2, 7], g: .06, d: .04, v: .05, s: ["pop", 1.4]},
    soda:       {w: "sine", b: 523, n: [0], d: .2, v: .12, sl: 2, z: [.3, .06, 1200]},
    strawberry: {w: "triangle", b: 880, n: [0, 7], g: .06, d: .09, v: .12, s: ["slice", 1.3]},
    dynamite:   {w: "sawtooth", b: 1200, n: [0], d: .15, v: .03, sl: .8, z: [.15, .15, 1200], s: ["boom", .9]},
    trumpet:    {w: "sawtooth", b: 466, n: [0, 4, 7, 10], g: .09, d: .12, v: .06},
    jukebox:    {w: "square", b: 392, n: [0, 4, 7, 12, 7], g: .08, d: .1, v: .05},
    piggy:      {w: "square", b: 523, n: [0], d: .1, v: .08, sl: .7, s: ["coins", 1]},
    dart:       {w: "sine", b: 1568, n: [0], d: .08, v: .1, z: [.05, .2, 400], s: ["slice", 1.6]},
    jester:     {w: "square", b: 784, n: [0, 4, 0, 7], g: .07, d: .08, v: .05, s: ["bell", 1.6]},
    genie:      {w: "sine", b: 523, n: [0, 3, 7, 10, 14], g: .08, d: .3, v: .1, s: ["shine", .8]},
    blackcat:   {w: "sawtooth", b: 622, n: [0], d: .35, v: .05, sl: .6},
    robot:      {w: "square", b: 330, n: [0, 12, 0, 12], g: .06, d: .06, v: .05, s: ["zap", 1]},
    goose:      {w: "square", b: 392, n: [0, 0], g: .12, d: .1, v: .08, sl: .8},
    dragon:     {w: "sawtooth", b: 110, n: [0], d: .5, v: .12, sl: 1.8, z: [.4, .2, 200], s: ["ult", 1.1]},
  };
  const IDS = Object.keys(V);
  function play(id, api, vol = 1){
    const m = V[id]; if (!m || !api) return false;
    (m.n || []).forEach((s, i) => api.tone?.(m.b * Math.pow(2, s / 12), m.d, m.w, m.v * vol, m.sl || 0, i * (m.g || 0)));
    if (m.z) api.noise?.(m.z[0], m.z[1] * vol, m.z[2]);
    if (m.s) api.P?.(m.s[0], .4 * vol, {rate: m.s[1]});
    return true;
  }
  // 공격 소리 빠르기: 같은 갈래(근접·원거리·마법)라도 영웅마다 조금씩 다르게 들리게
  const rate = id => { const i = IDS.indexOf(id); return i < 0 ? 1 : .82 + (i % 7) * .07; };
  return {play, rate, has: id => !!V[id]};
})();
