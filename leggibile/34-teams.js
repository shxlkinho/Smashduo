/* ============ TEAM ============
   Team fino a 10 giocatori, con nome, sigla (2-4 caratteri) e stemma disegnato in pixel art.
   Il rating del team lo calcola il server: ogni partita valida di un membro sposta il team di un terzo
   dei punti ELO del giocatore (il doppio se in 2v2 il compagno era dello stesso team).
   Tabelle e funzioni: supabase/002_team_elo_2v2.sql */
var TEAM = { mine: null, members: [], list: null, err: "" };
/* ---------- stemma ---------- */
const CREST_SHAPES = ["Scudo", "Tondo", "Bandiera", "Rombo"];
const CREST_PATS = ["Pieno", "Metà", "Fascia", "Freccia", "Quarti"];
const CREST_ICONS = [
  "Pallone",
  "Stella",
  "Onda",
  "Fiamma",
  "Corona",
  "Fulmine",
];
const CREST_COLS = [
  "#e63b2e",
  "#ff8a1f",
  "#ffd400",
  "#3ddc84",
  "#19c3ff",
  "#2a5bff",
  "#b25cff",
  "#ff5fa2",
  "#ffffff",
  "#1b1f2b",
];
const CREST_DEF = { s: 0, c1: "#2a5bff", c2: "#ffd400", p: 1, i: 0 };
const CREST_PATH = [
  "M2 1h12v7l-1 3-2 2-3 2-3-2-2-2-1-3z",
  "M5 1h6l2 1 1 2 1 2v4l-1 2-1 2-2 1H5l-2-1-1-2-1-2V6l1-2 1-2z",
  "M2 1h12v13l-6-3-6 3z",
  "M8 0l7 8-7 8-7-8z",
];
const CREST_PAT = [
  "",
  '<path d="M8 0h8v16H8z"/>',
  '<path d="M0 6h16v4H0z"/>',
  '<path d="M0 5l8 5 8-5v4l-8 5-8-5z"/>',
  '<path d="M8 0h8v8H8zM0 8h8v8H0z"/>',
];
const CREST_ICON = [
  "M6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1zM7 6v1H6v2h1v1h2V9h1V7H9V6z",
  "M7 3h2v3h3v2h-2v1l1 3H9L8 11l-1 1H5l1-3V8H4V6h3z",
  "M3 7h2v1h2V7h2v1h2V7h2v2h-2v1H9V9H7v1H5V9H3zM3 10h2v1h2v-1h2v1h2v-1h2v2h-2v1H9v-1H7v1H5v-1H3z",
  "M8 2h1v2h1v2h1v2h1v4h-1v1h-1v1H6v-1H5v-1H4V9h1V7h1V5h1V3h1zM7 10v1h2v-1h1V9H9V8H8v1H7z",
  "M4 5h1v2h1V5h1v2h2V5h1v2h1V5h1v6H4z",
  "M8 3h3l-2 4h2l-5 6 1-4H5z",
];
let _crestN = 0;
function crestOk(c) {
  c = c && typeof c === "object" ? c : {};
  const col = (v) => (CREST_COLS.includes(v) ? v : null);
  return {
    s: clamp(c.s | 0, 0, 3),
    c1: col(c.c1) || CREST_DEF.c1,
    c2: col(c.c2) || CREST_DEF.c2,
    p: clamp(c.p | 0, 0, 4),
    i: clamp(c.i | 0, 0, 5),
  };
}
function crestSVG(c, size = 32) {
  c = crestOk(c);
  const id = "cr" + ++_crestN,
    sh = CREST_PATH[c.s],
    ink =
      c.c1 === "#ffffff" && c.c2 === "#ffffff"
        ? "#1b1f2b"
        : c.p === 0
          ? c.c1 === "#ffffff" || c.c1 === "#ffd400"
            ? "#1b1f2b"
            : "#ffffff"
          : "#ffffff";
  return `<svg class="crest" width="${size}" height="${size}" viewBox="-1 -1 18 18" shape-rendering="crispEdges"><defs><clipPath id="${id}"><path d="${sh}"/></clipPath></defs><path d="${sh}" fill="#000" stroke="#000" stroke-width="2" stroke-linejoin="miter"/><g clip-path="url(#${id})"><path d="M0 0h16v16H0z" fill="${c.c1}"/><g fill="${c.c2}">${CREST_PAT[c.p]}</g></g><path d="${CREST_ICON[c.i]}" fill="#000" transform="translate(.6 .6)" opacity=".55"/><path d="${CREST_ICON[c.i]}" fill="${ink}"/></svg>`;
}
const tEsc = (s) =>
  String(s == null ? "" : s).replace(
    /[&<>"']/g,
    (c) => "&#" + c.charCodeAt(0) + ";",
  );
/* ---------- dati dal server ---------- */
function teamErr(e) {
  const m = String((e && e.message) || e || ""),
    c = e && e.code;
  if (
    c === "PGRST202" ||
    c === "42883" ||
    c === "42P01" ||
    /does not exist|Could not find/i.test(m)
  )
    return "I team non sono ancora attivi sul server: va applicato l'aggiornamento del database.";
  if (c === "23505") return "Nome o sigla già presi da un altro team";
  if (c === "23514")
    return "Nome da 3 a 20 caratteri (lettere, numeri, spazi), sigla da 2 a 4 lettere o numeri";
  if (/già in un team/.test(m)) return "Sei già in un team";
  if (/pieno/.test(m)) return "Il team è pieno (massimo 10)";
  if (/capitano/.test(m)) return "Lo può fare solo il capitano";
  return m || "Errore";
}
async function teamRefresh() {
  if (!ON.sb || !ON.user || !ON.prof) {
    TEAM.mine = null;
    return;
  }
  const tid = ON.prof.team_id;
  if (!tid) {
    TEAM.mine = null;
    TEAM.members = [];
    if (screen === "team") renderTeam();
    return;
  }
  const [t, m] = await Promise.all([
    ON.sb.from("teams").select("*").eq("id", tid).single(),
    ON.sb
      .from("profiles")
      .select("id,nickname,rating,wins,matches")
      .eq("team_id", tid)
      .order("rating", { ascending: false }),
  ]);
  if (t.error) {
    TEAM.err = teamErr(t.error);
    return;
  }
  TEAM.mine = t.data;
  TEAM.mine.crest = crestOk(TEAM.mine.crest);
  TEAM.members = m.data || [];
  TEAM.err = "";
  if (screen === "team") renderTeam();
}
async function teamList() {
  const { data, error } = await ON.sb.from("team_leaderboard").select("*");
  if (error) {
    TEAM.err = teamErr(error);
    return null;
  }
  TEAM.list = data;
  return data;
}
async function teamRpc(fn, args) {
  if (!ON.sb || !ON.user) {
    toast("Sei offline");
    return null;
  }
  const { data, error } = await ON.sb.rpc(fn, args);
  if (error) {
    toast(teamErr(error));
    return null;
  }
  await refreshProfile().catch(() => {});
  await teamRefresh();
  return data || true;
}
/* ---------- schermata ---------- */
let TCR = null,
  TSEARCH = "",
  TEDIT = false;
function openTeam() {
  show("team");
  TEDIT = false;
  renderTeam();
  if (ON.state === "on") {
    teamRefresh().then(() => {
      if (!TEAM.mine) teamList().then(() => renderTeam());
    });
  }
}
function crestEditor() {
  const c = TCR;
  const chip = (k, arr) =>
    arr
      .map(
        (n, i) =>
          `<button class="chipT${c[k] === i ? " on" : ""}" data-ck="${k}" data-cv="${i}">${n}</button>`,
      )
      .join("");
  const sw = (k) =>
    CREST_COLS.map(
      (v) =>
        `<button class="tsw${c[k] === v ? " on" : ""}" data-ck="${k}" data-cc="${v}" style="background:${v}" aria-label="colore"></button>`,
    ).join("");
  return `<div class="cred"><div class="credPrev">${crestSVG(c, 84)}</div><div class="credOpts">
  <div class="cgrp"><span>Forma</span><div class="copt2">${chip("s", CREST_SHAPES)}</div></div>
  <div class="cgrp"><span>Disegno</span><div class="copt2">${chip("p", CREST_PATS)}</div></div>
  <div class="cgrp"><span>Simbolo</span><div class="copt2">${chip("i", CREST_ICONS)}</div></div>
  <div class="cgrp"><span>Colore 1</span><div class="copt2">${sw("c1")}</div></div>
  <div class="cgrp"><span>Colore 2</span><div class="copt2">${sw("c2")}</div></div></div></div>`;
}
function bindCrest(root) {
  root.querySelectorAll("[data-ck]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        const k = b.dataset.ck;
        TCR[k] = b.dataset.cc || +b.dataset.cv;
        const ed = root.querySelector(".cred");
        ed.outerHTML = crestEditor();
        bindCrest(root);
      }),
  );
}
function renderTeam() {
  const el = $("#teamBody");
  if (!el) return;
  if (ON.state !== "on") {
    el.innerHTML = '<p class="bmsg">I team funzionano quando sei online.</p>';
    return;
  }
  if (TEAM.err && !TEAM.mine && !TEAM.list) {
    el.innerHTML = `<p class="bmsg">${tEsc(TEAM.err)}</p>`;
    return;
  }
  const T = TEAM.mine;
  if (T && !TEDIT) {
    const cap = T.owner === ON.user.id;
    el.innerHTML = `<div class="tmine"><div class="thead">${crestSVG(T.crest, 72)}<div><b>${tEsc(T.name)}</b><span class="ttag">[${tEsc(T.tag)}]</span><small>Rating team <b>${T.rating}</b> · ${T.wins}/${T.matches} vittorie · ${T.members}/10 giocatori</small>
   <div class="onRow tl">${cap ? '<button class="btn sm" id="tEdit">Modifica stemma</button>' : ""}<button class="btn sm dark" id="tBoard">Classifica team</button><button class="btn sm red" id="tLeave">Esci dal team</button></div></div></div>
   <p class="tnote">Ogni partita online o Ranked di un membro fa salire o scendere il rating del team. In 2v2 con un compagno dello stesso team vale il doppio.</p>
   <div class="tmem">${TEAM.members.map((m) => `<div class="frow"><span class="fn"><b>${tEsc(m.nickname)}${m.id === T.owner ? ' <em class="cap">Capitano</em>' : ""}</b><small>${m.rating} · ${league(m.rating)[1]} · ${m.wins}/${m.matches} V</small></span>${cap && m.id !== ON.user.id ? `<button class="xbtn" data-kick="${m.id}" aria-label="Caccia">×</button>` : ""}</div>`).join("")}</div></div>`;
    const ed = $("#tEdit");
    if (ed)
      ed.onclick = () => {
        SFX.click();
        TCR = crestOk(T.crest);
        TEDIT = true;
        renderTeam();
      };
    $("#tBoard").onclick = () => {
      SFX.click();
      openBoard("team");
    };
    $("#tLeave").onclick = async (e) => {
      SFX.click();
      const b = e.currentTarget;
      if (b.dataset.sure !== "1") {
        b.dataset.sure = "1";
        b.textContent =
          T.members <= 1 ? "Il team verrà sciolto: sicuro?" : "Sicuro?";
        setTimeout(() => {
          b.dataset.sure = "";
          b.textContent = "Esci dal team";
        }, 3000);
        return;
      }
      if (await teamRpc("team_leave", {})) {
        toast("Sei uscito dal team");
        TEAM.list = null;
        teamList().then(() => renderTeam());
      }
    };
    el.querySelectorAll("[data-kick]").forEach(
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
          if (await teamRpc("team_kick", { p_user: b.dataset.kick }))
            toast("Giocatore tolto dal team");
        }),
    );
    return;
  }
  if (T && TEDIT) {
    el.innerHTML = `<div class="tform"><h3>Stemma di ${tEsc(T.name)}</h3>${crestEditor()}<div class="onRow"><button class="btn" id="tSaveCr">Salva stemma</button><button class="btn dark" id="tCancel">Annulla</button></div></div>`;
    bindCrest(el);
    $("#tSaveCr").onclick = async () => {
      SFX.click();
      if (await teamRpc("team_crest", { p_crest: TCR })) {
        TEDIT = false;
        toast("Stemma aggiornato");
        renderTeam();
      }
    };
    $("#tCancel").onclick = () => {
      SFX.click();
      TEDIT = false;
      renderTeam();
    };
    return;
  }
  // nessun team: crea o entra
  if (!TCR)
    TCR = Object.assign({}, CREST_DEF, {
      c1: CREST_COLS[Math.floor(Math.random() * 8)],
      i: Math.floor(Math.random() * 6),
    });
  const q = TSEARCH.trim().toLowerCase(),
    rows = (TEAM.list || []).filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.tag.toLowerCase().includes(q),
    );
  el.innerHTML = `<div class="tgrid"><div class="tform"><h3>Crea il tuo team</h3>
   <div class="trow"><input id="tName" maxlength="20" placeholder="Nome del team" autocomplete="off"><input id="tTag" maxlength="4" placeholder="SIGLA" autocomplete="off" autocapitalize="characters"></div>
   ${crestEditor()}<button class="btn" id="tCreate">Crea team</button></div>
  <div class="tjoin"><h3>Entra in un team</h3><input id="tSearch" placeholder="Cerca per nome o sigla" autocomplete="off" value="${tEsc(TSEARCH)}">
   <div class="tlist">${TEAM.list === null ? '<p class="bmsg">Carico i team…</p>' : rows.length ? rows.map((t) => `<div class="frow">${crestSVG(t.crest, 28)}<span class="fn"><b>${tEsc(t.name)} <span class="ttag">[${tEsc(t.tag)}]</span></b><small>#${t.pos} · rating ${t.rating} · ${t.members}/10</small></span><button class="btn sm" data-join="${t.id}"${t.members >= 10 ? " disabled" : ""}>${t.members >= 10 ? "Pieno" : "Entra"}</button></div>`).join("") : '<p class="bmsg">' + (q ? "Nessun team con questo nome." : "Ancora nessun team: crea il primo!") + "</p>"}</div></div></div>`;
  bindCrest(el);
  ["tName", "tTag", "tSearch"].forEach((id) =>
    $("#" + id).addEventListener("keydown", (e) => e.stopPropagation()),
  );
  $("#tSearch").oninput = (e) => {
    TSEARCH = e.target.value;
    const pos = e.target.selectionStart;
    renderTeam();
    const s = $("#tSearch");
    s.focus();
    s.setSelectionRange(pos, pos);
  };
  $("#tCreate").onclick = async () => {
    SFX.click();
    const name = $("#tName").value.trim(),
      tag = $("#tTag").value.trim().toUpperCase();
    if (!/^[A-Za-z0-9 _]{3,20}$/.test(name)) {
      toast("Nome da 3 a 20 caratteri: lettere, numeri e spazi");
      return;
    }
    if (!/^[A-Z0-9]{2,4}$/.test(tag)) {
      toast("Sigla da 2 a 4 lettere o numeri");
      return;
    }
    if (
      await teamRpc("team_create", { p_name: name, p_tag: tag, p_crest: TCR })
    ) {
      SFX.coin();
      toast("Team " + name + " creato!");
      TCR = null;
    }
  };
  el.querySelectorAll("[data-join]").forEach(
    (b) =>
      (b.onclick = async () => {
        SFX.click();
        if (await teamRpc("team_join", { p_team: +b.dataset.join })) {
          SFX.coin();
          toast("Benvenuto nel team!");
        }
      }),
  );
}
dragScroll($("#teamBody"), "y");
