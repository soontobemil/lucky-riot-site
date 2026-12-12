// 첫 입장 때만 커튼을 연다. 단골 화면의 그림은 뒤에서 받고 실제로 필요한 그림과 글꼴만 기다린다.
(() => {
  let seen = false;
  try { seen = !!sessionStorage.rr_loaded; sessionStorage.rr_loaded = 1; } catch (e) {}
  if ((seen || /from=battle/.test(location.search)) && !/load/.test(location.search)) return;
  const css = document.createElement("style");
  css.textContent = `
#load{position:fixed;inset:0;z-index:999;overflow:hidden;display:grid;place-items:center;pointer-events:auto;--lr-gold:#f6d27c}
#load::before,#load::after{content:"";position:absolute;inset:0 49.9% 0 0;background:linear-gradient(#2e0c0c99,transparent 42%,#2e0c0c88),repeating-linear-gradient(90deg,#551811,#b63928 32px,#7c2118 60px,#3b100d 85px);border-right:5px solid #d99b40;transition:transform .42s cubic-bezier(.6,0,.3,1)}
#load::after{inset:0 0 0 49.9%;transform:scaleX(-1)}
#load.lr-open::before{transform:translateX(-102%)}
#load.lr-open::after{transform:translateX(102%) scaleX(-1)}
#load .lr-sign{position:relative;z-index:1;border-radius:22px;border:4px solid #211713;background:#291b16;color:#fff3ce;text-align:center;padding:18px 36px;box-shadow:0 6px #211713,inset 0 0 0 3px var(--lr-gold);font:clamp(22px,4vw,32px) Jua,sans-serif;transition:opacity .12s}
#load .lr-sign i{display:block;height:6px;background:var(--lr-gold);border-radius:9px;margin-top:10px;transform-origin:left;transition:transform .12s}
#load.lr-open .lr-sign{opacity:0}
@media(prefers-reduced-motion:reduce){#load::before,#load::after{transition:none}}`;
  document.head.appendChild(css);
  const curtain = document.createElement("div"); curtain.id = "load";
  curtain.innerHTML = `<div class="lr-sign">${L("무대 준비 중", "Setting the stage")}<i></i></div>`;
  document.body.appendChild(curtain);
  const poster = document.body.classList.contains("lr-debut");
  const images = document.querySelectorAll(poster ? ".lr-poster img" : ".topbar img,.mach img,.dock img");
  const ready = PRE.load([...images].map(im => im.getAttribute("src")), k => curtain.querySelector("i").style.transform = `scaleX(${k})`);
  if (!poster) PRE.load(PRE.home(DATA));
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  Promise.race([Promise.all([ready, document.fonts?.ready, delay(160)]), delay(3000)]).then(() => {
    curtain.classList.add("lr-open"); SND.music("lr_marquee", .28);
    setTimeout(() => { curtain.remove(); css.remove(); }, 440);
  });
})();
