/* ============ ALLENAMENTO E TUTORIAL ============
   Tutorial: una partita senza fine contro la CPU facile, divisa in passi. Ogni passo aspetta il colpo giusto
   (segnalato da trEv nelle azioni) e poi passa al successivo. La CPU batte sempre dove serve al passo.
   Allenamento libero: partita infinita, battuta sempre verso di te, super ricaricabile a piacere. Solo offline. */
const TSTEPS = [
  {
    k: "move",
    t: "Muovi il joystick a sinistra (da PC: WASD o frecce) per spostarti sulla sabbia.",
    pc: "Usa W A S D (o le frecce) per spostarti sulla sabbia.",
  },
  {
    k: "pass",
    t: "Arriva la battuta: vai sull'anello del tuo colore e premi il tasto quando la palla scende. È il bagher.",
    pc: "Arriva la battuta: vai sull'anello del tuo colore e premi SPAZIO quando la palla scende. È il bagher.",
  },
  {
    k: "spike",
    t: "Dopo il bagher il compagno alza per te: premi per saltare, la schiacciata parte da sola quando arrivi alla palla.",
    pc: "Dopo il bagher il compagno alza per te: premi SPAZIO per saltare, la schiacciata parte da sola quando arrivi alla palla.",
  },
  {
    k: "aim",
    t: "Mira: tieni premuto il tasto e trascina verso un angolo del campo, poi lascia quando sei in aria. La croce rossa è dove va la palla.",
    pc: "Mira: tieni premuto SPAZIO e intanto premi una direzione (W A S D) verso un angolo del campo, poi lascia SPAZIO quando sei in aria. La croce rossa è dove va la palla.",
  },
  {
    k: "set",
    t: "Ora la battuta va al compagno: quando ti passa la palla premi per l'alzata. Trascina il tasto su o giù per scegliere il lato.",
    pc: "Ora la battuta va al compagno: quando ti passa la palla premi SPAZIO per l'alzata. Con SPAZIO + W o S scegli il lato.",
  },
  {
    k: "block",
    t: "Muro: quando l'avversario salta per schiacciare, corri sotto rete e premi.",
    pc: "Muro: quando l'avversario salta per schiacciare, corri sotto rete e premi SPAZIO.",
  },
  {
    k: "dive",
    t: "Tuffo: la palla arriva lontana. Non correre: premi quando scende e ti tuffi.",
    pc: "Tuffo: la palla arriva lontana. Non correre: premi SPAZIO quando scende e ti tuffi.",
  },
  {
    k: "super",
    t: "Super: il cerchio SUPER è pieno e il tuo giocatore brilla. Usa il tasto SUPER (accanto al mirino) per schiacciare: tocca o trascina per mirare (da PC: E, poi schiaccia).",
    pc: "Super: il tasto E si è illuminato. Premi E per caricare la super, poi SPAZIO per schiacciare (tieni una direzione per mirare).",
  },
  {
    k: "serve",
    t: "Battuta: premi per lanciare la palla in alto e ripremi quando è al punto più alto. Trascina per mirare.",
    pc: "Battuta: premi SPAZIO per lanciare la palla in alto e ripremi quando è al punto più alto. Tieni premuta una direzione per mirare.",
  },
];
const TREW = 300;
function trEv(k, q) {
  const T = GM.train;
  if (!T || GM.mode !== "play") return;
  if (T.kind !== "tut" || T.wait) return;
  const cur = TSTEPS[T.step];
  if (!cur) return;
  const ok =
    k === cur.k ||
    (cur.k === "spike" && (k === "aim" || k === "super")) ||
    (cur.k === "aim" && k === "super");
  if (ok) trStepDone();
}
function trStepDone() {
  const T = GM.train;
  T.wait = true;
  SFX.coin();
  vib(30);
  floatTxt("Fatto!", GM.ctrl, "#3ddc84");
  $("#trBar").classList.add("ok");
  $("#trTxt").textContent =
    T.step + 1 < TSTEPS.length ? "Ottimo! Passo successivo…" : "Ottimo!";
  clearTimeout(T.h);
  T.h = setTimeout(() => {
    if (GM.train !== T) return;
    T.step++;
    T.wait = false;
    if (T.step >= TSTEPS.length) {
      trFinish();
      return;
    }
    trShow();
  }, 1400);
}
function trShow() {
  const T = GM.train;
  const bar = $("#trBar");
  bar.hidden = false;
  bar.classList.remove("ok");
  if (T.kind === "tut") {
    const s = TSTEPS[T.step];
    $("#trStep").textContent =
      "Tutorial · " + (T.step + 1) + "/" + TSTEPS.length;
    $("#trTxt").textContent = kbOn() && s.pc ? s.pc : s.t;
    $("#trBtns").innerHTML =
      '<button class="btn dark" id="trSkip">Salta passo</button><button class="btn red" id="trQuit">Esci</button>';
    T.mv = 0;
    if (s.k === "super" && GM.ctrl) GM.ctrl.meter = 100;
    $("#trSkip").onclick = (e) => {
      e.stopPropagation();
      SFX.click();
      if (!T.wait) trStepDone();
    };
  } else {
    $("#trStep").textContent = "Allenamento libero";
    $("#trTxt").textContent =
      "La partita non finisce mai: prova i colpi con calma. La CPU è facile e la battuta arriva verso di te.";
    $("#trBtns").innerHTML =
      `<button class="chipT${T.sup ? " on" : ""}" id="trSup">Super sempre carica</button><button class="chipT${T.srv ? " on" : ""}" id="trSrv">Batto io</button><button class="btn red" id="trQuit">Esci</button>`;
    $("#trSup").onclick = (e) => {
      e.stopPropagation();
      SFX.click();
      T.sup = !T.sup;
      trShow();
    };
    $("#trSrv").onclick = (e) => {
      e.stopPropagation();
      SFX.click();
      T.srv = !T.srv;
      trShow();
    };
  }
  $("#trQuit").onclick = (e) => {
    e.stopPropagation();
    SFX.click();
    trQuit();
  };
}
/* chi batte: nel tutorial la CPU, tranne al passo battuta; nel libero come scegli tu */
function trainServe() {
  const T = GM.train,
    k = T.kind === "tut" ? (TSTEPS[T.step] || {}).k : null;
  const mine = T.kind === "tut" ? k === "serve" : !!T.srv;
  GM.serveTeam = mine ? 0 : 1;
  if (mine) GM.teams[0].nextSrv = 0;
}
/* dove batte la CPU: al passo "alzata" sul compagno, al passo "tuffo" lontano da te */
function trainServeTarget() {
  const T = GM.train,
    k = T.kind === "tut" ? (TSTEPS[T.step] || {}).k : null,
    c = GM.ctrl,
    mate = GM.teams[0].p.find((p) => p !== c) || c;
  if (k === "set")
    return { x: clamp(mate.x, -7, -1.5), z: clamp(mate.z, -3.4, 3.4), y: 0 };
  if (k === "dive") {
    const dz = c.z > 0 ? -2.5 : 2.5;
    return { x: clamp(c.x, -7, -2), z: clamp(c.z + dz, -3.8, 3.8), y: 0 };
  }
  return {
    x: clamp(c.x, -7, -1.5),
    z: clamp(c.z + rr(-0.6, 0.6), -3.4, 3.4),
    y: 0,
  };
}
/* ogni fotogramma: conta lo spostamento (passo 1), super sempre carica nel libero */
/* nel tutorial la CPU aspetta a battere finché impari a muoverti e tra un passo e l'altro */
function trainHold() {
  const T = GM.train;
  if (T.kind !== "tut") return false;
  const s = TSTEPS[T.step];
  return T.wait || !s || s.k === "move";
}
function trainFrame(dt) {
  const T = GM.train;
  if (!T || GM.mode !== "play" || screen !== "game" || GM.paused) return;
  const c = GM.ctrl;
  if (T.kind === "tut" && !T.wait) {
    const s = TSTEPS[T.step];
    if (s && s.k === "move" && c && c.run > 1.5) {
      T.mv += dt;
      if (T.mv > 1) trStepDone();
    }
    if (
      s &&
      s.k === "super" &&
      c &&
      c.meter < 100 &&
      !(c.in && c.in.armed) &&
      GM.state !== "rally"
    )
      c.meter = 100;
  }
  if (T.kind === "free" && T.sup && c && c.meter < 100 && GM.state !== "rally")
    c.meter = 100;
}
function trFinish() {
  const first = !S.tutDone;
  S.tutDone = 1;
  S.tut = 1;
  if (first) {
    S.coins += TREW;
    refreshWallets();
  }
  save();
  $("#trBar").hidden = true;
  GM.paused = true;
  $("#trEndTxt").innerHTML =
    (first ? `${COIN}+${TREW} monete. ` : "") +
    "Adesso conosci tutti i colpi. Prova l'allenamento libero o sfida qualcuno online.";
  $("#trEnd").classList.add("on");
  SFX.win();
}
function trQuit() {
  const T = GM.train;
  if (T) clearTimeout(T.h);
  $("#trBar").hidden = true;
  $("#trEnd").classList.remove("on");
  toMenu();
}
function startTraining(kind) {
  $("#trPick").classList.remove("on");
  $("#tutAsk").classList.remove("on");
  $("#trEnd").classList.remove("on");
  if (needMe()) return;
  const me = "me";
  const pool = CH.map((c) => c.id).filter((id) => id !== me);
  GM.trainPending = {
    kind,
    step: 0,
    wait: false,
    mv: 0,
    sup: kind === "free",
    srv: false,
  };
  beginMatch(
    [
      me,
      pool.includes("bea") ? "bea" : pool[0],
      "rocco" === me ? "dash" : "rocco",
      "zuri" === me ? "lumi" : "zuri",
    ],
    CTM.lido,
    99,
    0,
    2,
    false,
  );
  bigTxt(kind === "tut" ? "TUTORIAL" : "ALLENAMENTO", "#3ddc84", 1.4);
  trShow();
}
$("#trTut").onclick = () => {
  SFX.click();
  startTraining("tut");
};
$("#trFree").onclick = () => {
  SFX.click();
  startTraining("free");
};
$("#trClose").onclick = () => {
  SFX.click();
  $("#trPick").classList.remove("on");
};
$("#trEndFree").onclick = () => {
  SFX.click();
  $("#trEnd").classList.remove("on");
  GM.paused = false;
  startTraining("free");
};
$("#trEndMenu").onclick = () => {
  SFX.click();
  trQuit();
};
function openTrain() {
  $("#trPick").classList.add("on");
}
