/* ============ MULTIPLAYER ONLINE 1v1 e 2v2 ============
   Lockstep deterministico: tutti i telefoni simulano la stessa partita (stesso seed) e si scambiano solo gli input.
   Ci sono 4 posti: 0-1 squadra blu, 2-3 squadra rossa. In 1v1 i giocatori veri stanno nei posti 0 e 2 (i compagni
   li guida la CPU), in 2v2 in tutti e quattro (i posti vuoti li prende la CPU).
   L'input locale vale NET.d passi dopo (ritardo fisso scelto in base al ping): di solito arriva in tempo, altrimenti
   si aspetta. Ogni 2 secondi si confronta un hash dello stato per scoprire subito eventuali desync.
   Chi esce durante la partita viene sostituito dalla CPU in un passo concordato da tutti.
   Prima della partita c'è la lobby, gestita dall'host. Trasporto: Supabase Realtime (broadcast). */
const NETV = 4,
  NETD = 10,
  NETB = 4,
  NET_TIMEOUT = 7000,
  DROP_MS = 5000,
  HIST_KEEP = 900;
var NET = { st: "idle" };
const myNetId = (() => {
  try {
    let v = sessionStorage.getItem("sd_nid");
    if (!v) {
      v = Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem("sd_nid", v);
    }
    return v;
  } catch (e) {
    return Math.random().toString(36).slice(2, 10);
  }
})();
const slotTeam = (s) => s >> 1,
  slotP = (s) => GM.teams[s >> 1].p[s & 1];
function netReset() {
  if (NET.ch && ON.sb)
    try {
      ON.sb.removeChannel(NET.ch);
    } catch (e) {}
  clearInterval(NET.hiT);
  clearInterval(NET.pingT);
  clearInterval(NET.lbT);
  clearTimeout(NET.autoT);
  NET = { st: "idle" };
  if (typeof renderLobby === "function") renderLobby();
}
function netOpen(room) {
  if (window.__netMock) {
    NET.tx = { send: (m) => window.__netMock(JSON.stringify(m)) };
    return Promise.resolve();
  }
  if (!ON.sb || !ON.user) return Promise.reject(new Error("Sei offline"));
  return new Promise((res, rej) => {
    const ch = ON.sb.channel("sd-" + room, {
      config: { broadcast: { self: false, ack: false } },
    });
    ch.on("broadcast", { event: "m" }, ({ payload }) => netRx(payload));
    const to = setTimeout(() => rej(new Error("Connessione lenta")), 9000);
    ch.subscribe((st) => {
      if (st === "SUBSCRIBED") {
        clearTimeout(to);
        NET.ch = ch;
        NET.tx = {
          send: (m) => ch.send({ type: "broadcast", event: "m", payload: m }),
        };
        res();
      } else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") {
        clearTimeout(to);
        rej(new Error("Canale non disponibile"));
      }
    });
  });
}
function netSend(m) {
  m.f = myNetId;
  if (NET.tx)
    try {
      NET.tx.send(m);
    } catch (e) {}
}
/* chi sono io per gli altri: personaggio (creato o scelto), skin, assist, team */
function myNetCard() {
  const meC = S.me
    ? { me: S.me }
    : {
        id: (S.last && S.last[0] && S.last[0] !== "me" && S.last[0]) || "kossi",
      };
  if (meC.id) meC.sk = skinOf(meC.id).id;
  const tm = typeof TEAM !== "undefined" && TEAM.mine;
  return {
    v: NETV,
    id: myNetId,
    uid: ON.user ? ON.user.id : null,
    nick: (ON.prof && ON.prof.nickname) || "Giocatore",
    rating: S.prof.rating,
    c: meC,
    assist: S.set.assist,
    tag: tm ? tm.tag : "",
    crest: tm ? tm.crest : null,
  };
}
function cardChar(c, tag) {
  if (c.me) {
    const ch = buildMe(c.me);
    ch.id = tag + ch.id;
    return [ch, ch.skins[0]];
  }
  const ch = CHM[c.id] || CH[0];
  return [ch, ch.skins.find((k) => k.id === c.sk) || ch.skins[0]];
}
const humansIn = (sl) => sl.filter(Boolean).length;
/* ---------------- LOBBY ---------------- */
/* host: crea la stanza. fmt '1v1' parte da sola appena c'è l'avversario; '2v2' la fa partire l'host (o da sola quando è piena, nella rapida) */
async function netHost(room, label, fmt = "1v1", opt = {}) {
  netReset();
  NET = {
    st: "wait",
    room,
    host: true,
    label,
    fmt,
    slots: [null, null, null, null],
    seen: {},
    quick: !!opt.quick,
    code: opt.code || "",
    t0: performance.now(),
  };
  NET.slots[0] = myNetCard();
  onlineMsg(
    label ||
      (fmt === "2v2"
        ? "Lobby 2v2: aspetto gli altri giocatori…"
        : "In attesa di un avversario…"),
  );
  await netOpen(room);
  NET.lastRx = performance.now();
  NET.lbT = setInterval(lobbyTick, 1500);
  lobbyBroadcast();
  renderLobby();
}
async function netJoin(room) {
  netReset();
  NET = { st: "join", room, host: false, t0: performance.now() };
  onlineMsg("Mi collego alla stanza…");
  await netOpen(room);
  onlineMsg(
    "Stanza trovata, aspetto l'host… (deve avere il gioco aperto: se è uscito per mandarti il codice, digli di rientrare)",
  );
  const hi = () => netSend({ k: "hi", card: myNetCard() });
  hi();
  NET.hiT = setInterval(() => {
    if (NET.st === "join" || NET.st === "lobby") hi();
    else clearInterval(NET.hiT);
  }, 1500);
  setTimeout(() => {
    if (NET.st === "join" && NET.room === room) {
      netReset();
      onlineMsg(
        "Nessuna risposta dalla stanza. Controlla il codice e che l'altro abbia il gioco aperto, poi riprova.",
        true,
      );
    }
  }, 60000);
}
function lobbyBroadcast() {
  if (!NET.host) return;
  netSend({
    k: "lobby",
    fmt: NET.fmt,
    slots: NET.slots,
    code: NET.code,
    quick: NET.quick,
  });
}
/* ogni 1,5 s: l'host toglie chi non risponde più e ripete lo stato; i client controllano che l'host ci sia */
function lobbyTick() {
  const now = performance.now();
  if (NET.host && NET.st === "wait") {
    let ch = false;
    NET.slots.forEach((c, s) => {
      if (c && c.id !== myNetId && now - (NET.seen[c.id] || 0) > 9000) {
        NET.slots[s] = null;
        ch = true;
      }
    });
    if (ch) renderLobby();
    lobbyBroadcast();
    autoStartCheck();
  }
  if (!NET.host && NET.st === "lobby" && now - NET.lastRx > 9000) {
    netReset();
    onlineMsg("L'host della stanza non risponde più.", true);
    renderLobby();
  }
}
function freeSlot(pref) {
  const order =
    NET.fmt === "1v1"
      ? [0, 2]
      : pref === 1
        ? [2, 3, 0, 1]
        : pref === 0
          ? [0, 1, 2, 3]
          : [0, 2, 1, 3];
  return order.find((s) => !NET.slots[s]);
}
function autoStartCheck() {
  if (!NET.host || NET.st !== "wait") return;
  const n = humansIn(NET.slots);
  if (NET.fmt === "1v1" && n === 2 && !NET.autoT)
    NET.autoT = setTimeout(() => {
      NET.autoT = 0;
      if (NET.st === "wait" && humansIn(NET.slots) === 2) netStartGame();
    }, 600);
  if (
    NET.fmt === "2v2" &&
    NET.quick &&
    !NET.autoT &&
    (n === 4 || (n >= 2 && performance.now() - NET.t0 > 45000 && teamsOk()))
  )
    NET.autoT = setTimeout(
      () => {
        NET.autoT = 0;
        if (NET.st === "wait") netStartGame();
      },
      n === 4 ? 1500 : 300,
    );
}
const teamsOk = () =>
  !!(NET.slots[0] || NET.slots[1]) && !!(NET.slots[2] || NET.slots[3]);
function lobbyMove(to) {
  if (NET.host) {
    const me = NET.slots.findIndex((c) => c && c.id === myNetId);
    if (me < 0 || NET.slots[to]) return;
    NET.slots[to] = NET.slots[me];
    NET.slots[me] = null;
    lobbyBroadcast();
    renderLobby();
  } else netSend({ k: "move", to });
}
function lobbyLeave() {
  if (NET.st === "lobby" || NET.st === "join") netSend({ k: "leave" });
  if (NET.mm2 && ON.sb)
    ON.sb.rpc(NET.host ? "mm2_close" : "mm2_leave", { p_room: NET.room }).then(
      () => {},
      () => {},
    );
  if (NET.mm && ON.sb)
    ON.sb.rpc("mm_cancel").then(
      () => {},
      () => {},
    );
  netReset();
  openOnline();
}
function netRx(m) {
  if (typeof m === "string") m = JSON.parse(m);
  NET.lastRx = performance.now();
  if (NET.spec) {
    specRx(m);
    return;
  }
  if (m.f && NET.seen) NET.seen[m.f] = performance.now();
  if (NET.st === "play" && m.f && NET.slotOf && NET.slotOf[m.f] !== undefined)
    NET.lastRxS[NET.slotOf[m.f]] = performance.now();
  if (m.k === "old") {
    if (m.to === myNetId) {
      netReset();
      onlineMsg(
        "Le versioni del gioco sono diverse: aggiornate la pagina tutti quanti.",
        true,
      );
    }
    return;
  }
  /* --- lato host --- */
  if (NET.host) {
    if (m.k === "hi") {
      if (!m.card || m.card.v !== NETV) {
        netSend({ k: "old", to: m.f });
        return;
      }
      if (NET.st === "play") {
        if (NET.go && NET.go.slots.some((c) => c && c.id === m.f))
          netSend(NET.go);
        else netSend({ k: "full", to: m.f });
        return;
      }
      if (NET.st !== "wait") return;
      let s = NET.slots.findIndex((c) => c && c.id === m.f);
      if (s < 0) {
        s = freeSlot();
        if (s === undefined) {
          netSend({ k: "full", to: m.f });
          return;
        }
        NET.slots[s] = m.card;
        SFX.click();
        renderLobby();
      } else NET.slots[s] = Object.assign(m.card, {});
      lobbyBroadcast();
      autoStartCheck();
      return;
    }
    if (m.k === "move" && NET.st === "wait") {
      const s = NET.slots.findIndex((c) => c && c.id === m.f);
      if (
        s < 0 ||
        NET.slots[m.to] ||
        m.to < 0 ||
        m.to > 3 ||
        (NET.fmt === "1v1" && m.to % 2)
      )
        return;
      NET.slots[m.to] = NET.slots[s];
      NET.slots[s] = null;
      lobbyBroadcast();
      renderLobby();
      return;
    }
    if (m.k === "leave" && NET.st === "wait") {
      const s = NET.slots.findIndex((c) => c && c.id === m.f);
      if (s >= 0) {
        NET.slots[s] = null;
        lobbyBroadcast();
        renderLobby();
      }
      return;
    }
    if (m.k === "po" && NET.st === "ping" && m.to === myNetId) {
      NET.rtt[m.f] = performance.now() - m.t;
      if (
        NET.slots.every(
          (c) => !c || c.id === myNetId || NET.rtt[c.id] !== undefined,
        )
      )
        netSetup();
      return;
    }
    if (m.k === "spec" && NET.st === "play") {
      specSend();
      return;
    }
  }
  /* --- lato client, prima della partita --- */
  if (
    m.k === "lobby" &&
    !NET.host &&
    (NET.st === "join" || NET.st === "lobby")
  ) {
    const was = NET.st;
    NET.fmt = m.fmt;
    NET.slots = m.slots;
    NET.code = m.code;
    NET.quick = m.quick;
    if (m.slots.some((c) => c && c.id === myNetId)) {
      NET.st = "lobby";
      if (was !== "lobby") {
        SFX.coin();
        clearTimeout(NET.lbT);
        NET.lbT = setInterval(lobbyTick, 1500);
      }
      onlineMsg(
        NET.fmt === "1v1"
          ? "Avversario trovato, si parte…"
          : "Sei nella lobby: aspetta che l'host faccia partire la partita.",
      );
    } else if (was === "lobby") {
      netReset();
      onlineMsg("Sei uscito dalla lobby.", true);
    }
    renderLobby();
    return;
  }
  if (m.k === "full" && m.to === myNetId && NET.st === "join") {
    netReset();
    onlineMsg("La stanza è piena o la partita è già iniziata.", true);
    return;
  }
  if (m.k === "pg" && m.to === myNetId) {
    netSend({ k: "po", t: m.t, to: m.f });
    return;
  }
  if (m.k === "go" && !NET.host && (NET.st === "join" || NET.st === "lobby")) {
    if (!m.slots.some((c) => c && c.id === myNetId)) return;
    NET.go = m;
    netStart(m);
    return;
  }
  /* --- durante la partita --- */
  if (m.k === "in") {
    if (m.s === NET.meS) return;
    if (NET.st !== "play") {
      NET.pre = NET.pre || {};
      NET.pre[m.s] = NET.pre[m.s] || {};
      for (let i = 0; i < m.d.length; i++) NET.pre[m.s][m.t + i] = m.d[i];
      return;
    }
    const R2 = NET.rem[m.s];
    if (!R2) return;
    for (let i = 0; i < m.d.length; i++) {
      R2[m.t + i] = m.d[i];
      histPush(m.s, m.t + i, m.d[i]);
    }
    return;
  }
  if (NET.st !== "play") return;
  if (m.k === "h") {
    const mine = NET.hash[m.t];
    if (mine !== undefined && mine !== m.h) netDesync(m.t);
    else NET.rhash[m.t] = m.h;
  } else if (
    m.k === "bye" &&
    typeof m.s === "number" &&
    NET.human[m.s] &&
    NET.dropAt[m.s] === undefined
  ) {
    applyDrop(m.s, m.last + 1, null, m.s === NET.hostS);
  } else if (
    m.k === "drop" &&
    m.f === NET.hostId &&
    NET.dropAt[m.s] === undefined
  ) {
    applyDrop(m.s, m.from, m.fill, false);
  }
}
/* ---------------- AVVIO PARTITA ---------------- */
/* l'host misura il ping di tutti e sceglie il ritardo degli input in base al più lento */
function netStartGame() {
  if (!NET.host || NET.st !== "wait") return;
  if (!teamsOk()) {
    toast("Serve almeno un giocatore per squadra");
    return;
  }
  NET.st = "ping";
  NET.rtt = {};
  clearTimeout(NET.autoT);
  if (NET.mm2 && ON.sb)
    ON.sb.rpc("mm2_close", { p_room: NET.room }).then(
      () => {},
      () => {},
    );
  if (NET.mm && ON.sb)
    ON.sb.rpc("mm_cancel").then(
      () => {},
      () => {},
    );
  onlineMsg("Misuro la connessione…");
  const t = performance.now();
  NET.slots.forEach((c) => {
    if (c && c.id !== myNetId) netSend({ k: "pg", t, to: c.id });
  });
  setTimeout(() => {
    if (NET.st === "ping") netSetup();
  }, 2500);
  if (humansIn(NET.slots) === 1) netSetup();
}
function netSetup() {
  if (NET.st !== "ping") return;
  const seed = newSeed(),
    R2 = mulberry(seed ^ 0x9e3779b9);
  NET.slots = NET.slots.map((c) =>
    c && (c.id === myNetId || NET.rtt[c.id] !== undefined) ? c : null,
  );
  if (!teamsOk()) {
    NET.st = "wait";
    onlineMsg("Qualcuno non risponde: riprova.", true);
    renderLobby();
    return;
  }
  const used = NET.slots.filter((c) => c && c.c.id).map((c) => c.c.id);
  const pool = CH.map((c) => c.id).filter((id) => !used.includes(id));
  const pick = () =>
    pool.splice(Math.floor(R2() * pool.length), 1)[0] || "kossi";
  const cpu = NET.slots.map((c) => (c ? null : pick()));
  const courts = COURTS.filter((c) => S.courts.includes(c.id));
  const rtt = Math.max(0, ...Object.values(NET.rtt));
  const hum = NET.slots.map(Boolean),
    even = hum[0] + hum[1] === hum[2] + hum[3];
  NET.go = {
    k: "go",
    v: NETV,
    seed,
    court: courts[Math.floor(R2() * courts.length)].id,
    fmt: NET.fmt,
    slots: NET.slots,
    cpu,
    d: clamp(Math.round(rtt / 2 / 16.67) + 5, 6, 20),
    rtt: Math.round(rtt),
    ranked: even,
    host: myNetId,
  };
  netSend(NET.go);
  netStart(NET.go);
}
function netStart(g) {
  const meS = g.slots.findIndex((c) => c && c.id === myNetId);
  const chars = [],
    skins = [];
  g.slots.forEach((c, s) => {
    if (c) {
      const [ch, sk] = cardChar(c.c, "s" + s);
      chars[s] = ch;
      skins[s] = sk;
    } else {
      const ch = CHM[g.cpu[s]] || CH[s];
      chars[s] = ch;
      skins[s] = ch.skins[0];
    }
  });
  const D = g.d || NETD,
    pre = NET.pre || {},
    neutral = { jx: 0, jy: 0, p: 0, r: null, h: null, a: 0 },
    human = g.slots.map(Boolean);
  Object.assign(NET, {
    st: "play",
    meS,
    d: D,
    rtt: g.rtt,
    human,
    loc: {},
    rem: {},
    hash: {},
    rhash: {},
    gen: D,
    buf: [],
    bufT: D,
    lastFlush: 0,
    lastRx: performance.now(),
    lastRxS: {},
    dropAt: {},
    slotOf: {},
    hostId: g.host,
    hostS: g.slots.findIndex((c) => c && c.id === g.host),
    fmt: g.fmt,
    cards: g.slots,
    ranked: g.ranked,
    hist: [0, 1, 2, 3].map(() => ({
      ev: [[0, neutral]],
      last: D - 1,
      ls: JSON.stringify(neutral),
    })),
  });
  g.slots.forEach((c, s) => {
    if (!c) return;
    NET.slotOf[c.id] = s;
    NET.lastRxS[s] = performance.now();
    if (s !== meS) {
      NET.rem[s] = {};
      for (let t = 0; t < D; t++) NET.rem[s][t] = neutral;
      const P2 = pre[s] || {};
      Object.assign(NET.rem[s], P2);
      Object.keys(P2)
        .map(Number)
        .sort((a, b) => a - b)
        .forEach((t) => histPush(s, t, P2[t]));
    }
  });
  for (let t = 0; t < D; t++) NET.loc[t] = neutral;
  NET.pre = null;
  GM.netPending = Object.assign(
    { meS, human, assist: g.slots.map((c) => (c ? c.assist : 0)) },
    netRatingInfo(),
  );
  clearInterval(NET.pingT);
  clearInterval(NET.lbT);
  clearInterval(NET.hiT);
  newMatch(
    "play",
    chars,
    skins,
    CTM[g.court] || COURTS[0],
    0,
    1,
    2,
    g.ranked,
    g.seed,
  );
  frSetStatus("online", NET.room);
  cgGame(true);
  $("#trBar").hidden = true;
  show("game");
  lastLbl = "";
  lastMeter = -1;
  $("#pauseOv").classList.remove("on");
  $("#endOv").classList.remove("on");
  showPop(null);
  playMusic("match");
  SFX.whistle();
  const opp = g.slots
    .filter((c, s) => c && slotTeam(s) !== slotTeam(meS))
    .map((c) => c.nick);
  bigTxt(
    opp.length
      ? ("VS " + opp.join(" + ")).toUpperCase().slice(0, 22)
      : "2 VS 2",
    "#ffd400",
    1.6,
  );
}
/* ---------------- PASSO LOGICO ---------------- */
/* genera l'input locale (per il futuro) e controlla che ci siano quelli degli altri giocatori veri */
function netReady() {
  if (NET.st !== "play") return false;
  while (NET.gen < GM.tick + NET.d) {
    const e = sampleLocal();
    NET.loc[NET.gen] = e;
    histPush(NET.meS, NET.gen, e);
    NET.buf.push(e);
    NET.gen++;
  }
  if (NET.buf.length >= NETB) netFlush();
  const t = GM.tick;
  let ok = true;
  for (let s = 0; s < 4; s++) {
    if (!NET.human[s] || s === NET.meS) continue;
    if (NET.dropAt[s] !== undefined && t >= NET.dropAt[s]) continue;
    if (!NET.rem[s][t]) {
      ok = false;
      break;
    }
  }
  if (!ok && NET.buf.length) netFlush();
  return ok;
}
function netFlush() {
  if (!NET.buf.length) return;
  netSend({ k: "in", s: NET.meS, t: NET.bufT, d: NET.buf });
  NET.bufT += NET.buf.length;
  NET.buf = [];
  NET.lastFlush = performance.now();
}
function netInputStep() {
  const t = GM.tick;
  // stesso ordine su tutti i telefoni: posto 0, 1, 2, 3
  for (let s = 0; s < 4; s++) {
    if (!NET.human[s]) continue;
    const p = slotP(s);
    if (NET.dropAt[s] !== undefined && t >= NET.dropAt[s]) {
      if (p.in) {
        p.in = null;
        floatTxt("CPU", p, "#aab2c2");
      }
      continue;
    }
    applyIn(p, s === NET.meS ? NET.loc[t] : NET.rem[s][t]);
  }
  delete NET.loc[t - 2];
  for (const s in NET.rem) delete NET.rem[s][t - HIST_KEEP];
  if (t % 120 === 0 && t > 0) {
    const h = stateHash();
    NET.hash[t] = h;
    netSend({ k: "h", t, h, s: NET.meS });
    if (NET.rhash[t] !== undefined && NET.rhash[t] !== h) netDesync(t);
    delete NET.hash[t - 1200];
    delete NET.rhash[t - 1200];
  }
}
/* un giocatore è uscito: dal passo "from" lo guida la CPU. Chi ha già superato quel passo non è più sincronizzato */
function applyDrop(s, from, fill, hostGone) {
  if (GM.over || GM.state === "end") return;
  if (hostGone) {
    netEnd("L'host è uscito: partita annullata.", false);
    return;
  }
  if (fill) {
    const R2 = NET.rem[s] || (NET.rem[s] = {});
    let cur = null,
      k = 0;
    for (let t = fill.a; t < from; t++) {
      while (k < fill.ev.length && fill.ev[k][0] <= t) {
        cur = fill.ev[k][1];
        k++;
      }
      if (cur && !R2[t]) R2[t] = cur;
    }
  }
  if (GM.tick > from) {
    netDesync(GM.tick);
    return;
  }
  NET.dropAt[s] = from;
  const c = NET.cards[s];
  toast((c ? c.nick : "Un giocatore") + " è uscito: lo sostituisce la CPU");
  const oppHumans = [0, 1, 2, 3].filter(
    (x) =>
      NET.human[x] &&
      slotTeam(x) !== slotTeam(NET.meS) &&
      NET.dropAt[x] === undefined,
  );
  if (!oppHumans.length && NET.ranked)
    setTimeout(
      () => netEnd("Gli avversari hanno abbandonato: vinci a tavolino.", true),
      400,
    );
}
function netFrame(now) {
  if (NET.st !== "play") return;
  if (NET.buf.length && now - NET.lastFlush > 70) netFlush();
  if (now - (NET.lastHb || 0) > 1000) {
    NET.lastHb = now;
    netSend({ k: "hb" });
  }
  if (GM.state === "end") return;
  const hostSilent =
    NET.meS !== NET.hostS && now - (NET.lastRxS[NET.hostS] || 0) > NET_TIMEOUT;
  if (hostSilent) {
    netEnd("Connessione con l'host persa: partita annullata.", false);
    return;
  }
  if (now - NET.lastRx > NET_TIMEOUT) {
    netEnd("Connessione persa.", false);
    return;
  }
  // l'host decide chi è uscito senza salutare e lo comunica a tutti, con gli ultimi input che ha ricevuto
  if (NET.meS === NET.hostS)
    for (let s = 0; s < 4; s++) {
      if (!NET.human[s] || s === NET.meS || NET.dropAt[s] !== undefined)
        continue;
      if (now - (NET.lastRxS[s] || now) < DROP_MS) continue;
      const R2 = NET.rem[s];
      let last = GM.tick - 1;
      while (R2[last + 1]) last++;
      const from = Math.max(GM.tick, last + 1);
      const a = Math.max(0, from - HIST_KEEP + 10),
        ev = [];
      let prev = "";
      for (let t = a; t < from; t++) {
        const e = R2[t];
        if (!e) continue;
        const js = JSON.stringify(e);
        if (js !== prev) {
          ev.push([t, e]);
          prev = js;
        }
      }
      netSend({ k: "drop", s, from, fill: { a, ev } });
      applyDrop(s, from, null, false);
    }
}
function netDesync(t) {
  console.warn("desync al passo", t);
  netEnd(
    "Partita interrotta: i telefoni non erano più sincronizzati. Riprova.",
    false,
  );
}
function netEnd(msg, iWin) {
  if (NET.st !== "play") return;
  netFlush();
  NET.st = "done";
  netSend({ k: "bye", s: NET.meS, last: NET.gen - 1 });
  const ranked = NET.ranked,
    A = GM.teams[GM.meT || 0],
    B = GM.teams[1 - (GM.meT || 0)],
    ri = netRatingInfo();
  netReset();
  GM.net = null;
  toast(msg);
  if (iWin && ranked) {
    submitMatch({
      ranked: true,
      online: true,
      n: 2,
      win: true,
      me: Math.max(A.score, B.score + 1),
      oppPts: B.score,
      aces: 0,
      spk: 0,
      sup: 0,
      seed: GM.seed,
      oppR: ri.oppR,
      mate: ri.mate,
    }).then(
      () => {},
      () => {},
    );
    S.prof.m++;
    S.prof.w++;
    save();
  }
  GM.meT = 0;
  GM.meI = 0;
  toMenu();
}
function netQuit() {
  if (NET.st === "play") {
    netFlush();
    netSend({ k: "bye", s: NET.meS, last: NET.gen - 1 });
    NET.st = "done";
  } else if (NET.st === "lobby" || NET.st === "join") netSend({ k: "leave" });
  netReset();
  GM.net = null;
  GM.meT = 0;
  GM.meI = 0;
}
/* rating medio degli avversari veri e compagno vero (servono al calcolo ELO sul server) */
function netRatingInfo() {
  if (!NET.cards) return {};
  const me = NET.meS,
    opp = NET.cards.filter((c, s) => c && slotTeam(s) !== slotTeam(me)),
    mate = NET.cards[me ^ 1];
  return {
    oppR: opp.length
      ? Math.round(
          opp.reduce((a, c) => a + (+c.rating || 1000), 0) / opp.length,
        )
      : null,
    mate: (mate && mate.uid) || null,
  };
}
/* ---------------- SCHERMATA ONLINE ---------------- */
let ONTAB = "1v1";
function onlineMsg(t, err) {
  const e = $("#onMsg");
  if (e) {
    e.textContent = t;
    e.classList.toggle("err", !!err);
  }
  const c = $("#onCancel");
  if (c)
    c.style.display =
      (NET.st === "wait" ||
        NET.st === "join" ||
        NET.st === "mm" ||
        NET.st === "ping" ||
        NET.st === "lobby") &&
      !inLobbyView()
        ? ""
        : "none";
}
const inLobbyView = () =>
  NET.fmt === "2v2" &&
  (NET.st === "wait" || NET.st === "lobby" || NET.st === "ping");
function openOnline() {
  if (NET.st !== "wait" && NET.st !== "lobby") netQuit();
  show("online");
  onTab(ONTAB);
  const ok = ON.state === "on";
  if (!inLobbyView())
    onlineMsg(
      ok
        ? ONTAB === "1v1"
          ? "Sfida un altro giocatore 1 contro 1: ognuno col suo personaggio, il compagno lo guida la CPU. Partite da 3 minuti, valgono per la classifica."
          : "2 contro 2 con giocatori veri: crea una lobby e invita gli amici, oppure entra in una partita rapida. I posti vuoti li prende la CPU."
        : ON.state === "conn"
          ? "Mi sto collegando…"
          : "Online non disponibile: " +
            (ON.err || "nessuna connessione") +
            ".",
      !ok,
    );
  $$("#online [data-on]").forEach((b) => (b.disabled = !ok));
  renderLobby();
}
function onTab(t) {
  ONTAB = t;
  $$("#onTabs button").forEach((b) =>
    b.classList.toggle("on", b.dataset.t === t),
  );
  $("#on1").hidden = t !== "1v1";
  $("#on2").hidden = t !== "2v2";
}
$$("#onTabs button").forEach(
  (b) =>
    (b.onclick = () => {
      SFX.click();
      if (NET.st !== "idle" && NET.st !== "done") {
        toast("Prima esci dalla stanza");
        return;
      }
      onTab(b.dataset.t);
      openOnline();
    }),
);
const CODE_CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => {
  let c = "";
  for (let i = 0; i < 4; i++)
    c += CODE_CH[Math.floor(Math.random() * CODE_CH.length)];
  return c;
};
$("#onQuick").onclick = async () => {
  SFX.click();
  try {
    netReset();
    NET.st = "mm";
    onlineMsg("Cerco un avversario…");
    const { data, error } = await ON.sb.rpc("mm_find", {
      p_rating: S.prof.rating,
    });
    if (error) throw error;
    if (data.host) {
      await netHost(
        data.room,
        "Cerco un avversario… (puoi annullare quando vuoi)",
        "1v1",
      );
      NET.mm = true;
      NET.pingT = setInterval(
        () =>
          ON.sb.rpc("mm_ping").then(
            () => {},
            () => {},
          ),
        15000,
      );
    } else await netJoin(data.room);
  } catch (e) {
    netReset();
    onlineMsg("Errore: " + (e.message || e), true);
  }
};
$("#onCreate").onclick = async () => {
  SFX.click();
  const code = newCode();
  try {
    await netHost(
      "p-" + code,
      "Codice stanza: " + code + " · fallo inserire al tuo amico",
      "1v1",
      { code },
    );
    $("#onCode").value = code;
  } catch (e) {
    netReset();
    onlineMsg("Errore: " + (e.message || e), true);
  }
};
async function joinCode(inp) {
  const code = $(inp).value.trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(code)) {
    onlineMsg("Il codice è di 4 caratteri.", true);
    return;
  }
  try {
    await netJoin("p-" + code);
  } catch (e) {
    netReset();
    onlineMsg("Errore: " + (e.message || e), true);
  }
}
$("#onJoin").onclick = () => {
  SFX.click();
  joinCode("#onCode");
};
$("#onJoin2").onclick = () => {
  SFX.click();
  joinCode("#onCode2");
};
$("#onCancel").onclick = () => {
  SFX.click();
  lobbyLeave();
};
/* 2v2: lobby privata con codice, oppure rapida (il server riempie le stanze aperte fino a 4) */
$("#onLobby").onclick = async () => {
  SFX.click();
  const code = newCode();
  try {
    await netHost("p-" + code, "Lobby 2v2 · codice " + code, "2v2", { code });
    $("#onCode2").value = code;
    onlineMsg(
      "Lobby creata: invita gli amici con il codice " +
        code +
        " o dal tasto Invita.",
    );
  } catch (e) {
    netReset();
    onlineMsg("Errore: " + (e.message || e), true);
  }
};
$("#onQuick2").onclick = async () => {
  SFX.click();
  try {
    netReset();
    NET.st = "mm";
    onlineMsg("Cerco una partita 2v2…");
    const { data, error } = await ON.sb.rpc("mm2_find", {
      p_rating: S.prof.rating,
    });
    if (error) throw error;
    if (data.host) {
      await netHost(
        data.room,
        "Partita rapida 2v2: aspetto altri giocatori…",
        "2v2",
        { quick: true },
      );
      NET.mm2 = true;
      NET.pingT = setInterval(
        () =>
          ON.sb.rpc("mm2_ping", { p_room: NET.room }).then(
            () => {},
            () => {},
          ),
        15000,
      );
      onlineMsg(
        "Partita rapida 2v2: si parte quando siete in 4 (dopo 45 secondi i posti vuoti li prende la CPU).",
      );
    } else {
      await netJoin(data.room);
      NET.mm2 = true;
    }
  } catch (e) {
    netReset();
    const old =
      e && (e.code === "PGRST202" || /Could not find/i.test(e.message || ""));
    onlineMsg(
      old
        ? "La partita rapida 2v2 non è ancora attiva sul server: intanto crea una lobby e invita gli amici col codice."
        : "Errore: " + (e.message || e),
      true,
    );
  }
};
/* lobby: due squadre da due posti. Tocchi un posto vuoto per spostarti */
function renderLobby() {
  const el = $("#lobby");
  if (!el) return;
  const on = inLobbyView();
  el.hidden = !on;
  const mn = $("#onMain");
  if (mn) mn.hidden = on;
  if (!on) return;
  if (ONTAB !== "2v2") onTab("2v2");
  const esc = (s) =>
    String(s == null ? "" : s).replace(
      /[&<>"']/g,
      (c) => "&#" + c.charCodeAt(0) + ";",
    );
  const me = NET.slots.findIndex((c) => c && c.id === myNetId);
  const cell = (s) => {
    const c = NET.slots[s];
    if (!c)
      return `<button class="lslot empty" data-mv="${s}"><b>CPU</b><small>${(me >= 0 && slotTeam(me) !== slotTeam(s)) || me >= 0 ? "Tocca per spostarti qui" : "Posto libero"}</small></button>`;
    return `<div class="lslot${c.id === myNetId ? " me" : ""}">${c.crest ? crestSVG(c.crest, 22) : ""}<span><b>${esc(c.nick)}</b><small>${c.tag ? "[" + esc(c.tag) + "] " : ""}${c.rating} · ${league(c.rating)[1]}</small></span></div>`;
  };
  const n = humansIn(NET.slots);
  el.innerHTML = `<div class="lteams"><div class="lteam t0"><h3>Squadra blu</h3>${cell(0)}${cell(1)}</div><span class="vs">VS</span><div class="lteam t1"><h3>Squadra rossa</h3>${cell(2)}${cell(3)}</div></div>
  <p class="lmsg">${NET.code ? "Codice lobby <b>" + NET.code + "</b> · " : ""}${n}/4 giocatori · ${NET.host ? (teamsOk() ? (n === 4 && !NET.quick ? "lobby piena: puoi iniziare" : NET.quick ? "si parte da sola quando siete in 4" : "puoi iniziare: i posti vuoti li prende la CPU") : "serve almeno un giocatore per squadra") : "l'host fa partire la partita"}</p>
  <div class="onRow">${NET.host && !NET.quick ? `<button class="btn" id="lbStart"${teamsOk() && NET.st === "wait" ? "" : " disabled"}>Inizia</button>` : ""}${NET.code ? '<button class="btn dark" id="lbInv">Invita (link)</button>' : ""}<button class="btn red" id="lbLeave">Esci</button></div>`;
  el.querySelectorAll("[data-mv]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        lobbyMove(+b.dataset.mv);
      }),
  );
  const st = $("#lbStart");
  if (st)
    st.onclick = () => {
      SFX.click();
      netStartGame();
    };
  const iv = $("#lbInv");
  if (iv)
    iv.onclick = () => {
      SFX.click();
      shareCode(NET.code, true);
    };
  $("#lbLeave").onclick = () => {
    SFX.click();
    lobbyLeave();
  };
}

/* l'host spesso esce dal gioco per mandare il codice: al rientro mi ricollego alla stanza */
document.addEventListener("visibilitychange", () => {
  if (
    document.hidden ||
    !(NET.st === "wait" || NET.st === "join" || NET.st === "lobby")
  )
    return;
  const ch = NET.ch;
  if (!ch || window.__netMock) return;
  if (ch.state === "joined") return;
  const room = NET.room;
  if (NET.host) {
    const keep = {
      slots: NET.slots,
      fmt: NET.fmt,
      code: NET.code,
      quick: NET.quick,
      label: NET.label,
      mm2: NET.mm2,
    };
    netHost(room, keep.label, keep.fmt, { code: keep.code, quick: keep.quick })
      .then(() => {
        NET.slots = keep.slots;
        NET.mm2 = keep.mm2;
        NET.slots.forEach((c) => {
          if (c) NET.seen[c.id] = performance.now();
        });
        lobbyBroadcast();
        renderLobby();
      })
      .catch((e) => onlineMsg("Errore: " + (e.message || e), true));
  } else
    netJoin(room).catch((e) => onlineMsg("Errore: " + (e.message || e), true));
});
/* invito con link: chi lo apre entra direttamente nella stanza */
function inviteLink(code) {
  return location.origin + location.pathname + "#" + code;
}
async function shareCode(code, two) {
  const url = inviteLink(code),
    txt =
      (two
        ? "Giochiamo 2 contro 2 a Smash Duo! 🏐"
        : "Sfidami a Smash Duo! 🏐") +
      "\nCODICE: " +
      code +
      "\nHai l'app? Aprila → Online → Entra con codice.\nNon ce l'hai? Tocca il link:";
  try {
    if (navigator.share) {
      await navigator.share({ title: "Smash Duo", text: txt, url });
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(txt + " " + url);
    toast("Link copiato: incollalo ai tuoi amici");
  } catch (e) {
    toast(url);
  }
}
$("#onShare").onclick = () => {
  SFX.click();
  const code = ($("#onCode").value || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(code) || !NET.host) {
    onlineMsg("Prima crea la stanza.", true);
    return;
  }
  shareCode(code, false);
};
function autoJoinFromLink() {
  const m = /^#([A-Z0-9]{4})$/.exec((location.hash || "").toUpperCase());
  if (!m) return;
  const code = m[1];
  history.replaceState(null, "", location.pathname);
  const join = () => {
    show("online");
    $("#onCode").value = code;
    netJoin("p-" + code).catch((e) =>
      onlineMsg("Errore: " + (e.message || e), true),
    );
  };
  // aperto da un link (es. dentro WhatsApp): chi ha l'app installata può aprirla e mettere il codice, così gioca a schermo intero
  const go = () => {
    if (STANDALONE || window.CG_BUILD) {
      join();
      return;
    }
    $("#linkCode").textContent = code;
    $("#linkOv").classList.add("on");
    $("#linkHere").onclick = () => {
      SFX.click();
      $("#linkOv").classList.remove("on");
      join();
    };
    $("#linkCopy").onclick = async () => {
      SFX.click();
      try {
        await navigator.clipboard.writeText(code);
        toast("Codice copiato: " + code);
      } catch (e) {
        toast("Codice: " + code);
      }
    };
  };
  if (ON.state === "on") go();
  else {
    let n = 0;
    const iv = setInterval(() => {
      if (ON.state === "on") {
        clearInterval(iv);
        go();
      } else if (++n > 40) {
        clearInterval(iv);
        toast("Online non disponibile: riprova tra poco");
      }
    }, 250);
  }
}

/* ============ SPETTATORE ============
   Chi guarda riceve dall'host lo storico degli input di tutti i giocatori veri (solo i cambi) e poi quelli in diretta:
   ricostruisce la partita identica sul suo telefono. Non manda comandi e non incide sulla partita. */
function histPush(s, t, e) {
  const h = NET.hist && NET.hist[s];
  if (!h || t <= h.last) return;
  const js = JSON.stringify(e);
  if (js !== h.ls) {
    h.ev.push([t, e]);
    h.ls = js;
  }
  h.last = t;
}
function specSend() {
  const H = NET.hist;
  if (!H) return;
  const CHK = 300,
    n = Math.max(1, Math.ceil(Math.max(...H.map((h) => h.ev.length)) / CHK));
  for (let i = 0; i < n; i++)
    netSend({
      k: "sg",
      i,
      n,
      go: i === 0 ? NET.go : undefined,
      drop: NET.dropAt,
      ev: H.map((h) => h.ev.slice(i * CHK, (i + 1) * CHK)),
      last: H.map((h) => h.last),
    });
}
async function netSpectate(room, nick) {
  netReset();
  NET = {
    st: "spec",
    spec: true,
    room,
    parts: {},
    S: [{}, {}, {}, {}],
    last: [-1, -1, -1, -1],
    t0: performance.now(),
    nick,
  };
  show("online");
  onlineMsg("Mi collego alla partita di " + (nick || "un amico") + "…");
  await netOpen(room);
  NET.lastRx = performance.now();
  const ask = () => netSend({ k: "spec" });
  ask();
  NET.hiT = setInterval(() => {
    if (NET.st === "spec") ask();
    else clearInterval(NET.hiT);
  }, 1500);
  setTimeout(() => {
    if (NET.spec && NET.st === "spec" && NET.room === room) {
      netReset();
      onlineMsg("La partita non risponde: forse è appena finita.", true);
    }
  }, 15000);
}
function specFill(s, t, e) {
  NET.S[s][t] = e;
  if (t > NET.last[s]) NET.last[s] = t;
}
function specRx(m) {
  if (m.k === "in" && m.s >= 0 && m.s < 4) {
    for (let i = 0; i < m.d.length; i++) specFill(m.s, m.t + i, m.d[i]);
    return;
  }
  if (m.k === "bye" && NET.go && m.f === NET.go.host) {
    specEnd("La partita è finita.");
    return;
  }
  if (
    m.k === "bye" &&
    typeof m.s === "number" &&
    NET.drop &&
    NET.drop[m.s] === undefined
  ) {
    NET.drop[m.s] = m.last + 1;
    return;
  }
  if (m.k === "drop" && NET.drop && NET.drop[m.s] === undefined) {
    NET.drop[m.s] = m.from;
    return;
  }
  if (m.k === "sg" && NET.st === "spec") {
    NET.parts[m.i] = m;
    if (m.go) NET.go = m.go;
    if (Object.keys(NET.parts).length < m.n || !NET.go) return;
    clearInterval(NET.hiT);
    NET.drop = Object.assign({}, m.drop || {});
    for (let s = 0; s < 4; s++) {
      const E = [];
      for (let i = 0; i < m.n; i++) E.push(...NET.parts[i].ev[s]);
      const lastT = m.last[s];
      for (let k = 0; k < E.length; k++) {
        const t0 = E[k][0],
          t1 = k + 1 < E.length ? E[k + 1][0] - 1 : lastT;
        for (let t = t0; t <= t1; t++) if (!NET.S[s][t]) NET.S[s][t] = E[k][1];
      }
      if (lastT > NET.last[s]) NET.last[s] = lastT;
    }
    specStart(NET.go);
  }
}
function specStart(g) {
  const chars = [],
    skins = [];
  g.slots.forEach((c, s) => {
    if (c) {
      const [ch, sk] = cardChar(c.c, "s" + s);
      chars[s] = ch;
      skins[s] = sk;
    } else {
      const ch = CHM[g.cpu[s]] || CH[s];
      chars[s] = ch;
      skins[s] = ch.skins[0];
    }
  });
  NET.st = "watch";
  NET.human = g.slots.map(Boolean);
  frSetStatus("spec");
  NET.d = g.d || NETD;
  NET.lastRx = performance.now();
  GM.netPending = {
    spec: true,
    human: NET.human,
    assist: g.slots.map((c) => (c ? c.assist : 0)),
  };
  newMatch(
    "play",
    chars,
    skins,
    CTM[g.court] || COURTS[0],
    0,
    1,
    2,
    false,
    g.seed,
  );
  show("game");
  ctr.hidden = true;
  hud.classList.add("spec");
  $("#specBar").hidden = false;
  const nm = (s) => (g.slots[s] ? g.slots[s].nick : "CPU");
  $("#specName").textContent =
    g.fmt === "2v2"
      ? nm(0) + " + " + nm(1) + " vs " + nm(2) + " + " + nm(3)
      : nm(0) + " vs " + nm(2);
  lastLbl = "";
  lastMeter = -1;
  showPop(null);
  playMusic("match");
}
const specLive = (s, t) =>
  NET.human[s] && !(NET.drop[s] !== undefined && t >= NET.drop[s]);
function specReady() {
  if (NET.st !== "watch") return false;
  const t = GM.tick;
  for (let s = 0; s < 4; s++) if (specLive(s, t) && !NET.S[s][t]) return false;
  return true;
}
function specInputStep() {
  const t = GM.tick;
  if (t % 120 === 0 && t > 0) {
    NET.shash = NET.shash || {};
    NET.shash[t] = stateHash();
  }
  for (let s = 0; s < 4; s++) {
    if (!NET.human[s]) continue;
    const p = slotP(s);
    if (!specLive(s, t)) {
      if (p.in) p.in = null;
      continue;
    }
    applyIn(p, NET.S[s][t]);
    delete NET.S[s][t - 2];
  }
}
function specLag() {
  let m = 1e9;
  for (let s = 0; s < 4; s++)
    if (specLive(s, GM.tick)) m = Math.min(m, NET.last[s]);
  return (m === 1e9 ? GM.tick : m) - GM.tick;
}
function specEnd(msg) {
  if (!NET.spec) return;
  netReset();
  GM.net = null;
  $("#specBar").hidden = true;
  hud.classList.remove("spec");
  toast(msg);
  toMenu();
}
$("#specExit").onclick = () => {
  SFX.click();
  specEnd("Hai smesso di guardare.");
};
/* indietro dalla schermata online: se sei in una stanza ne esci */
$("#online [data-back]").onclick = () => {
  SFX.click();
  if (["wait", "join", "lobby", "mm", "ping"].includes(NET.st)) lobbyLeave();
  show("menu");
};
