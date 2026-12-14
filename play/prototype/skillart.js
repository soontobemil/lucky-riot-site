// 발동 시점의 연출. t는 0~1이며 게임 시계나 확률을 변경하지 않는다.
// 도안은 전투와 크루에서 공유한다. 중심은 영웅이나 적이 보이도록 비워 둔다.
window.SkillArt = (()=>{
  const pi=Math.PI, turn=2*pi, {sin,cos}=Math, ink="#241321", ivory="#fff7d2", gold="#ffd053", red="#ff4559", mint="#71ffc7", blue="#69dfff", pink="#ff8bb9", violet="#d399ff";
  const paths=new Map();
  const heart="M0 14 C-38 -9 -9 -23 0 -10 C12 -23 34 -9 0 14Z";
  const star="M0 -18L5 -6L18 -5L8 4L11 17L0 10L-11 17L-8 4L-18 -5L-5 -6Z";
  const flare="M0 -20Q2 -3 14 0Q2 2 0 20Q-2 2 -14 0Q-2 -3 0 -20Z";
  const bolt="M-6 -21L12 -21L2 -4H14L-9 23L-5 4H-17Z";
  const quill="M0 20Q-20 5 -6 -16L0 -25Q16 -14 8 -3L4 1L10 0Q10 12 0 20Z";
  const gem="M-19 -6L-10 -15H10L19 -6L0 17Z";
  const leaf="M0 14C-16 9 -16 -10 0 -18C16 -10 16 9 0 14Z";
  const crown="M-26 11L-31 -15L-13 -5L0 -24L14 -5L31 -15L25 11Z";
  const curve="M-46 19Q-28 -50 52 -40Q-12 -28 -46 19Z";
  const flame="M0 19Q-21 15 -13 -7L-7 -1Q-9 -14 6 -26Q3 -11 12 -5L15 -12Q24 10 0 19Z";
  const note="M-6 6V-15L14 -20V4C14 14 -1 14 1 5Q3 0 10 0V-11L-2 -8V10C-5 23 -23 17 -15 9Q-12 6 -6 6Z";
  // 한 번 만든 광륜을 재사용한다. 가운데는 비워서 적과 슬롯을 가리지 않는다.
  const halos=new Map(), hues={
    cherry:red, heart:pink, diamond:blue, soda:blue, grape:violet, plum:violet,
    skull:mint, clover:mint, olive:mint, watermelon:mint, dynamite:red, match:red,
    strawberry:pink, jukebox:pink, jester:violet, dart:red, genie:blue, star:blue,
    robot:blue, blackcat:violet, dragon:"#ff652e", orange:"#ff8321"
  };
  function halo(c,t,peak,color,ult){
    if(!halos.has(color)){
      const cv=document.createElement("canvas"); cv.width=cv.height=200;
      const ctx=cv.getContext("2d"); if(!ctx) return;
      const g=ctx.createRadialGradient(100,100,18,100,100,100);
      g.addColorStop(0,color+"00");g.addColorStop(.52,color+"73");
      g.addColorStop(.66,color+"9c");g.addColorStop(1,color+"00");
      ctx.fillStyle=g;ctx.fillRect(0,0,200,200);halos.set(color,cv);
    }
    const r=67+39*Math.min(1,t*3);
    c.save();c.globalAlpha*=peak*(ult ? .88 : .58);
    c.drawImage(halos.get(color),-r,-r,r*2,r*2);c.restore();
  }
  function draw(c,id,t,ult=false){
    const u=1-(1-t)**3, peak=sin(pi*t), enter=Math.min(1,t*5), scale=enter*(1+.12*sin(Math.min(t*4,1)*pi));
    c.lineCap=c.lineJoin="round";
    c.globalAlpha*=Math.min(1,5*(1-t),10*t);
    const at=(x,y,a,z,f)=>{
      c.save(); c.translate(x,y); c.rotate(a); c.scale(z,z); f(); c.restore();
    };
    function fill(p,color,w=3){
      if(color){ c.fillStyle=color; c.fill(p); }
      if(w){ c.lineWidth=w; c.strokeStyle=ink; c.stroke(p); }
    }
    function path(d,color,w){
      if(!paths.has(d))paths.set(d,new Path2D(d));
      fill(paths.get(d),color,w);
    }
    function dot(x,y,r,color,w=2.6){
      c.beginPath(); c.arc(x,y,r,0,turn);
      c.fillStyle=color; c.fill();
      if(w){ c.strokeStyle=ink; c.lineWidth=w; c.stroke(); }
    }
    function stroke(color,w,outline=true){
      if(outline){ c.lineWidth=w+3.4; c.strokeStyle=ink; c.stroke(); }
      c.lineWidth=w; c.strokeStyle=color; c.stroke();
    }
    const arc=(r,a,b,color,w=5)=>{ c.beginPath(); c.arc(0,0,r,a,b); stroke(color,w); };
    const line=(x,y,X,Y,color,w=4)=>{ c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y); stroke(color,w); };
    const around=(n,r,start,f)=>{ for(let i=0;i<n;i++){ const a=start+turn*i/n;f(cos(a)*r,sin(a)*r,a,i); } };
    const stamp=(d,x,y,z,a,color)=>at(x,y,a,z,()=>path(d,color));
    const glint=(x,y,z=1,color=ivory)=>stamp(flare,x,y,z,0,color);
    const twinkle=(r,n=6,color=ivory)=>around(n,r,t*.86,(x,y,a,i)=>glint(x,y,(i%2 ? .43 : .73)*peak,color));
    const coin=(x,y,a,z)=>at(x,y,a,z,()=>{
      c.scale(.38+.62*Math.abs(cos(t*9+a)),1);
      dot(0,0,16,gold);dot(0,0,10,"#ff9433",1.9);path(flare,ivory,0);
    });
    const sweep=(n,r,a,color)=>around(n,0,a,(_,__,b)=>arc(r,b,b+peak*turn*.78/n,color,4+peak*3));
    const icons=(shape,n,r,start,size,color)=>around(n,r,start,(x,y,a)=>stamp(shape,x,y,size*scale,a+pi/2,color));
    const sprite=(hero,x,y,a,z)=>at(x,y,a,z,()=>AttackArt.draw(c,hero,t,false));
    const signature=ult && finales[id] || specials[id];
    if(!signature) return;
    const color=hues[id] || gold;
    halo(c,t,peak,color,ult);
    if (ult){
      around(11,71+29*u,-.64*t,(x,y,a,i)=>{
        const h=peak*(.55+.38*sin(i*3+t*9));
        glint(x,y,h,i%2?ivory:color);
      });
    }
    signature({t,u,peak,scale,at,path,dot,line,arc,around,stamp,glint,twinkle,coin,sweep,icons,sprite,c});
  }
  const specials={
    bell({t,u,scale,at,path,arc,dot}){
      for(let j=0;j<3;j++){
        const r=32+((u*63+j*20)%62);
        arc(r,-.65,.65,j===1?ivory:gold,6-j);
        arc(r,pi-.65,pi+.65,j===1?ivory:gold,6-j);
      }
      at(0,-61,Math.sin(t*21)*.45,1.16*scale,()=>{
        dot(0,16,8,"#fc8d28");path("M-23 12Q-14 5 -14 -6A14 14 0 0 1 14 -6Q14 6 23 12V15H-23Z",gold);
        path("M-7 -10Q-11 -6 -10 2L-5 -3Z",ivory,0);
      });
    },
    cherry({t,u,peak,sprite,arc}){
      for(let s of [-1,1]){
        const a=t*5+s*pi/2;
        arc(47+u*26,a-1.8*peak,a,red,8);arc(39+u*26,a-peak,a,pink,3);
        sprite("cherry",cos(a)*(48+u*26),sin(a)*(48+u*26),a+pi/2,1.18);
      }
    },
    lemon({t,peak,u,around,at,dot,line,stamp}){
      around(10,60*u,-.1,(x,y,a,i)=>{
        if(i%2)stamp(leaf,x*1.6,y*1.45+22*t,.8*peak,a+pi/2,"#c7ff3c");
        else at(x,y,a+t*2,.56+.46*peak,()=>{
          dot(0,0,17,"#ddff3a");dot(0,0,13,"#ffc629",1.5);
          around(6,11,0,(x,y)=>line(0,0,x,y,ivory,1.4));
        });
      });
    },
    orange({u,scale,peak,stamp,sprite,arc}){
      arc(63,pi-1.5*u,pi+.65,ivory,8);
      arc(72,.4-2*u,.4,"#ff9124",12);
      sprite("orange",58,54-135*u,-1.3,1.45*scale);
      stamp(star,33,-69,1.32*peak,-.2,gold);
    },
    horseshoe({t,peak,arc,sprite,twinkle}){
      for(let j=0;j<2;j++){
        const a=t*5.7+j*pi;
        arc(69,a-1.72*peak,a,gold,7);
        sprite("horseshoe",69*cos(a),69*sin(a),a,1.28);
      }
      twinkle(89,8);
    },
    clover({u,t,scale,icons,twinkle,arc}){
      arc(53,-pi/2,-pi/2+turn*u,mint,4);
      icons(heart,4,32+u*30,t*2,.94,"#5bfd7d");
      icons(heart,4,49+u*32,t*2,.51,"#ecff94");twinkle(93,4,gold);
    },
    bar({t,scale,peak,glint,at,path,line}){
      for(let j=0;j<3;j++){
        const y=68-153*(1-Math.min(1,Math.max(0,t*3.4-j*.49)))**2;
        const x=(j-1)*46;
        line(x,Math.max(y-44,-106),x,y,gold,4);line(x+9,Math.max(y-27,-101),x+9,y,ivory,2);
        glint(x+19,y-19,.68*peak);
        at(x,y-Math.abs(j-1)*8,(j-1)*.18,scale*1.19,()=>{
          path("M-22 7L-16 -10H14L23 7L15 15H-28Z","#d67218");
          path("M-28 15L-20 -5H10L15 15Z",gold);
          line(-14,1,0,1,ivory,2.2);
        });
      }
    },
    grape({u,t,peak,around,dot,arc}){
      around(9,70*u,t*1.4,(x,y,a,i)=>{
        const r=11+5*peak, Y=.69*y+21*t;
        dot(x,Y,r,i%2?"#9c46c8":violet);
        dot(x-4,Y-4,3,ivory,0);
      });
      arc(76,.22,2.92,"#d770ed",5);
    },
    diamond({u,t,line,around,at,path}){
      around(6,79*u,-pi/2+t*.51,(x,y,a,i)=>{
        const color=[blue,pink,"#beafff"][i%3];
        line(.44*x,.44*y,x,y,color,6);
        at(x,y,a+pi/2,.87,()=>{
          path(gem,color);path("M-16 -6H16L0 16L6 -6L0 -14L-7 -6L0 16",null,1.7);
        });
      });
    },
    watermelon({t,u,peak,arc,at,dot}){
      for(let j=0;j<2;j++){
        const a=j*pi+u*3;
        arc(56,a,a+2.56,"#4cde7e",16);
        arc(51,a,a+2.56,"#ffe5ac",8);
        arc(44,a,a+2.56,"#ff4d5c",14);
        for(let i=0;i<6;i++){
          const b=a+i*.45+.12,r=60+u*(i%2?28:41);
          at(cos(b)*r,sin(b)*r,b,.6+peak*.3,()=>dot(0,0,4,ink,1));
        }
      }
    },
    heart({t,peak,u,c,stamp}){
      c.beginPath();
      for(let i=0;i<=60;i++){ const a=i*turn/60;c.lineTo(78*sin(a),37*sin(2*a)); }
      c.lineWidth=8;c.strokeStyle=ink;c.stroke();c.lineWidth=4;c.strokeStyle=pink;c.stroke();
      for(let i=0;i<2;i++){
        const a=pi*i+turn*t;
        stamp(heart,78*sin(a),37*sin(2*a),.9+peak*.35,.26*sin(3*a),i?pink:red);
      }
    },
    skull({t,u,around,at,path,dot}){
      around(4,35+49*u,t*2.1,(x,y,a,i)=>at(x,y-20*t,.28*sin(9*t+i),1.05,()=>{
        path("M-17 17V-4A17 17 0 0 1 17 -4V18L8 11L0 19L-9 12Z",i%2?"#afffc2":ivory);
        dot(-6,-3,4,ink,0);dot(6,-3,4,ink,0);dot(0,6,3,"#38734d",0);
      }));
    },
    crown({t,u,peak,scale,stamp,sweep}){
      sweep(2,64,u*4.5,gold);
      for(let s of [-1,1])stamp(curve,s*33,4,1.26*peak,s*u*pi,s>0?ivory:gold);
      stamp(crown,0,-44-24*u,1.1*scale,0,gold);
    },
    seven({t,scale,at,path,glint}){
      for(let i=0;i<3;i++){
        const y=42-Math.min(1,Math.max(0,t*5-.5*i))*100;
        at((i-1)*40,y,(i-1)*.12,scale,()=>{
          path("M-18 -23H18V23H-18Z",ivory);
          path("M-13 -15H13V-7L2 16H-8L3 -6H-13Z",red,2);
        });
      }
      glint(-66,-78,.7);glint(69,-40,.9);
    },
    star({t,u,scale,line,stamp}){
      for(let i=0;i<3;i++){
        const d=Math.min(1,Math.max(0,t*2-i*.36)), x=87-i*47-58*d,y=-63+133*d;
        line(x+19,y-43,x,y,blue,7);line(x+20,y-24,x+10,y-3,ivory,3);
        stamp(star,x,y,scale*1.12,6*d,gold);
      }
    },
    plum({t,peak,arc,stamp}){
      for(let s of [-1,1])arc(68,s*pi/2-.42,s*pi/2+.42,violet,8);
      for(let i=0;i<3;i++){ const a=t*7+turn*i/3;stamp(star,cos(a)*73,-52+sin(a)*19,.74+peak*.27,a,i%2?violet:gold); }
    },
    olive({t,u,scale,at,line,dot}){
      at(0,43-84*u,-.34,scale,()=>{
        line(-90,0,90,0,"#f5c57e",5);
        for(let j=-1;j<=1;j++){
          const x=j*(72-34*u);
          dot(x,0,17,"#b3e84e");dot(x+5,-3,7,red,1.5);dot(x-6,-7,3,ivory,0);
        }
      });
    },
    banana({u,peak,stamp,at,path,arc}){
      arc(69,.3,u*2.4+.31,gold,6);
      for(let s of [-1,1])at(s*61,64-108*peak,.65*s-u*4,1.22,()=>{
        path("M-22 11Q-5 10 -3 -14L3 -21L8 -17L4 -10Q6 5 23 8Q5 19 0 5Q-9 21 -22 11Z","#ffdf38");
      });
    },
    match({t,peak,u,stamp,arc}){
      for(let j=0;j<5;j++){
        const a=pi*(1.08+j*.21),x=cos(a)*(52+22*u),y=sin(a)*68+31-45*t;
        stamp(flame,x,y,peak*1.08,.2*sin(j+t*7),"#ff6730");stamp(flame,x,y+5,peak*.56,0,gold);
      }
    },
    pineapple({u,sweep,icons}){
      sweep(3,54,u*5,gold);
      icons("M-10 7L1 -35L11 6L0 0Z",10,70*u,u*4,.88,"#ffe35d");
      icons(leaf,5,46,u*5,.61,mint);
    },
    luckycat({t,u,scale,at,coin,dot}){
      for(let j=-1;j<=1;j++)coin(j*53,42-101*sin(pi*t*.9+j*.25),j,.88);
      for(let s of [-1,1])at(s*62,35-36*u,.35*s,scale,()=>{
        dot(0,3,15,pink);for(let j=-1;j<=1;j++)dot(j*13,-15+6*Math.abs(j),6,ivory);
      });
    },
    popcorn({t,u,peak,around,at,dot}){
      around(7,71*u,t*.74,(x,y,a,i)=>at(x,y+43*t-28*peak,a,.4+.68*peak,()=>{
        dot(0,4,12,gold);dot(-8,-5,9,ivory);dot(8,-4,10,ivory);dot(0,-9,9,ivory);dot(0,-3,10,ivory,0);
      }));
    },
    soda({t,peak,u,dot,glint}){
      for(let j=0;j<9;j++){
        const a=j*2.4,x=cos(a)*(39+41*peak),y=sin(a)*45+49-115*t,r=5+(j%4)*4;
        dot(x,y,r,"#67daff77");dot(x-r*.24,y-r*.46,r*.25,ivory,0);
      }
      for(let s of [-1,1])glint(s*61,-38,.82*peak);
    },
    strawberry({t,u,peak,stamp,sweep}){
      sweep(4,55,-4*u,pink);
      for(let i=0;i<8;i++){
        const a=turn*i/8-t*3;
        stamp(leaf,74*u*cos(a),74*u*sin(a),.58+.28*peak,a+(i%2),i%2?red:pink);
      }
    },
    dynamite({t,peak,u,around,line,stamp,arc}){
      arc(64,-pi/2,turn*(1-t)-pi/2,"#ff782b",9);
      around(12,64,-pi/2,(x,y,a,i)=>line(.9*x,.9*y,1.07*x,1.07*y,ivory,i%3?2:5));
      stamp(bolt,63*sin(turn*t),-63*cos(turn*t),1.25*peak,t*6,gold);
    },
    trumpet({t,u,peak,arc,stamp}){
      for(let s of [-1,1]){
        const a=s<0?pi:0;
        for(let i=0;i<3;i++)arc(34+u*22+i*15,a-.52,a+.52,i===1?ivory:gold,6);
        stamp(note,68*s,-23-55*t,peak,.32*s,gold);
      }
    },
    jukebox({t,peak,at,path,stamp}){
      for(let j=0;j<11;j++){
        const h=12+28*(.5+.5*sin(j*1.3+t*22));
        at((j-5)*14,66,0,1,()=>path("M-6 0H6V-14H-6Z",[mint,pink,gold][j%3],2));
        if(h>22)stamp("M-5 -5H5V5H-5Z",(j-5)*14,43,1,0,blue);
        if(h>32)stamp("M-5 -5H5V5H-5Z",(j-5)*14,29,1,0,pink);
      }
      for(let i=-1;i<=1;i++)stamp(note,i*58,-47-21*sin(t*6+i),1.24*peak,i*.3,pink);
    },
    piggy({t,peak,u,coin}){
      for(let s of [-1,1])for(let j=0;j<4;j++){
        const k=Math.max(0,t*1.33-.11*j);
        coin(s*(28+49*k),49-120*sin(k*pi),s*(.7+j*.52),.87);
      }
    },
    dart({u,t,arc,line,glint}){
      const r=96-48*u;
      arc(r,0,turn,red,6);arc(r+11,0,turn,ivory,3);
      for(let i=0;i<4;i++){
        const a=i*pi/2+1.5*(1-u);
        line(cos(a)*(r-11),sin(a)*(r-11),cos(a)*(r+25),sin(a)*(r+25),ivory,4);
      }
      glint(0,0,1.26*u,gold);
    },
    jester({t,u,peak,at,path,stamp}){
      for(let j=-1;j<=1;j++)at(j*38,-65+17*Math.abs(j),j*.42,peak,()=>{
        path("M-18 -24H18V24H-18Z",ivory);stamp(j===0?star:heart,0,0,.65,0,j===0?gold:red);
      });
      for(let i=0;i<4;i++)stamp(flare,(i-1.5)*42,64-17*sin(i+8*t),peak,0,violet);
    },
    genie({t,u,peak,arc,stamp}){
      for(let j=0;j<3;j++){
        const a=t*4+j*turn/3;
        arc(73,a-1.24,a,blue,7);
        stamp([bolt,gem,star][j],cos(a)*73,sin(a)*73,1.04*peak,.14*sin(t*9),[mint,violet,gold][j]);
      }
    },
    blackcat({t,peak,stamp}){
      for(let i=0;i<9;i++){
        const a=i*.69-.3,z=Math.min(1,Math.max(0,6*t-i*.43));
        stamp(curve,43*cos(a),43*sin(a),z*(1-t*.4),a+1.8,i%2?violet:ivory);
      }
    },
    robot({t,peak,sweep,coin,around}){
      sweep(3,67,7*t,blue);
      around(6,62+22*peak,t*6,(x,y,a)=>coin(x,y,a,1));
    },
    goose({u,t,peak,stamp,at,path}){
      for(let s of [-1,1]){
        const a=.65*s;
        for(let j=0;j<4;j++)stamp(quill,s*(40+13*j),55-j*20-62*u,.93*peak,a+j*s*.14,ivory);
      }
      at(0,51,0,.91*peak,()=>path("M0 -27C18 -27 35 20 0 20C-35 20 -18 -27 0 -27Z",gold));
    },
    dragon({t,u,peak,icons,sweep}){
      sweep(3,51,u*5.7,"#ff5e23");
      icons(flame,8,53+24*u,-u*4,1.1,"#ff6433");
      icons(flame,8,53+24*u,-u*4,.56,gold);
    }
  };
  const finales={
    crown({t,u,scale,stamp,line,glint}){
      for(let j=-3;j<=3;j++){
        const x=j*22;
        line(x,56,x,-37+Math.abs(j)*13,gold,6);
        glint(x,-37+Math.abs(j)*13,.64);
      }
      stamp(crown,0,-42-38*u,1.63*scale,0,gold);
      stamp(gem,0,-45-38*u,.53*scale,0,red);
    },
    seven({t,scale,at,path,glint,coin}){
      for(let s of [-1,1])for(let i=0;i<3;i++)coin(s*(58+16*i),82-174*((t+i*.28)%1),.3*i,.76);
      at(0,-31,0,scale*1.35,()=>{
        path("M-56 -22H56V22H-56Z","#882028");
        for(let j=-1;j<=1;j++)at(j*33,0,0,1,()=>path("M-13 -15H13V-7L2 16H-8L3 -6H-13Z",gold));
      });
      glint(0,-71,.98);
    },
    star({t,u,line,arc,around,stamp}){
      arc(76,0,turn,blue,8);
      around(12,69,-pi/2,(x,y,a,i)=>line(.88*x,.88*y,x,y,ivory,i%3?2:5));
      line(0,0,55*cos(-pi/2+u*turn),55*sin(-pi/2+u*turn),gold,6);
      line(0,0,33,-17,ivory,5);stamp(star,0,0,.86,-u*turn,gold);
    },
    blackcat({t,u,arc,dot,at,path,line}){
      arc(77,pi*.05,pi*.94,violet,9);
      for(let s of [-1,1])at(s*38,-49,.32*-s,1,()=>{
        path("M-26 0Q0 -26 26 0Q0 26 -26 0Z","#c9ff53");
        line(0,-9,0,9,ink,4);
      });
      for(let j=0;j<3;j++)line(7+j*18,0,-51+90*(1-u)+j*18,79,ivory,4);
    },
    robot({t,u,around,line,arc}){
      around(4,98,u*turn,(x,y,a)=>{
        line(.33*x,.33*y,x,y,red,12);
        line(.34*x,.34*y,x,y,ivory,3);
      });
      arc(50,0,turn,blue,4);
    },
    goose({t,u,scale,stamp,arc,at,path}){
      for(let j=0;j<3;j++)arc(63+9*j,.21,pi-.21,j%2?gold:ivory,8);
      for(let j=-1;j<=1;j++)at(j*39,22-54*sin(t*pi+j*.27),.17*j,scale,()=>{
        path("M0 -27C18 -27 35 20 0 20C-35 20 -18 -27 0 -27Z",gold);
        path("M-15 -2L-7 3L0 -7L8 3L14 -3",null,2.4);
      });
    },
    dragon({t,u,peak,stamp,dot,at,path}){
      const a=5.8*(.54*t+.46*u),r=62;
      for(let i=16;i>0;i--){
        const b=a-i*.18, dist=r+sin(i*.7+t*7)*6;
        at(cos(b)*dist,sin(b)*dist,b+pi/2,1-.043*i,()=>{
          path("M-12 -8L-21 -23L6 -11Z",red,2.7);
          dot(0,0,15,i%2?gold:"#ff8a29");
          dot(1,6,6,ivory,0);
        });
      }
      at(r*cos(a),r*sin(a),a+pi/2,1.04,()=>{
        for(const s of [-1,1]){
          at(-14,14*s,.41*s,1,()=>{
            path("M-27 -2L-18 -9L-16 -4L-6 -15L6 -6L13 0L-7 9Z","#ff4827");
            path("M-22 0L-6 -1L-10 -9L-3 -6L1 -1L11 0L6 6L-5 6Z",ivory,2.4);
          });
        }
        path("M-16 -19Q2 -25 13 -13L28 -11Q38 -9 33 7L21 10L12 17Q-4 24 -16 11Q-22 0 -16 -19Z",gold);
        path("M-11 -14L8 -8Q-6 3 -11 -14Z",ivory,2.6);
        dot(0,-9,3,ink,0);dot(27,-4,2.6,ink,0);
        path("M5 5Q13 9 32 4L27 11L11 13Z","#cc2b35",2);
        path("M12 7L21 7L14 14Z",ivory,1.6);
        path("M13 0Q-1 1 -9 14Q-15 25 -29 20Q-13 34 -5 19Q1 6 13 5Z",ivory,2);
        stamp(flame,47,4,.81*peak,pi/2,"#ff5726");
      });
    }
  };
  return {draw,ids:Object.keys(specials),ultimates:Object.keys(finales)};
})();
