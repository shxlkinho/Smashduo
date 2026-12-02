/* --- opzioni --- */
function openOpts() {
  renderOpts();
  show("opts");
}
function renderOpts() {
  const T = (k, n, d) =>
    `<div class="opt"><p>${n}<small>${d}</small></p><button class="tog${S.set[k] ? " on" : ""}" data-k="${k}" aria-label="${n}"></button></div>`;
  $("#optsBody").innerHTML =
    T("sfx", "Effetti sonori", "Colpi, fischio, tifo") +
    T(
      "music",
      "Musica",
      "Lobby: Fischi in Spiaggia · Partita: Sfida in Do minore e Salto nel Sole, alternati",
    ) +
    T("vib", "Vibrazione", "Sulle schiacciate, se il telefono la supporta") +
    `<div class="opt"><p>Orientamento<small>Il gioco resta sempre in orizzontale. Se col telefono girato lo vedi capovolto, scegli "Capovolto"</small></p><div class="seg" id="segFl"></div></div><div class="opt"><p>Aiuto<small>Assistita: se non tocchi il joystick corri da solo verso la palla</small></p><div class="seg" id="segAs"></div></div><div class="opt"><p>Comandi<small>Joystick, tasto e mira</small></p><button class="btn dark sm" id="howBtn">Apri</button></div><div class="opt"><p>Statistiche<small>Vittorie ${S.st.w} · Sconfitte ${S.st.l}</small></p><button class="btn red sm" id="resetBtn">Azzera</button></div>`;
  $$("#optsBody .tog").forEach(
    (b) =>
      (b.onclick = () => {
        S.set[b.dataset.k] = S.set[b.dataset.k] ? 0 : 1;
        save();
        SFX.click();
        if (b.dataset.k === "music")
          playMusic(screen === "game" ? "match" : "menu");
        renderOpts();
      }),
  );
  seg(
    $("#segFl"),
    "",
    [0, 1, 2],
    ["Auto", "Normale", "Capovolto"],
    () => S.set.flip | 0,
    (v) => {
      S.set.flip = v;
      save();
      layout();
      setTimeout(renderOpts);
    },
  );
  seg(
    $("#segAs"),
    "",
    [0, 1],
    ["Manuale", "Assistita"],
    () => S.set.assist,
    (v) => {
      S.set.assist = v;
      setTimeout(renderOpts);
    },
  );
  $("#howBtn").onclick = () => showTut();
  $("#resetBtn").onclick = (e) => {
    if (!e.target.dataset.ask) {
      e.target.dataset.ask = 1;
      e.target.textContent = "Sicuro?";
      return;
    }
    S = JSON.parse(JSON.stringify(DEF));
    save();
    refreshWallets();
    toast("Progressi azzerati");
    renderOpts();
  };
}
let verTaps = 0;
$("#ver").onclick = () => {
  if (++verTaps === 5) {
    S.coins += 1000;
    S.gems += 200;
    save();
    refreshWallets();
    toast("Modalità test: +1000 monete, +200 gemme");
    verTaps = 0;
  }
};
