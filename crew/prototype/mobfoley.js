// 몬스터의 소품에서 나는 소리. 시간은 ms, 음높이는 Hz. 전투와 별개인 고정 난수로 짧은 모노 샘플을 합성한다.
window.MobFoley=(()=>{
  const rate=22050, sine=Float32Array.from({length:2048},(_,i)=>Math.sin(i*Math.PI/1024));
  // 피격과 퇴장 길이. 첫 소리는 항상 0ms에서 시작한다.
  const span={
    chip_red:[99,320],chip_blue:[138,417],card:[107,358],roulette_ball:[130,393],
    dice:[104,392],drone:[143,435],lucky_chip:[150,450],thief:[107,388],
    medic:[138,440],gold_chip:[184,617],pip:[82,266]
  };
  const ids=Object.keys(span), samples=new Map(), clocks=new WeakMap();
  const jobs=ids.flatMap(id=>[id+"/hit",id+"/death"]);
  function render(ac,id,death){
    const length=span[id][+death];
    const clip=ac.createBuffer(1,Math.ceil(length*rate/1000),rate),data=clip.getChannelData(0);
    let seed=1963+ids.indexOf(id)*37+length;
    const start=ms=>Math.round(ms*rate/1000);
    // 배음이 정수배가 아니면 쇠와 유리, 짧은 피치 하강은 고무와 나무가 된다.
    function note(at,ms,f,to,g,partial=2,level=.2,decay=4,bend=5){
      const off=start(at),n=Math.min(start(ms),data.length-off);
      const rise=1/16,release=5/n,damp=Math.exp(-decay/n),slope=Math.exp(-bend/n);
      const target=to*2048/rate;
      let delta=(f-to)*2048/rate,phase=0;
      for(let j=0;j<n;j++){
        phase+=target+delta;
        const wave=sine[phase&2047]+level*sine[(phase*partial)&2047];
        data[off+j]+=wave*g*Math.min(1,j*rise,(n-j-1)*release);
        g*=damp;delta*=slope;
      }
    }
    // 서로 다른 주파수의 필터 두 개로 종이 마찰, 바람, 딱딱한 재질의 어택을 만든다.
    function brush(at,ms,g,cut=.7,rise=1,d=4){
      const off=start(at),n=Math.min(start(ms),data.length-off);
      const attack=1/start(rise),release=4/n,decay=Math.exp(-d/n);
      let hi=0,lo=0;
      for(let j=0;j<n;j++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        hi+=(seed/2147483648-1-hi)*cut;
        lo+=(hi-lo)*cut*.32;
        data[off+j]+=(hi-lo)*g*Math.min(1,j*attack,(n-j-1)*release);
        g*=decay;
      }
    }
    function thud(at,f,g){
      note(at,96,f*2.55,f,g,2.08,.28,4.6,15);
      brush(at,46,1.6*g,.45);
    }
    function clack(at,f,g){
      note(at,43,f*1.1,f,g,2.78,.49,6,14);
      note(at,24,f*1.73,f*1.6,.37*g,2.2,.26,5);
      brush(at,24,1.5*g,.97,.5);
    }
    function chime(at,f,g,ms=182){
      note(at,ms,f,f,g,2.68,.42,3.8);
      note(at,ms*.58,f*1.46,f*1.45,.37*g,2.4,.28);
      brush(at,29,.64*g,.83);
    }
    function wing(at,g){
      brush(at,54,g,.39,13,2.3);
      note(at+4,43,360,730,.15*g,1.5,.6,3,1.4);
    }
    switch(id){
      case "chip_red":
        thud(0,173,1);clack(4,692,.46);
        if(death){
          note(21,191,765,189,.61,2,.28,2.4,1.83);
          [91,147,191,219,242].forEach((t,i)=>clack(t,1204-i*84,.62-.074*i));
        }
        break;
      case "chip_blue":
        thud(0,104,1);chime(1,384,.93,142);clack(7,1043,.6);
        if(death){
          note(32,197,410,102,.62,3.1,.48,2.9,1.2);
          thud(149,91,1.15);chime(159,588,.69);
          chime(196,1191,.55);clack(278,825,.44);clack(343,772,.23);
        }
        break;
      case "card":
        brush(0,22,1.4,.99,.5);brush(3,83,2.1,.45,8);
        note(1,76,1157,306,.58,2.24,.13,5,4);
        if(death){
          for(let j=0;j<14;j++)brush(24+7*j+j*j*.42,10+j,1.13-.04*j,j%2 ? .43 : .82,.64);
          [111,173,222,264].forEach((t,i)=>{
            brush(t,62,1.33-i*.19,.41,9,2.4);
            note(t,78,973-i*119,551-i*99,.42-i*.066,2.7,.22,3,2);
          });
        }
        break;
      case "roulette_ball":
        clack(0,1313,.68);
        note(0,129,215,637,.94,1.96,.24,3,3.3);
        if(death){
          note(56,163,801,186,.7,1.96,.26,1.6,1.68);
          [152,236,290,326].forEach((t,i)=>{
            note(t,99-i*12,174+i*37,393+i*115,.86-.12*i,2,.31,4);
            clack(t,1239,.36-i*.055);
          });
        }
        break;
      case "dice":
        clack(0,592,1);clack(17,841,.69);thud(2,217,.51);
        if(death){
          brush(30,94,1,.5,9,2);
          [71,96,162,190,230,250,283,299,326,347].forEach((t,i)=>
            clack(t,(i%2?1136:750)-i*11,1.04-i*.083));
        }
        break;
      case "pip":
        clack(0,1515,.91);note(2,82,802,481,.69);
        if(death)[58,114,151,203].forEach((t,i)=>clack(t,1871-i*182,1-.19*i));
        break;
      case "drone":
        note(0,118,1750,261,.74,2.23,.42,3,4);
        for(let j=0;j<4;j++)brush(12*j,9,1.4,.91,.5);
        if(death){
          note(37,287,962,94,.48,2.94,.31,1.82,1.4);
          for(let j=0;j<13;j++)brush(53+j*5+j*j*1.28,17+j,.95,.51,.7);
          note(261,159,389,87,.69,3,.39,3.1,2.9);brush(295,97,1.04,.92,1.3);
        }
        break;
      case "lucky_chip":
        chime(0,1175,.81,123);wing(7,1.04);wing(52,.78);
        if(death){
          [784,1175,1568,1976].forEach((f,i)=>chime([30,85,124,208][i],f,.68-i*.073,229));
          wing(133,.48);
        }
        break;
      case "thief":
        brush(0,74,1.86,.42,.8);note(0,87,503,154,.86,2.05,.36);
        clack(22,515,.48);
        if(death){
          brush(37,112,1.21,.32,23,1.25);thud(108,115,.76);
          [91,131,185,221,273].forEach((t,i)=>chime(t,[1381,1081,1635,1258,1721][i],.68-i*.076,116));
        }
        break;
      case "medic":
        thud(0,146,.74);note(0,109,431,757,.8,2,.22,3.76);
        note(71,110,319,192,.52,2,.24);
        if(death){
          [1046,784,587].forEach((f,i)=>note(82+i*74,196,f*.84,f,.68,3,.18,3,13));
          chime(236,1175,.28);wing(263,.62);
        }
        break;
      case "gold_chip":
        thud(0,97,.8);chime(0,588,.98,184);chime(8,880,.54,151);
        if(death){
          note(14,373,314,116,.69,3,.47,2.8,2.46);
          brush(63,299,1.08,.92,22,2.37);
          [784,988,1175,1568].forEach((f,i)=>chime([114,159,201,267][i],f,.61,290));
          thud(285,131,.86);chime(336,392,.42,277);
        }
        break;
    }
    const big=id==="gold_chip";
    let peak=0,sum=0;
    for(let i=0;i<data.length;i++){
      const x=data[i]/(1+.64*Math.abs(data[i]));
      data[i]=x;peak=Math.max(peak,Math.abs(x));sum+=x*x;
    }
    const limit=death?(big ? .31 : .25):.158,energy=death?(big ? .069 : .048):.032;
    const weight=Math.min(limit/peak,energy/Math.sqrt(sum/data.length));
    for(let i=0;i<data.length;i++)data[i]*=weight;
    return clip;
  }
  // 샘플은 초기에 한 번만 만들며 한 작업에서 하나씩 준비한다. 첫 공격이 먼저 들어오면 해당 샘플만 즉시 만든다.
  function sample(ac,key){
    if(!samples.has(key)){
      const [id,kind]=key.split("/");
      samples.set(key,render(ac,id,kind==="death"));
    }
    return samples.get(key);
  }
  let warming=false;
  function warm(ac){
    if(!ac || warming || samples.size===jobs.length || ac.state==="closed")return;
    warming=true;
    let index=0;
    function step(){
      if(ac.state==="closed" || index===jobs.length){warming=false;return;}
      sample(ac,jobs[index++]);
      setTimeout(step,12);
    }
    setTimeout(step,0);
  }
  // 처치 효과는 피격보다 우선한다. 한번에 몰린 소리는 뒤늦게 줄줄이 재생하지 않는다.
  function play(ac,out,id,kind="hit",dense=false){
    if(!ac || !out || ac.state==="closed" || !Array.isArray(span[id]) || (kind!=="hit" && kind!=="death"))return false;
    if(out.gain?.value===0)return true;
    let clock=clocks.get(ac);
    if(!clock){clock={hit:-1,death:-1,mini:-1};clocks.set(ac,clock);}
    const now=ac.currentTime,mini=id==="gold_chip" && kind==="death";
    if(kind==="hit" && (now-clock.hit<(dense ? .124 : .082) || now-clock.death<.055))return true;
    if(kind==="death" && (mini?now-clock.mini<.38:now-clock.death<(dense ? .158 : .104)))return true;
    clock[kind]=now;
    if(mini)clock.mini=now;
    const src=ac.createBufferSource();
    src.buffer=sample(ac,id+"/"+kind);
    if(dense && !mini){
      const gain=ac.createGain();gain.gain.value=.74;
      src.connect(gain);gain.connect(out);
    }else src.connect(out);
    src.start();
    return true;
  }
  return {ids,warm,play};
})();
