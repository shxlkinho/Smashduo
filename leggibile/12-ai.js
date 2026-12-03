/* ---------- IA ---------- */
function aiThink(p, dt) {
  const tm = GM.teams[p.t],
    b = GM.ball,
    d = dOf(p),
    side = tm.side;
  let tx = p.x,
    tz = p.z;
  if (GM.state === "rally") {
    const others = tm.p.filter((q) => q !== p),
      bp = basePos(tm);
    if (tm.des === p) {
      if (p.react > 0) {
        p.react -= dt;
      } else if (tm.plan === "receive") {
        tx = tm.dp.x + side * 0.25;
        tz = tm.dp.z;
      } else if (tm.plan === "set") {
        tx = tm.dp.x + side * 0.15;
        tz = tm.dp.z;
      } else if (tm.plan === "attack") {
        tx = tm.dp.x + side * 0.3;
        tz = tm.dp.z;
      }
    } else if (tm.plan === "set") {
      tx = side * 3.7;
      tz = clamp(p.z, -2.8, 2.8);
    } else if (tm.plan === "attack") {
      const k = others.indexOf(p);
      tx = side * 3.6;
      tz = clamp(-(tm.des ? tm.des.z : 0) * 0.5 + (k ? 1.6 : -1.6), -3, 3);
    } else if (tm.plan === "receive" && tm.des) {
      const rest = tm.p.filter((q) => q !== tm.des);
      const st = nearest(rest, side * 1.5, 0);
      if (p === st) {
        tx = side * 2;
        tz = clamp(-tm.dp.z * 0.3, -2, 2);
      } else {
        tx = side * 4.6;
        tz = clamp(-tm.dp.z * 0.5, -2.6, 2.6);
      }
    } else {
      const q = bp[p.i] || bp[0];
      tx = q[0];
      tz = q[1] + clamp(b.z * 0.2, -0.8, 0.8);
    }
  } else if (
    GM.state === "serve" &&
    p !== GM.server &&
    GM.teams[GM.serveTeam] !== tm
  ) {
    const q = basePos(tm)[p.i];
    tx = q[0];
    tz = q[1];
  }
  if (GM.state === "rally") {
    const op = GM.teams[1 - p.t];
    if (op.plan === "attack" && op.des && tm.des !== p) {
      const rest = tm.p.filter((q) => q !== tm.des);
      const bl = nearest(rest, side * 0.6, op.des.z);
      if (bl === p) {
        tx = side * 0.6;
        tz = clamp(op.des.z, -3.5, 3.5);
        if (
          op.des.jumping &&
          !p.jumping &&
          Math.abs(p.x) < 1.3 &&
          !p.triedBlock &&
          (!GM.cine || GM.cine.dur - GM.cine.t < 0.3)
        ) {
          p.triedBlock = true;
          if (
            R() <
            (p.t === 1
              ? [0.35, 0.55, 0.75][GM.mode === "play" ? GM.diff : 1]
              : 0.6)
          ) {
            p.block = true;
            jumpP(p);
            setPose(p, "block", 0.6);
          }
        }
      }
    }
    if (op.plan !== "attack") p.triedBlock = false;
  }
  moveTo(p, tx, tz, dt, d.spd);
  if (GM.state === "rally") aiTouch(p);
}
function aiTouch(p) {
  const tm = GM.teams[p.t],
    b = GM.ball;
  if (
    tm.des !== p ||
    p.cool > 0 ||
    p.knock > 0 ||
    p.dive > 0 ||
    b.dead ||
    b.held ||
    !onMySide(p) ||
    (tm.touches >= 3 && b.lastTeam === p.t)
  )
    return;
  const m =
    b.lastTeam === p.t
      ? 1.1
      : b.fx
        ? 0.92
        : b.kind === "spike"
          ? 0.8
          : b.serve
            ? 1.05
            : 1.1;
  const hd = hyp(b.x - p.x, b.z - p.z);
  if (tm.plan === "receive") {
    if (b.vy < 0 && reachOK(p, b, 0.15, 1.9, m)) {
      if (forzaIn(p)) {
        const r = R(),
          ok = p.t === 1 ? [0.2, 0.28, 0.38][GM.diff] : 0.28;
        if (r < ok) {
          doPass(p, 1);
          floatTxt("CANNONATA PARATA!", p, "#3ddc84");
          scoreEv(p, "parata");
        } else if (r < ok + 0.3) popUp(p);
        else knockBack(p);
      } else if (superIn(p)) {
        if (R() < (p.t === 1 ? [0.35, 0.45, 0.58][GM.diff] : 0.45)) {
          doPass(p, 0);
          floatTxt("PARATA!", p, "#3ddc84");
          scoreEv(p, "parata");
        } else deflect(p);
      } else
        doPass(p, b.kind === "spike" && b.q === 2 && R() < 0.45 ? 0 : aiQ(p));
    } else if (
      b.vy < 0 &&
      b.y < 0.8 &&
      hd > p.reach * m &&
      hd < p.reach * 2.1 &&
      !forzaIn(p) &&
      !superIn(p) &&
      !p.noDive &&
      !(p.diveCD > 0)
    ) {
      if (R() < 0.5) doDive(p, R() < 0.35 ? 1 : 0, R() < 0.8);
      else p.noDive = true;
    }
  } else if (tm.plan === "set") {
    if (b.vy < 0 && reachOK(p, b, 0.15, 3)) doSet(p, aiQ(p));
  } else if (tm.plan === "attack") {
    if (!p.jumping) {
      const tc = timeTo(b, 2.35 + p.jump * 0.9),
        tr = Math.sqrt((2 * p.jump) / G);
      if (tc !== null && tc <= tr + 0.04 && hd < 2.3 && b.vy < 1) jumpP(p);
    }
    if (spikeOK(p, b)) doSpike(p, null, aiQ(p));
    else if (!p.jumping && b.vy < 0 && b.y < 2.1 && reachOK(p, b, 0.15, 2.1))
      doFree(p);
  }
}
function moveTo(p, tx, tz, dt, m = 1) {
  const dx = tx - p.x,
    dz = tz - p.z,
    dd = hyp(dx, dz),
    sp = p.spd * m * (p.jumping ? 0.3 : 1);
  let vx = 0,
    vz = 0;
  if (dd > 0.04) {
    const v = Math.min(sp, dd * 7);
    vx = (dx / dd) * v;
    vz = (dz / dd) * v;
  }
  steer(p, vx, vz, dt);
}
function steer(p, vx, vz, dt) {
  const a = Math.min(1, dt * 14);
  p.vx += (vx - p.vx) * a;
  p.vz += (vz - p.vz) * a;
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  const s = GM.teams[p.t].side;
  p.x = s < 0 ? clamp(p.x, -10.5, -0.35) : clamp(p.x, 0.35, 10.5);
  p.z = clamp(p.z, -5.6, 5.6);
  p.run = hyp(p.vx, p.vz);
}
