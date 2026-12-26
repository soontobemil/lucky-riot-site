// 폰에서 페이지 폭을 무대 폭(720)으로 잡는다. home.html · battle.html 의 맨 처음에 읽는다.
// 왜: 전에는 페이지 폭이 폰 폭(402)이고 무대를 CSS transform 으로 0.56배 줄여 그렸다. 아이폰 웹뷰(WebKit)는 transform 으로 줄인 것도
//     줄이기 전 크기 × 3배 해상도로 그림 버퍼를 만든다 → 보이는 크기보다 3.2배 큰 버퍼. 홈 485MB, 상자 연출 1GB 가까이 써서
//     한도를 넘으면 iOS 가 웹 화면을 통째로 껐다 (충돌 기록 없이 홈으로 튕김: 행운 상자 튕김의 원인).
//     페이지 폭을 720 으로 잡으면 웹뷰가 페이지 전체를 0.56배로 보여 주고, 버퍼도 보이는 크기로 만든다. 무대 배율은 1 이 된다 (fit 은 그대로 둔다).
// window.__VS: 페이지 1px 이 폰 화면의 몇 pt 인지 (폰 0.56쯤, 그 밖은 1). 앱이 pt 로 알려 주는 노치 높이(UI.safe)와 캔버스 해상도(fx.js)가 쓴다.
(() => {
  window.__VS = 1;
  const w = Math.min(screen.width, screen.height), h = Math.max(screen.width, screen.height);
  if (!("ontouchstart" in window) || w >= 720 || (window.__ANDROID ? h / w < 1280 / 720 : h / w <= 1280 / 720)) return;   // 세로로 긴 터치 폰만. 태블릿·PC 는 그대로
  const s = w / 720, m = document.querySelector("meta[name=viewport]"); if (!m) return;
  m.content = `width=720,initial-scale=${s},minimum-scale=${s},maximum-scale=${s},user-scalable=no,viewport-fit=cover`;
  document.documentElement.style.webkitTextSizeAdjust = "100%";   // 줄여 보여 줄 때 사파리가 글자만 키우는 것 막기
  window.__VS = s;
})();
