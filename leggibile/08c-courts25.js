/* ============ v2.5: 4 STADI NUOVI ============
   Ridisegnati in pixel art dagli screenshot: Dolci (paese delle caramelle), Aula (classe di scuola),
   Nave pirata (ponte di notte), Tetto (campo sul tetto in città, di notte).
   BACK = sfondo fino all'orizzonte, GROUND = pavimento fuori dal campo, COURTX = oggetti attorno al campo e segni
   sul campo (disegnati dopo il campo, una volta sola quando si costruisce lo sfondo). Animazioni in courtAnim25. */
const COURTX = {};
/* ---------- piccoli disegni riusabili ---------- */
function px(c, x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(
    Math.round(x),
    Math.round(y),
    Math.max(1, Math.round(w)),
    Math.max(1, Math.round(h)),
  );
}
function lolli(c, x, y, r, cols, stick) {
  x = Math.round(x);
  y = Math.round(y);
  if (stick) px(c, x - 1, y, 2, stick, "#f4efe6");
  for (let k = r; k > 0; k--) {
    c.fillStyle = cols[k % cols.length];
    c.beginPath();
    c.arc(x, y, k, 0, TAU);
    c.fill();
  }
  c.fillStyle = "rgba(255,255,255,.55)";
  c.fillRect(x - Math.round(r * 0.5), y - Math.round(r * 0.55), 2, 1);
}
function cane(c, x, y, h, flip) {
  x = Math.round(x);
  y = Math.round(y);
  for (let i = 0; i < h; i++)
    px(c, x, y - i, 2, 1, (i >> 1) % 2 ? "#ffffff" : "#e8263a");
  const d = flip ? -1 : 1;
  for (let k = 0; k < 5; k++)
    px(
      c,
      x + d * k,
      y - h - Math.round(Math.sin((k / 4) * Math.PI) * 3),
      2,
      1,
      k % 2 ? "#ffffff" : "#e8263a",
    );
}
function candyRail(c, x0, x1, y, h) {
  px(c, x0, y, x1 - x0, 2, "#e8263a");
  px(c, x0, y + 2, x1 - x0, 1, "#ffffff");
  for (let x = x0; x < x1; x += 7) {
    for (let i = 0; i < h; i++)
      px(c, x, y + 3 + i, 2, 1, (i >> 1) % 2 ? "#ffffff" : "#e8263a");
  }
  px(c, x0, y + h + 2, x1 - x0, 1, "#b71c30");
}
function jar(c, x, y, s) {
  x = Math.round(x);
  y = Math.round(y);
  const w = Math.max(5, Math.round(7 * s)),
    h = Math.max(5, Math.round(8 * s));
  px(c, x - w / 2 - 1, y - h - 1, w + 2, h + 1, "#2a5f86");
  px(c, x - w / 2, y - h, w, h, "#bfe6fb");
  const cols = [
    "#ff5a8a",
    "#ffd400",
    "#3ddc84",
    "#4fa8ff",
    "#ff8a1f",
    "#b25cff",
  ];
  for (let i = 0; i < (w * h) / 3; i++) {
    c.fillStyle = cols[i % 6];
    c.fillRect(
      x - w / 2 + ((i * 7) % w),
      y - h + 2 + ((i * 5) % Math.max(1, h - 2)),
      1,
      1,
    );
  }
  px(c, x - w / 2 - 1, y - h - 3, w + 2, 2, "#ff4d6d");
  c.fillStyle = "rgba(255,255,255,.6)";
  c.fillRect(x - w / 2 + 1, y - h + 1, 1, h - 2);
}
function barrel(c, x, y, s) {
  x = Math.round(x);
  y = Math.round(y);
  const w = Math.max(5, Math.round(8 * s)),
    h = Math.max(6, Math.round(10 * s));
  px(c, x - w / 2, y - h, w, h, "#8a5a32");
  px(c, x - w / 2, y - h, 1, h, "#6a4224");
  px(c, x + w / 2 - 1, y - h, 1, h, "#5a3418");
  px(c, x - w / 2 + 1, y - h, 2, h, "#a36c3e");
  for (const f of [0.2, 0.78])
    px(c, x - w / 2, y - h + Math.round(h * f), w, 1, "#3a3a40");
  px(c, x - w / 2, y - h, w, 1, "#c08a52");
}
function crate(c, x, y, s) {
  x = Math.round(x);
  y = Math.round(y);
  const w = Math.max(6, Math.round(10 * s)),
    h = Math.max(5, Math.round(8 * s));
  px(c, x - w / 2, y - h, w, h, "#a27242");
  px(c, x - w / 2, y - h, w, 1, "#c8955c");
  c.strokeStyle = "#6a4626";
  c.lineWidth = 1;
  c.strokeRect(x - w / 2 + 0.5, y - h + 0.5, w - 1, h - 1);
  c.beginPath();
  c.moveTo(x - w / 2 + 1, y - h + 1);
  c.lineTo(x + w / 2 - 1, y - 1);
  c.stroke();
}
function rope(c, x, y, s) {
  x = Math.round(x);
  y = Math.round(y);
  for (let k = 0; k < 3; k++)
    pell(
      c,
      x,
      y - k * Math.max(1, Math.round(1.6 * s)),
      Math.max(3, Math.round((6 - k) * s)),
      Math.max(1, Math.round(1.4 * s)),
      k % 2 ? "#b08a52" : "#d2ac6e",
    );
}
function desk(c, x, y, s, R) {
  x = Math.round(x);
  y = Math.round(y);
  const w = Math.max(10, Math.round(16 * s)),
    h = Math.max(4, Math.round(5 * s));
  px(c, x - w / 2, y - h - 2, w, 2, "#c9925a");
  px(c, x - w / 2, y - h, w, 1, "#8a5a32");
  px(c, x - w / 2 + 1, y - h + 1, 1, h - 1, "#5a5f6a");
  px(c, x + w / 2 - 2, y - h + 1, 1, h - 1, "#5a5f6a");
  if (R() < 0.75) {
    const bc = ["#2f6bd8", "#e8263a", "#2fae5a", "#1b1f2b", "#ff8a1f"][
      Math.floor(R() * 5)
    ];
    const bx = x - w / 2 + 2 + Math.round(R() * (w - 8));
    px(c, bx, y - h - 7, 5, 5, bc);
    px(c, bx + 1, y - h - 8, 3, 1, shade(bc, -0.3));
    px(c, bx + 1, y - h - 5, 3, 1, shade(bc, 0.25));
  }
  if (R() < 0.5) {
    px(c, x + w / 2 - 6, y - h - 3, 4, 1, "#ffffff");
    px(c, x + w / 2 - 6, y - h - 4, 4, 1, "#4fa8ff");
  }
}
function tank(c, x, y, s) {
  x = Math.round(x);
  y = Math.round(y);
  const w = Math.max(8, Math.round(14 * s)),
    h = Math.max(8, Math.round(14 * s));
  px(c, x - w / 2, y - h, w, h, "#7d8597");
  px(c, x - w / 2, y - h, 2, h, "#9aa3b5");
  px(c, x + w / 2 - 2, y - h, 2, h, "#5d6474");
  for (let k = 3; k < h; k += 4) px(c, x - w / 2, y - h + k, w, 1, "#646b7c");
  px(c, x - w / 2 - 1, y - h - 2, w + 2, 2, "#5d6474");
  px(c, x - 1, y - h - 4, 2, 2, "#5d6474");
  for (const d of [-0.35, 0.35])
    px(c, x + Math.round(d * w) - 1, y, 2, 3, "#4a505e");
}
function acUnit(c, x, y, s) {
  x = Math.round(x);
  y = Math.round(y);
  const w = Math.max(8, Math.round(16 * s)),
    h = Math.max(5, Math.round(8 * s));
  px(c, x - w / 2, y - h, w, h, "#9aa3b5");
  px(c, x - w / 2, y - h, w, 1, "#c4ccd8");
  for (let k = 2; k < w - 2; k += 2)
    px(c, x - w / 2 + k, y - h + 2, 1, h - 4, "#6a7182");
  px(c, x - w / 2, y - 1, w, 1, "#5d6474");
}
/* ---------- DOLCI ---------- */
Object.assign(BACK, {
  dolci(c, w, b, R) {
    grad(c, w, b, [
      [0, "#ffb6d5"],
      [0.6, "#ffd3e6"],
      [1, "#ffe6f1"],
    ]);
    /* arcobaleno */
    const rc = [
        "#ff6b6b",
        "#ffb04a",
        "#ffe24a",
        "#7ee07a",
        "#5fb8ff",
        "#b88cff",
      ],
      cx = w * 0.4,
      cy = b * 1.15;
    for (let i = 0; i < rc.length; i++) {
      c.strokeStyle = rc[i];
      c.lineWidth = 2;
      c.globalAlpha = 0.75;
      c.beginPath();
      c.arc(cx, cy, b * 1.02 - i * 2, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 8; i++) {
      const x = R() * w,
        y = b * (0.1 + R() * 0.5),
        s = R() < 0.5 ? 1 : 0.7;
      cloud(
        c,
        x,
        y,
        s,
        R() < 0.5 ? "#ffffff" : "#f6dcff",
        "rgba(220,150,200,.5)",
      );
    }
    /* scogliere di cioccolato ai lati */
    for (const side of [0, 1]) {
      const x0 = side ? w - 56 : 0;
      for (let x = 0; x < 56; x++) {
        const hh = Math.round(
          b * 0.42 + Math.sin(x * 0.25 + side) * 3 + (side ? x : 56 - x) * 0.25,
        );
        px(c, x0 + x, b - hh, 1, hh, x % 5 === 0 ? "#5a3018" : "#6e3a1e");
        px(c, x0 + x, b - hh, 1, 2, "#9a5a30");
      }
    }
    /* navi di caramelle sullo sfondo */
    for (const sx of [0.36, 0.66]) {
      const x = Math.round(w * sx),
        y = Math.round(b * 0.62);
      px(c, x - 10, y, 20, 4, "#9a5a30");
      px(c, x - 12, y - 1, 24, 1, "#c47a40");
      px(c, x - 8, y + 1, 16, 1, "#ff9ab8");
      px(c, x - 1, y - 14, 1, 14, "#6e3a1e");
      px(c, x - 6, y - 12, 7, 6, "#ffffff");
      px(c, x + 1, y - 10, 5, 5, "#fff2f6");
      px(c, x - 1, y - 16, 4, 2, "#e8263a");
      for (let k = -8; k < 9; k += 4) pell(c, x + k, y + 2, 1, 1, "#ff4d6d");
    }
    /* lecca-lecca giganti, bastoncini e caramelle a sinistra */
    lolli(
      c,
      w * 0.17,
      b * 0.3,
      12,
      ["#ff4d8d", "#ffffff", "#ff9ac4"],
      Math.round(b * 0.6),
    );
    lolli(c, w * 0.08, b * 0.5, 8, ["#5fb8ff", "#ffffff"], Math.round(b * 0.4));
    lolli(
      c,
      w * 0.28,
      b * 0.45,
      6,
      ["#b88cff", "#ffffff"],
      Math.round(b * 0.45),
    );
    px(c, w * 0.22, b * 0.12, 5, Math.round(b * 0.6), "#ffd84a");
    for (let y = Math.round(b * 0.12); y < b * 0.72; y += 4)
      px(c, w * 0.22, y, 5, 1, "#f0a020");
    lolli(
      c,
      w * 0.84,
      b * 0.38,
      7,
      ["#ff4d8d", "#ffffff"],
      Math.round(b * 0.4),
    );
    cane(c, w * 0.9, b - 14, Math.round(b * 0.35), true);
    /* bandiera col cuore */
    {
      const fx = Math.round(w * 0.78),
        fy = Math.round(b * 0.08);
      for (let i = 0; i < Math.round(b * 0.5); i++)
        px(c, fx, fy + i, 1, 1, (i >> 1) % 2 ? "#ffffff" : "#e8263a");
      px(c, fx + 1, fy, 16, 10, "#ffffff");
      px(c, fx + 17, fy + 2, 2, 8, "#f4e8ee");
      pell(c, fx + 7, fy + 4, 2, 2, "#e8263a");
      pell(c, fx + 10, fy + 4, 2, 2, "#e8263a");
      px(c, fx + 6, fy + 5, 6, 2, "#e8263a");
      px(c, fx + 7, fy + 7, 4, 1, "#e8263a");
      px(c, fx + 8, fy + 8, 2, 1, "#e8263a");
    }
    /* recinto a strisce bianche e rosse */
    candyRail(c, 0, w, b - 12, 8);
  },
});
GROUND.dolci = (c, cm, R) => {
  for (let i = 0; i < 120; i++) {
    const q = P(cm, R() * 44 - 22, 0, -6 + R() * 16);
    c.fillStyle = ["#ff4d8d", "#ffd400", "#5fb8ff", "#3ddc84", "#ffffff"][
      i % 5
    ];
    c.fillRect(Math.round(q.x), Math.round(q.y), 2, 1);
  }
};
COURTX.dolci = (c, cm, R) => {
  courtCircle(c, cm, "#ffffff");
  /* dietro al campo: caramelle, liquirizia, cioccolato, cannone di zucchero */
  const back = [
    [-7.2, "lic"],
    [-5.5, "cho"],
    [-3.6, "jar"],
    [-1.6, "can"],
    [2.6, "can"],
    [4.6, "jar"],
    [6.4, "lic"],
    [8.2, "cho"],
  ];
  for (const [x, k] of back) {
    const q = P(cm, x, 0, -5.4),
      s = q.s / 20;
    if (k === "lic")
      for (let j = 0; j < 3; j++)
        pell(
          c,
          q.x,
          q.y - j * 2 * s,
          Math.round((7 - j) * s),
          Math.round(2 * s),
          j % 2 ? "#c92a40" : "#e8455a",
        );
    else if (k === "cho") {
      px(c, q.x - 6 * s, q.y - 4 * s, 12 * s, 4 * s, "#5a3018");
      for (let k2 = 0; k2 < 3; k2++)
        px(c, q.x - 6 * s + k2 * 4 * s, q.y - 4 * s, 1, 4 * s, "#3a1e0e");
    } else if (k === "jar") jar(c, q.x, q.y, s);
    else {
      pell(
        c,
        q.x,
        q.y - 3 * s,
        Math.round(6 * s),
        Math.round(3 * s),
        "#ff7ab0",
      );
      px(c, q.x - 9 * s, q.y - 5 * s, 3 * s, 4 * s, "#ff9ac4");
      px(c, q.x + 6 * s, q.y - 5 * s, 3 * s, 4 * s, "#ff9ac4");
    }
  }
  /* ai lati: barattoli di caramelle */
  for (const sx of [-1, 1])
    for (const z of [-2.6, 0, 2.8]) {
      const q = P(cm, sx * 10.2, 0, z);
      jar(c, q.x, q.y, q.s / 16);
    }
  for (const sx of [-1, 1]) {
    const q = P(cm, sx * 9.4, 0, -3.6);
    candyRail(c, q.x - (sx > 0 ? 0 : 30), q.x + (sx > 0 ? 30 : 0), q.y - 14, 6);
  }
};
/* ---------- AULA ---------- */
Object.assign(BACK, {
  aula(c, w, b, R) {
    c.fillStyle = "#f6e7b8";
    c.fillRect(0, 0, w, b);
    c.fillStyle = "#efdca6";
    for (let y = 4; y < b; y += 8) c.fillRect(0, y, w, 1);
    px(c, 0, 0, w, 3, "#e8d090");
    /* festoni colorati */
    for (const [x0, x1] of [
      [0, w * 0.45],
      [w * 0.55, w],
    ]) {
      for (let x = x0; x < x1; x += 7) {
        const y =
          4 + Math.round(Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 5);
        c.fillStyle = ["#ff5a4e", "#ffd400", "#3ddc84", "#4fa8ff", "#ff8ad0"][
          ((x / 7) | 0) % 5
        ];
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 5, y);
        c.lineTo(x + 2.5, y + 5);
        c.closePath();
        c.fill();
      }
    }
    /* finestre con il cielo */
    for (const fx of [0.26, 0.68]) {
      const x = Math.round(w * fx),
        y = Math.round(b * 0.18),
        ww = Math.round(w * 0.13),
        hh = Math.round(b * 0.42);
      px(c, x - 2, y - 2, ww + 4, hh + 4, "#ffffff");
      grad2(c, x, y, ww, hh, "#8fd3ff", "#d8f1ff");
      px(
        c,
        x + Math.round(ww * 0.1),
        y + hh - 8,
        Math.round(ww * 0.3),
        8,
        "#f0b078",
      );
      px(
        c,
        x + Math.round(ww * 0.12),
        y + hh - 11,
        Math.round(ww * 0.26),
        3,
        "#c4553a",
      );
      px(
        c,
        x + Math.round(ww * 0.55),
        y + hh - 6,
        Math.round(ww * 0.35),
        6,
        "#e7c48e",
      );
      cloud(c, x + ww * 0.6, y + 5, 0.5, "#ffffff");
      px(c, x + Math.round(ww / 2) - 1, y, 2, hh, "#ffffff");
      px(c, x, y + Math.round(hh * 0.45), ww, 2, "#ffffff");
    }
    /* lavagna MATEMATICA */
    {
      const bw = Math.round(w * 0.25),
        bh = Math.round(b * 0.46),
        x = Math.round(w / 2 - bw / 2),
        y = Math.round(b * 0.34);
      px(c, x - 3, y - 3, bw + 6, bh + 6, "#8a5a32");
      px(c, x, y, bw, bh, "#2b4a3a");
      px(c, x, y, bw, 1, "#3a5c4a");
      pixText(
        c,
        "MATEMATICA",
        Math.round(w / 2 - pixW("MATEMATICA") / 2),
        y + 5,
        "#ffd84a",
      );
      c.strokeStyle = "#7fe7ff";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 6, y + bh - 6);
      c.lineTo(x + 10, y + bh - 14);
      c.lineTo(x + 14, y + bh - 6);
      c.closePath();
      c.stroke();
      c.strokeStyle = "#ffffff";
      c.beginPath();
      c.moveTo(x + bw * 0.42, y + bh - 5);
      c.lineTo(x + bw * 0.5, y + bh - 12);
      c.lineTo(x + bw * 0.56, y + bh - 9);
      c.lineTo(x + bw * 0.64, y + bh - 15);
      c.stroke();
      pixText(c, "X=2", x + bw - 16, y + bh - 12, "#ffffff");
      pixText(c, "+", x + bw * 0.25, y + bh - 12, "#ff9ac4");
      px(c, x + bw * 0.3, y + bh + 3, bw * 0.4, 2, "#e8e8e8");
    }
    /* orologio, alfabeto, cartina, pianta */
    {
      const x = Math.round(w * 0.11),
        y = Math.round(b * 0.2);
      pell(c, x, y, 6, 6, "#1b1f2b");
      pell(c, x, y, 5, 5, "#ffffff");
      px(c, x, y - 4, 1, 4, "#1b1f2b");
      px(c, x, y, 3, 1, "#1b1f2b");
    }
    {
      const x = Math.round(w * 0.17),
        y = Math.round(b * 0.14);
      px(c, x, y, 22, 26, "#fffaf0");
      px(c, x, y, 22, 1, "#d8c8a0");
      pixText(c, "ABC", x + 5, y + 3, "#e8263a");
      pixText(c, "DEF", x + 5, y + 10, "#2f6bd8");
      pixText(c, "123", x + 5, y + 17, "#2fae5a");
    }
    {
      const x = Math.round(w * 0.83),
        y = Math.round(b * 0.14);
      px(c, x, y, 20, 24, "#fffaf0");
      c.fillStyle = "#3ddc84";
      c.beginPath();
      c.moveTo(x + 7, y + 4);
      c.lineTo(x + 11, y + 5);
      c.lineTo(x + 13, y + 12);
      c.lineTo(x + 16, y + 18);
      c.lineTo(x + 12, y + 17);
      c.lineTo(x + 10, y + 11);
      c.lineTo(x + 7, y + 8);
      c.closePath();
      c.fill();
      px(c, x + 9, y + 20, 3, 2, "#3ddc84");
    }
    {
      const x = Math.round(w * 0.92),
        y = Math.round(b * 0.62);
      px(c, x - 3, y, 7, 6, "#c4553a");
      for (let k = 0; k < 6; k++)
        pell(
          c,
          x + Math.round(Math.cos(k) * 5),
          y - 3 - Math.round(Math.abs(Math.sin(k * 1.7)) * 6),
          3,
          2,
          k % 2 ? "#2fae5a" : "#3ddc84",
        );
    }
    /* fila di banchi con gli zaini davanti al muro */
    px(c, 0, b - 14, w, 1, "#c9a46a");
    for (let x = 8; x < w; x += 26) desk(c, x, b - 10, 0.9, R);
    boards(c, w, b - 9, R);
  },
});
GROUND.aula = (c, cm, R) => {
  for (let z = -6.2; z < 10; z += 0.5)
    wline(c, cm, [-24, 0, z], [24, 0, z], "rgba(120,70,30,.28)");
  for (let i = 0; i < 70; i++) {
    const x = R() * 48 - 24,
      z = -6 + ((R() * 32) | 0) * 0.5;
    wline(c, cm, [x, 0, z], [x, 0, z + 0.5], "rgba(110,60,25,.35)");
  }
};
COURTX.aula = (c, cm, R) => {
  for (const sx of [-1, 1])
    for (const z of [-2.4, 0.6, 3.4]) {
      const q = P(cm, sx * 10.4, 0, z);
      desk(c, q.x, q.y, q.s / 18, R);
    }
};
/* ---------- NAVE PIRATA ---------- */
Object.assign(BACK, {
  nave(c, w, b, R) {
    grad(c, w, b, [
      [0, "#0b1430"],
      [0.55, "#16264f"],
      [1, "#22386a"],
    ]);
    stars(c, w, b * 0.6, R, 60);
    pell(c, w * 0.27, b * 0.12, 4, 4, "#f4f7ff");
    pell(c, w * 0.27 + 1, b * 0.12 - 1, 3, 3, "#ffffff");
    for (let i = 0; i < 4; i++)
      cloud(
        c,
        R() * w,
        b * (0.1 + R() * 0.3),
        0.8,
        "#2a3a66",
        "rgba(10,16,40,.6)",
      );
    const sy = Math.round(b * 0.55);
    c.fillStyle = "#0e2448";
    c.fillRect(0, sy, w, b - sy);
    c.fillStyle = "#2f5a9a";
    for (let i = 0; i < w / 5; i++) {
      const x = (R() * w) | 0,
        y = sy + 2 + ((R() * (b - sy - 6)) | 0);
      c.fillRect(x, y, 4, 1);
      c.fillStyle = R() < 0.3 ? "#7fb0e8" : "#2f5a9a";
    }
    /* navi lontane */
    for (const sx of [0.2, 0.82]) {
      const x = Math.round(w * sx),
        y = sy - 1;
      px(c, x - 9, y, 18, 3, "#0a1226");
      px(c, x - 1, y - 14, 1, 14, "#0a1226");
      px(c, x - 6, y - 12, 5, 8, "#152447");
      px(c, x + 1, y - 11, 5, 7, "#152447");
      px(c, x - 1, y - 16, 4, 2, "#0a1226");
    }
    /* albero maestro, sartiame e vela */
    const mx = Math.round(w * 0.5);
    px(c, mx - 4, 0, 8, b, "#6a4224");
    px(c, mx - 4, 0, 2, b, "#8a5a32");
    px(c, mx + 2, 0, 2, b, "#4a2c16");
    px(c, mx - 40, 2, 80, 6, "#e8dcc0");
    px(c, mx - 40, 7, 80, 1, "#c4b494");
    c.strokeStyle = "rgba(180,150,100,.8)";
    c.lineWidth = 1;
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) {
        c.beginPath();
        c.moveTo(mx + s * 3, 4);
        c.lineTo(mx + s * (30 + k * 20), b - 14);
        c.stroke();
      }
    for (let k = 0; k < 4; k++) {
      const y = b * 0.25 + k * b * 0.15;
      c.beginPath();
      c.moveTo(mx - 30 - k * 14, y);
      c.lineTo(mx + 30 + k * 14, y);
      c.stroke();
    }
    /* bandiera dei pirati e lanterna */
    {
      const fx = Math.round(w * 0.73),
        fy = Math.round(b * 0.1);
      px(c, fx, fy, 1, Math.round(b * 0.6), "#3a2414");
      px(c, fx + 1, fy, 18, 12, "#14141c");
      pell(c, fx + 10, fy + 5, 3, 3, "#f4f4f4");
      px(c, fx + 8, fy + 8, 5, 2, "#f4f4f4");
      px(c, fx + 9, fy + 4, 1, 1, "#14141c");
      px(c, fx + 11, fy + 4, 1, 1, "#14141c");
      px(c, fx + 5, fy + 9, 11, 1, "#f4f4f4");
    }
    {
      const lx = Math.round(w * 0.28),
        ly = Math.round(b * 0.42);
      px(c, lx, ly - 10, 1, 10, "#3a2414");
      px(c, lx - 3, ly, 7, 8, "#3a2414");
      px(c, lx - 2, ly + 1, 5, 6, "#ffd36b");
      pell(c, lx, ly + 4, 8, 8, "rgba(255,200,90,.18)");
    }
    /* parapetto di legno */
    px(c, 0, b - 14, w, 3, "#8a5a32");
    px(c, 0, b - 14, w, 1, "#b07a46");
    for (let x = 0; x < w; x += 9) px(c, x, b - 11, 3, 9, "#6a4224");
    px(c, 0, b - 3, w, 3, "#5a3418");
  },
});
GROUND.nave = (c, cm, R) => {
  for (let z = -6.2; z < 10; z += 0.45)
    wline(c, cm, [-24, 0, z], [24, 0, z], "rgba(90,55,25,.4)");
  for (let i = 0; i < 90; i++) {
    const x = R() * 48 - 24,
      z = -6 + ((R() * 36) | 0) * 0.45;
    wline(c, cm, [x, 0, z], [x, 0, z + 0.45], "rgba(90,55,25,.45)");
  }
};
COURTX.nave = (c, cm, R) => {
  courtCircle(c, cm, "#4a2c16");
  const items = [
    [-7.4, -5.5, "can"],
    [-5.4, -5.6, "crate"],
    [-2.2, -5.6, "rope"],
    [2.4, -5.6, "anchor"],
    [4.4, -5.5, "crate"],
    [6, -5.6, "rope"],
    [7.6, -5.5, "barrel"],
  ];
  for (const [x, z, k] of items) {
    const q = P(cm, x, 0, z),
      s = q.s / 20;
    if (k === "crate") crate(c, q.x, q.y, s);
    else if (k === "rope") rope(c, q.x, q.y, s);
    else if (k === "barrel") barrel(c, q.x, q.y, s);
    else if (k === "anchor") {
      px(c, q.x - 1, q.y - 12 * s, 2, 11 * s, "#7d8597");
      pell(c, q.x, q.y - 13 * s, 2, 2, "#7d8597");
      px(c, q.x - 5 * s, q.y - 3 * s, 10 * s, 2, "#7d8597");
      px(c, q.x - 6 * s, q.y - 6 * s, 2, 4 * s, "#7d8597");
      px(c, q.x + 5 * s, q.y - 6 * s, 2, 4 * s, "#7d8597");
    } else {
      px(c, q.x - 8 * s, q.y - 6 * s, 16 * s, 4 * s, "#3a3f4c");
      px(c, q.x - 8 * s, q.y - 6 * s, 16 * s, 1, "#6a7182");
      pell(
        c,
        q.x + 8 * s,
        q.y - 4 * s,
        Math.round(2 * s),
        Math.round(2 * s),
        "#14141c",
      );
      pell(
        c,
        q.x - 3 * s,
        q.y - 1,
        Math.round(2 * s),
        Math.round(2 * s),
        "#5a3418",
      );
      pell(
        c,
        q.x + 4 * s,
        q.y - 1,
        Math.round(2 * s),
        Math.round(2 * s),
        "#5a3418",
      );
    }
  }
  for (const sx of [-1, 1])
    for (const [z, k] of [
      [-3, "barrel"],
      [-0.8, "barrel"],
      [1.8, "crate"],
      [3.6, "rope"],
    ]) {
      const q = P(cm, sx * 10.3, 0, z),
        s = q.s / 18;
      if (k === "barrel") {
        barrel(c, q.x, q.y, s);
        barrel(c, q.x + sx * 7 * s, q.y + 2, s);
      } else if (k === "crate") crate(c, q.x, q.y, s);
      else rope(c, q.x, q.y, s);
    }
};
/* ---------- TETTO IN CITTÀ ---------- */
Object.assign(BACK, {
  tetto(c, w, b, R) {
    grad(c, w, b, [
      [0, "#070b1e"],
      [0.6, "#121a3a"],
      [1, "#1c2650"],
    ]);
    stars(c, w, b * 0.4, R, 50);
    let x = 0;
    while (x < w) {
      const bw = 8 + Math.round(R() * 16),
        bh = Math.round(b * (0.25 + R() * 0.55));
      building(
        c,
        x,
        b - 14 - bh,
        bw,
        bh,
        R() < 0.5 ? "#141c3a" : "#1a2448",
        ["#ffd36b", "#ffe9a8", "#7fe7ff"],
        R,
        0.4,
      );
      x += bw + 1;
    }
    /* grattacielo con la guglia */
    {
      const tx = Math.round(w * 0.3),
        th = Math.round(b * 0.92);
      building(
        c,
        tx,
        b - 14 - th,
        10,
        th,
        "#1f2a52",
        ["#ffd36b", "#bfe6ff"],
        R,
        0.5,
      );
      px(c, tx + 4, b - 14 - th - 8, 2, 8, "#9aa3b5");
      px(c, tx + 4, b - 14 - th - 9, 2, 1, "#ff3d5a");
    }
    {
      const tx = Math.round(w * 0.84),
        th = Math.round(b * 0.8);
      building(
        c,
        tx,
        b - 14 - th,
        12,
        th,
        "#1a2448",
        ["#ffd36b", "#ff9ac4"],
        R,
        0.45,
      );
    }
    /* parapetto del tetto */
    px(c, 0, b - 14, w, 1, "#9aa3b5");
    for (let x = 0; x < w; x += 4) px(c, x, b - 13, 1, 9, "#5d6474");
    px(c, 0, b - 8, w, 1, "#7d8597");
    px(c, 0, b - 4, w, 4, "#3a4152");
  },
});
GROUND.tetto = (c, cm, R) => {
  for (let i = 0; i < 300; i++) {
    const q = P(cm, R() * 48 - 24, 0, -6 + R() * 16);
    c.fillStyle = R() < 0.5 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.12)";
    c.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
  }
  /* corsie gialle tratteggiate fuori dal campo */
  for (const x of [-11.5, 11.5, -4.5, 4.5])
    for (let z = -6; z < 10; z += 1.1)
      wline(c, cm, [x, 0, z], [x, 0, z + 0.55], "#f2c230");
  for (let x = -24; x < 24; x += 1.1)
    wline(c, cm, [x, 0, -5.6], [x + 0.55, 0, -5.6], "#f2c230");
};
COURTX.tetto = (c, cm, R) => {
  courtCircle(c, cm, "#f2c230");
  wline(c, cm, [0, 0, -4], [0, 0, 4], "#f2c230", 2);
  const items = [
    [-8.6, "tank"],
    [-6.2, "ac"],
    [-3.4, "vent"],
    [3.2, "ac"],
    [6.4, "ac"],
    [8.4, "tank"],
  ];
  for (const [x, k] of items) {
    const q = P(cm, x, 0, -5.9),
      s = q.s / 20;
    if (k === "tank") tank(c, q.x, q.y, s);
    else if (k === "ac") acUnit(c, q.x, q.y, s);
    else {
      px(c, q.x - 10 * s, q.y - 5 * s, 20 * s, 4 * s, "#9aa3b5");
      px(c, q.x - 10 * s, q.y - 5 * s, 20 * s, 1, "#c4ccd8");
      px(c, q.x + 8 * s, q.y - 9 * s, 3 * s, 8 * s, "#7d8597");
    }
  }
};
/* cerchio di centrocampo (sotto la rete, come negli screenshot) */
function courtCircle(c, cm, col) {
  let p0 = null;
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU,
      q = [Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9];
    if (p0) wline(c, cm, p0, q, col);
    p0 = q;
  }
}
function grad2(c, x, y, w, h, a, b2) {
  for (let i = 0; i < h; i++) {
    c.fillStyle = mixC8(a, b2, i / Math.max(1, h - 1));
    c.fillRect(x, y + i, w, 1);
  }
}
/* parti animate dei campi nuovi */
function courtAnim25(c, K, id, t, b) {
  if (id === "dolci") {
    for (let i = 0; i < 10; i++) {
      const y = (t * 10 + i * 31) % Math.max(1, b - 16),
        x = (i * 47 + Math.sin(t + i) * 5) % LW;
      c.fillStyle = ["#ff4d8d", "#ffd400", "#5fb8ff", "#ffffff"][i % 4];
      c.fillRect(Math.round(x) * K, Math.round(y) * K, K, K);
    }
    return true;
  }
  if (id === "nave") {
    c.fillStyle = "rgba(127,176,232,.7)";
    const sy = Math.round(b * 0.55);
    for (let i = 0; i < 10; i++) {
      const x = ((i * 83 + t * (5 + (i % 3) * 3)) % (LW + 20)) - 10;
      c.fillRect(
        Math.round(x) * K,
        (sy + 2 + ((i * 7) % Math.max(1, b - sy - 18))) * K,
        4 * K,
        K,
      );
    }
    const lx = Math.round(LW * 0.28),
      ly = Math.round(b * 0.42);
    if (((t * 6) | 0) % 5) {
      c.fillStyle = "rgba(255,210,110,.9)";
      c.fillRect((lx - 1) * K, (ly + 2) * K, 3 * K, 3 * K);
    }
    return true;
  }
  if (id === "tetto") {
    for (let i = 0; i < 16; i++) {
      if ((t * 0.7 + i * 0.37) % 1 < 0.15) continue;
      c.fillStyle = i % 3 ? "#ffd36b" : "#7fe7ff";
      c.fillRect(
        ((i * 61) % LW) * K,
        (Math.round(b * 0.35) + ((i * 13) % Math.max(1, Math.round(b * 0.5)))) *
          K,
        K,
        K,
      );
    }
    const tx = Math.round(LW * 0.3) + 4;
    if (((t * 2) | 0) % 2) {
      c.fillStyle = "#ff3d5a";
      c.fillRect(tx * K, Math.round(b - 14 - b * 0.92 - 9) * K, 2 * K, K);
    }
    return true;
  }
  if (id === "aula") {
    const x = Math.round(LW * 0.11),
      y = Math.round(b * 0.2),
      a = t * 0.8;
    c.fillStyle = "#e8263a";
    for (let k = 1; k < 4; k++)
      c.fillRect(
        Math.round(x + Math.cos(a) * k) * K,
        Math.round(y + Math.sin(a) * k) * K,
        K,
        K,
      );
    return true;
  }
  return false;
}
