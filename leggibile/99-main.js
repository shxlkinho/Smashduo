/* ============ CICLO ============ */
function refreshCanvases() {
  if (screen === "menu") $$("#modes canvas").forEach(modeArt);
  if (screen === "menu") acctChip();
  if (screen === "courts")
    $$("#courtRow .court").forEach((b) =>
      courtPreview(b.querySelector("canvas"), CTM[b.dataset.ct]),
    );
}
/* Logica a passo fisso 60 Hz: identica su telefoni lenti e veloci; il rendering va al ritmo dello schermo */
const STEP = 1 / 60;
let last = performance.now(),
  acc = 0;
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (GM.teams && !GM.paused && !(GM.mode === "play" && GM.state === "end")) {
    acc += dt;
    let n = 0;
    const spec = GM.net && GM.net.spec,
      lim = spec && specLag() > 40 ? 400 : 8;
    if (spec && lim > 8) acc = lim * STEP;
    while (acc >= STEP && n < lim) {
      if (spec ? !specReady() : GM.net && !netReady()) {
        acc = Math.min(acc, STEP * 3);
        break;
      }
      update(STEP);
      acc -= STEP;
      n++;
    }
    if (n === lim) acc = 0;
  } else acc = 0;
  if (GM.net && !GM.net.spec) netFrame(now);
  if (
    GM.net &&
    GM.net.spec &&
    GM.state !== "end" &&
    now - NET.lastRx > NET_TIMEOUT
  )
    specEnd("La partita non risponde più.");
  if (GM.train) trainFrame(dt);
  render();
  hudFrame();
  if (screen === "chars") {
    const c = charOf(DET);
    const fr = Math.floor(now / 500) % 2;
    const k = c.id + fr + (S.equip[c.id] || "");
    if (frame.k !== k) {
      frame.k = k;
      const [ps, pf] = sigOf(c);
      drawPortrait(
        $("#detailCv"),
        c,
        skinOf(DET),
        null,
        fr ? ps : "idle",
        fr ? pf : 0,
      );
    }
  }
  requestAnimationFrame(frame);
}
addEventListener("resize", () => {
  clearTimeout(layout.h);
  layout.h = setTimeout(layout, 120);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && GM.mode === "play" && GM.state !== "end")
    togglePause(true);
});
startDemo();
layout();
refreshWallets();
if (document.fonts)
  document.fonts.ready.then(() => {
    buildBG();
    refreshCanvases();
  });
requestAnimationFrame(frame);
if (AUTO) {
  SEL.n = 2;
  SEL.slots = ["kossi", "bea", "rocco", "zuri"];
  setTimeout(() => {
    S.tut = 1;
    startMatch();
  }, 300);
}
Object.assign(window.__smash, {
  submit: submitMatch,
  beginMatch,
  startTraining,
  trEv,
  resetRally,
  CTM,
  TSTEPS,
});
