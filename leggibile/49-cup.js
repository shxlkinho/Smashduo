/* ============ TORNEO DELLA SPIAGGIA (v2.1) ============
   Modalità offline nuova: tabellone a 8 squadre, tre turni contro bot sempre più forti.
   - Quarti: a 7 punti, CPU facile · Semifinale: a 9 punti, CPU media · Finale: a 11 punti, CPU difficile, campo Olimpiadi.
   - Le altre partite del tabellone si giocano da sole (risultati simulati) e il tabellone si aggiorna dopo ogni turno.
   - Perdi una partita = fuori. Vinci la finale = Coppa: 500 monete, 30 gemme, un baule d'oro e (la prima volta)
     il petto "Coppa del Torneo", che non si compra.
   Il torneo in corso resta salvato (S.cup): se esci al menu lo riprendi da dove eri. */
LMODES.torneo = { n: "Torneo", art: "cup", f: ["2v2"] };
const CUP_NAMES = [
  "Squali di Lomé",
  "Gabbiani Rossi",
  "Tsunami",
  "Cocco Bello",
  "Re della Sabbia",
  "Delfini Blu",
  "Vulcani",
  "Palme d'Oro",
  "Onde Anomale",
  "Granchi Matti",
  "Tiki Boys",
  "Sole Nero",
];
const CUP_COL = [
  "#ff3d5a",
  "#2fb8ff",
  "#3ddc84",
  "#ffd400",
  "#b25cff",
  "#ff8a1f",
  "#ff9ad5",
  "#7fe7ff",
  "#e8e8e8",
  "#ff6f61",
  "#14d1c6",
  "#c9a46a",
];
const CUP_R = [
  { n: "Quarti di finale", pts: 7, diff: 0 },
  { n: "Semifinale", pts: 9, diff: 1 },
  { n: "Finale", pts: 11, diff: 2 },
];
let CUP = null;
function cupNew() {
  const pool = CUP_NAMES.map((n, i) => ({ n, c: CUP_COL[i] }))
    .sort(() => Math.random() - 0.5)
    .slice(0, 7);
  const me = {
    n: (S.me && S.me.name ? S.me.name : "Tu") + " & CPU",
    c: "#ffffff",
    me: 1,
  };
  const teams = [me, ...pool];
  return {
    r: 0,
    teams,
    res: [[], [], []],
    alive: true,
    won: false,
    seed: Date.now(),
  };
}
/* squadre ancora in gioco a inizio turno r: indici in coppie [a,b] */
function cupPairs(c, r) {
  let cur = [0, 1, 2, 3, 4, 5, 6, 7];
  for (let k = 0; k < r; k++) {
    const nx = [];
    for (let i = 0; i < cur.length; i += 2) {
      const m = c.res[k][i / 2];
      nx.push(m ? m.w : cur[i]);
    }
    cur = nx;
  }
  const out = [];
  for (let i = 0; i < cur.length; i += 2) out.push([cur[i], cur[i + 1]]);
  return out;
}
function cupSimScore(pts) {
  const a = pts + Math.floor(Math.random() * 3),
    b = Math.max(0, a - 2 - Math.floor(Math.random() * 6));
  return [a, b];
}
function cupOpen() {
  if (needMe()) return;
  CUP = S.cup && S.cup.alive && !S.cup.won ? S.cup : cupNew();
  S.cup = CUP;
  save();
  cupRender();
  $("#cupOv").classList.add("on");
}
function cupRender() {
  const c = CUP,
    box = $("#cupBr");
  const col = (r) => {
    const prs = cupPairs(c, r);
    return `<div class="cupCol"><h4>${CUP_R[r].n}</h4>${prs
      .map((p, i) => {
        const m = c.res[r][i];
        const row = (t) => {
          const T = c.teams[t];
          const sc = m ? (m.w === t ? m.s[0] : m.s[1]) : "";
          const lose = m && m.w !== t;
          return `<div class="cupT${T.me ? " me" : ""}${lose ? " out" : ""}"><i style="background:${T.c}"></i><span>${T.n}</span><b>${sc}</b></div>`;
        };
        return `<div class="cupM${p.includes(0) && r === c.r && c.alive && !c.won ? " next" : ""}">${row(p[0])}${row(p[1])}</div>`;
      })
      .join("")}</div>`;
  };
  let champ = "";
  if (c.res[2][0]) {
    const T = c.teams[c.res[2][0].w];
    champ = `<div class="cupCol champ"><h4>Campioni</h4><div class="cupTrophy"></div><div class="cupT${T.me ? " me" : ""}"><i style="background:${T.c}"></i><span>${T.n}</span></div></div>`;
  }
  box.innerHTML = col(0) + col(1) + col(2) + champ;
  const tr = box.querySelector(".cupTrophy");
  if (tr) {
    const cv = document.createElement("canvas");
    cv.className = "px";
    drawTrophy(cv, 40);
    tr.appendChild(cv);
  }
  const msg = $("#cupMsg"),
    go = $("#cupGo");
  if (c.won) {
    msg.textContent = "Hai vinto il Torneo della Spiaggia!";
    go.textContent = "Nuovo torneo";
  } else if (!c.alive) {
    msg.textContent =
      "Eliminato in " + CUP_R[c.r].n.toLowerCase() + ". Riprova!";
    go.textContent = "Nuovo torneo";
  } else {
    const R = CUP_R[c.r];
    msg.textContent = `Prossima: ${R.n} · a ${R.pts} punti · CPU ${["facile", "media", "difficile"][R.diff]}`;
    go.textContent = c.r === 2 ? "Gioca la finale" : "Gioca";
  }
}
function cupPlay() {
  const c = CUP;
  if (!c) return;
  if (c.won || !c.alive) {
    CUP = S.cup = cupNew();
    save();
    cupRender();
    return;
  }
  const R = CUP_R[c.r];
  $("#cupOv").classList.remove("on");
  SEL.n = 2;
  S.mode = 2;
  const ids = botSlots(2);
  const court =
    c.r === 2 ? CTM.olimpia : COURTS[Math.floor(Math.random() * COURTS.length)];
  CUP.playing = true;
  _beginMatch(ids, court, R.pts, R.diff, 2, false);
  GM.cupR = c.r;
  bigTxt(R.n.toUpperCase(), "#ffd400", 1.8);
}
/* fine partita: aggiorno il tabellone e il riquadro di fine partita */
const _endMatch = endMatch;
endMatch = function () {
  const inCup = GM.cupR != null && CUP && CUP.playing && !GM.net && !GM.ranked;
  _endMatch();
  if (!inCup) return;
  const c = CUP,
    r = GM.cupR;
  c.playing = false;
  GM.cupR = null;
  const A = GM.teams[GM.meT || 0],
    B = GM.teams[1 - (GM.meT || 0)],
    win = A.score > B.score;
  const prs = cupPairs(c, r);
  prs.forEach((p, i) => {
    if (p.includes(0)) {
      const opp = p[0] === 0 ? p[1] : p[0];
      c.res[r][i] = {
        w: win ? 0 : opp,
        s: win ? [A.score, B.score] : [B.score, A.score],
      };
    } else {
      const w = Math.random() < 0.5 ? p[0] : p[1];
      c.res[r][i] = { w, s: cupSimScore(CUP_R[r].pts) };
    }
  });
  let extra = "";
  if (!win) {
    c.alive = false;
    $("#endTitle").textContent = "Eliminato";
    extra = "Torneo finito in " + CUP_R[r].n.toLowerCase();
  } else if (r === 2) {
    c.won = true;
    S.cupW = (S.cupW | 0) + 1;
    S.coins += 500;
    S.gems += 30;
    if (typeof chestAdd === "function") chestAdd("gold");
    const first = !S.own["chest:cup"];
    S.own["chest:cup"] = 1;
    $("#endTitle").textContent = "Campioni!";
    extra = `Coppa vinta! ${COIN}+500 · +30 gemme · baule d'oro${first ? ' · nuovo petto "Coppa del Torneo"' : ""}`;
    setTimeout(() => {
      try {
        SFX.super();
      } catch (e) {}
    }, 900);
  } else {
    c.r++;
    $("#endTitle").textContent = "Passi il turno!";
    extra = "Prossima: " + CUP_R[c.r].n;
  }
  S.cup = c;
  save();
  refreshWallets();
  $("#endReward").insertAdjacentHTML(
    "afterbegin",
    `<b class="cupEnd">🏆 ${extra}</b><br>`,
  );
  $("#againBtn").textContent = "Tabellone";
  CUP.await = true;
};
/* "Tabellone" dal riquadro di fine partita: endAgain rilancia beginMatch(...lastStart), lo intercetto */
const _beginMatch = beginMatch;
beginMatch = function (...a) {
  if (CUP && CUP.await) {
    CUP.await = false;
    $("#endOv").classList.remove("on");
    toMenu();
    setTimeout(() => {
      cupRender();
      $("#cupOv").classList.add("on");
    }, 120);
    return;
  }
  return _beginMatch.apply(this, a);
};
const _toMenu = toMenu;
toMenu = function () {
  if (CUP) {
    CUP.await = false;
    CUP.playing = false;
  }
  if (typeof GM !== "undefined") GM.cupR = null;
  return _toMenu.apply(this, arguments);
};
/* coppa in pixel art (anche per il disegno della modalità) */
function drawTrophy(cv, h) {
  const w = Math.round(h * 0.8);
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d");
  c.imageSmoothingEnabled = false;
  const s = h / 40,
    P = (x, y, ww, hh, col) => {
      c.fillStyle = col;
      c.fillRect(
        Math.round(x * s),
        Math.round(y * s),
        Math.ceil(ww * s),
        Math.ceil(hh * s),
      );
    };
  P(6, 4, 20, 3, "#ffd400");
  P(7, 7, 18, 10, "#ffcf3a");
  P(9, 17, 14, 3, "#e0a800");
  P(13, 20, 6, 6, "#c98a00");
  P(9, 26, 14, 3, "#ffd400");
  P(7, 29, 18, 5, "#7a4a1a");
  P(9, 31, 14, 1, "#ffd400");
  P(2, 6, 4, 2, "#ffcf3a");
  P(2, 8, 2, 6, "#ffcf3a");
  P(4, 13, 3, 2, "#ffcf3a");
  P(26, 6, 4, 2, "#ffcf3a");
  P(28, 8, 2, 6, "#ffcf3a");
  P(25, 13, 3, 2, "#ffcf3a");
  P(10, 8, 3, 7, "#fff3a8");
  P(14, 9, 5, 5, "#ffffff");
  P(15, 10, 3, 3, "#2fb8ff");
}
const _modeArt = modeArt;
modeArt = function (cvs) {
  if (cvs.dataset.art !== "cup") return _modeArt(cvs);
  const r = { width: cvs.offsetWidth, height: cvs.offsetHeight };
  const h = 72,
    w = Math.max(60, Math.round(h * (r.width / Math.max(1, r.height))));
  cvs.width = w;
  cvs.height = h;
  const c = cvs.getContext("2d");
  c.imageSmoothingEnabled = false;
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#ff7a1a");
  g.addColorStop(0.55, "#ff3fa4");
  g.addColorStop(1, "#3a1f5c");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#ffd400";
  c.beginPath();
  c.arc(w * 0.78, h * 0.62, 14, 0, 7);
  c.fill();
  c.fillStyle = "#1a1030";
  c.fillRect(0, h - 12, w, 12);
  for (let x = 0; x < w; x += 6) {
    c.fillStyle = "#2a1a48";
    c.fillRect(x, h - 12, 3, 1);
  }
  for (let i = 0; i < 14; i++) {
    c.fillStyle = "rgba(255,255,255,.8)";
    c.fillRect((i * 37) % w, (i * 13) % 28, 1, 1);
  }
  const t = document.createElement("canvas");
  drawTrophy(t, 44);
  c.drawImage(t, Math.round(w / 2 - t.width / 2), h - t.height - 6);
  const a = CHM.kossi,
    b = CHM.zuri;
  try {
    c.drawImage(
      sprite(a, a.skins[0], "cheer", 0),
      Math.round(w / 2) - 48,
      h - SH - 8,
    );
    c.drawImage(
      sprite(b, b.skins[0], "cheer", 1, true),
      Math.round(w / 2) + 26,
      h - SH - 8,
    );
  } catch (e) {}
};
/* overlay del tabellone */
$("#cupClose").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  $("#cupOv").classList.remove("on");
};
$("#cupGo").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  cupPlay();
};
const _cupRender0 = cupRender;
cupRender = function () {
  _cupRender0();
  $("#cupWins").textContent = S.cupW ? "Coppe vinte: " + S.cupW : "";
};
/* ---- Stagione 2: al primo avvio do i premi S1 raggiunti e non presi, poi azzero il Pass ---- */
(() => {
  if ((S.pass.s | 0) >= SEASON) return;
  const lv = Math.min(
    PASS_S1.length,
    1 + Math.floor((S.pass.xp || 0) / PASSXP),
  );
  let n = 0;
  for (let i = 0; i < lv; i++) {
    [
      ["f", 0],
      ["p", 1],
    ].forEach(([tr, k]) => {
      if (tr === "p" && !S.pass.prem) return;
      if (S.pass.cl[i + 1 + tr]) return;
      const r = PASS_S1[i][k];
      if (r.c) S.coins += r.c;
      if (r.g) S.gems += r.g;
      if (r.own) S.own[r.own] = 1;
      n++;
    });
  }
  const had = (S.pass.xp | 0) > 0;
  S.pass = { xp: 0, prem: 0, cl: {}, s: SEASON };
  save();
  if (had)
    setTimeout(
      () =>
        toast(
          n
            ? `Stagione 2 iniziata! ${n} premi della Stagione 1 aggiunti in automatico`
            : "Stagione 2 · Onda Tropicale iniziata!",
        ),
      2500,
    );
})();
