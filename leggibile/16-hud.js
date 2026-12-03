/* ============ HUD ============ */
const hud = $("#hud"),
  ctr = $("#controls");
let lastLbl = "",
  lastMeter = -1;
$("#bars").innerHTML = "<i></i>".repeat(10);
function shortName(p) {
  return GM.net && GM.net.cards ? pName(p) : p.ch.n.split(" ")[0];
}
function updHUD(full) {
  const [A, B] = VFLIP ? [GM.teams[1], GM.teams[0]] : GM.teams;
  if (full) {
    const h = $("#hud");
    if (h) h.classList.toggle("vflip", VFLIP);
  }
  for (const [id, v] of [
    ["#scA", A.score],
    ["#scB", B.score],
  ]) {
    const e = $(id);
    if (e.textContent !== String(v)) {
      e.textContent = v;
      if (!full) {
        e.classList.remove("bump");
        void e.offsetWidth;
        e.classList.add("bump");
      }
    }
  }
  if (full) {
    $("#nmA").innerHTML = A.p
      .map((q) => `<span style="color:${pcol(q)}">${shortName(q)}</span>`)
      .join(" / ");
    $("#nmB").innerHTML = B.p
      .map((q) => `<span style="color:${pcol(q)}">${shortName(q)}</span>`)
      .join(" / ");
    lastClk = "";
  }
  $("#srvA").classList.toggle("on", GM.serveTeam === (VFLIP ? 1 : 0));
  $("#srvB").classList.toggle("on", GM.serveTeam === (VFLIP ? 0 : 1));
}
function hudFrame() {
  if (GM.mode !== "play") return;
  clockFrame();
  netStripFrame();
  const A = GM.teams[GM.meT || 0],
    IN = GM.ctrl.in || {};
  const m = Math.round(GM.ctrl.meter) + (IN.armed ? 1000 : 0);
  if (m !== lastMeter) {
    lastMeter = m;
    const v = GM.ctrl.meter;
    $$("#bars i").forEach((e, i) =>
      e.classList.toggle("on", i < Math.round(v / 10)),
    );
    $("#meter").classList.toggle("full", v >= 100 && !IN.armed);
    $("#meter").classList.toggle("armed", IN.armed);
    $("#meterLbl").textContent = IN.armed
      ? CLS[GM.ctrl.ch.cls].sp + " pronta"
      : v >= 100
        ? "Tocca: super"
        : "Super";
    supFrame(v, IN.armed);
  }
  const tc = GM.ball.lastTeam === (GM.meT || 0) ? A.touches : 0;
  $$("#dots i").forEach((d, i) => d.classList.toggle("on", i < tc));
  let l = "Tocca";
  const me = GM.ctrl,
    bb = GM.ball;
  if (GM.state === "serve" && GM.server === me)
    l = GM.toss ? "Colpisci!" : "Lancia";
  else if (GM.state === "rally") {
    if (
      Math.abs(me.x) < 1.8 &&
      bb.lastTeam !== me.t &&
      (bb.x * A.side < 0 || bb.lastTeam === 1 - me.t)
    )
      l = "Muro";
    else if (bb.lastTeam !== me.t) l = "Bagher";
    else if (A.touches === 1) l = "Alzata";
    else l = IN.armed ? "Super!" : "Schiaccia";
  }
  if (IN.hold && IN.hold.L > 0.2) l = "Mira";
  if (
    A.des === GM.ctrl &&
    GM.state === "rally" &&
    forzaIn(GM.ctrl) &&
    GM.ball.x * A.side > -1
  )
    l = "PREMI!";
  if (l !== lastLbl) {
    lastLbl = l;
    $("#actLbl").textContent = l;
  }
  $("#actBtn").classList.toggle("hot", IN.armed || l === "PREMI!");
}
function shieldHTML(p, label, extra = "") {
  return `<div class="pw${extra}"><span class="pl">${label}</span>${cardHTML(p.ch, p.sk, { name: pName(p), team: p.t })}</div>`;
}
function showPop(scorer, assist) {
  const el = $("#pop");
  if (!scorer) {
    el.classList.remove("on");
    return;
  }
  el.innerHTML =
    shieldHTML(scorer, "Punto") +
    (assist ? shieldHTML(assist, "Assist", " sm") : "");
  el.classList.add("on");
  clearTimeout(showPop.h);
  showPop.h = setTimeout(() => el.classList.remove("on"), 1600);
}

/* cronometro (partite a tempo), punto d'oro, allenamento */
let lastClk = "";
function clockFrame() {
  let t,
    low = false;
  if (GM.train) t = GM.train.kind === "tut" ? "Tutorial" : "Allenamento";
  else if (!GM.timed) t = "a " + GM.ptsTo + " punti";
  else if (GM.golden) t = "Punto d'oro";
  else {
    const c = Math.ceil(GM.clock);
    t = Math.floor(c / 60) + ":" + String(c % 60).padStart(2, "0");
    low = c <= 10;
  }
  if (t + low === lastClk) return;
  lastClk = t + low;
  const e = $("#toPts");
  e.textContent = t;
  e.classList.toggle("low", low);
  e.classList.toggle("gold", !!GM.golden);
}

/* tasto super: carica lungo il cerchio, icona del tipo di super */
const SUPICO = {
  forza:
    '<path d="M20 4 9 15" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M14 4h6v6" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7.5" cy="16.5" r="4.5" fill="#111"/><path d="M2 22l3-3M5 22l2-2M2 19l2-2" stroke="#111" stroke-width="1.8" stroke-linecap="round"/>',
  abilita:
    '<path d="M5 21V11a7 7 0 0 1 14 0v10l-2.5-2-2.3 2-2.2-2-2.2 2-2.3-2z" fill="#111"/><circle cx="9.5" cy="11" r="1.6" fill="#fff"/><circle cx="14.5" cy="11" r="1.6" fill="#fff"/>',
  velocita:
    '<path d="M3 5h11" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M14 5c4 0 5 4 5 8v5" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M14.5 15.5 19 21l4.5-5.5" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  versatile:
    '<path d="M3 18a9 9 0 0 1 18 0" fill="none" stroke="#111" stroke-width="2.6"/><path d="M6.5 18a5.5 5.5 0 0 1 11 0" fill="none" stroke="#111" stroke-width="2.6"/><circle cx="12" cy="18" r="2" fill="#111"/>',
  tattica:
    '<circle cx="8" cy="12" r="5" fill="#111"/><circle cx="17" cy="12" r="5" fill="none" stroke="#111" stroke-width="2.2" stroke-dasharray="2.5 2"/>',
};
let supCls = "";
function supFrame(v, armed) {
  const b = $("#supBtn");
  if (!b) return;
  const c = GM.ctrl && GM.ctrl.ch && GM.ctrl.ch.cls;
  if (c && c !== supCls) {
    supCls = c;
    $("#supIco").innerHTML = SUPICO[c] || "";
    b.style.setProperty("--sc", CLS[c].c);
  }
  $("#supArc").style.strokeDasharray = Math.min(100, v) + " 100";
  b.classList.toggle("full", v >= 100);
  b.classList.toggle("armed", !!armed);
  $("#supLbl").textContent = v >= 100 ? CLS[c].sp : Math.floor(v) + "%";
}
