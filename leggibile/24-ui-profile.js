/* --- profilo --- */
function openProfile() {
  const P = S.prof,
    lg = league(P.rating);
  const me = myChar();
  $("#pCard").innerHTML = me
    ? `<div class="shield me"><span class="sh-c" style="background:${CLS[me.cls].c}">${CLS[me.cls].k}</span><span class="sh-r">${P.rating}<small>${lg[1]}</small></span><canvas class="px"></canvas><span class="sh-n">${me.n}</span></div>`
    : `<button class="add" style="height:80%" id="pCreate">+ Crea il tuo giocatore</button>`;
  if (me) {
    const [ps, pf] = sigOf(me);
    drawPortrait($("#pCard canvas"), me, me.skins[0], null, ps, pf);
  } else $("#pCreate").onclick = () => openCreate();
  const nx = LEAGUES.find((l) => l[0] > P.rating),
    pv = lg[0];
  const pct = nx ? Math.round(((P.rating - pv) / (nx[0] - pv)) * 100) : 100;
  const k = (v, l) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`;
  $("#pKpis").innerHTML =
    `<div class="lgbar"><b style="color:${lg[2]}">${lg[1]} · ${P.rating}</b><i><u style="width:${pct}%"></u></i><span style="font-size:12px;color:var(--mut)">${nx ? "prossima: " + nx[1] + " " + nx[0] : "massimo"}</span></div>` +
    k(P.m, "Partite") +
    k(P.w, "Vittorie") +
    k(P.m ? Math.round((P.w / P.m) * 100) + "%" : "–", "% vittorie") +
    k(P.pts, "Punti fatti") +
    k(P.aces, "Ace") +
    k(P.spk, "Schiacciate vincenti") +
    k(P.sup, "Super usate") +
    k(passLv(), "Livello pass") +
    `<div class="lgbar"><span style="font-size:12px;color:var(--mut)">La valutazione cambia solo in Ranked: +25 se vinci (bonus se stravinci), −18 se perdi.</span><button class="btn sm" id="pEdit">${me ? "Modifica" : "Crea"} giocatore</button></div><div id="pOnline" style="grid-column:1/-1"></div>`;
  renderOnline();
  $("#pEdit").onclick = () => {
    SFX.click();
    openCreate();
  };
  show("profile");
}
