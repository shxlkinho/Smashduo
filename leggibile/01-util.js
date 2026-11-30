/* ============ UTIL ============ */
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
/* hyp: come Math.hypot ma identico su ogni telefono (sqrt è standard IEEE), serve al multiplayer */
const hyp = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t,
  rnd = (a, b) => a + Math.random() * (b - a),
  sgn = (v) => (v < 0 ? -1 : 1),
  TAU = Math.PI * 2;
const AUTO = location.hash === "#autoplay";
function mulberry(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shade(h, a) {
  const n = parseInt(h.slice(1), 16),
    f = (v) =>
      clamp(Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a), 0, 255);
  return (
    "#" +
    ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255))
      .toString(16)
      .slice(1)
  );
}
const COIN =
  '<svg viewBox="0 0 8 8"><path d="M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1z" fill="#ffd400"/><path d="M3 2h2v1H4v2h1v1H3z" fill="#9a7400"/></svg>';
const GEM =
  '<svg viewBox="0 0 8 8"><path d="M2 1h4l2 2-4 5-4-5z" fill="#4fd8ff"/><path d="M2 1h2L3 3H0zM4 8 3 3h2z" fill="#1aa3d6"/></svg>';
/* font pixel 3x5 per i cartelloni */
const GL = {
  A: "25755",
  B: "65656",
  C: "34443",
  D: "65556",
  E: "74647",
  F: "74644",
  G: "34553",
  H: "55755",
  I: "72227",
  J: "11152",
  K: "55655",
  L: "44447",
  M: "57755",
  N: "65555",
  O: "25552",
  P: "65644",
  Q: "25563",
  R: "65655",
  S: "34216",
  T: "72222",
  U: "55557",
  V: "55552",
  W: "55775",
  X: "55255",
  Y: "55222",
  Z: "71247",
  0: "75557",
  1: "26227",
  2: "61247",
  3: "61216",
  4: "55711",
  5: "74616",
  6: "34757",
  7: "71222",
  8: "75757",
  9: "75716",
  "!": "22202",
  ".": "00002",
  "-": "00700",
  " ": "00000",
};
function pixText(c, s, x, y, col, sc = 1) {
  c.fillStyle = col;
  s = s.toUpperCase();
  for (const ch of s) {
    const g = GL[ch] || GL[" "];
    for (let r = 0; r < 5; r++) {
      const v = +g[r];
      for (let b = 0; b < 3; b++)
        if (v & (4 >> b)) c.fillRect(x + b * sc, y + r * sc, sc, sc);
    }
    x += 4 * sc;
  }
}
const pixW = (s, sc = 1) => s.length * 4 * sc - sc;
/* RNG della partita: seminato, così una partita si può rigiocare identica (replay). Gli effetti visivi usano rnd(), la logica rr()/R(). */
let RNG = mulberry(1);
const R = () => RNG(),
  rr = (a, b) => a + R() * (b - a);
function seedRNG(seed) {
  RNG = mulberry(seed >>> 0);
}
const newSeed = () => (Math.random() * 4294967296) >>> 0;
