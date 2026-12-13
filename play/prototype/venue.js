// 층 선택 화면과 전투가 같은 규칙 문구를 사용한다. 이동 거리(s)와 길 위의 좌표는 분리한다.
const Venue = (() => {
  function rule(n) {
    switch (n) {
      case 1: return L("한 입구에서 시계 방향으로", "One gate · Clockwise");
      case 2: return L("빨간 카드가 뜨면 3초 안에 이동", "Red card · Move within 3s");
      case 3: return L("매 파도 황금 구간 피해 +20%", "Rotating gold lane · +20% DMG");
      case 4: return L("매 파도 입구와 방향이 바뀜", "New gate & turn each wave");
      case 5: return L("금고 방패를 깨면 토큰 +2", "Crack gold shields · +2 tokens");
      case 6: return L("두 입구에서 양방향으로 등장", "Two gates · Opposite directions");
    }
  }
  let count=0, gate=0, dir=1, gold=null, card=-1, dealt=false;
  const at = (e, ahead=0) => (e.gate || 0) + (e.dir || 1) * (e.s + ahead);
  const delta = (a,b) => (((a-b)%LEN)+1.5*LEN)%LEN - LEN/2;
  function sign(el, s, direction) {
    const p=pathPt(s), next=pathPt(s+direction*20);
    el.style.translate=(p.x-P.x0)+"px "+(p.y-P.y0)+"px";
    el.style.rotate=Math.round(Math.atan2(next.y-p.y,next.x-p.x)*180/Math.PI)+"deg";
  }
  function clearCard(){
    if(card>=0) slotEls[card].classList.remove("vn-card");
    card=-1;
  }
  function wave(i,w){
    clearCard(); dealt=false; count=0; gold=null;
    const corners=[0,PW,PW+PH,2*PW+PH,LEN], side=i%4;
    const dice=FLOOR_N===4 && w.kind!=="boss";
    gate=dice?corners[side]:0; dir=dice && i%2 ? -1 : 1;
    sign($("gate"),gate,dir);
    $("vn-other").hidden=FLOOR_N!==6 || w.kind==="boss";
    if(!$("vn-other").hidden) sign($("vn-other"),PW+PH,-1);
    if(FLOOR_N===3){
      const a=corners[side], b=corners[side+1], p=pathPt(a), q=pathPt(b);
      gold=[a,b];
      $("vn-gold").setAttribute("d",`M${p.x-12} ${p.y-96}L${q.x-12} ${q.y-96}`);
    }
  }
  function spawn(){
    count++;
    if(FLOOR_N===6 && count%2===0) return {gate:PW+PH,dir:-1};
    return {gate,dir,armor:FLOOR_N===5 && count%5===0};
  }
  function bonus(en){
    if(!gold) return 1;
    const s=((at(en)%LEN)+LEN)%LEN;
    return s>=gold[0] && s<gold[1] ? 1.2 : 1;
  }
  function crack(en,p){
    if(!en.vault || en.shield>0) return;
    en.vault=false; en.el.classList.remove("vn-armor");
    addTokens(2,p);
    FX.sparkle(p.x,p.y,4);
  }
  function tick(w){
    if(FLOOR_N!==2 || w.kind==="boss" || w.wave%3 || waveT<3) return;
    if(!dealt && waveT<6){
      const used=slots.map((s,i)=>s?i:-1).filter(i=>i>=0);
      dealt=true; if(!used.length) return;
      card=used[(w.wave/3-1)%used.length];
      slotEls[card].classList.add("vn-card");
      SFX.wave_bell(); drawInfo();
    }
    if(card<0) return;
    if(waveT<6){ slotEls[card].dataset.sec=Math.ceil(6-waveT); return; }
    const s=slots[card],p=gpos(slotEls[card]);
    if(s) s.stunUntil=Math.max(s.stunUntil||0,GT+2);
    FX.label(lx(p.x),p.y,s?L("2초 정지","Stun 2s"):L("회피!","Dodged!"),s?"warn":"info");
    clearCard(); drawInfo();
  }
  function hint(show){
    if(card>=0) { show(L("카드","CARD"),L("빨간 칸을 비우세요 · 정지 2초","Clear the red tile · 2s stun"),true); return true; }
    if(FLOOR_N===1 || waveT>4 || (waveI>0 && ![3,4].includes(FLOOR_N))) return false;
    show(FTAG(FLOOR_N),rule(FLOOR_N)); return true;
  }
  return {entry:()=>({gate,dir}),rule,at,delta,wave,spawn,bonus,crack,tick,hint};
})();
