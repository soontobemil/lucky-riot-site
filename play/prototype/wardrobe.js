// 외형 미리 보기와 장착을 분리한다. 화면을 닫으면 마지막으로 착용한 모습으로 돌아간다.
window.Mastery=(()=>{
  const C=Costume, heroes=DATA.symbols.symbols, byId=Object.fromEntries(heroes.map(s=>[s.id,s]));
  const art=id=>PRE.small(byId[id].art), name=id=>L(byId[id].ko,byId[id].name);
  const ranks=()=>[L("기본","Base"),L("고유 핀","Pin"),L("오라","Aura"),L("왕관","Crown")];
  const title=t=>L(t.ko,t.en);
  const album=()=>C.themes.filter(C.complete).length;
  const star=()=>heroes.filter(h=>SAVE.owns(h.id)).sort((a,b)=>SAVE.mastery(b.id).pts-SAVE.mastery(a.id).pts)[0]?.id||"bell";
  const lock=`<svg aria-hidden="true" class="ac-lock" viewBox="0 0 30 34"><path d="M6 13V9A9 9 0 0 1 24 9V13H20V9A5 5 0 0 0 10 9V13ZM4 13H26Q29 13 29 16V30Q29 33 26 33H4Q1 33 1 30V16Q1 13 4 13" fill="currentColor"/><path d="M13 26V23A4 4 0 1 1 17 23V28H13Z" fill="#46222b"/></svg>`;
  function menu(slot){
    const id=star(),n=heroes.filter(s=>SAVE.mastery(s.id).rank).length;
    const b=document.createElement("button");b.type="button";b.className="ac-door";b.dataset.tapExact="";
    b.innerHTML=`${C.badge(id)}<span><b>${L("숙련도와 의상실","Mastery & Wardrobe")}</b><small>${L(`고유 핀 ${n}/35 · 컬렉션 ${album()}/7`,`Pins ${n}/35 · Collections ${album()}/7`)}</small></span><em>›</em>`;
    b.onclick=()=>open(id);slot.append(b);
  }
  function entry(id){
    const x=SAVE.mastery(id);
    return `<button type="button" data-ac-hero="${id}" class="ac-door ac-entry" data-tap-exact>${C.badge(id)}
      <span><b>${L("숙련도","Mastery")} ${x.pts} / ${x.next}</b><small>${x.rank===3?L("최고 숙련도","Fully mastered"):L("다음 보상 · ","Next · ")+ranks()[x.rank+1]}</small></span>
      <strong>${L("의상실","Wardrobe")} ›</strong></button>`;
  }
  let sc,id,t,peek,rig,onclose,collections=false;
  function portrait(k){
    const x=SAVE.mastery(k),own=SAVE.owns(k);
    return `<button type="button" class="ac-card${own?"":" ac-shut"}" data-ac-pick="${k}" aria-label="${own?name(k):L("미보유 영웅","Not collected")}" aria-pressed="${!collections && k===id}">
      <img src="${art(k)}" alt="">
      ${!own?lock:`<span>${[1,2,3].map(n=>`<i class="${x.rank>=n?"ac-dot":""}"></i>`).join("")}</span>`}
    </button>`;
  }
  function tabs(){
    return `<div class="ac-tabs"><button type="button" data-ac-tab="heroes" aria-pressed="${!collections}">${L("영웅 의상","Outfits")}</button>
      <button type="button" data-ac-tab="sets" aria-pressed="${collections}">${L("컬렉션","Collections")} · ${album()}/7</button></div>`;
  }
  function collectionView(){
    const active=C.selected();
    return `<div class="ac-summary">${L("한 팀 5명을 모으면 전용 승리 연출이 열려요.","Collect all five to unlock a victory effect.")}
       <b>${L("사용 중 · ","Equipped · ")}${active?title(active):L("기본","Classic")}</b></div>
       <div class="ac-books">${C.themes.map(group=>`<section class="ac-book" style="${C.ink(group)}">
        <header><b>${C.icon(group)}${title(group)}</b><span>${C.owned(group)}/5</span>
        <button type="button" data-ac-play="${group.id}">${L("미리 보기","Preview")}</button>
        <button type="button" data-ac-fete="${group.id}" class="ac-equip-set" ${C.complete(group)?"":"disabled"}>${active===group?L("해제","Remove"):C.complete(group)?L("사용","Equip"):lock+L("잠김","Locked")}</button></header>
        <div class="ac-portraits">${group.cast.map(portrait).join("")}</div>
       </section>`).join("")}</div>`;
  }
  function heroView(){
    const own=SAVE.owns(id),x=SAVE.mastery(id),n=C.themes.indexOf(t);
    return `<section class="ac-room" style="${C.ink(t)}">
      <div class="ac-name"><button data-ac-skip="-1" type="button" aria-label="${L("이전 팀","Previous group")}">‹</button>
        <b>${title(t)} <small>${n+1}/7</small></b><button data-ac-skip="1" type="button" aria-label="${L("다음 팀","Next group")}">›</button></div>
      <div class="ac-portraits">${t.cast.map(portrait).join("")}</div>
      <div class="ac-mirror">${PRE.mural(n%6+1,n===6)}
        <div class="ac-shadow"></div><div class="ac-reflection"></div>
        <aside><b>${own?name(id):L("미보유 영웅","Not collected")}</b>
        <span>${L("숙련도","Mastery")} ${x.pts} / ${x.next}</span>
        <div class="ac-progress"><i style="width:${100*x.pts/x.next}%"></i></div>
        <small>${x.rank===3?L("최고 숙련도","Fully mastered"):L("다음 보상 · ","Next · ")+ranks()[x.rank+1]}</small>
        <button type="button" data-ac-replay ${own?"":"disabled"}>${L("승리 포즈","Victory pose")}</button></aside>
      </div>
      <div class="ac-slots">${ranks().map((r,i)=>`<button data-ac-wear="${i}" type="button" ${own?"":"disabled"} aria-pressed="${peek===i}">
        <b>${r}</b><span>${!own?lock:i>x.rank?lock+SAVE.MARKS[i]:i===x.worn?L("착용 중","Worn"):L("보유","Owned")}</span>
      </button>`).join("")}</div>
      <div class="ac-actions"><button type="button" data-ac-auto aria-pressed="${x.auto}" ${own?"":"disabled"}>${x.auto?"✓ ":""}${L("최고 단계 자동","Auto best")}</button>
        <button type="button" data-ac-apply ${!own||peek>x.rank||peek===x.worn?"disabled":""}>${!own?L("미보유","Not owned"):peek>x.rank?L(`숙련도 ${SAVE.MARKS[peek]}에 열림`,`Needs ${SAVE.MARKS[peek]} pts`):peek===x.worn?L("착용 중","Equipped"):L("착용하기","Equip")}</button></div>
      <div class="ac-how"><b>${L("한 판에 영웅마다 최대 3점","Up to 3 points per hero per run")}</b>
        <div><span>${L("공격","Attack")} +1</span><span>${L("각성","Awaken")} +1</span><span>${L("보스 피해","Hit boss")} +1</span></div>
        ${L("일반·무한에서 획득 · 의상은 능력치에 영향 없음","Floor & Endless runs · Outfits give no stat bonus")}</div>
    </section>`;
  }
  function pose(){
    if(!rig || !SAVE.owns(id))return;
    Victory.play(id,rig);
    C.burst(sc.body.querySelector(".ac-mirror"),t,true);
  }
  function render(keep=false){
    const y=keep?sc.body.scrollTop:0;rig=null;
    sc.body.innerHTML=tabs()+(collections?collectionView():heroView());
    if(!collections){
      const host=sc.body.querySelector(".ac-reflection");
      if(SAVE.owns(id)){
        const h=Math.min(245,Math.round(264/(DATA.rigs.rigs[id]?.aspect||1)));
        rig=Victory.make(id,h);C.dress(id,rig,peek);host.append(rig.el);
      }else host.innerHTML=`<img src="${art(id)}" alt="">`;
    }
    sc.body.scrollTop=y;
  }
  function select(key){
    id=key;t=C.index[id];peek=SAVE.mastery(id).worn;collections=false;
  }
  function handle(e){
    const b=e.target.closest("button");
    if(!b||b.disabled)return;
    const d=b.dataset;
    UI.hap("select");SND.play("ui_press",.42);
    if(d.acTab){collections=d.acTab==="sets";render();return;}
    if(d.acPick){select(d.acPick);render();return;}
    if(d.acSkip){
      const list=C.themes,group=list[(list.indexOf(t)+list.length+Number(d.acSkip))%list.length];
      select(group.cast.find(k=>SAVE.owns(k))||group.cast[0]);render(true);return;
    }
    if(d.acWear!=null){peek=+d.acWear;render(true);if(rig)Victory.play(id,rig);return;}
    if(d.acReplay!=null){pose();return;}
    if(d.acApply!=null || d.acAuto!=null){
      const x=SAVE.mastery(id);
      const choice=d.acAuto!=null?(x.auto?x.worn:null):peek;
      if(!SAVE.look(id,choice))return;
      peek=SAVE.mastery(id).worn;render(true);pose();return;
    }
    if(d.acPlay){C.burst(b.closest(".ac-book"),C.theme(d.acPlay),true);return;}
    if(d.acFete){
      const group=C.theme(d.acFete);
      if(C.choose(C.selected()===group?"":group.id)){
        render(true);
        if(C.selected())C.burst(sc.body.querySelector(`[data-ac-fete="${d.acFete}"]`).closest(".ac-book"),group,true);
      }
    }
  }
  function open(key,done){
    if(!sc){
      sc=UI.screen("ac-wardrobe");
      sc.head(L("의상실","Wardrobe"));
      sc.body.addEventListener("click",handle);
      sc.onclose=()=>{
        const done=onclose;onclose=rig=null;
        sc.body.replaceChildren();window.Lobby?.refresh();done?.();
      };
    }
    onclose=done;select(Object.prototype.hasOwnProperty.call(C.index,key)?key:star());sc.open();render();
  }
  return {entry,menu,open};
})();
