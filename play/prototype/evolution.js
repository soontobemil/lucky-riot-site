// 전투 중 레전더리 강화. 각성(누적 공격 수)과 영구 성장 수치는 그대로 둔다.
const Evolution = (() => {
  const legends = {
    crown: {cycle:6, ink:"#a43923", motif:"M-9 -6L-4 -1L0 -8L4 -1L9 -6L7 4H-7ZM-7 6H7V8H-7Z",
      hint:["왕좌 · 왕관 지속 +2초","Throne · crown lasts 2s more"]},
    seven: {cycle:7, ink:"#b21828", motif:"M-7 -8H7V-4L-1 8H-7L1 -3H-7Z",
      hint:["연쇄 잭팟 · 추가 폭발 3회","Jackpot · 3 bonus blasts"]},
    star: {cycle:5, ink:"#265498", motif:"M0 -10L3 -3L10 -3L5 2L6 9L0 5L-6 9L-5 2L-10 -3L-3 -3Z",
      hint:["유성우 · 멈춘 적 최대 5명 타격","Meteors hit up to 5 frozen foes"]},
    blackcat: {cycle:5, ink:"#57268e", motif:"M-8 -9L-3 -5H3L8 -9V2Q0 13 -8 2ZM-6 -2L-2 2V-1ZM6 -2L2 2V-1Z",
      hint:["그림자 발톱 · 불운 3명 추가타","Claws hit up to 3 jinxed foes"]},
    robot: {cycle:12, ink:"#174664", motif:"M-8 -6H8V6H-8ZM-5 -2H5V2H-5ZM-2 -9H2V-7H-2Z",
      hint:["집중 광선 · 방패에 더 강함","Focus beam · bonus vs shields"]},
    goose: {cycle:4, ink:"#854b17", motif:"M0 -9C8 -8 11 9 0 9S-8 -8 0 -9ZM-5 1L-1 -2L2 1L5 -2L4 2L2 4L-1 1Z",
      hint:["알 부화 1초 단축 · 토큰 +2","Eggs hatch 1s sooner · +2 tokens"]},
    dragon: {cycle:5, ink:"#a82d0b", motif:"M-2 9Q-12 2 -5 -5Q-5 -1 -3 0Q0 -4 -1 -10Q5 -6 5 0L8 -3Q10 6 2 9Q5 3 0 1Q-4 5 -2 9Z",
      hint:["화염 폭발 · 불타는 적 추가 피해","Flashover · bonus vs burning foes"]}
  };
  const legend = s => s?.r===4 && legends[s.id];
  const vivid = () => FX.juice && !FX.reduced && !FX.lite;
  function describe(s){
    const data=legend(s);
    return data?"+9 · "+L(...data.hint):"";
  }
  function upgrade(n){
    if(![3,6,9].includes(n) || run.paid || FX.lite) return;
    const text=n===3 ? L("별빛 공격","Star trails")
      : n===6 ? L("특수 공격마다 궁극기 대기 −0.5초","Skill hits cut ult cooldown by 0.5s")
      : L("레전더리 궁극기 진화","Legendary ultimates evolved");
    FX.label(360,410,"+"+n+"  "+text,n===9?"legendary":n===6?"epic":"info");
    arp(392,n===9?[0,4,7,11,14,19]:n===6?[0,4,7,14]:[0,7,12],.064,"triangle",.085,.24);
  }
  function paint(i,s,el){
    const prev=el.querySelector(".ev-crest"), data=legend(s);
    if(!data || Stage.grade(4)<9 || !s.units.some(u=>!u.hidden)){
      prev?.remove(); return;
    }
    if(prev?.dataset.id===s.id) return;
    prev?.remove();
    el.insertAdjacentHTML("beforeend",`<svg class="ev-crest" aria-hidden="true" data-id="${s.id}" viewBox="0 0 92 60">
      <path d="M39 10L5 3L13 14L5 13L18 25L12 25L33 36L46 30L59 36L80 25L74 25L87 13L79 14L87 3L53 10Z" fill="#ffc841" stroke="#48201a" stroke-width="3" stroke-linejoin="round"/>
      <path d="M11 7L36 13L33 17L17 13ZM81 7L56 13L59 17L75 13Z" fill="#fffad8"/>
      <circle cx="46" cy="16" r="15" fill="#ffc034" stroke="#48201a" stroke-width="3"/>
      <circle cx="46" cy="16" r="12" fill="${data.ink}" stroke="#fff3a9" stroke-width="2"/>
      <path d="${data.motif}" fill-rule="evenodd" transform="translate(46 16)" fill="#fff4ba"/>
    </svg>`);
  }
  function attack(i,k,s,target,from){
    const data=legend(s);
    if(!data || slots[i]!==s || run.paid) return;
    const u=s.units[k], n=Stage.grade(4);
    if(!u || n<3 || !u.n) return;
    const skill=n>=6 && u.n%data.cycle===0 && u.evBeat!==u.n;
    if(skill){
      u.evBeat=u.n;
      if(u.sk>0) u.sk=Math.max(0,u.sk-.5);
    }
    if(!vivid() || (compact && k>0) || (dense && !skill)) return;
    if(!skill && GT<(run.evSpark || 0)) return;
    run.evSpark=GT+.12;
    const p=byId[s.id].class==="melee"?epos(target):from;
    FX.sparkle(p.x,p.y,skill?4:2);
    if(skill) FX.ring(p.x,p.y,39,n===9?"#ffe989":"#d5afff");
  }
  // 추가 피해는 발동 시점에만 계산한다. 영상 효과에 판정이나 보상을 맡기지 않는다.
  function ult(i,k,s){
    if(!legend(s) || slots[i]!==s || run.paid || Stage.grade(4)<9 || !s.units[k]) return;
    const show=vivid(), power=strikePower(s), origin=portraitPos(i,k);
    const foes=live().sort((a,b)=>b.hp-a.hp);
    const hit=(e,mul)=>damage(e,power*mul,"",s.id);
    const first=foes[0];
    if(show && GT>=(run.evChime || 0)){
      run.evChime=GT+.8;
      arp(523.25,[0,7,16],.065,"sine",.07,.23);
    }
    switch(s.id){
      case "crown":{
        const j=slots.findIndex(x=>x?.crownUntil===GT+10);
        if(j<0) break;
        slots[j].crownUntil+=2;
        if(show){
          const p=gpos(slotEls[j]);
          FX.beam(origin,p,"#ffee90",6);
          FX.ring(p.x,p.y,75,"#ffc441");
        }
        break;
      }
      case "seven":
        if(first) for(let m=0;m<3 && !first.dead;m++){
          const p=epos(first);
          if(show) FX.boom(p.x+(m-1)*34,p.y+(m===1?-23:8),38);
          hit(first,.35);
        }
        break;
      case "star":
        foes.filter(e=>e.frozen>0).slice(0,5).forEach(e=>{
          const p=epos(e);
          if(show) FX.meteor(p.x,p.y);
          hit(e,1.25);
        });
        break;
      case "blackcat":
        foes.filter(e=>e.jinx).slice(0,3).forEach(e=>{
          const p=epos(e);
          if(show) FX.slash(p.x,p.y,-.68,92,"#e7b3ff");
          hit(e,1.5);
        });
        break;
      case "robot":{
        const e=foes.find(x=>x.shield>0) || first;
        if(!e) break;
        if(show) FX.beam(origin,epos(e),"#8dffff",16);
        hit(e,e.shield>0?3:2);
        break;
      }
      case "goose":
        eggs.forEach(egg=>{egg.t=Math.max(GT,egg.t-1);});
        addTokens(2,origin);
        if(show) FX.coinburst(origin.x,origin.y,6);
        break;
      case "dragon":
        foes.slice(0,5).forEach(e=>{
          const p=epos(e);
          if(show) FX.flame(p.x,p.y-15,500,1);
          hit(e,e.burnT>0?1.5:.75);
        });
        break;
    }
  }
  return {upgrade,paint,attack,ult,describe};
})();
