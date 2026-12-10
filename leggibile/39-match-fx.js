/* ============ PUNTEGGIO, VS, STAR PLAYER, PING ============
   - Punteggio stile Rocket League: ogni giocatore accumula punti con le azioni (ace, schiacciate, muri, parate...).
     A fine partita lo Star Player è chi ha fatto più punti nella squadra che ha vinto.
   - Schermata VS quando parte una partita online: nome vs nome, personaggi, bot che li accompagnano e ping.
   - Schermata finale stile Brawl Stars: tutti in fila, conteggio dei punti e riflettore sullo Star Player.
   I punti sono solo grafica: si calcolano dagli stessi eventi su tutti i telefoni ma non entrano nell'hash. */
const SCP = {
  pass: [0, 10, 20],
  set: [0, 10, 20],
  dive: 40,
  parata: 75,
  tocco: 20,
  muro: 30,
  ace: 100,
  spike: 100,
  super: 150,
  block: 100,
  punto: 60,
  assist: 50,
};
const SCL = {
  ace: "Ace",
  spike: "Schiacciata",
  super: "Super a segno",
  block: "Muro vincente",
  punto: "Punto",
  assist: "Assist",
  parata: "Super parata",
  dive: "Tuffo",
  muro: "Muro",
  tocco: "Muro toccato",
  pass: "Bagher",
  set: "Alzata",
};
function scoreEv(p, k, q) {
  if (GM.mode !== "play" || GM.train || !p) return;
  let v = SCP[k];
  if (Array.isArray(v)) v = v[q | 0];
  if (!v) return;
  p.sc = (p.sc || 0) + v;
  if (p === GM.ctrl && !(GM.net && GM.net.spec)) feedPush(v, SCL[k], v >= 100);
}
/* punto segnato: chi lo fa e chi ha alzato */
function scorePoint(w, why) {
  const b = GM.ball;
  if (
    GM.mode !== "play" ||
    b.lastTeam !== w ||
    !b.lastP ||
    !why ||
    why === "FUORI!" ||
    why === "Rete"
  )
    return;
  const k =
    why === "ACE!"
      ? "ace"
      : why === "SUPER!"
        ? "super"
        : why === "SCHIACCIATA!"
          ? "spike"
          : why === "MURO!"
            ? "block"
            : "punto";
  scoreEv(b.lastP, k);
  if (b.prevP && b.prevP !== b.lastP && b.prevP.t === w)
    scoreEv(b.prevP, "assist");
}
/* striscia dei punti in alto a destra (solo i tuoi) */
/* v2.4: niente più elenco dei punti durante la partita (i punti contano ancora per lo Star Player) */
function feedPush(v, lbl, big) {
  if (GM.mode === "play" && !GM.train) return;
  const el = $("#feed");
  if (!el) return;
  const d = document.createElement("div");
  d.className = "fd" + (big ? " big" : "");
  d.innerHTML = `<b>+${v}</b><span>${lbl}</span>`;
  el.prepend(d);
  while (el.children.length > 4) el.lastChild.remove();
  setTimeout(() => d.classList.add("out"), 1700);
  setTimeout(() => d.remove(), 2200);
}
/* nomi: online il nickname, offline "Tu" per te e il nome del personaggio per la CPU */
const slotOfP = (p) => p.t * 2 + p.i;
function pName(p) {
  const N = GM.net;
  if (N && N.cards && GM.n === 2) {
    const c = N.cards[slotOfP(p)];
    if (c) return c.nick;
  }
  if (p === GM.ctrl && !(N && N.spec))
    return (typeof ON !== "undefined" && ON.prof && ON.prof.nickname) || "Tu";
  return p.ch.n.split(" ")[0];
}
function pBot(p) {
  const N = GM.net;
  if (N && N.human && GM.n === 2) return !N.human[slotOfP(p)];
  return !p.in;
}
const fesc = (s) =>
  String(s == null ? "" : s).replace(
    /[&<>"']/g,
    (c) => "&#" + c.charCodeAt(0) + ";",
  );
/* ---------------- VS ---------------- */
function showVS(g) {
  const ov = $("#vsOv");
  if (!ov) return;
  const side = (t) =>
    [0, 1]
      .map((i) => {
        const s = t * 2 + i,
          c = g.slots[s],
          p = GM.teams[t].p[i],
          me = s === NET.meS;
        const ms = c
          ? NET.pings && NET.pings[s] != null
            ? NET.pings[s]
            : g.rt && g.rt[c.id]
          : null;
        return `<div class="vsP${me ? " me" : ""}" style="--d:${0.15 + i * 0.12}s">${cardHTML(p.ch, p.sk, { team: t, name: c ? c.nick : p.ch.n.split(" ")[0], sub: c ? (c.tag ? "[" + c.tag + "] " : "") + c.rating : "BOT" })}<div class="vsN">${c ? pingIcon(ms) : '<span class="bot">BOT</span>'}</div></div>`;
      })
      .join("");
  const L = VFLIP ? 1 : 0;
  ov.classList.toggle("flip", VFLIP);
  ov.innerHTML = `<div class="vsSide t0">${side(L)}</div><div class="vsMid"><b>VS</b><small>${g.fmt === "2v2" ? "2 CONTRO 2" : "1 CONTRO 1"} · 3 MINUTI</small></div><div class="vsSide t1">${side(1 - L)}</div>`;
  ov.classList.remove("out");
  ov.classList.add("on");
  SFX.super();
  clearTimeout(showVS.h);
  const cp = !!(GM.net && !GM.net.spec);
  showVS.h = setTimeout(() => {
    if (!cp) ov.classList.add("out");
  }, 2900);
  setTimeout(
    () => {
      ov.classList.remove("on", "out");
    },
    cp ? 3400 : 3500,
  );
  clearTimeout(showVS.c);
  if (cp)
    showVS.c = setTimeout(() => {
      if (GM.net && GM.state === "count") showCourtPick(g.court);
      else {
        ov.classList.remove("on", "out");
        if (screen === "game") playMusic("match");
      }
    }, 3000);
}
function hideVS() {
  const ov = $("#vsOv");
  if (ov) ov.classList.remove("on", "out");
  clearTimeout(showVS.c);
  if (typeof hideCourtPick === "function") hideCourtPick();
}
/* ---------------- PING IN PARTITA ---------------- */
let netStripK = "";
function netStripFrame() {
  const el = $("#netStrip");
  if (!el) return;
  const N = GM.net,
    on = GM.mode === "play" && N && !N.spec && NET.st === "play" && NET.cards;
  el.hidden = !on;
  if (!on) return;
  const now = performance.now(),
    wait = NET.waitT && now - NET.waitT > 900,
    k = Math.floor(now / 1000) + (wait ? "w" : "");
  if (k === netStripK) return;
  netStripK = k;
  const direct =
    NET.peerIds && NET.peerIds.length && NET.peerIds.every(p2pOpen);
  el.innerHTML =
    NET.cards
      .map((c, s) => {
        if (!c) return "";
        const drop = NET.dropAt && NET.dropAt[s] !== undefined;
        return `<span class="ns t${s >> 1}${s === NET.meS ? " me" : ""}">${drop ? '<i class="bot">CPU</i>' : pingIcon(NET.pings ? NET.pings[s] : null)}<b>${fesc(c.nick)}</b></span>`;
      })
      .join("") +
    (wait
      ? '<span class="ns warn">⏳ Connessione lenta…</span>'
      : direct
        ? '<span class="ns ok">⚡ Collegati in diretta</span>'
        : "");
}
/* ---------------- FINE PARTITA: STAR PLAYER ---------------- */
function starPlayer() {
  const w = GM.teams[0].score >= GM.teams[1].score ? 0 : 1;
  return GM.teams[w].p.reduce((a, p) => ((p.sc || 0) > (a.sc || 0) ? p : a));
}
function renderEndStage() {
  const el = $("#endStage");
  if (!el) return;
  const star = starPlayer();
  const meT = GM.meT || 0;
  const card = (p) => {
    const s = p.sc || 0,
      st = p === star;
    return `<div class="ePl${st ? " star" : ""}${p === GM.ctrl && !(GM.net && GM.net.spec) ? " me" : ""}" style="--d:${(p.t * GM.n + p.i) * 0.12}s">${st ? '<span class="ribbon">STAR PLAYER</span>' : ""}${cardHTML(p.ch, p.sk, { team: p.t, name: pName(p), sub: pBot(p) ? "BOT" : CLS[p.ch.cls].n, pose: p.t === (GM.teams[0].score >= GM.teams[1].score ? 0 : 1) ? (st ? "cheer" : sigOf(p.ch)[0]) : "sad" })}<span class="ePts" data-v="${s}">0</span></div>`;
  };
  el.innerHTML = `<div class="eTeam t${meT}">${GM.teams[meT].p.map(card).join("")}</div><span class="eVs">VS</span><div class="eTeam t${1 - meT}">${GM.teams[1 - meT].p.map(card).join("")}</div><div class="confetti"></div>`;
  const pts = [...el.querySelectorAll(".ePts")],
    t0 = performance.now(),
    D = 1100;
  const tick = (now) => {
    const k = Math.min(1, (now - t0 - 350) / D);
    if (k > 0)
      pts.forEach(
        (e) =>
          (e.textContent = Math.round(+e.dataset.v * (1 - Math.pow(1 - k, 3)))),
      );
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  setTimeout(() => {
    el.classList.add("reveal");
    SFX.coin();
    const cf = el.querySelector(".confetti");
    if (cf)
      cf.innerHTML = Array.from(
        { length: 36 },
        (_, i) =>
          `<i style="left:${Math.random() * 100}%;background:${["#ffd400", "#ff3d5a", "#2f7bff", "#3ddc84", "#b25cff", "#fff"][i % 6]};animation-delay:${Math.random() * 0.6}s;animation-duration:${1.6 + Math.random() * 1.2}s"></i>`,
      ).join("");
  }, 1650);
}
