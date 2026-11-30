/* ---------- aggiornamento ---------- */
function update(dt) {
  inputStep();
  GM.tick++;
  GM.t += dt;
  GM.shake = Math.max(0, GM.shake - dt * 1.6);
  const b = GM.ball;
  if (GM.cine) {
    const c = GM.cine,
      p = c.p,
      tm = GM.teams[p.t],
      op = GM.teams[1 - p.t];
    c.t += dt;
    // il personaggio resta sospeso in aria con la palla, tutti gli altri continuano a muoversi
    p.vy = 0;
    p.jumping = true;
    p.y += (c.y1 - p.y) * Math.min(1, dt * 5);
    p.pose = "spike";
    p.poseT = 0;
    p.lock = 0.2;
    b.x = p.x - tm.side * 0.2;
    b.y = p.y + 2.55;
    b.z = p.z;
    b.vx = b.vy = b.vz = 0;
    b.trail.length = 0;
    if (isHuman(p) && p.in.hold && p.in.hold.L > 0.2)
      c.tg = aimTarget(p, p.in.hold.ax, p.in.hold.ay);
    if (op.plan === "receive" && c.tg && c.t < 0.45)
      op.dp = { x: c.tg.x, z: c.tg.z };
    if (c.t >= c.dur) {
      GM.cine = null;
      GM.cineGo = true;
      GM.cineTg = isHuman(p) ? null : c.tg;
      const aim =
        isHuman(p) && p.in.hold && p.in.hold.L > 0.2 ? p.in.hold : c.aim;
      doSpike(p, aim, c.q);
      GM.cineGo = false;
      GM.cineTg = null;
      if (p.in) p.in.press = false;
    }
  }
  GM.timer += dt;
  for (const tm of GM.teams)
    for (const p of tm.p) {
      p.cool = Math.max(0, p.cool - dt);
      p.diveCD = Math.max(0, (p.diveCD || 0) - dt);
      if (GM.cine && p === GM.cine.p) continue;
      if (p.lock > 0) {
        p.lock -= dt;
        p.poseT += dt;
      }
      if (p.dive > 0) {
        p.dive -= dt;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vx *= 0.9;
        p.vz *= 0.9;
        const s = tm.side;
        p.x = s < 0 ? clamp(p.x, -11, -0.35) : clamp(p.x, 0.35, 11);
        p.z = clamp(p.z, -6, 6);
      } else if (p.knock > 0) {
        p.knock -= dt;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vx *= 0.93;
        p.vz *= 0.93;
        const s = tm.side;
        p.x = s < 0 ? clamp(p.x, -11, -0.35) : clamp(p.x, 0.35, 11);
        p.z = clamp(p.z, -6, 6);
      } else if (GM.state === "point" || GM.state === "end") steer(p, 0, 0, dt);
      else if (isHuman(p)) humanThink(p, dt);
      else aiThink(p, dt);
      if (p.jumping) {
        p.vy -= G * dt;
        p.y += p.vy * dt;
        if (p.y <= 0) {
          p.y = 0;
          p.vy = 0;
          p.jumping = false;
          p.block = false;
          p.spk = false;
          if (GM.court.sand) puff(p.x, p.z, 4, "#fff1cc", 1);
        }
      }
      if (p.lock <= 0) {
        if (GM.state === "point" || GM.state === "end")
          p.pose = GM.lastWin === p.t ? "cheer" : "sad";
        else p.pose = p.jumping ? "jump" : p.run > 0.6 ? "run" : "idle";
      }
    }
  if (GM.state === "serve") {
    const s = GM.server;
    if (!isHuman(s)) {
      if (GM.timer > 1.1 && s.pose !== "toss" && s.lock <= 0)
        setPose(s, "toss", 0.5);
      if (GM.timer > 1.55) doServe(null);
    }
    if (GM.state === "serve") placeHeld();
  } else if (GM.state === "rally" && !GM.cine) updBall(dt);
  if (GM.state === "serve" && GM.toss) placeHeld();
  else if (GM.state === "point") {
    if (!b.landed) updBall(dt, true);
    if (GM.timer > 1.9) {
      if (GM.over) {
        GM.state = "end";
        endMatch();
      } else {
        if (
          GM.mode === "demo" &&
          Math.max(GM.teams[0].score, GM.teams[1].score) >= 9
        )
          GM.teams[0].score = GM.teams[1].score = 0;
        resetRally();
      }
    }
  }
  for (const q of GM.parts) {
    q.t += dt;
    q.vy -= 9 * dt;
    q.x += q.vx * dt;
    q.y = Math.max(0, q.y + q.vy * dt);
    q.z += q.vz * dt;
  }
  GM.parts = GM.parts.filter((q) => q.t < q.life);
  for (const x of GM.texts) x.t += dt;
  GM.texts = GM.texts.filter((x) => x.t < x.d);
}
function updBall(dt, dead) {
  const b = GM.ball;
  if (!b.ng) b.vy -= G * dt;
  if (b.fx) {
    const f = b.fx;
    f.t += dt;
    if (f.sw && !f.done && f.t > f.T * f.sw) {
      const Tr = Math.max(0.15, f.T - f.t);
      b.vz = (f.alt - b.z) / Tr;
      f.done = 1;
      const op = GM.teams[b.x < 0 ? 0 : 1];
      if (op.des) op.des.react = Math.max(op.des.react, 0.14);
    }
    if (f.type === "velocita" && b.ng && f.t >= f.t1) {
      const d2 = hyp(f.tg.x - b.x, f.tg.z - b.z, b.y);
      launch(b, f.tg, clamp(d2 / 18, 0.32, 0.55));
      SFX.spike();
      GM.shake = 0.2;
      const op = GM.teams[b.x < 0 ? 0 : 1];
      if (op.des) op.des.react = Math.max(op.des.react, 0.1);
    }
  }
  if (!dead && !b.dead) {
    const rt = b.vx > 0 ? 1 : 0;
    if (b.lastTeam !== rt && Math.abs(b.x) < 0.6)
      for (const q of GM.teams[rt].p) {
        if (
          q.block &&
          q.jumping &&
          Math.abs(b.z - q.z) < 0.9 &&
          b.y > q.y + 1.6 &&
          b.y < q.y + 3.1
        ) {
          blockHit(
            q,
            isHuman(q)
              ? Math.abs(q.vy) < 2.2
                ? 2
                : Math.abs(q.vy) < 4.2
                  ? 1
                  : 0
              : R() < 0.45
                ? 2
                : 1,
          );
          break;
        }
      }
  }
  b.vz += (b.az || 0) * dt;
  const px = b.x;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.z += b.vz * dt;
  b.rot += b.spin * dt;
  if (!dead && px * b.x < 0) {
    if (b.y < NET_H + BR && b.y > -0.1 && Math.abs(b.z) < 4.7 && !b.dead) {
      b.x = sgn(px) * 0.22;
      b.vx = -b.vx * 0.18;
      b.vz *= 0.4;
      b.vy = Math.min(b.vy, 0) * 0.3;
      b.dead = true;
      b.fx = null;
      b.ng = false;
      SFX.net();
      floatTxt("Rete!", null, "#fff");
    } else {
      GM.teams[0].touches = GM.teams[1].touches = 0;
    }
  }
  if (b.fx || hyp(b.vx, b.vy, b.vz) > 3) {
    b.trail.push({ x: b.x, y: b.y, z: b.z });
    if (b.trail.length > 12) b.trail.shift();
  } else if (b.trail.length) b.trail.shift();
  if (GM.state === "rally") {
    GM.predT -= dt;
    GM.stuck += dt;
    for (const tm of GM.teams)
      if (tm.plan === "receive" && GM.predT <= 0 && b.vx * tm.side > 0) {
        const pr =
          b.fx && b.fx.type === "velocita" && b.ng ? b.fx.tg : simulate(b, 1);
        tm.dp = { x: pr.x, z: pr.z };
      }
    if (GM.predT <= 0) GM.predT = 0.1;
    if (GM.stuck > 9) point(b.x < 0 ? 1 : 0, "");
  }
  if (!dead && (Math.abs(b.z) > 11 || Math.abs(b.x) > 17)) b.y = BR;
  if (b.y <= BR) {
    b.y = BR;
    if (dead) {
      b.vy = Math.abs(b.vy) * 0.35;
      b.vx *= 0.6;
      b.vz *= 0.6;
      if (Math.abs(b.vy) < 0.6) {
        b.vy = 0;
        b.vx *= 0.9;
        b.vz *= 0.9;
        b.landed = hyp(b.vx, b.vz) < 0.3;
      }
      return;
    }
    land();
  }
}
function land() {
  const b = GM.ball;
  b.ng = false;
  SFX.land();
  puff(
    b.x,
    b.z,
    GM.court.sand ? 14 : 8,
    GM.court.sand ? "#f3dca6" : "#ffffff",
    2.2,
  );
  const inb = Math.abs(b.x) <= 8 + BR && Math.abs(b.z) <= 4 + BR;
  let w, why;
  if (b.dead) {
    w = 1 - b.lastTeam;
    why = "Rete";
  } else if (inb) {
    const side = b.x < 0 ? 0 : 1;
    w = 1 - side;
    why = b.serve
      ? "ACE!"
      : b.lastTeam !== w
        ? "PUNTO!"
        : b.kind === "spike"
          ? b.fx
            ? "SUPER!"
            : "SCHIACCIATA!"
          : b.kind === "block"
            ? "MURO!"
            : "PUNTO!";
  } else {
    w = b.lastTeam < 0 ? (b.x < 0 ? 1 : 0) : 1 - b.lastTeam;
    why = "FUORI!";
  }
  GM.lastLand = { x: b.x, z: b.z, inb, t: GM.t };
  point(w, why);
}
function point(w, why) {
  const b = GM.ball;
  b.vy = Math.abs(b.vy) * 0.4;
  b.vx *= 0.5;
  b.vz *= 0.5;
  b.y = Math.max(b.y, BR);
  b.landed = false;
  b.ng = false;
  GM.state = "point";
  GM.timer = 0;
  GM.lastWin = w;
  const T = GM.teams[w],
    O = GM.teams[1 - w];
  T.score++;
  if (GM.mode === "play") {
    for (const q of T.p) q.meter = Math.min(100, q.meter + 5);
    if (b.lastTeam === w && b.lastP)
      b.lastP.meter = Math.min(100, b.lastP.meter + 6);
  }
  if (GM.mode === "play" && w === (GM.meT || 0) && GM.ms) {
    GM.ms.pts++;
    if (b.serve && b.lastTeam === w) GM.ms.aces++;
    if (b.kind === "spike" && b.lastTeam === w) GM.ms.spk++;
  }
  if (GM.serveTeam !== w) {
    GM.serveTeam = w;
    T.nextSrv = (T.nextSrv + 1) % T.p.length;
  }
  SFX.whistle();
  setTimeout(() => SFX.cheer(), 120);
  if (why) bigTxt(why, w === 0 ? "#ffffff" : "#ff3d5a");
  if (
    GM.mode === "play" &&
    b.lastTeam === w &&
    b.lastP &&
    why !== "Rete" &&
    why !== "FUORI!"
  )
    showPop(b.lastP, b.prevP && b.prevP !== b.lastP ? b.prevP : null);
  if (GM.mode === "play" && T.score >= GM.ptsTo && T.score - O.score >= 2) {
    GM.over = true;
    bigTxt(
      w === 0 ? "VITTORIA!" : "SCONFITTA",
      w === 0 ? "#ffd400" : "#ff3d5a",
      2.2,
    );
    setTimeout(() => (w === 0 ? SFX.win() : SFX.lose()), 500);
  }
  if (GM.mode === "play") {
    if (T.score >= GM.ptsTo - 1 && O.score < T.score && !GM.over)
      floatTxt("Match point", null, "#ffd400");
    updHUD(true);
  }
}
function bigTxt(t, col, d = 1.4) {
  GM.texts = GM.texts.filter((x) => !x.big);
  GM.texts.push({ txt: t, col, t: 0, d, big: 1 });
}
function floatTxt(t, p, col) {
  GM.texts.push({ txt: t, col, t: 0, d: 1, p, x: p ? p.x : 0, z: p ? p.z : 0 });
}
