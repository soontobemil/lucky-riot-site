// 전투판과 당기기 사이의 가로 무대. SVG를 층마다 한 번만 그린다.
window.SCENERY = (n, devil) => {
  const el = document.createElement("div");
  el.className = "sc-scene"; el.setAttribute("aria-hidden","true");
  const rows = [
    ["#211428","#663465","#e26c5b","#ffcb6b","#71dfcc"],
    ["#081f26","#165059","#278875","#ffe4a3","#ee7063"],
    ["#31131c","#822130","#d54c31","#ffc55e","#fba269"],
    ["#2c1b21","#694033","#cf7647","#ffdc8f","#78c0ad"],
    ["#0c1e30","#24516a","#5189a2","#ffe285","#64e1e3"],
    ["#11162d","#36366b","#c56662","#ffd888","#84cdc7"]
  ];
  const [ink,mid,lit,gold,pop] = devil ? ["#1e0f15","#652025","#c02e18","#ffb743","#f26d31"] : rows[n-1];
  const each = (count, fn) => Array.from({length:count}, (_,i)=>fn(i)).join("");
  const pair = s => s + `<g transform="translate(720) scale(-1 1)">${s}</g>`;
  const dots = (x,y,k,gap) => each(k,i=>`<circle cx="${x+gap*i}" cy="${y}" r="2.6" fill="${gold}"/>`);
  const star = (x,y,k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10" fill="${gold}"/>`;
  const lamp = (x,y) => `<path d="M${x} -8V${y}" stroke="${ink}" stroke-width="4"/>
    <path fill="${gold}" opacity=".18" d="M${x} ${y}l-72 134h144Z"/><path fill="${gold}" stroke="${ink}" stroke-width="4" d="M${x-16} ${y+10}q16 20 32 0l-10 -14h-12Z"/>`;
  const gear = (x,y,r,speed) => `<g transform="translate(${x},${y})"><g class="sc-turn" style="--rot:${speed}s" fill="${ink}">
    ${each(12,i=>`<rect transform="rotate(${i*30})" x="-7" y="-${r+7}" width="14" height="16"/>`)}
    <circle r="${r}" fill="${mid}" stroke="${ink}" stroke-width="7"/>
    ${each(6,i=>`<path transform="rotate(${i*60})" d="M0 0V-${r}" stroke="${ink}" stroke-width="8"/>`)}
    <circle r="12" stroke="${lit}" stroke-width="3"/></g></g>`;
  const wheel = (x,y,r) => `<g transform="translate(${x} ${y}) scale(${r/74})" stroke="${ink}" stroke-width="4">
    <circle r="74" fill="${gold}"/><g class="sc-turn">
    ${each(20,i=>`<path transform="rotate(${i*18})" d="M0 0L-10 -64H10Z" fill="${i%2?lit:ink}" stroke="${gold}" stroke-width="1"/>`)}
    <circle r="40" fill="${mid}"/><circle r="34" fill="none" stroke="${gold}"/>
    <path d="M-28 0H28M0 -28V28" stroke="${gold}" stroke-width="6"/><circle r="12" fill="${gold}"/>
    <circle cy="-54" r="6" fill="#fff7d5" stroke-width="1"/></g></g>`;
  const drape = pair(`<path d="M0 0H242Q141 62 57 57L93 146H0Z" fill="${ink}"/>
    <path d="M5 4H207Q120 48 34 48L70 145H5Z" fill="${mid}"/>
    <path d="M23 0L17 39L118 0L59 36L173 0M23 63L55 138L18 137Z" fill="${ink}" opacity=".66"/>
    <path d="M0 51Q105 62 222 0M0 59Q46 63 82 57" fill="none" stroke="${gold}" stroke-width="3"/>`);
  function arcade(){
    const cab=(x,y,i)=>`<g transform="translate(${x} ${y})" stroke="${ink}" stroke-width="4" stroke-linejoin="round">
      <path d="M-32 0H32L30 18L25 22V65L35 76V130H-35V76L-25 65V22L-30 18Z" fill="${i%2?lit:mid}"/>
      <rect x="-26" y="4" width="52" height="13" rx="4" fill="${i%2?gold:pop}"/>${dots(-18,10,5,9)}
      <rect x="-19" y="25" width="38" height="34" rx="6" fill="${ink}"/>
      <g class="sc-light" stroke="none" style="animation-delay:-${i*.6}s">
      <path d="M-12 46V37H-6V32H6V37H12V46H7V51H-7V46Z" fill="${i%2?pop:gold}"/>
      <path d="M-6 40h3v4h-3zm9 0h3v4h-3Z" fill="${ink}"/></g><path d="M-31 75H31M-8 76V66"/><circle cx="-8" cy="64" r="5" fill="${gold}"/></g>`;
    return pair(each(4,i=>cab(20+i*84,16+(3-i)*10,i))+lamp(142,15))+
      `<path fill="${ink}" d="M288 146V78A72 72 0 0 1 432 78V146Z"/>
      <path fill="${mid}" d="M300 146V78A60 60 0 0 1 420 78V146Z" stroke="${gold}" stroke-width="4"/>
      <path d="M360 28L373 54L403 58L380 79L386 108L360 94L334 108L340 79L317 58L347 54Z" fill="${gold}" stroke="${ink}" stroke-width="5"/>
      <path d="M350 63V72M370 63V72M349 78Q360 90 371 78" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
  }
  function cards(){
    return pair(lamp(233,17)+each(3,i=>`<g transform="translate(${78+i*49} ${99-i*9}) rotate(${-25+i*19})">
      <rect x="-34" y="-52" width="68" height="103" rx="10" fill="${gold}" stroke="${ink}" stroke-width="5"/>
      <path d="M0 -29C-9 -14 -39 0 -18 13Q-7 19 -3 9L-8 22H8L3 9Q7 19 18 13C39 0 9 -14 0 -29" fill="${i%2?pop:ink}" transform="scale(1 ${i%2?-1:1})"/></g>`))+
      `<g transform="translate(360 67)"><g class="sc-sway"><path d="M0 -59L54 0L0 59L-54 0Z" fill="${pop}" stroke="${ink}" stroke-width="6"/>
      <path d="M0 -42L36 0L0 42L-36 0Z" fill="none" stroke="${gold}" stroke-width="4"/>${star(0,0,2.3)}</g></g>`;
  }
  function dice(){
    const die=(x,y,a,five)=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-39" y="-39" width="78" height="78" rx="15" fill="${five?gold:lit}" stroke="${ink}" stroke-width="6"/>
      <path d="M-31 27H30" stroke="${ink}" opacity=".22" stroke-width="12"/>
      ${each(five?5:3,i=>`<circle cx="${[0,-19,19,-19,19][i]}" cy="${[0,-19,19,19,-19][i]}" r="7" fill="${five?ink:gold}"/>`)}</g>`;
    return pair(each(3,i=>`<path d="M${i*85} 0v140h65V0" fill="${ink}" opacity=".5"/>`)+lamp(197,15)+die(82,89,-11,true))+
      `<g class="sc-bob">${die(321,70,-17,false)+die(400,66,13,true)}</g>`;
  }
  function vault(){
    return pair(gear(38,64,61,25)+gear(156,96,48,20)+gear(231,18,42,21)+
      `<path d="M258 0V148" stroke="${ink}" stroke-width="19"/>${each(5,i=>`<circle cx="258" cy="${i*29+14}" r="4" fill="${gold}"/>`)}`)+
      `<g transform="translate(360 70)"><circle r="78" fill="${ink}"/><circle r="66" fill="${mid}" stroke="${gold}" stroke-width="5"/>
       <g class="sc-sway">${each(8,i=>`<g transform="rotate(${45*i})"><rect x="-5" y="-53" width="10" height="54" fill="${gold}"/><circle cy="-50" r="8" fill="${pop}" stroke="${ink}" stroke-width="4"/></g>`)}
       <circle r="24" fill="${gold}" stroke="${ink}" stroke-width="5"/><path d="M-4 0A9 9 0 1 1 4 0L8 13H-8Z" fill="${ink}"/></g></g>`;
  }
  function city(){
    const blocks = each(24,i=>{
      const y=38+((i*41)%59);
      return `<g transform="translate(${i*31-14} ${y})"><path d="M0 111V0H6V-7H20V0H28V111" fill="${ink}"/>${each(3,j=>dots(6,j*12+9,3,8))}</g>`;
    });
    return `<circle cx="355" cy="53" r="36" fill="${gold}"/><circle cx="371" cy="42" r="31" fill="${mid}"/>
       <g class="sc-bob" stroke="${lit}" stroke-width="4" stroke-linecap="round"><path d="M186 25H309M265 34H342M420 26H506"/></g>${blocks}${drape}`;
  }
  function boiler(){
    const pipes=each(3,i=>`<g transform="translate(${28+44*i} 0)"><rect x="-13" y="-10" width="26" height="174" rx="10" fill="${lit}" stroke="${ink}" stroke-width="6"/>
      <path d="M-5 0V142" stroke="${gold}" stroke-width="4" opacity=".6"/>
      <rect x="-18" y="${16+27*i}" width="36" height="13" rx="5" fill="${mid}" stroke="${ink}" stroke-width="5"/></g>`);
    return pair(pipes+gear(199,91,54,22)+lamp(253,10))+
      `<g transform="translate(360 80)" stroke="${ink}" stroke-width="6">
      <circle r="78" fill="${mid}"/><circle r="65" fill="${gold}"/>
      ${each(9,i=>`<path transform="rotate(${-100+i*25})" d="M0 -59V-45"/>`)}
      <g class="sc-sway"><path fill="${lit}" d="M-7 7L40 -38L7 9Z"/><circle r="9"/></g></g>`;
  }
  const rooms=[devil?boiler:arcade,cards,()=>drape+pair(wheel(148,103,64))+wheel(360,96,86),dice,vault,city];

  el.innerHTML=`<svg viewBox="0 0 720 140" preserveAspectRatio="none">
    <defs><linearGradient id="sc-sky" x2="0" y2="1"><stop stop-color="${ink}"/><stop offset=".53" stop-color="${mid}"/><stop offset="1" stop-color="${lit}"/></linearGradient></defs>
    <path fill="url(#sc-sky)" d="M0 0H720V140H0Z"/>
    ${each(21,i=>star(9+i*34,10+(i*37)%92,.6))}
    ${rooms[n-1]()}
    ${devil?each(20,i=>`<path d="M${i*37-7} 146q-9 -23 0 -49q-1 16 15 21q-4 -22 3 -${30+i%3*15}q4 21 23 60" fill="${lit}"/>`):""}
    <g class="sc-light">${each(8,i=>star(24+i*96,33+i%3*18,1))}</g>
    <path d="M0 135H720" stroke="${ink}" stroke-width="15"/>
    ${dots(12,133,36,20)}</svg>`;
  document.getElementById("result").after(el);
  // 길 모서리와 받침의 장식은 한 번만 그린다. 적이 다니는 점선과 판은 비워 둔다.
  const arena=document.getElementById("arena");
  arena.dataset.room=n;
  const emblem=[
    '<path d="M0 -15L4 -5L15 -4L7 3L9 14L0 8L-9 14L-7 3L-15 -4L-4 -5Z"/>',
    '<path d="M0 -16C-5 -9 -19 1 -11 8Q-6 12 -2 6L-5 14H5L2 6Q6 12 11 8C19 1 5 -9 0 -16Z"/>',
    '<path d="M0 -15L12 0L0 15L-12 0Z"/><path fill="none" d="M0 -7L5 0L0 7L-5 0Z"/>',
    '<rect x="-12" y="-12" width="24" height="24" rx="4"/><g fill="'+ink+'" stroke="none"><circle r="3"/><circle cx="-6" cy="6" r="3"/><circle cx="6" cy="-6" r="3"/></g>',
    '<circle r="13"/><path fill="'+ink+'" d="M-3 1A5 5 0 1 1 3 1L5 8H-5Z"/>',
    '<path d="M-13 5L-16 -9L-6 -3L0 -15L6 -3L16 -9L13 5ZM-12 9H12V13H-12Z"/>'
  ][n-1];
  const inset=(x,y)=>`<g class="vn-pin" transform="translate(${x} ${y})" stroke-linejoin="round"><circle r="21" fill="${ink}" stroke="${gold}" stroke-width="2"/>
    <circle r="16" fill="${mid}" stroke="${lit}" stroke-width="2"/><g fill="${gold}" stroke="${ink}" stroke-width="1.5">${emblem}</g></g>`;
  const band=(x,y,length,a)=>`<g transform="translate(${x} ${y}) rotate(${a})" fill="${gold}" stroke="${gold}" stroke-width="2">
    <rect x="0" y="-6" width="${length}" height="12" rx="6" fill="${ink}"/>
    <path d="M15 0H${length/2-47}M${length/2+47} 0H${length-15}" opacity=".65"/>
    ${each(5,i=>`<circle cx="${length/2-32+i*16}" r="2.7"/>`)}
    <path d="M6 0L13 -4L20 0L13 4ZM${length-6} 0l-7 -4l-7 4l7 4Z" stroke="none"/></g>`;
  document.getElementById("path").insertAdjacentHTML("afterend",`<svg id="vn-border" aria-hidden="true" viewBox="0 0 684 604">
    ${band(64,8,556,0)}${band(64,596,556,0)}${band(8,64,476,90)}${band(676,64,476,90)}
    ${inset(24,24)}${inset(660,24)}${inset(660,580)}${inset(24,580)}
  </svg>`);
  // 각 층의 문장과 빛나는 칸에 동일한 도안을 사용한다.
  const glyph=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-18 -18 36 36" fill="#d4ffdc" stroke="#133d44" stroke-width="1.8" stroke-linejoin="round">${emblem}</svg>`;
  arena.style.setProperty("--vn-glyph",'url("data:image/svg+xml,'+encodeURIComponent(glyph)+'")');
};
