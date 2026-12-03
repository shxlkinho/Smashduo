/* ============ BAULI (v2.0) ============
   Quattro bauli: Argento, Oro, Epico, Leggendario. Dentro ci sono monete, gemme e cosmetici (con rarità).
   Come si ottengono:
   - ogni 3 vittorie (online/ranked contano 1, contro i bot 0,5) arriva un baule: 68% Argento, 24% Oro, 7% Epico, 1% Leggendario;
   - un baule d'Argento gratis ogni giorno;
   - nel Negozio, scheda Bauli (Argento e Oro con le monete, Epico e Leggendario con le gemme).
   Apertura stile Brawl Stars / Clash Royale: il baule trema, a ogni tocco si apre di più, poi escono i premi uno alla volta.
   I cosmetici escono prima tra quelli che non hai; se li hai già tutti diventano monete. */
const CHT = {
  silver: {
    n: "Baule d'argento",
    b: "#c9d2e0",
    d: "#7d889d",
    l: "#f2f6fb",
    m: "#5a6478",
    glow: "#dfe8ff",
    taps: 1,
    coins: [40, 90],
    gems: [0, 0],
    rolls: [{ c: 80, r: 20 }],
    price: { c: 250 },
  },
  gold: {
    n: "Baule d'oro",
    b: "#ffcf3a",
    d: "#c98a00",
    l: "#fff3a8",
    m: "#8a5a00",
    glow: "#ffd84a",
    taps: 2,
    coins: [120, 200],
    gems: [2, 5],
    rolls: [
      { c: 50, r: 42, e: 8 },
      { c: 70, r: 30 },
    ],
    price: { c: 600 },
  },
  epic: {
    n: "Baule epico",
    b: "#9b4dff",
    d: "#5a1fb0",
    l: "#d6b8ff",
    m: "#ffd400",
    glow: "#c08cff",
    taps: 3,
    coins: [250, 350],
    gems: [8, 14],
    rolls: [{ e: 85, l: 15 }, { r: 100 }],
    price: { g: 80 },
  },
  legend: {
    n: "Baule leggendario",
    b: "#ff8a1f",
    d: "#b84a00",
    l: "#ffe08a",
    m: "#ff3fa4",
    glow: "#ffb020",
    taps: 3,
    coins: [500, 700],
    gems: [25, 40],
    rolls: [{ l: 100 }, { e: 100 }, { r: 100 }],
    price: { g: 200 },
  },
};
const CHORDER = ["silver", "gold", "epic", "legend"];
const DUPC = { c: 40, r: 100, e: 250, l: 600 };
S.chests = S.chests || [];
if (typeof S.chestPts !== "number") S.chestPts = 0;
/* ---------- disegno del baule in pixel art (40x34) ---------- */
function drawChest(cv, type, open = 0, shake = 0) {
  const T = CHT[type],
    W = 40,
    H = 34;
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d");
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, W, H);
  const px = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  const ox = Math.round(shake ? Math.sin(performance.now() / 30) * shake : 0);
  c.save();
  c.translate(ox, 0);
  /* ombra */ px(6, 31, 28, 2, "rgba(0,0,0,.35)");
  /* cassa */ px(5, 16, 30, 15, "#14141c");
  px(6, 17, 28, 13, T.b);
  px(6, 17, 28, 2, T.l);
  px(6, 27, 28, 3, T.d);
  for (const x of [13, 26]) px(x, 17, 1, 13, T.d);
  px(5, 20, 30, 2, T.m);
  px(5, 20, 30, 1, "#14141c");
  /* lucchetto */ if (open < 0.5) {
    px(17, 19, 6, 7, "#14141c");
    px(18, 20, 4, 5, T.m);
    px(19, 22, 2, 2, "#14141c");
  }
  /* coperchio */ const ly = Math.round(open * 9),
    lt = open;
  c.save();
  c.translate(20, 16 - ly);
  c.rotate(-lt * 0.5);
  c.translate(-20, -16);
  px(5, 6, 30, 11, "#14141c");
  px(6, 7, 28, 9, T.b);
  px(8, 5, 24, 2, "#14141c");
  px(9, 6, 22, 1, T.l);
  px(6, 7, 28, 2, T.l);
  px(6, 14, 28, 2, T.d);
  for (const x of [13, 26]) px(x, 7, 1, 9, T.d);
  px(5, 12, 30, 2, T.m);
  if (type === "legend" || type === "epic") {
    px(19, 8, 2, 2, type === "legend" ? "#2ff3ff" : "#ffd400");
    px(10, 9, 1, 1, "#fff");
    px(29, 9, 1, 1, "#fff");
  }
  c.restore();
  /* luce dall'interno */ if (open > 0.5) {
    c.globalAlpha = Math.min(1, (open - 0.5) * 2);
    px(7, 14, 26, 3, T.glow);
    px(10, 8, 20, 6, "rgba(255,255,255,.35)");
    c.globalAlpha = 1;
  }
  c.restore();
}
/* ---------- premi ---------- */
function chestRoll(type) {
  const T = CHT[type],
    rew = [];
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  rew.push({ kind: "coins", n: ri(T.coins[0], T.coins[1]) });
  if (T.gems[1]) rew.push({ kind: "gems", n: ri(T.gems[0], T.gems[1]) });
  const taken = new Set();
  for (const tab of T.rolls) {
    let x = Math.random() * 100,
      r = "c";
    for (const k of ["c", "r", "e", "l"]) {
      if (tab[k] == null) continue;
      if (x < tab[k]) {
        r = k;
        break;
      }
      x -= tab[k];
    }
    const pool = chestPool(r).filter(
      ([k, o]) => !S.own[ownKey(k, o.v)] && !taken.has(k + ":" + o.v),
    );
    if (pool.length) {
      const [k, o] = pool[Math.floor(Math.random() * pool.length)];
      taken.add(k + ":" + o.v);
      rew.push({ kind: "cos", k, o, r });
    } else rew.push({ kind: "dup", r, n: DUPC[r] });
  }
  return rew;
}
function chestGive(rew) {
  for (const x of rew) {
    if (x.kind === "coins" || x.kind === "dup") S.coins += x.n;
    else if (x.kind === "gems") S.gems += x.n;
    else if (x.kind === "cos") S.own[ownKey(x.k, x.o.v)] = 1;
  }
  save();
  refreshWallets();
}
/* anteprima del cosmetico addosso al tuo giocatore */
function cosPreview(k, v) {
  try {
    const m = Object.assign({}, DEFME, S.me || {}, { [k]: v });
    if (k === "acc" && v !== "none" && (!m.accC || m.accC === m.hair))
      m.accC = "#ffffff";
    const ch = buildMe(m),
      sp = sprite(ch, ch.skins[0], "idle", 0);
    const cv = document.createElement("canvas");
    cv.width = SW * 6;
    cv.height = SH * 6;
    const c = cv.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.drawImage(sp, 0, 0, cv.width, cv.height);
    return cv.toDataURL();
  } catch (e) {
    return "";
  }
}
const CUSTN = (k) =>
  ({
    hs: "Taglio",
    hair: "Colore capelli",
    shirt: "Maglia",
    shorts: "Pantaloncini",
    acc: "Accessorio",
    chest: "Petto",
    fit: "Completo",
    accC: "Colore accessorio",
    pose: "Posa",
    trim: "Dettagli",
  })[k] || "Cosmetico";
/* ---------- guadagnare bauli ---------- */
function chestAdd(type, why) {
  if (S.chests.length >= 8) {
    S.coins +=
      DUPC[
        type === "silver"
          ? "c"
          : type === "gold"
            ? "r"
            : type === "epic"
              ? "e"
              : "l"
      ];
    toast("Bauli pieni: convertito in monete");
    return;
  }
  S.chests.push(type);
  save();
  chestBadge();
  if (why) toast(why + ": " + CHT[type].n + "!");
}
function chestRandomType() {
  const x = Math.random() * 100;
  return x < 68 ? "silver" : x < 92 ? "gold" : x < 99 ? "epic" : "legend";
}
/* chiamata a fine partita: ritorna il testo da mostrare nel riepilogo */
function chestAfterMatch(win, online) {
  if (!win) return "";
  S.chestPts += online ? 1 : 0.5;
  if (S.chestPts >= 3) {
    S.chestPts -= 3;
    const t = chestRandomType();
    chestAdd(t);
    return (
      ' · <b class="chestWin" style="color:' +
      CHT[t].glow +
      '">' +
      CHT[t].n +
      " ottenuto!</b>"
    );
  }
  return (
    " <span>· Baule: " + Math.round(S.chestPts * 10) / 10 + "/3 vittorie</span>"
  );
}
function chestDailyOk() {
  return S.chestDay !== new Date().toISOString().slice(0, 10);
}
function chestBadge() {
  const e = $("#lChestN");
  if (!e) return;
  const n = S.chests.length + (chestDailyOk() ? 1 : 0);
  e.textContent = n;
  e.style.display = n ? "" : "none";
}
/* ---------- schermata bauli ---------- */
function openChests() {
  renderChests();
  $("#chestOv").classList.add("on");
}
function renderChests() {
  const box = $("#chestInv");
  const cnt = {};
  S.chests.forEach((t) => (cnt[t] = (cnt[t] || 0) + 1));
  let h = "";
  if (chestDailyOk())
    h += `<button class="chSlot daily" data-daily="1"><canvas class="px" data-ch="silver"></canvas><b>Baule gratis</b><small>Ogni giorno</small></button>`;
  CHORDER.forEach((t) => {
    if (cnt[t])
      h += `<button class="chSlot ${t}" data-t="${t}"><canvas class="px" data-ch="${t}"></canvas><b>${CHT[t].n}</b><small>× ${cnt[t]}</small></button>`;
  });
  if (!h)
    h =
      '<p class="chEmpty">Nessun baule da aprire. Vinci 3 partite o comprane uno qui sotto.</p>';
  box.innerHTML = h;
  $("#chestProg").style.width = Math.min(100, (S.chestPts / 3) * 100) + "%";
  $("#chestProgT").textContent =
    Math.round(S.chestPts * 10) / 10 + " / 3 vittorie per il prossimo baule";
  $("#chestShop").innerHTML = CHORDER.map((t) => {
    const P = CHT[t].price;
    return `<button class="chBuy ${t}" data-buy="${t}"><canvas class="px" data-ch="${t}"></canvas><span><b>${CHT[t].n}</b><small>${chestOdds(t)}</small></span><em>${P.c ? COIN + P.c : GEM + P.g}</em></button>`;
  }).join("");
  $$("#chestOv canvas[data-ch]").forEach((cv) => drawChest(cv, cv.dataset.ch));
  $$("#chestInv .chSlot").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        if (b.dataset.daily) {
          S.chestDay = new Date().toISOString().slice(0, 10);
          save();
          chestOpen("silver");
        } else {
          const i = S.chests.indexOf(b.dataset.t);
          if (i < 0) return;
          S.chests.splice(i, 1);
          save();
          chestOpen(b.dataset.t);
        }
        chestBadge();
      }),
  );
  $$("#chestShop .chBuy").forEach(
    (b) =>
      (b.onclick = () => {
        const t = b.dataset.buy,
          P = CHT[t].price;
        if (!b.dataset.ask) {
          $$("#chestShop .chBuy").forEach((x) => delete x.dataset.ask);
          b.dataset.ask = 1;
          b.querySelector("em").textContent = "Conferma";
          SFX.click();
          return;
        }
        if (P.c && S.coins < P.c) {
          toast("Monete insufficienti: gioca per guadagnarne.");
          renderChests();
          return;
        }
        if (P.g && S.gems < P.g) {
          toast("Gemme insufficienti.");
          renderChests();
          return;
        }
        if (P.c) S.coins -= P.c;
        else S.gems -= P.g;
        save();
        refreshWallets();
        SFX.coin();
        chestOpen(t);
      }),
  );
}
function chestOdds(t) {
  return {
    silver: "Monete + 1 cosmetico (comune o raro)",
    gold: "Monete, gemme + 2 cosmetici (fino a epico)",
    epic: "Gemme + 1 epico o leggendario + 1 raro",
    legend: "Tante gemme + 1 leggendario, 1 epico e 1 raro",
  }[t];
}
/* ---------- apertura ---------- */
let CHO = null;
function chestOpen(type) {
  const rew = chestRoll(type);
  chestGive(rew);
  CHO = { type, rew, taps: 0, i: -1, open: 0, t0: performance.now() };
  const ov = $("#chestOpenOv");
  ov.className = "ov on chop " + type;
  ov.style.setProperty("--glow", CHT[type].glow);
  $("#choTitle").textContent = CHT[type].n;
  $("#choHint").textContent = "Tocca per aprire";
  $("#choCard").innerHTML = "";
  $("#choCard").className = "choCard";
  $("#choSum").innerHTML = "";
  $("#choBtns").hidden = true;
  $("#choStage").hidden = false;
  SFX.click();
  choLoop();
}
function choLoop() {
  if (!CHO) return;
  const cv = $("#choCv");
  const T = CHT[CHO.type];
  const target = CHO.i >= 0 ? 1 : (CHO.taps / (T.taps + 1)) * 0.6;
  CHO.open += (target - CHO.open) * 0.18;
  const sh =
    CHO.i < 0
      ? (1.2 + CHO.taps * 1.3) * (0.5 + 0.5 * Math.sin(performance.now() / 90))
      : 0;
  drawChest(cv, CHO.type, CHO.open, sh);
  requestAnimationFrame(choLoop);
}
function choTap() {
  if (!CHO) return;
  const T = CHT[CHO.type];
  if (CHO.i < 0) {
    CHO.taps++;
    SFX.click();
    vib(15);
    if (CHO.taps <= T.taps) {
      $("#choHint").textContent =
        CHO.taps < T.taps ? "Ancora!" : "Ultimo tocco!";
      return;
    }
    CHO.i = 0;
    SFX.super();
    vib(50);
    $("#chestOpenOv").classList.add("burst");
    setTimeout(() => choShow(), 380);
    return;
  }
  if (CHO.i < CHO.rew.length - 1) {
    CHO.i++;
    choShow();
    return;
  }
  if (CHO.i === CHO.rew.length - 1) {
    CHO.i++;
    choSummary();
  }
}
function choItemHTML(x, big) {
  const R = x.r ? RAR[x.r] : null;
  if (x.kind === "coins")
    return `<div class="chItem coins"><div class="chIc">${COIN}</div><b>+${x.n}</b><small>Monete</small></div>`;
  if (x.kind === "gems")
    return `<div class="chItem gems"><div class="chIc">${GEM}</div><b>+${x.n}</b><small>Gemme</small></div>`;
  if (x.kind === "dup")
    return `<div class="chItem dup" style="--rc:${R.col}"><div class="chIc">${COIN}</div><b>+${x.n}</b><small>Doppione ${R.n.toLowerCase()} → monete</small></div>`;
  return `<div class="chItem cos" style="--rc:${R.col}"><span class="chR">${R.n}</span><img class="px" alt="" src="${cosPreview(x.k, x.o.v)}"><b>${x.o.n || CUSTN(x.k)}</b><small>${CUSTN(x.k)} · <i>NUOVO!</i></small>${big && S.me ? `<button class="btn sm" data-wear="${x.k}|${x.o.v}">Indossa</button>` : ""}</div>`;
}
function choShow() {
  const x = CHO.rew[CHO.i],
    card = $("#choCard");
  card.className = "choCard";
  void card.offsetWidth;
  card.className = "choCard in " + (x.r || x.kind);
  card.innerHTML = choItemHTML(x, true);
  $("#choHint").textContent =
    `${CHO.i + 1} / ${CHO.rew.length} · tocca per continuare`;
  if (x.r === "l" || x.r === "e") {
    SFX.super();
    vib(40);
  } else SFX.coin();
  choWear();
}
function choSummary() {
  $("#choStage").hidden = true;
  $("#choHint").textContent = "";
  $("#choSum").innerHTML = CHO.rew.map((x) => choItemHTML(x, false)).join("");
  $("#choBtns").hidden = false;
  $("#chestOpenOv").classList.remove("burst");
}
function choWear() {
  $$("#choCard [data-wear]").forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        const [k, v] = b.dataset.wear.split("|");
        S.me[k] = v;
        save();
        Object.keys(SPR).forEach((q) => {
          if (q.startsWith("me")) delete SPR[q];
        });
        SFX.coin();
        toast("Indossato!");
        b.disabled = true;
        b.textContent = "Indossato";
        if (typeof lobbyRefresh === "function") lobbyRefresh();
      }),
  );
}
$("#chestOpenOv").addEventListener("click", (e) => {
  if (e.target.closest("#choBtns")) return;
  choTap();
});
$("#choOk").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  CHO = null;
  $("#chestOpenOv").className = "ov";
  renderChests();
};
$("#choCreate").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  CHO = null;
  $("#chestOpenOv").className = "ov";
  $("#chestOv").classList.remove("on");
  openCreate();
};
$("#chestClose").onclick = () => {
  SFX.click();
  $("#chestOv").classList.remove("on");
};
$("#lChest").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  openChests();
};
/* negozio: scheda Bauli */
{
  const _rs = renderShop;
  renderShop = function () {
    if (shopTab !== "bauli") return _rs();
    $$("#shopTabs button").forEach((b) =>
      b.classList.toggle("on", b.dataset.t === shopTab),
    );
    $("#shopRow").innerHTML = CHORDER.map((t) => {
      const P = CHT[t].price;
      return `<div class="item pack chShopIt ${t}"><canvas class="px" data-ch="${t}"></canvas><b>${CHT[t].n}</b><small>${chestOdds(t)}</small><button class="buy" data-chb="${t}">${P.c ? COIN + P.c : GEM + P.g}</button></div>`;
    }).join("");
    $$("#shopRow canvas[data-ch]").forEach((cv) =>
      drawChest(cv, cv.dataset.ch),
    );
    $$("#shopRow .buy[data-chb]").forEach(
      (b) =>
        (b.onclick = () => {
          const t = b.dataset.chb,
            P = CHT[t].price;
          if (!b.dataset.ask) {
            b.dataset.ask = 1;
            b.textContent = "Conferma";
            SFX.click();
            return;
          }
          if (P.c && S.coins < P.c) {
            toast("Monete insufficienti: gioca per guadagnarne.");
            renderShop();
            return;
          }
          if (P.g && S.gems < P.g) {
            toast("Gemme insufficienti.");
            renderShop();
            return;
          }
          if (P.c) S.coins -= P.c;
          else S.gems -= P.g;
          save();
          refreshWallets();
          SFX.coin();
          renderShop();
          chestOpen(t);
        }),
    );
  };
}
setTimeout(chestBadge, 500);
