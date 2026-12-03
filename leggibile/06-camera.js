/* ============ CAMERA ============ */
const G = 11,
  NET_H = 2.3,
  BR = 0.12;
function nrm(v) {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}
function makeCam(w, h, o = {}) {
  const c = { x: -0.6, y: 12, z: 13.5, w, h };
  const f = nrm([0, 0.2 - c.y, 0.8 - c.z]);
  const r = nrm([-f[2], 0, f[0]]);
  const u = [
    r[1] * f[2] - r[2] * f[1],
    r[2] * f[0] - r[0] * f[2],
    r[0] * f[1] - r[1] * f[0],
  ];
  c.f = f;
  c.r = r;
  c.u = u;
  c.F = 1;
  c.cx = 0;
  c.cy = 0;
  let a = 1e9,
    b = -1e9,
    cc = 1e9,
    d = -1e9;
  for (const p of [
    [-8.8, 0, -4.6],
    [8.8, 0, -4.6],
    [-9, 0, 4.8],
    [9, 0, 4.8],
    [0, 3.4, -4.6],
    [-9, 2.2, 4.6],
    [9, 2.2, 4.6],
  ]) {
    const q = projN(c, p[0], p[1], p[2]);
    a = Math.min(a, q[0]);
    b = Math.max(b, q[0]);
    cc = Math.min(cc, q[1]);
    d = Math.max(d, q[1]);
  }
  const top = o.top ?? 0.21,
    bot = o.bot ?? 0.985,
    side = o.side ?? 0.985;
  c.F = Math.min((w * side) / (b - a), (h * (bot - top)) / (d - cc));
  c.cx = w / 2 - (c.F * (a + b)) / 2;
  c.cy = h * top + c.F * d;
  return c;
}
function projN(c, x, y, z) {
  const dx = x - c.x,
    dy = y - c.y,
    dz = z - c.z,
    zc = dx * c.f[0] + dy * c.f[1] + dz * c.f[2];
  return [
    (dx * c.r[0] + dy * c.r[1] + dz * c.r[2]) / zc,
    (dx * c.u[0] + dy * c.u[1] + dz * c.u[2]) / zc,
    zc,
  ];
}
/* v1.8: VFLIP = visuale specchiata per chi gioca nella squadra di destra online (si vede sempre a sinistra). Solo disegno: la partita non cambia */
let VFLIP = false;
function P(c, x, y, z) {
  if (VFLIP) x = -x;
  const q = projN(c, x, y, z);
  return { x: c.cx + q[0] * c.F, y: c.cy - q[1] * c.F, d: q[2], s: c.F / q[2] };
}
function poly(c, cm, pts) {
  c.beginPath();
  pts.forEach((p, i) => {
    const q = P(cm, p[0], p[1], p[2]);
    i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y);
  });
  c.closePath();
}
/* linee pixel nitide */
function pline(c, x0, y0, x1, y1, col, s = 1) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  c.fillStyle = col;
  const dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0),
    sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  let e = dx + dy,
    n = 0;
  while (n++ < 4000) {
    c.fillRect(x0, y0, s, s);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) {
      e += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      e += dx;
      y0 += sy;
    }
  }
}
function wline(c, cm, a, b, col, s = 1) {
  const p = P(cm, a[0], a[1], a[2]),
    q = P(cm, b[0], b[1], b[2]);
  pline(c, p.x, p.y, q.x, q.y, col, s);
}
function pring(c, cm, x, z, r, col, n = 24, s = 1) {
  let pr = null;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU,
      q = P(cm, x + Math.cos(a) * r, 0, z + Math.sin(a) * r);
    if (pr) pline(c, pr.x, pr.y, q.x, q.y, col, s);
    pr = q;
  }
}
function pell(c, x, y, rx, ry, col) {
  c.fillStyle = col;
  x = Math.round(x);
  y = Math.round(y);
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(
      rx * Math.sqrt(1 - (j * j) / ((ry + 0.5) * (ry + 0.5))),
    );
    c.fillRect(x - w, y + j, w * 2 + 1, 1);
  }
}
