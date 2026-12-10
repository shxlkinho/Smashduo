/* ============ LOBBY (stile Fortnite) ============
   Schermata principale: il tuo personaggio al centro e i compagni accanto, in basso a sinistra la modalità scelta,
   in basso a destra PRONTO. Trascinando dal basso verso l'alto si apre il menu delle modalità (online, ranked,
   partita libera, allenamento) con il formato 1v1 / 2v2 / 3v3; scelta una, si torna qui.
   Sfondo in pixel art disegnato a bassa risoluzione: cielo al tramonto, mare, palme e una partitella con la palla
   che fa la "colombella" da un campo all'altro. Se non tocchi niente per un po', il cielo passa da tramonto a notte,
   alba e giorno, a intervalli fissi. Tutto è solo grafica: non tocca la logica della partita. */
const LMODES = {
  online: { n: "Free Match", art: "online", f: ["1v1", "2v2"] },
  ranked: { n: "Ranked", art: "ranked", f: ["1v1", "2v2"] },
  libera: { n: "Free Match", art: "play", f: ["2v2", "3v3"] },
  train: { n: "Allenamento", art: "train", f: ["solo"] },
};
const FMTN = {
  "1v1": "1 VS 1",
  "2v2": "2 VS 2",
  "3v3": "3 VS 3",
  solo: "DA SOLO",
};
const LIDLE = 10000,
  LHOLD = 14,
  LTRANS = 7;
/* momenti del giorno: colori del cielo (dall'alto all'orizzonte), mare, sabbia, palme, sole/luna, stelle */
const LSKY = [
  {
    n: "Tramonto",
    sky: [
      "#24124a",
      "#3c1a60",
      "#6a2270",
      "#a8306a",
      "#dc4a5e",
      "#ff7e4a",
      "#ffb058",
    ],
    sea: ["#1f6fa8", "#2b82b8"],
    hi: "#ffc879",
    sand: ["#e9c47e", "#d9b06a"],
    trunk: "#3a2236",
    leaf: "#2a1834",
    court: "#f2d79a",
    sun: { y: 0.5, c: "#ffd06a" },
    moon: 1.3,
    st: 0.55,
    cloud: "#ff9a7a",
    tint: "rgba(255,120,80,.07)",
  },
  {
    n: "Notte",
    sky: [
      "#03040f",
      "#070a1e",
      "#0b1230",
      "#101a40",
      "#16234e",
      "#1c2c5c",
      "#233669",
    ],
    sea: ["#0a1530", "#122452"],
    hi: "#c8d8ff",
    sand: ["#5d5f80", "#505270"],
    trunk: "#090b18",
    leaf: "#070914",
    court: "#7a7c98",
    sun: { y: 1.3, c: "#ffd06a" },
    moon: 0.2,
    st: 1,
    cloud: "#2a3560",
    tint: "rgba(30,50,130,.22)",
  },
  {
    n: "Alba",
    sky: [
      "#27346e",
      "#3e4688",
      "#6c5a9e",
      "#b276b0",
      "#ec9cb2",
      "#ffc29a",
      "#ffe0a4",
    ],
    sea: ["#3b68a6", "#6a98c8"],
    hi: "#ffe6c0",
    sand: ["#efd29a", "#e0c08a"],
    trunk: "#4a3048",
    "leaf:": 0,
    leaf: "#3a2a48",
    court: "#f6deaa",
    sun: { y: 0.53, c: "#fff0b8" },
    moon: 1.3,
    st: 0.12,
    cloud: "#ffd2d2",
    tint: "rgba(255,190,210,.06)",
  },
  {
    n: "Giorno",
    sky: [
      "#2f8fe0",
      "#3f9fe8",
      "#56aff0",
      "#74c0f4",
      "#96d2f7",
      "#b8e2fa",
      "#d8f0fc",
    ],
    sea: ["#1f8ed8", "#3aa9ee"],
    hi: "#ffffff",
    sand: ["#f0d59a", "#e6c98a"],
    trunk: "#7a5532",
    leaf: "#2f9e5a",
    court: "#f6e0a8",
    sun: { y: 0.12, c: "#fff6c0" },
    moon: 1.3,
    st: 0,
    cloud: "#ffffff",
    tint: "",
  },
];
var LB = {
  on: false,
  t: 0,
  last: 0,
  act: performance.now(),
  phaseT: 0,
  emote: null,
  sheet: false,
  buf: null,
  bx: null,
  k: 2,
  BW: 0,
  BH: 0,
  mm: null,
  palms: null,
  stars: null,
  clouds: null,
  slots: [],
  fid: {},
};
/* ---------- colori ---------- */
const hx = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mixC = (a, b, k) => {
  const A = hx(a),
    B = hx(b);
  return (
    "#" +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * k)
        .toString(16)
        .padStart(2, "0"),
    ).join("")
  );
};
function skyNow() {
  const per = LHOLD + LTRANS,
    i = Math.floor(LB.phaseT / per) % LSKY.length,
    loc = LB.phaseT % per;
  let k = loc < LHOLD ? 0 : (loc - LHOLD) / LTRANS;
  k = k * k * (3 - 2 * k);
  const A = LSKY[i],
    B = LSKY[(i + 1) % LSKY.length];
  const m = (x, y) => mixC(x, y, k);
  return {
    i,
    k,
    sky: A.sky.map((c, j) => m(c, B.sky[j])),
    sea: A.sea.map((c, j) => m(c, B.sea[j])),
    hi: m(A.hi, B.hi),
    sand: A.sand.map((c, j) => m(c, B.sand[j])),
    trunk: m(A.trunk, B.trunk),
    leaf: m(A.leaf, B.leaf),
    court: m(A.court, B.court),
    sunY: lerp(A.sun.y, B.sun.y, k),
    sunC: m(A.sun.c, B.sun.c),
    moon: lerp(A.moon, B.moon, k),
    st: lerp(A.st, B.st, k),
    cloud: m(A.cloud, B.cloud),
    tintA: A.tint,
    tintB: B.tint,
    name: k < 0.5 ? A.n : B.n,
  };
}
/* ---------- chi c'è nella lobby ---------- */
function lobbyMode() {
  if (
    typeof PT !== "undefined" &&
    PT.id &&
    !PT.lead &&
    PT.mode &&
    LMODES[PT.mode.m]
  )
    return PT.mode;
  const L = S.lobby || (S.lobby = { m: "online", f: "1v1" });
  if (!LMODES[L.m]) L.m = "online";
  if (!LMODES[L.m].f.includes(L.f)) L.f = LMODES[L.m].f[0];
  return L;
}
function lobbyMe() {
  const L = S.lobby || {};
  if (L.m === "libera" && SEL.slots[0] && (SEL.slots[0] === "me" || !S.me)) {
    const id = SEL.slots[0];
    return { ch: charOf(id), sk: skinOf(id), id };
  }
  if (S.me) {
    const c = myChar();
    return { ch: c, sk: c.skins[0], id: "me" };
  }
  const id =
    S.last && S.last[0] && S.last[0] !== "me" && CHM[S.last[0]]
      ? S.last[0]
      : "kossi";
  return { ch: CHM[id], sk: skinOf(id), id };
}
function lobbySlots() {
  const L = lobbyMode(),
    me = lobbyMe(),
    out = [{ kind: "me", ...me }];
  /* gruppo di amici: tutti accanto a te, il capogruppo con la corona */
  if (typeof inParty === "function" && inParty()) {
    PT.members.forEach((x) => {
      if (x.uid === myUid() || !x.card) return;
      const [ch, sk] = cardChar(x.card.c, "pt" + x.uid.slice(0, 6));
      out.push({ kind: "mate", ch, sk, nick: x.nick, lead: x.uid === PT.id });
    });
    if (PT.lead && L.m === "online" && out.length < 4)
      out.push({ kind: "add" });
    return out.slice(0, 4);
  }
  if (L.m === "libera") {
    const n = L.f === "3v3" ? 3 : 2;
    if (SEL.n !== n || SEL.slots.length !== n * 2 || SEL.slots[0] !== "me") {
      SEL.n = n;
      S.mode = n;
      SEL.slots = botSlots(n);
    }
    for (let i = 1; i < n; i++) {
      const id = SEL.slots[i];
      out.push({ kind: "cpu", ch: charOf(id), sk: skinOf(id), id, si: i });
    }
  } else if (L.m === "online" && L.f === "2v2") out.push({ kind: "add" });
  else if (L.m === "ranked") {
    const id = CH[Math.floor(Date.now() / 86400000) % CH.length].id;
    out.push({ kind: "mystery", ch: CHM[id], sk: CHM[id].skins[0] });
  }
  return out;
}
/* posizioni sullo schermo (px dell'app): io al centro, i compagni ai lati un po' più indietro */
function slotPos(n, i) {
  if (n === 4)
    return [
      { x: W * 0.5, foot: H * 0.87, sc: 1, face: 1 },
      { x: W * 0.35, foot: H * 0.83, sc: 0.88, face: 1 },
      { x: W * 0.65, foot: H * 0.83, sc: 0.88, face: -1 },
      { x: W * 0.22, foot: H * 0.79, sc: 0.78, face: 1 },
    ][i];
  if (n === 1) return { x: W * 0.5, foot: H * 0.87, sc: 1, face: 1 };
  if (n === 2)
    return i === 0
      ? { x: W * 0.44, foot: H * 0.87, sc: 1, face: 1 }
      : { x: W * 0.6, foot: H * 0.83, sc: 0.9, face: -1 };
  return i === 0
    ? { x: W * 0.5, foot: H * 0.87, sc: 1, face: 1 }
    : i === 1
      ? { x: W * 0.36, foot: H * 0.83, sc: 0.88, face: 1 }
      : { x: W * 0.64, foot: H * 0.83, sc: 0.88, face: -1 };
}
const figScale = (sc) =>
  Math.max(1.5, Math.round(((H * 0.43) / 56) * 2) / 2) * sc;
/* ---------- interfaccia ---------- */
function lobbyRefresh() {
  if (!$("#lobbyCv")) return;
  const L = lobbyMode(),
    M = LMODES[L.m];
  {
    const rp = $("#lRank");
    if (rp) rp.hidden = L.m !== "ranked";
  }
  $("#lModeName").textContent = M.n;
  $("#lModeSub").textContent = FMTN[L.f];
  {
    const n = $("#lNet"),
      on = L.m === "online" || L.m === "ranked";
    const bot = L.m === "libera" || L.m === "torneo";
    n.className = "lnet " + (on ? "on" : bot ? "bot" : "off");
    n.textContent = on ? "● Online" : bot ? "Offline · contro bot" : "Offline";
  }
  const art = $("#lModeArt");
  art.dataset.art = M.art;
  requestAnimationFrame(() => modeArt(art));
  if (typeof mpMark === "function") mpMark();
  $$("#modes .fchips button").forEach((b) =>
    b.classList.toggle("on", b.dataset.mode === L.m && b.dataset.f === L.f),
  );
  const P = S.prof,
    lv = passLv(),
    xpIn = S.pass.xp - (lv - 1) * PASSXP;
  $("#lsLv").textContent = "Livello " + lv;
  $("#lsXp").style.width =
    (lv >= PASS.length ? 100 : clamp((xpIn / PASSXP) * 100, 0, 100)) + "%";
  LB.slots = lobbySlots();
  lobbyNames();
  if (typeof readyBtn === "function") readyBtn();
}
function lobbyNames() {
  const el = $("#lNames");
  if (!el) return;
  const n = LB.slots.length,
    esc = (s) =>
      String(s || "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const nick = (typeof ON !== "undefined" && ON.prof && ON.prof.nickname) || "";
  el.innerHTML = LB.slots
    .map((s, i) => {
      const p = slotPos(n, i),
        f = figScale(p.sc),
        top = p.foot - 56 * f - 6;
      if (s.kind === "add")
        return `<button class="lname add" data-li="${i}" style="left:${(p.x / W) * 100}%;top:${((p.foot - 28 * f) / H) * 100}%">+</button><div class="lname" style="left:${(p.x / W) * 100}%;top:${((p.foot - 56 * f * 0.62) / H) * 100}%"><small class="inv">Invita un amico</small></div>`;
      const nm =
        s.kind === "me"
          ? nick || s.ch.n.split(" ")[0]
          : s.kind === "mate"
            ? s.nick
            : s.kind === "mystery"
              ? "???"
              : s.ch.n.split(" ")[0];
      const tag =
        s.kind === "cpu"
          ? '<small class="cpu">BOT</small>'
          : s.kind === "me"
            ? `<small>${typeof inParty === "function" && inParty() && PT.lead ? "👑 Tu · capogruppo" : "Tu"}</small>`
            : s.kind === "mate"
              ? `<small class="mate">${s.lead ? "👑 Capogruppo" : "Nel gruppo"}</small>`
              : s.kind === "mystery"
                ? '<small class="cpu">CPU a sorpresa</small>'
                : '<small class="cpu">CPU · cambia</small>';
      return `<div class="lname" data-li="${i}" style="left:${(p.x / W) * 100}%;top:${(top / H) * 100}%"><b>${esc(nm)}</b>${tag}</div>`;
    })
    .join("");
  el.querySelectorAll("[data-li]").forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        const s = LB.slots[+b.dataset.li];
        SFX.click();
        if (s.kind === "add") openInvite();
        else if (s.kind === "mate") openChat("party");
        else if (s.kind === "cpu") {
        } else if (s.kind === "me") openCreate();
      }),
  );
}
function lobbySelect(m, f) {
  if (PT.id && !PT.lead) {
    toast("La modalità la sceglie il capogruppo");
    lobbySheet(false);
    return;
  }
  if (inParty() && m !== "online") {
    toast("In gruppo si gioca online: esci dal gruppo per le altre modalità");
    return;
  }
  const L = lobbyMode();
  L.m = m;
  L.f = LMODES[m].f.includes(f) ? f : LMODES[m].f[0];
  save();
  lobbySheet(false);
  lobbyRefresh();
  if (PT.lead) ptState();
}
function lobbySheet(on) {
  LB.sheet = on;
  if (on && typeof mpOpen === "function") mpOpen();
  $("#lSheet").classList.toggle("on", on);
  $("#lHint").style.opacity = on ? 0 : 1;
  if (on) requestAnimationFrame(() => $$("#modes canvas").forEach(modeArt));
}
function lobbyEmote(id) {
  if (!emOwned(id)) return;
  LB.emote = { id, t0: LB.t };
  LB.act = performance.now();
}
/* PRONTO: parte la modalità scelta */
function lobbyReady() {
  if (needMe()) return;
  const L = lobbyMode();
  SFX.coin();
  vib(20);
  if (L.m === "online") {
    if (PT.id && !PT.lead) {
      toast("Solo il capogruppo può avviare la partita");
      return;
    }
    if (ON.state !== "on") {
      openOnline();
      onTab(L.f);
      openOnline();
      return;
    }
    if (PT.id && PT.members.length > 1) {
      partyStart(L.f);
      return;
    }
    ONTAB = L.f;
    L.f === "2v2" ? quick2() : quick1();
  } else if (L.m === "ranked") startRanked(L.f);
  else if (L.m === "libera") {
    const n = L.f === "3v3" ? 3 : 2;
    SEL.n = n;
    S.mode = n;
    if (SEL.slots.length !== n * 2 || SEL.slots[0] !== "me")
      SEL.slots = botSlots(n);
    if (n === 3) S.last3 = SEL.slots.slice();
    else S.last = SEL.slots.slice();
    save();
    CM = "select";
    openCourts();
  } else if (L.m === "torneo") cupOpen();
  else openTrain();
}
$("#lReady").onclick = (e) => {
  e.stopPropagation();
  lobbyReady();
};
$("#lMode").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  lobbySheet(true);
};
$("#lFmt").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  lobbySheet(true);
};
$("#lEmote").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  openEmotes();
};
$("#emoteShop").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  $("#emoteOv").classList.remove("on");
  openShop("emote");
};
$$("#modes .mode").forEach(
  (m) =>
    (m.onclick = (e) => {
      SFX.click();
      const b = e.target.closest("[data-f]");
      lobbySelect(
        m.dataset.mode,
        b
          ? b.dataset.f
          : lobbyMode().m === m.dataset.mode
            ? lobbyMode().f
            : LMODES[m.dataset.mode].f[0],
      );
    }),
);
/* trascina dal basso verso l'alto: apre il menu modalità. Verso il basso lo chiude. Ogni tocco ferma il ciclo del cielo */
(() => {
  const menu = $("#menu");
  let sy = null,
    sx = 0,
    moved = false;
  const pt = (e) => toApp(e.clientX, e.clientY);
  menu.addEventListener(
    "pointerdown",
    (e) => {
      LB.act = performance.now();
      const [x, y] = pt(e);
      sy = y;
      sx = x;
      moved = false;
    },
    { capture: true },
  );
  menu.addEventListener(
    "pointermove",
    (e) => {
      if (sy === null) return;
      const [, y] = pt(e),
        dy = y - sy;
      if (!LB.sheet && sy > H * 0.45 && dy < -45) {
        moved = true;
        sy = null;
        SFX.click();
        lobbySheet(true);
      } else if (LB.sheet && dy > 60) {
        moved = true;
        sy = null;
        lobbySheet(false);
      }
    },
    { capture: true },
  );
  menu.addEventListener("pointerup", (e) => {
    const was = sy;
    sy = null;
    if (moved || was === null) return;
    if (e.target.id !== "lobbyCv") return;
    if (LB.sheet) {
      lobbySheet(false);
      return;
    }
    const [x, y] = pt(e);
    const n = LB.slots.length;
    LB.slots.forEach((s, i) => {
      if (!s.ch) return;
      const p = slotPos(n, i),
        f = figScale(p.sc);
      if (Math.abs(x - p.x) < 20 * f && y < p.foot && y > p.foot - 56 * f) {
        if (s.kind === "me") {
          SFX.click();
          lobbyEmote(S.emote || "palleggio");
        } else LB.fid[i] = { k: 2, t0: LB.t };
      }
    });
  });
  menu.addEventListener(
    "wheel",
    (e) => {
      LB.act = performance.now();
      if (e.deltaY > 30 && !LB.sheet) lobbySheet(true);
      else if (e.deltaY < -30 && LB.sheet) lobbySheet(false);
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => {
    LB.act = performance.now();
    if (screen !== "menu") return;
    if (
      e.code === "Enter" &&
      !LB.sheet &&
      !(e.target && e.target.tagName === "INPUT")
    )
      lobbyReady();
    if (e.code === "Escape" && LB.sheet) lobbySheet(false);
  });
})();
/* ---------- scena di sfondo ---------- */
function lobbyLayout() {
  const cv = $("#lobbyCv");
  LB.k = Math.max(1, Math.round(H / 190));
  LB.BW = Math.ceil(W / LB.k);
  LB.BH = Math.ceil(H / LB.k);
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(H * DPR);
  if (!LB.buf) {
    LB.buf = document.createElement("canvas");
    LB.bx = LB.buf.getContext("2d");
  }
  LB.buf.width = LB.BW;
  LB.buf.height = LB.BH;
  const R = mulberry(77),
    BW = LB.BW,
    BH = LB.BH;
  LB.stars = Array.from({ length: Math.round((BW * BH) / 260) }, () => ({
    x: (R() * BW) | 0,
    y: (R() * BH * 0.5) | 0,
    p: R() * 6,
    b: R() < 0.12,
  }));
  LB.clouds = Array.from({ length: 5 }, () => ({
    x: R() * BW,
    y: BH * (0.06 + R() * 0.22),
    w: (14 + R() * 22) | 0,
    v: 1.2 + R() * 2.5,
  }));
  const sy2 = Math.round(BH * 0.66),
    palms = [];
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1,
      x = side < 0 ? R() * BW * 0.2 : BW - R() * BW * 0.2;
    palms.push({
      x,
      foot: sy2 + 2 + R() * 6,
      h: 22 + R() * 16,
      ph: R() * 6,
      back: 1,
    });
  }
  for (let i = 0; i < 4; i++)
    palms.push({
      x: BW * (0.28 + R() * 0.44),
      foot: sy2 + 1,
      h: 12 + R() * 8,
      ph: R() * 6,
      back: 1,
    });
  palms.push(
    { x: BW * 0.03, foot: BH * 1.02, h: BH * 0.62, ph: 1, big: 1 },
    { x: BW * 0.11, foot: BH * 1.05, h: BH * 0.48, ph: 2, big: 1 },
    { x: BW * 0.97, foot: BH * 1.02, h: BH * 0.66, ph: 3, big: 1 },
    { x: BW * 0.89, foot: BH * 1.06, h: BH * 0.44, ph: 4, big: 1 },
  );
  LB.palms = palms.sort((a, b) => a.foot - b.foot);
  if (!LB.mm) mmInit();
  lobbyNames();
}
function palmL(c, x, foot, h, trunk, leaf, t, ph) {
  const th = Math.max(2, Math.round(h / 20)),
    sw = Math.sin(t * 0.9 + ph) * h * 0.02;
  let tx = x,
    ty = foot;
  for (let i = 0; i < h; i++) {
    const k = i / h,
      xx = Math.round(x + Math.sin(k * 1.4) * h * 0.18 + sw * k * k);
    c.fillStyle = i % Math.max(3, th * 2) < th ? shade(trunk, -0.18) : trunk;
    c.fillRect(xx - (th >> 1), Math.round(foot - i), th, 1);
    tx = xx;
    ty = foot - i;
  }
  const L = h * 0.45,
    n = 8,
    lw = Math.max(1, Math.round(h / 45)),
    hang = Math.max(2, h / 9);
  for (let j = 0; j < n; j++) {
    const a =
        -Math.PI +
        ((j + 0.5) / n) * Math.PI +
        Math.sin(t * 1.3 + ph + j) * 0.05,
      col = j % 2 ? leaf : shade(leaf, 0.14);
    c.fillStyle = col;
    for (let s = 0; s < L; s++) {
      const k = s / L,
        px = Math.round(tx + Math.cos(a) * s),
        py = Math.round(ty + Math.sin(a) * s * 0.5 + k * k * L * 0.6);
      c.fillRect(px, py, lw, lw);
      if (s % 2 === 0 && k > 0.12) {
        const ll = Math.max(1, Math.round(hang * Math.sin(k * Math.PI)));
        c.fillRect(px, py + lw, 1, ll);
        c.fillRect(
          px + (Math.cos(a) > 0 ? 1 : -1),
          py + lw,
          1,
          Math.max(1, ll - 1),
        );
      }
    }
  }
  c.fillStyle = shade(trunk, -0.3);
  c.fillRect(tx - th, ty, th * 2, th);
}
/* partitella: 4 omini piccoli, palla a colombella e ogni tanto una schiacciata */
function mmInit() {
  const ids = [...CH].sort(() => Math.random() - 0.5).slice(0, 4);
  LB.mm = {
    pl: ids.map((ch, i) => ({
      ch,
      sk: ch.skins[0],
      side: i < 2 ? -1 : 1,
      u: (i < 2 ? -1 : 1) * (0.45 + 0.25 * (i % 2)),
      d: i % 2 ? 0.75 : 0.3,
      tu: 0,
      td: 0,
      pose: "idle",
      pt: 0,
      jh: 0,
      jv: 0,
    })),
    ball: null,
    tc: 0,
    side: -1,
    wait: 1.2,
    last: null,
  };
  LB.mm.pl.forEach((p) => {
    p.tu = p.u;
    p.td = p.d;
  });
}
function mmHit(p, kind) {
  const m = LB.mm,
    mates = m.pl.filter((q) => q.side === p.side && q !== p),
    opp = m.pl.filter((q) => q.side !== p.side);
  let to,
    T,
    A,
    h0 = p.jh > 4 ? 16 : 7;
  if (kind === "bump") {
    to = mates[0];
    to.tu = p.side * 0.26;
    to.td = 0.5;
    T = 1.05;
    A = 24;
    p.pose = "bump";
  } else if (kind === "set") {
    to = mates[0];
    to.tu = p.side * 0.4;
    to.td = p.d > 0.5 ? 0.28 : 0.72;
    T = 0.95;
    A = 26;
    p.pose = "set";
  } else {
    to = opp[Math.random() < 0.5 ? 0 : 1];
    const spike = kind === "spike";
    to.tu =
      -p.side *
      (spike ? 0.55 + Math.random() * 0.3 : 0.5 + Math.random() * 0.4);
    to.td = clamp(0.2 + Math.random() * 0.65, 0.15, 0.9);
    T = spike ? 0.55 : 1.9;
    A = spike ? 3 : 62;
    p.pose = spike ? "spike" : "set";
    if (kind === "serve") p.pose = "serve";
  }
  p.pt = 0.35;
  const b = {
    u0: p.u,
    d0: p.d,
    h0,
    u1: to.tu,
    d1: to.td,
    h1: 9,
    T,
    t: 0,
    A,
    to,
    kind,
  };
  m.ball = b;
  m.last = p;
  m.side = to.side;
}
function mmUpdate(dt) {
  const m = LB.mm;
  if (!m) return;
  for (const p of m.pl) {
    const du = p.tu - p.u,
      dd = p.td - p.d,
      l = Math.hypot(du, dd * 1.4),
      sp = 0.75 * dt;
    if (l > 0.01) {
      const k = Math.min(1, sp / l);
      p.u += du * k;
      p.d += dd * k;
    }
    if (p.pt > 0) p.pt -= dt;
    else
      p.pose =
        l > 0.02
          ? "run"
          : m.cheer
            ? m.cheer === p.side
              ? "cheer"
              : "idle"
            : "idle";
    if (p.jh > 0 || p.jv > 0) {
      p.jv -= 220 * dt;
      p.jh = Math.max(0, p.jh + p.jv * dt);
      if (p.jh === 0) p.jv = 0;
    }
  }
  if (m.wait > 0) {
    m.wait -= dt;
    if (m.wait <= 0) {
      m.cheer = 0;
      const srv = m.pl.filter((q) => q.side === m.side)[0];
      srv.u = srv.tu = m.side * 0.95;
      srv.d = srv.td = 0.5;
      mmHit(srv, "serve");
      m.tc = 0;
    }
    return;
  }
  const b = m.ball;
  if (!b) return;
  b.t += dt;
  const to = b.to;
  // l'attaccante salta poco prima che arrivi l'alzata
  if (
    b.kind === "set" &&
    !to.jv &&
    b.T - b.t < 0.33 &&
    Math.random() < 0.6 &&
    !b.noJ
  ) {
    to.jv = 80;
    b.jump = 1;
  }
  b.noJ = 1;
  if (b.t >= b.T) {
    const miss =
      (b.kind === "spike" && Math.random() < 0.3) || Math.random() < 0.04;
    if (miss) {
      m.ball = null;
      m.cheer = m.last.side;
      m.side = m.last.side;
      m.wait = 1.8;
      LB.puff = { u: b.u1, d: b.d1, t: LB.t };
      to.pose = "sad";
      to.pt = 1;
      return;
    }
    m.tc = b.kind === "bump" ? 2 : b.kind === "set" ? 3 : 1;
    if (m.tc === 1) mmHit(to, "bump");
    else if (m.tc === 2) mmHit(to, "set");
    else mmHit(to, b.jump || to.jh > 3 ? "spike" : "lob");
  }
}
function lobbyFrame(now) {
  const cv = $("#lobbyCv");
  if (!cv) return;
  const dt = Math.min(0.1, (now - (LB.last || now)) / 1000);
  LB.last = now;
  LB.t += dt;
  if (
    !LB.buf ||
    cv.width !== Math.round(W * DPR) ||
    cv.height !== Math.round(H * DPR)
  )
    lobbyLayout();
  if (now - LB.act > LIDLE && !LB.sheet) LB.phaseT += dt;
  mmUpdate(dt);
  const c = LB.bx,
    BW = LB.BW,
    BH = LB.BH,
    t = LB.t,
    K = skyNow(),
    hy = Math.round(BH * 0.55),
    sy2 = Math.round(BH * 0.66);
  c.imageSmoothingEnabled = false;
  // cielo a fasce con bordi a scacchiera (dithering)
  const n = K.sky.length,
    bh = hy / n;
  for (let i = 0; i < n; i++) {
    const y0 = Math.round(i * bh),
      y1 = Math.round((i + 1) * bh);
    c.fillStyle = K.sky[i];
    c.fillRect(0, y0, BW, y1 - y0);
    if (i < n - 1) {
      c.fillStyle = K.sky[i + 1];
      for (let x = (y1 - 1) % 2; x < BW; x += 2) c.fillRect(x, y1 - 1, 1, 1);
      c.fillStyle = K.sky[i];
      for (let x = y1 % 2; x < BW; x += 2) c.fillRect(x, y1, 1, 1);
    }
  }
  // stelle che brillano
  if (K.st > 0.02)
    for (const s of LB.stars) {
      if (s.y > hy - 4) continue;
      const a = K.st * (0.55 + 0.45 * Math.sin(t * 2 + s.p));
      c.globalAlpha = a;
      c.fillStyle = "#fff3e0";
      c.fillRect(s.x, s.y, 1, 1);
      if (s.b && a > 0.6) {
        c.fillRect(s.x - 1, s.y, 3, 1);
        c.fillRect(s.x, s.y - 1, 1, 3);
      }
    }
  c.globalAlpha = 1;
  // sole e luna
  const sx = Math.round(BW * 0.66),
    sr = Math.round(BH * 0.1);
  if (K.sunY < 1.1) {
    const syy = Math.round(BH * K.sunY);
    pell(c, sx, syy, sr + 2, sr + 2, mixC(K.sunC, K.sky[n - 1], 0.6));
    pell(c, sx, syy, sr, sr, K.sunC);
  }
  if (K.moon < 1.1) {
    const mx = Math.round(BW * 0.22),
      my = Math.round(BH * K.moon);
    pell(c, mx, my, 7, 7, "#f4f0dc");
    pell(c, mx + 3, my - 2, 6, 6, K.sky[1]);
    c.fillStyle = "#d8d2bc";
    c.fillRect(mx - 4, my + 1, 2, 2);
  }
  // nuvole
  for (const cl of LB.clouds) {
    cl.x += cl.v * dt;
    if (cl.x > BW + 30) cl.x = -cl.w - 10;
    const x = Math.round(cl.x),
      y = Math.round(cl.y);
    c.fillStyle = K.cloud;
    c.globalAlpha = 0.85;
    c.fillRect(x, y, cl.w, 3);
    c.fillRect(x + 3, y - 2, cl.w - 8, 2);
    c.fillRect(x + 6, y - 4, (cl.w * 0.4) | 0, 2);
    c.fillStyle = mixC(K.cloud, "#000000", 0.25);
    c.fillRect(x + 2, y + 3, cl.w - 4, 1);
    c.globalAlpha = 1;
  }
  // isolotto lontano e mare
  c.fillStyle = mixC(K.sky[n - 2], "#000000", 0.45);
  for (let x = 0; x < BW * 0.3; x++) {
    const hh = Math.round(Math.sin((x / (BW * 0.3)) * Math.PI) * BH * 0.035);
    c.fillRect(Math.round(BW * 0.05) + x, hy - hh, 1, hh);
  }
  c.fillStyle = K.sea[0];
  c.fillRect(0, hy, BW, sy2 - hy);
  c.fillStyle = K.sea[1];
  for (let y = hy + 2; y < sy2; y += 3) c.fillRect(0, y, BW, 1);
  if (K.sunY < 1.1 || K.moon < 1.1) {
    const rx = K.sunY < 1.1 ? sx : Math.round(BW * 0.22);
    c.fillStyle = K.hi;
    for (let y = hy + 1; y < sy2; y += 2) {
      const w = Math.round(
        sr *
          1.6 *
          (1 - ((y - hy) / (sy2 - hy)) * 0.5) *
          (0.6 + 0.4 * Math.sin(t * 3 + y)),
      );
      c.fillRect(
        rx - w / 2 + Math.round(Math.sin(t * 2 + y * 0.7) * 2),
        y,
        w,
        1,
      );
    }
  }
  c.fillStyle = "rgba(255,255,255,.5)";
  for (let i = 0; i < 10; i++) {
    const x = (i * 53 + t * 6 * (1 + (i % 3))) % BW;
    c.fillRect(Math.round(x), hy + 3 + ((i * 7) % (sy2 - hy - 4)), 3, 1);
  }
  // sabbia, schiuma, campo lontano
  c.fillStyle = K.sand[0];
  c.fillRect(0, sy2, BW, BH - sy2);
  c.fillStyle = "#ffffff";
  c.globalAlpha = 0.55;
  for (let x = 0; x < BW; x += 1) {
    const w = Math.sin(x * 0.15 + t * 1.5) * 1.2;
    c.fillRect(x, sy2 + Math.round(w), 1, 1);
  }
  c.globalAlpha = 1;
  c.fillStyle = K.sand[1];
  for (let i = 0; i < BW * 1.2; i++) {
    const R2 = (i * 7919) % 997;
    c.fillRect((R2 * 13) % BW, sy2 + 3 + ((R2 * 31) % (BH - sy2 - 3)), 1, 1);
  }
  for (const p of LB.palms)
    if (p.back) palmL(c, p.x, p.foot, p.h, K.trunk, K.leaf, t, p.ph);
  const fy = sy2 + Math.round(BH * 0.05),
    ny = sy2 + Math.round(BH * 0.15),
    cx0 = BW / 2,
    fhw = BW * 0.27,
    nhw = BW * 0.36;
  const sp = (u, d, h = 0) => ({
    x: cx0 + u * lerp(fhw, nhw, d),
    y: lerp(fy, ny, d) - h,
  });
  c.fillStyle = K.court;
  c.beginPath();
  c.moveTo(cx0 - fhw, fy);
  c.lineTo(cx0 + fhw, fy);
  c.lineTo(cx0 + nhw, ny);
  c.lineTo(cx0 - nhw, ny);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(255,255,255,.85)";
  c.lineWidth = 1;
  c.stroke();
  const net0 = sp(0, 0),
    net1 = sp(0, 1);
  c.fillStyle = "#22202a";
  c.fillRect(Math.round(net0.x), Math.round(net0.y - 14), 1, 14);
  c.fillRect(Math.round(net1.x), Math.round(net1.y - 14), 1, 14);
  c.fillStyle = "rgba(255,255,255,.75)";
  for (let k = 0; k <= 10; k++) {
    const q = sp(0, k / 10);
    c.fillRect(Math.round(q.x), Math.round(q.y - 13), 1, 5);
  }
  const m = LB.mm;
  if (LB.puff && t - LB.puff.t < 0.6) {
    const q = sp(LB.puff.u, LB.puff.d);
    c.fillStyle = "rgba(255,255,255,.7)";
    const r = Math.round((t - LB.puff.t) * 14);
    c.fillRect(Math.round(q.x) - r, Math.round(q.y), r * 2, 1);
  }
  const figs = m.pl
    .map((p) => ({ p, q: sp(p.u, p.d, p.jh) }))
    .sort((a, b) => a.p.d - b.p.d);
  let ballQ = null,
    ballG = null;
  if (m.ball) {
    const b = m.ball,
      k = Math.min(1, b.t / b.T),
      u = lerp(b.u0, b.u1, k),
      d = lerp(b.d0, b.d1, k),
      h = lerp(b.h0, b.h1, k) + 4 * b.A * k * (1 - k);
    ballQ = sp(u, d, h);
    ballG = sp(u, d);
  }
  if (ballG) {
    c.fillStyle = "rgba(0,0,0,.25)";
    c.fillRect(Math.round(ballG.x) - 1, Math.round(ballG.y), 3, 1);
  }
  for (const { p, q } of figs) {
    const s = lerp(0.42, 0.56, p.d),
      w = Math.round(SW * s),
      h = Math.round(SH * s);
    c.fillStyle = "rgba(0,0,0,.22)";
    const g = sp(p.u, p.d);
    c.fillRect(
      Math.round(g.x - w * 0.35),
      Math.round(g.y),
      Math.round(w * 0.7),
      1,
    );
    const pose = p.pose,
      fr =
        pose === "run"
          ? Math.floor(t * 10 + p.d * 7) % 3
          : pose === "cheer"
            ? Math.floor(t * 6) % 2
            : pose === "idle"
              ? idleFr(t, p.u * 3)
              : pose === "spike"
                ? p.pt < 0.25
                  ? 1
                  : 0
                : 0;
    c.drawImage(
      sprite(p.ch, p.sk, pose, fr, p.side > 0),
      Math.round(q.x - w / 2),
      Math.round(q.y - h),
      w,
      h,
    );
  }
  if (ballQ) {
    c.fillStyle = "#14141c";
    c.fillRect(Math.round(ballQ.x) - 2, Math.round(ballQ.y) - 2, 4, 4);
    c.fillStyle = "#ffd400";
    c.fillRect(Math.round(ballQ.x) - 1, Math.round(ballQ.y) - 1, 2, 2);
    c.fillStyle = "#fff";
    c.fillRect(Math.round(ballQ.x) - 1, Math.round(ballQ.y) - 1, 1, 1);
  }
  // asciugamani sotto il party (in coordinate buffer)
  const nS = LB.slots.length;
  LB.slots.forEach((s, i) => {
    const p = slotPos(nS, i),
      x = Math.round(p.x / LB.k),
      y = Math.round(p.foot / LB.k),
      w = Math.round(((28 * p.sc * figScale(1)) / LB.k) * 0.9);
    const cols = [
      ["#ff5a4e", "#ffffff"],
      ["#19c3ff", "#ffd400"],
      ["#3ddc84", "#ffffff"],
    ][i % 3];
    for (let j = 0; j < w; j++) {
      c.fillStyle = (j >> 2) % 2 ? cols[0] : cols[1];
      c.fillRect(x - (w >> 1) + j, y - 2, 1, 4);
    }
    c.fillStyle = "rgba(0,0,0,.25)";
    c.fillRect(x - (w >> 1), y + 2, w, 1);
  });
  for (const p of LB.palms)
    if (p.big) palmL(c, p.x, p.foot, p.h, K.trunk, K.leaf, t, p.ph);
  const tint = K.k < 0.5 ? K.tintA : K.tintB;
  if (tint) {
    c.fillStyle = tint;
    c.fillRect(0, 0, BW, BH);
  }
  // a piena risoluzione: sfondo scalato, poi i personaggi
  const x2 = cv.getContext("2d");
  x2.setTransform(1, 0, 0, 1, 0, 0);
  x2.imageSmoothingEnabled = false;
  x2.drawImage(LB.buf, 0, 0, LB.BW * LB.k * DPR, LB.BH * LB.k * DPR);
  x2.setTransform(DPR, 0, 0, DPR, 0, 0);
  LB.slots.forEach((s, i) => {
    if (!s.ch) return;
    const p = slotPos(nS, i),
      f = figScale(p.sc);
    let a;
    if (s.kind === "me" && LB.emote) {
      const e = EMM[LB.emote.id],
        et = t - LB.emote.t0;
      if (et > e.len * 2) LB.emote = null;
      else a = e.at(et % e.len);
    }
    if (!a) {
      const fd = LB.fid[i];
      if (!fd || t > fd.t0 + (fd.k === 2 ? 1 : 1.4)) {
        if (!fd || t > (fd.next || 0)) {
          LB.fid[i] = {
            k: Math.floor(Math.random() * 4),
            t0: t,
            next: t + 5 + Math.random() * 6,
          };
        }
        a = { pose: "idle", fr: idleFr(t, i * 1.7) };
      } else {
        const ft = t - fd.t0;
        a = [
          { pose: "idle", fr: idleFr(t, i), flip: ft < 1 ? 1 : 0 },
          {
            pose: "set",
            fr: 0,
            dy: -Math.round(Math.sin((ft / 1.4) * Math.PI) * 1),
          },
          {
            pose: "cheer",
            fr: Math.floor(ft * 6) % 2,
            dy: -Math.round(Math.abs(Math.sin(ft * 6)) * 2),
          },
          { pose: "point", fr: 0 },
        ][fd.k];
      }
    }
    if (s.kind === "mystery") {
      x2.save();
      x2.filter = "brightness(0) opacity(.75)";
      drawFig(x2, s.ch, s.sk, p.x, p.foot, f, a, p.face);
      x2.restore();
      x2.fillStyle = "#fff";
      x2.font = `700 ${Math.round(f * 14)}px "Jersey 10",monospace`;
      x2.textAlign = "center";
      x2.fillText("?", p.x, p.foot - f * 22);
      return;
    }
    const r = drawFig(x2, s.ch, s.sk, p.x, p.foot, f, a, p.face);
    if (s.kind === "me" && LB.emote) {
      const e = EMM[LB.emote.id],
        et = (t - LB.emote.t0) % e.len;
      e.fx(x2, et, p.x, r.top, r.u);
    }
  });
  // nome del momento del giorno quando cambia
  if (K.k > 0 && K.k < 1) {
    x2.globalAlpha = Math.sin(K.k * Math.PI);
    x2.font = '700 13px "Jersey 10",monospace';
    x2.textAlign = "center";
    x2.fillStyle = "#000";
    x2.fillText(K.name.toUpperCase(), W / 2 + 1, H * 0.2 + 1);
    x2.fillStyle = "#fff";
    x2.fillText(K.name.toUpperCase(), W / 2, H * 0.2);
    x2.globalAlpha = 1;
  }
}
addEventListener("resize", () => {
  LB.buf &&
    setTimeout(() => {
      if (screen === "menu") lobbyNames();
    }, 200);
});
