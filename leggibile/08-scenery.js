/* ============ SCENOGRAFIE PIXEL ============ */
function boards(c, w, y, R, dark) {
  const words = ["SMASH DUO", "UPTOYOU", "OPEN MATCH", "STAGIONE 1"];
  let x = 0,
    i = 0;
  while (x < w) {
    const bw = 64;
    const bgc = dark
      ? i % 2
        ? "#101425"
        : "#141a30"
      : i % 2
        ? "#ffffff"
        : "#ffd400";
    c.fillStyle = bgc;
    c.fillRect(x, y, bw, 9);
    c.fillStyle = "rgba(0,0,0,.25)";
    c.fillRect(x, y + 8, bw, 1);
    const t = words[i % words.length];
    pixText(
      c,
      t,
      x + Math.round((bw - pixW(t)) / 2),
      y + 2,
      dark ? ["#3cf2ff", "#ff3fa4", "#ffd400"][i % 3] : "#111",
    );
    c.fillStyle = "#000";
    c.fillRect(x + bw - 1, y, 1, 9);
    x += bw;
    i++;
  }
}
function crowd(c, w, y0, y1, R, bgc) {
  c.fillStyle = bgc;
  c.fillRect(0, y0, w, y1 - y0);
  const cols = [
      "#ff5a4e",
      "#ffd400",
      "#ffffff",
      "#2f7bff",
      "#3ddc84",
      "#ff9ad5",
      "#19c3ff",
    ],
    sks = ["#e2a877", "#7a4a2a", "#f1c6a0", "#5e3a22", "#c98d5e"];
  for (let y = y0 + 2; y < y1 - 1; y += 4) {
    c.fillStyle = "rgba(0,0,0,.25)";
    c.fillRect(0, y + 3, w, 1);
    for (let x = ((y / 4) % 2) * 2; x < w; x += 4) {
      if (R() < 0.12) continue;
      c.fillStyle = cols[Math.floor(R() * cols.length)];
      c.fillRect(x, y + 1, 3, 2);
      c.fillStyle = sks[Math.floor(R() * sks.length)];
      c.fillRect(x + 1, y, 1, 1);
    }
  }
}
const BACK = {
  lido(c, w, b, R) {
    c.fillStyle = "#5cc4ff";
    c.fillRect(0, 0, w, b);
    c.fillStyle = "#86d6ff";
    c.fillRect(0, Math.round(b * 0.25), w, Math.round(b * 0.15));
    pell(c, w * 0.84, b * 0.22, 5, 5, "#fff2b0");
    for (let i = 0; i < 4; i++) {
      const x = R() * w,
        y = b * (0.1 + R() * 0.15);
      c.fillStyle = "#fff";
      c.fillRect(x, y, 14, 3);
      c.fillRect(x + 3, y - 2, 7, 2);
    }
    const sy = Math.round(b * 0.45);
    c.fillStyle = "#1f8ed8";
    c.fillRect(0, sy, w, b - sy);
    c.fillStyle = "#3aa9ee";
    c.fillRect(0, sy, w, 2);
    c.fillStyle = "rgba(255,255,255,.7)";
    for (let i = 0; i < 30; i++)
      c.fillRect(R() * w, sy + 3 + R() * (b - sy - 14), 4, 1);
    crowd(c, w, b - 20, b - 9, R, "#e3c385");
    boards(c, w, b - 9, R);
  },
  laguna(c, w, b, R) {
    c.fillStyle = "#4fd2ff";
    c.fillRect(0, 0, w, b);
    pell(c, w * 0.15, b * 0.2, 5, 5, "#fffbe0");
    const sy = Math.round(b * 0.4);
    c.fillStyle = "#14c4c8";
    c.fillRect(0, sy, w, b - sy);
    c.fillStyle = "#6fe6de";
    c.fillRect(0, sy + 6, w, 2);
    for (let i = 0; i < 6; i++) {
      const x = Math.round(R() * w),
        y = b - 12;
      c.fillStyle = "#7a5532";
      c.fillRect(x, y - 14, 2, 14);
      c.fillStyle = "#2f9e5a";
      c.fillRect(x - 5, y - 16, 12, 2);
      c.fillRect(x - 3, y - 18, 8, 2);
      c.fillRect(x - 6, y - 14, 3, 2);
      c.fillRect(x + 5, y - 14, 3, 2);
    }
    c.fillStyle = "#f3dca6";
    c.fillRect(0, b - 12, w, 3);
    boards(c, w, b - 9, R);
  },
  piazza(c, w, b, R) {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ["#ff7a5a", "#ff9a62", "#ffb86c", "#ffd38a"][i];
      c.fillRect(0, Math.round((b * i) / 4), w, Math.ceil(b / 4));
    }
    pell(c, w * 0.5, b * 0.55, 9, 9, "#fff1c4");
    for (let i = 0; i < 9; i++) {
      const x = Math.round(R() * w),
        th = Math.round(b * (0.45 + R() * 0.4)),
        tw = 5 + Math.round(R() * 4);
      c.fillStyle = i % 2 ? "#9b6346" : "#86533a";
      c.fillRect(x, b - th, tw, th);
      for (let k = 0; k < tw; k += 2) c.fillRect(x + k, b - th - 2, 1, 2);
      c.fillStyle = "#3a2216";
      for (let y = b - th + 4; y < b - 14; y += 6)
        c.fillRect(x + Math.floor(tw / 2), y, 1, 2);
    }
    let x = 0;
    while (x < w) {
      const bw = 18 + Math.round(R() * 16),
        bh = 10 + Math.round(R() * 10);
      c.fillStyle = ["#e7b47e", "#f0c793", "#d99c6a", "#eccf9f"][
        Math.floor(R() * 4)
      ];
      c.fillRect(x, b - 9 - bh, bw, bh);
      c.fillStyle = "#c4553a";
      c.fillRect(x, b - 9 - bh - 2, bw, 2);
      c.fillStyle = "#3f6b4a";
      for (let wy = b - 9 - bh + 3; wy < b - 11; wy += 5)
        for (let wx = x + 3; wx < x + bw - 3; wx += 5) c.fillRect(wx, wy, 2, 3);
      x += bw;
    }
    boards(c, w, b - 9, R);
  },
  palazzetto(c, w, b, R) {
    c.fillStyle = "#0e1430";
    c.fillRect(0, 0, w, b);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = "#fffbe0";
      c.fillRect(Math.round(w * (0.08 + i * 0.17)), 1, 10, 2);
    }
    crowd(c, w, 5, b - 9, R, "#1b2550");
    boards(c, w, b - 9, R, true);
  },
  neon(c, w, b, R) {
    c.fillStyle = "#0b0624";
    c.fillRect(0, 0, w, b);
    c.fillStyle = "#fff";
    for (let i = 0; i < 40; i++) c.fillRect(R() * w, R() * b * 0.5, 1, 1);
    let x = 0;
    while (x < w) {
      const bw = 10 + Math.round(R() * 18),
        bh = Math.round(b * (0.3 + R() * 0.6));
      c.fillStyle = R() < 0.5 ? "#150c35" : "#1d1145";
      c.fillRect(x, b - 9 - bh, bw, bh);
      for (let wy = b - 9 - bh + 2; wy < b - 11; wy += 3)
        for (let wx = x + 2; wx < x + bw - 2; wx += 3)
          if (R() < 0.3) {
            c.fillStyle = R() < 0.7 ? "#ffd36b" : "#7fe7ff";
            c.fillRect(wx, wy, 1, 1);
          }
      x += bw + 1;
    }
    pixText(c, "SMASH", Math.round(w * 0.2), Math.round(b * 0.3), "#ff3fa4", 2);
    pixText(c, "DUO", Math.round(w * 0.7), Math.round(b * 0.35), "#2ff3ff", 2);
    boards(c, w, b - 9, R, true);
  },
};
function drawBG(c, cm, ct, w, h) {
  const R = mulberry(ct.seed);
  c.imageSmoothingEnabled = false;
  const BZ = -6.2;
  const back = clamp(Math.round(P(cm, 0, 0, BZ).y), 12, h);
  c.fillStyle = ct.g1;
  c.fillRect(0, back, w, h - back);
  for (let x = -24; x < 24; x += 2) {
    if (((x + 24) / 2) % 2) continue;
    poly(c, cm, [
      [x, 0, BZ],
      [x + 2, 0, BZ],
      [x + 2, 0, 10],
      [x, 0, 10],
    ]);
    c.fillStyle = ct.g2;
    c.fill();
  }
  if (ct.id === "piazza") {
    c.fillStyle = "rgba(60,35,20,.18)";
    for (let z = -6; z < 10; z += 1.5)
      wline(c, cm, [-24, 0, z], [24, 0, z], "rgba(60,35,20,.22)");
  }
  if (ct.id === "neon") {
    for (let x = -24; x <= 24; x += 2)
      wline(c, cm, [x, 0, BZ], [x, 0, 10], "rgba(60,242,255,.18)");
    for (let z = -6; z < 10; z += 2)
      wline(c, cm, [-24, 0, z], [24, 0, z], "rgba(60,242,255,.18)");
  }
  BACK[ct.id](c, w, back, R);
  // campo
  poly(c, cm, [
    [-8, 0, -4],
    [8, 0, -4],
    [8, 0, 4],
    [-8, 0, 4],
  ]);
  c.fillStyle = ct.c1;
  c.fill();
  for (let x = -8; x < 8; x += 2) {
    if (((x + 8) / 2) % 2) continue;
    poly(c, cm, [
      [x, 0, -4],
      [x + 2, 0, -4],
      [x + 2, 0, 4],
      [x, 0, 4],
    ]);
    c.fillStyle = ct.c2;
    c.fill();
  }
  if (ct.sand) {
    for (let i = 0; i < 260; i++) {
      const q = P(cm, R() * 16 - 8, 0, R() * 8 - 4);
      c.fillStyle = R() < 0.5 ? "rgba(120,80,30,.18)" : "rgba(255,255,255,.3)";
      c.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
    }
  }
  const L = ct.line;
  wline(c, cm, [-8, 0, -4], [8, 0, -4], L);
  wline(c, cm, [8, 0, -4], [8, 0, 4], L);
  wline(c, cm, [8, 0, 4], [-8, 0, 4], L);
  wline(c, cm, [-8, 0, 4], [-8, 0, -4], L);
  const q1 = P(cm, -8, 0, 4),
    q2 = P(cm, 8, 0, 4);
  pline(c, q1.x, q1.y + 1, q2.x, q2.y + 1, L);
  if (!ct.sand) {
    wline(c, cm, [0, 0, -4], [0, 0, 4], L);
    wline(c, cm, [-3, 0, -4], [-3, 0, 4], L);
    wline(c, cm, [3, 0, -4], [3, 0, 4], L);
  }
  return back;
}
function buildBG() {
  if (!GM.court || !GM.cam) return;
  const b = document.createElement("canvas");
  b.width = LW;
  b.height = LH;
  const c = b.getContext("2d");
  GM.back = drawBG(c, GM.cam, GM.court, LW, LH);
  GM.bg = b;
}
