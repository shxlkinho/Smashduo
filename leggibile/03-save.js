/* ============ SALVATAGGI ============ */
const DEF = {
  coins: 300,
  gems: 0,
  owned: {},
  equip: {},
  courts: ["lido", "piazza", "palazzetto"],
  set: { sfx: 1, music: 1, vib: 1, assist: 0, diff: 1, pts: 11 },
  st: { w: 0, l: 0 },
  daily: "",
  tut: 0,
  last: ["kossi", "bea", "rocco", "zuri"],
  court: "lido",
  me: null,
  own: {},
  prof: { rating: 1000, m: 0, w: 0, pts: 0, aces: 0, spk: 0, sup: 0 },
  pass: { xp: 0, prem: 0, cl: {} },
  mode: 2,
  emotes: ["palleggio"],
  emote: "palleggio",
  lobby: { m: "online", f: "1v1" },
  last3: ["kossi", "bea", "lumi", "rocco", "zuri", "dash"],
};
let S;
try {
  S = JSON.parse(localStorage.getItem("smashduo1") || "null");
} catch (e) {
  S = null;
}
S = Object.assign(JSON.parse(JSON.stringify(DEF)), S || {});
S.set = Object.assign({}, DEF.set, S.set || {});
S.prof = Object.assign({}, DEF.prof, S.prof || {});
S.pass = Object.assign({}, DEF.pass, S.pass || {});
S.own = S.own || {};
S.set.assist = 0;
{
  let back = 0;
  S.courts = (S.courts || []).filter((id) => {
    if (id in OLDCOURTS) {
      back += OLDCOURTS[id];
      return false;
    }
    return true;
  });
  if (back) {
    S.coins += back;
    S.refundMsg = back;
  }
  ["lido", "olimpia", "neve"].forEach((id) => {
    if (!S.courts.includes(id)) S.courts.push(id);
  });
  if (!COURTS.some((c) => c.id === S.court)) S.court = "lido";
}
function save(noPush) {
  S._t = Date.now();
  try {
    localStorage.setItem("smashduo1", JSON.stringify(S));
  } catch (e) {}
  if (!noPush) pushSave();
}
const owns = (cid, sid) => sid === "base" || (S.owned[cid] || []).includes(sid);
const skinOf = (cid) => {
  if (cid === "me") return myChar().skins[0];
  const c = CHM[cid],
    e = S.equip[cid] || "base";
  return c.skins.find((s) => s.id === e) || c.skins[0];
};
