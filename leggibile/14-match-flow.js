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
    // v1.8: durante la super la direzione è bloccata (scelta al momento dell'attivazione)
    if (op.plan === "receive" && c.tg && c.t < 0.45)
      op.dp = { x: c.tg.x, z: c.tg.z };
    if (c.t >= c.dur) {
      GM.cine = null;
      GM.cineGo = true;
      GM.cineTg = c.tg;
      doSpike(p, null, c.q);
      GM.cineGo = false;
      GM.cineTg = null;
      if (p.in) p.in.press = false;
    }
  }
  GM.timer += dt;
  if (
    GM.timed &&
    !GM.golden &&
    !GM.over &&
    (GM.state === "rally" || GM.state === "serve") &&
    !GM.cine
  ) {
    const c0 = GM.clock;
    GM.clock = Math.max(0, c0 - dt);
    if (GM.clock < 10 && Math.ceil(GM.clock) !== Math.ceil(c0)) SFX.tick();
    if (c0 > 30 && GM.clock <= 30)
      floatTxt("Ultimi 30 secondi", null, "#ffd400");
    if (GM.clock <= 0 && GM.state === "serve") timeUp();
  }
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
      } else if (p.root > 0) {
        p.root -= dt;
        steer(p, 0, 0, dt);
      } else if (
        GM.state === "point" ||
        GM.state === "end" ||
        GM.state === "count"
      )
        steer(p, 0, 0, dt);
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
        if (GM.state === "count" && p === GM.server) p.pose = "idle";
        else if (GM.state === "point" || GM.state === "end")
          p.pose = GM.lastWin === p.t ? "cheer" : "sad";
        else p.pose = p.jumping ? "jump" : p.run > 0.6 ? "run" : "idle";
      }
    }
  if (GM.state === "count") {
    placeHeld();
    const c0 = GM.cd0 || CD_T0;
    if (GM.timer >= c0) {
      const k = Math.floor((GM.timer - c0) / 0.75);
      if (k !== GM.cdK && k <= 3) {
        GM.cdK = k;
        SFX.beep(k === 3);
        bigTxt(
          k < 3 ? String(3 - k) : "VIA!",
          k < 3 ? "#ffd400" : "#3ddc84",
          k < 3 ? 0.75 : 0.9,
        );
        vib(k < 3 ? 15 : 40);
      }
    }
    if (GM.timer >= c0 + 2.6) {
      GM.state = "serve";
      GM.timer = 0;
      GM.bounceT = 0;
    }
  } else if (GM.state === "serve") {
    const s = GM.server;
    if (!GM.toss && s.pose !== "toss" && GM.bounceT < BOUNCE_T) {
      const n0 = Math.floor((GM.bounceT + 0.3) / 0.6);
      GM.bounceT += dt;
      if (
        Math.floor((GM.bounceT + 0.3) / 0.6) !== n0 &&
        GM.bounceT < BOUNCE_T
      ) {
        SFX.dribble();
        if (GM.court.sand) puff(GM.ball.x, GM.ball.z, 4, "#fff1cc", 0.8);
      }
    } else GM.bounceT = BOUNCE_T;
    if (GM.train && !isHuman(s) && trainHold()) {
      GM.timer = 0;
      GM.bounceT = 0;
    }
    if (!isHuman(s)) {
      if (GM.timer > 1.35 && s.pose !== "toss" && s.lock <= 0)
        setPose(s, "toss", 0.5);
      if (GM.timer > 1.8) doServe(null);
    }
    if (GM.state === "serve") placeHeld();
  } else if (GM.state === "rally" && !GM.cine) updBall(dt);
  if (GM.decoy) {
    if (GM.state !== "rally" || !b.fx) decoyPoof();
    else updDecoy(dt);
  }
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
  if (!dead && !b.dead && b.fx && b.fx.path && pathStep(b, dt)) return;
  if (!b.ng) b.vy -= G * dt;
  if (b.fx) {
    const f = b.fx;
    f.t += dt;
    if (f.sw && !f.done && f.t > f.T * f.sw) {
      f.done = 1;
      if (f.go) {
        const Tr = Math.max(0.15, f.T - f.t);
        b.vx = (f.alt.x - b.x) / Tr;
        b.vz = (f.alt.z - b.z) / Tr;
        f.tg = f.alt;
        SFX.split();
        const op = GM.teams[b.x < 0 ? 0 : 1];
        if (op.des) op.des.react = Math.max(op.des.react, 0.14);
      }
    }
    if (f.type === "velocita" && f.zz < 2 && f.t > f.T * (f.zz ? 0.66 : 0.33)) {
      f.zz++;
      f.az = -f.az;
      const Tr = Math.max(0.12, f.T - f.t);
      launch(b, { x: f.tg.x, y: 0, z: f.tg.z }, Tr, f.az);
      SFX.split();
      for (let i = 0; i < 8; i++)
        GM.parts.push({
          x: b.x,
          y: b.y,
          z: b.z,
          vx: rnd(-2, 2),
          vy: rnd(-1, 2),
          vz: rnd(-2, 2),
          life: rnd(0.2, 0.4),
          t: 0,
          col: "#7fe7ff",
          r: rnd(0.06, 0.12),
        });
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
  /* v1.7: la palla fuori non finisce sul pubblico: rimbalza sulle transenne davanti agli spalti */
  if (b.z < -5.5) {
    b.z = -5.5;
    if (b.vz < 0) b.vz *= -0.35;
    b.vx *= 0.6;
  }
  if (b.z > 7.6) {
    b.z = 7.6;
    if (b.vz > 0) b.vz *= -0.35;
  }
  if (Math.abs(b.x) > 13) {
    b.x = Math.sign(b.x) * 13;
    if (b.vx * b.x > 0) b.vx *= -0.35;
  }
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
          b.fx && b.fx.type === "versatile" && !b.fx.done && b.fx.alt
            ? {
                x: (b.fx.tg.x + b.fx.alt.x) / 2,
                z: (b.fx.tg.z + b.fx.alt.z) / 2,
              }
            : b.fx && b.fx.fool && GM.decoy && tm !== GM.teams[b.lastTeam]
              ? GM.decoy.tg
              : b.fx && b.fx.type === "velocita" && b.fx.t > b.fx.T * 0.5
                ? b.fx.tg
                : b.fx && b.fx.type === "abilita" && b.fx.t < b.fx.T * 0.55
                  ? simulate(Object.assign({}, b, { az: 0 }), 1)
                  : simulate(b, 1);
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
  if (inb && b.kind === "spike" && b.lastTeam === w && b.lastP) {
    GM.spkFx = { x: b.x, z: b.z, t: GM.t, col: pcol(b.lastP), sup: !!b.fx };
    puff(b.x, b.z, 22, pcol(b.lastP), 4.5);
    GM.shake = Math.max(GM.shake, b.fx ? 0.5 : 0.3);
    vib(30);
  }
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
  scorePoint(w, why);
  const mine = w === (GM.meT || 0);
  if (why) bigTxt(why, mine ? "#ffffff" : "#ff3d5a");
  if (
    GM.mode === "play" &&
    b.lastTeam === w &&
    b.lastP &&
    why !== "Rete" &&
    why !== "FUORI!"
  )
    showPop(b.lastP, b.prevP && b.prevP !== b.lastP ? b.prevP : null);
  if (GM.mode === "play" && !GM.train) {
    let over = false;
    if (GM.timed) {
      if (GM.golden || GM.clock <= 0) {
        if (T.score !== O.score) over = true;
        else goldenPoint(0.9);
      }
    } else over = T.score >= GM.ptsTo && T.score - O.score >= 2;
    if (over) gameOver(w);
  }
  if (GM.mode === "play") {
    if (
      !GM.timed &&
      !GM.train &&
      T.score >= GM.ptsTo - 1 &&
      O.score < T.score &&
      !GM.over
    )
      floatTxt("Match point", null, "#ffd400");
    updHUD(true);
  }
}
function gameOver(w) {
  const mine = w === (GM.meT || 0);
  GM.over = true;
  GM.decoy = null;
  if (GM.net && GM.net.spec) bigTxt("FINE", "#ffd400", 2.2, 0.9);
  else
    bigTxt(
      mine ? "VITTORIA!" : "SCONFITTA",
      mine ? "#ffd400" : "#ff3d5a",
      2.2,
      0.9,
    );
  setTimeout(() => (mine ? SFX.win() : SFX.lose()), 500);
}
function goldenPoint(delay = 0) {
  GM.golden = true;
  bigTxt("PUNTO D'ORO", "#ffd400", 1.8, delay);
  floatTxt("Chi segna vince", null, "#ffd400");
  updHUD(true);
}
/* tempo scaduto durante la battuta: vince chi è avanti, in parità si va al punto d'oro */
function timeUp() {
  const [A, B] = GM.teams;
  if (A.score === B.score) {
    goldenPoint();
    return;
  }
  const w = A.score > B.score ? 0 : 1;
  GM.state = "point";
  GM.timer = 0;
  GM.lastWin = w;
  GM.ball.held = false;
  SFX.whistle();
  bigTxt("TEMPO!", "#ffffff", 1);
  gameOver(w);
  updHUD(true);
}
const CD_T0 = 1;
function bigTxt(t, col, d = 1.4, delay = 0) {
  if (!delay) GM.texts = GM.texts.filter((x) => !x.big);
  GM.texts.push({ txt: t, col, t: -delay, d, big: 1 });
}
/* v2.4: in partita restano solo le scritte principali (Perfetto, Buono, Muro). Tutorial e allenamento non cambiano */
const TXT_OK = new Set(["Perfetto!", "Buono", "MURO!", "Muro", "CPU"]),
  TXT_NO = new Set(["Rete!", "Finta!"]);
function floatTxt(t, p, col) {
  if (GM.mode === "play" && !GM.train && (p ? !TXT_OK.has(t) : TXT_NO.has(t)))
    return;
  GM.texts.push({ txt: t, col, t: 0, d: 1, p, x: p ? p.x : 0, z: p ? p.z : 0 });
}

/* ---------- super Gemelli: la palla si sdoppia, una sola è vera ---------- */
function splitBall(b, f) {
  f.done = 1;
  const Tr = Math.max(0.22, f.T - f.t);
  const d = {
    x: b.x,
    y: b.y,
    z: b.z,
    vx: 0,
    vy: 0,
    vz: 0,
    az: 0,
    rot: b.rot,
    spin: -b.spin,
    trail: [],
    q: b.q,
    fx: { type: "tattica", t: 0, T: Tr },
    tg: f.alt,
  };
  launch(d, f.alt, Tr);
  GM.decoy = d;
  SFX.split();
  GM.shake = Math.max(GM.shake, 0.18);
  for (let i = 0; i < 10; i++)
    GM.parts.push({
      x: b.x,
      y: b.y,
      z: b.z,
      vx: rnd(-3, 3),
      vy: rnd(-1, 3),
      vz: rnd(-3, 3),
      life: rnd(0.3, 0.6),
      t: 0,
      col: i % 2 ? "#ffffff" : CLS.tattica.c,
      r: 0.1,
    });
  const op = GM.teams[1 - b.lastTeam];
  if (
    op &&
    op.des &&
    !isHuman(op.des) &&
    R() < [0.85, 0.72, 0.58][GM.mode === "play" ? GM.diff : 1]
  ) {
    f.fool = 1;
    op.dp = { x: f.alt.x, z: f.alt.z };
  }
}
function updDecoy(dt) {
  const d = GM.decoy;
  d.vy -= G * dt;
  d.x += d.vx * dt;
  d.y += d.vy * dt;
  d.z += d.vz * dt;
  d.rot += d.spin * dt;
  d.fx.t += dt;
  d.trail.push({ x: d.x, y: d.y, z: d.z });
  if (d.trail.length > 12) d.trail.shift();
  if (d.y <= BR) decoyPoof(true);
}
function decoyPoof(landed) {
  const d = GM.decoy;
  if (!d) return;
  GM.decoy = null;
  for (let i = 0; i < 12; i++)
    GM.parts.push({
      x: d.x,
      y: Math.max(0.1, d.y),
      z: d.z,
      vx: rnd(-2, 2),
      vy: rnd(0, 3),
      vz: rnd(-2, 2),
      life: rnd(0.3, 0.7),
      t: 0,
      col: i % 3 ? "#d8fbe6" : CLS.tattica.c,
      r: 0.08,
    });
  if (landed && GM.state === "rally") floatTxt("Finta!", null, CLS.tattica.c);
}
/* dove va la palla finta: stessa metà campo, angolo opposto */
function decoyTarget(tg) {
  const s = sgn(tg.x),
    ax = Math.abs(tg.x),
    az = Math.abs(tg.z);
  return {
    x: s * clamp(9.4 - ax, 1.8, 7.4),
    z: clamp(az > 1.4 ? -tg.z : tg.z + (tg.z >= 0 ? -3 : 3), -3.9, 3.9),
    y: 0,
  };
}
