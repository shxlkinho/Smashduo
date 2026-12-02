/* ============ AMICI ============
   - codice amico (es. K7P2M) per aggiungersi; richieste da accettare
   - chi è online: canale "sd-lobby" con la presenza di Supabase Realtime (menu / in partita / online)
   - sfide: messaggio sul canale personale dell'amico "sd-u-<id>", con Accetta / Rifiuta dentro il gioco
   - guarda: se un amico gioca online, puoi entrare come spettatore */
var FR = {
  list: [],
  pres: {},
  lobby: null,
  me: null,
  status: "menu",
  room: null,
  inv: null,
};
function frEsc(s) {
  return String(s == null ? "" : s).replace(
    /[&<>"']/g,
    (c) => "&#" + c.charCodeAt(0) + ";",
  );
}
async function friendsInit() {
  if (!ON.sb || !ON.user || window.__netMock) return;
  if (FR.lobby)
    try {
      ON.sb.removeChannel(FR.lobby);
      ON.sb.removeChannel(FR.me);
    } catch (e) {}
  const uid = ON.user.id;
  FR.lobby = ON.sb.channel("sd-lobby", { config: { presence: { key: uid } } });
  FR.lobby.on("presence", { event: "sync" }, () => {
    FR.pres = FR.lobby.presenceState();
    if (screen === "friends") renderFriends();
    frBadge();
  });
  FR.lobby.subscribe((st) => {
    if (st === "SUBSCRIBED") frTrack();
  });
  FR.me = ON.sb.channel("sd-u-" + uid, {
    config: { broadcast: { self: false } },
  });
  FR.me.on("broadcast", { event: "m" }, ({ payload }) => frRx(payload));
  FR.me.subscribe();
  await loadFriends();
}
function frTrack() {
  if (!FR.lobby) return;
  try {
    FR.lobby.track({
      n: (ON.prof && ON.prof.nickname) || "Giocatore",
      s: FR.status,
      r: FR.room || null,
      t: Date.now(),
    });
  } catch (e) {}
}
function frSetStatus(s, room) {
  if (FR.status === s && FR.room === (room || null)) return;
  FR.status = s;
  FR.room = room || null;
  frTrack();
}
function frPres(id) {
  const p = FR.pres[id];
  return p && p.length ? p[p.length - 1] : null;
}
async function loadFriends() {
  if (!ON.sb || !ON.user) return;
  const { data, error } = await ON.sb.rpc("friend_list");
  if (!error) {
    FR.list = data || [];
    if (screen === "friends") renderFriends();
    frBadge();
  }
}
function frBadge() {
  const t = $("#frTag");
  if (!t) return;
  const req = FR.list.filter(
    (f) => f.status === "pending" && f.incoming,
  ).length;
  const on = FR.list.filter(
    (f) => f.status === "accepted" && frPres(f.id),
  ).length;
  const un = typeof chatUnreadAll === "function" ? chatUnreadAll() : 0;
  t.textContent = req ? String(req) : un ? "💬" + un : on ? on + "●" : "";
}
function openFriends() {
  show("friends");
  renderFriends();
  loadFriends();
}
function renderFriends() {
  const el = $("#frBody");
  if (!el) return;
  if (!ON.user) {
    el.innerHTML =
      '<p class="bmsg">Gli amici funzionano quando sei online.</p>';
    return;
  }
  const code = (ON.prof && ON.prof.friend_code) || "…";
  $("#frCode").textContent = "#" + code;
  const req = FR.list.filter((f) => f.status === "pending" && f.incoming),
    acc = FR.list.filter((f) => f.status === "accepted"),
    out = FR.list.filter((f) => f.status === "pending" && !f.incoming);
  const stLbl = (p) =>
    !p
      ? ["off", "Offline"]
      : p.s === "online"
        ? ["play", "In partita online"]
        : p.s === "match"
          ? ["busy", "Sta giocando"]
          : p.s === "spec"
            ? ["busy", "Sta guardando"]
            : ["on", "Online"];
  acc.sort((a, b) => (frPres(b.id) ? 1 : 0) - (frPres(a.id) ? 1 : 0));
  let h = "";
  if (req.length)
    h +=
      "<h3>Richieste</h3>" +
      req
        .map(
          (f) =>
            `<div class="frow"><i class="dot on"></i><span class="fn"><b>${frEsc(f.nickname)}</b><small>vuole essere tuo amico</small></span><button class="btn sm" data-acc="${f.id}">Accetta</button><button class="btn sm dark" data-rej="${f.id}">No</button></div>`,
        )
        .join("");
  h += "<h3>Amici <small>" + acc.length + "</small></h3>";
  if (!acc.length)
    h +=
      '<p class="bmsg">Ancora nessun amico: fatti dare il codice amico e aggiungilo qui sopra.</p>';
  h += acc
    .map((f) => {
      const p = frPres(f.id),
        [cl, lb] = stLbl(p);
      const inP = PT.members.some((x) => x.uid === f.id);
      const act =
        (!p
          ? ""
          : p.s === "online" && p.r
            ? `<button class="btn sm dark" data-watch="${f.id}">Guarda</button>`
            : p.s === "menu"
              ? inP
                ? '<span class="inP">Nel gruppo</span>'
                : `<button class="btn sm" data-pinv="${f.id}">Invita nel gruppo</button><button class="btn sm dark" data-ch="${f.id}">${NET.host && NET.fmt === "2v2" && NET.st === "wait" ? "Invita in lobby" : "Sfida"}</button>`
              : "") +
        `<button class="btn sm dark" data-chat="${f.id}" aria-label="Chat">💬${CHAT.unread[f.id] ? "<em>" + CHAT.unread[f.id] + "</em>" : ""}</button>`;
      return `<div class="frow"><i class="dot ${cl}"></i><span class="fn"><b>${frEsc(f.nickname)}</b><small>${lb} · ${f.rating} · ${f.wins}/${f.matches} V</small></span>${act}<button class="xbtn" data-rm="${f.id}" aria-label="Rimuovi">×</button></div>`;
    })
    .join("");
  if (out.length)
    h +=
      "<h3>Inviate</h3>" +
      out
        .map(
          (f) =>
            `<div class="frow dim"><i class="dot off"></i><span class="fn"><b>${frEsc(f.nickname)}</b><small>in attesa che accetti</small></span><button class="xbtn" data-rm="${f.id}" aria-label="Annulla">×</button></div>`,
        )
        .join("");
  el.innerHTML = h;
  el.querySelectorAll("[data-acc]").forEach(
    (b) =>
      (b.onclick = async () => {
        SFX.click();
        await ON.sb.rpc("friend_respond", {
          p_from: b.dataset.acc,
          p_accept: true,
        });
        toast("Nuovo amico!");
        loadFriends();
      }),
  );
  el.querySelectorAll("[data-rej]").forEach(
    (b) =>
      (b.onclick = async () => {
        SFX.click();
        await ON.sb.rpc("friend_respond", {
          p_from: b.dataset.rej,
          p_accept: false,
        });
        loadFriends();
      }),
  );
  el.querySelectorAll("[data-rm]").forEach(
    (b) =>
      (b.onclick = async () => {
        SFX.click();
        if (b.dataset.sure !== "1") {
          b.dataset.sure = "1";
          b.textContent = "Sicuro?";
          setTimeout(() => {
            b.dataset.sure = "";
            b.textContent = "×";
          }, 2500);
          return;
        }
        await ON.sb.rpc("friend_remove", { p_other: b.dataset.rm });
        loadFriends();
      }),
  );
  el.querySelectorAll("[data-ch]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        challenge(b.dataset.ch);
      }),
  );
  el.querySelectorAll("[data-pinv]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        b.disabled = true;
        b.textContent = "Inviato";
        ptInvite(b.dataset.pinv);
      }),
  );
  el.querySelectorAll("[data-chat]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        openChat(b.dataset.chat);
      }),
  );
  el.querySelectorAll("[data-watch]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        const f = FR.list.find((x) => x.id === b.dataset.watch),
          p = frPres(b.dataset.watch);
        if (p && p.r)
          netSpectate(p.r, f && f.nickname).catch((e) =>
            onlineMsg("Errore: " + (e.message || e), true),
          );
      }),
  );
}
$("#frAdd").onclick = async () => {
  SFX.click();
  const v = $("#frInput").value.trim();
  if (!v) return;
  if (!ON.sb || !ON.user) {
    toast("Sei offline");
    return;
  }
  const { data, error } = await ON.sb.rpc("friend_request", { p_who: v });
  if (error) {
    toast("Errore: " + error.message);
    return;
  }
  toast(
    {
      sent: "Richiesta inviata!",
      accepted: "Siete amici!",
      not_found: "Nessun giocatore con quel codice o nome",
      self: "Quello sei tu 🙂",
      already: "Siete già amici (o la richiesta è in attesa)",
      limit: "Troppe richieste in attesa",
    }[data] || data,
  );
  if (data === "sent" || data === "accepted") {
    $("#frInput").value = "";
    loadFriends();
  }
};
$("#frCopy").onclick = async () => {
  SFX.click();
  const c = (ON.prof && ON.prof.friend_code) || "";
  if (!c) return;
  try {
    await navigator.clipboard.writeText(c);
    toast("Codice amico copiato: " + c);
  } catch (e) {
    toast("Il tuo codice: " + c);
  }
};
/* --- sfide tra amici --- */
/* canali verso gli amici: tenuti aperti 2 minuti dopo l'ultimo messaggio (la chat non deve aspettare 4 s a ogni riga) */
const FROUT = {};
async function frSendTo(uid, msg) {
  if (window.__frMock) {
    window.__frMock(uid, JSON.stringify(msg));
    return;
  }
  if (!ON.sb) return;
  let o = FROUT[uid];
  if (!o) {
    const ch = ON.sb.channel("sd-u-" + uid, {
      config: { broadcast: { self: false } },
    });
    o = FROUT[uid] = {
      ch,
      ready: new Promise((res) => {
        const to = setTimeout(res, 4000);
        ch.subscribe((st) => {
          if (st === "SUBSCRIBED") {
            clearTimeout(to);
            res();
          }
        });
      }),
    };
  }
  await o.ready;
  try {
    await o.ch.send({ type: "broadcast", event: "m", payload: msg });
  } catch (e) {}
  clearTimeout(o.t);
  o.t = setTimeout(() => {
    try {
      ON.sb.removeChannel(o.ch);
    } catch (e) {}
    delete FROUT[uid];
  }, 120000);
}
async function challenge(fid) {
  const f = FR.list.find((x) => x.id === fid);
  if (!f) return;
  if (NET.host && NET.fmt === "2v2" && NET.st === "wait") {
    await frSendTo(fid, {
      k: "inv",
      from: ON.user.id,
      nick: (ON.prof && ON.prof.nickname) || "Un amico",
      room: NET.room,
      fmt: "2v2",
    });
    toast("Invito mandato a " + f.nickname);
    openOnline();
    return;
  }
  const room = "f-" + Math.random().toString(36).slice(2, 10);
  try {
    show("online");
    await netHost(room, "Hai sfidato " + f.nickname + ": aspetto che accetti…");
    NET.chal = fid;
    onlineMsg("Hai sfidato " + f.nickname + ": aspetto che accetti…");
    await frSendTo(fid, {
      k: "inv",
      from: ON.user.id,
      nick: (ON.prof && ON.prof.nickname) || "Un amico",
      room,
    });
    setTimeout(() => {
      if (NET.chal === fid && NET.st === "wait") {
        netReset();
        onlineMsg(f.nickname + " non ha risposto.", true);
      }
    }, 45000);
  } catch (e) {
    netReset();
    onlineMsg("Errore: " + (e.message || e), true);
  }
}
function frRx(m) {
  if (typeof m === "string") m = JSON.parse(m);
  if (!m || !m.from) return;
  const f = FR.list.find((x) => x.id === m.from && x.status === "accepted");
  if (!f) return;
  if (m.k === "dm") {
    chatAdd(m.from, {
      nick: f.nickname,
      txt: chatClean(m.txt),
      ts: Date.now(),
    });
    return;
  }
  if (m.k === "pinv") {
    const busy = (GM.mode === "play" && screen === "game") || NET.st === "play";
    if (busy) {
      toast(f.nickname + " ti ha invitato nel gruppo, ma sei in partita");
      return;
    }
    FR.inv = m;
    $("#invTitle").textContent = "Invito nel gruppo";
    $("#invName").textContent = f.nickname;
    $("#invWhat").textContent =
      "ti invita nel suo gruppo: giocherete insieme, la partita la avvia il capogruppo.";
    $("#invOv").classList.add("on");
    SFX.coin();
    vib(80);
    clearTimeout(FR.invT);
    FR.invT = setTimeout(() => {
      $("#invOv").classList.remove("on");
      FR.inv = null;
    }, 30000);
    return;
  }
  if (m.k === "inv") {
    const busy =
      (GM.mode === "play" && screen === "game") ||
      NET.st === "play" ||
      NET.st === "watch";
    if (busy) {
      frSendTo(m.from, { k: "inv-busy", from: ON.user.id });
      toast(f.nickname + " ti ha sfidato, ma sei in partita");
      return;
    }
    FR.inv = m;
    $("#invTitle").textContent = "Sfida!";
    $("#invName").textContent = f.nickname;
    $("#invWhat").textContent =
      m.fmt === "2v2"
        ? "ti invita nella sua lobby 2 contro 2."
        : "ti sfida a una partita online 1 contro 1.";
    $("#invOv").classList.add("on");
    SFX.coin();
    vib(80);
    clearTimeout(FR.invT);
    FR.invT = setTimeout(() => {
      $("#invOv").classList.remove("on");
      FR.inv = null;
    }, 30000);
    return;
  }
  if (m.k === "inv-no" && NET.chal === m.from) {
    netReset();
    onlineMsg(f.nickname + " ha rifiutato la sfida.", true);
    return;
  }
  if (m.k === "inv-busy" && NET.chal === m.from) {
    netReset();
    onlineMsg(f.nickname + " è in partita, riprova tra poco.", true);
  }
}
$("#invYes").onclick = () => {
  SFX.click();
  const m = FR.inv;
  $("#invOv").classList.remove("on");
  FR.inv = null;
  if (!m) return;
  if (m.k === "pinv") {
    ptJoin(m.party);
    return;
  }
  show("online");
  netJoin(m.room).catch((e) => onlineMsg("Errore: " + (e.message || e), true));
};
$("#invNo").onclick = () => {
  SFX.click();
  const m = FR.inv;
  $("#invOv").classList.remove("on");
  FR.inv = null;
  if (m && m.k !== "pinv") frSendTo(m.from, { k: "inv-no", from: ON.user.id });
};
dragScroll($("#frBody"), "y");
