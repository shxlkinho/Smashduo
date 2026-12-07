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
      "Lobby: Fischi in Spiaggia · Partita: colonna sonora originale beach",
    ) +
    `<div class="opt"><p>Musica partita<small>${ostName()}</small></p><button class="btn dark sm" id="ostBtn">Cambia</button></div>` +
    T("vib", "Vibrazione", "Sulle schiacciate, se il telefono la supporta") +
    `<div class="opt"><p>Lingua<small>La lingua del gioco</small></p><div class="seg" id="segLg"></div></div><div class="opt wide"><p>Orientamento<small>Il gioco resta sempre in orizzontale. Se col telefono girato lo vedi capovolto, scegli "Capovolto"</small></p><div class="seg" id="segFl"></div></div><div class="opt"><p>Comandi<small>Joystick, tasto e mira</small></p><button class="btn dark sm" id="howBtn">Apri</button></div><div class="opt"><p>Statistiche<small>Vittorie ${S.st.w} · Sconfitte ${S.st.l}</small></p><button class="btn red sm" id="resetBtn">Azzera</button></div><div class="opt"><p>Privacy<small>Come vengono usati i tuoi dati</small></p><a class="btn dark sm" href="https://shxlkinho.github.io/Smashduo/privacy.html" target="_blank" rel="noopener">Apri</a></div>`;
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
    $("#segLg"),
    "",
    LANG_LIST.map((l) => l[0]),
    LANG_LIST.map((l) => l[1]),
    () => LANG,
    (v) => setLang(v),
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
  $("#howBtn").onclick = () => showTut();
  $("#ostBtn").onclick = () => {
    const i = OST_LIST.findIndex((x) => x[0] === (S.set.ost || "auto"));
    S.set.ost = OST_LIST[(i + 1) % OST_LIST.length][0];
    save();
    SFX.click();
    if (screen === "game") playMusic("match");
    else if (S.set.music && AC && S.set.ost !== "auto" && S.set.ost !== "mp3") {
      chipPlay(S.set.ost);
      clearTimeout(renderOpts._pv);
      renderOpts._pv = setTimeout(() => {
        if (screen === "opts") playMusic("menu");
      }, 9000);
    }
    renderOpts();
  };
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
dragScroll($("#optsBody"), "y");
