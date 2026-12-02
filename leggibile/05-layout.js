/* ============ LAYOUT / ROTAZIONE ============ */
const app = $("#app"),
  cv = $("#game"),
  ctx = cv.getContext("2d");
const LH = 200;
let LW = 480;
const buf = document.createElement("canvas"),
  bx = buf.getContext("2d");
let W = 800,
  H = 400,
  DPR = 1,
  ROT = false,
  FLIP = false;
/* Il gioco è sempre in orizzontale. Se il telefono è (o crede di essere) in verticale, giriamo noi tutta l'app di 90°.
   FLIP la gira dall'altra parte (-90°): su Android lo decide il sensore, su iPhone si sceglie in Opzioni. */
function toApp(x, y) {
  return ROT ? (FLIP ? [innerHeight - y, x] : [y, innerWidth - x]) : [x, y];
}
let GRAV = 0;
function wantFlip() {
  const m = (typeof S !== "undefined" && S.set && S.set.flip) | 0;
  if (m === 2) return true;
  if (m === 1) return false;
  return GRAV < 0;
}
function layout() {
  const iw = innerWidth,
    ih = innerHeight;
  layout.w = iw;
  layout.h = ih;
  ROT = ih > iw;
  FLIP = ROT && wantFlip();
  W = ROT ? ih : iw;
  H = ROT ? iw : ih;
  app.style.width = W + "px";
  app.style.height = H + "px";
  app.classList.toggle("rot", ROT);
  app.classList.toggle("flip", FLIP);
  app.style.setProperty("--vw", W / 100 + "px");
  app.style.setProperty("--vh", H / 100 + "px");
  DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(H * DPR);
  LW = Math.round((W / H) * LH);
  buf.width = LW * HDK;
  buf.height = LH * HDK;
  GM.cam = makeCam(LW, LH);
  GM.camHD = makeCam(LW * HDK, LH * HDK);
  buildBG();
  refreshCanvases();
}
/* iPhone: dopo una rotazione, un ritorno dal background o la barra di Safari, innerWidth/innerHeight arrivano in ritardo
   o sbagliati e il gioco pensava di essere in verticale. Ricalcolo il layout più volte e controllo ogni mezzo secondo. */
function relayoutSoon() {
  [60, 250, 600, 1200].forEach((t) =>
    setTimeout(() => {
      if (innerWidth !== layout.w || innerHeight !== layout.h) layout();
    }, t),
  );
}
addEventListener("orientationchange", relayoutSoon);
addEventListener("pageshow", relayoutSoon);
addEventListener("focus", relayoutSoon);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) relayoutSoon();
});
if (window.visualViewport)
  visualViewport.addEventListener("resize", relayoutSoon);
try {
  screen.orientation &&
    screen.orientation.addEventListener &&
    screen.orientation.addEventListener("change", relayoutSoon);
} catch (e) {}
setInterval(() => {
  if (innerWidth !== layout.w || innerHeight !== layout.h) layout();
}, 500);
/* Android: il sensore dice da che parte è girato il telefono (su iPhone servirebbe un permesso: lì c'è l'opzione) */
if (
  !/iP(hone|od|ad)/.test(navigator.userAgent) &&
  typeof DeviceMotionEvent !== "undefined" &&
  typeof DeviceMotionEvent.requestPermission !== "function"
)
  addEventListener("devicemotion", (e) => {
    const g = e.accelerationIncludingGravity;
    if (
      !g ||
      g.x == null ||
      Math.abs(g.x) < 6.5 ||
      Math.abs(g.x) < Math.abs(g.y)
    )
      return;
    const v = g.x > 0 ? 1 : -1;
    if (v !== GRAV) {
      GRAV = v;
      if (ROT && !((S.set && S.set.flip) | 0)) layout();
    }
  });
/* schermo intero e blocco orizzontale dove il browser lo permette (Android, PC). iPhone non lo permette: c'è la rotazione nostra */
function lockLandscape() {
  try {
    if (screen.orientation && screen.orientation.lock)
      screen.orientation.lock("landscape").catch(() => {});
  } catch (e) {}
}
