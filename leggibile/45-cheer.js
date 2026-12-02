/* ============ TIFO DEGLI SPETTATORI ============
   Chi guarda una partita online manda emoji: compaiono a schermo a tutti (giocatori e altri spettatori). Massimo una ogni 1,2 s. */
const CHEER_OK = ["🔥", "👏", "😂", "😱", "💪", "🏐", "❤️"];
let cheerLast = 0;
function cheerShow(e, n) {
  if (!CHEER_OK.includes(e)) return;
  const box = $("#cheerFx");
  if (!box || box.childElementCount > 24) return;
  const d = document.createElement("div");
  d.className = "chFx notr";
  d.style.left = 8 + Math.random() * 84 + "%";
  d.style.setProperty("--dx", Math.random() * 60 - 30 + "px");
  d.innerHTML = "<span></span><small></small>";
  d.firstChild.textContent = e;
  d.lastChild.textContent = (n || "").slice(0, 16);
  box.appendChild(d);
  setTimeout(() => d.remove(), 2600);
}
function cheerSend(e) {
  const t = performance.now();
  if (t - cheerLast < 1200 || !NET.spec) return;
  cheerLast = t;
  const n = (ON.prof && ON.prof.nickname) || S.nick || "";
  try {
    netSendCh({ k: "ch", e, n });
  } catch (x) {}
  cheerShow(e, n);
  SFX.click();
}
$$("#cheerBar button").forEach((b) =>
  b.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    cheerSend(b.dataset.e);
  }),
);
setInterval(() => {
  const on = !!(
    typeof NET !== "undefined" &&
    NET.spec &&
    !$("#specBar").hidden
  );
  $("#cheerBar").hidden = !on;
}, 500);
