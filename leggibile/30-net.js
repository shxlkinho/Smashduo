/* ============ MULTIPLAYER ONLINE 1v1 ============
   Lockstep deterministico: i due telefoni simulano la stessa partita (stesso seed) e si scambiano
   solo gli input. L'input locale vale NETD passi dopo (ritardo fisso), così di solito arriva in tempo;
   se manca l'input dell'altro per il passo corrente, si aspetta. Ogni 2 secondi si confronta un hash
   dello stato per scoprire subito eventuali desync. Trasporto: Supabase Realtime (broadcast). */
const NETV = 1,
  NETD = 10,
  NETB = 4,
  NET_TIMEOUT = 7000;
var NET = { st: "idle" };
function netReset() {
  if (NET.ch && ON.sb)
    try {
      ON.sb.removeChannel(NET.ch);
    } catch (e) {}
  clearInterval(NET.hiT);
  clearInterval(NET.pingT);
  NET = { st: "idle" };
}
function netOpen(room) {
  if (window.__netMock) {
    NET.tx = { send: (m) => window.__netMock(JSON.stringify(m)) };
    return Promise.resolve();
  }
  if (!ON.sb || !ON.user) return Promise.reject(new Error("Sei offline"));
  return new Promise((res, rej) => {
    const ch = ON.sb.channel("sd-" + room, { config: { broadcast: { self: false, ack: false } } });
    ch.on("broadcast", { event: "m" }, ({ payload }) => netRx(payload));
    const to = setTimeout(() => rej(new Error("Connessione lenta")), 9000);
    ch.subscribe((st) => {
      if (st === "SUBSCRIBED") {
        clearTimeout(to);
        NET.ch = ch;
        NET.tx = { send: (m) => ch.send({ type: "broadcast", event: "m", payload: m }) };
        res();
      } else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") {
        clearTimeout(to);
        rej(new Error("Canale non disponibile"));
      }
    });
  });
}
function netSend(m) {
  if (NET.tx)
    try {
      NET.tx.send(m);
    } catch (e) {}
}
/* chi sono io per l'altro: personaggio (creato o scelto), skin, assist */
function myNetCard() {
  const meC = S.me ? { me: S.me } : { id: (S.last && S.last[0]) || "kossi" };
  if (meC.id) meC.sk = skinOf(meC.id).id;
  return {
    v: NETV,
    nick: (ON.prof && ON.prof.nickname) || "Giocatore",
    rating: S.prof.rating,
    c: meC,
    assist: S.set.assist,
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
/* --- avvio: host (crea) o guest (entra) --- */
async function netHost(room, label) {
  netReset();
  NET = { st: "wait", room, host: true, label };
  onlineMsg(label || "In attesa di un avversario…");
  await netOpen(room);
  NET.lastRx = performance.now();
}
async function netJoin(room) {
  netReset();
  NET = { st: "join", room, host: false, t0: performance.now() };
  onlineMsg("Mi collego alla stanza…");
  await netOpen(room);
  onlineMsg(
    "Stanza trovata, aspetto l'altro giocatore… (deve avere il gioco aperto: se è uscito per mandarti il codice, digli di rientrare)",
  );
  const hi = () => netSend({ k: "hi", card: myNetCard() });
  hi();
  NET.hiT = setInterval(() => {
    if (NET.st === "join") hi();
    else clearInterval(NET.hiT);
  }, 1000);
  setTimeout(() => {
    if (NET.st === "join" && NET.room === room) {
      netReset();
      onlineMsg(
        "Nessuna risposta dalla stanza. Controlla il codice e che l'altro abbia il gioco aperto, poi riprova.",
        true,
      );
    }
  }, 90000);
}
function netRx(m) {
  if (typeof m === "string") m = JSON.parse(m);
  NET.lastRx = performance.now();
  if (m.k === "hi" && NET.host) {
    if (m.card.v !== NETV) {
      netSend({ k: "old" });
      return;
    }
    if (NET.st === "wait") {
      NET.st = "ping";
      NET.guest = m.card;
    }
    if (NET.st === "ping") netSend({ k: "pg", t: performance.now() });
    else if (NET.st === "play") netSend(NET.go);
    return;
  }
  if (m.k === "pg" && !NET.host) {
    netSend({ k: "po", t: m.t });
    return;
  }
  // l'host misura il ping e sceglie il ritardo degli input in base alla rete
  if (m.k === "po" && NET.host && NET.st === "ping") {
    const rtt = performance.now() - m.t;
    netSetup(NET.guest, clamp(Math.round(rtt / 2 / 16.67) + 5, 6, 20), rtt);
    return;
  }
  if (m.k === "go" && !NET.host && NET.st === "join") {
    NET.go = m;
    netStart(m);
    return;
  }
  if (m.k === "old") {
    netReset();
    onlineMsg("Le versioni del gioco sono diverse: aggiornate la pagina tutti e due.", true);
    return;
  }
  if (m.k === "in" && NET.st !== "play") {
    NET.pre = NET.pre || {};
    for (let i = 0; i < m.d.length; i++) NET.pre[m.t + i] = m.d[i];
    return;
  }
  if (NET.st !== "play") return;
  if (m.k === "in") {
    for (let i = 0; i < m.d.length; i++) NET.rem[m.t + i] = m.d[i];
  } else if (m.k === "h") {
    const mine = NET.hash[m.t];
    if (mine !== undefined && mine !== m.h) netDesync(m.t);
    else NET.rhash[m.t] = m.h;
  } else if (m.k === "bye") {
    netEnd("L'avversario ha abbandonato: vinci a tavolino.", true);
  }
}
/* l'host decide tutto il resto (campo, compagni CPU, seed) e lo manda all'altro */
function netSetup(guest, d, rtt) {
  const seed = newSeed(),
    R2 = mulberry(seed ^ 0x9e3779b9);
  const own = myNetCard();
  const pool = CH.map((c) => c.id).filter((id) => id !== own.c.id && id !== guest.c.id);
  const pick = () => pool.splice(Math.floor(R2() * pool.length), 1)[0];
  const courts = COURTS.filter((c) => S.courts.includes(c.id));
  NET.go = {
    k: "go",
    v: NETV,
    seed,
    court: courts[Math.floor(R2() * courts.length)].id,
    pts: 11,
    cards: [own, guest],
    mates: [pick(), pick()],
    d,
    rtt: Math.round(rtt),
  };
  netStart(NET.go);
}
function netStart(g) {
  const meT = NET.host ? 0 : 1;
  const [c0, s0] = cardChar(g.cards[0].c, "h");
  const [c1, s1] = cardChar(g.cards[1].c, "g");
  const m0 = CHM[g.mates[0]],
    m1 = CHM[g.mates[1]];
  const D = g.d || NETD,
    pre = NET.pre || {};
  Object.assign(NET, {
    st: "play",
    meT,
    d: D,
    rtt: g.rtt,
    loc: {},
    rem: {},
    hash: {},
    rhash: {},
    gen: D,
    buf: [],
    bufT: D,
    lastFlush: 0,
    lastRx: performance.now(),
    opp: g.cards[1 - meT],
  });
  const neutral = { jx: 0, jy: 0, p: 0, r: null, h: null, a: 0 };
  for (let t = 0; t < D; t++) {
    NET.loc[t] = neutral;
    NET.rem[t] = neutral;
  }
  Object.assign(NET.rem, pre);
  NET.pre = null;
  GM.netPending = { meT, assist: [g.cards[0].assist, g.cards[1].assist] };
  clearInterval(NET.pingT);
  if (NET.host && ON.sb)
    ON.sb.rpc("mm_cancel").then(
      () => {},
      () => {},
    );
  newMatch(
    "play",
    [c0, m0, c1, m1],
    [s0, m0.skins[0], s1, m1.skins[0]],
    CTM[g.court] || COURTS[0],
    g.pts,
    1,
    2,
    true,
    g.seed,
  );
  show("game");
  lastLbl = "";
  lastMeter = -1;
  $("#pauseOv").classList.remove("on");
  $("#endOv").classList.remove("on");
  showPop(null);
  playMusic("match");
  SFX.whistle();
  bigTxt("VS " + String(NET.opp.nick).toUpperCase().slice(0, 14), "#ffd400", 1.6);
}
/* --- passo logico: genera l'input locale (per il futuro) e controlla che ci sia quello dell'altro --- */
function netReady() {
  if (NET.st !== "play") return false;
  while (NET.gen < GM.tick + NET.d) {
    const e = sampleLocal();
    NET.loc[NET.gen] = e;
    NET.buf.push(e);
    NET.gen++;
  }
  if (NET.buf.length >= NETB) netFlush();
  const ok = !!NET.rem[GM.tick];
  if (!ok && NET.buf.length) netFlush();
  return ok;
}
function netFlush() {
  if (!NET.buf.length) return;
  netSend({ k: "in", t: NET.bufT, d: NET.buf });
  NET.bufT += NET.buf.length;
  NET.buf = [];
  NET.lastFlush = performance.now();
}
function netInputStep() {
  const t = GM.tick,
    me = GM.teams[NET.meT].p[0],
    op = GM.teams[1 - NET.meT].p[0];
  const a = NET.loc[t],
    b = NET.rem[t];
  // stesso ordine su entrambi i telefoni: prima la squadra 0, poi la 1
  if (NET.meT === 0) {
    applyIn(me, a);
    applyIn(op, b);
  } else {
    applyIn(op, b);
    applyIn(me, a);
  }
  delete NET.loc[t - 2];
  delete NET.rem[t - 2];
  if (t % 120 === 0 && t > 0) {
    const h = stateHash();
    NET.hash[t] = h;
    netSend({ k: "h", t, h });
    if (NET.rhash[t] !== undefined && NET.rhash[t] !== h) netDesync(t);
  }
}
function netFrame(now) {
  if (NET.st !== "play") return;
  if (NET.buf.length && now - NET.lastFlush > 70) netFlush();
  if (GM.state !== "end" && now - NET.lastRx > NET_TIMEOUT)
    netEnd("Connessione con l'avversario persa.", true);
}
function netDesync(t) {
  console.warn("desync al passo", t);
  netEnd("Partita interrotta: i due telefoni non erano più sincronizzati. Riprova.", false);
}
function netEnd(msg, iWin) {
  if (NET.st !== "play") return;
  NET.st = "done";
  const o = NET.opp;
  netSend({ k: "bye" });
  netReset();
  GM.net = null;
  toast(msg);
  if (iWin && o) {
    submitMatch({
      ranked: true,
      n: 2,
      win: true,
      me: GM.ptsTo,
      oppPts: Math.min(GM.ptsTo - 2, GM.teams[1 - (GM.meT || 0)].score),
      aces: 0,
      spk: 0,
      sup: 0,
      seed: GM.seed,
    }).then(
      () => {},
      () => {},
    );
    S.prof.m++;
    S.prof.w++;
    save();
  }
  GM.meT = 0;
  toMenu();
}
function netQuit() {
  if (NET.st === "play") {
    netSend({ k: "bye" });
    NET.st = "done";
  }
  netReset();
  GM.net = null;
  GM.meT = 0;
}
/* --- schermata Online --- */
function onlineMsg(t, err) {
  const e = $("#onMsg");
  if (e) {
    e.textContent = t;
    e.classList.toggle("err", !!err);
  }
  const c = $("#onCancel");
  if (c)
    c.style.display =
      NET.st === "wait" || NET.st === "join" || NET.st === "mm" || NET.st === "ping" ? "" : "none";
}
function openOnline() {
  netQuit();
  show("online");
  const ok = ON.state === "on";
  onlineMsg(
    ok
      ? "Sfida un altro giocatore 1 contro 1: ognuno col suo personaggio, il compagno lo guida la CPU. Vale per la classifica."
      : ON.state === "conn"
        ? "Mi sto collegando…"
        : "Online non disponibile: " + (ON.err || "nessuna connessione") + ".",
    !ok,
  );
  $$("#online [data-on]").forEach((b) => (b.disabled = !ok));
}
const CODE_CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
$("#onQuick").onclick = async () => {
  SFX.click();
  try {
    netReset();
    NET.st = "mm";
    onlineMsg("Cerco un avversario…");
    const { data, error } = await ON.sb.rpc("mm_find", { p_rating: S.prof.rating });
    if (error) throw error;
    if (data.host) {
      await netHost(data.room, "Cerco un avversario… (puoi annullare quando vuoi)");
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
  let code = "";
  for (let i = 0; i < 4; i++) code += CODE_CH[Math.floor(Math.random() * CODE_CH.length)];
  try {
    await netHost("p-" + code, "Codice stanza: " + code + " · fallo inserire al tuo amico");
    $("#onCode").value = code;
  } catch (e) {
    netReset();
    onlineMsg("Errore: " + (e.message || e), true);
  }
};
$("#onJoin").onclick = async () => {
  SFX.click();
  const code = $("#onCode").value.trim().toUpperCase();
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
};
$("#onCancel").onclick = () => {
  SFX.click();
  if (NET.mm && ON.sb)
    ON.sb.rpc("mm_cancel").then(
      () => {},
      () => {},
    );
  netReset();
  openOnline();
};

/* l'host spesso esce dal gioco per mandare il codice: al rientro mi ricollego alla stanza */
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !(NET.st === "wait" || NET.st === "join" || NET.st === "ping")) return;
  const ch = NET.ch;
  if (!ch || window.__netMock) return;
  const ok = ch.state === "joined";
  if (ok) return;
  const room = NET.room,
    host = NET.host,
    label = NET.label;
  (host ? netHost(room, label) : netJoin(room)).catch((e) =>
    onlineMsg("Errore: " + (e.message || e), true),
  );
});
/* invito con link: chi lo apre entra direttamente nella stanza */
function inviteLink(code) {
  return location.origin + location.pathname + "#" + code;
}
$("#onShare").onclick = async () => {
  SFX.click();
  const code = ($("#onCode").value || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(code)) {
    onlineMsg("Prima crea la stanza.", true);
    return;
  }
  const url = inviteLink(code),
    txt = "Sfidami a Smash Duo! Codice stanza: " + code;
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
    toast("Link copiato: incollalo al tuo amico");
  } catch (e) {
    toast(url);
  }
};
function autoJoinFromLink() {
  const m = /^#([A-Z0-9]{4})$/.exec((location.hash || "").toUpperCase());
  if (!m) return;
  const code = m[1];
  history.replaceState(null, "", location.pathname);
  const go = () => {
    show("online");
    $("#onCode").value = code;
    netJoin("p-" + code).catch((e) => onlineMsg("Errore: " + (e.message || e), true));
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
