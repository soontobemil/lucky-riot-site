// 공격은 짧은 재질음, 스킬은 고유한 가락, 궁극기는 각 영웅의 종지.
// 처음 듣는 음만 모노 버퍼로 만들어 둔다. 전투 난수나 공격 판정에는 관여하지 않는다.
window.Timbres = (() => {
  // 배음 비율, 두 배음의 세기, 마찰음, 감쇠, 시작 음정/도착 음정, 어택(ms)
  const colors = {
    bell:  [2.72,4.07,.62,.31,.09,3.1,1.00,1],
    glass: [3.98,6.12,.39,.27,.18,4.3,1.01,1],
    brass: [2,3,.75,.54,.08,1.6,.91,11],
    reed:  [3,5,.42,.22,.05,1.4,.96,8],
    felt:  [2,3,.49,.22,.25,4.9,1.15,2],
    steel: [1.48,3.77,.78,.55,.52,4.5,1.08,1],
    rim:   [1.71,2.29,.48,.38,.67,5.2,1.36,1],
    smack: [2,4,.7,.41,.76,4.3,2.35,1],
    pop:   [2,3,.24,.11,.18,4,.55,1],
    hiss:  [1.03,2,.23,.28,1.32,2.4,1.12,4],
    hush:  [.5,1.5,.42,.33,.57,2.4,1.46,7],
    coin:  [1.57,2.38,.77,.29,.12,5,1,1],
    twang: [2.01,3.02,.62,.22,.18,3.7,1.9,2],
    string:[2.002,4.01,.29,.27,.1,2.6,.93,4]
  };
  // 공격 재질, 도착 주파수, 길이(ms), 빠른 겹침, 스킬 악기, 음표(MIDI), 음 간격(ms)
  const parts = {
    bell:       ["bell",  494,172,1,"bell",  [67,62,79],85],
    cherry:     ["pop",   704, 62,2,"felt",  [72,79,72,82],59],
    lemon:      ["hiss",  474,126,1,"pop",   [81,75,74,69],63],
    orange:     ["smack", 161, 69,2,"brass", [53,55,60],69],
    horseshoe:  ["steel", 742,138,1,"steel", [76,72,69,76],73],
    clover:     ["string",659,118,1,"bell",  [67,71,74,79],58],
    bar:        ["rim",   124,141,1,"steel", [55,50,43],93],
    grape:      ["pop",   457, 63,3,"reed",  [60,63,67,70,67],47],
    diamond:    ["glass",1194,134,1,"glass", [79,86,91],77],
    watermelon: ["smack",  95,162,1,"felt",  [48,43,41,36],78],
    heart:      ["string",741,128,1,"string",[69,72,76,81],71],
    skull:      ["hush",  183,160,1,"hush",  [63,57,60],102],
    crown:      ["steel", 322,125,1,"brass", [55,62,67,70],83],
    seven:      ["smack", 126,143,2,"brass", [60,60,67],99],
    star:       ["glass", 988,127,2,"glass", [86,82,79,74],65],
    plum:       ["rim",   228, 99,1,"felt",  [53,50,46],71],
    olive:      ["steel", 511, 79,1,"string",[62,69,74],68],
    banana:     ["twang", 368,132,1,"twang", [64,76,72],87],
    match:      ["hiss",  721, 96,2,"reed",  [65,68,72,77],53],
    pineapple:  ["rim",   374, 63,3,"felt",  [70,74,77,74,70],45],
    luckycat:   ["coin", 1319,114,1,"string",[74,79,83],79],
    popcorn:    ["pop",  1105, 55,3,"pop",   [72,84,76,79,88],53],
    soda:       ["hiss",  862,123,1,"pop",   [69,76,81,88],69],
    strawberry: ["hiss",  557, 60,3,"string",[77,81,84,89],52],
    dynamite:   ["smack",  76,152,2,"brass", [55,54,48,43],88],
    trumpet:    ["brass", 415,129,1,"brass", [67,71,74,77],75],
    jukebox:    ["felt",  262,110,2,"felt",  [60,67,70,64,72],69],
    piggy:      ["rim",   152, 94,1,"coin",  [76,79,84],87],
    dart:       ["rim",   659, 62,1,"glass", [76,88,83],66],
    jester:     ["twang", 598,114,2,"reed",  [72,66,72,78],63],
    genie:      ["hush",  466,157,1,"bell",  [65,68,72,76,77],61],
    blackcat:   ["hush",  584, 77,2,"hush",  [81,80,74,69],58],
    robot:      ["coin", 1013, 78,2,"steel", [67,74,67,74,79],49],
    goose:      ["reed",  410,109,1,"reed",  [67,72,76,72],73],
    dragon:     ["hiss",  156,169,1,"brass", [48,55,58,60,67],58]
  };
  // 음표와 각 음의 시작 시각. 마지막 음은 베이스와 악센트를 겹친다.
  const finales = {
    crown:    [[55,62,67,70,74,79],[0,107,191,280,351,475]],
    seven:    [[60,72,60,76,67,79],[0,55,188,243,383,438]],
    star:     [[91,86,82,79,74,67],[0,48,119,210,324,488]],
    blackcat: [[74,75,74,72,69,63,57],[0,48,107,165,236,315,410]],
    robot:    [[55,67,74,55,67,74,79],[0,58,116,194,252,310,404]],
    goose:    [[72,67,72,76,79,84],[0,106,214,279,345,446]],
    dragon:   [[48,55,58,60,67,70,72,79],[0,59,116,177,246,315,384,461]]
  };

  const rate=22050, cache=new Map(), clocks=new WeakMap();
  const sine=Float32Array.from({length:2048},(_,i)=>Math.sin(i*Math.PI/1024));
  const hz=n=>440*2**((n-69)/12);
  function render(ac,id,kind){
    const [texture,f,d,hits,voice,motif,gap]=parts[id];
    const basic=kind==="attack", final=kind==="ultimate" && finales[id];
    const ms=basic?d+36*(hits-1):final?850:gap*(motif.length-1)+180;
    const clip=ac.createBuffer(1,Math.ceil(rate*ms/1000),rate);
    const data=clip.getChannelData(0);
    let seed=f;
    function note(color,start,frequency,length,gain){
      const [b,c,v,w,noise,decay,bend,rise]=colors[color];
      const offset=Math.floor(rate*start/1000);
      const n=Math.min(Math.floor(rate*length/1000),data.length-offset);
      const step=2048*frequency/rate, a=1000/(rate*rise), tail=1/(n*.22);
      const damp=Math.exp(-decay/n), fall=Math.exp(-7/n);
      let phase=0, envelope=gain, slide=bend-1, smooth=0;
      for(let i=0;i<n;i++){
        phase+=step*(1+slide);
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const z=seed/2147483648-1;
        smooth+=(z-smooth)*(frequency<225 ? .14 : .48);
        const brush=color==="hiss"?z-smooth:smooth;
        const strike=v*sine[(phase*b)&2047]+w*sine[(phase*c)&2047]+brush*noise;
        data[offset+i]+=envelope*Math.min(1,i*a,(n-1-i)*tail)*
          (sine[phase&2047]+strike*(.38+.62*envelope/gain));
        envelope*=damp;slide*=fall;
      }
    }
    // 스킬 가락 밑의 스침, 질주, 불길. 소리는 작은 스피커에서도 구분되게 중역에 둔다.
    function sweep(start,len,from,to,weight,air){
      const offset=Math.floor(start*rate/1000), n=Math.min(Math.round(len*rate/1000),data.length-offset);
      let phase=0,z=0;
      for(let j=0;j<n;j++){
        const r=j/n;
        phase+=2048/rate*(from+(to-from)*r);
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        z+=((seed/2147483648-1)-z)*.31;
        const env=weight*4*r*(1-r);
        data[offset+j]+=env*(sine[phase&2047]+sine[(2*phase)&2047]*.39+z*air);
      }
    }
    if(basic){
      for(let i=0;i<hits;i++)note(texture,i*36,f*[1,1.19,.86][i],d,1-i*.17);
      if(texture==="hiss" || texture==="hush")sweep(0,d,f*.7,f*.24,.53,2.7);
      if(texture==="smack" || texture==="rim")sweep(0,d*.7,f*1.4,f*.42,.63,1);
      if(texture==="steel" || texture==="coin")note("rim",6,f*.56,d*.55,.63);
      if(id==="goose" || id==="trumpet")sweep(4,d*.85,f*.92,f*1.08,.45,.32);
    }else{
      const [line,times]=final||[motif,motif.map((_,i)=>Math.round(gap*(i-(i%2)*.11)))];
      note(texture,0,f,d,.63);
      line.forEach((n,i)=>{
        const last=i===line.length-1;
        note(voice,times[i],hz(n),last?(final?340:180):final?169:117,last?1:.76);
        if(final && (i===0 || last)){
          note("felt",times[i],hz(n-12),277,.7);
          note("bell",times[i]+9,hz(n+7),227,.39);
        }
      });
      if(final){
        const end=times[times.length-1];
        switch(id){
          case "crown": // 대관식의 낮은 5도와 금관 합주
            note("brass",34,147,259,.59);note("brass",end,294,343,.75);
            note("brass",end+12,466,290,.59);break;
          case "seven": // 릴 세 칸이 한 칸씩 멈춘다
            for(let j=0;j<3;j++){
              note("rim",182*j+14,236,122,.98);note("coin",182*j+95,990+j*164,236,.61);
            }
            break;
          case "star": // 느려지는 초침
            for(const t of [4,64,148,275,466])note("rim",t,766,32,.56);
            sweep(12,570,736,118,.19,.37);break;
          case "blackcat": // 번갈아 드는 아홉 발톱
            for(let j=0;j<9;j++)sweep(58*j,68,j%2?668:812,246,.34,2.9);
            break;
          case "robot":
            sweep(26,263,147,1428,.31,.41);sweep(296,451,1600,128,.44,.32);break;
          case "goose":
            sweep(12,176,360,511,.47,.32);sweep(166,176,447,311,.51,.32);
            for(let j=0;j<4;j++)note("coin",416+j*58,978+147*j,164,.52);
            break;
          case "dragon":
            sweep(0,707,81,329,.59,2.45);note("brass",end,392,316,.47);
            note("hiss",end,147,292,.77);break;
        }
      }
    }
    // 음색별 피크 편차를 보정하면서 동시 재생에도 여유를 둔다.
    let peak=.001,sum=0;
    for(let i=0;i<data.length;i++){peak=Math.max(peak,Math.abs(data[i]));sum+=data[i]*data[i];}
    const rms=Math.sqrt(sum/data.length);
    const g=Math.min((basic ? .175 : final ? .36 : .269)/peak,(basic ? .038 : final ? .079 : .058)/rms);
    for(let j=0;j<data.length;j++)data[j]*=g;
    return clip;
  }

  // 한 번에 여러 칸이 발동해도 한 가락만 들린다. 궁극기에는 별도의 자리를 둔다.
  const gaps={attack:.072,skill:.184,ultimate:.38};
  function play(ac,out,id,kind="attack",volume=1){
    if(!ac || !out || ac.state==="closed" || !Array.isArray(parts[id]) || !Number.isFinite(gaps[kind]))return false;
    if(out.gain?.value===0 || !(volume>0))return true;
    let times=clocks.get(ac);
    if(!times){times={};clocks.set(ac,times);}
    const t=ac.currentTime;
    if(t-(times[kind]??-1)<gaps[kind])return true;
    if(kind==="attack" && (t-(times.skill??-1)<.12 || t-(times.ultimate??-1)<.29))return true;
    times[kind]=t;
    const key=id+"/"+kind;
    if(!cache.has(key))cache.set(key,render(ac,id,kind));
    const src=ac.createBufferSource(), gain=ac.createGain();
    src.buffer=cache.get(key);gain.gain.value=Math.min(volume,1.5);
    src.connect(gain);gain.connect(out);src.start();
    return true;
  }
  return {play};
})();
