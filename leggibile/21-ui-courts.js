/* --- campi --- */
function courtPreview(cvs, ct) {
  const r = cvs.getBoundingClientRect();
  const h = 120,
    w = Math.max(80, Math.round(h * (r.width / Math.max(1, r.height))));
  cvs.width = w;
  cvs.height = h;
  cvs.classList.add("px");
  const c = cvs.getContext("2d");
  const cm = makeCam(w, h, { top: 0.24, bot: 0.96, side: 0.96 });
  drawBG(c, cm, ct, w, h);
  drawNet(c, cm);
}
function openCourts() {
  renderCourts();
  renderSegs();
  show("courts");
}
function renderCourts() {
  const row = $("#courtRow");
  row.innerHTML = COURTS.map((ct) => {
    const own = S.courts.includes(ct.id);
    return `<button class="court${S.court === ct.id ? " sel" : ""}" data-ct="${ct.id}"><canvas></canvas>${own ? "" : `<span class="price">${COIN}${ct.price}</span>`}<span class="ci"><b>${ct.n}</b><small>${own ? ct.sub : "Bloccato · tocca per sbloccare"}</small></span></button>`;
  }).join("");
  $$("#courtRow .court").forEach(
    (b) =>
      (b.onclick = () => {
        const ct = CTM[b.dataset.ct];
        if (!S.courts.includes(ct.id)) {
          if (b.dataset.ask) {
            if (S.coins >= ct.price) {
              S.coins -= ct.price;
              S.courts.push(ct.id);
              S.court = ct.id;
              save();
              SFX.coin();
              toast(ct.n + " sbloccato!");
              refreshWallets();
              renderCourts();
            } else {
              toast("Ti servono " + ct.price + " monete.");
              delete b.dataset.ask;
            }
          } else {
            b.dataset.ask = 1;
            toast("Tocca di nuovo per sbloccare a " + ct.price + " monete");
          }
          return;
        }
        SFX.click();
        S.court = ct.id;
        save();
        $$("#courtRow .court").forEach((x) =>
          x.classList.toggle("sel", x === b),
        );
      }),
  );
  requestAnimationFrame(() =>
    $$("#courtRow .court").forEach((b) =>
      courtPreview(b.querySelector("canvas"), CTM[b.dataset.ct]),
    ),
  );
}
function seg(el, label, vals, names, get, setv) {
  el.innerHTML =
    (label ? `<span>${label}</span>` : "") +
    vals
      .map(
        (v, i) =>
          `<button data-v="${i}" class="${get() === v ? "on" : ""}">${names[i]}</button>`,
      )
      .join("");
  el.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        setv(vals[+b.dataset.v]);
        save();
        seg(el, label, vals, names, get, setv);
      }),
  );
}
function renderSegs() {
  seg(
    $("#segPts"),
    "Fine",
    [7, 11, 15, 21, 0],
    ["7", "11", "15", "21", "3 min"],
    () => S.set.pts,
    (v) => (S.set.pts = v),
  );
  seg(
    $("#segDiff"),
    "CPU",
    [0, 1, 2],
    ["Facile", "Normale", "Difficile"],
    () => S.set.diff,
    (v) => (S.set.diff = v),
  );
}
$("#goMatch").onclick = () => {
  SFX.click();
  if (!S.courts.includes(S.court)) S.court = "lido";
  withTut(startMatch);
};
function withTut(fn) {
  if (S.tut) {
    fn();
    return;
  }
  const o = $("#tutAsk");
  o.classList.add("on");
  $("#askTut").onclick = () => {
    SFX.click();
    o.classList.remove("on");
    startTraining("tut");
  };
  $("#askSkip").onclick = () => {
    SFX.click();
    o.classList.remove("on");
    showTut(() => {
      S.tut = 1;
      save();
      fn();
    });
  };
}
let lastStart = null;
function beginMatch(ids, court, pts, diff, n, ranked) {
  lastStart = [ids, court, pts, diff, n, ranked];
  cgGame(true);
  if (typeof FR !== "undefined" && FR) frSetStatus("match");
  newMatch(
    "play",
    ids.map(charOf),
    ids.map(skinOf),
    court,
    pts,
    diff,
    n,
    ranked,
  );
  $("#trBar").hidden = true;
  show("game");
  lastLbl = "";
  lastMeter = -1;
  $("#pauseOv").classList.remove("on");
  $("#endOv").classList.remove("on");
  showPop(null);
  playMusic("match");
  SFX.whistle();
  bigTxt(
    ranked ? "RANKED" : court.n.toUpperCase(),
    ranked ? league(S.prof.rating)[2] : "#ffffff",
    1.6,
  );
}
function startMatch() {
  beginMatch(
    SEL.slots.slice(),
    CTM[S.court],
    S.set.pts,
    S.set.diff,
    SEL.n,
    false,
  );
}
function startRanked(f = "2v2") {
  if (!S.me) {
    toast("Per le Ranked serve il tuo giocatore: crealo adesso.");
    openCreate();
    return;
  }
  if (ON.state !== "on" || !ON.user || !ON.sb) {
    toast(
      "Le Ranked si giocano online contro altri giocatori: collegati a internet e riprova.",
    );
    return;
  }
  if (NET.st !== "idle" && NET.st !== "done") {
    toast("Prima esci dalla stanza");
    return;
  }
  /* 1v1: due giocatori veri, ognuno con un compagno CPU (stessa coda dell'Online 1v1); 2v2: solo giocatori veri */ withTut(
    () => {
      if (f === "1v1") {
        ONTAB = "1v1";
        quick1();
      } else quickR();
    },
  );
}
function showTut(cb) {
  const o = $("#tutOv");
  o.classList.add("on");
  const close = () => {
    SFX.click();
    o.classList.remove("on");
    o.onclick = null;
    cb && cb();
  };
  $("#tutOk").onclick = (e) => {
    e.stopPropagation();
    close();
  };
  o.onclick = (e) => {
    if (e.target === o) close();
  };
}
