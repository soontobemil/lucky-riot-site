// 보스 몸체 앞뒤로 소품을 나눠 그린다. 고정 경로는 매 프레임 다시 만들지 않는다.
window.BossProps=(()=>{
  const {PI,sin,cos,abs,max,min}=Math,tau=2*PI;
  const ink="#251520",ivory="#fff8d9",gold="#ffc837",red="#ef3734",sky="#97f2ff",rose="#ff6394";
  const cache=new Map();
  const cap=x=>max(0,min(1,x)),out=x=>1-(1-cap(x))**3;
  function draw(c,id,mode,t,front){
    const hit=mode==="hit", p=cap((t-.15)/.83), u=out(p);
    const k=hit ? (.72+.28*sin(PI*cap(t*2.35)))*(1-cap((t-.38)/.62)) : cap((.98-t)/.19);
    if(k<.001)return;
    c.save(); c.lineCap=c.lineJoin="round";
    c.globalAlpha*=hit?cap((1-t)*4):cap((.98-t)*7);
    function at(x,y,a,z,fn){
      if(z<=.001)return;
      c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);fn();c.restore();
    }
    function paint(s,color,width=3,line=ink){
      if(color){c.fillStyle=color;c.fill(s);}
      if(width){c.lineWidth=width;c.strokeStyle=line;c.stroke(s);}
    }
    function path(str,col,width,line){
      let s=cache.get(str);
      if(!s){s=new Path2D(str);cache.set(str,s);}
      paint(s,col,width,line);
    }
    function dot(x,y,r,col,w=2.7,line=ink){
      const s=new Path2D();s.arc(x,y,r,0,tau);paint(s,col,w,line);
    }
    function line(s,col,w,outline=0){
      if(outline)paint(s,null,w+outline);
      paint(s,null,w,col);
    }
    function arc(r,a,b,color,w,outline=0){
      const s=new Path2D();s.arc(0,0,r,a,b);line(s,color,w,outline);
    }
    function gleam(x,y,z,col=ivory,a=0){
      at(x,y,a,z,()=>path("M0-13Q2-2 10 0Q2 2 0 13Q-2 2-10 0Q-2-2 0-13Z",col,2));
    }
    function bolt(x,y,a,z){
      at(x,y,a,z,()=>{
        path("M-8 13L-4 1H-9L-1-15L10-12L2-3L10-2Z",gold);
        path("M-3-1L1-12L6-11Z",ivory,0);
      });
    }
    function nut(x,y,a,z){
      at(x,y,a,z,()=>{
        path("M-10-5L0-10L10-5V6L0 13L-10 6Z","#566680");
        path("M-10-6L0-12L10-6V4L0 10L-10 4Z","#b3c9cc",2.5);
        path("M-7-5L0-9L6-6",null,2,ivory);
        dot(0,0,4,ink,0);
      });
    }
    function bot(){
      if(hit){
        if(!front){
          const a=1.3+1.3*t;
          arc(67,a,a+.48*k,sky,5,4); arc(66,a+PI,a+PI+.48*k,sky,5,4);
        }else{
          bolt(-57-11*t,-29-24*t,-.75,.99*k);bolt(57+12*t,2+20*t,.68,1.13*k);
          gleam(26,-57-17*t,.75*k,sky,.3);
        }
        return;
      }
      const spring=out(p*4), end=cap((p-.28)*1.65);
      const x=23*spring+15*end+9*sin(12*p)*u,y=-46-30*spring+124*end*end;
      if(!front){
        if(p>0 && p<.6){
          const s=new Path2D();s.moveTo(0,-12);
          for(let j=1;j<9;j++)s.lineTo(x*j/9+(j%2?9:-9),-12+(y+12)*j/9);
          s.lineTo(x,y);line(s,sky,4,4);
        }
        for(let side of [-1,1]){
          bolt(side*(49+26*u),-29-31*sin(PI*p),side*(.34+u*.65),k*(.9+.35*sin(p*PI)));
          bolt(side*(40+35*u),13+34*u,side*(1.3+p),1.18*k);
        }
      }else if(p>0){
        for(let j=0;j<5;j++){
          const a=j*tau/5-.45+1.15*p,r=29+57*u;
          at(r*cos(a),r*sin(a),a-.7,.9*k*spring,()=>nut(0,0,9*p+j,1));
        }
        nut(x,y,10*p,k*spring);
        gleam(x+16,y-11,k*spring*(.5+.47*cos(33*p)),gold);
      }
    }
    function shard(x,y,a,z){
      at(x,y,a,z,()=>{
        path("M-7-4L0-17L7 1L-2 13Z",sky);
        path("M0-13L5 1L-2 9Z","#288ed4",0);
        path("M-4-4L0-12L-2 5Z",ivory,0);
      });
    }
    function ace(x,y,a,z,black){
      at(x,y,a,z,()=>{
        path("M-12-15Q-12-18-9-18H9Q12-18 12-15V15Q12 18 9 18H-9Q-12 18-12 15Z",ivory);
        path("M-10 11L10-8V15H-10Z",sky,0);
        if(black)path("M0-10C-2-6-12 0-6 4Q-2 6-1 3L-4 9H4L1 3Q2 6 6 4C12 0 2-6 0-10Z",ink,0);
        else path("M-7 0L0-10L7 0L0 10Z",red,1.5);
        dot(-7,-13,1.8,black?ink:red,0);
      });
    }
    function dealer(){
      if(hit){
        if(front){
          shard(52+21*t,-27-17*t,1.06,.9*k);
          shard(-50-17*t,22+16*t,-2,.9*k);
        }else ace(-42-16*t,-39-20*t,-.23-1.9*t,.97*k,true);
        return;
      }
      if(!front){
        for(let j=0;j<5;j++){
          const side=j-2,lift=cap((p-j*.019)*1.22);
          const x=side*(23+16*out(lift)), y=-26+abs(side)*8-45*sin(PI*lift)+90*lift**3;
          const a=.34*side+lift*(side<0?-1:1)*(6+j);
          ace(x,y,a,k*(.7+.3*u),j%2);
          if(side===0)gleam(x+21,y-10,k*.78);
        }
      }else if(p>0){
        for(let j=0;j<8;j++){
          const a=j*PI/4+p*.6,r=47+36*u;
          shard(r*cos(a),r*sin(a),a+PI/2+4*p,k*out(p*4)*(j%2 ? .69 : 1.13));
          const b=a+.33;
          gleam(r*cos(b),r*sin(b),k*.66*sin(p*PI),ivory,b);
        }
      }
    }
    function ball(x,y,z){
      at(x,y,0,z,()=>{
        dot(0,0,10,ivory,3.3);
        path("M-8 3Q0 7 8-3Q5 12-8 3Z","#d29966",0);
        dot(-3,-4,3,"white",0);
      });
    }
    function wheel(){
      if(hit){
        if(front){
          const a=-2.76+t*1.53;
          arc(70,a-.68*k,a-.19*k,ivory,4,4);
          ball(cos(a)*70,sin(a)*70,k);
          gleam(59+12*t,38,.94*k,gold);
        }else arc(66,.21+t,1.53+t,red,k*9,4);
        return;
      }
      if(!front){
        const spin=3*t+1.2*u;
        for(let j=0;j<10;j++){
          const a=spin+j*tau/10,r=44+34*u;
          at(r*cos(a),r*sin(a),a+4*p,k*(.88+.12*u),()=>{
            path("M-14-10L11-17Q17 0 11 17L-14 10Q-10 0-14-10Z",gold);
            path("M-9-6L8-11Q11 0 8 11L-9 6Z",j===0?"#07855d":j%2?red:ink,1.6);
            dot(3,0,2.8,ivory,0);
          });
        }
      }else{
        const a=-2.7+cap(t*2.8)*5.08;
        if(t<.36){
          arc(70,a-.63,a-.22,ivory,4,4);ball(70*cos(a),70*sin(a),1);
        }else{
          const v=cap((t-.36)/.62);
          const x=-51+140*v,y=50+35*v-48*abs(sin(PI*v*2.6))*(1-v);
          ball(x,y,1.26*k);
          gleam(x-15,y-11,sin(PI*v)*.99,ivory);
        }
      }
    }
    function pipDie(x,y,a,z,warm){
      at(x,y,a,z,()=>{
        path("M-13-9L-10-14H11L15-8V12L10 15H-9L-13 9Z",warm?"#9a1942":"#c07b57");
        path("M-14-9Q-14-14-9-14H6Q11-14 11-9V6Q11 11 6 11H-9Q-14 11-14 6Z",warm?red:ivory,2.5);
        for(let i=-1;i<=1;i++)dot(i*6-1.5,i*6-1.5,2.5,warm?ivory:ink,0);
      });
    }
    function halfHeart(side,x,y,a,z){
      at(x,y,a,z,()=>{
        c.scale(side,1);
        path("M0-9C11-25 32-7 0 19L4 7L-2 1L4-4Z",rose,2.8);
        path("M6-9Q12-13 13-5",null,2.5,ivory);
      });
    }
    function twins(){
      if(hit){
        if(front)for(let s of [-1,1]){
          halfHeart(s,s*(1+16*t),-61-12*t,s*t,1.19*k);
          dot(s*(53+17*t),-26+24*t,4.7*k,rose,2*k);
        }
        return;
      }
      for(let s of [-1,1]){
        if(!front){
          const a=.19+u*2.7+(s<0?PI:0);
          arc(71,a-.89,a+.89,rose,5*k,4);
          pipDie(s*(38+40*u),-21-47*sin(p*PI)+74*p*p,s*(.23+8*p),k*1.03,s>0);
        }else{
          const r=out(p*2);
          halfHeart(s,s*(1+39*r),-64-7*r+109*p*p,s*(-.12+.44*u+2.5*p*p),k*(1.21+.36*u));
          for(let j=0;j<4;j++){
            const a=.1+j*.7+1.75*p,R=42+41*r;
            at(s*cos(a)*R,sin(a)*R,0,k*u,()=>dot(0,0,j%2?5:7,s>0?rose:ivory));
          }
        }
      }
    }
    function coin(x,y,a,z){
      at(x,y,a,z,()=>{
        c.scale(.46+.54*abs(cos(a*1.6)),1);
        dot(0,2,10,"#bc6118",2.7);dot(0,0,10,gold,2.6);
        path("M0-6L5 0L0 6L-5 0Z",ivory,1.4,"#af5f1c");
      });
    }
    function lock(x,y,a,z,gap){
      at(x,y,a,z,()=>{
        const shackle=new Path2D();
        shackle.moveTo(-10,1);shackle.lineTo(-10,-7-gap);
        shackle.arc(0,-7-gap,10,PI,2*PI);shackle.lineTo(10,1-gap);
        line(shackle,sky,5,6);
        path("M-16-2H16V18H-16Z",gold);
        dot(0,5,4,ink,0);
        path("M0 6L4 15H-4Z",ink,0);
      });
    }
    function vault(){
      if(hit){
        if(front){
          lock(-47-14*t,-33-13*t,-.46*sin(t*11),.86*k,0);
          nut(51+19*t,20-31*t,t*6,.91*k);
        }else{
          arc(68,-.85-.3*t,-.2-.3*t,sky,8,4);
          arc(68,1.1+t,1.65+t,sky,5,3);
        }
        return;
      }
      if(!front){
        for(let s of [-1,1]){
          at(s*(49+31*u),-18+61*p*p,s*(.2+2*p),k,()=>{
            path("M-12-16H12V16H-12Z","#7999b6");
            for(let j=-1;j<=1;j++)at(0,9*j,0,1,()=>path("M-11-3H11V3H-11Z",sky,2));
          });
          nut(s*(55+28*u),31+37*p*p,p*7,.95*k);
        }
      }else{
        const r=out(p*4);
        lock(25*sin(5*p),-56-8*r+120*p*p,.3*sin(10*p)+p**3*5,.9*k,9*r);
        for(let j=0;j<7;j++){
          const v=cap((p-j*.022)*1.3),s=j%2?1:-1;
          coin(s*(5+8*j+(10+4*j)*v),14+65*v-79*sin(v*PI),s*(v*6+j),k*out(v*3)*1.16);
        }
      }
    }
    function crown(x,y,a,z){
      at(x,y,a,z,()=>{
        path("M-21-9L-9-4L0-16L9-4L21-9L16 10H-16Z",gold);
        path("M-16 4H16V11H-16Z","#ef9127",2);
        path("M0-8L5-2L0 4L-5-2Z",red,2);
        dot(0,-16,3,ivory,1.8);
      });
    }
    function house(){
      if(hit){
        if(front){
          crown(48+8*t,-47-13*t,.36+1.14*t,.88*k);
          coin(-54-20*t,-3-38*t,9*t,.94*k);
          gleam(-43,-47-16*t,.88*k);
        }
        return;
      }
      if(!front){
        for(let s of [-1,1]){
          at(s*(50+25*u),-17+70*p*p,s*(1+6*p),1.1*k,()=>{
            path("M-16-9H16V9H-16Z","#63df9d");
            dot(0,0,5,gold,1.9);
            path("M-10 4V-4M10 4V-4",null,2);
          });
          for(let j=0;j<4;j++){
            const v=cap((p-.03*j)*1.19);
            coin(s*(18+j*19+12*v),3-(73-7*j)*sin(v*PI)+81*v*v,s*(v*6+j),1.03*k*out(v*4));
          }
        }
      }else{
        const lift=out(p*3),fall=cap((p-.3)/.7);
        crown(30*lift,-54-19*lift+64*fall*fall,.1+lift*.45-2*fall,k*(.85+.25*u));
        for(let j=0;j<5;j++){
          const a=j*tau/5+.2+1.8*p;
          gleam(79*cos(a),76*sin(a),k*(.65+.32*cos(t*13+j)),ivory,a);
        }
      }
    }
    if(id==="b07")bot();
    else if(id==="dealer")dealer();
    else if(id==="wheel")wheel();
    else if(id==="twins")twins();
    else if(id==="vault")vault();
    else if(id==="house")house();
    c.restore();
  }
  return {draw};
})();
