// 전투와 크루가 공유하는 기본 공격 원화. 진행 방향은 오른쪽, 단위는 전투판 픽셀.
// 그림은 한 번만 파싱한다. 매 프레임 상태는 호출자가 save/restore하며 피해 판정과 난수는 건드리지 않는다.
window.AttackArt = (() => {
  const ink="#2c1520", cream="#fff8d9", gold="#ffbe30", red="#f53643", mint="#68ffb0", sky="#70eaff", plum="#b869ff";
  const paths=new Map(), turn=Math.PI*2, beat=t=>Math.sin(t*Math.PI);
  function shape(c,d,fill,color=ink,width=2.8){
    let p=paths.get(d);
    if(!p){ p=new Path2D(d);paths.set(d,p); }
    if(fill){ c.fillStyle=fill;c.fill(p); }
    if(color){ c.lineWidth=width;c.strokeStyle=color;c.stroke(p); }
  }
  const paint=(c,d,fill)=>shape(c,d,fill,null);
  const line=(c,d,color=cream,width=2.6)=>shape(c,d,null,color,width);
  function dot(c,x,y,r,f,color=ink,w=2){
    c.beginPath();c.arc(x,y,r,0,turn);
    c.fillStyle=f;c.fill();
    if(color){ c.strokeStyle=color;c.lineWidth=w;c.stroke(); }
  }
  function glint(c,x,y,s,color=cream){
    c.save();c.translate(x,y);c.scale(s,s);
    paint(c,"M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8",color);
    c.restore();
  }
  function waves(c,x,t,f){
    c.save();c.translate(x+8*t,0);
    line(c,"M-4-15Q8 0-4 15M4-21Q21 0 4 21",ink,6);
    line(c,"M-4-15Q8 0-4 15M4-21Q21 0 4 21",f,3.5);
    c.restore();
  }
  function flecks(c,t,n,f,phase=0){
    c.save();c.rotate(phase+.38*t);
    const dist=12+17*t;
    for(let i=0;i<n;i++){
      c.rotate(turn/n);dot(c,dist-(i%2)*4,0,4-1.8*t,f,ink,1.6);
    }
    c.restore();
  }
  const five="M0-17L5-6L17-5L8 4L11 16L0 10L-11 16L-8 4L-17-5L-5-6Z";
  const heart="M0 14C-27-5-10-22 0-10C10-22 27-5 0 14Z";
  const hat="M-18-8L-8-2L0-15L8-2L18-8L13 10H-13Z";
  const shot={
    bell(c,t,h){
      if(h){
        waves(c,7,t,gold);c.rotate(Math.PI);waves(c,7,t,gold);
        glint(c,0,0,2);return;
      }
      c.rotate(.3*Math.sin(turn*t));
      dot(c,13,0,6,"#db6b24");dot(c,-15,0,4,cream);
      shape(c,"M-14 0Q-14-11-2-12Q5-12 7-17H11V17H7Q5 12-2 12Q-14 11-14 0",gold);
      paint(c,"M-12 3Q-7 7 7 4L9 13Q6 10 0 10Q-10 10-12 3","#c36019");
      line(c,"M-8-3Q-6-8 0-8M7-11V0");
      line(c,"M11-15V15",ink,2);
    },
    cherry(c,t,h){
      if(h){
        flecks(c,t,6,red);
        shape(c,"M-17 5L-8 0L-18-16L-3-8L1-20L6-6L18-10L12 2L20 9L8 8L4 19L-5 9Z","#ff6579");
        dot(c,3-5*t,-3,6,"#ffe9b1");return;
      }
      c.rotate(.6*t-.28);
      line(c,"M0 0Q-4-19-18-16",ink,4);
      shape(c,"M-14-15Q-4-22 6-15Q0-8-14-15","#80dc56",ink,2);
      shape(c,"M3-9C16-18 23 5 9 13C-10 22-20-12-4-10L3-9",red);
      paint(c,"M-7 5Q4 15 15 1Q14 13 6 13Q-4 14-7 5","#9f143c");
      dot(c,-2,-3,3.4,cream,null);
    },
    lemon(c,t,h){
      if(h){
        flecks(c,t,5,"#bfff32",.7);
        shape(c,"M-17-16Q-2-3 0-20Q5-1 18-15Q9-2 21 4Q6 3 9 16Q0 6-14 15Q-7 3-22 2Q-9 0-17-16","#ddff45");
        dot(c,-4,-2,5,cream,"#69a919",1.8);dot(c,8,-7,3,cream,null);return;
      }
      c.rotate(turn*t);
      shape(c,"M-17-6Q-15 17 0 17Q16 16 17-6Z","#9ac31a");
      shape(c,"M-17-6Q-12 13 0 13Q14 12 17-6Z","#fff025",cream,2);
      line(c,"M0-6L-9 6M0-6L8 6M0-6V11",cream,2);
      shape(c,"M6-10Q5-23 12-18Q17-13 6-10","#ecff53",ink,1.8);
      dot(c,-8,-14,3,"#d3fc2e");
    },
    orange(c,t,h){
      if(h){
        c.rotate(t*.7);
        shape(c,"M-7-5L-17-25L0-11L9-26L9-10L28-14L14 0L24 17L5 10L-4 25L-9 10L-25 15L-17 1L-25-6Z","#ff5431");
        shape(c,"M-13-14L0-5L10-12L7 1L14 10L2 7L-6 13L-5 4L-14 2L-6-2Z",cream,"#ffe345");return;
      }
      c.rotate(.38-.68*t);
      line(c,"M-28-7H-15M-23 9H-12",gold,3.5);
      shape(c,"M-21-10H-8V11H-21Z",cream);
      shape(c,"M-11-6Q-7-20 11-15Q23-10 18 6Q15 13 5 12Q-4 19-10 10Z","#fd482f");
      paint(c,"M-9 4Q5 9 17-2Q17 8 9 10L2 10Q-2 14-7 11Z","#c61929");
      line(c,"M6 12Q0 2 11 2",ink,2.8);
      line(c,"M-4-9Q2-14 10-10",cream,3.4);
    },
    horseshoe(c,t,h){
      if(h){
        c.rotate(1.7*t);
        shape(c,"M-24 8Q-12-32 22-11Q-3-17-11 9Z",gold);
        glint(c,13,1,1.5);glint(c,-1,12,.95,gold);return;
      }
      c.rotate(turn*1.36*t);
      shape(c,"M-17-13H-5V-7H-8Q-11 7 0 8Q11 7 8-7H5V-13H17V1C17 25-17 25-17 1Z",gold);
      line(c,"M-15-10H-9M9-10H15M-8 12Q0 17 8 12",cream,2);
      dot(c,-13,0,2,ink,null);dot(c,13,0,2,ink,null);dot(c,0,12,2,ink,null);
    },
    clover(c,t,h){
      c.rotate(turn*(h?t*.12:t*.73));
      for(let i=0;i<4;i++){
        c.save();c.translate(0,-(h?10+t*14:8));c.scale(h ? .58:.51,h ? .7:.56);
        shape(c,heart,i%2?mint:"#43ca5a",ink,4);
        paint(c,"M-10-5Q-7-13 0-8L0 4Z","#c7ff81");
        c.restore();c.rotate(Math.PI/2);
      }
      if(h)glint(c,0,0,1.4,cream);else dot(c,0,0,3.5,gold);
    },
    bar(c,t,h){
      if(h){
        const k=1+t*.45;c.scale(k,k);
        shape(c,"M-21-15L-9-8L-5-17L1-9L12-20L9-7L22-7L14 0L20 9L8 7L7 19L-4 8L-16 16L-12 3L-22-1L-13-4Z",gold);
        line(c,"M-12-3H11M-12 4H11",ink,4.5);return;
      }
      c.scale(.88+t*.23,1);
      shape(c,"M-24-11H-11V11H-24L-20 0Z",ink,gold);
      shape(c,"M-13-9Q-8-18 1-14Q14-19 16-10Q23-6 17 1Q22 8 12 10Q6 18-6 11L-13 9Z",cream);
      line(c,"M16-10H9M17 1H10M12 10H5M-8-2Q-7 5 2 1L8-4",ink,2.8);
      shape(c,"M-17-12H-9V12H-17Z",gold);
    },
    grape(c,t,h){
      if(h){flecks(c,t,4,plum,.5);glint(c,0,0,2);return;}
      c.rotate(turn*t);
      shape(c,"M-4-7Q-14-26-20-11L-6-1Q-1-16 8-17L4-9Z","#5fd35c");
      dot(c,-8,0,8.5,"#8c4ce1");dot(c,6,-6,8.5,"#d181fb");dot(c,4,7,8.5,"#8034bc");
      dot(c,4,-9,2.5,cream,null);dot(c,2,4,2.5,"#eeb4ff",null);dot(c,-10,-3,2.4,"#efaaff",null);
    },
    diamond(c,t,h){
      if(h){
        c.rotate(t*.5);
        for(let i=0;i<5;i++){
          c.rotate(turn/5);c.save();c.translate(0,-13-9*t);
          shape(c,"M0-10L5-1L0 8L-5-1Z",i%2?sky:cream,ink,1.9);c.restore();
        }
        glint(c,0,0,1.3);return;
      }
      line(c,"M-28 0H-4",sky,8);line(c,"M-28 0H-4",cream,3);
      shape(c,"M-13 0L-3-14L21 0L-3 14Z",sky);
      paint(c,"M-12 0H18L-3 12Z","#4281ea");
      line(c,"M-11 0L-3-5L18 0L-3 5L-11 0M-3-11V-4",cream,2);
      glint(c,-1,-5,beat(t));
    },
    watermelon(c,t,h){
      if(h){
        c.rotate(.7*t);
        shape(c,"M-23 0Q0 25 23 0Q12 28 0 26Q-16 24-23 0Z","#63e638");
        shape(c,"M-4 9Q-27-21-19-20Q-9-19-4 9M2 8Q0-25 7-24Q14-19 2 8M6 10Q20-16 25-11Q28-4 6 10",red);
        dot(c,-8,-7,2.6,ink,null);dot(c,9,-10,2.6,ink,null);return;
      }
      c.rotate(3.4*t);
      dot(c,0,0,18,"#3cb766",ink,3);
      shape(c,"M-15-4L-3-1L-6-13Q8-15 15-4L-7 12Z","#ff5653",cream,2);
      line(c,"M-16 4Q-12 12-4 15M14 2L2 14","#035833",3.5);
      dot(c,1,-5,2,ink,null);dot(c,-7,3,2,ink,null);
    },
    heart(c,t,h){
      if(h){
        c.rotate(-.22+.42*t);c.scale(1.2,1.2);
        line(c,"M-14 2L-23-3M-14 7H-20M14 2L23-3M14 7H20","#ff9abb",3.4);
        shape(c,heart,"#fe387d");c.scale(.62,.62);shape(c,heart,"#ff9b97",cream,3);return;
      }
      line(c,"M-20 0H6",ink,7);line(c,"M-20 0H6",gold,3);
      shape(c,"M-24-9L-14-9L-7 0L-14 9H-24L-18 0Z",cream);
      c.translate(7,0);c.rotate(-Math.PI/2);
      const s=.94+.12*beat(t);c.scale(s,s);shape(c,heart,"#ff3477");line(c,"M-10-6Q-8-11-5-9");
    },
    skull(c,t,h){
      if(h){
        c.translate(0,-6*t);
        shape(c,"M-16 23Q-21 13-16-6C-15-26 15-26 16-6Q16 11 24 16L11 13L10 22L0 16L-6 23L-9 12Z","#a5ffbf");
        paint(c,"M-11-8Q-1-6-3 2Q-12 3-11-8M11-8Q1-6 3 2Q12 3 11-8M-4 10Q0 1 4 10Z",ink);return;
      }
      c.rotate(Math.sin(turn*t)*.27);
      shape(c,"M2-11L-17-15L-11-7L-25-4L-10 1L-20 8L1 11Z",mint);
      shape(c,"M-2 9C-20-19 24-20 16 4L10 8L9 14H-1Z",cream);
      dot(c,1,-1,3.9,ink,null);dot(c,11,-2,3.3,ink,null);
      line(c,"M3 14V10M7 14V10",ink,1.8);
    },
    crown(c,t,h){
      if(h){
        c.rotate(.48-.8*t);
        shape(c,"M-30 5Q0-28 30-7Q0-16-14 13Z",gold);
        c.translate(0,5);shape(c,hat,gold);dot(c,0,1,4,red);line(c,"M-9 6H9");return;
      }
      c.rotate(.85-1.65*t);c.scale(.88,.88);
      shape(c,"M-30-9Q-3-11 26-23Q6-4-18-2Z","#ffde54");
      shape(c,"M-21-4Q7-3 31-17Q14 4-21 6Z",cream);
      shape(c,"M-19-10L-11-11L-14-3L-10 11L-20 9L-25 0Z",gold);
      dot(c,-17,0,4,red);glint(c,21,-11,beat(t));
    },
    seven(c,t,h){
      if(h){
        c.rotate(t*.42-.25);
        shape(c,"M-21-19L-6-14L-1-27L6-17L21-23L16-9L29-4L18 4L23 18L6 13L-1 26L-6 13L-25 19L-16 4L-26-2L-15-6Z","#ff7925");
        shape(c,"M-12-12H13L2 13H-8L1-5H-12Z",red,cream,3);return;
      }
      shape(c,"M-4-9L-20-12L-16-5L-25 0L-15 4L-18 11L-4 8Z","#ff802a");
      dot(c,3,0,16,ink,gold,3);
      shape(c,"M-5-8H13L4 10H-3L3-3H-5Z",red,cream,1.8);
      glint(c,-5,-10,beat(t));
    },
    star(c,t,h){
      if(h){
        c.rotate(t*1.2);
        shape(c,five,"#ffeb47",ink,3.2);
        for(let i=0;i<5;i++){c.rotate(turn/5);glint(c,0,-18-10*t,.85,i%2?gold:cream);}
        glint(c,0,0,1.3);return;
      }
      shape(c,"M1-9L-21-7L-15-3L-29 2L-11 5L-18 10L2 9Z","#ff8d25");
      c.translate(4,0);c.rotate(t*4.1);shape(c,five,"#ffe85b");
      paint(c,"M0-14L2-3L13-4L3 1L9 13L0 7L-9 13L-4 0Z",gold);
      glint(c,-2,-2,.95);
    },
    plum(c,t,h){
      if(h){
        c.rotate(t*1.7);
        shape(c,"M-24-12L-11-8L-7-23L3-13L16-18L14-4L25 2L11 9L12 22L-1 15L-12 24L-13 10L-26 5L-16 0Z","#9c4fcd");
        line(c,"M2 1C-1-9-11-2-4 4C6 15 18-8 2-11Q-11-14-14-3",cream,3.8);return;
      }
      c.rotate(-.8+.86*t);
      shape(c,"M-21-4H2V4H-21Q-25 0-21-4Z",gold);
      shape(c,"M-4-12Q-1-20 13-17L18 9Q19 19 2 17Z","#af62fb");
      line(c,"M-3-10L14-13M1 12L16 9",cream,3);
      paint(c,"M0-6L6-7L5 8L2 8Z","#671fa2");
    },
    olive(c,t,h){
      if(h){
        flecks(c,t,3,"#dbfa38");
        shape(c,"M-15-8Q-7-22 8-16L17-3L3-5L-1 2L-9-4L-14 3Z","#97cf39");
        shape(c,"M-15 8L-9 2L-2 8L5 1L17 4Q2 26-15 8Z","#c7e134");
        dot(c,2,-10,4,red);return;
      }
      c.rotate(.25-.32*t);
      shape(c,"M-26-3L14-4L29 0L14 4L-26 3Z","#ffe1a2");
      dot(c,-11,1,10.5,"#90be26");dot(c,2,-2,10.6,"#ccde31");dot(c,6,-3,5,red);
      line(c,"M-15-3L-13-5M-3-5L-1-8",cream,2.4);
    },
    banana(c,t,h){
      c.rotate(h ? .8*t-.3:turn*.82*t);
      if(h){
        shape(c,"M0-19L6-19L5-5Q14 9 23 5Q21 18 5 6L-1 20L-7 8Q-20 13-25 3Q-13 7-3-6Z","#ffe345");
        line(c,"M0-2L-2 10M-7 1L-12 4");
        dot(c,2,-18,3,ink,null);return;
      }
      shape(c,"M-18-5Q5 5 10-13L9-18L16-18L15-11Q18 20-10 14Q-21 7-18-5Z","#ffe341");
      line(c,"M-11 2Q3 12 11-2","#ef9024",3.6);
      line(c,"M-5 2Q3 4 7-1");
    },
    match(c,t,h){
      if(h){
        c.rotate(-.2+.37*t);
        shape(c,"M-15 12Q-21 1-11-15L-8-4Q3-14-1-27Q13-21 10-6L17-11Q24 8 11 16Q-4 25-15 12Z","#ff5e1f");
        paint(c,"M-8 12Q-12 4 1-11Q12 5 7 12Q1 21-8 12","#ffea52");glint(c,1,9,.9);return;
      }
      c.rotate(.45*Math.cos(turn*t));
      shape(c,"M-20-3L5-4V4L-20 3Z","#ffdc96");
      shape(c,"M13 10Q-1 14-8-3L-1-2L-8-17L6-10L7-17Q29-2 13 10Z","#ff5a20");
      paint(c,"M3-6Q18-6 15 4Q10 11 3-6","#ffed43");dot(c,5,4,4,red);
    },
    pineapple(c,t,h){
      c.rotate(turn*(h ? .32:1)*t);
      if(h){
        for(let i=0;i<5;i++){
          c.rotate(turn/5);
          shape(c,"M-17-11Q-3-19 10-9L5-25L0-18Q-10-20-17-11Z",i%2?gold:"#92dc44",ink,2.2);
        }
        glint(c,0,0,1.4);return;
      }
      shape(c,"M-18-11L-5-9L-6-21L5-11L12-18L12-6L21-5L14 5L18 14L7 11L0 21L-6 12L-19 16L-14 3L-22-1L-12-5Z","#80dd40");
      dot(c,0,0,13,gold);line(c,"M-9 4L3-9M-3 9L9-4M-9-4L3 9M-3-9L9 4","#b75a22",2.5);glint(c,0,0,.94);
    },
    luckycat(c,t,h){
      if(h)flecks(c,t,6,gold,.2);
      else{ c.scale(.56+.44*Math.abs(Math.cos(t*turn)),1);dot(c,0,0,17,gold);dot(c,0,0,12,"#ffe76b","#b75a16",2.4); }
      const color=h?gold:"#a64225";
      const k=h?1.38:1;c.scale(k,k);
      shape(c,"M-7 5Q0-6 7 5Q9 11 0 8Q-9 11-7 5",color,h?ink:null,2);
      dot(c,-7,-3,3,color,h?ink:null);dot(c,0,-7,3.5,color,h?ink:null);dot(c,7,-3,3,color,h?ink:null);
      if(!h)glint(c,10,-12,.85);
    },
    popcorn(c,t,h){
      if(h){
        const k=.73+.36*beat(t);c.scale(k,k);
        shape(c,"M-18 1Q-22-11-10-10Q-4-22 4-14Q15-17 14-7Q25-3 17 7Q16 14 7 13Q-2 23-9 12Q-23 11-18 1Z",cream);
        paint(c,"M-14 2Q-7 7-4 0Q0-9 6-4L5 1L14 4Q10 9 4 7Q-1 14-5 8Q-14 8-14 2",gold);
        line(c,"M-26-9L-21-6M-20 17L-16 13M20-12L25-15",cream,3);return;
      }
      c.rotate(turn*t);
      shape(c,"M-15 5Q-20-8-7-11Q-4-19 7-14Q20-7 14 5Q6 14 2 16Q-9 14-15 5","#ffcc48");
      line(c,"M-7-10Q-3 1 1 3Q3-4 10-5","#c06e2d",3);
      dot(c,-9,-2,3,cream,null);dot(c,2,-9,3,cream,null);
    },
    soda(c,t,h){
      if(h){
        flecks(c,t,5,sky,.5);
        dot(c,0,0,13+11*t,"#77dfff55",cream,2.6);
        line(c,"M-9-4L-16-12M6-7L10-16M2 4L5 13",sky,4);glint(c,4,-1,.88);return;
      }
      c.rotate(t*1.3-.6);
      dot(c,-16,-7,5,sky);dot(c,-13,8,6,cream);dot(c,4,0,14,"#239bce");
      dot(c,3,-2,11,"#66f7ff",cream,2);
      line(c,"M-2-6L1-9",cream,4.2);line(c,"M5 6L9 3","#267acc",2);
      dot(c,14,-10,4,"#adfbff");
    },
    strawberry(c,t,h){
      c.rotate(-.18+.31*t);
      if(h){
        for(let i=-1;i<=1;i++){
          c.save();c.translate((12*t-7)*(i+1),i*12);c.rotate(i*.15);
          shape(c,"M-18 0L-5-5L18 0L-5 5Z",red);line(c,"M-11 0H8",cream,2);c.restore();
        }
        return;
      }
      shape(c,"M-19-12L23-6L-17-3M-19 12L23 6L-17 3Z","#ff5367",ink,2);
      line(c,"M-2-7L14-6M-2 7L14 6","#ffd3a2",2.2);
      shape(c,"M-15-4L27 0L-15 4Z",cream);
      shape(c,"M-18-10Q-6-17 0-3Q2 2-13 10Q-26 2-18-10Z",red);
      shape(c,"M-14-10L-22-16L-21-10L-27-6L-18-5Z","#61c341",ink,2);
      dot(c,-14,-5,1.8,gold,null);dot(c,-12,2,1.8,gold,null);dot(c,-5,-3,1.8,gold,null);
    },
    dynamite(c,t,h){
      if(h){
        c.rotate(t*.41);
        shape(c,"M-22-19L-8-12L3-28L6-11L26-15L14 0L28 12L7 9L3 27L-6 10L-27 17L-13 3L-27-2L-14-6Z",red);
        shape(c,"M-15-15L0-4L12-11L7-2L17 6L1 5L-4 17L-7 6L-17 8L-7 0Z","#ffde2f",cream,3);return;
      }
      c.rotate(turn*.88*t);
      line(c,"M-7-10Q-3-23-17-13",ink,4);glint(c,-17,-13,1.2,"#ffe13a");
      shape(c,"M-15-8L5-15L15 9L-6 16Z","#ee3927");
      line(c,"M-9-9L0 13M-1-12L8 10",ink,2.2);
      shape(c,"M-12 0L9-7L12 1L-9 8Z","#ffe098",ink,2.2);
    },
    trumpet(c,t,h){
      if(h){
        waves(c,4,t,"#ffe461");c.translate(-9,0);c.rotate(-.38+.96*t);
        shape(c,"M-7 3V-14Q1-19 8-11L9-3L-2-6V5C-2 17-21 18-18 8Q-16 2-7 3",gold);
        glint(c,-9,5,.72);return;
      }
      c.rotate(.32*Math.sin(turn*t));
      shape(c,"M-18-4Q-1-1 5-14V14Q-1 1-18 4Z",gold);
      shape(c,"M4-14Q15-13 9 13Q2 21 4-14","#bf6721",ink,2);
      line(c,"M-17-4V4M-6-3V2",cream,3);waves(c,11,t*.4,cream);
    },
    jukebox(c,t,h){
      c.rotate(t*turn*(h ? .18:.97));
      if(h){
        line(c,"M-25-5V5M-18-11V11M-11-20V20M-4-8V8M3-14V14M10-21V21M17-9V9M24-4V4",ink,7);
        line(c,"M-25-5V5M-11-20V20M3-14V14M17-9V9","#ff74b7",4.2);
        line(c,"M-18-11V11M-4-8V8M10-21V21M24-4V4",sky,4.2);return;
      }
      dot(c,0,0,17,ink,"#ff9fbc",2.6);dot(c,0,0,8,"#fb417c");dot(c,0,0,3,cream,null);
      line(c,"M-14-2Q-12-10-5-13M5 13Q11 11 14 3",sky,2.8);
      dot(c,-11,-7,2.6,cream,null);
    },
    piggy(c,t,h){
      if(h){
        flecks(c,t,5,"#ff89ad");
        c.rotate(-.45+t);dot(c,0,0,14,gold);dot(c,0,0,9,"#ffed91","#ad5b26",2.5);
        line(c,"M0-5V5","#98321f",3);glint(c,10,-9,.9);return;
      }
      c.rotate(.3-.7*t);
      shape(c,"M-17-4L-21-17L-5-11L8-11L17-16L15-4Z","#fd89ae");
      shape(c,"M-17 1C-15-16 17-16 18 2Q16 15 0 15Q-17 14-17 1","#ff729c");
      line(c,"M-12-1Q-7-9 7-6","#ffe1e7",3.3);
      line(c,"M-6 1V6M6 1V6",ink,4.9);
    },
    dart(c,t,h){
      if(h){
        dot(c,0,0,15+8*t,red);dot(c,0,0,14,cream);dot(c,0,0,7,red);
        c.rotate(.67*t);
        line(c,"M-27 0H-15M15 0H27M0-27V-15M0 15V27",ink,5);
        line(c,"M-27 0H-15M15 0H27M0-27V-15M0 15V27",cream,2.7);return;
      }
      shape(c,"M-17-2H-6L6-6L22 0L6 6L-6 2H-17Z",cream);
      shape(c,"M-22-12L-11-10L-5 0L-11 10L-22 12L-18 0Z",red);
      line(c,"M-17 0H-9M0-3V3M5-4V4",ink,2.5);
      glint(c,13,0,beat(t)*.76);
    },
    jester(c,t,h){
      c.rotate(h ? .35-.59*t:turn*t);
      if(h){
        shape(c,"M-13 10L-20-10L-6-3L0-16L6-3L20-10L13 10Z","#f84767");
        paint(c,"M-12 8L-6-2L0 8L6-2L12 8Z",plum);
        dot(c,-20,-12,5,gold);dot(c,0,-17,5,gold);dot(c,20,-12,5,gold);
        line(c,"M-13 10H13",cream,4.4);return;
      }
      dot(c,0,0,16,red);
      shape(c,"M0 0Q9-7 4-15Q16-11 16 2Q11 13 0 0",gold,ink,2);
      shape(c,"M0 0Q9 11 14 7Q7 20-9 13Q-4 13 0 0",sky,ink,2);
      paint(c,"M0 0Q-12 0-15-6Q-10-16 3-15Q8-8 0 0",plum);
      dot(c,0,0,4,cream);glint(c,-7,-8,.78);
    },
    genie(c,t,h){
      if(h){
        c.rotate(.53*t-.26);
        shape(c,"M-21 18Q-2 15-12 7C-35-14 7-28 15-13C29 5 1 13-3-1Q-3-9 5-6Q0-1 7-2Q9-12-5-10Q-13-6-5 4Q9 20-21 18Z",sky);
        glint(c,15,9,1.37,gold);glint(c,-20,-14,.87,cream);return;
      }
      c.rotate(.25*Math.sin(turn*t));
      shape(c,"M-22-7Q-8-9 0-1Q20-1 17 5Q15 16-1 14L-16 0Z",gold);
      line(c,"M16 0Q27-3 18 9",gold,4.5);
      shape(c,"M-19-9Q-24-19-14-13Q-1-8 0-18Q8-5-8-7L-13-2Z",sky,ink,2);
      line(c,"M-9 2H11",cream,2.7);
    },
    blackcat(c,t,h){
      c.rotate(h ? .25-.55*t:1.2-t*.8);
      if(h){
        shape(c,"M-23-13Q0-4-3 6Q-20 8-23-13M23-13Q0-4 3 6Q20 8 23-13Z","#dbff5f");
        line(c,"M-14-6L-11 1M14-6L11 1",ink,4);
        line(c,"M-18 11L-9 16M18 11L9 16",plum,4.6);return;
      }
      shape(c,"M-24-17Q-9-8 19-23Q-2-3-24-17M-23-7Q1 1 27-13Q3 11-23-7M-20 4Q-1 12 24 1Q5 24-20 4",plum,ink,2.6);
      line(c,"M-10-13L3-15M-8-1L9-3M-4 10L10 9",cream,2.6);
    },
    robot(c,t,h){
      if(h){
        c.rotate(t*1.4);dot(c,0,0,16,ink,sky,3);
        for(let i=0;i<8;i++){c.rotate(turn/8);c.fillStyle=sky;c.fillRect(-3,-22,6,6);}
      }else{
        line(c,"M-26-7H-8M-26 7H-8",sky,4);
        dot(c,2,0,14,gold);dot(c,2,0,10,"#811e27",cream,1.8);
        c.translate(2,0);c.rotate(.36-.72*t);
      }
      shape(c,"M0-11L-9 2L-2 1L-4 11L9-3L2-2L5-11Z",h?gold:sky,ink,1.5);
    },
    goose(c,t,h){
      c.rotate(h ? .25-.45*t:turn*t);
      if(h){
        shape(c,"M-16 0L-9 5L0-1L5 7L16 0Q13 22-1 21Q-14 20-16 0",gold);
        shape(c,"M-18-10Q-10-26 6-15L1-7L-6-10L-10-4Z",gold);
        glint(c,9,-8,1.58);glint(c,-18,11,.84);return;
      }
      shape(c,"M-14 4C-13-8-5-18 0-18C8-18 19 0 12 10C5 20-14 17-14 4",gold);
      paint(c,"M-10 9Q7 11 10-5Q16 7 6 12Q-3 17-10 9","#df6319");
      line(c,"M-8 0Q-7-7-3-10","#fffabf",4);
      glint(c,8,0,.88);
    },
    dragon(c,t,h){
      c.rotate(h ? .78*t-.4:.24*Math.sin(turn*t));
      if(h){
        shape(c,"M-18-18Q-9-16-8-7Q-11-16-1-26Q-1-14 8-14Q18-9 16-1L22-9Q28 14 10 19Q-7 24-14 17L-10 23Q-26 16-20 1L-15 6Q-11-5-18-18","#ff5223");
        paint(c,"M-8 11Q-18-6-1-6Q15-5 6 6Q-2 12-4 3Q6 5 0-1Q-9 0-5 10Q8 18 13-4Q16 4 11 12Q1 23-8 11","#ffe949");glint(c,-5,-6,.88);return;
      }
      shape(c,"M-24-18L2-10L-3-18L9-12L14-5L24-2L17 6L8 5L19 12L3 15L-15 8L-10 4L-25 2L-12-6Z","#ff6425");
      paint(c,"M-19-12L0 1L8 10L-9 4L-4 1L-17 0L-7-5Z","#ffe436");
      shape(c,"M-2-8L9-4L5 1Z",cream,ink,2);
      line(c,"M19 0L16-2",ink,2);
    }
  };
  const ids=Object.keys(shot);
  function draw(c,id,t,hit=false){
    const render=shot[id];
    if(!render)return;
    c.lineJoin=c.lineCap="round";
    if(hit){
      const k=.72+.22*beat(t)+.11*t;
      c.scale(k,k);
      if(t>.75)c.globalAlpha*=Math.max(0,4*(1-t));
    }
    render(c,t,hit);
  }
  const DIRECT = new Set(["bell","orange","diamond","watermelon","crown","plum","olive","pineapple","strawberry","jukebox","piggy","genie","blackcat","dragon"]);
  return {ids,draw,direct:id=>DIRECT.has(id)};
})();
