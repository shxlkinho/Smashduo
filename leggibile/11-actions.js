/* ---------- tocchi ---------- */
/* v1.8: la schiacciata ha la forza massima solo se bagher e alzata della squadra sono stati Perfetti (b.chain = 1) */
const CHAIN = [0.78, 0.9, 1];
function registerTouch(p) {
  const tm = GM.teams[p.t],
    b = GM.ball;
  if (b.lastTeam === p.t) {
    tm.touches++;
    b.prevP = b.lastP;
  } else {
    tm.touches = 1;
    GM.teams[1 - p.t].touches = 0;
    b.prevP = null;
    b.chain = 1;
  }
  b.lastTeam = p.t;
  b.lastP = p;
  b.serve = false;
  b.fx = null;
  b.az = 0;
  b.ng = false;
  if (GM.mode === "play") p.meter = Math.min(100, p.meter + 9);
  p.cool = 0.32;
  GM.stuck = 0;
}
function setPose(p, pose, dur = 0.32) {
  p.pose = pose;
  p.poseT = 0;
  p.lock = dur;
}
function afterHit(p, kind, tg, to) {
  const b = GM.ball;
  b.kind = kind;
  const my = GM.teams[p.t],
    op = GM.teams[1 - p.t];
  const crossing = tg.x * my.side < 0;
  if (!crossing && kind === "pass") {
    my.des = to;
    my.plan = "set";
    my.dp = { x: tg.x, z: tg.z };
    to.react = 0.05;
  } else if (!crossing && kind === "set") {
    my.des = to;
    my.plan = "attack";
    my.dp = { x: tg.x, z: tg.z };
    to.react = 0.02;
  } else if (!crossing) {
    my.des = null;
    my.plan = "defend";
  } else {
    my.des = null;
    my.plan = "defend";
    const pr = simulate(b, 1);
    op.plan = "receive";
    op.dp = { x: pr.x, z: pr.z };
    let best = op.p[0],
      bt = 1e9;
    for (const q of op.p) {
      if (q.knock > 0) continue;
      const dd = hyp(q.x - pr.x, q.z - pr.z) / q.spd;
      if (dd < bt) {
        bt = dd;
        best = q;
      }
    }
    op.des = best;
    best.react = dOf(best).react + (b.fx ? 0.3 : 0) + (b.serve ? 0.1 : 0);
    GM.predT = 0;
  }
}
function puff(x, z, n, col, sp = 2) {
  for (let i = 0; i < n; i++)
    GM.parts.push({
      x,
      y: 0.05,
      z,
      vx: rnd(-sp, sp),
      vy: rnd(1, 3.5),
      vz: rnd(-sp, sp),
      life: rnd(0.4, 0.8),
      t: 0,
      col,
      r: rnd(0.05, 0.12),
    });
}
function doServe(aim, q = 1) {
  const srv = GM.server,
    T = GM.teams[srv.t],
    b = GM.ball,
    d = dOf(srv);
  b.held = false;
  GM.toss = null;
  b.x = srv.x - T.side * 0.3;
  b.y = Math.max(b.y, 2.2);
  b.z = srv.z;
  setPose(srv, "serve", 0.35);
  let tg;
  if (aim) tg = aimTarget(srv, aim.ax, aim.ay);
  else if (GM.train && srv.t !== 0) tg = trainServeTarget();
  else {
    tg = { x: -T.side * rr(2.6, 6.9), z: rr(-3.2, 3.2), y: 0 };
    if (!isHuman(srv) && R() < d.serveErr) {
      if (R() < 0.5) tg.x = -T.side * rr(8.6, 9.6);
      else tg.z = sgn(rr(-1, 1)) * rr(4.4, 5.2);
    }
  }
  if (q === 0) {
    tg.x += rr(-1.2, 1.2);
    tg.z += rr(-1, 1);
  }
  tg.y = 0;
  let Tt = [1.8, 1.45, 1.15][q];
  Tt = clearNet(b, tg, Tt, 0.45);
  launch(b, tg, Tt);
  b.q = q;
  b.lastTeam = srv.t;
  b.lastP = srv;
  b.serve = true;
  T.touches = 3;
  GM.teams[1 - srv.t].touches = 0;
  SFX.serve();
  qFb(srv, q);
  GM.state = "rally";
  GM.stuck = 0;
  afterHit(srv, "serve", tg);
  if (srv === GM.ctrl) trEv("serve");
}
function doPass(p, q = 1) {
  const tm = GM.teams[p.t],
    b = GM.ball,
    d = dOf(p),
    spd = hyp(b.vx, b.vy, b.vz),
    hot = b.fx && b.lastTeam !== p.t;
  registerTouch(p);
  const others = tm.p.filter((q) => q !== p && q.knock <= 0);
  const setter = others.length ? nearest(others, tm.side * 1.5, 0) : p;
  let tg = { x: tm.side * 1.5, z: clamp(setter.z * 0.45, -2.2, 2.2), y: 2.2 };
  let e = [1.5, 0.6, 0.15][q] + Math.max(0, spd - 12) * 0.03;
  e *= 1.3 - p.ch.st.tec * 0.09;
  tg.x += rr(-e, e) * 0.7;
  tg.z += rr(-e, e);
  tg.x = tm.side * clamp(Math.abs(tg.x), 0.5, 8);
  if (hot && R() < 0.35)
    tg = { x: tm.side * rr(-3, 11), z: rr(-6.5, 6.5), y: 0 };
  let T = q ? 1.3 : 1.05;
  if (tg.x * tm.side < 0) T = clearNet(b, tg, T, 0.2);
  launch(b, tg, T);
  b.q = q;
  b.chain = (b.chain || 1) * CHAIN[q];
  if (p.pose !== "dive") setPose(p, "bump", 0.35);
  SFX.bump();
  qFb(p, q);
  scoreEv(p, "pass", q);
  afterHit(p, "pass", tg, setter);
  if (p === GM.ctrl) trEv("pass", q);
}
/* v2.4: alzata con direzione. Chi alza può scegliere dove mandarla trascinando il tasto (flick) o con Spazio + W/S:
   su = verso il lato lontano, giù = verso il lato vicino; destra/sinistra = più lontano o più vicino alla rete.
   Senza flick l'alzata va dove si trova l'attaccante, come prima. */
function doSet(p, q = 1, dir = null) {
  const tm = GM.teams[p.t],
    b = GM.ball,
    d = dOf(p),
    passer = b.lastTeam === p.t ? b.lastP : null;
  registerTouch(p);
  const cand = tm.p.filter((q) => q !== p && q.knock <= 0);
  const att = cand.length ? cand.filter((q) => q !== passer)[0] || cand[0] : p;
  /* chi alza non può schiacciare: att è sempre un altro giocatore se c'è */ const e =
    [1, 0.35, 0.08][q];
  let bx = 1.05,
    bz = clamp(att.z, -2.8, 2.8);
  if (dir && dir.L > 0.25) {
    bz = clamp(dir.ay * 3.2, -3, 3);
    bx = clamp(1.05 + dir.ax * tm.side * 0.8, 0.6, 2.2);
  }
  const tg = {
    x: tm.side * clamp(bx + rr(-e, e), 0.4, 8),
    z: bz + rr(-e, e),
    y: 2.95,
  };
  launch(b, tg, 1.05);
  b.q = q;
  b.chain = (b.chain || 1) * CHAIN[q];
  setPose(p, "set", 0.35);
  SFX.set();
  qFb(p, q);
  scoreEv(p, "set", q);
  afterHit(p, "set", tg, att);
  if (p === GM.ctrl) trEv("set", q);
}
function doFree(p) {
  const tm = GM.teams[p.t],
    b = GM.ball;
  registerTouch(p);
  const tg = { x: -tm.side * rr(3.5, 6.5), z: rr(-2.8, 2.8), y: 0 };
  let T = clearNet(b, tg, 1.45, 0.35);
  launch(b, tg, T);
  setPose(p, "set", 0.35);
  SFX.set();
  afterHit(p, "free", tg);
}
function doShot(p, aim, q = 1) {
  const tm = GM.teams[p.t],
    b = GM.ball;
  registerTouch(p);
  const tg = aim ? aimTarget(p, aim.ax, aim.ay) : aiTarget(p);
  const dist = hyp(tg.x - b.x, tg.y - b.y, tg.z - b.z);
  let T = clearNet(b, tg, dist / (7 + q * 3), 0.3);
  launch(b, tg, T);
  b.q = q;
  setPose(p, "spike", 0.3);
  SFX.serve();
  qFb(p, q);
  afterHit(p, "shot", tg);
}
function doSpike(p, aim, q = 1) {
  const tm = GM.teams[p.t],
    b = GM.ball,
    d = dOf(p);
  const sup = GM.mode === "play" && (GM.cineGo || wantSuper(p));
  if (sup && !GM.cineGo) {
    startCine(p, aim, q, d);
    return;
  }
  registerTouch(p);
  let tg;
  if (aim) tg = aimTarget(p, aim.ax, aim.ay);
  else if (GM.cineTg) tg = { ...GM.cineTg };
  else {
    tg = aiTarget(p);
    const e = isHuman(p) ? p.err * 0.5 : d.err * (1 + (6 - p.ch.st.tec) * 0.12);
    tg.x += rr(-e, e);
    tg.z += rr(-e, e);
  }
  tg.y = 0;
  const chain = b.chain == null ? 1 : b.chain;
  let speed = p.pow * [0.6, 0.9, 1.25][q] * (isHuman(p) ? 1 : d.pow) * chain,
    fx = null;
  if (q === 0) {
    tg.x += rr(-1, 1);
    tg.z += rr(-1, 1);
  }
  if (sup) {
    p.meter = 0;
    if (isHuman(p)) p.in.armed = false;
    const ty = p.ch.cls;
    fx = { type: ty, t: 0, tg: { x: tg.x, z: tg.z } };
    if (p === GM.ctrl && GM.ms) GM.ms.sup++;
    if (ty === "velocita") speed *= 1.33;
    if (ty === "abilita") speed *= 1.2;
    if (ty === "versatile") {
      speed *= 1.18;
      fx.sw = 0.6;
      fx.go = R() < 0.6;
    }
    if (ty === "tattica") {
      /* v2.4: schiacciata di potenza Buona, radici di mezzo secondo */ speed =
        p.pow * 0.9 * (isHuman(p) ? 1 : d.pow);
      rootOpp(p.t, 0.5);
    }
    GM.shake = 0.4;
  }
  const dist = hyp(tg.x - b.x, tg.y - b.y, tg.z - b.z);
  let T = clearNet(b, tg, dist / speed, 0.32);
  launch(b, tg, T);
  b.fx = fx;
  b.q = q;
  qFb(p, q);
  if (fx) {
    fx.T = T;
    if (fx.sw) fx.alt = rainbowAlt(tg);
    /* v2.2: Cannonata, Boomerang, Zig-Zag e Radici seguono una traiettoria disegnata (11b-superpaths.js) */
    if (fx.type !== "versatile") superPath(p, b, fx, tg);
  }
  setPose(p, "spike", 0.3);
  SFX.spike();
  vib(25);
  GM.shake = Math.max(GM.shake, 0.14);
  afterHit(p, "spike", tg);
  if (p === GM.ctrl) trEv(sup ? "super" : aim ? "aim" : "spike", q);
}
/* la super è di ogni personaggio: si carica toccando la palla e facendo punti, e si usa solo se si vuole */
function wantSuper(p) {
  if (p.meter < 100) return false;
  if (isHuman(p)) return p.in.armed;
  const my = GM.teams[p.t],
    op = GM.teams[1 - p.t];
  return R() < (lateGame() ? 0.8 : 0.45);
}
/* super: parte la scena (schermo scuro, primo piano, salto con aura) mentre gli altri si muovono */
function startCine(p, aim, q, d) {
  const tm = GM.teams[p.t],
    op = GM.teams[1 - p.t];
  let tg;
  if (aim) tg = aimTarget(p, aim.ax, aim.ay);
  else tg = superTarget(p);
  tg.y = 0;
  if (p.ch.cls === "forza") {
    const v = cannonVictim(op, tg);
    if (v) {
      tg = { x: v.x + rr(-0.25, 0.25), z: v.z + rr(-0.25, 0.25), y: 0 };
      GM.cannonV = v;
    }
  }
  GM.cine = {
    p,
    aim,
    q,
    t: 0,
    dur: GM.net ? 1.6 : p.t === 0 ? 1.25 : 1.8,
    y1: Math.max(p.y, 0.9) + 0.85,
    tg,
  };
  const zone =
    p.ch.cls === "forza"
      ? { x: tg.x, z: tg.z }
      : { x: tg.x + rr(-1.5, 1.5), z: clamp(tg.z + rr(-1.5, 1.5), -4, 4) };
  GM.cine.zone = zone;
  op.plan = "receive";
  op.dp = { x: zone.x, z: zone.z };
  let best = null,
    bt = 1e9;
  for (const o of op.p) {
    if (o.knock > 0) continue;
    const dd = hyp(o.x - zone.x, o.z - zone.z) / o.spd;
    if (dd < bt) {
      bt = dd;
      best = o;
    }
  }
  if (best) {
    op.des = best;
    best.react = 0.35;
  }
  for (const o of op.p) o.triedBlock = false;
  tm.des = p;
  tm.plan = "attack";
  if (typeof showPop === "function") showPop(null);
  SFX.super();
  vib(60);
  GM.shake = 0.15;
}
/* super: mira dove i difensori sono più lontani, vicino a righe e angoli */
function superTarget(p) {
  const op = GM.teams[1 - p.t],
    s = -GM.teams[p.t].side;
  let best = null,
    bs = -1;
  for (const x of [2.6, 5, 7.6])
    for (const z of [-3.7, -1.8, 0, 1.8, 3.7]) {
      const tx = s * x;
      let dm = 1e9;
      for (const o of op.p) dm = Math.min(dm, hyp(o.x - tx, o.z - z));
      const sc =
        dm + (Math.abs(z) > 3 ? 0.6 : 0) + (x > 7 ? 0.5 : 0) + R() * 0.8;
      if (sc > bs) {
        bs = sc;
        best = { x: tx, z };
      }
    }
  const e = isHuman(p) ? 0.2 : 0.45;
  return {
    x: best.x + rr(-e, e),
    z: clamp(best.z + rr(-e, e), -4.1, 4.1),
    y: 0,
  };
}
/* ricevere una super è difficile: serve un tocco perfetto, altrimenti la palla schizza via (punto per chi attacca) */
function superIn(p) {
  const b = GM.ball;
  return !!(b.fx && b.lastTeam !== p.t && b.fx.type !== "forza");
}
/* Arcobaleno: secondo punto possibile, sempre nella stessa metà campo e raggiungibile (2,6-3,4 m di lato) */
function rainbowAlt(tg) {
  const s = sgn(tg.x);
  return {
    x: s * clamp(Math.abs(tg.x) + rr(-1.2, 1.2), 1.6, 7.6),
    z: clamp(tg.z + (tg.z > 0 ? -1 : 1) * rr(3.8, 4.6), -3.9, 3.9),
  };
}
function deflect(p, txt = "Respinta!") {
  const b = GM.ball,
    tm = GM.teams[p.t];
  registerTouch(p);
  tm.touches = 3;
  b.fx = null;
  b.vx = tm.side * rr(2.5, 6);
  b.vy = rr(3, 6.5);
  b.vz = sgn(rr(-1, 1)) * rr(2.5, 7);
  b.q = 0;
  b.kind = "deflect";
  floatTxt(txt, p, "#ff8a8a");
  SFX.set();
  GM.shake = 0.2;
  tm.plan = "defend";
  tm.des = null;
  setPose(p, "bump", 0.4);
}
/* parare una super: bagher buono = salvata (palla alta per i compagni), perfetto = rimandata bene; scarso = respinta */
function superRecv(p, q) {
  if (q >= 1) {
    doPass(p, q === 2 ? 1 : 0);
    floatTxt(q === 2 ? "PARATA PERFETTA!" : "PARATA!", p, "#3ddc84");
    scoreEv(p, "parata");
    return;
  }
  deflect(p, "Troppo forte!");
}
function jumpP(p) {
  if (p.jumping) return;
  p.jumping = true;
  p.vy = Math.sqrt(2 * G * p.jump);
  SFX.jump();
  if (GM.court.sand) puff(p.x, p.z, 5, "#fff1cc", 1.2);
}
function doDive(p, q, hit = true) {
  const b = GM.ball,
    hd = Math.max(0.1, hyp(b.x - p.x, b.z - p.z));
  p.dive = 0.95;
  p.diveCD = 2.4;
  p.vx = ((b.x - p.x) / hd) * 6.5;
  p.vz = ((b.z - p.z) / hd) * 6.5;
  setPose(p, "dive", 1);
  if (GM.court.sand) puff(p.x, p.z, 8, "#fff1cc", 1.5);
  if (!hit) {
    floatTxt("Mancato!", p, "#ff8a8a");
    SFX.jump();
    return;
  }
  if (p === GM.ctrl && GM.mode === "play" && GM.ms) GM.ms.dive++;
  floatTxt("Tuffo!", p, "#fff");
  if (p === GM.ctrl) trEv("dive");
  scoreEv(p, "dive");
  doPass(p, q);
}
function blockHit(p, q) {
  if (GM.ball.fx && !(q === 2 && R() < 0.45)) {
    const b = GM.ball,
      s = GM.teams[p.t].side;
    p.block = false;
    registerTouch(p);
    b.fx = null;
    b.x = s * 0.45;
    b.vx = s * rr(1, 3);
    b.vy = rr(3.5, 5.5);
    b.vz = sgn(rr(-1, 1)) * rr(5.5, 8);
    b.q = 0;
    b.lastTeam = p.t;
    GM.teams[p.t].touches = 3;
    floatTxt("Mani fuori!", p, "#ff8a1f");
    SFX.set();
    GM.teams[p.t].plan = "defend";
    GM.teams[p.t].des = null;
    return;
  }
  if (p === GM.ctrl && isHuman(p) && GM.ms) GM.ms.blk++;
  const b = GM.ball,
    tm = GM.teams[p.t],
    s = tm.side;
  p.block = false;
  registerTouch(p);
  b.prevP = null;
  if (q === 2) {
    b.x = -s * 0.45;
    b.vx = -s * rr(2.2, 7.5);
    b.vy = rr(-4, 1.8);
    b.vz = rr(-4.2, 4.2);
    b.kind = "block";
    b.q = 2;
    floatTxt("MURO!", p, "#ff3d3d");
    scoreEv(p, "muro");
    SFX.spike();
    GM.shake = 0.25;
    afterHit(p, "block", { x: -s * 3, z: b.z, y: 0 });
  } else if (R() < 0.16) {
    b.x = s * 0.45;
    b.vx = s * rr(1, 3);
    b.vy = rr(3.5, 5.5);
    b.vz = sgn(rr(-1, 1)) * rr(5.5, 8);
    b.q = 0;
    b.lastTeam = p.t;
    tm.touches = 3;
    floatTxt("Mani fuori!", p, "#ff8a1f");
    SFX.set();
    tm.plan = "defend";
    tm.des = null;
  } else {
    b.x = s * 0.45;
    b.vx = s * rr(0.8, 4.4);
    b.vy = rr(2.6, 6);
    b.vz = rr(-3.2, 3.2);
    b.q = q;
    /* v2.1: regola del beach volley, il muro toccato vale come primo tocco */ tm.touches = 1;
    b.lastTeam = p.t;
    b.lastP = p;
    b.kind = "blocktouch";
    floatTxt("Muro", p, "#4a9bff");
    scoreEv(p, "tocco");
    SFX.set();
    const pr = simulate(b, 1);
    tm.plan = "set";
    tm.dp = { x: pr.x, z: pr.z };
    const oth = tm.p.filter((x) => x !== p);
    tm.des = oth.length ? nearest(oth, pr.x, pr.z) : p;
    tm.des.react = 0.1;
  }
}
/* v2.0 Cannonata: sceglie il difensore più vicino al punto mirato (o al punto migliore) */
function cannonVictim(op, tg) {
  let v = null,
    bd = 1e9;
  for (const o of op.p) {
    if (o.knock > 0) continue;
    const d = hyp(o.x - tg.x, o.z - tg.z);
    if (d < bd) {
      bd = d;
      v = o;
    }
  }
  return v;
}
/* v2.0 Radici: gli avversari restano bloccati sul posto per un attimo (possono ancora colpire la palla se arriva lì) */
function rootOpp(t, sec) {
  for (const o of GM.teams[1 - t].p) {
    o.root = sec;
    puff(o.x, o.z, 10, "#3ddc84", 1.4);
  }
}
/* v2.0 Cannonata presa con un bagher buono: la palla schizza in alto nel tuo campo e i compagni possono salvarla */
function popUp(p) {
  const b = GM.ball,
    tm = GM.teams[p.t];
  registerTouch(p);
  b.fx = null;
  b.vx = tm.side * rr(0.6, 1.6);
  b.vy = rr(7.5, 9);
  b.vz = rr(-1.2, 1.2);
  b.q = 0;
  b.kind = "pass";
  b.lastTeam = p.t;
  floatTxt("RESPINTA ALTA!", p, "#ffd400");
  SFX.set();
  GM.shake = 0.25;
  setPose(p, "bump", 0.4);
  tm.plan = "set";
  const o = tm.p.filter((q) => q !== p && q.knock <= 0);
  tm.des = o.length ? nearest(o, b.x + b.vx * 1.6, b.z) : p;
}
function knockBack(p) {
  const b = GM.ball,
    tm = GM.teams[p.t];
  p.knock = 0.9;
  p.vx = sgn(b.vx || tm.side) * 7;
  p.vz = clamp(b.vz * 0.3, -3, 3);
  setPose(p, "knock", 0.9);
  tm.des = null;
  floatTxt("KO!", p, "#ff3d5a");
  SFX.net();
  GM.shake = 0.3;
  vib(40);
}
/* quanto lontano si arriva senza tuffo: su una schiacciata devi essere quasi sotto la palla */
function recvM(p, b, tt) {
  if (tt !== "receive") return 1.6;
  if (b.fx) return 0.92;
  return b.kind === "spike" ? 0.72 : b.serve ? 1.05 : 1.4;
}
/* v2.2: una super su traiettoria disegnata si può toccare solo nell'ultimo tratto (fx.open), non a metà degli scarti */
function reachOK(p, b, h0, h1, m = 1) {
  if (
    b.fx &&
    b.fx.path &&
    b.lastTeam !== p.t &&
    b.fx.t < b.fx.T * (b.fx.open || 0)
  )
    return false;
  return (
    hyp(b.x - p.x, b.z - p.z) < p.reach * m &&
    b.y >= h0 + p.y &&
    b.y <= h1 + p.y
  );
}
function spikeOK(p, b, m = 1) {
  return (
    p.jumping &&
    hyp(b.x - p.x, b.z - p.z) < p.reach * 1.15 * m &&
    b.y >= p.y + 1.6 &&
    b.y <= p.y + 3.1
  );
}
function onMySide(p) {
  return GM.ball.x * GM.teams[p.t].side > -0.15;
}
const forzaIn = (p) => {
  const b = GM.ball;
  return b.fx && b.fx.type === "forza" && b.lastTeam !== p.t;
};
