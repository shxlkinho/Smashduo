/* ============ MENU MODALITÀ (v2.0) ============
   Il pannello entra da destra e si ferma al centro dello schermo. Tre schede:
   - FREE MATCH: interruttore ONLINE / OFFLINE · BOT, poi il formato (online 1v1 e 2v2, offline 2v2 e 3v3);
   - RANKED: solo online, 1v1 (con compagno CPU) o 2v2;
   - ALLENAMENTO: offline.
   Ogni formato si sceglie con un tocco: il pannello si chiude e in lobby il pulsante mostra modalità, formato
   e il bollino verde ONLINE o arancione OFFLINE · CONTRO BOT, così è sempre chiaro contro chi stai per giocare. */
const MPF = {
  on: [
    ["1v1", "1 VS 1", "Tu contro un altro giocatore, con compagni CPU"],
    ["2v2", "2 VS 2", "Con un amico o un giocatore trovato per te"],
  ],
  off: [
    ["2v2", "2 VS 2", "Tu e un bot contro due bot"],
    ["3v3", "3 VS 3", "Tu e due bot contro tre bot"],
  ],
};
let MPNET = "on";
function mpOpen() {
  const L = lobbyMode();
  MPNET = L.m === "libera" ? "off" : "on";
  mpRender();
}
function mpRender() {
  const L = lobbyMode(),
    on = MPNET === "on";
  $$("#mpNet button").forEach((b) =>
    b.classList.toggle("on", b.dataset.net === MPNET),
  );
  const bd = $("#mpFreeBadge");
  bd.className = "mp-badge " + (on ? "on" : "bot");
  bd.textContent = on ? "● Online" : "Offline · Bot";
  $("#mpFreeSub").textContent = on
    ? "Partite da 3 minuti contro giocatori veri, senza classifica"
    : "Contro la CPU, anche senza internet: scegli tu campo e punti";
  const m = on ? "online" : "libera";
  $("#mpFreeF").innerHTML = MPF[MPNET].map(
    ([f, t, d]) =>
      `<button data-mode="${m}" data-f="${f}"><b>${t}</b><small>${d}</small></button>`,
  ).join("");
  $("#lSheet .mp-card.free").classList.toggle("offline", !on);
  mpBind();
  mpMark();
}
function mpMark() {
  const L = lobbyMode();
  $$("#modes .mp-fmts button").forEach((b) =>
    b.classList.toggle("on", b.dataset.mode === L.m && b.dataset.f === L.f),
  );
  $$("#modes .mp-card").forEach((c) => {
    const k = c.dataset.card;
    c.classList.toggle(
      "sel",
      k === "free" ? L.m === "online" || L.m === "libera" : k === L.m,
    );
  });
}
function mpBind() {
  $$("#modes .mp-fmts button").forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        SFX.click();
        if (b.dataset.mode === "online" || b.dataset.mode === "ranked") {
          if (typeof ON !== "undefined" && ON.state !== "on")
            toast(
              "Per giocare online serve internet: ti colleghiamo quando premi PRONTO",
            );
        }
        $$("#modes .mp-fmts button").forEach((x) =>
          x.classList.toggle("on", x === b),
        );
        setTimeout(() => lobbySelect(b.dataset.mode, b.dataset.f), 160);
      }),
  );
}
$$("#mpNet button").forEach(
  (b) =>
    (b.onclick = (e) => {
      e.stopPropagation();
      if (MPNET === b.dataset.net) return;
      SFX.click();
      MPNET = b.dataset.net;
      mpRender();
      const cv = $("#lSheet .mp-card.free canvas");
      if (cv) {
        cv.dataset.art = MPNET === "on" ? "online" : "play";
        modeArt(cv);
      }
    }),
);
$("#mpClose").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  lobbySheet(false);
};
$("#mpBack").onclick = (e) => {
  e.stopPropagation();
  lobbySheet(false);
};
$("#lSheet").addEventListener("pointerdown", (e) => e.stopPropagation());
