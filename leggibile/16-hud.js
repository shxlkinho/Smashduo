/* ============ HUD ============ */
const hud = $("#hud"),
  ctr = $("#controls");
let lastLbl = "",
  lastMeter = -1;
$("#bars").innerHTML = "<i></i>".repeat(10);
function shortName(p) {
  return p.ch.n.split(" ")[0];
}
function updHUD(full) {
  const [A, B] = GM.teams;
  $("#scA").textContent = A.score;
  $("#scB").textContent = B.score;
  if (full) {
    $("#nmA").innerHTML = A.p
      .map((q) => `<span style="color:${pcol(q)}">${shortName(q)}</span>`)
      .join(" / ");
    $("#nmB").innerHTML = B.p
      .map((q) => `<span style="color:${pcol(q)}">${shortName(q)}</span>`)
      .join(" / ");
    lastClk = "";
  }
  $("#srvA").classList.toggle("on", GM.serveTeam === 0);
  $("#srvB").classList.toggle("on", GM.serveTeam === 1);
}
function hudFrame() {
  if (GM.mode !== "play") return;
  clockFrame();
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
function shieldHTML(ch, label, extra = "") {
  const cl = CLS[ch.cls];
  return `<div class="pw${extra}"><span class="pl">${label}</span><div class="shield${ch.me ? " me" : ""}"><span class="sh-c" style="background:${cl.c}">${cl.k}</span><canvas class="px"></canvas><span class="sh-n">${ch.n.split(" ")[0]}</span></div></div>`;
}
function showPop(scorer, assist) {
  const el = $("#pop");
  if (!scorer) {
    el.classList.remove("on");
    return;
  }
  el.innerHTML =
    shieldHTML(scorer.ch, "Punto") +
    (assist ? shieldHTML(assist.ch, "Assist", " sm") : "");
  const cs = el.querySelectorAll("canvas");
  const [sp, sf] = sigOf(scorer.ch);
  drawPortrait(cs[0], scorer.ch, scorer.sk, null, sp, sf);
  if (assist) {
    const [ap, af] = sigOf(assist.ch);
    drawPortrait(cs[1], assist.ch, assist.sk, null, ap, af);
  }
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
