// 720 × 520 보스 등장 무대. 전투 타이머와 난수를 건드리지 않고 기존 FX.warn과 함께 사라진다.
window.Entrance = (() => {
  const ink = "#20141b", cream = "#fff4cc", gold = "#ffbd54";
  const copies = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join("");
  const at = (x,y,art,angle=0,k=1) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${art}</g>`;
  const moving = (cls,art,style="") => `<g class="et-${cls}" style="${style}">${art}</g>`;
  const path = (d,fill,stroke=ink,width=5) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x,y,r,fill,stroke=ink,w=4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const rect = (x,y,w,h,fill,r=0,sw=4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>`;
  const star = (x,y,r,i) => at(x,y,moving("glint",path("M0 -27Q3 -4 18 0Q3 4 0 27Q-3 4 -18 0Q-3 -4 0 -27",cream,gold,3),`animation-delay:${270+90*i}ms`),0,r);
  const radial = (n,art) => copies(n,i=>`<g transform="rotate(${i*360/n})">${art}</g>`);
  const plate = (x,y) => dot(x,y,8,"#a0adb4")+path(`M${x-3} ${y+3}l6 -6`,"none",ink,2);
  const strip = art => at(0,66,art)+at(720,454,art,180);
  const timing = (i,ms=45) => `animation-delay:${i*ms}ms`;

  // B-07가 착지하면 노란 안전대가 잠기고 칩 부하 셋이 차례대로 튀어나온다.
  function factory(){
    const stripe = rect(-10,-23,740,46,"#56616b") + rect(-10,-14,740,28,"#382624",0,3)
      + copies(13,i=>at(i*60-8,0,path("M-13 12L3 -12H32L16 12Z",gold,"none",0)))
      + plate(19,0)+plate(701,0);
    const siren = rect(-32,-8,64,14,"#34374b",5)+path("M-24 -8V-20A24 24 0 0 1 24 -20V-8Z","#ee3325")
      + moving("beacon",path("M-20 -20L-96 -54V-18ZM20 -20L96 -54V-18Z","#ffb047","none",0)+dot(0,-25,12,cream,"none"))
      + path("M-13 -25Q-13 -33 -6 -34","none",cream,5);
    const chip = dot(0,0,34,"#e43627")+radial(8,path("M-5 -31H5V-22H-5Z",cream,"none",0))
      + dot(0,0,23,"#b3241b",ink,3)+path("M-18 -13L-3 -7L-9 3Q-16 6 -18 -13ZM18 -13L3 -7L9 3Q16 6 18 -13Z",cream,ink,3)
      +path("M-9 13Q0 7 9 13","none",ink,4);
    const blast = path("M-9 7L-16 -26L-4 -19L8 -63L24 -13L36 -32L28 8Z","#ff7a32")+path("M0 4L6 -28L13 -14L21 -18L18 4Z",cream,"none");
    return moving("clamp",strip(stripe)) + at(104,54,siren) + at(623,54,siren)
      + at(172,247,moving("scanner",radial(8,path("M-13 -5L-30 -189L27 -189Z","#ffb54455","none",0))))
      + at(48,429,moving("flare",blast),-28)+at(289,429,moving("flare",blast),28)
      + copies(3,i=>at(434+91*i,440,moving("goon",chip,timing(i,92)),i*14-14));
  }

  // 딜러가 카드를 부채처럼 펴자 테이블 끝에서 얼음 수정이 자라난다.
  function deal(){
    const suit = path("M0 -28C-5 -19 -28 -5 -28 9Q-25 30 -3 15L-11 29H11L3 15Q25 30 28 9C28 -5 5 -19 0 -28Z","#154f62",ink,3);
    const card = rect(-55,-98,110,196,"#92e8ff",12)+rect(-49,-94,100,183,"#faffea",10,2)+at(0,-22,suit,0,1.3)+at(-31,-73,suit,0,.37);
    const crystal = path("M-23 7L-21 -52L0 -96L22 -49L19 7Z","#86ddff",ink,4)+path("M0 -87L18 -47L3 -28L-17 -47Z","#e6fbff","none")
      +path("M4 -26L17 -42V3H1Z","#48abde","none");
    const snow = radial(6,path("M0 -26V0M-6 -20L0 -14L6 -20","none","#dcffff",4))+dot(0,0,7,"#76d5ff","#d5ffff",3);
    return strip(path("M-10 0Q170 -22 360 0T730 0V28Q555 42 360 28T-10 28Z","#22798c")+path("M0 7Q170 -14 360 7T720 7","none","#97f7fd"))
      + copies(5,i=>at(169,249,moving("fan",at(0,-125,card),`--angle:${(i-2)*35}deg;animation-delay:${i*31}ms`)))
      + copies(9,i=>at(28+86*i,476,moving("ice",crystal,timing(i,43)),i%2?14:-17,[.9,.62,.77,.85,.52,.75,.59,.95,1.14][i]))
      + [[44,231],[657,106],[352,403],[423,66],[648,427]].map(([x,y],i)=>at(x,y,moving("snow",snow,timing(i,70)),0,i%2?1.25:.84)).join("");
  }

  // 룰렛이 관성으로 멈춰도 흰 공은 바깥 트랙을 한 바퀴 더 돈다.
  function spin(){
    const rim = dot(0,0,229,"#bf7037")+dot(0,0,217,"#391927")+dot(0,0,208,gold)
      + copies(30,i=>at(0,0,path("M0 0L-22 -200H22Z",i===0?"#16976f":i%2?"#da402b":ink,gold,3)+dot(0,-185,4,cream,"none"),12*i))
      +dot(0,0,162,"#96412b",gold,6);
    const ball = dot(0,-218,14,cream)+dot(-4,-222,4,"white","none")+path("M24 -218Q75 -214 94 -196","none",cream);
    const track = path("M-18 -17H1250V17H-18Z","#762025")+copies(28,i=>at(i*46,0,path("M-9 -13H10L-6 13H-25Z",ink,"none")))
      +path("M0 -25H1250M0 25H1250","none",gold,4);
    return strip(moving("race",track))+at(147,260,moving("spin",rim)+moving("orbit",ball),0,.92)
      +star(278,102,.84,1)+star(276,408,.86,5)+star(34,118,.8,3);
  }

  // 주사위 두 개가 튀었다가 같은 눈으로 멎고 회복 하트가 피어오른다.
  function doubles(){
    const die = c => path("M-46 29L-35 49H38L49 37V-21L28 -41H-46Z","#bd552f")
      +rect(-47,-44,80,80,c,12)+copies(6,i=>dot(-26+i%2*39,-26+Math.floor(i/2)*22,7,c===cream?ink:cream,"none"));
    const heart = path("M0 27Q-45 -6 -24 -23Q-12 -31 0 -17Q12 -31 25 -21Q45 -5 0 27Z","#fb465d")
      +path("M-4 -15H4V-8H12V0H4V8H-4V0H-12V-8H-4Z",cream,"none");
    const rows = copies(20,i=>at(18+36*i,0,rect(-17,-16,33,33,i%2?"#542674":"#ffb6da",7,3)+dot(0,0,6,i%2?cream:"#683984","none")));
    return strip(rows)+at(170,254,radial(9,at(0,-117,dot(0,0,80,"#fca9bc",ink,5)))+dot(0,0,168,"#eb536f",ink,6))
      + at(611,86,moving("bounce",die(cream)),-19)+at(637,451,moving("bounce",die("#e63739"),timing(1,92)),17,.9)
      + [[58,417],[327,103],[369,473],[25,97]].map(([x,y],i)=>at(x,y,moving("restore",heart,timing(i,120)),i%2?-14:9)).join("");
  }

  // 금고가 회전하고 빗장이 닫히면 황금 방패의 모서리가 반짝인다.
  function lock(){
    const ring = radial(14,rect(-27,-222,54,66,"#87989d",6,5))+dot(0,0,201,"#344d69",ink,7)
      +dot(0,0,181,"#25718a","#7bbfd9",5)+radial(14,plate(0,-194))+dot(0,0,164,"#94edf0",ink,6);
    const bar = rect(0,-21,798,42,"#7591a8",8,7)+path("M0 -8H780","none","#aedbed",5)
      +copies(7,i=>at(i*104,0,rect(-25,-26,52,52,"#475473",10)+plate(0,0)));
    const shield = path("M0 -51Q17 -35 48 -35V4Q45 39 0 60Q-45 39 -48 4V-35Q-17 -35 0 -51Z",gold,ink,7)
      +path("M0 -38V44Q-34 25 -35 3V-25Z",cream,"none")
      +path("M-7 0A13 13 0 1 1 7 0L13 24H-13Z",ink);
    return strip(moving("piston",bar)) + at(153,258,moving("gear",ring),0,.94)+
      copies(4,i=>at(153,258,moving("lock",rect(-25,-225,50,58,"#fdb63c",7)+plate(0,-199)),45+i*90,.94))
      +at(574,432,moving("shield",shield))+star(614,410,.9,3);
  }

  // 마지막 무대. 벨벳 막이 열리고 금관이 내려오면 공중의 토큰이 하우스로 끌려간다.
  function finale(){
    const coin = dot(0,0,23,gold)+dot(0,0,16,"#dd782c","#fff2a2",3)+path("M0 -14L9 0L0 14L-9 0Z",cream,"none");
    const crown = path("M-52 23L-70 -32L-30 -10L0 -58L30 -10L70 -32L52 23Z",gold)
      +path("M-48 16L-57 -18L-25 4L0 -39V16Z","#fff9bd","none")+rect(-55,16,110,23,gold,6)
      +path("M0 -19L14 -3L0 13L-14 -3Z","#ec2d41")+[-72,0,72].map(x=>dot(x,x?-34:-58,9,cream)).join("");
    const swag = path("M-8 30H392Q221 144 -8 139Z","#85152d",ink,7)+path("M-8 43H362Q225 88 -6 111Z","#c52538","none")
      +path("M-8 130Q165 138 362 41","none",gold,6)+copies(11,i=>dot(i*32,142-i*i*.7,7,gold,ink,2));
    const fringe = copies(19,i=>at(i*40,458,dot(0,0,12,gold)+dot(-2,-3,6,cream,"none")));
    return swag+`<g transform="translate(720) scale(-1 1)">${swag}</g>`+fringe
      + at(186,441,moving("lights",path("M-42 0L-343 -338L-182 -418L17 0L198 -418L397 -383L36 0Z","#ffe79545","none")))
      + at(174,68,moving("crown",crown))+star(236,55,1.15,4)
      + copies(7,i=>at(379+i*53,417-25*(i%2),moving("tax",coin,timing(i,86)),0,i%2?.75:1));
  }

  const stages = {
    b07:[factory,"#ae3321","#451d27","#ffba42"],
    dealer:[deal,"#08757d","#092238","#93f9ff",true],
    wheel:[spin,"#c7321f","#4a141b","#ffdc63"],
    twins:[doubles,"#90409a","#3f154c","#f9abce",true],
    vault:[lock,"#227f9c","#16283e","#9dfaff"],
    house:[finale,"#ab294c","#250d33","#ffce66",true]
  };
  function paint(root,id){
    if (!Object.prototype.hasOwnProperty.call(stages,id)) return;
    const [scene,lit,dark,accent,right] = stages[id];
    root.classList.add("et-scene");
    root.dataset.boss=id;
    root.style.setProperty("--et-lit",lit);
    root.style.setProperty("--et-dark",dark);
    root.style.setProperty("--et-accent",accent);
    if (right) root.classList.add("et-right");
    const bill=root.querySelector(".fx-bill");
    bill.insertAdjacentHTML("afterbegin",`<div class="et-stage" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 520" stroke-linejoin="round" stroke-linecap="round">${scene()}</svg></div>`);
  }
  return {paint};
})();
