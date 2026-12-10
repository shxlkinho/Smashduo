/* ============ SUPER RIFATTE (v2.2) ============
   Prima le super erano tiri quasi dritti con una curva di pochi centimetri. Ora la palla segue una traiettoria
   disegnata (punti di controllo + tempo), ben visibile, e resta parabile: chi la tocca la "spegne" e riparte la fisica.
   - Cannonata (Forza): v2.4 dritta, alla velocità della schiacciata massima, addosso a un difensore.
   - Boomerang (Abilità): esce davvero dal campo, larga oltre la riga, poi torna indietro e cade sulla riga.
   - Zig-Zag (Velocità): quattro scarti secchi a destra e sinistra, angoli netti, scintilla a ogni cambio.
   - Radici (Tattica): v2.4 radici per mezzo secondo e una schiacciata di potenza "Buona" nel punto più scoperto.
   - Arcobaleno (Versatile): invariato.
   Tutto usa solo R() seminato al momento del colpo: online resta identico su tutti i telefoni. */
const bez = (a, b, c, d, u) => {
  const v = 1 - u;
  return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d;
};
function pathAt(P, u) {
  if (P.kind === "bez") {
    const [a, b, c, d] = P.pts;
    return {
      x: bez(a.x, b.x, c.x, d.x, u),
      y: bez(a.y, b.y, c.y, d.y, u),
      z: bez(a.z, b.z, c.z, d.z, u),
    };
  }
  if (P.kind === "poly") {
    const L = P.cum[P.cum.length - 1] * u;
    let i = 1;
    while (i < P.cum.length - 1 && P.cum[i] < L) i++;
    const a = P.pts[i - 1],
      b = P.pts[i],
      k = (L - P.cum[i - 1]) / Math.max(1e-6, P.cum[i] - P.cum[i - 1]);
    P.seg = i;
    return {
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
      z: a.z + (b.z - a.z) * k,
    };
  }
  if (P.kind === "spiral") {
    const a = P.a,
      b = P.b,
      x = a.x + (b.x - a.x) * u,
      z = a.z + (b.z - a.z) * u,
      y = a.y + (b.y - a.y) * u;
    const r = P.r * Math.sin(Math.PI * Math.min(1, u * 1.15)),
      th = P.ph + u * P.turns * Math.PI * 2;
    /* la spirale gira attorno alla linea di tiro: offset in alto/basso e di lato */
    return {
      x,
      y: Math.max(BR, y + Math.sin(th) * r * 0.8),
      z: z + Math.cos(th) * r,
    };
  }
  return P.pts[0];
}
const easeOf = (e, u) =>
  e === "slowout"
    ? 1 - Math.pow(1 - u, 1.6)
    : e === "in"
      ? u * u * (1.6 - 0.6 * u)
      : u;
function polyCum(pts) {
  const c = [0];
  for (let i = 1; i < pts.length; i++)
    c.push(
      c[i - 1] +
        hyp(
          pts[i].x - pts[i - 1].x,
          pts[i].y - pts[i - 1].y,
          pts[i].z - pts[i - 1].z,
        ),
    );
  return c;
}
/* costruisce la traiettoria della super: chiamata da doSpike subito dopo launch */
function superPath(p, b, fx, tg) {
  const ty = fx.type,
    s = -GM.teams[p.t].side,
    A = { x: b.x, y: b.y, z: b.z },
    T0 = { x: tg.x, y: 0, z: tg.z };
  /* v2.4: Cannonata dritta come un fuso, alla velocità della schiacciata massima (tutti i passaggi Perfetti).
    Se la linea dritta toccherebbe la rete, il bersaglio si allunga verso il fondo finché passa. */
  if (ty === "forza") {
    const sp = p.pow * 1.25 * (isHuman(p) ? 1 : dOf(p).pow);
    for (let i = 0; i < 12; i++) {
      const k = Math.abs(A.x) / Math.max(0.01, Math.abs(A.x) + Math.abs(T0.x)),
        yNet = A.y * (1 - k);
      if (yNet >= NET_H + BR + 0.12 || Math.abs(T0.x) >= 7.8) break;
      T0.x = s * Math.min(7.8, Math.abs(T0.x) + 0.6);
    }
    tg.x = T0.x;
    fx.tg = { x: T0.x, z: T0.z };
    fx.T = Math.max(0.3, hyp(T0.x - A.x, A.y, T0.z - A.z) / sp);
    fx.path = { kind: "spiral", a: A, b: T0, r: 0, turns: 0, ph: 0 };
    fx.rev = 0;
    fx.fake = T0;
  } else if (ty === "abilita") {
    const zs = tg.z >= 0 ? 1 : -1;
    const T1 = { x: tg.x, y: 0, z: zs * rr(3.55, 3.95) };
    fx.tg = { x: T1.x, z: T1.z };
    fx.path = {
      kind: "bez",
      pts: [
        A,
        { x: A.x + s * 1.8, y: A.y + 1.4, z: A.z + zs * 7.5 },
        { x: T1.x - s * 1.2, y: 3, z: zs * 10.5 },
        T1,
      ],
    };
    fx.T = 1.08;
    fx.rev = 0.5;
    fx.open = 0.6;
    fx.fake = { x: T1.x + s * 1.5, z: zs * 6.6 };
    tg.x = T1.x;
    tg.z = T1.z;
  } else if (ty === "velocita") {
    const pts = [A];
    const z0 = clamp(tg.z, -3.6, 3.6);
    let side = R() < 0.5 ? 1 : -1;
    for (const f of [0.2, 0.4, 0.6, 0.8]) {
      const x = A.x + (tg.x - A.x) * f,
        y = Math.max(1.3, A.y * (1 - Math.pow(f, 2.2)));
      pts.push({ x, y, z: clamp(z0 + side * rr(2.4, 3), -4.6, 4.6) });
      side = -side;
    }
    pts.push(T0);
    fx.path = { kind: "poly", pts, cum: polyCum(pts), seg: 1 };
    fx.T = 0.82;
    fx.rev = 0.62;
    fx.open = 0.8;
    fx.fake = {
      x: tg.x,
      z: Math.abs(tg.z) > 1.2 ? -tg.z : tg.z + (tg.z >= 0 ? -3 : 3),
    };
  }
  /* v2.4: Radici non è più un pallonetto: è una schiacciata normale di potenza "Buona" (vedi doSpike), nessuna traiettoria disegnata */
  if (fx.path) {
    fx.t = 0;
    b.az = 0;
    b.ng = true;
  }
}
/* un passo della palla su traiettoria disegnata. Ritorna true se ha gestito il passo */
function pathStep(b, dt) {
  const f = b.fx,
    P = f.path;
  f.t += dt;
  const u = Math.min(1, f.t / f.T),
    q = pathAt(P, easeOf(f.ease, u)),
    px = b.x,
    sg = P.seg;
  b.vx = (q.x - b.x) / dt;
  b.vy = (q.y - b.y) / dt;
  b.vz = (q.z - b.z) / dt;
  b.x = q.x;
  b.y = q.y;
  b.z = q.z;
  b.rot += (b.spin || 20) * dt * (f.type === "forza" ? 3 : 1);
  if (P.kind === "poly" && P.seg !== sg) {
    SFX.split();
    GM.shake = Math.max(GM.shake, 0.08);
    for (let i = 0; i < 10; i++)
      GM.parts.push({
        x: b.x,
        y: b.y,
        z: b.z,
        vx: rnd(-3, 3),
        vy: rnd(-1, 3),
        vz: rnd(-3, 3),
        life: rnd(0.2, 0.4),
        t: 0,
        col: i % 2 ? "#7fe7ff" : "#ffffff",
        r: rnd(0.06, 0.12),
      });
  }
  if (f.type === "forza" && Math.random() < 0.7)
    GM.parts.push({
      x: b.x,
      y: b.y,
      z: b.z,
      vx: rnd(-0.5, 0.5),
      vy: rnd(0, 1),
      vz: rnd(-0.5, 0.5),
      life: rnd(0.15, 0.3),
      t: 0,
      col: Math.random() < 0.5 ? "#ffd400" : "#ff5a1f",
      r: rnd(0.08, 0.14),
    });
  if (f.type === "abilita" && Math.random() < 0.5)
    GM.parts.push({
      x: b.x,
      y: b.y,
      z: b.z,
      vx: 0,
      vy: 0.3,
      vz: 0,
      life: 0.35,
      t: 0,
      col: "#d6a8ff",
      r: 0.08,
    });
  if (px * b.x < 0) {
    GM.teams[0].touches = GM.teams[1].touches = 0;
  }
  b.trail.push({ x: b.x, y: b.y, z: b.z });
  if (b.trail.length > 16) b.trail.shift();
  /* chi difende va dove "sembra" che vada, poi sul punto vero dopo che la super si rivela */
  const dp = u < (f.rev || 0) ? f.fake : f.tg;
  for (const tm of GM.teams)
    if (tm.plan === "receive" && tm !== GM.teams[b.lastTeam])
      tm.dp = { x: dp.x, z: dp.z };
  GM.stuck = 0;
  if (u >= 1) {
    b.y = BR;
    b.fx = Object.assign({}, f, { path: null });
    land();
  }
  return true;
}
