// 원화의 관절은 SVG 좌표, 이동량은 판 위의 픽셀. 보스의 실제 위치와 판정은 바꾸지 않는다.
window.BossMotion=(()=>{
  const {sin,cos,PI,max,min}=Math, cap=v=>max(0,min(1,v));
  const sheet=id=>"art/parts-"+id+".webp";
  function draw(c,id,mode,t,img){
    const hit=mode==="hit",side=img.naturalWidth/3;
    const k=hit ? (1-t)**2*cos(t*PI*2.6) : sin(PI*cap(t/.22));
    const r=hit ? sin(t*PI*5)*(1-t)**2 : 0;
    const p=hit ? 0 : cap((t-.16)/.84), u=1-(1-p)**3, fall=p*p, arc=4*p*(1-p);
    const drop=cap((p-.44)/.56), gone=1-drop**2;
    function part(i,px=160,py=160,dx=0,dy=0,a=0,sx=1,sy=sx,alpha=1){
      if(alpha<=0 || gone<=0)return;
      const x=(px-160)*134/328,y=(py-160)*134/328;
      c.save();c.globalAlpha*=gone*alpha;
      c.translate(x+dx,y+dy);c.rotate(a);c.scale(sx,sy);
      c.drawImage(img,i%3*side,Math.floor(i/3)*side,side,side,-67-x,-67-y,134,134);
      c.restore();
    }
    BossProps.draw(c,id,mode,t,false);
    c.save();
    if(!hit)c.scale(1-.42*drop,1-.42*drop);
    if(id==="b07"){
      // 경광등이 먼저 튀고 두 집게, 장갑판, 전광판 순서로 떨어진다.
      part(0,160,264,0,4*k,0,1,1-.23*k-.8*u);
      part(1,89,276,-15*u,11*fall,-.8*u);
      part(2,226,276,13*u,11*fall,.9*u);
      c.translate(4*r,6*k+39*fall-9*arc);
      c.rotate(.085*k+.17*u);
      part(3,160,74,4*r-31*u,-10*k-21*arc+9*fall,1.8*u-.25*r);
      part(4);
      part(5,86,174,-22*u,-6*arc+9*fall,.53*k-2.5*u);
      part(6,233,166,25*u,-18*arc+8*fall,-.57*k+2.9*u);
      part(7,160,200,0,9*u,-.3*u,1+.08*k,1-.14*k-.55*u);
      part(8,160,158,-13*u,6*k-10*arc+16*fall,.15*k-1.1*u,1,1-.13*k-.78*u,hit ? .8+.2*cos(19*t) : 1);
    }else if(id==="dealer"){
      // 모자를 툭 치고, 쓰러질 때에는 손목을 젖혀 카드를 날린다.
      part(0,160,273,0,0,.14*k-.3*u,1,1-.66*u);
      c.translate(7*k-19*u,26*fall-8*arc);
      c.rotate(.16*k-1.12*u);
      part(1,115,177,0,0,-.52*k+1.19*u);
      part(2);
      part(3,153,170,0,0,.22*k+.22*r+.32*u);
      part(4,153,76,8*k+37*u,-12*k-25*arc+7*fall,.52*k+4.7*p);
      part(5,153,170,0,0,.47*r-2*u);
      part(6,219,210,0,0,-.46*k+.95*u);
      part(7,260,146,-7*k+16*u,-9*k-24*arc+16*fall,-.61*k+6*p,1-.48*u);
    }else if(id==="twins"){
      // 서로 부딪힌 뒤 반대 방향으로 굴러가는 두 주사위.
      const bounce=sin(PI*cap(p/.22)), split=cap((p-.14)/.86), leap=4*split*(1-split);
      part(0,160,263,0,0,0,1,1-.3*k-.8*u,1-u);
      part(1,80,265,-18*u,17*fall,-1.55*u);
      part(2,230,265,18*u,17*fall,1.52*u);
      part(3,70,173,-9*u,-10*k+27*fall,-.54*k-2.8*u,1-.48*u);
      part(4,248,173,9*u,4*k+18*fall,.65*k+2.7*u,1-.48*u);
      for(const s of [1,-1]){
        const dx=s*(9*k-10*bounce+19*leap+22*split);
        part(s===1?5:6,160+65*s,135,dx,s*8*k-(20+9*s)*leap+47*fall,
          s*(.37*k-.23*bounce+4.5*split),1+.1*k-.38*split,1-.1*k-.38*split);
      }
      part(7,160,77,0,-9*k-13*arc,.25*r,1+.16*k-.9*u,1+.16*k-.9*u,1-u);
    }else if(id==="vault"){
      // 손잡이가 헛돌다가 왼쪽 경첩을 축으로 금고 문이 열린다.
      part(0,160,270,0,0,0,1,1-.29*k-.72*u);
      c.translate(3*r,5*k+33*fall);
      part(1,160,200,0,0,-.16*u);
      part(6,78,166,-8*u,10*fall,.45*k-1.45*u);
      part(7);
      part(8,236,166,9*u,10*fall,-.48*k+1.75*u);
      c.translate(-30,0);c.transform(1-.95*u,.13*u,0,1,0,0);c.translate(30,0);
      part(2);
      part(3,147,149,0,1.7*r,0,1,1-.54*k);
      part(4,149,197,0,0,1.25*k+6.3*u);
      part(5,149,197,0,0,0,1,1,1-u);
    }else if(id==="wheel"){
      // 래칫이 걸리면 테두리와 얼굴이 엇갈리고, 마지막에는 구슬이 궤도를 벗어난다.
      part(0,160,270,0,0,0,1,1-.66*u);
      part(1,240,182,9*u,15*fall,.42*k+1.4*u);
      part(2,88,182,-10*u,12*fall,-.61*k-1.45*u);
      c.translate(-5*k+10*arc,2*k+30*fall-11*arc);
      const roll=8*p+3*fall;
      part(3,159,144,0,0,roll,1-.49*fall);
      part(4,159,144,0,0,.7*k+roll,1-.52*fall);
      part(5,159,144,0,0,-.42*k-roll*.64,1-.24*fall);
      part(6,159,144,-31*u,-19*arc,.75*k+roll*1.7);
      part(7,159,144,-9*u,5*k-4*arc,-.28*k-6.4*fall,1+.13*k-.8*u);
      part(8,159,66,14*u,-7*k-17*arc,.38*r+3*u,1-.46*u);
    }else if(id==="house"){
      // 마지막 인사. 지팡이와 동전은 서로 다른 방향으로 튀고 망토가 접힌다.
      part(0,160,255,0,0,-.16*k,1+.15*k-.4*u,1-.84*fall);
      part(1,160,275,0,0,0,1,1-.81*u);
      c.translate(-7*k,7*k+27*u);c.rotate(-.17*k-.46*u);
      part(2,160,210,0,0,0,1,1-.61*u);
      part(3,160,174,0,3*k,.27*k-.5*u,1-.28*fall);
      part(4,156,86,-7*k+17*u,-9*k-47*arc-9*u,-.36*k+5*p,1-.35*u);
      part(5,164,174,0,0,.5*r+1.7*u);
      part(6,216,198,9*u,0,.63*k-.42*u);
      part(7,90,199,-5*u,-8*k-21*arc,.31*k-2.8*u);
      part(8,255,140,8*u,-7*k-16*arc,-.68*k+5.8*p,1-.22*u);
    }
    c.restore();
    BossProps.draw(c,id,mode,t,true);
  }
  const enabled=()=>FX.juice && !FX.lite && !FX.reduced;
  function prepare(en){
    if(enabled())en.pieces=PRE.image(sheet(en.bid));
  }
  function animate(en,mode,duration){
    const hit=mode==="hit", now=performance.now();
    if(hit && (en.dead || now<en.nextRecoil || en.el.classList.contains("bx-hit")))return false;
    cancelAnimationFrame(en.motionFrame);
    const el=en.el, img=en.pieces;
    if(!enabled() || !img?.naturalWidth || !el.isConnected)return false;
    if(!en.strip){
      const layer=document.createElement("canvas");
      layer.width=layer.height=324;layer.className="bx-strip";layer.setAttribute("aria-hidden","true");
      en.strip=layer.getContext("2d");
      if(!en.strip)return false;
      el.insertBefore(layer,el.querySelector(".hp"));
    }
    const c=en.strip;
    en.nextRecoil=now+duration+32;
    function paint(){
      const t=cap((performance.now()-now)/duration);
      if(!el.isConnected)return;
      if(t>=1 || !enabled()){
        if(hit)el.classList.remove("bx-hit");
        else c.clearRect(0,0,324,324);
        return;
      }
      c.clearRect(0,0,324,324);c.save();c.translate(162,162);c.scale(1.5,1.5);
      draw(c,en.bid,mode,t,img);c.restore();
      en.motionFrame=requestAnimationFrame(paint);
    }
    // 표시 상태부터 바꾸면 첫 drawImage 때 판 전체의 스타일을 다시 계산할 수 있다.
    paint();
    el.classList.add(hit?"bx-hit":"bx-out");
    return true;
  }
  function hit(en,strong){if(enabled())animate(en,"hit",strong?255:190);}
  function exit(en){
    const duration=en.half?760:940;
    if(animate(en,"death",duration))return duration+16;
    en.el.classList.remove("bx-hit");
    if(!FX.lite)en.el.animate([{opacity:1},{opacity:0}],{duration:145,fill:"forwards"});
    return 155;
  }
  return {sheet,prepare,hit,exit,draw};
})();
