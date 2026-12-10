/* ============ RENDER PIXEL ============ */
function drawNet(c, cm) {
  const top = NET_H,
    bot = NET_H - 1,
    zf = -4.5,
    zn = 4.5;
  /* v2.3: ombra della rete sulla sabbia e pali imbottiti */
  {
    const a = P(cm, 0.5, 0, zf),
      b2 = P(cm, 0.5, 0, zn),
      a2 = P(cm, 1.1, 0, zf),
      b3 = P(cm, 1.1, 0, zn);
    c.fillStyle = "rgba(10,12,20,.08)";
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b2.x, b2.y);
    c.lineTo(b3.x, b3.y);
    c.lineTo(a2.x, a2.y);
    c.closePath();
    c.fill();
  }
  for (const z of [zf, zn]) {
    const a = P(cm, 0, 0, z),
      t = P(cm, 0, 1.5, z);
    c.fillStyle = "#1f4fd8";
    c.fillRect(
      Math.round(a.x) - 2 * HDK,
      Math.round(t.y),
      5 * HDK,
      Math.round(a.y - t.y),
    );
    c.fillStyle = "#3d7bff";
    c.fillRect(
      Math.round(a.x) - 2 * HDK,
      Math.round(t.y),
      HDK,
      Math.round(a.y - t.y),
    );
    c.fillStyle = "#0e2a7a";
    c.fillRect(
      Math.round(a.x) + 2 * HDK,
      Math.round(t.y),
      HDK,
      Math.round(a.y - t.y),
    );
    pell(c, a.x + HDK, a.y, 4 * HDK, HDK, "rgba(10,12,20,.35)");
  }
  for (const z of [zf, zn]) {
    const a = P(cm, 0, 0, z),
      t = P(cm, 0, 2.62, z);
    pline(c, a.x, a.y, t.x, t.y, "#1a1d26", HDK);
    pline(c, a.x + HDK, a.y, t.x + HDK, t.y, "#dfe4ee", HDK);
  }
  for (let y = bot; y <= top + 0.01; y += 0.2)
    wline(c, cm, [0, y, zf + 0.2], [0, y, zn - 0.2], "rgba(20,22,30,.55)");
  for (let z = zf + 0.2; z <= zn - 0.2; z += 0.3)
    wline(c, cm, [0, top, z], [0, bot, z], "rgba(20,22,30,.4)");
  wline(c, cm, [0, bot, zf + 0.2], [0, bot, zn - 0.2], "#e8ecf4", HDK);
  wline(c, cm, [0, top, zf + 0.2], [0, top, zn - 0.2], "#ffffff", HDK);
  const a = P(cm, 0, top, zf + 0.2),
    b = P(cm, 0, top, zn - 0.2);
  pline(c, a.x, a.y + HDK, b.x, b.y + HDK, "#c9cfdb", HDK);
  for (const z of [-4, 4]) {
    const p0 = P(cm, 0, top, z),
      p1 = P(cm, 0, top + 0.8, z);
    const n = Math.max(2, Math.round(Math.abs(p1.y - p0.y)));
    for (let i = 0; i < n; i++) {
      c.fillStyle = (i >> 2) % 2 ? "#fff" : "#ff3b2e";
      c.fillRect(
        Math.round(lerp(p0.x, p1.x, i / n)),
        Math.round(lerp(p0.y, p1.y, i / n)),
        HDK,
        1,
      );
    }
  }
}
function ballHidden() {
  return false;
  const f = GM.ball && GM.ball.fx;
  if (!f || f.type !== "abilita") return false;
  const k = f.t / f.T;
  return (
    (k > 0.26 && k < 0.72) || (k > 0.18 && k < 0.8 && Math.sin(GM.t * 40) > 0)
  );
}
/* indizi delle super (v2.0): mirino rosso sul bersaglio della Cannonata, cerchio viola del Boomerang, punto azzurro dello Zig-Zag, i due cerchi dell'Arcobaleno, radici verdi */
function crossMark(c, cm, x, z, col, k) {
  const K = HDK,
    pu = 1 + Math.sin(GM.t * 14) * 0.12;
  pring(c, cm, x, z, 0.55 * pu, col, 32, K);
  pring(c, cm, x, z, 0.25 * pu, col, 16, K);
  c.globalAlpha = clamp(k, 0, 1);
  wline(c, cm, [x - 0.9, 0, z], [x - 0.35, 0, z], col, K);
  wline(c, cm, [x + 0.35, 0, z], [x + 0.9, 0, z], col, K);
  wline(c, cm, [x, 0, z - 0.75], [x, 0, z - 0.3], col, K);
  wline(c, cm, [x, 0, z + 0.3], [x, 0, z + 0.75], col, K);
  c.globalAlpha = 1;
}
function rainbowMark(c, cm, x, z, r) {
  const K = HDK;
  ["#ff3d3d", "#ff8a1f", "#ffd400", "#3ddc84", "#2f7bff", "#b25cff"].forEach(
    (col, i) => pring(c, cm, x, z, r - i * 0.06, col, 28, K),
  );
}
/* v2.4: niente più cerchi e mirini sul punto esatto. Un riquadro rosso indica solo in quale dei 4 quarti
   del campo di chi difende cadrà la super (avanti/dietro, destra/sinistra): chi para deve leggere la palla */
function quadOf(x, z) {
  const sx = sgn(x) || 1,
    bk = Math.abs(x) > 4,
    zs = z >= 0 ? 1 : -1;
  return {
    x0: sx * (bk ? 4 : 0.2),
    x1: sx * (bk ? 8 : 4),
    z0: zs > 0 ? 0 : -4,
    z1: zs > 0 ? 4 : 0,
  };
}
function quadPts(x, z) {
  const q = quadOf(x, z);
  return [
    [q.x0, 0, q.z0],
    [q.x1, 0, q.z0],
    [q.x1, 0, q.z1],
    [q.x0, 0, q.z1],
  ];
}
function quadMark(c, cm, x, z) {
  const pts = quadPts(x, z),
    pu = 0.5 + 0.5 * Math.sin(GM.t * 9);
  c.save();
  c.globalAlpha = 0.18 + 0.16 * pu;
  c.fillStyle = "#ff2a2a";
  poly(c, cm, pts);
  c.fill();
  c.globalAlpha = 0.55 + 0.3 * pu;
  c.strokeStyle = "#ff3d3d";
  c.lineWidth = HDK;
  poly(c, cm, pts);
  c.stroke();
  c.restore();
}
function drawSuperTells(c, cm) {
  const b = GM.ball;
  for (const tm of GM.teams)
    for (const p of tm.p)
      if (p.root > 0) {
        const pu = 0.5 + Math.sin(GM.t * 18) * 0.06;
        pring(c, cm, p.x, p.z, pu, "#3ddc84", 20, HDK);
        pring(c, cm, p.x, p.z, pu * 0.6, "#1f8a4c", 16, HDK);
      }
  const f = b.fx;
  if (!f || !f.tg || GM.state !== "rally" || b.dead) return;
  const done = f.type === "versatile" && f.done;
  quadMark(c, cm, f.tg.x, f.tg.z);
  if (f.type === "versatile" && !done && f.alt) {
    const a = quadOf(f.alt.x, f.alt.z),
      t = quadOf(f.tg.x, f.tg.z);
    if (a.x0 !== t.x0 || a.z0 !== t.z0) quadMark(c, cm, f.alt.x, f.alt.z);
  }
}
function drawBallPx(c, cm, b) {
  const q = P(cm, b.x, b.y, b.z);
  if (q.d < 1.5) return;
  const fx = b.fx,
    K = HDK;
  const qc = b.q === 2 ? "#ff3d3d" : b.q === 1 ? "#3f8cff" : null;
  for (let i = 0; i < b.trail.length; i++) {
    const t = b.trail[i],
      p = P(cm, t.x, t.y, t.z),
      k = i / b.trail.length;
    let col = qc ? qc : "#ffffff";
    if (fx)
      col =
        fx.type === "forza"
          ? i % 2
            ? "#ffd400"
            : "#ff5a1f"
          : fx.type === "velocita"
            ? "#7fe7ff"
            : fx.type === "abilita"
              ? "#b25cff"
              : fx.type === "tattica"
                ? i % 2
                  ? "#3ddc84"
                  : "#ffffff"
                : `hsl(${(i * 40 + GM.t * 500) % 360},95%,60%)`;
    c.globalAlpha = qc || fx ? k : k * 0.7;
    c.fillStyle = col;
    const s = Math.max(1, Math.round(k * 4)) * (K > 1 ? 1 : 1);
    c.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
  }
  c.globalAlpha = 1;
  if (ballHidden()) return;
  const x = Math.round(q.x),
    y = Math.round(q.y),
    fr = ballFrame(Math.floor(GM.t * 14) % 8);
  c.drawImage(fr, x - (fr.width >> 1), y - (fr.height >> 1));
  if (fx) {
    c.fillStyle = CLS[fx.type].c;
    c.fillRect(x - 7, y - 7, 2, 2);
    c.fillRect(x + 5, y + 5, 2, 2);
  }
  if (qc && !b.held) {
    c.save();
    c.globalAlpha = 0.55 + 0.35 * Math.sin(GM.t * 20);
    c.strokeStyle = qc;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, 11 + Math.sin(GM.t * 30), 0, TAU);
    c.stroke();
    c.restore();
  }
}
function drawPlayerPx(c, cm, p) {
  const q = P(cm, p.x, p.y, p.z);
  if (q.d < 1.5) return;
  if (GM.mode === "play" && p.meter >= 100 && !(GM.cine && GM.cine.p === p))
    drawSparkles(c, q, p);
  let [pose, fr] = poseFrame(p);
  if (pose === "block") pose = "set";
  const K = HDK;
  if (pose === "dive") {
    const s = spriteHD(p.ch, p.sk, "bump", 0, p.vx < 0 !== VFLIP);
    c.save();
    c.translate(Math.round(q.x), Math.round(q.y));
    c.rotate(p.vx < 0 !== VFLIP ? -1.25 : 1.25);
    c.drawImage(s, (-SW * K) / 2, -SH * K + K);
    c.restore();
  } else {
    const s = spriteHD(p.ch, p.sk, pose, fr, p.face < 0 !== VFLIP);
    c.drawImage(
      s,
      Math.round(q.x - (SW * K) / 2),
      Math.round(q.y - SH * K + K),
    );
  }
  if (GM.mode === "play" && p === GM.ctrl && !AUTO) {
    const x = Math.round(q.x / HDK),
      y = Math.round(q.y / HDK - SH - 3 + Math.sin(GM.t * 7) * 1.5);
    c.save();
    c.scale(HDK, HDK);
    c.fillStyle = "#14141c";
    c.fillRect(x - 4, y - 1, 9, 1);
    c.fillRect(x - 3, y + 3, 7, 1);
    c.fillStyle = pcol(p);
    c.fillRect(x - 3, y, 7, 1);
    c.fillRect(x - 2, y + 1, 5, 1);
    c.fillRect(x - 1, y + 2, 3, 1);
    c.fillStyle = "#14141c";
    c.fillRect(x, y + 3, 1, 1);
    c.restore();
  }
}
function render() {
  const c = bx,
    cm = GM.camHD || GM.cam,
    K = HDK;
  if (!GM.teams || !GM.bg) return;
  c.imageSmoothingEnabled = false;
  let sx = 0,
    sy = 0;
  if (GM.shake > 0) {
    sx = Math.round(rnd(-1, 1) * GM.shake * 6) * K;
    sy = Math.round(rnd(-1, 1) * GM.shake * 4) * K;
  }
  c.setTransform(1, 0, 0, 1, sx, sy);
  c.drawImage(GM.bg, 0, 0, LW * K, LH * K);
  if (typeof courtAnim === "function") courtAnim(c, K);
  if (typeof chantFrame === "function") chantFrame(1 / 60);
  const b = GM.ball,
    all = [...GM.teams[0].p, ...GM.teams[1].p];
  if (GM.court && GM.court.sand) drawPrints(c, cm, all);
  for (const p of all) {
    const q = P(cm, p.x, 0, p.z);
    const hk = clamp(1 - p.y * 0.22, 0.45, 1);
    /* v2.3: ombra più grande, si stringe quando salti, spostata dal sole */ pell(
      c,
      q.x + 3 * K * hk,
      q.y + K,
      Math.round(13 * hk),
      Math.round(3 * hk),
      `rgba(10,12,20,${(0.32 * hk + 0.08).toFixed(2)})`,
    );
    pell(
      c,
      q.x + 2 * K * hk,
      q.y + K,
      Math.round(8 * hk),
      2,
      `rgba(10,12,20,${(0.18 * hk).toFixed(2)})`,
    );
    c.fillStyle = pcol(p);
    c.fillRect(Math.round(q.x) - 8, Math.round(q.y) + 4, 17, 2);
    c.fillRect(Math.round(q.x) - 10, Math.round(q.y) + 2, 2, 2);
    c.fillRect(Math.round(q.x) + 9, Math.round(q.y) + 2, 2, 2);
  }
  {
    const q = P(cm, b.x, 0, b.z);
    if (q.d > 1.5) {
      const hk = clamp(1 - b.y * 0.09, 0.35, 1);
      pell(
        c,
        q.x + 2 * K * hk,
        q.y,
        Math.round(clamp(5 * hk, 2, 5) * K),
        Math.max(1, Math.round(1.6 * hk * K)),
        `rgba(10,12,20,${(0.15 + 0.35 * hk).toFixed(2)})`,
      );
    }
  }
  const dc =
    GM.decoy; /* la palla finta dei Gemelli non ha ombra: è l'indizio per riconoscerla */
  drawSpkFx(c, cm);
  drawSuperTells(c, cm);
  if (GM.state === "rally" && !b.dead) {
    for (const tm of GM.teams) {
      if (GM.cine && tm === GM.teams[GM.cine.p.t]) continue;
      if (b.fx && b.lastTeam !== GM.teams.indexOf(tm)) continue;
      if (
        tm.des &&
        (tm.plan === "receive" || tm.plan === "set" || tm.plan === "attack")
      ) {
        const pu = 0.5 + Math.sin(GM.t * 9) * 0.1,
          cc = pcol(tm.des);
        pring(c, cm, tm.dp.x, tm.dp.z, pu, cc, 32, K);
        pring(c, cm, tm.dp.x, tm.dp.z, pu * 0.4, cc, 16, K);
      }
    }
  }
  const HL = GM.ctrl && GM.ctrl.in && GM.ctrl.in.hold;
  if (GM.mode === "play" && HL && HL.L > 0.2) {
    const tg = aimPreview(GM.ctrl, HL.ax, HL.ay);
    const col = "#ff3d5a";
    pring(c, cm, tg.x, tg.z, 0.45, col, 32, K);
    wline(c, cm, [tg.x - 0.7, 0, tg.z], [tg.x + 0.7, 0, tg.z], col, K);
    wline(c, cm, [tg.x, 0, tg.z - 0.6], [tg.x, 0, tg.z + 0.6], col, K);
  }
  if (GM.lastLand && GM.t >= GM.lastLand.t && GM.t - GM.lastLand.t < 1.4) {
    const k = (GM.t - GM.lastLand.t) / 1.4;
    pring(
      c,
      cm,
      GM.lastLand.x,
      GM.lastLand.z,
      0.3 + k * 0.7,
      GM.lastLand.inb ? "#ffffff" : "#ff3d5a",
      32,
      K,
    );
  }
  const items = all.map((p) => ({
    x: p.x,
    d: P(cm, p.x, 0, p.z).d,
    f: () => drawPlayerPx(c, cm, p),
  }));
  items.push({
    x: b.x,
    d: P(cm, b.x, b.y, b.z).d,
    f: () => drawBallPx(c, cm, b),
  });
  if (dc)
    items.push({
      x: dc.x,
      d: P(cm, dc.x, dc.y, dc.z).d,
      f: () => drawBallPx(c, cm, dc),
    });
  for (const q of GM.parts)
    items.push({
      x: q.x,
      d: P(cm, q.x, q.y, q.z).d,
      f: () => {
        const s = P(cm, q.x, q.y, q.z);
        c.globalAlpha = 1 - q.t / q.life;
        c.fillStyle = q.col;
        c.fillRect(
          Math.round(s.x),
          Math.round(s.y),
          (q.r > 0.09 ? 2 : 1) * K,
          (q.r > 0.09 ? 2 : 1) * K,
        );
        c.globalAlpha = 1;
      },
    });
  items
    .filter((i) => i.x > 0)
    .sort((a, b) => b.d - a.d)
    .forEach((i) => i.f());
  drawNet(c, cm);
  items
    .filter((i) => i.x <= 0)
    .sort((a, b) => b.d - a.d)
    .forEach((i) => i.f());
  c.setTransform(1, 0, 0, 1, 0, 0);
  const m = ctx;
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.imageSmoothingEnabled = false;
  camZoom();
  m.drawImage(
    buf,
    ZM.cx * K,
    ZM.cy * K,
    ZM.cw * K,
    ZM.ch * K,
    0,
    0,
    cv.width,
    cv.height,
  );
  m.setTransform(DPR, 0, 0, DPR, 0, 0);
  lightPass(m);
  if (GM.spkFx && GM.t - GM.spkFx.t < 0.1) {
    m.fillStyle = `rgba(255,255,255,${(0.1 - (GM.t - GM.spkFx.t)) * 3})`;
    m.fillRect(0, 0, W, H);
  }
  if (GM.cine) drawCine(m);
  for (const x of GM.texts) {
    if (x.t < 0) continue;
    const k = x.t / x.d;
    m.save();
    m.textAlign = "center";
    m.textBaseline = "middle";
    if (x.big) {
      const sc = x.t < 0.12 ? lerp(1.6, 1, x.t / 0.12) : 1;
      m.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
      m.translate(Math.round(W / 2), Math.round(H * 0.3));
      m.scale(sc, sc);
      const fs = Math.round(H * 0.14);
      m.font = `700 ${fs}px "Jersey 10",monospace`;
      const o = Math.max(3, Math.round(fs / 14));
      m.fillStyle = "#000";
      for (const [dx, dy] of [
        [o, o],
        [-o, o],
        [o, -o],
        [-o, -o],
        [0, o * 2],
        [o * 2, o * 2],
      ])
        m.fillText(x.txt, dx, dy);
      m.fillStyle = x.col;
      m.fillText(x.txt, 0, 0);
    } else {
      const q = x.p ? P(GM.cam, x.x, 3, x.z) : { x: LW / 2, y: LH * 0.6 };
      const sx2 = scrX(q.x),
        sy2 = scrY(q.y) - k * 24;
      m.globalAlpha = 1 - k;
      const fs = Math.round(H * 0.055);
      m.font = `900 ${fs}px Nunito,system-ui,sans-serif`;
      m.fillStyle = "#000";
      m.fillText(x.txt, sx2 + 2, sy2 + 2);
      m.fillStyle = x.col;
      m.fillText(x.txt, sx2, sy2);
    }
    m.restore();
  }
}

/* ---------- super: aura, primo piano, salto ---------- */
const hexA = (h, a) => {
  const n = parseInt(h.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
function lighten(h, k) {
  const n = parseInt(h.slice(1), 16);
  const f = (v) => Math.round(v + (255 - v) * k);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function drawAura(c, q, col) {
  const cx = Math.round(q.x),
    by = Math.round(q.y),
    lt = lighten(col, 0.6),
    k = Math.min(1, GM.cine.t / 0.25);
  for (let i = 0; i < 13; i++) {
    const a = i / 12,
      x = cx - 13 + Math.round(a * 26),
      mid = 1 - Math.abs(a - 0.5) * 2,
      ph = GM.t * 16 + i * 2.3;
    const h = Math.round(
      (8 + (Math.sin(ph) * 0.5 + 0.5) * 10 + mid * (SH - 2)) * k,
    );
    c.fillStyle = "#14141c";
    c.fillRect(x - 1, by - h - 1, 4, h + 2);
    c.fillStyle = col;
    c.fillRect(x, by - h, 2, h);
    c.fillStyle = lt;
    c.fillRect(x, by - h + 3, 1, Math.max(0, h - 7));
  }
  for (let i = 0; i < 8; i++) {
    const ph = (GM.t * 1.3 + i * 0.37) % 1,
      x = cx + Math.round(Math.sin(i * 2.1 + GM.t * 3) * 14),
      y = by - Math.round(ph * (SH + 16));
    c.fillStyle = i % 2 ? lt : col;
    c.fillRect(x, y, 1 + (i % 2), 1 + (i % 2));
  }
}
const CUTC = {};
function cutSprite(p, col) {
  const key = p.ch.id + "|" + p.sk.id + "|" + col;
  if (CUTC[key]) return CUTC[key];
  const s = spriteHD(p.ch, p.sk, "spike", 0, false);
  const ch = Math.round(s.height * 0.8);
  const t = document.createElement("canvas");
  t.width = s.width;
  t.height = s.height;
  const tc = t.getContext("2d");
  tc.drawImage(s, 0, 0);
  tc.globalCompositeOperation = "source-in";
  tc.fillStyle = col;
  tc.fillRect(0, 0, t.width, t.height);
  const o = document.createElement("canvas");
  o.width = s.width + 4;
  o.height = ch + 2;
  const c = o.getContext("2d");
  c.imageSmoothingEnabled = false;
  for (const [dx, dy] of [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ])
    c.drawImage(t, 2 + dx, 2 + dy);
  c.drawImage(s, 2, 2);
  return (CUTC[key] = o);
}
function screenRing(m, x, z, r, col, w) {
  m.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * TAU,
      q = P(GM.cam, x + Math.cos(a) * r, 0, z + Math.sin(a) * r);
    const X = scrX(q.x),
      Y = scrY(q.y);
    i ? m.lineTo(X, Y) : m.moveTo(X, Y);
  }
  m.strokeStyle = col;
  m.lineWidth = w;
  m.stroke();
}
function screenQuad(m, x, z) {
  const pts = quadPts(x, z),
    pu = 0.5 + 0.5 * Math.sin(GM.t * 9);
  m.save();
  m.beginPath();
  pts.forEach((p, i) => {
    const q = P(GM.cam, p[0], p[1], p[2]);
    const X = scrX(q.x),
      Y = scrY(q.y);
    i ? m.lineTo(X, Y) : m.moveTo(X, Y);
  });
  m.closePath();
  m.globalAlpha = 0.22 + 0.16 * pu;
  m.fillStyle = "#ff2a2a";
  m.fill();
  m.globalAlpha = 0.85;
  m.strokeStyle = "#000";
  m.lineWidth = 5;
  m.stroke();
  m.strokeStyle = "#ff3d3d";
  m.lineWidth = 2.5;
  m.stroke();
  m.restore();
}
function drawCine(m) {
  const c = GM.cine,
    p = c.p,
    col = pcol(p),
    t = c.t,
    D = c.dur;
  const q = P(GM.cam, p.x, p.y + 1.1, p.z),
    sx = scrX(q.x),
    sy = scrY(q.y);
  m.save();
  // schermo che si scurisce, luce solo sul personaggio
  const dk = Math.min(1, t / 0.12);
  const g = m.createRadialGradient(sx, sy, H * 0.09, sx, sy, H * 0.7);
  g.addColorStop(0, "rgba(5,6,12,0)");
  g.addColorStop(0.3, `rgba(5,6,12,${0.42 * dk})`);
  g.addColorStop(1, `rgba(5,6,12,${0.78 * dk})`);
  m.fillStyle = g;
  m.fillRect(0, 0, W, H);
  // dove cadrà la palla
  if (c.tg) screenQuad(m, c.tg.x, c.tg.z);
  // primo piano stile manga: entra da sinistra, resta, esce
  const CI = D * 0.5;
  if (t < CI + 0.22) {
    const ein = 1 - Math.pow(1 - Math.min(1, t / 0.15), 3),
      kout = t > CI ? (t - CI) / 0.22 : 0;
    const ox = -W * 0.7 * (1 - ein) - W * 0.8 * kout * kout;
    const top = H * 0.1,
      bot = H * 0.97,
      tipX = W * 0.62,
      tipY = H * 0.58;
    if (p.t !== (GM.meT || 0)) {
      m.translate(W, 0);
      m.scale(-1, 1);
    }
    m.translate(Math.round(ox), 0);
    m.globalAlpha = 0.18;
    m.strokeStyle = "#fff";
    m.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      const a = -0.9 + i * 0.085 + Math.sin(GM.t * 30 + i) * 0.01,
        L = W * 1.2;
      m.beginPath();
      m.moveTo(W * 0.18, H * 0.55);
      m.lineTo(W * 0.18 + Math.cos(a) * L, H * 0.55 + Math.sin(a) * L);
      m.stroke();
    }
    m.globalAlpha = 1;
    m.fillStyle = "#000";
    m.beginPath();
    m.moveTo(0, top - 12);
    m.lineTo(tipX + 22, tipY);
    m.lineTo(0, bot + 12);
    m.closePath();
    m.fill();
    m.fillStyle = "#e3261b";
    m.beginPath();
    m.moveTo(0, top);
    m.lineTo(tipX, tipY);
    m.lineTo(0, bot);
    m.closePath();
    m.fill();
    m.save();
    m.clip();
    m.fillStyle = "#9e120b";
    const sh = Math.max(4, Math.round(H * 0.022));
    for (let i = 0, y = top; y < bot; i++, y += sh * 2.2) {
      const len = W * (0.25 + ((i * 37) % 10) / 22),
        x = W - ((GM.t * W * 2.4 + i * 173) % (W + len));
      m.fillRect(Math.round(x), Math.round(y), Math.round(len), sh);
    }
    m.fillStyle = "rgba(255,255,255,.12)";
    m.fillRect(0, top, W, (bot - top) * 0.12);
    m.restore();
    m.strokeStyle = col;
    m.lineWidth = 5;
    m.beginPath();
    m.moveTo(0, top);
    m.lineTo(tipX, tipY);
    m.lineTo(0, bot);
    m.stroke();
    m.strokeStyle = "#ffe34a";
    m.lineWidth = 3;
    m.beginPath();
    let zx = W * 0.06,
      zy = bot - H * 0.04;
    m.moveTo(zx, zy);
    for (let i = 0; i < 7; i++) {
      zx += W * 0.05;
      zy += (i % 2 ? 1 : -1) * H * 0.035 - H * 0.012;
      m.lineTo(zx, zy);
    }
    m.stroke();
    const img = cutSprite(p, col),
      ph = H * 0.8,
      sc = ph / img.height,
      jx = Math.round(Math.sin(GM.t * 70) * 2),
      jy = Math.round(Math.cos(GM.t * 63) * 2);
    m.imageSmoothingEnabled = false;
    m.drawImage(
      img,
      Math.round(W * 0.05) + jx,
      Math.round(H * 0.58 - ph * 0.5) + jy,
      Math.round(img.width * sc),
      Math.round(ph),
    );
  }
  m.restore();
  if (D - t < 0.09) {
    m.fillStyle = `rgba(255,255,255,${((0.09 - (D - t)) / 0.09) * 0.55})`;
    m.fillRect(0, 0, W, H);
  }
}

/* super carica: brillantini leggeri intorno al personaggio */
function drawSparkles(c, q, p) {
  c.save();
  c.scale(HDK, HDK);
  const cx = Math.round(q.x / HDK),
    by = Math.round(q.y / HDK),
    lt = lighten(pcol(p), 0.65);
  for (let i = 0; i < 6; i++) {
    const a = GM.t * 1.6 + (i * TAU) / 6 + p.i,
      ph = (Math.sin(GM.t * 7 + i * 1.9) + 1) / 2;
    if (ph < 0.35) continue;
    const x = cx + Math.round(Math.cos(a) * 11),
      y = by - 14 + Math.round(Math.sin(a) * 13);
    c.fillStyle = i % 2 ? "#fff" : lt;
    c.fillRect(x, y, 1, 1);
    if (ph > 0.7) {
      c.fillRect(x - 1, y, 3, 1);
      c.fillRect(x, y - 1, 1, 3);
    }
  }
  c.restore();
}

/* ---------- telecamera ---------- */
const ZM = { k: 1, x: 0, y: 0, cx: 0, cy: 0, cw: 1, ch: 1 };
const scrX = (x) => ((x - ZM.cx) * W) / ZM.cw,
  scrY = (y) => ((y - ZM.cy) * H) / ZM.ch;
function camZoom() {
  let tk = 1,
    tx = LW / 2,
    ty = LH / 2,
    snap = false;
  const f = GM.spkFx;
  if (GM.mode === "play" && GM.state === "count" && GM.ctrl) {
    const e = 1 - Math.pow(1 - clamp(GM.timer / (CD_T0 + 2.4), 0, 1), 3),
      me = GM.ctrl,
      q = P(GM.cam, me.x, 1.2, me.z);
    tk = lerp(2.2, 1, e);
    tx = lerp(q.x, LW / 2, e);
    ty = lerp(q.y, LH / 2, e);
    snap = true;
  } else if (f && GM.t >= f.t && GM.t - f.t < 1.7) {
    const k = (GM.t - f.t) / 1.7,
      q = P(GM.cam, f.x, 0.4, f.z),
      amp = f.sup ? 0.8 : 0.55;
    tk = 1 + amp * (k < 0.1 ? k / 0.1 : Math.pow(1 - (k - 0.1) / 0.9, 2));
    tx = q.x;
    ty = q.y;
    snap = k < 0.1;
  }
  if (snap || !ZM.cw || ZM.cw === 1) {
    ZM.k = tk;
    ZM.x = tx;
    ZM.y = ty;
  } else {
    ZM.k += (tk - ZM.k) * 0.15;
    ZM.x += (tx - ZM.x) * 0.15;
    ZM.y += (ty - ZM.y) * 0.15;
  }
  ZM.cw = LW / ZM.k;
  ZM.ch = LH / ZM.k;
  ZM.cx = clamp(ZM.x - ZM.cw / 2, 0, LW - ZM.cw);
  ZM.cy = clamp(ZM.y - ZM.ch / 2, 0, LH - ZM.ch);
}
/* schiacciata a segno: onde d'urto del colore di chi ha schiacciato */
function drawSpkFx(c, cm) {
  const f = GM.spkFx;
  if (!f || GM.t < f.t) return;
  const t = GM.t - f.t;
  if (t > 1.1) return;
  const K = HDK;
  for (let i = 0; i < 3; i++) {
    const tt = t - i * 0.12;
    if (tt < 0) continue;
    const k = tt / 0.9;
    if (k > 1) continue;
    c.globalAlpha = 1 - k;
    pring(
      c,
      cm,
      f.x,
      f.z,
      0.3 + k * (f.sup ? 3.2 : 2.2),
      i ? "#ffffff" : f.col,
      36,
      K,
    );
  }
  c.globalAlpha = 1;
  if (t < 0.35) {
    const q = P(cm, f.x, 0, f.z),
      h = Math.round((1 - t / 0.35) * 60 * K);
    c.globalAlpha = 0.55 * (1 - t / 0.35);
    c.fillStyle = f.col;
    c.fillRect(Math.round(q.x) - 3 * K, Math.round(q.y) - h, 6 * K, h);
    c.fillStyle = "#fff";
    c.fillRect(Math.round(q.x) - K, Math.round(q.y) - h, 2 * K, h);
    c.globalAlpha = 1;
  }
}

/* ============ LUCE E DETTAGLI (v2.3) ============
   - luce del campo: alone caldo dal sole in alto a sinistra (di giorno) o luci colorate (Neon, Spazio, Inferno),
     vignettatura leggera ai bordi per dare profondità;
   - impronte sulla sabbia: i giocatori lasciano orme che svaniscono in pochi secondi.
   Solo grafica: non tocca la logica della partita (online resta identico). */
const LIGHT = {
  neon: ["rgba(255,63,164,.16)", "rgba(60,242,255,.10)"],
  luna: ["rgba(127,231,255,.12)", "rgba(80,60,200,.12)"],
  inferno: ["rgba(255,106,26,.20)", "rgba(120,0,0,.16)"],
  nave: ["rgba(150,180,255,.14)", "rgba(255,200,90,.10)"],
  tetto: ["rgba(120,150,255,.14)", "rgba(255,210,110,.08)"],
  dolci: ["rgba(255,220,240,.22)", "rgba(255,150,200,.08)"],
  aula: ["rgba(255,245,210,.22)", "rgba(255,200,120,.06)"],
  cielo: ["rgba(255,243,180,.22)", "rgba(255,255,255,.06)"],
  neve: ["rgba(255,214,150,.14)", "rgba(120,160,255,.10)"],
  giungla: ["rgba(255,240,170,.16)", "rgba(0,60,20,.12)"],
};
const LCACHE = { k: "", g: null };
function lightPass(m) {
  if (!GM.court) return;
  const id = GM.court.id,
    key = id + "|" + W + "x" + H;
  if (LCACHE.k !== key) {
    const cv2 = document.createElement("canvas");
    cv2.width = Math.max(1, Math.round(W / 2));
    cv2.height = Math.max(1, Math.round(H / 2));
    const g = cv2.getContext("2d"),
      w = cv2.width,
      h = cv2.height;
    const L = LIGHT[id] || ["rgba(255,236,170,.20)", "rgba(255,150,60,.06)"];
    let r = g.createRadialGradient(
      w * 0.12,
      -h * 0.1,
      0,
      w * 0.12,
      -h * 0.1,
      w * 0.75,
    );
    r.addColorStop(0, L[0]);
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
    r = g.createRadialGradient(w * 0.9, h * 1.1, 0, w * 0.9, h * 1.1, w * 0.6);
    r.addColorStop(0, L[1]);
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
    r = g.createRadialGradient(
      w / 2,
      h * 0.55,
      Math.min(w, h) * 0.45,
      w / 2,
      h * 0.55,
      Math.max(w, h) * 0.75,
    );
    r.addColorStop(0, "rgba(0,0,0,0)");
    r.addColorStop(1, "rgba(5,6,14,.32)");
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
    LCACHE.k = key;
    LCACHE.g = cv2;
  }
  m.save();
  m.imageSmoothingEnabled = true;
  m.drawImage(LCACHE.g, 0, 0, W, H);
  m.restore();
}
const PRINTS = [];
let PRT = 0;
function drawPrints(c, cm, all) {
  const t = performance.now() / 1000;
  if (t - PRT > 0.12) {
    PRT = t;
    for (const p of all) {
      if (p.y > 0.05 || p.run < 0.5) continue;
      const k = (p._pk = (p._pk || 0) + 1) % 2;
      PRINTS.push({
        x: p.x + (k ? 0.12 : -0.12) * (p.face < 0 ? 1 : -1) * 0.3,
        z: p.z + (k ? 0.1 : -0.1),
        t,
      });
    }
    if (PRINTS.length > 140) PRINTS.splice(0, PRINTS.length - 140);
  }
  for (let i = PRINTS.length - 1; i >= 0; i--) {
    const f = PRINTS[i],
      a = 1 - (t - f.t) / 3.5;
    if (a <= 0) {
      PRINTS.splice(i, 1);
      continue;
    }
    const q = P(cm, f.x, 0, f.z);
    c.fillStyle = `rgba(150,110,60,${(a * 0.35).toFixed(2)})`;
    c.fillRect(Math.round(q.x), Math.round(q.y), 2 * HDK, HDK);
  }
}
