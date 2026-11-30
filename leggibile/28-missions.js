/* ============ MISSIONI ============
   3 giornaliere + 3 settimanali, scelte dalla data (uguali per tutti nello stesso giorno).
   Bonus: tutte e 3 le giornaliere completate = +10 gemme. */
const MIS_D = [
  { id: "d_play3", t: "Gioca 3 partite", k: "play", n: 3, c: 120, x: 120 },
  { id: "d_win2", t: "Vinci 2 partite", k: "win", n: 2, c: 150, x: 150 },
  { id: "d_pts15", t: "Fai 15 punti", k: "pts", n: 15, c: 120, x: 120 },
  { id: "d_ace2", t: "Fai 2 ace", k: "aces", n: 2, c: 130, x: 130 },
  { id: "d_spk5", t: "5 punti di schiacciata", k: "spk", n: 5, c: 130, x: 130 },
  { id: "d_sup2", t: "Usa 2 super", k: "sup", n: 2, c: 120, x: 120 },
  { id: "d_perf8", t: "8 tocchi perfetti", k: "perf", n: 8, c: 140, x: 140 },
  { id: "d_blk1", t: "Fai 1 muro", k: "blk", n: 1, c: 140, x: 140 },
  { id: "d_dive2", t: "Fai 2 tuffi", k: "dive", n: 2, c: 110, x: 110 },
  { id: "d_rk1", t: "Gioca 1 Ranked", k: "rkplay", n: 1, c: 130, x: 150 },
  { id: "d_3v3", t: "Gioca una 3v3", k: "p3", n: 1, c: 110, x: 110 },
  {
    id: "d_forza",
    t: "Vinci con un Forza",
    k: "w_forza",
    n: 1,
    c: 140,
    x: 140,
  },
  {
    id: "d_vel",
    t: "Vinci con un Velocità",
    k: "w_velocita",
    n: 1,
    c: 140,
    x: 140,
  },
  {
    id: "d_abi",
    t: "Vinci con un Abilità",
    k: "w_abilita",
    n: 1,
    c: 140,
    x: 140,
  },
  {
    id: "d_ver",
    t: "Vinci con un Versatile",
    k: "w_versatile",
    n: 1,
    c: 140,
    x: 140,
  },
];
const MIS_W = [
  { id: "w_win10", t: "Vinci 10 partite", k: "win", n: 10, c: 500, x: 600 },
  {
    id: "w_rkw5",
    t: "Vinci 5 Ranked",
    k: "rkwin",
    n: 5,
    c: 500,
    x: 700,
    g: 15,
  },
  { id: "w_pts100", t: "Fai 100 punti", k: "pts", n: 100, c: 450, x: 600 },
  { id: "w_perf50", t: "50 tocchi perfetti", k: "perf", n: 50, c: 450, x: 600 },
  { id: "w_sup12", t: "Usa 12 super", k: "sup", n: 12, c: 400, x: 500 },
  { id: "w_ace10", t: "Fai 10 ace", k: "aces", n: 10, c: 450, x: 600 },
  { id: "w_blk6", t: "Fai 6 muri", k: "blk", n: 6, c: 450, x: 600, g: 10 },
  {
    id: "w_clean",
    t: "Vinci lasciando ≤3 punti",
    k: "clean",
    n: 1,
    c: 400,
    x: 500,
    g: 10,
  },
];
const DAILY_BONUS_G = 10;
function dayKey(d = new Date()) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const wd = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - wd);
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return y + "-W" + w;
}
function pickMis(pool, key, n) {
  let h = 0;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const r = mulberry(h),
    a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  const out = [],
    ks = new Set();
  for (const m of a) {
    if (
      ks.has(m.k) ||
      (m.k.startsWith("w_") && [...ks].some((k) => k.startsWith("w_")))
    )
      continue;
    out.push(m);
    ks.add(m.k);
    if (out.length === n) break;
  }
  return out;
}
function misState() {
  const d = dayKey(),
    w = weekKey();
  S.mis = S.mis || {};
  const M = S.mis;
  if (M.d !== d) {
    M.d = d;
    M.dp = {};
    M.dc = {};
    M.db = 0;
  }
  if (M.w !== w) {
    M.w = w;
    M.wp = {};
    M.wc = {};
  }
  return {
    M,
    daily: pickMis(MIS_D, "d" + d, 3),
    weekly: pickMis(MIS_W, "w" + w, 3),
  };
}
// chiamata a fine partita: ev = {win,ranked,n,cls,pts,aces,spk,sup,perf,blk,dive,oppPts}
function misProgress(ev) {
  const { M, daily, weekly } = misState();
  const done = [];
  const inc = {
    play: 1,
    win: ev.win ? 1 : 0,
    pts: ev.pts,
    aces: ev.aces,
    spk: ev.spk,
    sup: ev.sup,
    perf: ev.perf,
    blk: ev.blk,
    dive: ev.dive,
    rkplay: ev.ranked ? 1 : 0,
    rkwin: ev.ranked && ev.win ? 1 : 0,
    p3: ev.n === 3 ? 1 : 0,
    clean: ev.win && ev.oppPts <= 3 ? 1 : 0,
  };
  if (ev.win && ev.cls) inc["w_" + ev.cls] = 1;
  const step = (list, P) =>
    list.forEach((m) => {
      const before = P[m.id] || 0;
      if (before >= m.n) return;
      P[m.id] = Math.min(m.n, before + (inc[m.k] || 0));
      if (P[m.id] >= m.n) done.push(m.t);
    });
  step(daily, M.dp);
  step(weekly, M.wp);
  save();
  return done;
}
function misClaimable() {
  const { M, daily, weekly } = misState();
  let n = 0;
  daily.forEach((m) => {
    if ((M.dp[m.id] || 0) >= m.n && !M.dc[m.id]) n++;
  });
  weekly.forEach((m) => {
    if ((M.wp[m.id] || 0) >= m.n && !M.wc[m.id]) n++;
  });
  if (daily.every((m) => M.dc[m.id]) && !M.db) n++;
  return n;
}
function claimMis(id, wk) {
  const { M, daily, weekly } = misState();
  const list = wk ? weekly : daily,
    P = wk ? M.wp : M.dp,
    C = wk ? M.wc : M.dc;
  const m = list.find((q) => q.id === id);
  if (!m || (P[id] || 0) < m.n || C[id]) return;
  C[id] = 1;
  S.coins += m.c;
  S.pass.xp += m.x;
  if (m.g) S.gems += m.g;
  save();
  SFX.coin();
  toast(`+${m.c} monete · +${m.x} XP${m.g ? " · +" + m.g + " gemme" : ""}`);
  refreshWallets();
  renderMis();
}
function claimDailyBonus() {
  const { M, daily } = misState();
  if (M.db || !daily.every((m) => M.dc[m.id])) return;
  M.db = 1;
  S.gems += DAILY_BONUS_G;
  save();
  SFX.coin();
  toast(`Tutte completate! +${DAILY_BONUS_G} gemme`);
  refreshWallets();
  renderMis();
}
function untilTxt(wk) {
  const now = new Date(),
    end = new Date(now);
  if (wk) {
    const wd = now.getDay() || 7;
    end.setDate(now.getDate() + 8 - wd);
  } else end.setDate(now.getDate() + 1);
  end.setHours(0, 0, 0, 0);
  const h = Math.max(0, Math.floor((end - now) / 36e5));
  return h >= 48 ? Math.floor(h / 24) + " giorni" : h + " ore";
}
function misCard(m, P, C, wk) {
  const v = P[m.id] || 0,
    ok = v >= m.n,
    cl = C[m.id];
  return `<div class="mis${cl ? " claimed" : ok ? " ready" : ""}"><div class="mt"><b>${m.t}</b><small>${COIN}${m.c} · ${m.x} XP${m.g ? " · " + GEM + m.g : ""}</small></div><div class="mbar"><u style="width:${Math.round((v / m.n) * 100)}%"></u><span>${v}/${m.n}</span></div><button class="btn sm${ok && !cl ? "" : " dis"}" data-mis="${m.id}" data-wk="${wk ? 1 : 0}"${ok && !cl ? "" : " disabled"}>${cl ? "Fatto" : ok ? "Riscatta" : "In corso"}</button></div>`;
}
function renderMis() {
  const { M, daily, weekly } = misState();
  const allD = daily.every((m) => M.dc[m.id]);
  $("#misBody").innerHTML =
    `<div class="mcol"><h3>Giornaliere <small>· nuove tra ${untilTxt(0)}</small></h3>${daily.map((m) => misCard(m, M.dp, M.dc, 0)).join("")}<div class="mis bonus${M.db ? " claimed" : allD ? " ready" : ""}"><div class="mt"><b>Completale tutte</b><small>${GEM}${DAILY_BONUS_G} gemme</small></div><button class="btn sm${allD && !M.db ? "" : " dis"}" id="misBonus"${allD && !M.db ? "" : " disabled"}>${M.db ? "Fatto" : allD ? "Riscatta" : daily.filter((m) => M.dc[m.id]).length + "/3"}</button></div></div>
 <div class="mcol"><h3>Settimanali <small>· nuove tra ${untilTxt(1)}</small></h3>${weekly.map((m) => misCard(m, M.wp, M.wc, 1)).join("")}</div>`;
  $$("#misBody [data-mis]").forEach(
    (b) => (b.onclick = () => claimMis(b.dataset.mis, b.dataset.wk === "1")),
  );
  const bb = $("#misBonus");
  if (bb) bb.onclick = claimDailyBonus;
  misBadge();
}
function misBadge() {
  const n = misClaimable(),
    t = $("#misTag");
  if (t) t.textContent = n ? String(n) : "";
}
function openMis() {
  renderMis();
  show("missions");
}
dragScroll($("#misBody"), "y");
