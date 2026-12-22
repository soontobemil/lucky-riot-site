// 영웅 도감과 전투 카드에서 함께 읽는다. 한 판에서 같은 영웅의 공격 횟수를 합산한다.
const Awakening = (() => {
  const goal = 30;
  const effects = {
    bell:       ["4번째 종소리에 피해 45% 추가", "4th ring echoes for 45% DMG"],
    cherry:     ["세 번째 탄환 추가 · 위력 30%", "Third shot at 30% power"],
    lemon:      ["넓은 산성 웅덩이 · 감속 15%", "Wider acid pools slow by 15%"],
    plum:       ["꿀밤 3타 위력 ×2.5 → ×3.2", "Third bonk hits for ×3.2"],
    olive:      ["두 마리만 꿰어도 단체 감속", "Slow a skewer of just 2 foes"],
    banana:     ["껍질에 미끄러지면 주변도 기절", "Slips stun nearby minions too"],
    match:      ["불타는 적에게 불씨 피해 +35%", "Embers vs burning foes +35%"],
    orange:     ["10타에 어퍼컷 발동", "Uppercut on hit 10"],
    horseshoe:  ["두 번째 튕김까지 확정", "2 guaranteed bounces"],
    clover:     ["주변 8칸 치명타 확률 +5%p", "Nearby allies · +5 pts crit chance"],
    pineapple:  ["가시 위력 적마다 +15% · 최대 ×2.25", "Spikes +15% per foe · max ×2.25"],
    luckycat:   ["손짓 충전 30초 → 24초", "Paw charges in 24s, down from 30s"],
    popcorn:    ["네 번째 팝콘 추가 · 위력 60%", "Fourth kernel at 60% power"],
    soda:       ["4번째 탄산마다 거품 감옥", "Bubble trap every 4th spray"],
    bar:        ["주먹이 방패 적에게 위력 2배", "Double punch vs shields"],
    grape:      ["가장 튼튼한 적에 반쪽 포도탄 추가", "Extra half shot at highest HP"],
    diamond:    ["4캐럿부터 네 번째 광선 · 위력 50%", "4 carats · 4th beam at half power"],
    strawberry: ["체력 18% 미만 처형 · 보스 제외", "Finish minions below 18% HP"],
    dynamite:   ["3번째 폭탄마다 여진 · 위력 60%", "3rd bomb echoes at 60% power"],
    trumpet:    ["주변 공속 +20% · 팡파르 +35%", "Tempo +20% · Fanfare +35%"],
    jukebox:    ["느려진 적에게 음파 피해 +20%", "Sound waves hit slowed foes +20%"],
    watermelon: ["박치기 바깥쪽에 파도 · 위력 50%", "Outer wave · 50% slam DMG"],
    heart:      ["붉은 실 공유 피해 60% → 75%", "Linked damage rises to 75%"],
    skull:      ["망령 폭발 반경 50% 증가", "Ghost blast radius +50%"],
    piggy:      ["저금 50당 배치기 피해 +4%", "Slam +4% per 50 saved tokens"],
    dart:       ["같은 적에 표식 갱신 시 피해 +32%", "Renew mark · +32% DMG taken"],
    jester:     ["3번째 장난은 세 효과 동시 발동", "Every 3rd prank casts all 3 tricks"],
    genie:      ["짝수 공격에 네 번째 소원 대상 추가", "4th target every other attack"],
    crown:      ["같은 줄 피해 +20% → +30%", "Row DMG +20% → +30%"],
    seven:      ["7번째 공격마다 추가 폭발", "Extra blast every 7th shot"],
    star:       ["별똥 소나기에 운석 한 개 추가", "Meteor shower drops a 4th star"],
    blackcat:   ["치명타 시 옆 적에게도 불운 전염", "Crit spreads jinx to 1 nearby foe"],
    robot:      ["6번째 공격마다 충전 레이저", "Charged beam every 6th shot"],
    goose:      ["3초 만에 부화 · 부화 시 토큰 +2", "Hatch in 3s · +2 tokens on hatch"],
    dragon:     ["불타는 적에게 5번째 화염 위력 ×3", "5th breath vs burning foes · ×3"]
  };
  const trait = id => L(...effects[id]);
  return {goal, trait};
})();
