// 결과를 열 때 한 번만 집계한다. 기록과 보상은 pay에서 확정된 값만 읽는다.
const Recap = (() => {
  function record(wave){
    if (DCH || !run.reward) return "";
    const best = run.reward.before, delta = wave - best;
    const mode = (ENDLESS ? L("무한 ", "Endless ") : "") + L(MODE.ko, MODE.en);
    const text = !best ? L("첫 기록", "First run")
      : L(`이전 최고 ${best}파도`, `Previous best · Wave ${best}`);
    const change = !best ? "" : delta ? (delta > 0 ? "+" : "−") + Math.abs(delta) : L("동률", "Tied");
    return `<div class="rr-best">${mode} ${FTAG(FLOOR_N)} · ${text}${change ? `<span class="${delta>0?"rr-gain":""}">${change}</span>` : ""}</div>`;
  }

  function tip(why){
    const boost = id => LV[id] < UP[id].max && tokens >= upCost(id);
    if (why === "boss"){
      const armor=DEVIL && boss && !focusE?.boss ? Math.round(100*(1-Duel.multiplier(boss))) : 0;
      if (armor>0){
        return L(`체력 20%부터 보스를 탭하면 피해 감소 ${armor}%를 무시해요.`,
          `At 20% HP, tap the boss to bypass its ${armor}% armor.`);
      }
      if (slots.some(s => s?.r === 4 && ULT[s.id] && !(s.stunUntil > GT) && s.units.some(u => !u.hidden && u.sk <= 0)))
        return L("궁극기가 남았어요. 빨간 경고 중에 쓰면 보스 기술을 끊어요.", "An ult was ready. Use it during a red warning to cancel the cast.");
      if (run.freezeHits>0) return L(`이번 파도에 ${run.freezeHits}번 얼었어요. 빨간 칸의 영웅을 빈칸으로 끌어 보세요.`,
        `Frozen ${run.freezeHits}× this wave. Drag the hero off red onto an empty tile.`);
      if (!focusE?.boss) return L("보스를 탭하면 사거리 안의 영웅들이 집중 공격해요.", "Tap the boss to focus every hero in range on it.");
      if (DEVIL && Stage.canGrade(4)){
        const n=Stage.grade(4)+1,cost=Stage.price(4);
        return n===Stage.maxGrade
          ? L(`${cost}토큰으로 +${n}까지 강화하면 레전더리 궁극기가 모두 진화해요.`, `Spend ${cost} tokens to reach +${n} and evolve every Legendary ult.`)
          : L(`${cost}토큰으로 모든 레전더리를 +${n}까지 강화할 수 있었어요.`, `Spend ${cost} tokens to boost all Legendaries to +${n}.`);
      }
      if(!run.breaks)return L("표적을 탭하고 빨간 칸을 피하면 약점이 깨져요.", "Tap the target and dodge red tiles to break the boss.");
      if (boost("atk")) return L(`토큰 ${tokens}개가 남았어요. 보스 전에 공격력을 올려 보세요.`, `${tokens} tokens left. Upgrade ATTACK before the boss.`);
      return L("보스의 길목에 가장 강한 영웅을 끌어다 놓으세요.", "Drag your strongest hero into range of the boss.");
    }
    if (why !== "crowd") return "";
    if (!DR.noMerge && slots.some(s => s && s.r < 4 && s.units.length >= 3 && Plans.group(s)===1))
      return L("같은 영웅이 3명 모였어요. 합쳐서 더 높은 등급을 뽑으세요.", "A trio was ready. Merge it for a higher-tier hero.");
    if (boost("spd")) return L(`토큰 ${tokens}개가 남았어요. 공격 속도를 올려 적을 줄이세요.`, `${tokens} tokens left. Upgrade SPEED to thin the crowd.`);
    if (!slots.some(Boolean)) return L("당기기로 영웅을 소환해 적을 막으세요.", "Pull to summon heroes and hold off the crowd.");
    return L("적이 몰린 길목에 범위 공격 영웅을 옮겨 보세요.", "Move an area attacker next to the biggest crowd.");
  }

  // 양쪽 모두 피해를 올리는 출전 가능한 짝 중 패배 원인에 해당하는 피해가 컸던 조합을 추천한다.
  function bestPair(why){
    const team = DayPlay.team();
    const damage = id => {
      const all = run.dmg[id] || 0, boss = run.bossDmg?.[id] || 0;
      return why === "boss" ? boss : why === "crowd" ? all - boss : all;
    };
    const pairs = [];
    for (const id of team){
      for (const partner of byId[id].synergy || []){
        if (id < partner && team.includes(partner) && byId[partner].synergy?.includes(id))
          pairs.push({ids:[id,partner], score:damage(id) + damage(partner)});
      }
    }
    return pairs.sort((a,b) => b.score - a.score)[0];
  }
  function duo(why){
    const best=bestPair(why);
    if (!best) return "";
    const pct = Math.round((SYN_MUL - 1) * 100);
    return `<div class="rr-duo">${best.ids.map(id=>`<img src="${ART(id)}" alt="">`).join("")}
      <div>${L("다음 판 추천", "Try next run")} · ${L(`함께 배치 시 둘 다 피해 +${pct}%`, `Both deal +${pct}% together`)}
      <b>${best.ids.map(id=>NM(byId[id])).join(" + ")}</b></div></div>`;
  }

  const number = x => x && x < .5 ? "&lt;1" : UI.fmt(Math.round(x));
  function html(wave,why){
    const data = Object.entries(run.dmg).filter(([id,v])=>byId[id] && v > 0).sort((a,b)=>b[1]-a[1]);
    const sum = data.reduce((n,[,v])=>n+v,0), advice = tip(why);
    const combos=run.freshCombos || [];
    const discovered=combos.length ? `<div class="rr-fresh">${L("새 조합","New combo")} · ${combos[0]}${combos.length>1 ? " +"+(combos.length-1) : ""}</div>` : "";
    const prep = record(wave) + (advice ? `<div class="rr-tip">${advice}</div>` : "") + discovered;
    if (!sum) return prep + duo(why);
    const share = v => v < sum / 100 ? "&lt;1%" : v < sum && v > sum * .99 ? "&gt;99%" : Math.round(v / sum * 100) + "%";
    const [hero,top] = data[0];
    const podium=data.slice(0,3).map(([id],n)=>`<i data-rank="${n+1}">${n===0?"<em>MVP</em>":""}<img src="${ART(id)}" alt="${n ? (n+1)+" "+NM(byId[id]) : ""}"></i>`).join("");
    const rows = data.map(([id,value],i) => {
      const boss = run.bossDmg?.[id] || 0;
      const earned=run.fame?.find(x=>x.id===id);
      const points=earned?`<em class="ac-points">${L("숙련","Mastery")} +${earned.gain}</em>`:"";
      return `<li><span>${i+1}</span><img src="${ART(id)}" alt=""><div>
        <div class="rr-line"><b>${NM(byId[id])}${points}</b>${number(value)}</div>
        <div class="rr-bar"><i style="width:${value/top*100}%"></i></div>
        <div class="rr-line">${boss ? L("보스 피해 ", "Boss DMG ") + number(boss) : ""}<span>${share(value)}</span></div>
      </div></li>`;
    }).join("");
    return prep + `<button class="rr-open" type="button" aria-expanded="false" aria-controls="rr-details">
      <div class="rr-podium">${podium}</div><span><b>${NM(byId[hero])}</b>
      ${L("피해","DMG")} ${number(top)} · ${share(top)}</span>
      <strong>${L("상세","Stats")} ›</strong></button>
      ${duo(why)}
      <section id="rr-details" class="rr-details" hidden aria-labelledby="rr-heading">
        <div class="rr-head"><div><b id="rr-heading">${L("영웅별 피해","Hero damage")} · ${data.length}</b>
          ${L("합계 ","Total ")}${number(sum)}</div><button class="rr-close" type="button">${L("결과로","Back")}</button></div>
        ${run.breaks || run.counters || run.dodges ? `<div class="rr-duel"><span>${L("약점 파괴","Breaks")} <b>${run.breaks||0}</b></span><span>${L("기술 차단","Cancels")} <b>${run.counters||0}</b></span><span>${L("회피","Dodges")} <b>${run.dodges||0}</b></span></div>` : ""}
        ${combos.length>1 ? `<div class="rr-discoveries">${L("새 조합","New combos")} · ${combos.join(" · ")}</div>` : ""}
        <ol tabindex="0" aria-label="${L("피해 순위","Damage ranking")}">${rows}</ol>
      </section>`;
  }
  function bind(card){
    const open = card.querySelector(".rr-open"), panel = card.querySelector(".rr-details");
    if (!open) return;
    const close = panel.querySelector(".rr-close");
    const show = on => {
      panel.hidden = !on;
      for (const child of card.children) if (child !== panel) child.inert = on;
      open.setAttribute("aria-expanded",String(on));
      (on ? close : open).focus({preventScroll:true});
      SFX.ui_press();
    };
    open.onclick = () => show(true);
    close.onclick = () => show(false);
    panel.onkeydown = e => { if (e.key === "Escape") show(false); };
  }
  function fit(o){
    const card=o.querySelector(".ecard"),footer=o.querySelector(".lr-feedback")||o.querySelector(".obtns");
    o.classList.remove("rr-tight");
    const limit=o.getBoundingClientRect(),margin=30*limit.width/o.offsetWidth;
    const crowded=()=>footer.getBoundingClientRect().bottom>limit.bottom-margin ||
      card.querySelector(".sign").getBoundingClientRect().top<limit.top+margin;
    if(!crowded())return;
    o.classList.add("rr-tight");
    if(crowded()){
      const tip=card.querySelector(".rr-duo"),list=card.querySelector(".rr-details ol");
      if(tip && list)list.before(tip);
    }
  }
  return {html,bind,bestPair,duo,fit};
})();
