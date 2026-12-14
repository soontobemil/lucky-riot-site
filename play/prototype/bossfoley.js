// 보스 하나당 피격과 퇴장 각 한 곡. 타격은 0ms, 부품이 튀는 박자는 BossMotion의 0.16 지점부터.
window.BossFoley=(()=>{
  const duration={b07:[185,918],dealer:[166,891],wheel:[194,913],twins:[204,931],vault:[220,948],house:[217,956]};
  const ids=Object.keys(duration),rate=24000,frames=ms=>Math.round(ms*rate/1000);
  const sine=Float32Array.from({length:4096},(_,i)=>Math.sin(i*Math.PI/2048));
  const clips=new Map(),waiting=new Set(),clocks=new WeakMap();

  function compose(ac,id,death){
    const n=frames(duration[id][+death]),buffer=ac.createBuffer(1,n,rate),x=buffer.getChannelData(0);
    // 연출 때문에 뽑기 난수가 바뀌지 않는다.
    let seed=n+ids.indexOf(id)*671;
    function hiss(at,ms,g,cut=.6,rise=.5,decay=4){
      const first=frames(at),len=Math.min(frames(ms),n-first);
      const damp=Math.exp(-decay/len),slope=1/frames(rise);
      let h=0,l=0;
      for(let j=0;j<len;j++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        h+=(seed/2147483648-1-h)*cut;
        l+=(h-l)*cut*.26;
        x[first+j]+=(h-l)*g*Math.min(1,j*slope,5*(len-j-1)/len);
        g*=damp;
      }
    }
    // 음높이 활주와 잔향을 독립적으로 지정한다. 배음 간격이 넓으면 맑은 금속, 정수배면 관악기와 고무에 가깝다.
    function voice(at,ms,f,to,g,partial=2,mix=.32,decay=4,bend=6,rise=.45){
      const first=frames(at),len=Math.min(frames(ms),n-first),slope=1/frames(rise);
      const damp=Math.exp(-decay/len),curve=Math.exp(-bend/len),end=to*4096/rate;
      let change=(f-to)*4096/rate,p=0;
      for(let j=0;j<len;j++){
        p+=end+change;
        const wave=sine[p&4095]+mix*sine[(p*partial)&4095];
        x[first+j]+=g*wave*Math.min(1,j*slope,5*(len-j-1)/len);
        g*=damp;change*=curve;
      }
    }
    function impact(at,f,g,ms=125){
      voice(at,ms,f*3.8,f,g,2,.55,4,19);
      hiss(at,ms*.46,g*1.8,.54,.25);
    }
    function knock(at,f,g){
      voice(at,46,f*1.08,f,g,2.63,.5,6,21);
      hiss(at,21,1.9*g,.96,.25);
    }
    function ring(at,f,g,ms){
      voice(at,ms,f,f,g,2.65,.37,3.65);
      voice(at,ms*.67,f*1.51,f*1.49,g*.45,3.07,.29);
      hiss(at,24,g,.78);
    }
    function brass(at,ms,f,to,g){
      voice(at,ms,f,to,g,2,.76,1.7,3,8);
      voice(at,ms*.91,3*f,3*to,g*.42,1.67,.63,2,4,14);
      voice(at+7,ms*.86,f*.998,to*1.01,g*.6,4,.36,1.9,2,10);
    }
    switch(id){
      case "b07":
        // 양철판과 전기 접점. 볼트가 튀고 사이렌이 끊기며 모터가 멎는다.
        impact(0,113,1);ring(0,536,.78,death?332:166);
        voice(4,103,250,162,.44,3,.56,3,3);
        for(const t of [11,28,57,63])hiss(t,12,1.2,.97,.4);
        if(death){
          voice(55,188,384,724,.49,3,.38,.82,1.41,14);
          voice(227,334,655,96,.65,3,.4,1.86,2.6,5);
          for(const t of [158,171,195,224,329,341,354])hiss(t,21,1.08,.88);
          [166,262,395,451,562,650,708,743].forEach((t,j)=>{
            const f=[957,742,1240,649,1070,826,1180,912][j];
            ring(t,f,.57-.052*j,136);knock(t,f*.64,.63-.052*j);
          });
          impact(458,79,1.4,240);hiss(482,236,1.76,.3,5);
          voice(589,298,217,43,.55,4,.5,2.8,2);
        }
        break;
      case "dealer":
        // 카드 모서리의 찰싹 소리와 얼음. 카드를 부채처럼 펼치고 유리 조각이 쏟아진다.
        hiss(0,41,2.7,.93,.35);voice(0,84,969,213,.91,2.46,.29,4,3);
        ring(7,1514,.51,152);hiss(24,83,2.4,.48,12,2);
        if(death){
          impact(10,133,1.07,222);hiss(35,280,2.1,.52,60,1.75);
          for(let j=0;j<17;j++){
            const t=66+6*j+.49*j*j;
            hiss(t,13,1.92,.94,.32);voice(t,23,918-27*j,355,.34,2,.4,4,4);
          }
          voice(91,267,423,1270,.36,2,.31,1.46,1.5,28);
          hiss(281,337,1.51,.85,2,2.81);impact(281,103,1.44,182);
          [1760,1218,2044,1480,986,2217,1330,880,1875,1153,810,1479].forEach((f,j)=>
            ring(283+16*j+j*j*2.27,f,.45-.021*j,214));
          [474,595,702].forEach((t,j)=>hiss(t,146,1.55-.34*j,.49,30,2));
        }
        break;
      case "wheel":
        // 회전판 톱니가 멈추고 흰 공만 따로 튀며 구른다.
        knock(0,1263,.94);voice(0,173,363,139,.64,3.02,.57,3,4);
        [18,42,76,123].forEach((t,j)=>knock(t,1090-139*j,.78-.093*j));
        ring(83,1189,.24,106);
        if(death){
          voice(61,444,212,738,.46,3,.31,1.23,1.36,23);
          hiss(80,472,1.55,.35,90,1.45);
          for(let j=0;j<21;j++)knock(136+9*j+.54*j*j,1560-45*j,.62-.008*j);
          voice(273,342,713,74,.57,2,.22,1.96,2,19);
          impact(490,86,1.43,224);
          [517,665,755,812,851].forEach((t,j)=>{
            const f=1350-j*43;
            knock(t,f,.82-.116*j);voice(t,100-j*12,324,801-j*72,.63-.099*j,2.01,.34,3,3);
          });
        }
        break;
      case "twins":
        // 나무 주사위 두 목소리가 부딪힌 뒤 높낮이가 갈라진다.
        knock(0,645,1);voice(0,129,212,474,.84,2,.29,2.8,2);
        knock(58,938,.83);voice(58,143,639,266,.74,2,.44,3.26,2.87);
        if(death){
          impact(131,92,1.2,143);impact(224,76,1.22,197);
          hiss(224,89,1.8,.72);knock(230,829,1.1);
          voice(241,382,231,885,.61,2,.49,1.7,2,10);
          voice(266,393,569,79,.76,2,.38,1.58,2,10);
          [423,544,633,697,745,782].forEach((t,j)=>{
            const g=.91-.132*j;
            knock(t,571-j*31,g);knock(t+33,927-j*32,g*.89);
            impact(t+17,117+j*8,g*.71,105);
          });
          ring(752,990,.27,158);
        }
        break;
      case "vault":
        // 두꺼운 문짝과 빗장. 다이얼이 풀리며 중저음의 공명 뒤로 금화가 구른다.
        impact(0,71,1.19,death?320:211);
        voice(0,death?376:209,194,188,.92,2.27,.53);
        ring(2,341,.83,204);knock(63,895,.73);knock(84,497,.67);
        voice(66,140,935,891,.4,2.61,.57,3.7);
        if(death){
          [106,128,154,188,229].forEach((t,j)=>knock(t,641-j*57,.73));
          impact(247,64,1.44,421);hiss(256,324,2.1,.23,14,2);
          voice(252,423,138,67,.78,3,.63,2.4,3);
          voice(270,348,479,114,.4,2.77,.51,2.58,3,30);
          [784,988,1175,1568,1976,1175,784].forEach((f,j)=>{
            const t=[331,375,418,486,549,629,710][j];
            ring(t,f,.58-.038*j,277);knock(t+13,1410-j*48,.26);
          });
        }
        break;
      case "house":
        // 지팡이를 짚고 뮤트 브라스가 답한다. 퇴장은 빅밴드의 마지막 한 마디.
        impact(0,131,1.09);knock(0,882,.87);brass(7,192,351,228,.64);
        ring(41,1318,.38,161);
        if(death){
          brass(139,175,250,294,.64);brass(151,148,343,370,.41);
          hiss(138,238,1.27,.76,35,1.41);
          brass(282,151,314,246,.7);brass(287,146,405,370,.42);
          impact(414,82,1.4,279);
          brass(420,385,238,196,.84);brass(425,362,304,294,.48);brass(429,338,420,392,.35);
          hiss(423,506,1.29,.89,6,3.7);
          [988,1175,1568,1976,2349].forEach((f,j)=>ring(526+j*51,f,.44-j*.034,213));
        }
        break;
    }
    // 짧은 방의 반사음과 소프트 리미터를 샘플에 합쳐 전투 중 처리 비용을 없앤다.
    const delay=frames(death?57:23);
    let peak=0,energy=0;
    for(let i=0;i<n;i++){
      let y=x[i];
      if(i>=delay)y+=x[i-delay]*(death ? .22 : .15);
      y=y/(1+.79*Math.abs(y))*Math.min(1,(n-i-1)/288);
      x[i]=y;peak=Math.max(peak,Math.abs(y));energy+=y*y;
    }
    const gain=Math.min((death ? .46 : .21)/peak,(death ? .11 : .046)/Math.sqrt(energy/n));
    for(let i=0;i<n;i++)x[i]*=gain;
    return buffer;
  }
  function sample(ac,id,kind){
    const key=id+"/"+kind;
    if(!clips.has(key))clips.set(key,compose(ac,id,kind==="death"));
    return clips.get(key);
  }
  function warm(ac,id){
    if(!ac || ac.state==="closed" || !ids.includes(id) || waiting.has(id) || clips.has(id+"/death") && clips.has(id+"/hit"))return;
    waiting.add(id);
    setTimeout(()=>{
      if(ac.state==="closed"){waiting.delete(id);return;}
      sample(ac,id,"hit");
      setTimeout(()=>{
        if(ac.state!=="closed")sample(ac,id,"death");
        waiting.delete(id);
      },17);
    },0);
  }
  function play(ac,out,id,kind="hit"){
    if(!ac || !out || ac.state==="closed" || !ids.includes(id) || (kind!=="hit" && kind!=="death"))return false;
    if(out.gain?.value===0)return true;
    let times=clocks.get(ac);
    if(!times){times=new Map();clocks.set(ac,times);}
    let clock=times.get(id);
    if(!clock){clock={hit:-1,death:-1};times.set(id,clock);}
    const t=ac.currentTime;
    if(kind==="hit" && t-clock.hit<.125)return true;
    // 분열체가 함께 쓰러지면 둘째 퇴장음은 잠깐 화음을 얹는다. 어느 쪽도 늦게 시작하지 않는다.
    const pair=kind==="death" && t-clock.death<.23;
    clock[kind]=t;
    const src=ac.createBufferSource();src.buffer=sample(ac,id,kind);
    if(pair){
      const gain=ac.createGain();gain.gain.value=.48;
      src.playbackRate.value=1.189207;src.connect(gain);gain.connect(out);
    }else src.connect(out);
    src.start();
    return true;
  }
  return {ids,warm,play};
})();
