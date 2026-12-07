/* ============ SOLO ORIZZONTALE (v2.3) ============
   Su iPhone il blocco della rotazione tiene il telefono in verticale e la rotazione "finta" dell'app creava problemi
   (tocchi spostati, barre di Safari, tastiera). Ora sui telefoni e tablet, se lo schermo è in verticale, il gioco
   NON parte: compare una schermata che chiede di girare il telefono e, se non gira, di togliere il blocco rotazione.
   - Prima di iniziare: la schermata copre tutto finché il telefono non è in orizzontale.
   - Durante una partita offline: la partita va in pausa da sola.
   - Online non si può mettere in pausa: la schermata avvisa che la partita continua.
   Su PC non compare (si usa la finestra come si vuole). */
const TOUCHDEV = (() => {
  try {
    return (
      matchMedia("(pointer:coarse)").matches ||
      (navigator.maxTouchPoints > 0 &&
        /Mobi|Android|iP(hone|od|ad)|Macintosh/.test(navigator.userAgent))
    );
  } catch (e) {
    return false;
  }
})();
const IOSDEV =
  /iP(hone|od|ad)/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
document.body.insertAdjacentHTML(
  "beforeend",
  `<div id="orientOv" aria-live="polite"><div class="orBox">
 <div class="orPhone"><i></i></div>
 <h2>Gira il telefono</h2><p>Smash Duo si gioca solo in orizzontale.</p>
 <div class="orLock"><b>Non si gira?</b><span id="orHow"></span></div>
 <small id="orOnline" hidden>Sei in una partita online: la partita continua, gira il telefono il prima possibile!</small></div></div>`,
);
$("#orHow").textContent = IOSDEV
  ? "Togli il blocco rotazione: scorri dall'angolo in alto a destra per aprire il Centro di Controllo e tocca il lucchetto con la freccia."
  : 'Attiva la rotazione automatica: scorri dall\'alto per aprire le impostazioni rapide e tocca "Rotazione automatica".';
let ORIENT_BAD = false;
function portraitNow() {
  return TOUCHDEV && innerHeight > innerWidth * 1.05;
}
function orientCheck() {
  if (!orientCheck.ready) return;
  const bad = portraitNow();
  if (bad === ORIENT_BAD) return;
  ORIENT_BAD = bad;
  const ov = $("#orientOv");
  ov.classList.toggle("on", bad);
  $("#orOnline").hidden = !(
    bad &&
    typeof GM !== "undefined" &&
    GM.net &&
    GM.mode === "play"
  );
  if (bad) {
    try {
      if (
        typeof GM !== "undefined" &&
        GM.mode === "play" &&
        !GM.net &&
        !GM.paused &&
        GM.state !== "end" &&
        typeof screen === "string" &&
        screen === "game"
      )
        togglePause(true);
    } catch (e) {}
  } else {
    try {
      lockLandscape();
    } catch (e) {}
    if (typeof relayoutSoon === "function") relayoutSoon();
  }
}
addEventListener("resize", orientCheck);
addEventListener("orientationchange", () =>
  [50, 300, 800].forEach((t) => setTimeout(orientCheck, t)),
);
if (window.visualViewport)
  visualViewport.addEventListener("resize", orientCheck);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) setTimeout(orientCheck, 200);
});
setInterval(orientCheck, 600);
/* i tocchi sotto la schermata non devono arrivare al gioco */
["pointerdown", "pointerup", "touchstart", "touchend", "click"].forEach((ev) =>
  $("#orientOv").addEventListener(
    ev,
    (e) => {
      e.stopPropagation();
      if (ev !== "touchstart") e.preventDefault();
    },
    { passive: false },
  ),
);
/* aspetto che tutti i moduli siano caricati (GM, HDK...) prima del primo controllo */
setTimeout(() => {
  orientCheck.ready = true;
  orientCheck();
}, 0);
