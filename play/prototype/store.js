// 앱 안 결제 (현금): 칩 묶음 넷 + 이번 시즌 골드 패스. 값(₩/$)은 App Store 가 알려 주는 대로 보여 준다 (코드에 가격을 적지 않는다).
// 아이폰 앱(App.swift Store, 'iap')에서만 살 수 있다. 공개 웹판에서는 구매 단추를 숨긴다.
// 흐름: 켜질 때 ready → 앱이 상품 값과 아직 못 준 거래를 보냄 → SAVE.iapGrant 로 기록에 넣고 ack → 앱이 거래를 끝낸다.
// 화면: CHIPS 맨 위 "칩 사기" 칸(STORE.packs()), PASS 골드 패스 단추(STORE.buy("goldpass")). 새 클래스는 st- 로 시작한다.
(() => {
  const P = "com.soontobemil.reelrebels.", fmt = UI.fmt, S = window.SND;
  const has = () => !!window.webkit?.messageHandlers?.iap;
  const post = m => { try { window.webkit.messageHandlers.iap.postMessage(m); } catch (e) {} };
  let price = {}, busy = "", loaded = false;
  const PACKS = [["chips.s", L("칩 한 줌", "Handful of chips")], ["chips.m", L("칩 주머니", "Pouch of chips")], ["chips.l", L("칩 상자", "Box of chips")], ["chips.xl", L("칩 금고", "Vault of chips")]];
  const css = `
.st-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.st-pk{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px 10px 14px;border-radius:22px;border:5px solid #1d1712;background:linear-gradient(#fffaf0,#efe3cc);box-shadow:inset 0 0 0 3px rgba(224,168,60,.55),0 6px 0 #1d1712;cursor:pointer;color:#1d1712}
.st-pk:active{transform:translateY(4px);box-shadow:inset 0 0 0 3px rgba(224,168,60,.55),0 2px 0 #1d1712}
.st-pk.xl{background:radial-gradient(ellipse at 50% 0,#fbe29a,#e0a83c 75%);box-shadow:inset 0 0 0 3px #fbf4e4,0 6px 0 #1d1712,0 0 22px rgba(246,210,124,.55)}
.st-pk .st-ic{display:flex;align-items:flex-end;justify-content:center;height:70px}
.st-pk .st-ic svg{width:52px;height:52px;margin:0 -10px;filter:drop-shadow(0 3px 0 #1d1712)}
.st-pk .st-ic svg:nth-child(2){width:64px;height:64px;z-index:1}
.st-pk .st-n{font-family:'Lilita One',sans-serif;font-size:36px;line-height:1}
.st-pk .st-t{font-family:Jua,sans-serif;font-size:19px;color:#5a4a3a}
.st-pk .st-p{margin-top:6px;min-width:130px;height:48px;padding:0 18px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:linear-gradient(#6fae76,#3d6745);border:4px solid #1d1712;color:#fbf4e4;font-family:'Lilita One',Jua,sans-serif;font-size:23px;box-shadow:0 4px 0 #1d1712}
.st-pk.off .st-p{background:#b9ae9e;color:#5a4a3a}
.st-pk .st-b{position:absolute;right:-8px;top:-12px;padding:4px 12px 3px;border-radius:999px;background:#b03d2c;border:3px solid #1d1712;color:#fbf4e4;font-family:'Lilita One',sans-serif;font-size:18px}
.st-note{margin:12px 4px 0;font-size:17px;line-height:1.35;color:#cbbba3;text-align:center}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const label = id => !has() ? (window.__ANDROID ? L("준비 중", "Soon") : L("앱에서", "In app")) : busy === id ? "…" : price[P + id] || (loaded ? L("준비 중", "Soon") : "…");
  // CHIPS 화면 맨 위 칸
  function packs(){
    if (window.__WEB) return "";
    return `<div class="u-sec">${L("칩 사기", "Buy chips")}</div><div class="st-grid">${PACKS.map(([id, t], k) => { const p = SAVE.IAP[id], off = !has() || !price[P + id];
      return `<div class="st-pk${k === 3 ? " xl" : ""}${off ? " off" : ""}" data-iap="${id}">${p.bonus ? `<span class="st-b">+${p.bonus}%</span>` : ""}
        <span class="st-ic">${'<svg><use href="#i-chips"/></svg>'.repeat(Math.min(3, k + 1))}</span><b class="st-n">${fmt(p.chips)}</b><span class="st-t">${t}</span><span class="st-p">${label(id)}</span></div>`; }).join("")}</div>
      <div class="st-note">${has() ? L("결제는 Apple 이 처리해요. 환불은 reportaproblem.apple.com 에서", "Payments are handled by Apple. Refunds at reportaproblem.apple.com")
                                   : window.__ANDROID ? L("안드로이드 판에서는 아직 칩을 살 수 없어요", "Chip packs are not in the Android version yet") : L("칩 구매는 아이폰 앱에서 할 수 있어요", "Chips can be bought in the iPhone app")}</div>`;
  }
  function buy(id){
    if (!has()){ UI.toast(window.__ANDROID ? L("안드로이드 판에서는 아직 살 수 없어요", "Not in the Android version yet") : L("아이폰 앱에서 살 수 있어요", "Available in the iPhone app")); return; }
    if (busy) return; if (!price[P + id]){ UI.toast(L("상품을 불러오는 중이에요. 잠시 뒤 다시 눌러 주세요", "Loading the store. Try again in a moment")); post({op: "ready"}); return; }
    busy = id; redraw(); UI.hap("light"); post({op: "buy", id: P + id});
  }
  const redraw = () => { try { if (document.getElementById("chips")?.classList.contains("on")) window.CHIPS?.redraw(); } catch (e) {} try { if (document.getElementById("pass")?.classList.contains("on")) window.PASS?.redraw?.(); } catch (e) {} };
  addEventListener("iap", e => { const v = e.detail || {};
    if (v.op === "products"){ loaded = true; price = {}; (v.items || []).forEach(x => price[x.id] = x.price); if (v.err) UI.log("IAP products " + v.err); redraw(); }
    if (v.op === "grant"){ const r = SAVE.iapGrant(v.tid, v.id); if (!r) return UI.log("IAP unknown " + v.id);
      post({op: "ack", tid: v.tid}); if (r.dup) return;
      UI.hap("success"); S?.arp(523, [0, 4, 7, 12, 16, 19, 24], .07, "square", .12);
      UI.toast(r.gold ? L("골드 패스가 열렸어요!", "Gold Pass unlocked!") : L(`칩 ${fmt(r.chips)}개가 들어왔어요!`, `+${fmt(r.chips)} chips!`));
      ["CHIPS", "CREW", "PASS", "TIX"].forEach(k => { try { window[k]?.home?.(); } catch (e) {} }); redraw(); }
    if (v.op === "buy"){ busy = ""; if (v.status === "fail") UI.toast(L("결제를 마치지 못했어요", "The purchase didn't go through"));
      if (v.status === "pending") UI.toast(L("승인을 기다리는 중이에요. 승인되면 바로 들어와요", "Waiting for approval. It arrives as soon as it's approved")); redraw(); }
  });
  document.addEventListener("click", e => { const b = e.target.closest("[data-iap]"); if (b) buy(b.dataset.iap); });
  window.STORE = {has, packs, buy, price: id => price[P + id] || "", label};
  if (has()) post({op: "ready"});
})();
