// 보스 여섯의 예고·발동·무적 연출. 보스 중심은 (0,0), 목표와 판 반경은 보스의 축소율에 영향을 받지 않는다.
window.BossCast=(()=>{
  const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
  const ink="#22141f",ivory="#fff7d5",gold="#ffca46",red="#f53d32",teal="#66fce2",frost="#affbff",rose="#ff5798";
  const cap=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-cap(x))**3;
  const cache=new Map();
  function draw(c,id,phase,t,opts={}){
    const {targets=[],dense=false,rage=false,scale=1}=opts;
    const warn=phase==="warn",guard=phase==="guard",edge=opts.edge || ((opts.y??380)<252 ? 1 : -1);
    const f=cap(t),u=out(f),fade=guard || warn || id==="vault" ? 1 : cap((1-f)*4),w=warn?out(f*4):1;
    const pulse=.5-.5*cos(f*tau*(rage?4:3)),lean=dense || scale<.76;
    c.globalAlpha*=fade*w;
    c.lineJoin="round";c.lineCap="round";
    function at(x,y,a,k,fn){
      if(k<.001)return;
      c.save();c.translate(x,y);if(a)c.rotate(a);if(k!==1)c.scale(k,k);
      fn();c.restore();
    }
    function sheer(k,fn){
      const v=c.globalAlpha;c.globalAlpha=v*cap(k);fn();c.globalAlpha=v;
    }
    function around(n,r,a,fn){
      for(let i=0;i<n;i++){ const b=a+tau*i/n;fn(r*cos(b),r*sin(b),b,i); }
    }
    function paint(fill,width,line,p){
      if(fill){c.fillStyle=fill;p?c.fill(p):c.fill();}
      if(width){c.lineWidth=width;c.strokeStyle=line;p?c.stroke(p):c.stroke();}
    }
    function path(d,color,width=3,line=ink){
      let p=cache.get(d);
      if(!p){p=new Path2D(d);cache.set(d,p);}
      paint(color,width,line,p);
    }
    function dot(x,y,r,col,width=3,line=ink){
      c.beginPath();c.arc(x,y,r,0,tau);paint(col,width,line);
    }
    function arc(x,y,r,a,b,col,width=4,rim=0){
      c.beginPath();c.arc(x,y,r,a,b);if(rim)paint(null,width+rim,ink);paint(null,width,col);
    }
    function oval(x,y,r,h,col,width=3,line=ink){
      c.beginPath();c.ellipse(x,y,r,h,0,0,tau);paint(col,width,line);
    }
    function spark(x,y,k,col=ivory){
      at(x,y,0,k,()=>path("M0 -16Q2 -2 12 0Q2 2 0 16Q-2 2 -12 0Q-2 -2 0 -16Z",col,2));
    }
    function stream(x,y,X,Y,h,k=1,col=ivory,alpha=.6,strip=false){
      sheer(alpha,()=>{
        c.beginPath();c.moveTo(x,y);
        c.quadraticCurveTo((x+X)/2,(y+Y)/2-h,X,Y);
        if(strip){c.setLineDash([8,13]);c.lineDashOffset=-f*120;}
        paint(null,k+3,ink);paint(null,k,col);
        if(strip){c.setLineDash([]);c.lineDashOffset=0;}
      });
    }
    function flare(x,y,a,k,col){
      at(x,y,a,k,()=>{
        path("M-10 3L-22 -23L-5 -14L4 -52L12 -19L24 -27L13 5Z",col);
        path("M-4 3L-10 -13L1 -7L6 -27L10 4Z",ivory,0);
      });
    }
    function coin(x,y,a,k,chip=false){
      at(x,y,a,k,()=>{
        c.scale(.36+.64*Math.abs(cos(2*a)),1);
        dot(0,3,20,chip?"#8e2031":"#b7691a",3);
        dot(0,0,20,chip?red:gold,3);
        if(chip){
          around(6,16,0,(x,y,b)=>at(x,y,b,1,()=>path("M-3 -3H3V3H-3Z",ivory,0)));
          dot(0,0,12,"#bf2231",2);
          path("M-10 -6L-1 -2Q-8 6 -10 -6ZM10 -6L1 -2Q8 6 10 -6Z",ivory,1.5);
          path("M-4 6Q0 3 4 6",null,2);
        }else{
          dot(0,0,14,"#ff962b",2,"#ab5416");
          path("M0 -11L8 0L0 11L-8 0Z",ivory,1.5,"#a26025");
          path("M-15 -7Q-12 -14 -5 -15",null,3,ivory);
        }
      });
    }
    function siren(){
      const n=Math.min(3,targets.length);
      at(0,0,0,scale,()=>{
        const y=64*edge,a=warn ? .74*sin(f*14):1.4*u;
        at(0,y,edge===1?pi:0,1,()=>{
          if(!lean)at(0,-7,a,1,()=>sheer(warn ? .35:.48,()=>{
            path("M-7 0L-141 -34L-141 13ZM7 0L141 -34L141 13Z","#ffac24",0);
            path("M-10 0L-108 -17L-108 -7ZM10 0L108 -17L108 -7Z",ivory,0);
          }));
          path("M-17 0V-8A17 17 0 0 1 17 -8V0Z",rage?"#ff6825":red);
          dot(0,-10,4+5*pulse,ivory,0);
          path("M-24 0H24L26 7H-26Z","#67758b");
        });
        for(const side of [-1,1])at(side*(70+6*(1-w)+4*pulse),0,side*.09,1,()=>{
          path("M-8 -39L-3 -45H8V39L3 45H-8Z",gold);
          for(let i=-1;i<2;i++)at(0,25*i,0,1,()=>path("M-8 -10L8 0V11L-8 1Z",ink,0));
          dot(0,-36,3,rage?red:ivory,1.6);
          dot(0,36,3,rage?red:ivory,1.6);
        });
      });
      for(let i=0;i<n;i++){
        const {x,y}=targets[i];
        const k=cap((f-.078*i)/.55),lift=4*k*(1-k)*(56+10*i)*-edge;
        const eased=1-(1-k)**2,bounce=cap((f-.55-.078*i)/.24);
        if(warn || k<1)at(x,y+22,0,.68,()=>{
          oval(0,0,29,11,"#4c171e60",4,ink);oval(0,0,27,9,null,3,pulse>.5?gold:red);
          if(!lean)oval(0,0,37-9*pulse,14-4*pulse,null,2,ivory);
        });
        if(warn)continue;
        if(k>0 && k<1){
          const X=x*eased,Y=y*eased-lift;
          if(!lean)flare(X,Y-8*edge,(edge<0?pi:0)-k*.3,.67,gold);
          coin(X,Y,pi*k*2,Math.min(1,k*7),true);
        }
        if(k===1 && bounce<1){
          for(const s of [-1,1])flare(x+s*(15+24*bounce),y+19,s*.74,(1-bounce)*.95,"#ff5725");
          oval(x,y+22,24+25*bounce,8+8*bounce,null,4*(1-bounce),gold);
        }
      }
    }
    function ace(x,y,angle,k){
      at(x,y,angle,k,()=>{
        path("M-12 -26H12Q18 -26 18 -20V20Q18 26 12 26H-12Q-18 26 -18 20V-20Q-18 -26 -12 -26Z",frost);
        path("M-14 -21H14V21H-14Z",ivory,1.7,"#409bbb");
        path("M0 -14C-2 -10 -11 -4 -11 2Q-11 10 -2 6L-6 13H6L2 6Q11 10 11 2C11 -4 2 -10 0 -14Z","#166198",1.8);
        dot(-10,-17,2,"#166198",0);dot(10,17,2,"#166198",0);
      });
    }
    function crystal(x,y,a,k){
      at(x,y,a,k,()=>{
        path("M-9 0L-12 -28L-2 -51L11 -29L9 0Z","#5bceff");
        path("M-2 -46L8 -28L-1 -17L-10 -28Z","#f7ffff",0);
        path("M-1 -17L9 -27L7 -2H-1Z","#1f8aca",0);
        path("M-8 -23L-3 -17V-6",null,2,ivory);
      });
    }
    function deal(){
      const p=targets[0],hit=p&&!opts.dodged;
      const yy=scale*edge*(edge>0?83:110);
      if(warn)for(let j=-1;j<=1;j++){
        const angle=j*(.2+.55*w);
        ace(j*27*scale*w,yy-edge*Math.abs(j)*9*scale,angle*-edge,scale*.97);
      }
      if(!p && warn)return;
      const {x,y}=p||{x:0,y:yy},h=43;
      if(warn){
        stream(0,yy,x,y,h,3,frost,.72,true);
        at(x,y,0,1,()=>{
          const d=1+.08*(1-f);
          for(const a of [0,pi])at(0,0,a,d,()=>{
            path("M-41 -41V-66Q-41 -74 -32 -74H-13L-21 -62H-30V-49ZM41 -41V-66Q41 -74 32 -74H13L21 -62H30V-49Z",rage?gold:red,2);
          });
          for(const a of [-1,1])at((43+10*(1-f))*a,0,a*pi/2,1+.15*pulse,()=>{
            path("M-10 -6L0 10L10 -6Z",ivory,3,red);
          });
        });
        return;
      }
      const k=cap(f/.27),b=out((f-.2)*2),m=cap((f-.24)/.7);
      if(p && k<1){
        stream(0,yy,x,y,h,4,frost,.8);
        ace(x*k,yy+(y-yy)*k-2*h*k*(1-k),k*2*pi,1.16);
      }
      if(b<=0)return;
      if(!hit){
        for(const s of [-1,1]){
          at(x+s*m*66,y-52*sin(pi*m),s*m*3,b,()=>{
            path("M-14 -22H14V-3L7 3L0 -6L-7 1L-14 -4Z",frost);
            path("M0 -19L6 -13L0 -6L-6 -13Z","#1177bc",1.8);
          });
        }
        return;
      }
      at(x,y,0,1,()=>{
        sheer(.85,()=>path("M-39 -72H39V72H-39Z","#47caff33",4,frost));
        for(const s of [-1,1]){
          crystal(34*s,67,.13*s,b*1.33);
          crystal(19*s,68,.48*s,b*.85);
          crystal(35*s,-68,pi+.17*s,b*.83);
          if(!lean)at(33*s,-28+19*m,f*s,b*.8,()=>{
            around(6,0,0,(_,__,a)=>at(0,0,a,1,()=>{
              path("M0 -17V0M-4 -14L0 -9L4 -14",null,5,"#1872bc");
              path("M0 -17V0M-4 -14L0 -9L4 -14",null,2.5,frost);
            }));
            dot(0,0,4,ivory,1.5,"#1872bc");
          });
        }
        for(let j=0;j<(lean?4:8);j++){
          const a=j*2.4,r=48+49*m;
          spark(cos(a)*r,sin(a)*r*1.25,.88*b,frost);
        }
      });
    }
    function race(){
      const radius=opts.radius||320,cy=opts.rangeY||0;
      const angle=(warn?f*f*5:5+u*6),r=warn?radius:Math.min(radius,58+u*radius);
      sheer(warn ? .27+.17*pulse:.7,()=>{
        arc(0,cy,r,0,tau,gold,3,3);
        around(12,r,angle*.2,(x,y,a)=>{
          arc(0,cy,r-8,a,a+.21,ivory,3);
          dot(x,y+cy,5,red,2);
        });
      });
      at(0,0,angle,scale,()=>{
        const rr=warn?72:72+u*8;
        arc(0,0,rr,0,tau,gold,20,7);
        const n=lean?12:18;
        for(let j=0;j<n;j++){
          const a=tau*j/n;
          c.lineCap="butt";
          arc(0,0,rr,a+.018,a+tau/n-.018,j?(j%2?red:ink):"#11a77e",15);
        }
        c.lineCap="round";
        const a=-angle*2.7;
        arc(0,0,rr+13,a,a+.53,ivory,5,3);
        dot((rr+13)*cos(a),(rr+13)*sin(a),9,ivory,3);
      });
      if(warn)return;
      if(!lean)around(6,0,angle,(x,y,a,i)=>{
        arc(0,0,103+24*u,a,a+.63,gold,5,3);
        arc(0,0,116+28*u,a,a+.41,ivory,3);
      });
      const n=Math.min(lean?5:10,targets.length);
      for(let i=0;i<n;i++){
        const p=targets[i],a=Math.atan2(p.y-cy,p.x);
        const k=out(4*f-Math.hypot(p.y-cy,p.x)/radius);
        at(p.x,p.y-32-14*k,0,k,()=>{
          for(const h of [0,13])at(0,h,0,1,()=>path("M-17 6V-4L0 -14L17 -4V6L0 -4Z",h?gold:ivory,2.8));
        });
        if(!lean && k<1)at(0,cy,a,1,()=>path("M92 -2L172 0L92 2Z",gold,0));
      }
    }
    function die(x,y,angle,k,b,n){
      at(x,y,angle,k,()=>{
        const bg=b?red:ivory;
        path("M-22 10L-16 22L12 26L24 17L25 -12L16 -21Z",b?"#a11834":"#e89751");
        path("M-16 -22H12Q19 -22 19 -15V11Q19 19 12 19H-16Q-23 19 -23 11V-15Q-23 -22 -16 -22Z",bg);
        if(n%2)dot(-2,-1,5,b?ivory:ink,0);
        for(const s of [-1,1]){
          if(n>=2)dot(-2+11*s,-1+11*s,4.3,b?ivory:ink,0);
          if(n>=4)dot(-2-11*s,-1+11*s,4.3,b?ivory:ink,0);
          if(n>=6)dot(-2+11*s,-1,4.3,b?ivory:ink,0);
        }
      });
    }
    function heart(x,y,a,k){
      at(x,y,a,k,()=>{
        path("M0 21C-6 14 -25 3 -24 -11Q-18 -31 0 -15Q15 -32 24 -13C27 1 8 14 0 21Z","#fe3f68");
        path("M-4 -12H4V-5H12V3H4V11H-4V3H-12V-5H-4Z",ivory,0);
        path("M-17 -10Q-15 -15 -11 -15",null,3,ivory);
      });
    }
    function double(){
      at(0,0,0,scale,()=>{
        for(const s of [-1,1]){
          const b=warn?Math.abs(sin(f*pi*3))*38:sin(f*pi)*20;
          const x=s*(75-15*u),y=edge*(25+b);
          if(!lean){
            const a=s>0?-.4:pi-.4;
            arc(0,0,80+8*u,a-f,a-f+1.47,rose,7,4);
            arc(0,0,90+8*u,a-f,a-f+.7,ivory,3);
          }
          die(x,y,s*(warn?(1-f)*pi*3+.16:.16),warn ? .86:1+.13*sin(f*pi*3),s===1,warn?1+Math.floor(12*f+(s>0?3:0))%6:6);
        }
        if(!warn){
          for(let j=0;j<(lean?4:7);j++){
            const p=cap((f-.042*j)*1.3),s=j%2?-1:1;
            const h=sin(p*pi);
            if(h>0)heart(s*(64+18*h+8*(j%3)),-edge*(57-138*p)-3*j,.2*sin(6*p+j),(.6+j%3*.11)*h);
          }
          heart(0,edge*(73+19*u),.13*sin(tau*f),1.24*out(f*5));
          for(const s of [-1,1])spark(31*s,edge*(88+14*u),.95* sin(pi*f),teal);
        }
      });
    }
    function security(){
      at(0,0,0,scale,()=>{
        const p=warn?0:guard?1:out(f*3),r=warn?85-14*u:71;
        const a=warn?u*1.4:f*.45;
        if(!guard)sheer(warn?1:cap((1-f)*3),()=>{
          arc(0,0,r,0,tau,"#5894b6",12,7);
          around(8,r+(1-u)*24,a,(x,y,b,i)=>{
            at(x,y,b,1,()=>{
              path("M-9 -10H11L16 -5V6L10 11H-9Z","#74cee9");
              dot(3,0,5,gold,2);
            });
          });
        });
        if(!warn){
          const shield="M0 -82Q35 -64 72 -64V-14Q72 52 0 85Q-72 52 -72 -14V-64Q-35 -64 0 -82Z";
          at(0,0,0,.75+p*.25,()=>{
            path(shield,"#67b9ff1f",11,ink);
            path(shield,null,6,guard?frost:gold);
            at(0,0,0,.88,()=>path(shield,null,2,frost));
            if(!lean){
              const t=(guard?f:cap(f*1.8)),y=-65+113*t;
              spark(71-17*t**4,y,.8,ivory);
              spark(-71+14*(1-t)**3,-y,.73,teal);
            }
          });
        }
        at(0,edge*(warn?75:68),0,guard ? .88 : 1-.12*p,()=>{
          const a=warn?10-6*pulse:(1-p)*6;
          at(0,-a,0,1,()=>{
            path("M-15 1V-15A15 15 0 0 1 15 -15V1",null,13);
            path("M-15 1V-15A15 15 0 0 1 15 -15V1",null,6,frost);
          });
          path("M-22 -9H22L26 -4V18L21 23H-21L-26 18V-4Z",gold);
          path("M-22 13H22L19 19H-19Z","#ed7d31",0);
          path("M-3 5A6 6 0 1 1 3 5L6 16H-6Z",ink,1);
          for(const s of [-1,1])dot(17*s,5,2.5,ivory,0);
        });
      });
    }
    function crown(x,y,k,a){
      at(x,y,a,k,()=>{
        path("M-30 14L-38 -15L-15 -3L0 -25L15 -3L38 -15L30 14Z",gold,4);
        path("M-28 6H28L26 15H-26Z","#e86521",2.6);
        path("M0 -9L10 3L0 16L-10 3Z",red,2);
        for(let j=-1;j<=1;j++)dot(j*36,j?-16:-25,5,ivory,2);
      });
    }
    function tribute(){
      const p=targets[0],take=opts.count!==0;
      if(p && take){
        const xx=(p.x>0?1:-1)*43*scale,yy=33*scale;
        const a=Math.atan2(p.y-yy,p.x-xx),d=Math.hypot(p.x-xx,p.y-yy),vx=sin(a),vy=-cos(a);
        at(p.x,p.y,0,1,()=>{
          const r=warn?33-6*pulse:32+u*13;
          for(let i=0;i<4;i++)arc(0,0,r,f*4+i*pi/2,f*4+i*pi/2+.89,gold,4,4);
        });
        const h=Math.min(d*.25,92);
        at(xx,yy,a,1,()=>stream(0,0,d,0,h,warn?3:7,warn?gold:"#c8265d",warn ? .65:.72,warn));
        if(!warn){
          const n=Math.min(lean?5:9,opts.count??8);
          for(let j=0;j<n;j++){
            const q=cap((f-j*.038)/.62),k=q*(1.36-.36*q),s=sin(pi*q);
            if(s<.002)continue;
            const l=2*h*k*(1-k)+s*14*sin(j*7+q*3);
            const x=xx+(p.x-xx)*(1-k)+l*vx,y=yy+(p.y-yy)*(1-k)+l*vy;
            coin(x,y,q*7+j,Math.min(1,s*3)*(.73+(j%3)*.14));
            if(j%2===0)spark(x-16,y-9,.59*s,gold);
          }
          if(f>.48)for(let j=0;j<4;j++){
            const a=j*pi/2+4*f;
            spark(xx+23*cos(a),yy+23*sin(a),.75*sin((f-.48)*pi*1.9),j%2?gold:ivory);
          }
        }
      }
      at(0,0,0,scale,()=>{
        for(const s of [-1,1]){
          at(s*36,edge*68,0,1,()=>{
            c.scale(s,-edge);
            const ribbon=warn?1+.1*pulse:1+.24*sin(f*7);
            c.scale(ribbon,1);
            path("M-7 -5Q21 -9 53 -30L43 -8L60 -1Q24 4 0 15Z","#ba1c41");
            path("M0 8Q25 -2 45 -2",null,3,gold);
          });
          spark(s*(52+47*u),edge*(41+11*sin(f*5)),warn ? .68:1,gold);
        }
        crown(0,edge*(70+4*pulse),warn ? .94:1.12+.2*sin(pi*f),.1*sin(f*7));
        if(!warn && take)for(let j=0;j<6;j++){
          const a=pi*j/3+f;
          spark(91*cos(a),91*sin(a),(.4+.25*cos(j+f*7)),ivory);
        }
      });
    }
    if(id==="b07")siren();
    else if(id==="dealer")deal();
    else if(id==="wheel")race();
    else if(id==="twins")double();
    else if(id==="vault")security();
    else if(id==="house")tribute();
  }
  return {draw};
})();
