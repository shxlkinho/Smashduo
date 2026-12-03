/* ============ STATO DI GIOCO ============ */
const GM = {
  mode: "none",
  teams: null,
  ball: null,
  state: "",
  t: 0,
  timer: 0,
  court: CTM.lido,
  cam: null,
  bg: null,
  back: 0,
  ptsTo: 11,
  diff: 1,
  parts: [],
  texts: [],
  shake: 0,
  ctrl: null,
  paused: false,
  serveTeam: 0,
  server: null,
  pending: null,
  hold: null,
  predT: 0,
  stuck: 0,
  ranked: false,
  ms: null,
  pressT: -9,
  n: 2,
};
window.__gm = GM;
const INP = { jx: 0, jy: 0, kx: 0, ky: 0 };
/* input grezzo dal DOM: viene consumato una volta per passo logico da inputStep() */
const RAW = { press: 0, rel: null, hold: null, arm: 0 };
function stats(ch) {
  const s = ch.st;
  return {
    spd: 4.8 + s.vel * 0.45,
    jump: 0.6 + s.sal * 0.12,
    pow: 10 + s.pot * 1.5,
    reach: 1.2 + s.tec * 0.1,
    err: (6 - s.tec) * 0.12,
  };
}
function mkPlayer(t, i, ch, skn) {
  return Object.assign(
    {
      t,
      i,
      ch,
      sk: skn,
      x: 0,
      z: 0,
      y: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      jumping: false,
      face: 1,
      pose: "idle",
      poseT: 0,
      lock: 0,
      react: 0,
      cool: 0,
      run: 0,
      knock: 0,
      dive: 0,
      block: false,
      spk: false,
      meter: 0,
    },
    stats(ch),
  );
}
function mkTeam(side, chars, skins, t) {
  return {
    side,
    score: 0,
    touches: 0,
    meter: 0,
    des: null,
    plan: null,
    dp: { x: 0, z: 0 },
    nextSrv: 0,
    p: chars.map((ch, i) => mkPlayer(t, i, ch, skins[i])),
  };
}
const isHuman = (p) => GM.mode === "play" && !AUTO && !!p.in;
const newIn = (assist = S.set.assist) => ({
  assist,
  jx: 0,
  jy: 0,
  hold: null,
  press: false,
  rel: false,
  pressT: -9,
  pending: null,
  lastAim: null,
  pbuf: null,
  armed: false,
});
/* chi è umano: offline il primo della squadra 0; online i posti dei giocatori veri (GM.net.human, posti 0-3) */
function setHumans() {
  const N = GM.net,
    live = N && !N.spec;
  GM.meT = live ? N.meS >> 1 : 0;
  VFLIP = !!(live && GM.meT === 1);
  GM.meI = live ? N.meS & 1 : 0;
  for (const t of GM.teams) for (const p of t.p) p.in = null;
  if (GM.mode !== "play") return;
  if (N)
    GM.teams.forEach((t, ti) =>
      t.p.forEach((p, i) => {
        const s = ti * 2 + i;
        if (N.human[s]) p.in = newIn(N.assist[s]);
      }),
    );
  else GM.teams[0].p[0].in = newIn(S.set.assist);
  GM.ctrl = GM.teams[GM.meT].p[GM.meI];
}
const dOf = (p) =>
  GM.mode !== "play"
    ? DIFF[1]
    : p.t === 0
      ? DIFF[Math.max(1, GM.diff)]
      : DIFF[GM.diff];
function newMatch(
  mode,
  chars,
  skins,
  court,
  pts,
  diff,
  n = 2,
  ranked = false,
  seed = newSeed(),
) {
  GM.net = GM.netPending || null;
  GM.netPending = null;
  seedRNG(seed);
  GM.seed = seed;
  GM.tick = 0;
  GM.t = 0;
  GM.cin = { jx: 0, jy: 0 };
  GM.rec =
    mode === "play"
      ? {
          seed,
          args: [
            mode,
            chars.map((c) => (c.me ? "me" : c.id)),
            skins.map((k) => k.id),
            court.id,
            pts,
            diff,
            n,
            ranked,
          ],
          assist: S.set.assist,
          log: [],
        }
      : null;
  GM.train = GM.trainPending || null;
  GM.trainPending = null;
  GM.mode = mode;
  GM.court = court;
  GM.ptsTo = pts || 99;
  GM.timed = mode === "play" && !pts;
  GM.clock = MATCH_SECS;
  GM.golden = false;
  GM.decoy = null;
  GM.spkFx = null;
  GM.cdK = -1;
  GM.diff = diff;
  GM.n = n;
  GM.ranked = ranked;
  GM.teams = [
    mkTeam(-1, chars.slice(0, n), skins.slice(0, n), 0),
    mkTeam(1, chars.slice(n, 2 * n), skins.slice(n, 2 * n), 1),
  ];
  GM.ball = {
    x: 0,
    y: 1,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    az: 0,
    rot: 0,
    spin: 0,
    held: true,
    dead: false,
    fx: null,
    trail: [],
    lastTeam: -1,
    lastP: null,
    prevP: null,
    serve: true,
  };
  GM.parts = [];
  GM.texts = [];
  GM.lastLand = null;
  GM.ms = { pts: 0, aces: 0, spk: 0, sup: 0, perf: 0, blk: 0, dive: 0 };
  GM.serveTeam = mode === "play" ? 0 : R() < 0.5 ? 0 : 1;
  GM.paused = false;
  setHumans();
  GM.over = false;
  buildBG();
  resetRally();
  if (mode === "play" && !GM.train) {
    GM.state = "count";
    GM.timer = 0;
  }
  GM.cd0 = GM.net ? 7.2 : 1;
  /* online: VS (3,2 s) + scelta del campo (3,6 s) prima del 3-2-1 */ {
    const fd = document.getElementById("feed");
    if (fd) fd.innerHTML = "";
  }
  if (mode === "play") updHUD(true);
}
const MATCH_SECS = 180;
/* verso fine partita: a tempo negli ultimi 35 secondi o al punto d'oro, a punti a 2 dal traguardo */
function lateGame() {
  return GM.timed
    ? GM.golden || GM.clock < 35
    : Math.max(GM.teams[0].score, GM.teams[1].score) >= GM.ptsTo - 2;
}
function basePos(tm) {
  const s = tm.side;
  return tm.p.length === 3
    ? [
        [s * 5.6, -2.5],
        [s * 5.6, 2.5],
        [s * 2.8, 0],
      ]
    : [
        [s * 5, -2],
        [s * 5, 2],
      ];
}
function resetRally() {
  if (GM.train) trainServe();
  GM.decoy = null;
  GM.bounceT = 0;
  const st = GM.serveTeam,
    T = GM.teams[st],
    R = GM.teams[1 - st],
    N = T.p.length,
    srv = T.p[T.nextSrv % N],
    b = GM.ball;
  GM.server = srv;
  Object.assign(b, {
    dead: false,
    fx: null,
    trail: [],
    lastTeam: -1,
    lastP: null,
    prevP: null,
    serve: true,
    vx: 0,
    vy: 0,
    vz: 0,
    az: 0,
    held: true,
    landed: false,
    kind: null,
    ng: false,
    q: 1,
  });
  for (const tm of GM.teams) {
    tm.touches = 0;
    tm.des = null;
    tm.plan = null;
    for (const p of tm.p) {
      Object.assign(p, {
        y: 0,
        vy: 0,
        jumping: false,
        pose: "idle",
        lock: 0,
        cool: 0,
        vx: 0,
        vz: 0,
        react: 0,
        knock: 0,
        root: 0,
        dive: 0,
        block: false,
        spk: false,
        noDive: false,
        face: -tm.side,
      });
    }
  }
  srv.x = T.side * 8.9;
  srv.z = rr(-1.6, 1.6);
  T.p
    .filter((q) => q !== srv)
    .forEach((q, k) => {
      q.x = T.side * 2.5;
      q.z = N === 3 ? (k ? 2.2 : -2.2) : -sgn(srv.z) * 1.8;
    });
  basePos(R).forEach(([x, z], k) => {
    R.p[k].x = x;
    R.p[k].z = z;
  });
  GM.state = "serve";
  GM.timer = 0;
  GM.toss = null;
  GM.cine = null;
  GM.stuck = 0;
  for (const t of GM.teams)
    for (const p of t.p)
      if (p.in) {
        p.in.pending = null;
        p.in.pbuf = null;
      }
  GM.ctrl = GM.teams[GM.meT || 0].p[GM.meI || 0];
  placeHeld();
}
function placeHeld() {
  const s = GM.server,
    b = GM.ball,
    side = GM.teams[s.t].side;
  b.x = s.x - side * 0.32;
  b.z = s.z;
  if (GM.toss) {
    const t = GM.t - GM.toss.t;
    b.y = Math.max(0.3, 1.15 + 7 * t - 0.5 * G * t * t);
    return;
  }
  if (GM.state === "serve" && s.pose !== "toss" && GM.bounceT < BOUNCE_T) {
    const ph = (GM.bounceT % 0.6) / 0.6,
      k = 2 * ph - 1;
    b.x = s.x - side * 0.5;
    b.y = BR + (1.1 - BR) * k * k;
    return;
  }
  b.y =
    1.15 +
    (s.pose === "toss"
      ? Math.max(0, ((k) => k * (2 - k))(Math.min(1, s.poseT / 0.45))) * 1.8
      : 0);
}

const BOUNCE_T = 1.2;
