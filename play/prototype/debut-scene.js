// 첫 무대용 셀 애니메이션. 정적인 잉크·채색은 작은 캔버스에 한 번만 그린다.
window.DebutScene=(()=>{
  const mounted=new WeakMap();
  function mount(host,lobby=false){
    if(!host) return;
    if(mounted.has(host)) return mounted.get(host);
    const canvas=document.createElement("canvas");
    const W=680,H=610,scale=Math.min(lobby?1:1.5,Math.max(1,(devicePixelRatio||1)*.55));
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    canvas.width=Math.round(W*scale); canvas.height=Math.round(H*scale);
    canvas.style.cssText="width:100%;height:100%;display:block;pointer-events:none";
    canvas.setAttribute("aria-hidden","true");
    const main=canvas.getContext("2d");
    if(!main) return;
    main.scale(canvas.width/W,canvas.height/H);
    main.lineCap=main.lineJoin="round";
    let g=main,seed=127;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
    const ink="#211318",black="#161115",paper="#ffefd0",light="#fff8df",ochre="#ba682b",gold="#ffbe43";
    const {sin,cos,PI}=Math;
    function at(x,y,r=0,s=1,v=s){ g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==1||v!==1)g.scale(s,v); }
    const end=()=>g.restore();
    function brush(p,c,w,k=ink){
      if(c){g.fillStyle=c;g.fill(p)}
      if(w){g.strokeStyle=k;g.lineWidth=w;g.stroke(p)}
    }
    function path(d,c,w,k){brush(new Path2D(d),c,w,k)}
    function line(d,w=3,k=ink){path(d,null,w,k)}
    function ellipse(x,y,a,b,c,w,k,r=0){const p=new Path2D();p.ellipse(x,y,a,b,r,0,2*PI);brush(p,c,w,k)}
    function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
    function clip(d){g.clip(new Path2D(d))}
    function grad(f,...colors){colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f}
    const lin=(a,b,c,d,...colors)=>grad(g.createLinearGradient(a,b,c,d),...colors);
    const radial=(x,y,r,...colors)=>grad(g.createRadialGradient(x,y,1,x,y,r),...colors);
    const tile=document.createElement("canvas");
    tile.width=tile.height=100;
    const tc=tile.getContext("2d"),grain=tc.createImageData(100,100);
    for(let i=0;i<grain.data.length;i+=4){
      const v=rand()>.52?245:17;
      grain.data[i]=v;grain.data[i+1]=v*.88;grain.data[i+2]=v*.72;grain.data[i+3]=rand()**4*52;
    }
    tc.putImageData(grain,0,0);
    function cel(x,y,w,h,draw){
      const c=document.createElement("canvas"),a=g;
      c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);
      g=c.getContext("2d");g.setTransform(scale,0,0,scale,-x*scale,-y*scale);
      g.lineCap=g.lineJoin="round";draw();
      g.globalCompositeOperation="source-atop";g.fillStyle=g.createPattern(tile,"repeat");
      g.fillRect(x,y,w,h);
      g=a;
      return (u=0,v=0)=>g.drawImage(c,x+u,y+v,c.width/scale,c.height/scale);
    }
    function twinkle(x,y,s,alpha=1){
      if(s<=.5) return;
      at(x,y,0,s/20);g.globalAlpha*=alpha;
      path("M0-24Q3-3 17 0Q3 3 0 24Q-3 3-17 0Q-3-3 0-24","#fff1a8",1.5,"#fcb337");end();
    }
    function star(x,y,s,r=0){
      at(x,y,r,s/40);
      path("M0-40L12-15L40-12L20 7L24 35L0 22L-24 35L-20 7L-40-12L-12-15Z",gold,4.7);
      path("M0-32L6-7L31-10L12 1L18 27L0 10L-19 27L-11 2L-31-10L-7-6Z","#fff1a0");
      end();
    }
    function bolt(x,y,r){
      ellipse(x,y,6,6,"#621e1d",2.5);
      ellipse(x-.8,y-1.4,4,4,"#ecd099");at(x,y,r);line("M-3 0H4",2);end();
    }
    const cabinet=cel(-8,-9,296,388,()=>{
      path("M196 5Q264 12 274 41Q279 56 276 113L269 335Q269 362 228 365L187 355Z",lin(228,110,276,110,"#812d25","#a53b26","#561f20"),6);
      path("M246 25Q266 29 268 52L266 139L259 211L264 244L256 329Q252 347 242 348Z","#36172166");
      line("M248 22Q260 27 264 34M239 230L271 223M242 236L267 231",3);
      line("M257 62L255 137M263 144L260 183M254 306L250 332",2,"#e77343");
      ellipse(260,49,3.5,7,"#c56d49",2.7);
      ellipse(253,316,3.5,6,"#c56d49",2.7);
      path("M12 82Q9 24 25 17C53 1 147-4 208 5Q246 10 247 38L241 217Q241 232 235 237L236 345Q235 363 216 364L19 357Q2 357 2 342L6 241Q-2 231 5 216Z",lin(63,12,172,306,"#f47742","#bc3a25","#902326","#e4512a"),6.3);
      path("M222 13Q241 28 238 45L231 213Q230 226 222 232L222 339L214 354L22 350Q5 349 8 323L16 342L211 345L215 235L34 232L221 220Z","#671c1e");
      line("M14 111L20 40Q21 20 51 16Q170 1 212 13M10 306L12 246L123 250",4,"#ffb459");
      line("M25 63L27 39Q28 25 42 24M52 18L95 13M175 12L202 16M11 288V259M11 327L12 336",3,"#ffedbe");
      line("M4 232Q115 240 238 233",5);
      line("M13 239L138 244M146 244L218 242",2,"#ffba6d");
      for(let i=0;i<62;i++){
        const x=rand()*221+9,y=rand()*90+261;
        ellipse(x,y,rand()*2+.3,rand()*1.7,rand()>.5?"#ffb66788":"#6e212255");
      }
      path("M22 67Q23 30 48 25C103 17 173 17 202 22Q230 25 228 55L224 195Q223 227 199 227L46 224Q16 223 16 196Z",lin(25,46,213,234,"#fff4bc","#c07833","#ffdb7a","#a74a25"),5);
      path("M31 59Q32 38 50 36Q114 25 196 32Q219 34 218 56L214 194Q214 216 193 216L48 213Q26 211 26 192Z",lin(38,39,56,222,"#34585a","#9dbaa2","#ebddb1","#70a6a0","#36606a"),5.8);
      path("M34 62Q36 40 58 39L193 35Q209 37 208 49Q156 39 68 50Q42 54 33 83Z","#2027336b");
      path("M56 43L80 40L30 112L33 81ZM143 36L171 37L38 205L31 192ZM186 39L196 39L58 212L48 211Z","#ffffdf4d");
      line("M38 75Q36 47 52 47L136 39M208 156L206 193Q203 205 187 206",3.3,"#fff3c9");
      line("M44 82L42 97M43 101L42 108M67 81L58 115",2.4,"#fff6dca9");
      line("M22 168L22 199Q23 215 38 216M148 222L198 222Q215 222 218 204",2.4,"#fff3c9");
      line("M57 191L45 202M41 182L34 193M201 78L211 66M209 78L200 89M59 38L45 56M193 182L206 166",2,"#36535a");
      for(const [x,y,r] of [[23,30,-.4],[225,22,.6],[16,252,-1],[222,250,.3],[14,342,.8],[218,348,-.6]]) bolt(x,y,r);
      path("M18 275Q18 255 39 255L197 255Q219 255 219 271V315Q219 337 200 337H34Q18 336 18 317Z",lin(0,258,0,336,"#fff5bf","#dd922c","#ffc65c","#884326"),4.8);
      path("M37 261H196Q212 261 212 274V318Q212 330 200 330H35Q25 330 25 320V274Q25 261 37 261Z",black);
      line("M29 258L196 258",2.4,"#fff4a9");
      line("M85 348L151 350",6);
      line("M91 349L141 350",2.5,"#ffd673");
      for(const x of [50,60,70,166,176,186]) line("M"+x+" 346l3 5",2,"#872126");
      path("M12 312L12 320L16 315L15 300L13 296L10 298Z M201 12L208 14L211 19L218 16L212 11L199 10Z M212 335L205 341L204 349L192 351L187 356L214 356L209 349Z","#ffcd8c");
    });
    const shoes=cel(-102,-60,163,78,()=>{
      path("M-92-19C-90-39-45-55-14-34Q1-50 30-47Q52-46 52-27L53-7Q56 8 28 8L-1 8L-5 5Q-92 20-96-8Z","#402023",5);
      path("M-94-14C-99-45-47-63-14-39Q8-54 32-49Q49-45 50-24Q50-5 24-4L-18 1Q-99 13-94-14Z",lin(-70,-50,-40,7,"#ff8843","#cc3823","#8c2020"),5);
      path("M-88-13Q-68 0-31-5L37-17Q38-31 46-34Q52-4 22-4L-37 2Q-91 7-88-13Z","#641721");
      line("M-83-27Q-68-45-40-43",5,paper);line("M-34-42l6 2",4,paper);
      line("M-17-37Q-7-30-7-23M-29-36Q-17-32-16-25",3.5);
      line("M-81 0Q-62 5-24 0M9-4L31-8",2.2,"#ffad4b");
      ellipse(11,-43,29,13,paper,4,ink,-.18);
      ellipse(10,-47,16,7,black);
    });
    const wave=cel(-96,-134,159,163,()=>{
      path("M-33 -6C-61-14-89-5-89-28C-89-42-74-44-58-43C-78-52-96-75-79-85C-68-92-51-83-32-67C-60-96-56-119-38-120C-24-123-17-108-3-72C-7-115 5-130 21-121C34-114 22-87 24-69C49-91 64-66 50-50C41-41 41-15 25-7Q24 5-5 9Z",lin(-14,-100,-4,12,light,paper,"#edc488"),5.2);
      path("M-83-22Q-72-30-33-21Q4-5 19-27Q31-43 36-40Q21-6 1-3L-30-10Q-75-9-83-22Z","#ce8640");
      path("M-59-54Q-33-66-17-46Q-1-29 11-56Q20-78 29-66Q37-28 5-24Q-36-31-59-54Z",light);
      line("M-59-44Q-49-43-39-37M-36-65L-27-54M-5-78L0-62M29-72Q14-64 6-51Q-12-45-8-26M16-28Q19-25 19-21",3);
      path("M-26-9Q-6 0 20-11Q35-16 35-5Q34 8-5 12Q-35 16-37 3Q-40-8-26-9Z",paper,4.5);
      line("M-27 4L-9 6",3,"#c78441");
    });
    const fist=cel(-54,-43,108,92,()=>{
      path("M-27-19Q-29-37-12-36Q4-37 8-30Q24-40 34-27Q50-23 43-4L40 20Q36 37 20 37Q-7 42-24 30Q-41 31-44 16Q-51-4-33-14Z",lin(0,-22,10,39,light,paper,"#e9ac56"),5);
      path("M35-21Q46 5 23 6C13 18-6 10-2-7Q-3 25 19 24Q35 23 35 11Z","#edbc76");
      line("M8-28Q-3-2 12 2Q21 5 21-7L24-20M22-1Q24 8 37 5M-23-17Q-24-8-14-5Q4-20 7-5Q10 10-12 14Q-6 18-6 24",3.6);
      path("M-31-15Q-20-20-16-8Q-27-5-28 1M-15-9Q0-17 5-11Q15-3 0 9",paper,3.3);
    });
    const twin=cel(-34,-32,68,64,()=>{
      line("M-15 6Q-13-6 4-23Q7-5 15 4",4.5);
      path("M3-23Q14-31 28-19Q18-10 3-23Z","#428348",3);
      line("M1-22Q4-28 6-28",4);
      for(const x of [13,-13]){
        ellipse(x,10,15.5,15,radial(x-5,3,21,"#ff8550","#dc2115","#931325"),3.5);
        ellipse(x-6,4,4.5,2.7,paper,0,ink,-.6);
      }
    });
    const strip=cel(0,0,58,340,()=>{
      rect(0,0,58,340,paper);
      for(let i=0;i<5;i++){
        at(29,34+68*i,0,.87);
        if(i===0||i===4) twin();
        if(i===1){
          path("M-29-8L-16-23H17L30-8L0 26Z","#3ac0cb",4);
          path("M-29-8H30M-14-22L-8-8L0 26L9-8L17-22M-8-8L0-22L9-8","#4f80ab",2);
          line("M-20-11L-15-18M-5-13H4",4,paper);
        }
        if(i===2){
          ellipse(0,15,10,10,ochre,4);ellipse(0,-20,6,6,gold,3);
          path("M-25 14Q-16 5-16-3Q-16-18 0-19Q16-19 16-2Q16 4 25 14Z",gold,4);
          line("M-25 13H25",5);line("M-8-7L-6-11",4,paper);line("M12 4L9-5",4,ochre);
        }
        if(i===3)star(0,0,27,.2);
        end();
      }
    });
    const reelGlass=cel(26,263,186,67,()=>{
      rect(29,264,179,63,lin(0,264,0,327,"#5222236b","#8d372011","#fffbce00","#7031211a","#3f1918a1"));
      path("M30 276H208V284H30ZM30 287H208V290H30Z","#fff6df4d");
      for(const x of [88,148])line("M"+x+" 264v63",4);
    });
    function reels(t){
      for(let i=0;i<3;i++){
        const k=clamp((t-1.2)/(.8+.19*i));
        const n=i+2,stop=i+1;
        let y=68*(stop+(4*n-stop)*(1-(1-k)**1.9)+.065*sin(k*PI*6));
        if(t>=6.12) y=68*stop*smooth((t-6.12)/.42);
        y=(y%272+272)%272;
        at(29+i*60,265);
        clip("M0 0H59V62H0Z");strip(0,-3-y);end();
      }
      reelGlass();
      if(t>2.36&&t<2.95){
        const x=27+410*(t-2.36);
        at(29,265);clip("M1 0H178V62H1Z");
        at(x-30,0);path("M-12 0L-57 62H-29L9 0ZM17 0L-20 62H-14L24 0Z","#fff6ce7f");end();end();
      }
      if(t>2.01&&t<5.75){
        const a=.5+.5*sin((t-2.01)*16);
        g.globalAlpha=.5+a*.5;
        for(let i=0;i<9;i++)ellipse(37+i*20,249,3.9,3.9,i%2?light:gold);
        for(let i=0;i<3;i++) if(t>2+.19*i)line("M"+(30+60*i)+" 265h57v62h-57Z",3.4,"#ffbc3b");
        g.globalAlpha=1;
      }
    }
    function clamp(k){return Math.max(0,Math.min(1,k))}
    function smooth(k){return (k=clamp(k))*k*(3-2*k)}
    function pulse(t,start,duration){return sin(PI*clamp((t-start)/duration))}
    function look(x,y,w,h,dx,dy,blink,mirror=false){
      at(x,y,0,w/24,(1-blink)*h/40);
      ellipse(0,0,24,40,paper,4);
      at(dx,dy,0,mirror?-1:1,1);
      path("M-14 27L-14 3L-3-3L-14-9C-13-39 8-39 13-16Q17 1 13 24Q4 33-14 27Z",black);
      ellipse(5,-19,2.3,3,light);end();end();
    }
    const smile=cel(49,116,148,91,()=>{
      path("M62 129Q115 154 184 126C164 194 124 207 91 185Q75 174 62 129Z",black,4.3);
      const tooth="M71 134Q119 152 176 132Q166 153 152 155Q91 171 71 134Z";
      path(tooth,light,2);
      g.save();clip(tooth);line("M97 136L99 162M121 137L122 166M148 134L146 161M165 127L162 154",1.8);end();
      path("M96 180Q104 166 121 175Q132 164 149 177Q130 197 96 180Z","#e45133",2.3);
      line("M117 178L122 174M54 133Q63 132 66 122M181 120Q180 127 192 129M97 198Q116 207 133 199",3.6);
    });
    function face(t){
      const gaze=smooth((t-.65)/.42)-smooth((t-2)/.21)+.9*smooth((t-3)/.55)-.9*smooth((t-5.1)/.52);
      const down=6*pulse(t,1.8,2.3);
      const blink=.98*(pulse(t,.76,.15)+pulse(t,2.41,.15)+pulse(t,3.99,.15)+pulse(t,5.65,.19));
      for(const side of [-1,1]){
        const wink=side===1 ? .98*pulse(t,4.58,.46) : 0;
        const x=121+side*39;
        const b=blink+wink;
        if(b<.6){
          g.save();
          if(b>.05){
            const h=53+b*82;
            clip("M"+(x-28)+" "+h+"h56v91h-56Z");
          }
          look(x,95+down*.3,24,40,6*gaze-7*pulse(t,2.36,1.26)-.8,down*.7,0);
          end();
        } else {
          line("M"+(x-19)+" 99q19 -18 38 -1",5);
          if(wink>.3)line("M"+(x+19)+" 97l7 -4m-6 6l7 3",2.8);
        }
        at(x,53+down*.4-6*pulse(t,2.32,1.1)+side*2);
        path("M-20 2Q-4-19 17-5Q-4-11-20 2Z",ink,2);end();
      }
      path("M47 127Q74 107 111 128L113 144L47 139Z M135 127Q166 103 194 120L200 136L138 139Z","#bdd0a4");
      line("M48 126Q69 110 106 125M137 124Q161 108 194 120",3.3);
      ellipse(53,140,13,7,"#e6553666");ellipse(184,139,13,7,"#e6553666");
      line("M45 140l3 -4M51 141l3 -4M185 139l3 -4M191 140l3 -4",2.2,"#b85a3e");
      smile(0,2*cos(t*4));
    }
    const cap=cel(-35,-36,70,72,()=>{
      ellipse(0,0,30,30,radial(-9,-12,46,"#ff9143","#ee3421","#781d24","#3b171c"),5);
      line("M-20-10Q-15-22-5-22",5,paper);
      line("M7 23Q20 18 22 6",3,"#ff6332");
      ellipse(0,-21,2.6,2.1,light);
    });
    function hose(d,w){line(d,w+3,black);line(d,w-5,"#251b21")}
    function lucky(t){
      const rhythm=cos(t*2*PI/1.65),crouch=pulse(t,1.07,.64),lift=pulse(t,2.26,.59);
      const dy=4*rhythm+14*crouch-14*lift;
      const x=172+4*sin(t*2*PI/3.3)+7*crouch,y=38+dy;
      const tilt=.012*sin(t*2*PI/3.3)+crouch*.041-lift*.024;
      at(221,506,-.02,.9,1);shoes();end();at(363,506,.056,-.9,1);shoes();end();
      g.save();
      clip("M158 324H409V457Q343 473 307 456L274 457Q230 472 158 453Z");
      hose("M"+(x+64)+" "+(y+350)+"Q"+(202-15*crouch)+" 427 231 460",26);
      hose("M"+(x+174)+" "+(y+350)+"Q"+(388+21*crouch)+" 421 353 460",26);
      end();
      at(x,y,tilt);
      const salute=pulse(t,.09,.82),present=pulse(t,2.25,1.33);
      const wx=-50+9*salute+12*present,wy=199-21*salute+42*present;
      hose("M25 232Q-52 "+(282+22*present)+" "+wx+" "+wy,24);
      at(wx,wy,-.35+.43*sin(t*2*PI/1.65)*salute-.83*present,.86);wave();end();
      const yank=smooth((t-1.03)/.32)-smooth((t-1.51)/.31);
      const a=.44+1.30*yank-.09*pulse(t,.81,.28)-.12*pulse(t,1.8,.24);
      const u=280+sin(a)*154,v=223-cos(a)*154;
      const reach=smooth((t-.61)/.45)-smooth((t-1.79)/.47);
      const hx=(u-7)*reach+(310+10*rhythm)*(1-reach),hy=(v+24)*reach+(297+12*rhythm)*(1-reach);
      hose("M248 249Q"+(339+86*reach)+" "+(304-42*reach)+" "+hx+" "+hy,23);
      cabinet();
      face(t);reels(t);
      ellipse(262,226,21,38,"#421c21",4.5);
      path("M259 199L284 198Q302 212 290 248L260 254Q244 226 259 199Z",lin(265,200,265,250,"#ffb64b","#eacc8c","#5f3123","#ffc24b","#874822"),4.5);
      ellipse(282,223,18,25,ink,4.5);
      at(280,223,a);
      path("M-10 0L-7-147L8-147L9 2Z",lin(-10,0,10,0,"#98392b","#fffada","#d47f34","#74321d"),4);
      path("M-11-124H11V-117H-11Z",gold,3);
      cap(0,-154);end();
      at(hx,hy,.54*reach-.18,.84);fist();end();
      if(t>2.3&&t<3.35)twinkle(212,252,34*pulse(t,2.3,.68));
      if(t>4&&t<5.64)twinkle(36,42,29*pulse(t,4.53,.69));
      end();
    }

    // 오른쪽에서 두 발을 번갈아 내딛는 파란 칩.
    const chip=cel(-75,-72,167,150,()=>{
      ellipse(15,0,66,66,"#19375d",5);
      for(let i=0;i<8;i++){
        at(15,0,i*PI/4);path("M-9-63H10V-45H-9Z",i%2?"#58bed3":paper);end();
      }
      ellipse(0,0,65,65,lin(0,-65,0,60,"#69e7f4","#2774ce","#364280"),5.5);
      for(let i=0;i<8;i++){
        at(0,0,i*PI/4);path("M-9-62L10-62L7-46H-7Z",paper);end();
      }
      ellipse(0,0,48,48,"#2c3767",4);
      ellipse(-3,1,43,44,lin(0,-45,0,47,"#c3dcda","#ffeeb9","#f0ab61"),3.3);
      ellipse(-20,-8,13,20,paper,3.8);
      ellipse(8,-8,16,21,paper,3.8);
      path("M-30-17L-24-10L-30-7C-30 13-17 12-17-4Q-16-16-30-17ZM-3-15L4-8L-3-6C-4 12 11 11 10-2Q11-13-3-15Z",black);
      path("M-51-42Q-24-45-7-18Q5-46 41-43Q21-35 0-7Q-7-3-13-9Q-28-33-51-42Z",black,2.5);
      ellipse(-11,6,12,7,ink);ellipse(-15,4,4,2,light);
      path("M-27 26Q-6 5 26 16Q18 45-14 34Z",light,4);
      line("M-17 20L-10 34M-5 15L0 34M10 14L12 32M-22 29Q1 19 21 24",2.3);
      line("M-51-27Q-43-46-25-52M18-57L32-53",3.8,"#ecfffe");
    });
    const mitt=cel(-41,-44,90,93,()=>{
      ellipse(21,13,21,22,"#1679c0",5);
      path("M-32-10Q-30-33-5-33Q12-33 23-24Q44-10 26 8Q20 14 23 28Q5 39-10 34Q-34 23-32-10Z",lin(-1,-30,7,30,"#61cdff","#2386e3","#384193"),5);
      path("M-9 12Q-4-2 12 4Q14-4 0-5Q-17-4-9 12Z","#4ba1e9",3);
      line("M-21-15Q-13-25-4-24",5,light);
      line("M28 11L14 28",7,paper);
    });
    const boot=cel(-42,-30,84,55,()=>{
      path("M-32 9Q-33-8-11-10L-6-20H22L29 5Q14 18-32 9Z","#2f3f84",4);
      path("M-36 7Q-5 13 29 4Q34 7 31 13Q5 25-37 17Z",paper,4);
      line("M-22 0L-16-3M-4-10L0-3",3.6,light);
    });
    function boxer(t){
      if(t>4.64&&t<5.55)return;
      const u=t>5?t-6.6:t,beat=u*PI*3.3;
      const flight=clamp((u-4.03)/.59),walkIn=smooth((u+1.02)/.99);
      const x=573+221*(1-walkIn)-Math.max(0,u)*11.5+310*flight;
      const drop=pulse(u,1.04,.91)*15;
      const y=449+drop-7*Math.abs(sin(beat))-151*sin(PI*flight);
      const stun=smooth((u-3.93)/.25);
      ellipse(x,538,90-45*flight,11,"#1c141b81");
      at(x,y,.05*cos(beat)-.04+4.8*flight,.86);
      for(const side of [-1,1]){
        const k=sin(beat)*side,footX=side*(29+17*stun)+k*14,footY=(540-y)/.86-13-14*Math.max(0,cos(beat)*side)-179*sin(PI*flight);
        hose("M"+(side*20)+" 49Q"+(side*20-12)+" 64 "+footX+" "+footY,14);
        at(footX,footY,.25*k,.85);boot();end();
      }
      const guard=pulse(u,3.12,.95),ext=pulse(u,.07,.65)+pulse(u,2.1,.63);
      const far=-69-35*ext+sin(beat)*4;
      hose("M-48 16Q-67 32 "+far+" 1",17);
      at(far,-3*sin(beat)-13*guard,-.1,.86);mitt();end();
      chip();
      const bob=4*cos(beat),arm=1-guard;
      hose("M65 1Q101 21 65 31",16);
      at(32+arm*17+bob+stun*42,8+bob+arm*11-21*guard-41*stun,-.29+.17*sin(beat),.96);mitt();end();
      end();
    }
    const berry=cel(-58,-58,116,116,()=>{
      path("M-7-48C-58-63-72 31-20 50Q23 67 46 27C67-9 40-60 12-48Q4-44-7-48Z",radial(-22,-27,83,"#fb9241","#eb3026","#a51327","#661321"),4.8);
      path("M-41 19Q0 61 42 18Q33 54-5 49Q-36 44-41 19Z","#5716225c");
      line("M-41-18Q-37-31-26-36",6,"#ffefbe");
      line("M-42-8L-42-6",4,"#fff3ba");
      line("M-15-41Q0-36 12-42",3);
    });
    const cherryShoe=cel(-36,-30,76,55,()=>{
      path("M-25 11L-26-16Q-13-24 6-22L11-11Q33-10 33 9Q23 17-25 11Z",lin(0,-22,0,11,"#ff9042","#bd3020"),4);
      path("M-26 8Q6 15 32 7Q39 7 34 15Q5 25-27 17Z",ochre,4);
      line("M-22-16Q-11-19-4-18M16-5Q22-5 26 0",4,paper);
      line("M4-10l4 6M0-6l3 5",2.6);
    });
    function cherries(t){
      if(t<2.39||t>6.16)return;
      const k=clamp((t-2.39)/.77),jump=clamp((t-5.47)/.69);
      const lift=sin(PI*k),up=sin(PI*jump);
      const snap=pulse(t,3.42,.64),lean=pulse(t,3.15,.51),bounce=pulse(t,4.44,.55);
      const x=293-120*k-64*lift+120*jump+22*snap;
      const y=334+135*k-175*lift+10*lean-69*bounce-114*up-135*jump;
      const scale=(.22+(.86-.22)*Math.min(1,k*1.82))*(1-.86*jump);
      const sway=sin(t*8),reach=pulse(t,3.46,.63),victory=smooth((t-4.12)/.4)*(1-jump);
      ellipse(x,560,scale*(106-36*lift),13,"#1f1118aa");
      at(x,y,.26*lift-.25*up-.09*lean+.09*snap+.026*sway,scale);
      for(const side of [-1,1]){
        for(const j of [-1,1]){
          const spread=(j===side?1:0)*(1+lift*2+bounce)+snap*.2;
          const fx=side*49+j*(19+5*spread),fy=90+side*10*lift-16*lift-16*bounce+14*j*up-6*lean-side*5*snap;

          hose("M"+(side*47+j*14)+" 32Q"+(fx-6)+" 73 "+fx+" "+fy,12);
          at(fx,fy,side*.3*(lift+bounce+up),.68*side,.73);cherryShoe();end();
        }
      }
      const left= .34+.59*victory;
      const ax=-110-17*left,ay=46-80*left-33*lift+7*sway;
      hose("M-80 1Q-135 -1 "+ax+" "+ay,13);
      at(ax,ay,-1.7+1.24*victory,.56);fist();end();
      const bx=120+75*reach-36*lean-17*victory,by=21-36*reach-83*victory-30*lift;
      hose("M80 4Q"+(116+33*reach)+" "+(by+39-41*reach)+" "+bx+" "+by,14);
      for(const side of [1,-1]){
        at(45*side,-7*side-6*sway*side-.13*by*side,-.05+.08*side);
        berry();
        const blink=1-pulse(t,3.07,.18);
        for(const ex of [-10,17]){
          if(blink<.16)line("M"+(ex-10)+" 0q10 -9 20 -1",4);
          else look(ex,-7,12.6,21.6,5,.3,1-blink);
        }
        path("M-23 16Q1 28 30 10Q23 39 1 35Q-17 34-23 16Z",light,3.6);
        line("M-2 23L0 34M10 21L13 33M-26 20L-20 13M29 8L33 13",2.2);
        end();
      }
      const tipx=5-14*lift+9*sway-18*reach,tipy=-131+17*lean+6*victory;
      const stem="M-46 "+(-40+6*sway)+"Q-41-99 "+tipx+" "+tipy+"Q35-107 50 "+(-47-6*sway);
      line(stem,9);line(stem,3,"#b77932");
      at(tipx,tipy,.2*sway);
      path("M0 1Q16-31 51-11Q31 16 0 1Z","#58a853",4);
      line("M3 1Q17-7 33-9",2.5,"#214431");ellipse(0,0,8,5,ochre,3,ink,-.5);end();
      at(bx,by,.66-.84*reach,.66);fist();end();
      end();
    }
    function burst(x,y,k,r){
      if(k<=0||k>=1)return;
      const out=1-(1-k)**3;
      at(x,y,.13*out);
      g.globalAlpha*=1-k;
      ellipse(0,0,r*out*.74,r*out*.74,null,8*(1-k),"#ffe87a");
      for(let i=0;i<11;i++){
        at(0,0,i*2*PI/11);
        const a=(.71+(i%3)*.15)*out*r;
        if(i%3===1)star(a,0,23*(1-k),3*k);
        else line("M"+a+" 0h"+(21*(1-k)),8*(1-k),i%2?"#fba534":"#fff9be");
        end();
      }
      end();
    }
    function magic(t){
      burst(286,328,(t-2.39)/.51,125);
      if(t>5.99&&t<6.38)twinkle(292,337,36*pulse(t,5.99,.39));
      if(t>=3.16&&t<3.53){
        const k=(t-3.16)/.37;
        for(const d of [-1,1]) for(let i=0;i<3;i++){
          ellipse(173+d*(74+15*i+k*47),556-i*4-sin(k*PI)*17,(1-k)*24,(1-k)*15,"#fff1b2",2.8);
        }
      }
      if(t>3.69&&t<4.05){
        const k=clamp((t-3.69)/.36),x=340+k*142,y=465-sin(PI*k)*28-27*k;
        line("M"+(x-66)+" "+(y+13)+"l54 -10",8,"#e35921");
        line("M"+(x-78)+" "+(y+4)+"l64 -6",9,"#fff290");
        star(x,y,32+6*k,4*k);
      }
      burst(476,434,(t-4.03)/.56,151);
      if(t>=4.03&&t<4.32){
        const k=clamp((t-4.03)/.29),size=82*sin(PI*k)+8;
        star(477,433,size,-.25+3*k);star(477,433,size*.55,k);
      }
    }

    function paint(t){
      g.clearRect(0,0,W,H);
      const glow=pulse(t,2.29,1.18)+pulse(t,3.99,.57);
      if(glow>.03){
        at(293,320,t*.22);g.globalAlpha*=glow*.57;
        const halo=radial(0,0,320,"#fff5ad","#ffc44283","#ff9d3400");
        for(let i=0;i<22;i++){
          g.rotate(PI/11);path("M0 0L-31-323H17Z",halo);
        }
        end();
      }
      ellipse(307,511,213,20,"#130b1766");
      ellipse(215,514,101,12,"#160e13a8");
      ellipse(399,514,86,13,"#160e13a8");
      lucky(t);
      if(!lobby){boxer(t);cherries(t);magic(t);}
      for(const [x,y,s,d] of [[103,63,18,0],[595,155,24,1.23],[71,341,15,2.04],[555,252,10,2.86],[120,104,11,3.11],[533,66,12,3.67],[615,332,17,4.32],[40,225,10,5.71]]){
        twinkle(x,y,s*(motion.matches ? .77 : pulse(t,d,.74)));
      }
    }
    host.appendChild(canvas);
    let start,prev=0,id=0,stopped=false,last=-Infinity;
    function tick(now){
      id=0;
      if(stopped||document.hidden||motion.matches) return;
      if(!host.isConnected){dispose();return}
      if(start==null)start=now;
      if(now-last>=(lobby?40:32) && (!lobby || !document.querySelector('.u-pnl.on,.u-scr.on,#floors.on'))){
        const t=((now-start)%6600)/1000;
        paint(t);last=now;
        for(const [key,at] of [["pull",1.15],["land",3.16],["hit",4.03]]){
          if(!lobby&&t>=at&&prev<at&&t-at<.15)host.dispatchEvent(new CustomEvent("lr-scene",{detail:key}));
        }
        prev=t;
      }
      id=requestAnimationFrame(tick);
    }
    function sync(){
      if(id)cancelAnimationFrame(id);
      id=0;
      if(stopped)return;
      // 웹뷰가 아직 뒤에 있거나 첫 프레임이 늦어져도 커튼 뒤의 무대는 비워 두지 않는다.
      if(last===-Infinity || motion.matches){
        paint(motion.matches ? 3.58 : 0);
        last=performance.now();
      }
      if(!document.hidden && !motion.matches)id=requestAnimationFrame(tick);
    }
    function dispose(){
      if(stopped)return;
      stopped=true;
      if(id)cancelAnimationFrame(id);
      document.removeEventListener("visibilitychange",sync);
      motion.removeEventListener("change",sync);
      mounted.delete(host);
      canvas.remove();canvas.width=canvas.height=1;
    }
    mounted.set(host,dispose);
    document.addEventListener("visibilitychange",sync);
    motion.addEventListener("change",sync);
    sync();
    return dispose;
  }
  return {mount};
})();
