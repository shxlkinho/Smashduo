/* ---------- traiettorie ---------- */
function launch(b, tg, T, az = 0) {
  b.vx = (tg.x - b.x) / T;
  b.vz = (tg.z - b.z - 0.5 * az * T * T) / T;
  b.vy = (tg.y - b.y + 0.5 * G * T * T) / T;
  b.az = az;
  b.spin = (hyp(b.vx, b.vz) + 3) * sgn(b.vx) * 2;
  b.ng = false;
}
function clearNet(b, tg, T, m = 0.3) {
  if (b.x * tg.x >= 0) return T;
  for (let i = 0; i < 40; i++) {
    const vx = (tg.x - b.x) / T,
      vy = (tg.y - b.y + 0.5 * G * T * T) / T,
      tc = -b.x / vx,
      yc = b.y + vy * tc - 0.5 * G * tc * tc;
    if (yc >= NET_H + BR + m + 0.08) break;
    T *= 1.05;
  }
  return T;
}
function simulate(b, hc, maxT = 5) {
  let x = b.x,
    y = b.y,
    z = b.z,
    vx = b.vx,
    vy = b.vy,
    vz = b.vz;
  const az = b.az || 0,
    dt = 1 / 120;
  let t = 0;
  while (t < maxT) {
    const px = x;
    vy -= G * dt;
    vz += az * dt;
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
    t += dt;
    if (px * x < 0 && y < NET_H + BR && !b.dead)
      return { x: px, z, y, t, net: 1 };
    if (vy < 0 && y <= hc) return { x, z, y, t };
  }
  return { x, z, y, t };
}
function timeTo(b, h) {
  const D = b.vy * b.vy - 2 * G * (h - b.y);
  if (D < 0) return null;
  const t = (b.vy + Math.sqrt(D)) / G;
  return t >= 0 ? t : null;
}
function aimPreview(p, ax, ay) {
  const s = -GM.teams[p.t].side;
  return {
    x: s * clamp(4.2 + ax * s * 3.6, 1.2, 7.6),
    z: clamp(ay * 3.8, -3.7, 3.7),
  };
}
function aimTarget(p, ax, ay) {
  const q = aimPreview(p, ax, ay);
  const e = p.err * 0.35;
  return { x: q.x + rr(-e, e), z: q.z + rr(-e, e), y: 0 };
}
function aiTarget(p) {
  const op = GM.teams[1 - p.t],
    s = op.side;
  let best = null,
    bs = -1;
  for (let i = 0; i < 16; i++) {
    const c = { x: s * rr(2, 7.4), z: rr(-3.6, 3.6), y: 0 };
    let m = 1e9;
    for (const q of op.p) m = Math.min(m, hyp(q.x - c.x, q.z - c.z));
    m += rr(0, 1.3);
    if (m > bs) {
      bs = m;
      best = c;
    }
  }
  return best;
}
const PCOL = ["#ff3d3d", "#2f7bff", "#3ddc84", "#ffd400", "#b25cff", "#ff8a1f"];
const pcol = (p) => PCOL[p.t * GM.n + p.i] || "#fff";
function aiQ(p) {
  const pp =
      p.t === 0 ? 0.4 : [0.2, 0.35, 0.5][GM.mode === "play" ? GM.diff : 1],
    r = R();
  return r < pp ? 2 : r < pp + 0.45 ? 1 : 0;
}
const QTXT = [
  ["Scarso", "#aab2c2"],
  ["Buono", "#4a9bff"],
  ["Perfetto!", "#ff3d3d"],
];
function qFb(p, q) {
  if (isHuman(p)) {
    GM.hh = (GM.hh || 0) + 1;
    GM.hq = (GM.hq || []).concat(q);
    if (q === 2 && p === GM.ctrl && GM.ms) GM.ms.perf++;
  }
  if (isHuman(p)) floatTxt(QTXT[q][0], p, QTXT[q][1]);
}
const nearest = (arr, x, z) =>
  arr.reduce((a, q) => (hyp(q.x - x, q.z - z) < hyp(a.x - x, a.z - z) ? q : a));
