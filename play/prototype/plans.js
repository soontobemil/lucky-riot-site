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
    return n<0?[]:list.slice(n*3,n*3+3).filter(c=>!has(c.id));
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
  function wave(){
    if(has("reserve")){
      const interest=Math.min(8,Math.floor(tokens/10));
      if(interest) addTokens(interest,{x:360,y:200});
    }
    if(has("parade")) summon(pickHero(0),0,{x:360,y:780});
  }
  function strike(s,k,t){
    if(s.units[k].n%4) return;
    const ice=has("frost");
    if(!ice && !(s.r<4 && has("ricochet"))) return;
    const p=epos(t);
    let neighbor=null,dist=180*180;
    for(const e of enemies){
      if(e.dead || (!ice && e===t)) continue;
      const dx=e.x-p.x,dy=e.targetY-p.y,d=dx*dx+dy*dy;
      if(ice){
        if(!e.boss && d<115*115 && !(e.slowT>0 && e.slowF<.75)) slow(e,.75,2);
      } else if(d<dist){dist=d;neighbor=e;}
    }
    if(ice && !dense) FX.ring(p.x,p.y,115,"#9ad7ff");
    if(neighbor){
      if(!dense) FX.zap(p,epos(neighbor),"#ffd462");
      damage(neighbor,strikePower(s)*1.15,"",s.id);
    }
  }
  return {list,cards,power,wave,strike,ribbon,group,detail};
})();
