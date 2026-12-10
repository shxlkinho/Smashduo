/* ============ RANK E STEMMI PREZIOSI (v2.4) ============
   Il rating ELO personale (e quello dei team) sale e scende partita dopo partita. Ogni fascia di rating è un rank
   con il suo stemma: conchiglia con la perla, medaglie, coppe, gemme, corona e trofeo leggendario.
   Dal Bronzo al Campione ogni rank ha tre divisioni (III, II, I): servono 50 punti per salire di una.
   Gli stemmi sono pixel art 32x32 disegnata dal codice (niente immagini da scaricare): ogni forma ha 4 toni,
   luce da in alto a sinistra, contorno scuro e scintille. Vengono disegnati una volta e poi riusati. */
const RANK_KIND = [
  "shell",
  "medalB",
  "medalS",
  "trophy",
  "trophyP",
  "emerald",
  "diamond",
  "crown",
  "legend",
];
const ROMAN = ["III", "II", "I"];
function rankInfo(r) {
  r = Math.max(0, r | 0);
  let i = 0;
  for (let k = 0; k < LEAGUES.length; k++) if (r >= LEAGUES[k][0]) i = k;
  const L = LEAGUES[i],
    nx = LEAGUES[i + 1],
    o = { i, name: L[1], col: L[2], min: L[0], div: "", r };
  if (!nx) {
    o.label = L[1];
    o.pct = 1;
    o.next = null;
    o.lo = L[0];
    return o;
  }
  if (i === 0) {
    o.label = L[1];
    o.lo = 0;
    o.hi = nx[0];
    o.pct = r / nx[0];
    o.next = nx[1] + " " + ROMAN[0];
    o.nextAt = nx[0];
    return o;
  }
  const span = (nx[0] - L[0]) / 3,
    d = Math.min(2, Math.floor((r - L[0]) / span)),
    lo = L[0] + d * span;
  o.div = ROMAN[d];
  o.d = d;
  o.label = L[1] + " " + ROMAN[d];
  o.lo = Math.round(lo);
  o.hi = Math.round(lo + span);
  o.pct = (r - lo) / span;
  o.next =
    d < 2
      ? L[1] + " " + ROMAN[d + 1]
      : i + 1 === LEAGUES.length - 1
        ? nx[1]
        : nx[1] + " " + ROMAN[0];
  o.nextAt = o.hi;
  return o;
}
/* chiave unica di rank + divisione: serve per capire se una partita ti ha promosso o retrocesso */
const rankKey = (r) => {
  const o = rankInfo(r);
  return o.i * 3 + (o.d || 0);
};
/* ---------- piccolo rasterizzatore pixel ---------- */
const RKPAL = {
  gold: ["#9a5a0c", "#e3a01a", "#ffd84a", "#fff6c2"],
  bronze: ["#5e3012", "#a8622a", "#d99153", "#f8cfa4"],
  silver: ["#545e6e", "#97a3b6", "#d3dbe8", "#ffffff"],
  plat: ["#2f6f78", "#6fc2c0", "#bdf2ec", "#ffffff"],
  emer: ["#08502e", "#139a54", "#43e08d", "#cfffe4"],
  dia: ["#164f94", "#3aa4f2", "#93e6ff", "#ffffff"],
  ruby: ["#6e0c1e", "#d1223c", "#ff6b80", "#ffd5dc"],
  shell: ["#8e6c46", "#d6ae78", "#f3ddb4", "#fff7e8"],
  pearl: ["#9e97b4", "#ddd6ea", "#f7f3ff", "#ffffff"],
  red: ["#7e1414", "#c8322a", "#e8584e", "#ff9a90"],
  blue: ["#14306e", "#2a5bd0", "#5a86ee", "#a8c4ff"],
  white: ["#9aa3b5", "#dfe5ef", "#ffffff", "#ffffff"],
  wing: ["#6f87a8", "#c6d6ec", "#f2f7ff", "#ffffff"],
};
function rkRaster(draw) {
  const N = 32,
    px = new Array(N * N).fill(null),
    put = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < N && y < N) px[y * N + x] = c;
    };
  const tone = (pal, v) => pal[v > 0.8 ? 3 : v > 0.56 ? 2 : v > 0.3 ? 1 : 0];
  /* riempie i pixel dentro la forma; il tono dipende da quanto il pixel è in alto a sinistra rispetto al centro */
  const fill = (test, pal, cx, cy, r, f) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const X = x + 0.5,
          Y = y + 0.5;
        if (!test(X, Y)) continue;
        let v = (cx - X + (cy - Y)) / (r * 2.4) + 0.5;
        if (f) v = f(X, Y, v);
        put(x, y, tone(pal, v));
      }
  };
  const H = {
    N,
    px,
    put,
    fill,
    tone,
    circ: (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r,
    ring: (cx, cy, r1, r0) => (x, y) => {
      const d = (x - cx) ** 2 + (y - cy) ** 2;
      return d <= r1 * r1 && d > r0 * r0;
    },
    rect: (a, b, c, d) => (x, y) => x >= a && x <= c && y >= b && y <= d,
    poly: (pts) => (x, y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i],
          [xj, yj] = pts[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
          ins = !ins;
      }
      return ins;
    },
    star: (cx, cy, R, r0) => {
      const p = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5,
          rr = k % 2 ? r0 : R;
        p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
      }
      return p;
    },
  };
  draw(H);
  /* contorno scuro attorno a tutto, poi scintille */
  const out = px.slice();
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (px[y * N + x]) continue;
      const nb = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => {
        const X = x + dx,
          Y = y + dy;
        return X >= 0 && Y >= 0 && X < N && Y < N && px[Y * N + X];
      });
      if (nb) out[y * N + x] = "#14141c";
    }
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const c = cv.getContext("2d");
  for (let i = 0; i < N * N; i++)
    if (out[i]) {
      c.fillStyle = out[i];
      c.fillRect(i % N, (i / N) | 0, 1, 1);
    }
  (H.spark || []).forEach(([x, y, big]) => {
    c.fillStyle = "#ffffff";
    c.fillRect(x, y, 1, 1);
    c.fillRect(x - 1, y, 3, 1);
    c.fillRect(x, y - 1, 1, 3);
    if (big) {
      c.fillRect(x - 2, y, 5, 1);
      c.fillRect(x, y - 2, 1, 5);
    }
  });
  return cv;
}
/* ---------- gli stemmi, uno per rank ---------- */
const RKDRAW = {
  /* Sabbia: conchiglia con la perla */
  shell(H) {
    const cx = 16,
      cy = 26;
    H.fill(
      (x, y) => {
        const d = Math.hypot(x - cx, y - cy),
          a = Math.atan2(y - cy, x - cx);
        return d <= 13 && y <= cy && a < -0.25 && a > -2.9;
      },
      RKPAL.shell,
      14,
      16,
      9,
      (x, y, v) => {
        const a = Math.atan2(y - cy, x - cx);
        return Math.abs(Math.sin(a * 8)) < 0.3 ? v - 0.4 : v + 0.08;
      },
    );
    H.fill(H.rect(12, 24, 20, 28), RKPAL.shell, 14, 24, 4);
    H.fill(H.circ(16, 18, 3.6), RKPAL.pearl, 15, 17, 3);
    H.spark = [
      [15, 16],
      [24, 10],
    ];
  },
  medalB(H) {
    rkMedal(H, RKPAL.bronze, RKPAL.red, RKPAL.red, false);
  },
  /* Argento (v2.5): scudo d'argento con zaffiro e rami d'alloro, per non somigliare alla medaglia di bronzo */
  medalS(H) {
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const t = 0.45 + k * 0.42,
          cx = 16 + s * 10.6 * Math.sin(t),
          cy = 16.5 + 10.6 * Math.cos(t),
          ang = s * (Math.PI / 2 - t);
        H.fill(
          (x, y) => {
            const dx = (x - cx) * Math.cos(ang) + (y - cy) * Math.sin(ang),
              dy = -(x - cx) * Math.sin(ang) + (y - cy) * Math.cos(ang);
            return (dx / 1.2) ** 2 + (dy / 2.5) ** 2 <= 1;
          },
          RKPAL.emer,
          cx - 1,
          cy - 1,
          2.4,
        );
      }
    const sh = (x, y) =>
      x >= 8 &&
      x <= 24 &&
      y >= 4 &&
      y <= 27 &&
      (y <= 15 || Math.abs(x - 16) <= 8 * (1 - Math.pow((y - 15) / 12.5, 1.6)));
    H.fill(sh, RKPAL.silver, 12, 9, 10, (x, y, v) => {
      const inner =
        x >= 10 &&
        x <= 22 &&
        y >= 6 &&
        y <= 25 &&
        (y <= 15 ||
          Math.abs(x - 16) <= 6 * (1 - Math.pow((y - 15) / 10.5, 1.6)));
      return inner ? v + 0.12 : v - 0.3;
    });
    H.fill(
      H.poly([
        [16, 9],
        [20.5, 15],
        [16, 21],
        [11.5, 15],
      ]),
      RKPAL.dia,
      15,
      13,
      4,
      (x, y) => (x < 16 ? (y < 15 ? 0.95 : 0.6) : y < 15 ? 0.7 : 0.3),
    );
    H.fill(H.rect(10, 4, 22, 5), RKPAL.silver, 13, 4, 6, () => 0.9);
    H.spark = [
      [12, 8, 1],
      [21, 22],
    ];
  },
  trophy(H) {
    rkTrophy(H, RKPAL.gold);
    H.spark = [
      [11, 8],
      [22, 4, 1],
    ];
  },
  /* Platino: coppa di platino con le ali */
  trophyP(H) {
    rkWings(H, RKPAL.wing);
    rkTrophy(H, RKPAL.plat, 1);
    H.spark = [
      [11, 8],
      [23, 4, 1],
    ];
  },
  /* Smeraldo: gemma a taglio smeraldo incastonata nell'oro */
  emerald(H) {
    for (const [x, y] of [
      [8, 5],
      [22, 5],
      [8, 25],
      [22, 25],
    ])
      H.fill(H.rect(x, y, x + 2, y + 2), RKPAL.gold, x + 1, y + 1, 2);
    H.fill(
      (x, y) =>
        Math.abs(x - 16) <= 8.5 &&
        Math.abs(y - 16) <= 11 &&
        Math.abs(x - 16) + Math.abs(y - 16) <= 15.5,
      RKPAL.emer,
      16,
      16,
      10,
      (x, y) => {
        const dx = (x - 16) / 8.5,
          dy = (y - 16) / 11;
        if (Math.abs(x - 16) <= 4 && Math.abs(y - 16) <= 6)
          return x - 16 + (y - 16) < -2 ? 0.9 : 0.62;
        if (Math.abs(dy) > Math.abs(dx)) return dy < 0 ? 0.86 : 0.12;
        return dx < 0 ? 0.6 : 0.35;
      },
    );
    H.spark = [
      [12, 10, 1],
      [21, 21],
    ];
  },
  /* Diamante: brillante con corona e padiglione */
  diamond(H) {
    const crown = H.poly([
        [11, 7],
        [21, 7],
        [26, 13],
        [6, 13],
      ]),
      pav = H.poly([
        [6, 13],
        [26, 13],
        [16, 28],
      ]);
    H.fill(
      crown,
      RKPAL.dia,
      16,
      10,
      8,
      (x) => [0.95, 0.6, 0.95, 0.4, 0.65][Math.min(4, Math.floor((x - 6) / 4))],
    );
    H.fill(pav, RKPAL.dia, 16, 18, 8, (x, y) => {
      const t = (x - 16) / Math.max(0.5, 28 - y);
      return t < -0.42
        ? 0.62
        : t < -0.14
          ? 0.32
          : t < 0.14
            ? 0.82
            : t < 0.42
              ? 0.2
              : 0.45;
    });
    H.spark = [
      [10, 9, 1],
      [23, 17],
      [16, 4],
    ];
  },
  /* Campione: corona d'oro con i rubini */
  crown(H) {
    H.fill(
      H.poly([
        [5, 26],
        [5, 11],
        [10, 18],
        [16, 6],
        [22, 18],
        [27, 11],
        [27, 26],
      ]),
      RKPAL.gold,
      12,
      12,
      11,
    );
    H.fill(H.rect(5, 21, 27, 26), RKPAL.gold, 10, 20, 9, (x, y, v) => v - 0.12);
    for (const [x, y] of [
      [5, 10],
      [16, 5],
      [27, 10],
    ])
      H.fill(H.circ(x, y, 2), RKPAL.gold, x - 1, y - 1, 2);
    for (const [x, y, r] of [
      [10, 23.5, 1.9],
      [16, 23.5, 2.2],
      [22, 23.5, 1.9],
      [16, 15, 2.6],
    ])
      H.fill(H.circ(x, y, r), RKPAL.ruby, x - 1, y - 1, r);
    H.spark = [
      [15, 13],
      [25, 6, 1],
      [7, 18],
    ];
  },
  /* Leggenda: coppa d'oro con ali di cristallo e diamante, il trofeo più prezioso */
  legend(H) {
    rkWings(H, RKPAL.dia);
    rkTrophy(H, RKPAL.gold, 1);
    H.fill(
      H.poly([
        [16, 8],
        [19.5, 11.5],
        [16, 15.5],
        [12.5, 11.5],
      ]),
      RKPAL.ruby,
      15,
      10,
      3,
      (x, y) => (x < 16 ? 0.9 : 0.4),
    );
    H.fill(H.rect(9, 28, 23, 30), RKPAL.ruby, 14, 28, 6);
    H.spark = [
      [12, 6, 1],
      [22, 3, 1],
      [4, 8],
      [28, 9],
    ];
  },
};
function rkMedal(H, metal, rib1, rib2, star) {
  H.fill(
    H.poly([
      [8, 1],
      [14, 1],
      [18, 12],
      [12, 12],
    ]),
    rib1,
    11,
    5,
    5,
  );
  H.fill(
    H.poly([
      [18, 1],
      [24, 1],
      [20, 12],
      [14, 12],
    ]),
    rib2,
    19,
    5,
    5,
  );
  H.fill(H.circ(16, 20.5, 9.5), metal, 13, 17, 9, (x, y, v) => {
    const d = Math.hypot(x - 16, y - 20.5);
    return d > 6.2 && d < 7.4 ? v - 0.4 : v;
  });
  if (star)
    H.fill(H.poly(H.star(16, 20.5, 5, 2.2)), metal, 15, 19, 4, (v) => 0.92);
  else H.fill(H.circ(16, 20.5, 3.2), metal, 15, 19, 3, (x, y, v) => v + 0.25);
  H.spark = [
    [12, 15, 1],
    [22, 25],
  ];
}
function rkTrophy(H, m, wings) {
  H.fill(
    (x, y) =>
      y >= 7 &&
      y <= 18 &&
      Math.abs(x - 16) <= 9 - Math.pow((y - 7) / 11, 2) * 5.5,
    m,
    12,
    10,
    9,
  );
  H.fill(H.rect(6, 5, 26, 7), m, 12, 5, 8, (x, y, v) => v + 0.2);
  if (!wings) {
    H.fill(H.ring(6.5, 11, 4, 2), m, 5, 9, 4);
    H.fill(H.ring(25.5, 11, 4, 2), m, 24, 9, 4);
  }
  H.fill(H.rect(14, 18, 18, 22), m, 15, 19, 3, (x, y, v) => v - 0.15);
  H.fill(H.rect(10, 23, 22, 25), m, 14, 23, 6);
  H.fill(H.rect(8, 26, 24, 28), m, 13, 26, 8, (x, y, v) => v - 0.2);
  H.fill(H.poly(H.star(16, 12, 3.4, 1.5)), m, 15, 11, 3, () => 0.95);
}
function rkWings(H, w) {
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const cx = 16 + s * (11.2 - k * 0.6),
        cy = 6.5 + k * 3.4;
      H.fill(
        (x, y) =>
          ((x - cx) / (5.4 - k * 0.9)) ** 2 + ((y - cy) / 1.9) ** 2 <= 1 &&
          s * (x - 16) > 6,
        w,
        cx - s * 2,
        cy - 1,
        4,
      );
    }
}
const RKCACHE = {};
function rankEmblemURL(i) {
  i = clamp(i | 0, 0, RANK_KIND.length - 1);
  if (RKCACHE[i]) return RKCACHE[i];
  let u = "";
  try {
    u = rkRaster(RKDRAW[RANK_KIND[i]]).toDataURL();
  } catch (e) {}
  return (RKCACHE[i] = u);
}
/* <img> dello stemma: s = dimensione in px (multipli di 32 restano più nitidi), r = rating */
function rankImg(r, s = 32, cls = "") {
  const o = rankInfo(r);
  return `<img class="rkimg ${cls}" src="${rankEmblemURL(o.i)}" width="${s}" height="${s}" alt="${o.label}" title="${o.label}">`;
}
/* pallini delle divisioni: tre tacche, quelle raggiunte accese */
function rankPips(o) {
  if (!o.div) return "";
  return `<span class="rkpips">${[0, 1, 2].map((k) => `<i class="${k <= o.d ? "on" : ""}" style="--rc:${o.col}"></i>`).join("")}</span>`;
}
/* scheda del rank (profilo e fine partita) */
function rankCard(r, opt = {}) {
  const o = rankInfo(r),
    pct = Math.round(clamp(o.pct, 0, 1) * 100);
  return `<div class="rkcard${opt.cls ? " " + opt.cls : ""}" style="--rc:${o.col}">${rankImg(r, opt.size || 96, "big")}<div class="rkinfo"><small>${opt.title || "Ranked"}</small><b>${o.label}</b>${rankPips(o)}
  <span class="rkelo">${o.r} ELO${opt.delta != null ? ` <em class="${opt.delta >= 0 ? "up" : "dn"}">${opt.delta >= 0 ? "+" : ""}${opt.delta}</em>` : ""}</span>
  <i class="rkbar"><u style="width:${pct}%"></u></i><span class="rknext">${o.next ? "Prossimo: " + o.next + " a " + o.nextAt : "Rank massimo"}</span></div></div>`;
}
/* scala di tutti i rank */
function rankLadder(r) {
  const cur = rankInfo(r).i;
  return `<div class="rkladder">${LEAGUES.map((L, i) => `<div class="rkstep${i === cur ? " on" : ""}${i > cur ? " lock" : ""}" style="--rc:${L[2]}"><img class="rkimg" src="${rankEmblemURL(i)}" width="48" height="48" alt=""><b>${L[1]}</b><small>${L[0]}</small></div>`).join("")}</div>`;
}
