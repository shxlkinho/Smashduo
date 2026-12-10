/* ============ TEAM ============
   Team fino a 10 giocatori, con nome, sigla (2-4 caratteri) e stemma in pixel art 24x24 (v2.4: modelli, disegno libero e import).
   Il rating del team lo calcola il server: ogni partita valida di un membro sposta il team di un terzo
   dei punti ELO del giocatore (il doppio se in 2v2 il compagno era dello stesso team).
   Tabelle e funzioni: supabase/002_team_elo_2v2.sql */
var TEAM = { mine: null, members: [], list: null, err: "" };
/* ---------- stemma (v2.4) ----------
   Stemma in pixel art 24x24 con 15 colori (prima era un disegno 16x16 a forme fisse).
   Si parte da un Modello (forma, disegno, simbolo, due colori), poi si può ritoccare pixel per pixel in Disegna
   oppure caricare un'immagine in Importa (viene ridotta a 24x24 con i colori della tavolozza).
   Sul server viaggia compresso: {v:2,d:"..."} = 576 pixel da 4 bit in base64 (384 caratteri, entra nei 600 byte
   che la tabella teams accetta, quindi non serve cambiare il database). Gli stemmi vecchi restano validi. */
const CR_N = 24;
const CR_PAL = [
  null,
  "#1b1f2b",
  "#ffffff",
  "#e63b2e",
  "#ff8a1f",
  "#ffd400",
  "#3ddc84",
  "#19c3ff",
  "#2a5bff",
  "#b25cff",
  "#ff5fa2",
  "#8b5a2b",
  "#0f7a3d",
  "#7d8597",
  "#c9a46a",
  "#0b2a6f",
];
const CREST_SHAPES = [
  "Scudo",
  "Tondo",
  "Bandiera",
  "Rombo",
  "Esagono",
  "Ottagono",
];
const CREST_PATS = [
  "Pieno",
  "Metà",
  "Fascia",
  "Freccia",
  "Quarti",
  "Strisce",
  "Diagonale",
  "Bordo",
  "Cerchio",
];
const CREST_ICONS = [
  "Pallone",
  "Stella",
  "Onda",
  "Fiamma",
  "Corona",
  "Fulmine",
  "Sole",
  "Cuore",
  "Nessuno",
];
/* colori degli stemmi vecchi (v1.x): servono solo per leggerli */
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
const CREST_DEF = { s: 0, c1: 8, c2: 5, p: 1, i: 0 };
const crMask = [
  (X, Y) =>
    X >= 2.5 &&
    X <= 21.5 &&
    Y >= 1.5 &&
    Y <= 22.6 &&
    (Y <= 11 || Math.abs(X - 12) <= 9.6 * (1 - Math.pow((Y - 11) / 11.6, 1.7))),
  (X, Y) => Math.hypot(X - 12, Y - 12) <= 10.6,
  (X, Y) =>
    X >= 2.5 &&
    X <= 21.5 &&
    Y >= 1.5 &&
    Y <= 22.5 &&
    !(Y > 16 && Math.abs(X - 12) < (Y - 16) * 1.25),
  (X, Y) => Math.abs(X - 12) + Math.abs(Y - 12) <= 11.3,
  (X, Y) =>
    Math.abs(Y - 12) <= 9.6 &&
    Math.abs(X - 12) + Math.abs(Y - 12) * 0.58 <= 11.2,
  (X, Y) =>
    Math.abs(X - 12) <= 10.5 &&
    Math.abs(Y - 12) <= 10.5 &&
    Math.abs(X - 12) + Math.abs(Y - 12) <= 15,
];
const crPat = [
  () => false,
  (X) => X > 12,
  (X, Y) => Y > 9 && Y < 15,
  (X, Y) =>
    Y > 6.5 + Math.abs(X - 12) * 0.65 && Y < 11.5 + Math.abs(X - 12) * 0.65,
  (X, Y) => X > 12 !== Y > 12,
  (X) => Math.floor((X - 0.5) / 3) % 2 === 1,
  (X, Y) => X > Y,
  null,
  (X, Y) => Math.hypot(X - 12, Y - 12) <= 5.6,
];
const CR_ICON = {
  Stella: [
    ".....##.....",
    ".....##.....",
    "....####....",
    "############",
    ".##########.",
    "..########..",
    "...######...",
    "..########..",
    "..###..###..",
    ".###....###.",
    ".##......##.",
  ],
  Onda: [
    "...####.....",
    "..##..##....",
    ".##....##...",
    ".#..##..##..",
    "...####..###",
    "..##..##..##",
    ".##....###..",
    "##.......###",
    "............",
    "############",
    "############",
  ],
  Fiamma: [
    ".....#......",
    ".....##.....",
    "....###..#..",
    "....####.#..",
    "...#####.##.",
    "..#########.",
    "..####.####.",
    ".####...###.",
    ".###.....##.",
    ".###.....##.",
    "..###...##..",
    "...######...",
  ],
  Corona: [
    "#....##....#",
    "##..####..##",
    "###.####.###",
    "############",
    "############",
    "#.##.##.##.#",
    "############",
    "############",
  ],
  Fulmine: [
    ".......####.",
    "......####..",
    ".....####...",
    "....####....",
    "...########.",
    "..########..",
    "......###...",
    ".....###....",
    "....###.....",
    "...##.......",
    "..##........",
    ".#..........",
  ],
  Cuore: [
    ".###....###.",
    "#####..#####",
    "############",
    "############",
    "############",
    ".##########.",
    "..########..",
    "...######...",
    "....####....",
    ".....##.....",
  ],
};
function crIconMap(name) {
  if (name === "Pallone")
    return [
      "....####....",
      "..#####o##..",
      ".######o###.",
      ".#####o####.",
      "######o#####",
      "######o#####",
      "####oo#oo###",
      "##oo#####oo#",
      ".o########o.",
      ".##########.",
      "..########..",
      "....####....",
    ];
  if (name === "Sole") {
    const m = [];
    for (let y = 0; y < 12; y++) {
      let r = "";
      for (let x = 0; x < 12; x++) {
        const X = x + 0.5 - 6,
          Y = y + 0.5 - 6,
          d = Math.hypot(X, Y),
          a = Math.atan2(Y, X);
        r +=
          d <= 3.3 || (d > 4.2 && d <= 5.9 && Math.abs(Math.sin(a * 4)) < 0.38)
            ? "#"
            : ".";
      }
      m.push(r);
    }
    return m;
  }
  return CR_ICON[name] || null;
}
/* da Modello a pixel */
function crestPreset(pre) {
  const px = new Uint8Array(CR_N * CR_N),
    mk = crMask[clamp(pre.s | 0, 0, crMask.length - 1)],
    c1 = clamp(pre.c1 | 0, 1, 15),
    c2 = clamp(pre.c2 | 0, 1, 15),
    pi = clamp(pre.p | 0, 0, crPat.length - 1);
  const inM = (x, y) =>
    x >= 0 && y >= 0 && x < CR_N && y < CR_N && mk(x + 0.5, y + 0.5);
  for (let y = 0; y < CR_N; y++)
    for (let x = 0; x < CR_N; x++) {
      if (!inM(x, y)) continue;
      let c = c1;
      if (pi === 7) {
        let edge = false;
        for (let dy = -2; dy <= 2 && !edge; dy++)
          for (let dx = -2; dx <= 2; dx++)
            if (Math.abs(dx) + Math.abs(dy) <= 2 && !inM(x + dx, y + dy)) {
              edge = true;
              break;
            }
        if (edge) c = c2;
      } else if (crPat[pi](x + 0.5, y + 0.5)) c = c2;
      px[y * CR_N + x] = c;
    }
  /* contorno scuro */
  const out = px.slice(),
    ol = c1 === 1 ? 13 : 1;
  for (let y = 0; y < CR_N; y++)
    for (let x = 0; x < CR_N; x++)
      if (
        inM(x, y) &&
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx, dy]) => !inM(x + dx, y + dy))
      )
        out[y * CR_N + x] = ol;
  /* simbolo al centro, con ombra */
  const ic = crIconMap(
    CREST_ICONS[clamp(pre.i | 0, 0, CREST_ICONS.length - 1)],
  );
  if (ic) {
    const h = ic.length,
      w = ic[0].length,
      ox = Math.round((CR_N - w) / 2),
      oy = Math.round((CR_N - h) / 2) + (pre.s === 0 ? -1 : 0),
      bg = out[12 * CR_N + 12],
      light = bg === 2 || bg === 5 || bg === 14 || bg === 6 || bg === 7;
    const ink = light ? 1 : 2;
    if (!light)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (ic[y][x] !== ".") {
            const X = ox + x + 1,
              Y = oy + y + 1;
            if (
              inM(X, Y) &&
              !(ic[y + 1] && ic[y + 1][x + 1] && ic[y + 1][x + 1] !== ".")
            )
              out[Y * CR_N + X] = 1;
          }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const ch = ic[y][x];
        if (ch === ".") continue;
        const X = ox + x,
          Y = oy + y;
        if (X < 0 || Y < 0 || X >= CR_N || Y >= CR_N) continue;
        out[Y * CR_N + X] = ch === "o" ? (ink === 2 ? 1 : 2) : ink;
      }
  }
  return out;
}
/* compressione: 2 pixel per byte, poi base64 */
function crestPack(px) {
  let s = "";
  for (let i = 0; i < px.length; i += 2)
    s += String.fromCharCode(((px[i] & 15) << 4) | (px[i + 1] & 15));
  return { v: 2, d: btoa(s) };
}
function crestUnpack(d) {
  if (typeof d !== "string" || d.length !== 384 || !/^[A-Za-z0-9+/]+$/.test(d))
    return null;
  let s;
  try {
    s = atob(d);
  } catch (e) {
    return null;
  }
  if (s.length !== 288) return null;
  const px = new Uint8Array(576);
  for (let i = 0; i < 288; i++) {
    const b = s.charCodeAt(i);
    px[i * 2] = b >> 4;
    px[i * 2 + 1] = b & 15;
  }
  return px;
}
function crestLegacy(c) {
  const col = (v) => {
    const k = CREST_COLS.indexOf(v);
    return k < 0 ? null : [3, 4, 5, 6, 7, 8, 9, 10, 2, 1][k];
  };
  return {
    s: clamp(c.s | 0, 0, 3),
    c1: col(c.c1) || 8,
    c2: col(c.c2) || 5,
    p: clamp(c.p | 0, 0, 4),
    i: clamp(c.i | 0, 0, 5),
  };
}
function crestOk(c) {
  c = c && typeof c === "object" ? c : {};
  if (c.v === 2 && crestUnpack(c.d)) return { v: 2, d: c.d };
  return crestPack(crestPreset(crestLegacy(c)));
}
function crestPixels(c) {
  return crestUnpack(crestOk(c).d);
}
const CR_URL = {};
function crestURL(px) {
  const key = crestPack(px).d;
  if (CR_URL[key]) return CR_URL[key];
  let u = "";
  try {
    const cv = document.createElement("canvas");
    cv.width = cv.height = CR_N;
    const g = cv.getContext("2d");
    for (let i = 0; i < px.length; i++)
      if (px[i]) {
        g.fillStyle = CR_PAL[px[i]];
        g.fillRect(i % CR_N, (i / CR_N) | 0, 1, 1);
      }
    u = cv.toDataURL();
  } catch (e) {}
  return (CR_URL[key] = u);
}
/* stesso nome di prima: restituisce l'immagine dello stemma (img nitida, non più svg) */
function crestSVG(c, size = 32) {
  return `<img class="crest" src="${crestURL(crestPixels(c))}" width="${size}" height="${size}" alt="">`;
}
let _crestN = 0;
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
/* ---------- editor dello stemma (v2.4): Modello · Disegna · Importa ---------- */
function crestState(c, fresh) {
  const pre = fresh
    ? {
        s: Math.floor(Math.random() * CREST_SHAPES.length),
        c1: [3, 4, 6, 7, 8, 9, 10, 12, 15][Math.floor(Math.random() * 9)],
        c2: 5,
        p: Math.floor(Math.random() * 5),
        i: Math.floor(Math.random() * 8),
      }
    : Object.assign({}, CREST_DEF);
  return {
    px: fresh ? crestPreset(pre) : crestPixels(c),
    pre,
    tab: "m",
    col: 2,
    tool: "pen",
    mir: false,
    undo: [],
  };
}
function crestEditor() {
  const c = TCR,
    P = c.pre;
  const chip = (k, arr) =>
    arr
      .map(
        (n, i) =>
          `<button class="chipT${P[k] === i ? " on" : ""}" data-pk="${k}" data-pv="${i}">${n}</button>`,
      )
      .join("");
  const sw = (k, cur) =>
    CR_PAL.map((v, i) =>
      i === 0 && k !== "draw"
        ? ""
        : `<button class="tsw${cur === i ? " on" : ""}${i === 0 ? " clear" : ""}" data-${k === "draw" ? "dc" : 'pk="' + k + '" data-pc'}="${i}" style="background:${v || "transparent"}" aria-label="colore"></button>`,
    ).join("");
  const tabs = `<div class="crTabs">${[
    ["m", "Modello"],
    ["d", "Disegna"],
    ["i", "Importa"],
  ]
    .map(
      ([k, n]) =>
        `<button class="${c.tab === k ? "on" : ""}" data-ctab="${k}">${n}</button>`,
    )
    .join("")}</div>`;
  let pane = "";
  if (c.tab === "m")
    pane = `<div class="cgrp"><span>Forma</span><div class="copt2">${chip("s", CREST_SHAPES)}</div></div>
  <div class="cgrp"><span>Disegno</span><div class="copt2">${chip("p", CREST_PATS)}</div></div>
  <div class="cgrp"><span>Simbolo</span><div class="copt2">${chip("i", CREST_ICONS)}</div></div>
  <div class="cgrp"><span>Colore 1</span><div class="copt2">${sw("c1", P.c1)}</div></div>
  <div class="cgrp"><span>Colore 2</span><div class="copt2">${sw("c2", P.c2)}</div></div><p class="tnote">Scegliendo un modello il disegno riparte da capo. Poi puoi ritoccarlo in Disegna.</p>`;
  else if (c.tab === "d")
    pane = `<div class="crDraw"><canvas class="crCanvas" width="${CR_N}" height="${CR_N}"></canvas><div class="crTools">
   <div class="copt2">${[
     ["pen", "Matita"],
     ["fill", "Secchiello"],
     ["pick", "Contagocce"],
   ]
     .map(
       ([k, n]) =>
         `<button class="chipT${c.tool === k ? " on" : ""}" data-tool="${k}">${n}</button>`,
     )
     .join(
       "",
     )}<button class="chipT${c.mir ? " on" : ""}" data-mir="1">Specchio</button></div>
   <div class="copt2 crPal">${sw("draw", c.col)}</div>
   <div class="copt2"><button class="chipT" data-undo="1">Torna indietro</button><button class="chipT" data-wipe="1">Pulisci</button></div>
   <p class="tnote">Il primo quadratino è la gomma (trasparente). Specchio disegna uguale a destra e a sinistra.</p></div></div>`;
  else
    pane = `<div class="crImp"><label class="btn sm">Scegli un'immagine<input type="file" accept="image/*" id="crFile" hidden></label>
  <p class="tnote">L'immagine viene ridotta a 24×24 pixel e convertita nei 15 colori degli stemmi. Le parti trasparenti restano trasparenti. Funziona meglio con loghi semplici e colori pieni.</p></div>`;
  return `<div class="cred"><div class="credPrev"><img class="crest crPrev" src="${crestURL(c.px)}" width="96" height="96" alt=""></div><div class="credOpts">${tabs}${pane}</div></div>`;
}
function crestRedraw(root) {
  const cv = root.querySelector(".crCanvas");
  if (cv) {
    const g = cv.getContext("2d");
    g.clearRect(0, 0, CR_N, CR_N);
    for (let i = 0; i < TCR.px.length; i++)
      if (TCR.px[i]) {
        g.fillStyle = CR_PAL[TCR.px[i]];
        g.fillRect(i % CR_N, (i / CR_N) | 0, 1, 1);
      }
  }
  const pv = root.querySelector(".crPrev");
  if (pv) pv.src = crestURL(TCR.px);
}
function crestPush() {
  TCR.undo.push(TCR.px.slice());
  if (TCR.undo.length > 30) TCR.undo.shift();
}
function crestFill(x, y, col) {
  const px = TCR.px,
    t = px[y * CR_N + x];
  if (t === col) return;
  const st = [[x, y]];
  while (st.length) {
    const [a, b] = st.pop();
    if (a < 0 || b < 0 || a >= CR_N || b >= CR_N || px[b * CR_N + a] !== t)
      continue;
    px[b * CR_N + a] = col;
    st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
  }
}
function crestImport(file, root) {
  if (!file) return;
  const fr = new FileReader();
  fr.onload = () => {
    const im = new Image();
    im.onload = () => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = CR_N;
      const g = cv.getContext("2d");
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = "high";
      const k = Math.min(CR_N / im.width, CR_N / im.height),
        w = im.width * k,
        h = im.height * k;
      g.drawImage(im, (CR_N - w) / 2, (CR_N - h) / 2, w, h);
      const d = g.getImageData(0, 0, CR_N, CR_N).data;
      const rgb = CR_PAL.map((v) =>
        v
          ? [
              parseInt(v.slice(1, 3), 16),
              parseInt(v.slice(3, 5), 16),
              parseInt(v.slice(5, 7), 16),
            ]
          : null,
      );
      crestPush();
      for (let i = 0; i < CR_N * CR_N; i++) {
        if (d[i * 4 + 3] < 110) {
          TCR.px[i] = 0;
          continue;
        }
        let best = 1,
          bd = 1e9;
        for (let j = 1; j < rgb.length; j++) {
          const [r, gg, b] = rgb[j],
            dr = d[i * 4] - r,
            dg = d[i * 4 + 1] - gg,
            db = d[i * 4 + 2] - b,
            dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
          if (dd < bd) {
            bd = dd;
            best = j;
          }
        }
        TCR.px[i] = best;
      }
      TCR.tab = "d";
      const ed = root.querySelector(".cred");
      ed.outerHTML = crestEditor();
      bindCrest(root);
      toast("Immagine importata: ritoccala se vuoi");
    };
    im.onerror = () => toast("Immagine non valida");
    im.src = fr.result;
  };
  fr.readAsDataURL(file);
}
function bindCrest(root) {
  const re = () => {
    const ed = root.querySelector(".cred");
    ed.outerHTML = crestEditor();
    bindCrest(root);
  };
  root.querySelectorAll("[data-ctab]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        TCR.tab = b.dataset.ctab;
        re();
      }),
  );
  root.querySelectorAll("[data-pk]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        const k = b.dataset.pk;
        TCR.pre[k] = b.dataset.pc != null ? +b.dataset.pc : +b.dataset.pv;
        crestPush();
        TCR.px = crestPreset(TCR.pre);
        re();
      }),
  );
  root.querySelectorAll("[data-dc]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        TCR.col = +b.dataset.dc;
        if (TCR.tool === "pick") TCR.tool = "pen";
        re();
      }),
  );
  root.querySelectorAll("[data-tool]").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        TCR.tool = b.dataset.tool;
        re();
      }),
  );
  const mb = root.querySelector("[data-mir]");
  if (mb)
    mb.onclick = () => {
      SFX.click();
      TCR.mir = !TCR.mir;
      re();
    };
  const ub = root.querySelector("[data-undo]");
  if (ub)
    ub.onclick = () => {
      SFX.click();
      if (TCR.undo.length) {
        TCR.px = TCR.undo.pop();
        crestRedraw(root);
      }
    };
  const wb = root.querySelector("[data-wipe]");
  if (wb)
    wb.onclick = () => {
      SFX.click();
      crestPush();
      TCR.px = new Uint8Array(CR_N * CR_N);
      crestRedraw(root);
    };
  const fi = root.querySelector("#crFile");
  if (fi)
    fi.onchange = (e) => crestImport(e.target.files && e.target.files[0], root);
  const cv = root.querySelector(".crCanvas");
  if (cv) {
    crestRedraw(root);
    let down = false;
    const cell = (e) => {
      const r = cv.getBoundingClientRect();
      let ax = e.clientX,
        ay = e.clientY,
        L = r.left,
        T = r.top,
        W = r.width,
        H = r.height;
      if (typeof ROT !== "undefined" && ROT) {
        [ax, ay] = toApp(e.clientX, e.clientY);
        if (FLIP) {
          L = innerHeight - r.bottom;
          T = r.left;
        } else {
          L = r.top;
          T = innerWidth - r.right;
        }
        W = r.height;
        H = r.width;
      }
      return [
        clamp(Math.floor(((ax - L) / W) * CR_N), 0, CR_N - 1),
        clamp(Math.floor(((ay - T) / H) * CR_N), 0, CR_N - 1),
      ];
    };
    const paint = (e, first) => {
      const [x, y] = cell(e),
        px = TCR.px;
      if (TCR.tool === "pick") {
        TCR.col = px[y * CR_N + x];
        TCR.tool = "pen";
        re();
        return;
      }
      if (first) crestPush();
      if (TCR.tool === "fill") {
        if (first) {
          crestFill(x, y, TCR.col);
          if (TCR.mir) crestFill(CR_N - 1 - x, y, TCR.col);
        }
      } else {
        px[y * CR_N + x] = TCR.col;
        if (TCR.mir) px[y * CR_N + CR_N - 1 - x] = TCR.col;
      }
      crestRedraw(root);
    };
    cv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      down = true;
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (_) {}
      paint(e, true);
    });
    cv.addEventListener("pointermove", (e) => {
      if (down && TCR.tool === "pen") paint(e, false);
    });
    const up = () => {
      down = false;
    };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
  }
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
    el.innerHTML = `<div class="tmine"><div class="thead">${crestSVG(T.crest, 72)}<div><b>${tEsc(T.name)}</b><span class="ttag">[${tEsc(T.tag)}]</span><small>${rankImg(T.rating, 24, "sm")} Rating team <b>${T.rating}</b> · ${rankInfo(T.rating).label} · ${T.wins}/${T.matches} vittorie · ${T.members}/10 giocatori</small>
   <div class="onRow tl">${cap ? '<button class="btn sm" id="tEdit">Modifica stemma</button>' : ""}<button class="btn sm dark" id="tBoard">Classifica team</button><button class="btn sm red" id="tLeave">Esci dal team</button></div></div></div>
   <p class="tnote">Ogni partita online o Ranked di un membro fa salire o scendere il rating del team. In 2v2 con un compagno dello stesso team vale il doppio.</p>
   <div class="tmem">${TEAM.members.map((m) => `<div class="frow"><span class="fn"><b>${tEsc(m.nickname)}${m.id === T.owner ? ' <em class="cap">Capitano</em>' : ""}</b><small>${rankImg(m.rating, 16, "xs")} ${m.rating} · ${rankInfo(m.rating).label} · ${m.wins}/${m.matches} V</small></span>${cap && m.id !== ON.user.id ? `<button class="xbtn" data-kick="${m.id}" aria-label="Caccia">×</button>` : ""}</div>`).join("")}</div></div>`;
    const ed = $("#tEdit");
    if (ed)
      ed.onclick = () => {
        SFX.click();
        TCR = crestState(T.crest);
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
      if (await teamRpc("team_crest", { p_crest: crestPack(TCR.px) })) {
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
  if (!TCR) TCR = crestState(null, true);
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
      await teamRpc("team_create", {
        p_name: name,
        p_tag: tag,
        p_crest: crestPack(TCR.px),
      })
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
