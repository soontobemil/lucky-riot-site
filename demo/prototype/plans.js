// 전략 카드는 파도별로 세 가지가 보이며, 다른 부적과 같은 자리 하나를 차지한다.
const Plans=(()=>{
  const list=[
    {id:"chorus",ty:"atk",ic:"ch-bell",hero:"bell",big:"×4",ko:"삼총사",en:"Triple Act",s:"일반·레어<br>3인조 피해",s_en:"Common or Rare<br>trio damage",d:"일반·레어 셋이 모인 칸 피해 ×4",d_en:"Common or Rare trios deal ×4 damage"},
    {id:"deadeye",ty:"luck",ic:"ch-bow",hero:"heart",big:"+18",ko:"명사수",en:"Deadeye",s:"전설 제외<br>치명타 확률 +18%p",s_en:"Non-Legends<br>+18 pts crit chance",d:"전설 제외 치명타 확률 +18%p",d_en:"Non-Legends gain 18 points of crit chance"},
    {id:"reserve",ty:"eco",ic:"ch-sack",hero:"piggy",big:"+10%",ko:"복리 저금",en:"Interest",s:"매 파도 보유 토큰<br>이자 최대 8개",s_en:"On saved tokens<br>Max 8 per wave",d:"새 파도마다 보유 토큰의 10% · 최대 8개",d_en:"Each new wave pays 10% of savings, up to 8 tokens"},
    {id:"parade",ty:"eco",ic:"ch-lever",hero:"cherry",big:"+1",ko:"거리 행진",en:"Parade",s:"매 파도 시작 시<br>일반 영웅 소환",s_en:"Free Common<br>each new wave",d:"새 파도마다 일반 영웅 1명 소환",d_en:"Summon one free Common each new wave"},
    {id:"ricochet",ty:"atk",ic:"ic-atk",hero:"bar",big:"115%",ko:"연쇄 타격",en:"Ricochet",s:"전설 제외 4타마다<br>옆 적에게 추가타",s_en:"Every 4th hit arcs<br>Non-Legends only",d:"전설 제외 4타마다 가까운 적 하나에 115% 피해",d_en:"Every fourth non-Legend attack hits a neighbor for 115%"},
    {id:"frost",ty:"luck",ic:"ic-clock",hero:"soda",big:"−25%",ko:"빙판길",en:"Cold Snap",s:"4타마다 주변<br>일반 적 2초 감속",s_en:"Every 4th hit slows<br>nearby foes for 2s",d:"4타마다 주변 일반 적 2초간 25% 감속",d_en:"Every fourth attack slows nearby minions 25% for 2s"},
    {id:"company",ty:"atk",ic:"ch-magnet",hero:"lemon",big:"×2",ko:"만석 공연",en:"Full House",s:"전설 제외<br>3인조 피해",s_en:"Non-Legend<br>trio damage",d:"전설 제외 셋이 모인 칸 피해 ×2",d_en:"Non-Legend trios deal double damage"},
    {id:"encore",ty:"luck",ic:"ch-wand",hero:"heart",big:"+70%",ko:"주연 교체",en:"Headliner",s:"유니크 영웅<br>피해 증가",s_en:"Unique heroes<br>deal more damage",d:"유니크 영웅 피해 +70%",d_en:"Unique heroes deal +70% damage"},
    {id:"solo",ty:"atk",ic:"ch-crown",hero:"seven",big:"+2%",ko:"전설 독주",en:"Solo Act",s:"전설 강화 1단계당<br>전설 피해 증가",s_en:"Legend DMG per<br>upgrade · Max +18%",d:"전설 강화 1단계당 전설 피해 +2% · 최대 +18%",d_en:"Each Legend upgrade adds +2% Legend damage, up to +18%"}
  ];
  function cards(tag){
    const n=CHW.findIndex(w=>tag==="w"+w);
    if(n<0)return [];
    const choices=list.slice(n*3,n*3+3).filter(c=>DayPlay.allowed(c.id) && !has(c.id));
    if(DR.common && n===2){
      for(const c of list.slice(0,6))if(!has(c.id) && choices.length<3)choices.push(c);
    }
    return choices;
  }
  const ribbons={
    chorus:["3인조","TRIO"],deadeye:["치명타","CRIT"],reserve:["토큰","TOKENS"],
    parade:["소환","SUMMON"],ricochet:["연쇄","CHAIN"],frost:["감속","SLOW"],
    company:["3인조","TRIO"],encore:["유니크","UNIQUE"],solo:["전설","LEGEND"]
  };
  const ribbon=id=>L(...ribbons[id]);
  function group(s){
    if(!s || s.r===4 || s.units?.length!==3) return 1;
    return (s.r<=1 && has("chorus") ? 4 : 1)*(has("company") ? 2 : 1);
  }
  function detail(s){
    const affected={
      chorus:s.r<=1 && s.units.length===3, company:s.r<4 && s.units.length===3, encore:s.r===3, solo:s.r===4,
      deadeye:s.r<4, ricochet:s.r<4, frost:true
    };
    return list.filter(c=>affected[c.id] && has(c.id)).map(c=>
      `<div class="cxm-active"><b>${L(c.ko,c.en)}</b> ${L(c.d,c.d_en)}</div>`).join("");
  }
  function power(s){
    if(s.r===4) return has("solo")?1+.02*Stage.grade(4):1;
    return group(s)*(s.r===3 && has("encore") ? 1.7 : 1);
  }
  const interest=()=>Math.min(8,Math.floor(tokens/10));
  function forecast(id){
    const party=slots.filter(Boolean), count=fn=>party.reduce((n,s)=>n+(fn(s)?s.units.length:0),0);
    const total=count(()=>true), ordinary=count(s=>s.r<4), stars=total-ordinary;
    const crew=n=>L(`현재 ${n}명`,`${n} on board`);
    const coins=n=>L(`토큰 ${n}개`,`${n} tokens`);
    const costNow=()=>L("현재 판돈","At this bet");
    const pct=x=>(x*100).toFixed(2).replace(/\.00$/,"")+"%";
    const effect=()=>{
      if(id.startsWith("cls_")){
        const n=count(s=>byId[s.id].class===id.slice(4));
        return [L("해당 직업","In class"),crew(n),!n];
      }
      switch(id){
        case "chorus":case "company":{
          const teams=party.filter(s=>s.r<(id==="chorus"?2:4)), trios=teams.filter(s=>s.units.length===3).length;
          const near=teams.filter(s=>s.units.length===2).length;
          return trios ? [L("지금 적용","Active now"),L(`${trios}개 조`,trios===1?"1 trio":trios+" trios")] :
            [L("3인조 없음","No trios"),near?L(`2인조 ${near}개`,near+" at 2/3"):L("셋 모으기","Stack 3"),true];
        }
        case "deadeye":case "ricochet": return [L("적용 대상","Eligible"),crew(ordinary),!ordinary];
        case "encore": {const n=count(s=>s.r===3); return [L("유니크","Uniques"),crew(n),!n];}
        case "solo": {const n=Stage.grade(4);return [stars?crew(stars):L("전설 없음","No Legends"),n && stars?L(`현재 +${n*2}%`,`+${n*2}% now`):L("강화 필요","Upgrade first"),!n || !stars];}
        case "reserve":return [L("현재 잔액 기준","At this balance"),L(`파도당 +${interest()}`,`+${interest()} / wave`),!interest()];
        case "parade":{const n=slots.length-party.length;return [L("빈자리","Free slots"),L(`${n}칸`,String(n)),!n];}
        case "frost":return [L("적용 대상","Targets"),L("일반 적만","Minions only")];
        case "spot":return [L("새 조명 포함","After pick"),L(`조명 ${Stage.lights()+1}개`,`${Stage.lights()+1} / 3`)];
        case "cheap":case "contract":return [costNow(),`${pullCost()} → ${pullCost(id)}`];
        case "fund":return [L("토큰 잔액","Balance"),`${tokens} → ${tokens+80}`];
        case "horse":return [L("반환 토큰","Refund"),`${cost>>1} → ${cost}`];
        case "seven":return [L("일반 당기기","Regular pull"),pct(PULL.jackpot*3*bet)];
        case "rare":{
          const rare=rarityTable(0,0,has("contract"),true).filter(([r])=>r>0).reduce((n,a)=>n+a[1],0);
          return [L("기본 소환 시","Base summon"),pct(rare)];
        }
        case "combo":return [L("지금 합체 가능","Merge-ready"),L(party.filter(s=>s.r<4 && s.units.length===3).length+"칸",String(party.filter(s=>s.r<4 && s.units.length===3).length))];
        case "crown":return [L("기본 보상","Base reward"),L("별 보상 제외","Excludes stars")];
        case "loot":return [L("현재 잔액","Balance"),coins(tokens)];
        default:return [L("전체 영웅","All heroes"),crew(total),!total];
      }
    };
    const [caption,value,waiting]=effect();
    return `<small class="sp-check b-ko${waiting?" sp-wait":""}"><span>${caption}</span><strong>${value}</strong></small>`;
  }
  const hues={chorus:"#ffbd5b",company:"#f98d72",deadeye:"#fbed98",encore:"#f3a1eb",solo:"#ffcc4e",reserve:"#ffd556",parade:"#fd987f",ricochet:"#ffdb91",frost:"#94f4ff"};
  // Proc once per real trigger. Drawing a card, idling or loading a save never fires a cue.
  function debut(id,amt=""){
    const seen=run.planSeen ||= {};
    if(seen[id])return;
    seen[id]=true;
    const card=list.find(c=>c.id===id),badge=$("charms").querySelector('[data-id="'+id+'"]');
    if(!badge || FX.lite)return;
    const msg=document.createElement("div");
    msg.className="sp-call b-ko";
    msg.style.setProperty("--sp-hi",hues[id]);
    msg.innerHTML=`<svg><use href="#${card.ic}"/></svg>${L(card.ko,card.en)}   ${amt || card.big}`;
    $("cab").appendChild(msg);
    setTimeout(()=>msg.remove(),1900);
    if(!FX.reduced) badge.animate([{transform:"scale(1)"},{transform:"scale(1.24)"},{transform:"scale(1)"}],{duration:480});
    arp(523,[0,7],.065,"triangle",.06,.15);
  }
  function wave(){
    if(has("reserve")){
      const n=interest();
      if(n){addTokens(n,{x:360,y:200});debut("reserve","+"+n);}
    }
    if(has("parade") && summon(pickHero(0,undefined,"parade"),0,{x:360,y:780})) debut("parade");
  }
  function strike(s,k,t,i,crit){
    const boosts=group(s);
    if(boosts>1){
      if(s.r<2 && has("chorus"))debut("chorus");
      if(has("company"))debut("company");
    }
    if(s.r===3 && has("encore"))debut("encore");
    if(s.r===4 && has("solo") && Stage.grade(4))debut("solo","+"+Stage.grade(4)*2+"%");
    if(crit && s.r<4 && has("deadeye"))debut("deadeye",L("치명타","CRIT"));
    if(i!=null && k===0 && !compact && !FX.reduced && s.units[k].n%5===1){
      if(boosts>1){
        for(let a=0;a<3;a++){ const o=portraitPos(i,a); FX.sparkle(o.x,o.y-o.h*.28,2); }
      }else if((s.r===3 && has("encore")) || (s.r===4 && has("solo") && Stage.grade(4))){
        const o=portraitPos(i,k);
        FX.ring(o.x,o.y,41,s.r===3?hues.encore:hues.solo);
      }
    }
    if(s.units[k].n%4) return;
    const ice=has("frost"), chain=s.r<4 && has("ricochet");
    if(!ice && !chain)return;
    const p=epos(t);
    let neighbor=null,dist=180*180,frozen=false;
    for(const e of enemies){
      if(e.dead) continue;
      const dx=e.x-p.x,dy=e.targetY-p.y,d=dx*dx+dy*dy;
      if(ice && !e.boss && d<115*115 && !(e.slowT>0 && e.slowF<.75)){slow(e,.75,2);frozen=true;}
      if(chain && e!==t && d<dist){dist=d;neighbor=e;}
    }
    if(frozen){
      debut("frost");
      if(!dense) FX.ring(p.x,p.y,115,hues.frost);
    }
    if(neighbor){
      debut("ricochet");
      if(!dense) FX.zap(p,epos(neighbor),hues.ricochet);
      damage(neighbor,strikePower(s)*1.15,"",s.id);
    }
  }
  return {list,cards,power,wave,strike,ribbon,group,detail,forecast};
})();
