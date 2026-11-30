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
  ROT = false;
function toApp(x, y) {
  return ROT ? [y, innerWidth - x] : [x, y];
}
function layout() {
  const iw = innerWidth,
    ih = innerHeight;
  ROT = ih > iw;
  W = ROT ? ih : iw;
  H = ROT ? iw : ih;
  app.style.width = W + "px";
  app.style.height = H + "px";
  app.classList.toggle("rot", ROT);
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
