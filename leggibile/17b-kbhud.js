/* ============ COMANDI DA PC (v1.9) ============
   Su PC (mouse + tastiera) al posto di joystick e mirini compaiono i tasti: W A S D a sinistra, SPAZIO ed E a destra.
   Il gioco passa da solo da una modalità all'altra: premi un tasto di gioco → tasti PC; tocchi lo schermo → comandi touch.
   I tasti si illuminano quando li premi; la scritta sotto SPAZIO dice che colpo fai (bagher, alzata, schiaccia…). */
let KBM = matchMedia("(hover:hover) and (pointer:fine)").matches;
function kbOn() {
  return KBM;
}
function setKB(v) {
  v = !!v;
  if (v === KBM && document.body.classList.contains("kb") === v) return;
  KBM = v;
  document.body.classList.toggle("kb", v);
  if (
    typeof GM !== "undefined" &&
    GM.train &&
    GM.mode === "play" &&
    typeof trShow === "function"
  )
    trShow();
}
document.body.classList.toggle("kb", KBM);
addEventListener(
  "keydown",
  (e) => {
    if (GAMEKEYS.includes(e.code) || e.code === "KeyE") {
      if (!(e.target && e.target.tagName === "INPUT")) setKB(true);
    }
  },
  true,
);
addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType === "touch") setKB(false);
  },
  true,
);

$("#controls").insertAdjacentHTML(
  "beforeend",
  '<div id="kbHud" aria-hidden="true">' +
    '<div class="kbL"><div class="kbRow"><span class="kc" data-k="up">W</span></div>' +
    '<div class="kbRow"><span class="kc" data-k="left">A</span><span class="kc" data-k="down">S</span><span class="kc" data-k="right">D</span></div>' +
    '<span class="kbLbl">Muoviti</span></div>' +
    '<div class="kbR">' +
    '<div class="kbSup" id="kbSup"><span class="kc" data-k="sup">E</span><span class="kbLbl" id="kbSupLbl">Super</span></div>' +
    '<div class="kbAct"><span class="kc kcSpace" data-k="act">SPAZIO</span><span class="kbLbl" id="kbActLbl">Tocca</span></div>' +
    "</div>" +
    '<div class="kbEsc"><span class="kc sm">Esc</span>Pausa</div>' +
    "</div>",
);

const KBK = {
  up: ["KeyW", "ArrowUp"],
  left: ["KeyA", "ArrowLeft"],
  down: ["KeyS", "ArrowDown"],
  right: ["KeyD", "ArrowRight"],
  act: ["Space"],
  sup: ["KeyE"],
};
const kbEls = [...document.querySelectorAll("#kbHud .kc[data-k]")];
let kbLast = "";
/* ogni 80 ms: tasti premuti, scritta del colpo e stato della super (copiati dal tasto azione e dal tasto super touch) */
setInterval(() => {
  if (!KBM || typeof screen === "undefined" || screen !== "game") return;
  let sig = "";
  for (const el of kbEls) {
    const on = KBK[el.dataset.k].some((c) => KEYS[c]);
    el.classList.toggle("on", on);
    sig += on ? 1 : 0;
  }
  const al = $("#actLbl"),
    sl = $("#supLbl"),
    sb = $("#supBtn"),
    act = $("#actBtn");
  const a0 = al ? al.textContent : "",
    a = a0 === "Tocca" || a0 === "Tap" ? "Premi" : a0,
    s = sl ? sl.textContent : "",
    full = !!(sb && sb.classList.contains("full")),
    armed = !!(sb && sb.classList.contains("armed")),
    hot = !!(act && act.classList.contains("hot"));
  sig += a + "|" + s + full + armed + hot;
  if (sig === kbLast) return;
  kbLast = sig;
  const ka = $("#kbActLbl");
  if (ka.textContent !== a) ka.textContent = a;
  const ks = $("#kbSupLbl");
  if (ks.textContent !== s) ks.textContent = s;
  const box = $("#kbSup");
  box.classList.toggle("full", full && !armed);
  box.classList.toggle("armed", armed);
  if (sb)
    box.style.setProperty(
      "--sc",
      getComputedStyle(sb).getPropertyValue("--sc") || "#ffd400",
    );
  $("#kbHud .kcSpace").classList.toggle("hot", hot);
}, 80);
