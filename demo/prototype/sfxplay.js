// 녹음 효과음 틀기 (sfx.js 의 SFXDATA, Kenney CC0). 홈(sound.js)과 전투(battle.html)가 같이 쓴다.
// SFXP.init(오디오 컨텍스트, 내보낼 곳) 뒤 SFXP.play(이름, 크기, {rate, delay, gap}) → 틀었으면 true. 아직 못 풀었으면 false (부르는 쪽이 합성음을 낸다)
// gap: 같은 소리를 이 초 안에 또 부르면 건너뛴다 (영웅이 많을 때 공격·맞는 소리가 뭉개지지 않게)
window.SFXP = (() => {
  let AC=null, OUT=null, BUF={}, last={}, bank, cues, timer;
  const priority=["click","chip","lever"];
  const queue=[];
  function decode([key,index,b64]){
    const ac=AC;
    try{
      const raw=atob(b64), bytes=new Uint8Array(raw.length);
      for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);
      ac.decodeAudioData(bytes.buffer,buffer=>{
        if(ac===AC)(BUF[key] ||= [])[index]=buffer;
      },()=>{});
    }catch(e){}   // 개별 파일을 못 읽으면 해당 소리만 합성음으로 대체
  }
  function batch(){
    timer=null;
    if(AC.state==="closed"){queue.length=0;return;}
    const start=performance.now();
    for(let n=0;queue.length && n<4;n++){
      decode(queue.shift());
      if(performance.now()-start>=1.5)break;
    }
    if(queue.length)timer=setTimeout(batch,10);
  }
  function load(){
    if(!AC || AC.state==="closed" || !window.SFXDATA)return;
    // 첫 터치에는 단추·칩·레버를 하나씩만 푼다. 나중에 도착한 효과음 묶음도 한 번만 등록한다.
    if(bank!==window.SFXDATA){
      bank=window.SFXDATA;
      for(const key of priority)if(bank[key]?.length)decode([key,0,bank[key][0]]);
      for(const [key,list] of Object.entries(bank)){
        for(let i=priority.includes(key)?1:0;i<list.length;i++)queue.push([key,i,list[i]]);
      }
    }
    if(cues!==window.LR_CUES){
      cues=window.LR_CUES;
      for(const [key,list] of Object.entries(cues||{}))list.forEach((clip,i)=>queue.push([key,i,clip]));
    }
    if(queue.length && timer==null)timer=setTimeout(batch,10);
  }
  function init(ac,out){
    if(AC!==ac){
      clearTimeout(timer);timer=null;queue.length=0;
      AC=ac;bank=cues=undefined;BUF={};last={};
    }
    OUT=out;load();
  }
  function play(k, v = .5, {rate = 1, delay = 0, gap = 0, out = OUT} = {}){
    if (!AC || AC.state==="closed") return false; load(); const L = (BUF[k] || []).filter(Boolean); if (!L.length) return false;
    const now = AC.currentTime; if (gap && now - (last[k] ?? -9) < gap) return true; last[k] = now;
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = L[Math.random() * L.length | 0];
    s.playbackRate.value = rate * (k.startsWith("lr_") ? 1 : .97 + Math.random() * .06); g.gain.value = v; s.connect(g); g.connect(out); s.start(now + delay); return true;
  }
  return {init, play};
})();
