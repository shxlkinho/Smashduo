/* --- profilo --- */
function openProfile() {
  const P = S.prof,
    lg = league(P.rating);
  const me = myChar();
  $("#pCard").innerHTML = me
    ? cardHTML(me, me.skins[0], { rating: P.rating, sub: CLS[me.cls].n })
    : `<button class="add" style="height:80%" id="pCreate">+ Crea il tuo giocatore</button>`;
  if (!me) $("#pCreate").onclick = () => openCreate();
  const k = (v, l) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`;
  $("#pKpis").innerHTML =
    `<div class="lgbar rkwrap">${rankCard(P.rating, { title: "Il tuo rank" })}${rankLadder(P.rating)}</div>` +
    k(P.m, "Partite") +
    k(P.w, "Vittorie") +
    k(P.m ? Math.round((P.w / P.m) * 100) + "%" : "–", "% vittorie") +
    k(P.pts, "Punti fatti") +
    k(P.aces, "Ace") +
    k(P.spk, "Schiacciate vincenti") +
    k(P.sup, "Super usate") +
    k(passLv(), "Livello pass") +
    `<div class="lgbar"><span style="font-size:12px;color:var(--mut)">L'ELO cambia in Ranked e online: sale se vinci, scende se perdi. Battere chi ha più ELO di te vale di più. Ogni 50 punti cambi divisione.</span><button class="btn sm" id="pEdit">${me ? "Modifica" : "Crea"} giocatore</button></div><div id="pOnline" style="grid-column:1/-1"></div>`;
  renderOnline();
  $("#pEdit").onclick = () => {
    SFX.click();
    openCreate();
  };
  show("profile");
}
