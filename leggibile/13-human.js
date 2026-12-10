/* ---------- giocatore umano ---------- */
function humanThink(p, dt) {
  const tm = GM.teams[p.t],
    b = GM.ball,
    I = p.in,
    me = p.t,
    op = 1 - p.t;
  const jx = I.jx,
    jy = I.jy,
    mv = hyp(jx, jy) > 0.12;
  const press = I.press,
    rel = I.rel;
  I.press = I.rel = false;
  if (GM.state === "serve" && p === GM.server) {
    steer(p, 0, mv ? jy * p.spd * 0.6 : 0, dt);
    p.x = tm.side * 8.9;
    if (!GM.toss && press) {
      GM.toss = { t: GM.t };
      setPose(p, "toss", 3);
    }
    if (GM.toss) {
      const tt = GM.t - GM.toss.t;
      if (rel || tt > 1.3) {
        const q =
          Math.abs(tt - 0.64) < 0.09 ? 2 : Math.abs(tt - 0.64) < 0.22 ? 1 : 0;
        const a = I.pending && I.pending.type === "aim" ? I.pending : null;
        I.pending = null;
        doServe(a, tt > 1.3 ? 0 : q);
      }
    } else if (GM.timer > 10) {
      GM.toss = { t: GM.t - 0.64 };
      doServe(null, 0);
    }
    return;
  }
  if (p.dive > 0) return;
  if (mv) steer(p, jx * p.spd, jy * p.spd * 0.9, dt);
  else steer(p, 0, 0, dt);
  if (GM.state !== "rally") return;
  if (press) I.pbuf = { t: GM.t };
  if (I.pbuf && GM.t - I.pbuf.t > 0.5) I.pbuf = null;
  if (p.cool > 0 || b.dead || b.held || p.knock > 0) return;
  const hd = hyp(b.x - p.x, b.z - p.z);
  const aim = I.hold && I.hold.L > 0.2 ? I.hold : I.lastAim || null;
  // muro
  if (
    I.pbuf &&
    !p.jumping &&
    Math.abs(p.x) < 1.8 &&
    (b.x * tm.side < 0 || b.lastTeam === op) &&
    b.lastTeam !== me
  ) {
    I.pbuf = null;
    p.block = true;
    jumpP(p);
    setPose(p, "block", 0.6);
    if (p === GM.ctrl) trEv("block");
    return;
  }
  if (!onMySide(p) || (b.lastTeam === me && tm.touches >= 3)) return;
  /* v1.8: lo stesso giocatore non tocca due volte di fila (chi alza non schiaccia) */
  if (b.lastTeam === me && b.lastP === p && tm.p.length > 1) return;
  const ttype =
    b.lastTeam !== me ? "receive" : tm.touches === 1 ? "set" : "attack";
  if (ttype === "attack") {
    if (I.pbuf && !p.jumping) {
      I.pbuf = null;
      p.spk = true;
      jumpP(p);
    }
    if (p.jumping && p.spk && spikeOK(p, b, 1.5)) {
      const q = Math.abs(p.vy) < 1.8 ? 2 : Math.abs(p.vy) < 3.8 ? 1 : 0;
      p.spk = false;
      tm.des = p;
      doSpike(p, aim, q);
    }
    return;
  }
  if (!I.pbuf && !(forzaIn(p) && GM.t - I.pressT < 0.5)) return;
  if (!I.pbuf) I.pbuf = { t: I.pressT };
  const ideal = ttype === "receive" ? 0.95 : 2.1,
    top = ttype === "receive" ? 2.3 : 3.2,
    rm = recvM(p, b, ttype);
  if (b.vy < 0 && reachOK(p, b, 0.05, top, rm)) {
    if (b.y > ideal + 0.15) return;
    const late = ideal - b.y,
      early = GM.t - I.pbuf.t;
    let q =
      late > 0.5 ? 0 : late > 0.25 ? 1 : early < 0.2 ? 2 : early < 0.38 ? 1 : 0;
    if (hd > p.reach * rm * 0.7) q = Math.max(0, q - 1);
    I.pbuf = null;
    tm.des = p;
    if (ttype === "receive" && forzaIn(p)) {
      if (GM.t - I.pressT < 0.5 && q === 2) {
        doPass(p, 1);
        floatTxt("CANNONATA PARATA!", p, "#3ddc84");
        scoreEv(p, "parata");
      } else if (GM.t - I.pressT < 0.5 && q === 1) popUp(p);
      else knockBack(p);
      return;
    }
    if (ttype === "receive" && superIn(p)) {
      superRecv(p, q);
      return;
    }
    if (ttype === "receive") {
      doPass(p, q);
      return;
    }
    /* v2.4: direzione dell'alzata: trascinamento in corso, oppure un flick appena rilasciato */
    const fl =
      I.hold && I.hold.L > 0.25
        ? I.hold
        : I.pending && I.pending.type === "aim" && GM.t - I.pending.t < 0.7
          ? I.pending
          : null;
    if (fl && I.pending === fl) I.pending = null;
    doSet(p, q, fl);
  } else if (
    ttype === "receive" &&
    b.vy < 0 &&
    b.y < 1.1 &&
    hd > p.reach * rm &&
    hd < p.reach * 2.2 &&
    !(p.diveCD > 0)
  ) {
    const early = GM.t - I.pbuf.t;
    I.pbuf = null;
    tm.des = p;
    if (superIn(p)) {
      const ok =
        (GM.ball.fx.type === "velocita" || GM.ball.fx.type === "abilita") &&
        early < 0.3;
      doDive(p, 0, ok);
      if (ok) {
        floatTxt("PARATA!", p, "#3ddc84");
        scoreEv(p, "parata");
      }
      return;
    }
    doDive(p, hd > p.reach * 1.8 ? 0 : 1, early < 0.32);
  }
}
