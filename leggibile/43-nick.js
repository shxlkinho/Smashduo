/* ============ NOME UTENTE OBBLIGATORIO (v1.6) ============
   Al primo avvio ognuno sceglie il suo nome utente: lo vedono avversari, amici e classifica.
   Chi ha già un nome scelto da sé (non "PlayerXXXXXX") non vede niente. Senza rete il nome si tiene sul telefono
   e si salva sul server appena il gioco si collega. */
const defNick = (n) =>
  !n || /^Player[0-9a-f]{4,}$/i.test(n) || n === "Giocatore";
function nickGate(cb) {
  if (S.nickOk) {
    cb && cb();
    return;
  }
  let n = 0;
  const go = () => {
    if (S.nickOk) {
      cb && cb();
      return;
    }
    const pr = ON.prof;
    if (ON.state === "on" && pr && !defNick(pr.nickname)) {
      S.nickOk = 1;
      save();
      cb && cb();
      return;
    }
    if (ON.state === "conn" && ++n < 24) {
      setTimeout(go, 250);
      return;
    }
    nickOpen(cb);
  };
  go();
}
function nickOpen(cb) {
  nickOpen.cb = cb;
  const ov = $("#nickOv");
  $("#ngIn").value = S.nick || "";
  $("#ngMsg").textContent =
    "Da 3 a 16 caratteri: lettere, numeri o _. Lo vedono avversari, amici e classifica.";
  $("#ngMsg").className = "";
  ov.classList.add("on");
  setTimeout(() => $("#ngIn").focus(), 80);
}
async function nickConfirm() {
  const v = $("#ngIn").value.trim(),
    m = $("#ngMsg");
  if (!/^[A-Za-z0-9_]{3,16}$/.test(v)) {
    m.textContent = "Da 3 a 16 caratteri: solo lettere, numeri o _";
    m.className = "err";
    return;
  }
  if (defNick(v)) {
    m.textContent = "Scegli un nome tuo";
    m.className = "err";
    return;
  }
  const b = $("#ngGo");
  b.disabled = true;
  m.textContent = "Controllo…";
  m.className = "";
  if (ON.state === "on") {
    const err = await setNick(v);
    b.disabled = false;
    if (err) {
      m.textContent =
        err === "Nome già preso"
          ? "Questo nome è già preso: provane un altro"
          : err;
      m.className = "err";
      return;
    }
  } else {
    b.disabled = false;
    S.nickPend = 1;
  }
  S.nick = v;
  S.nickOk = 1;
  save();
  SFX.coin();
  $("#nickOv").classList.remove("on");
  if (typeof acctChip === "function") acctChip();
  if (typeof lobbyRefresh === "function") lobbyRefresh();
  toast("Ciao " + v + "!");
  const cb = nickOpen.cb;
  nickOpen.cb = null;
  cb && cb();
}
$("#ngGo").onclick = () => {
  SFX.click();
  nickConfirm();
};
$("#ngIn").addEventListener("keydown", (e) => {
  e.stopPropagation();
  if (e.key === "Enter") nickConfirm();
});
/* nome scelto senza rete: lo salvo appena c'è la connessione (se è già preso lo richiedo) */
setInterval(async () => {
  if (!S.nickPend || ON.state !== "on" || !S.nick) return;
  const err = await setNick(S.nick);
  if (!err) {
    S.nickPend = 0;
    save();
  } else if (err === "Nome già preso") {
    S.nickPend = 0;
    S.nickOk = 0;
    save();
    nickOpen();
    $("#ngMsg").textContent = '"' + S.nick + '" è già preso: scegline un altro';
    $("#ngMsg").className = "err";
  }
}, 4000);
