/* ============ GRUPPO (PARTY), INVITI, CHAT, RICERCA PARTITA ============
   - Inviti un amico online nel tuo gruppo: se accetta compare nella lobby accanto al tuo personaggio.
   - Solo il capogruppo (corona) sceglie la modalità e preme PRONTO. Gli altri vedono "Aspetta il capogruppo".
   - Gruppo da 2 in Online 2v2: cercate insieme una partita (stessa squadra). In 1v1: sfida amichevole tra voi due.
     Gruppo da 3-4: lobby privata 2 contro 2 tra amici (i posti vuoti li prende la CPU).
   - Chat solo scritta (niente audio) con gli amici e con il gruppo. I messaggi restano solo in memoria:
     non vengono salvati da nessuna parte, spariscono dopo 30 minuti o quando chiudi il gioco.
   Trasporto: canale Supabase Realtime "sd-pt-<id del capogruppo>" (pochi messaggi: uno ogni 3 secondi a testa). */
var PT = {
  id: null,
  lead: false,
  ch: null,
  tx: null,
  members: [],
  last: {},
  hbT: 0,
  mode: null,
};
const PT_MAX = 4,
  myNick = () =>
    (typeof ON !== "undefined" && ON.prof && ON.prof.nickname) ||
    S.nick ||
    "Giocatore",
  myUid = () => (typeof ON !== "undefined" && ON.user ? ON.user.id : null);
function ptMe() {
  return { uid: myUid(), nick: myNick(), card: myNetCard() };
}
async function ptOpen(id) {
  ptClose(true);
  PT.id = id;
  if (window.__ptMock) {
    PT.tx = { send: (m) => window.__ptMock(JSON.stringify(m)) };
    return;
  }
  const ch = ON.sb.channel("sd-pt-" + id, {
    config: { broadcast: { self: false } },
  });
  ch.on("broadcast", { event: "m" }, ({ payload }) => ptRx(payload));
  await new Promise((res, rej) => {
    const to = setTimeout(() => rej(new Error("Connessione lenta")), 8000);
    ch.subscribe((st) => {
      if (st === "SUBSCRIBED") {
        clearTimeout(to);
        res();
      } else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") {
        clearTimeout(to);
        rej(new Error("Canale non disponibile"));
      }
    });
  });
  PT.ch = ch;
  PT.tx = {
    send: (m) => ch.send({ type: "broadcast", event: "m", payload: m }),
  };
}
function ptSend(m) {
  m.u = myUid();
  if (PT.tx)
    try {
      PT.tx.send(m);
    } catch (e) {}
}
function ptClose(keep) {
  if (PT.ch && ON.sb)
    try {
      ON.sb.removeChannel(PT.ch);
    } catch (e) {}
  clearInterval(PT.hbT);
  const had = PT.id;
  PT = {
    id: null,
    lead: false,
    ch: null,
    tx: null,
    members: [],
    last: {},
    hbT: 0,
    mode: null,
  };
  if (had && !keep) {
    delete CHAT.log.party;
    partyChanged();
  }
}
const inParty = () => !!PT.id && PT.members.length > 1;
/* il capogruppo crea il gruppo al primo invito */
async function ptEnsure() {
  if (PT.id) return;
  await ptOpen(myUid());
  PT.lead = true;
  PT.members = [ptMe()];
  PT.hbT = setInterval(ptTick, 3000);
  partyChanged();
}
function ptState() {
  const L = lobbyMode();
  ptSend({ k: "pst", members: PT.members, mode: { m: L.m, f: L.f } });
}
function ptTick() {
  const now = performance.now();
  if (PT.lead) {
    const me = myUid();
    const before = PT.members.length;
    PT.members = PT.members.filter(
      (x) => x.uid === me || now - (PT.last[x.uid] || now) < 11000,
    );
    PT.members.forEach((x) => {
      if (x.uid === me) x.card = myNetCard();
    });
    if (PT.members.length !== before) {
      toast("Un amico è uscito dal gruppo");
      partyChanged();
    }
    ptState();
  } else {
    ptSend({ k: "ph", card: myNetCard(), nick: myNick() });
    if (now - (PT.last[PT.id] || now) > 11000) {
      ptLeave("Il capogruppo non risponde più: sei uscito dal gruppo.");
    }
  }
}
async function ptInvite(fid) {
  if (!myUid() || !ON.sb) {
    toast("Sei offline");
    return;
  }
  if (PT.id && !PT.lead) {
    toast("Solo il capogruppo può invitare");
    return;
  }
  try {
    await ptEnsure();
  } catch (e) {
    toast("Errore: " + (e.message || e));
    return;
  }
  if (PT.members.length >= PT_MAX) {
    toast("Il gruppo è pieno (massimo 4)");
    return;
  }
  const f = FR.list.find((x) => x.id === fid);
  await frSendTo(fid, {
    k: "pinv",
    from: myUid(),
    nick: myNick(),
    party: PT.id,
  });
  toast("Invito mandato a " + (f ? f.nickname : "un amico"));
  SFX.coin();
}
async function ptJoin(id) {
  if (PT.id === id) return;
  if (PT.id) ptLeave();
  try {
    await ptOpen(id);
  } catch (e) {
    toast("Non riesco a entrare nel gruppo: " + (e.message || e));
    PT.id = null;
    return;
  }
  PT.lead = false;
  PT.last[id] = performance.now();
  ptSend({ k: "pj", card: myNetCard(), nick: myNick() });
  PT.hbT = setInterval(ptTick, 3000);
  show("menu");
  setTimeout(() => {
    if (PT.id === id && !PT.lead && PT.members.length < 2) {
      ptClose();
      toast("Il gruppo non risponde: forse si è già sciolto.");
    }
  }, 7000);
}
function ptLeave(msg) {
  if (!PT.id) return;
  ptSend({ k: PT.lead ? "pdis" : "pl" });
  ptClose();
  if (msg) toast(msg);
}
function ptRx(m) {
  if (typeof m === "string") m = JSON.parse(m);
  if (!m || !m.u || m.u === myUid()) return;
  const now = performance.now();
  PT.last[m.u] = now;
  if (PT.lead) {
    if (m.k === "pj" || m.k === "ph") {
      let x = PT.members.find((y) => y.uid === m.u);
      if (!x) {
        if (m.k === "ph") return;
        if (PT.members.length >= PT_MAX) {
          ptSend({ k: "pfull", to: m.u });
          return;
        }
        x = { uid: m.u };
        PT.members.push(x);
        toast((m.nick || "Un amico") + " è entrato nel gruppo!");
        SFX.coin();
        vib(30);
      }
      x.nick = m.nick || x.nick;
      x.card = m.card || x.card;
      if (m.k === "pj") {
        partyChanged();
        ptState();
      }
      return;
    }
    if (m.k === "pl") {
      const x = PT.members.find((y) => y.uid === m.u);
      PT.members = PT.members.filter((y) => y.uid !== m.u);
      if (x) toast(x.nick + " è uscito dal gruppo");
      partyChanged();
      ptState();
      return;
    }
  } else {
    if (m.u !== PT.id && m.k !== "pc") return;
    if (m.k === "pst") {
      const had = PT.members.length;
      PT.members = m.members || [];
      PT.mode = m.mode;
      if (!PT.members.some((x) => x.uid === myUid())) {
        if (had) (ptClose(), toast("Non sei più nel gruppo"));
        return;
      }
      partyChanged();
      return;
    }
    if (m.k === "pfull" && m.to === myUid()) {
      ptClose();
      toast("Il gruppo è pieno");
      return;
    }
    if (m.k === "pdis") {
      ptClose();
      toast("Il capogruppo ha sciolto il gruppo");
      return;
    }
    if (m.k === "pmm") {
      mmShow(m.fmt);
      return;
    }
    if (m.k === "pcancel") {
      mmHide();
      if (NET.st !== "play" && NET.st !== "idle") {
        netQuit();
        netReset();
      }
      show("menu");
      toast("Il capogruppo ha annullato la ricerca");
      return;
    }
    if (m.k === "pgo") {
      if (NET.st === "play" || (m.to && m.to !== myUid())) return;
      mmShow(m.fmt, m.priv);
      netJoin(m.room, { pref: m.pref }).catch((e) =>
        mmFail("Errore: " + (e.message || e)),
      );
      return;
    }
  }
  if (m.k === "pc") {
    const x = PT.members.find((y) => y.uid === m.u);
    chatAdd("party", {
      nick: m.nick || (x && x.nick) || "?",
      txt: chatClean(m.txt),
      ts: Date.now(),
    });
  }
}
/* aggiorna lobby, chat e tasto PRONTO quando il gruppo cambia */
function partyChanged() {
  if (PT.lead && inParty()) {
    const L = lobbyMode();
    if (L.m !== "online") {
      L.m = "online";
      L.f = "2v2";
    }
  }
  if (typeof lobbyRefresh === "function" && screen === "menu") lobbyRefresh();
  readyBtn();
  if ($("#chatOv").classList.contains("on")) chatRender();
}
function readyBtn() {
  const b = $("#lReady");
  if (!b) return;
  const wait = PT.id && !PT.lead;
  b.textContent = wait ? "ASPETTA IL CAPO" : "PRONTO";
  b.classList.toggle("wait", !!wait);
  const c = $("#lChat");
  if (c) c.querySelector("em").textContent = chatUnreadAll() || "";
}
/* PRONTO del capogruppo */
async function partyStart(fmt) {
  const n = PT.members.length,
    code = newCode();
  try {
    if (fmt === "1v1" && n === 2) {
      await netHost("p-" + code, "Sfida amichevole", "1v1", { code });
      mmShow("1v1", true);
      ptSend({ k: "pgo", room: "p-" + code, fmt: "1v1", pref: 1, priv: true });
      return;
    }
    if (n === 2) {
      mmShow("2v2");
      ptSend({ k: "pmm", fmt: "2v2" });
      let data = null;
      try {
        const r = await ON.sb.rpc("mm2_find_party", {
          p_rating: S.prof.rating,
          p_size: 2,
        });
        if (r.error) throw r.error;
        data = r.data;
      } catch (e) {
        data = null;
      }
      if (data) {
        if (data.host) {
          await netHost(data.room, "Ricerca 2v2 in gruppo", "2v2", {
            quick: true,
          });
          NET.mm2 = true;
          NET.pingT = setInterval(
            () =>
              ON.sb.rpc("mm2_ping", { p_room: NET.room }).then(
                () => {},
                () => {},
              ),
            15000,
          );
          ptSend({ k: "pgo", room: data.room, fmt: "2v2", pref: 0 });
        } else {
          await netJoin(data.room, { pref: 1 });
          NET.mm2 = true;
          ptSend({ k: "pgo", room: data.room, fmt: "2v2", pref: 1 });
        }
        return;
      }
      /* il server non ha ancora la ricerca a gruppi (supabase/003_party_mm.sql): lobby privata, la CPU fa gli avversari */
      mmHide();
      toast("Ricerca a gruppi non ancora attiva sul server: lobby privata");
    }
    await netHost("p-" + code, "Lobby del gruppo", "2v2", { code });
    show("online");
    onTab("2v2");
    renderLobby();
    PT.members
      .filter((x) => x.uid !== myUid())
      .forEach((x, i) =>
        ptSend({
          k: "pgo",
          room: "p-" + code,
          fmt: "2v2",
          pref: i === 0 ? 0 : 1,
          priv: true,
          to: x.uid,
        }),
      );
  } catch (e) {
    netReset();
    mmFail("Errore: " + (e.message || e));
  }
}
/* ---------------- SCHERMATA DI RICERCA PARTITA ---------------- */
var MM = { on: false, t0: 0, fmt: "1v1", iv: 0, priv: false };
function mmShow(fmt, priv) {
  MM.on = true;
  MM.t0 = performance.now();
  MM.fmt = fmt || "1v1";
  MM.priv = !!priv;
  MM.seen = 0;
  $("#mmOv").classList.add("on");
  clearInterval(MM.iv);
  MM.iv = setInterval(mmTick, 250);
  MM.k = "";
  mmTick();
}
function mmHide() {
  MM.on = false;
  clearInterval(MM.iv);
  $("#mmOv").classList.remove("on");
}
function mmFail(msg) {
  mmHide();
  openOnline();
  onlineMsg(msg, true);
}
function mmCancel() {
  SFX.click();
  if (PT.id && PT.lead) ptSend({ k: "pcancel" });
  if (NET.st === "lobby" || NET.st === "join" || NET.st === "wait")
    netSend({ k: "leave" });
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
  mmHide();
  show("menu");
}
function mmTick() {
  if (!MM.on) return;
  const st = NET.st;
  if (st === "play" || screen === "game") {
    mmHide();
    return;
  }
  if (st !== "idle") MM.seen = 1;
  else if (MM.seen && performance.now() - MM.t0 > 1200) {
    mmHide();
    return;
  }
  const s = Math.floor((performance.now() - MM.t0) / 1000);
  $("#mmTime").textContent =
    Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const tot = MM.fmt === "2v2" ? 4 : 2,
    slots =
      NET.slots && NET.slots.length
        ? MM.fmt === "2v2"
          ? NET.slots
          : [NET.slots[0], NET.slots[2]]
        : null;
  let cards = slots
    ? slots.slice()
    : [{ id: myNetId, c: myNetCard().c, nick: myNick() }];
  if (!slots && inParty())
    cards = PT.members.map((x) =>
      x.card ? Object.assign({}, x.card, { nick: x.nick }) : null,
    );
  while (cards.length < tot) cards.push(null);
  const found = cards.filter(Boolean).length,
    txt =
      st === "mm"
        ? "Cerco una stanza…"
        : st === "join"
          ? "Mi collego alla stanza…"
          : st === "wait"
            ? MM.priv
              ? "Aspetto il tuo amico…"
              : "Aspetto altri giocatori…"
            : st === "lobby"
              ? "Stanza trovata!"
              : st === "ping"
                ? "Partita trovata!"
                : "Preparo la ricerca…";
  const k = JSON.stringify([cards.map((c) => c && c.id), txt]);
  if (k === MM.k) return;
  MM.k = k;
  $("#mmState").textContent = txt;
  $("#mmMode").textContent =
    (MM.priv ? "SFIDA TRA AMICI · " : "ONLINE · ") +
    (MM.fmt === "2v2" ? "2 CONTRO 2" : "1 CONTRO 1");
  $("#mmFound").textContent = found + "/" + tot;
  $("#mmCancel").textContent =
    PT.id && !PT.lead ? "Esci dal gruppo" : "Annulla";
  $("#mmCards").innerHTML = cards
    .map((c, i) => {
      const sep =
        (tot === 4 && i === 2) || (tot === 2 && i === 1)
          ? '<span class="mmVs">VS</span>'
          : "";
      if (!c) return sep + '<div class="mmSlot"><span>?</span></div>';
      const [ch, sk] = cardChar(c.c, "mm" + i);
      return (
        sep +
        `<div class="mmSlot full${c.id === myNetId ? " me" : ""}">${cardHTML(ch, sk, { team: tot === 4 ? i >> 1 : i, name: c.nick, sub: c.rating != null ? c.rating + " · " + league(c.rating)[1] : "" })}</div>`
      );
    })
    .join("");
}
$("#mmCancel").onclick = () => {
  if (PT.id && !PT.lead) {
    ptLeave();
    mmCancel();
  } else mmCancel();
};
/* ---------------- INVITA AMICI (dalla lobby) ---------------- */
function openInvite() {
  if (!myUid()) {
    toast("Gli amici funzionano quando sei online");
    return;
  }
  const ov = $("#ptInvOv");
  ov.classList.add("on");
  renderInvite();
  loadFriends().then(renderInvite);
}
function renderInvite() {
  const el = $("#ptInvList");
  if (!el) return;
  const acc = FR.list.filter((f) => f.status === "accepted");
  const inP = new Set(PT.members.map((x) => x.uid));
  acc.sort((a, b) => (frPres(b.id) ? 1 : 0) - (frPres(a.id) ? 1 : 0));
  el.innerHTML = acc.length
    ? acc
        .map((f) => {
          const p = frPres(f.id),
            on = p && p.s === "menu";
          return `<div class="frow"><i class="dot ${p ? (p.s === "menu" ? "on" : "busy") : "off"}"></i><span class="fn"><b>${frEsc(f.nickname)}</b><small>${!p ? "Offline" : p.s === "menu" ? "Online nel menu" : "Sta giocando"}</small></span>${inP.has(f.id) ? '<span class="inP">Nel gruppo</span>' : `<button class="btn sm" data-pi="${f.id}"${on ? "" : " disabled"}>Invita</button>`}<button class="btn sm dark" data-chat="${f.id}">💬</button></div>`;
        })
        .join("")
    : '<p class="bmsg">Ancora nessun amico. Aggiungili dalla schermata Amici con il codice amico.</p>';
  el.querySelectorAll("[data-pi]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        b.disabled = true;
        b.textContent = "Inviato";
        ptInvite(b.dataset.pi);
      }),
  );
  el.querySelectorAll("[data-chat]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        $("#ptInvOv").classList.remove("on");
        openChat(b.dataset.chat);
      }),
  );
  $("#ptLeave").hidden = !PT.id;
  $("#ptLeave").textContent = PT.lead ? "Sciogli il gruppo" : "Esci dal gruppo";
}
$("#ptInvClose").onclick = () => {
  SFX.click();
  $("#ptInvOv").classList.remove("on");
};
$("#ptInvFr").onclick = () => {
  SFX.click();
  $("#ptInvOv").classList.remove("on");
  openFriends();
};
$("#ptLeave").onclick = () => {
  SFX.click();
  ptLeave(PT.lead ? "Gruppo sciolto" : "Sei uscito dal gruppo");
  $("#ptInvOv").classList.remove("on");
};
/* ---------------- CHAT ---------------- */
var CHAT = { log: {}, unread: {}, open: null, lastTx: 0 };
const CHAT_TTL = 30 * 60e3;
function chatClean(t) {
  return String(t || "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, 140);
}
function chatPrune() {
  const cut = Date.now() - CHAT_TTL;
  for (const k in CHAT.log) {
    const L = CHAT.log[k];
    while (L.length && (L[0].ts < cut || L.length > 60)) L.shift();
    if (!L.length && k !== CHAT.open) delete CHAT.log[k];
  }
}
function chatAdd(key, msg) {
  if (!msg.txt) return;
  (CHAT.log[key] = CHAT.log[key] || []).push(msg);
  chatPrune();
  const vis = $("#chatOv").classList.contains("on") && CHAT.open === key;
  if (!vis && !msg.me) {
    CHAT.unread[key] = (CHAT.unread[key] || 0) + 1;
    toast("💬 " + msg.nick + ": " + msg.txt.slice(0, 48));
    SFX.click();
  }
  chatRender();
  readyBtn();
  frBadge();
}
const chatUnreadAll = () =>
  Object.values(CHAT.unread).reduce((a, b) => a + b, 0);
function chatName(k) {
  if (k === "party") return "Gruppo";
  const f = FR.list.find((x) => x.id === k);
  return f ? f.nickname : "Amico";
}
function openChat(key) {
  CHAT.open =
    key || CHAT.open || (PT.id ? "party" : Object.keys(CHAT.log)[0]) || null;
  $("#chatOv").classList.add("on");
  chatRender();
  setTimeout(() => {
    const i = $("#chatIn");
    if (i && CHAT.open) i.focus();
  }, 60);
}
function chatRender() {
  const ov = $("#chatOv");
  if (!ov.classList.contains("on")) return;
  chatPrune();
  if (CHAT.open) CHAT.unread[CHAT.open] = 0;
  const keys = new Set(Object.keys(CHAT.log));
  if (PT.id) keys.add("party");
  if (CHAT.open) keys.add(CHAT.open);
  FR.list
    .filter((f) => f.status === "accepted" && frPres(f.id))
    .forEach((f) => keys.add(f.id));
  $("#chatTabs").innerHTML =
    [...keys]
      .map(
        (k) =>
          `<button class="${k === CHAT.open ? "on" : ""}" data-k="${k}">${k === "party" ? "👥 " : ""}${frEsc(chatName(k))}${CHAT.unread[k] ? `<em>${CHAT.unread[k]}</em>` : ""}</button>`,
      )
      .join("") ||
    '<span class="bmsg">Nessuna chat: apri un amico dalla lista</span>';
  $$("#chatTabs button").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        CHAT.open = b.dataset.k;
        chatRender();
      }),
  );
  const L = CHAT.open ? CHAT.log[CHAT.open] || [] : [];
  if (CHAT.open) CHAT.unread[CHAT.open] = 0;
  const box = $("#chatMsgs");
  box.innerHTML = L.length
    ? L.map(
        (m) =>
          `<div class="cm${m.me ? " me" : ""}"><b>${frEsc(m.me ? "Tu" : m.nick)}</b><span>${frEsc(m.txt)}</span><small>${new Date(m.ts).toTimeString().slice(0, 5)}</small></div>`,
      ).join("")
    : `<p class="bmsg">${CHAT.open ? "Scrivi il primo messaggio a " + frEsc(chatName(CHAT.open)) + "." : "Scegli una chat in alto."}</p>`;
  box.scrollTop = box.scrollHeight;
  $("#chatIn").disabled = !CHAT.open;
  $("#chatSend").disabled = !CHAT.open;
  readyBtn();
  frBadge();
}
function chatSend() {
  const i = $("#chatIn"),
    txt = chatClean(i.value),
    k = CHAT.open;
  if (!txt || !k) return;
  const now = Date.now();
  if (now - CHAT.lastTx < 700) {
    toast("Piano, un messaggio alla volta 🙂");
    return;
  }
  CHAT.lastTx = now;
  i.value = "";
  if (k === "party") {
    if (!PT.id) {
      toast("Non sei in un gruppo");
      return;
    }
    ptSend({ k: "pc", nick: myNick(), txt });
  } else {
    if (!ON.sb || !myUid()) {
      toast("Sei offline");
      return;
    }
    frSendTo(k, { k: "dm", from: myUid(), nick: myNick(), txt });
  }
  chatAdd(k, { me: true, nick: myNick(), txt, ts: now });
}
$("#chatSend").onclick = () => {
  SFX.click();
  chatSend();
};
$("#chatIn").addEventListener("keydown", (e) => {
  e.stopPropagation();
  if (e.key === "Enter") chatSend();
});
$("#chatClose").onclick = () => {
  SFX.click();
  $("#chatOv").classList.remove("on");
  readyBtn();
};
$("#lChat").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  openChat();
};
$("#lParty").onclick = (e) => {
  e.stopPropagation();
  SFX.click();
  openInvite();
};
setInterval(chatPrune, 60000);
if (window.__smash)
  window.__smash.party = {
    st: () => PT,
    rx: (m) => ptRx(m),
    invite: (id) => ptInvite(id),
    join: (id) => ptJoin(id),
    start: (f) => partyStart(f),
    chat: () => CHAT,
    mm: () => MM,
  };
