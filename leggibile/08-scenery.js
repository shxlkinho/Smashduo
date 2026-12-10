/* ============ SCENOGRAFIE PIXEL ============ */
function boards(c, w, y, R, dark) {
  const words = ["SMASH DUO", "UPTOYOU", "OPEN MATCH", "STAGIONE 2"];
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
  if (typeof GROUND !== "undefined" && GROUND[ct.id])
    GROUND[ct.id](c, cm, mulberry(ct.seed + 7));
  (BACK[ct.id] || BACK.lido)(c, w, back, R);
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
  /* v2.5: oggetti attorno al campo e segni extra dei campi nuovi */
  if (typeof COURTX !== "undefined" && COURTX[ct.id])
    COURTX[ct.id](c, cm, mulberry(ct.seed + 11));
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
/* ---------- v1.4: 10 campi nuovi ---------- */
function bands(c, w, b, cols) {
  const n = cols.length;
  for (let i = 0; i < n; i++) {
    c.fillStyle = cols[i];
    c.fillRect(0, Math.round((b * i) / n), w, Math.ceil(b / n) + 1);
  }
}
function stars(c, w, h, R, n, col = "#fff") {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = R() * w,
      y = R() * h;
    c.fillRect(x | 0, y | 0, 1, 1);
    if (R() < 0.08) {
      c.fillRect((x | 0) - 1, y | 0, 3, 1);
      c.fillRect(x | 0, (y | 0) - 1, 1, 3);
    }
  }
}
function palmS(c, x, y, h, trunk, leaf, R) {
  x = Math.round(x);
  for (let i = 0; i < h; i++) {
    c.fillStyle = i % 3 ? trunk : shade(trunk, -0.25);
    c.fillRect(x + Math.round(Math.sin((i / h) * 1.6) * h * 0.12), y - i, 2, 1);
  }
  const tx = x + Math.round(Math.sin(1.6) * h * 0.12),
    ty = y - h;
  c.fillStyle = leaf;
  for (const [dx, dy, l] of [
    [-1, 0, 7],
    [1, 0, 7],
    [-1, -1, 5],
    [1, -1, 5],
    [0, -1, 3],
  ]) {
    for (let k = 0; k < l; k++) {
      c.fillRect(
        tx + dx * k,
        ty +
          dy * Math.round(k * 0.5) +
          Math.round(k * k * 0.06) +
          (dy ? -1 : 0),
        2,
        1,
      );
    }
  }
  c.fillStyle = shade(leaf, -0.3);
  c.fillRect(tx, ty + 1, 2, 2);
}
function mountains(c, w, base, R, col, hmin, hmax, step = 10) {
  let x = 0,
    y = base - hmin;
  c.fillStyle = col;
  while (x < w) {
    const ny = base - hmin - Math.round(R() * (hmax - hmin));
    const s = Math.max(4, Math.round(R() * step) + 4);
    for (let i = 0; i < s; i++) {
      const yy = Math.round(lerp(y, ny, i / s));
      c.fillRect(x + i, yy, 1, base - yy);
    }
    x += s;
    y = ny;
  }
}
function sea(c, w, y, b, R, c1, c2) {
  c.fillStyle = c1;
  c.fillRect(0, y, w, b - y);
  c.fillStyle = c2;
  c.fillRect(0, y, w, 1);
  c.fillStyle = "rgba(255,255,255,.5)";
  for (let i = 0; i < w / 14; i++)
    c.fillRect((R() * w) | 0, y + 2 + ((R() * (b - y - 4)) | 0), 3, 1);
}
Object.assign(BACK, {
  sakura(c, w, b, R) {
    bands(c, w, b, ["#f6c9d8", "#f8d6e2", "#fbe3ea", "#fde9e1"]);
    pell(c, w * 0.8, b * 0.25, 6, 6, "#fff6f0");
    const fx = Math.round(w * 0.35);
    for (let i = 0; i < 22; i++) {
      c.fillStyle = i < 6 ? "#ffffff" : "#8a7fb8";
      c.fillRect(fx - i * 2, Math.round(b * 0.25) + i, i * 4 + 2, 1);
    }
    mountains(c, w, b - 10, R, "#9d8fc4", 4, 10);
    for (let i = 0; i < 7; i++) {
      const x = (R() * w) | 0,
        y = b - 10;
      c.fillStyle = "#5a3a2e";
      c.fillRect(x, y - 10, 2, 10);
      c.fillStyle = i % 2 ? "#ff9ec4" : "#ffc2da";
      pell(c, x + 1, y - 13, 7, 4, c.fillStyle);
      c.fillStyle = "#ff7fb0";
      c.fillRect(x - 3, y - 14, 2, 1);
      c.fillRect(x + 4, y - 12, 2, 1);
    }
    const px0 = Math.round(w * 0.62);
    c.fillStyle = "#c0392b";
    for (let k = 0; k < 3; k++) {
      c.fillRect(px0 - 8 + k * 2, b - 14 - k * 6, 16 - k * 4, 2);
      c.fillStyle = "#7a2a20";
      c.fillRect(px0 - 2, b - 12 - k * 6, 4, 4);
      c.fillStyle = "#c0392b";
    }
    boards(c, w, b - 9, R);
  },
  ghiaccio(c, w, b, R) {
    bands(c, w, b, ["#081430", "#0c1d45", "#12295a", "#1a3a70"]);
    stars(c, w, b * 0.6, R, 50);
    for (let x = 0; x < w; x++) {
      const y = Math.round(
        b * 0.25 + Math.sin(x * 0.05) * 5 + Math.sin(x * 0.013) * 6,
      );
      c.fillStyle = "rgba(61,255,170,.45)";
      c.fillRect(x, y, 1, 6);
      c.fillStyle = "rgba(178,92,255,.3)";
      c.fillRect(x, y + 6, 1, 4);
    }
    mountains(c, w, b - 10, R, "#cfe3f5", 10, 26, 12);
    mountains(c, w, b - 10, R, "#9ec3e6", 4, 12, 8);
    for (let i = 0; i < 3; i++) {
      const x = (R() * w) | 0;
      pell(c, x, b - 12, 6, 4, "#ffffff");
      c.fillStyle = "#7aa7cf";
      c.fillRect(x - 2, b - 12, 4, 2);
    }
    c.fillStyle = "#eaf4ff";
    c.fillRect(0, b - 11, w, 2);
    boards(c, w, b - 9, R, true);
  },
  vulcano(c, w, b, R) {
    bands(c, w, b, ["#1a0808", "#2e0c0a", "#4a120c", "#6e1e0e"]);
    const vx = Math.round(w * 0.55);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i < 3 ? "#ff8a1f" : "#2a1612";
      c.fillRect(vx - 4 - i * 2, Math.round(b * 0.3) + i, 8 + i * 4, 1);
    }
    c.fillStyle = "#ffb21f";
    for (let i = 0; i < 14; i++)
      c.fillRect(
        vx - 6 + ((R() * 12) | 0),
        Math.round(b * 0.3) - ((R() * 14) | 0),
        2,
        2,
      );
    c.fillStyle = "#ff5a1f";
    for (let i = 0; i < 5; i++) {
      const s = vx - 4 - i * 3;
      c.fillRect(s, Math.round(b * 0.3) + i * 6, 2, 6);
    }
    c.fillStyle = "rgba(255,140,40,.6)";
    for (let i = 0; i < 30; i++)
      c.fillRect((R() * w) | 0, (R() * b * 0.6) | 0, 1, 1);
    mountains(c, w, b - 10, R, "#221210", 3, 9);
    boards(c, w, b - 9, R, true);
  },
  giungla(c, w, b, R) {
    bands(c, w, b, ["#7fd6c2", "#9ae0c8", "#b6ead0"]);
    mountains(c, w, b - 8, R, "#2f7d4a", 14, 30, 8);
    const wx = Math.round(w * 0.3);
    c.fillStyle = "#bff3ff";
    c.fillRect(wx, Math.round(b * 0.2), 8, b - 8 - Math.round(b * 0.2));
    c.fillStyle = "#e8fcff";
    for (let y = Math.round(b * 0.2); y < b - 10; y += 3)
      c.fillRect(wx + (y % 5), y, 2, 1);
    pell(c, wx + 4, b - 10, 8, 2, "#e8fcff");
    for (let i = 0; i < 10; i++) {
      const x = (R() * w) | 0;
      c.fillStyle = i % 2 ? "#1f6b3a" : "#2b8a4a";
      pell(c, x, b - 14 - ((R() * 8) | 0), 6 + ((R() * 5) | 0), 5, c.fillStyle);
    }
    c.fillStyle = "#1f5e33";
    for (let i = 0; i < 8; i++) {
      const x = (R() * w) | 0;
      c.fillRect(x, 0, 1, 8 + ((R() * 14) | 0));
    }
    boards(c, w, b - 9, R);
  },
  oasi(c, w, b, R) {
    bands(c, w, b, ["#ffcf7a", "#ffd98c", "#ffe3a0", "#fff0c2"]);
    pell(c, w * 0.2, b * 0.3, 7, 7, "#fff8e0");
    for (const [x0, h] of [
      [0.7, 26],
      [0.82, 18],
    ]) {
      const x = Math.round(w * x0);
      for (let i = 0; i < h; i++) {
        c.fillStyle = (i >> 1) % 2 ? "#d9a656" : "#c99446";
        c.fillRect(x - i, b - 10 - h + i, 2 * i + 1, 1);
        c.fillStyle = "#b5833a";
        c.fillRect(x + 1, b - 10 - h + i, i, 1);
      }
    }
    for (let i = 0; i < 3; i++) {
      let x = 0;
      const y0 = b - 10 - i * 4;
      c.fillStyle = ["#e8b860", "#ddb058", "#d2a24c"][i];
      for (x = 0; x < w; x++) {
        const y = y0 - Math.round(Math.sin(x * 0.04 + i * 2) * 3 + 3);
        c.fillRect(x, y, 1, b - y);
      }
    }
    pell(c, w * 0.45, b - 10, 14, 2, "#3fb6d8");
    palmS(c, w * 0.38, b - 10, 14, "#7a5532", "#3f9e4a", R);
    palmS(c, w * 0.52, b - 10, 12, "#7a5532", "#3f9e4a", R);
    c.fillStyle = "#5a3a1a";
    const cx = Math.round(w * 0.9);
    c.fillRect(cx, b - 16, 6, 3);
    c.fillRect(cx + 4, b - 19, 2, 3);
    c.fillRect(cx, b - 13, 1, 3);
    c.fillRect(cx + 5, b - 13, 1, 3);
    boards(c, w, b - 9, R);
  },
  luna(c, w, b, R) {
    c.fillStyle = "#04050c";
    c.fillRect(0, 0, w, b);
    stars(c, w, b, R, 90);
    const ex = Math.round(w * 0.75),
      ey = Math.round(b * 0.3);
    pell(c, ex, ey, 11, 11, "#2a6fd6");
    c.fillStyle = "#3ddc84";
    c.fillRect(ex - 6, ey - 4, 5, 3);
    c.fillRect(ex + 2, ey + 2, 6, 4);
    c.fillStyle = "#ffffff";
    c.fillRect(ex - 8, ey - 8, 6, 1);
    c.fillRect(ex + 1, ey - 9, 4, 1);
    mountains(c, w, b - 9, R, "#5d606a", 3, 10);
    for (let i = 0; i < 6; i++) pell(c, R() * w, b - 11, 3, 1, "#43464f");
    c.fillStyle = "#c0c4cc";
    const bx = Math.round(w * 0.2);
    c.fillRect(bx, b - 18, 14, 8);
    pell(c, bx + 7, b - 18, 7, 4, "#e2e5ea");
    c.fillStyle = "#7fe7ff";
    c.fillRect(bx + 3, b - 15, 2, 2);
    c.fillRect(bx + 9, b - 15, 2, 2);
    boards(c, w, b - 9, R, true);
  },
  lome(c, w, b, R) {
    bands(c, w, b, ["#4fb8f0", "#6cc6f2", "#8ad3f3", "#ffe1a8"]);
    pell(c, w * 0.15, b * 0.35, 6, 6, "#fff2c4");
    sea(c, w, Math.round(b * 0.5), b - 14, R, "#1d8fd0", "#5fc0f0");
    const boatC = [
      ["#e63b2e", "#ffc21a"],
      ["#0b6b3a", "#ffc21a"],
      ["#ffc21a", "#e63b2e"],
      ["#1f5fff", "#ffffff"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = Math.round(w * (0.1 + i * 0.24)),
        y = b - 15,
        [a, k] = boatC[i];
      c.fillStyle = a;
      c.fillRect(x, y, 16, 3);
      c.fillRect(x + 1, y + 3, 14, 1);
      c.fillStyle = k;
      c.fillRect(x, y + 1, 16, 1);
      c.fillStyle = "#3a2a1a";
      c.fillRect(x + 7, y - 8, 1, 8);
    }
    c.fillStyle = "#f3dca6";
    c.fillRect(0, b - 12, w, 3);
    for (let i = 0; i < 8; i++)
      palmS(
        c,
        (i * w) / 7 + R() * 10,
        b - 10,
        12 + ((R() * 8) | 0),
        "#7a5532",
        "#2f9e5a",
        R,
      );
    for (let x = 0; x < w; x += 6) {
      c.fillStyle = ["#0b6b3a", "#ffc21a", "#e63b2e"][((x / 6) | 0) % 3];
      c.fillRect(x, 4 + Math.round(Math.sin(x * 0.12) * 2), 3, 3);
    }
    boards(c, w, b - 9, R);
  },
  retro(c, w, b, R) {
    const G = ["#0f380f", "#306230", "#8bac0f", "#9bbc0f"];
    c.fillStyle = G[3];
    c.fillRect(0, 0, w, b);
    c.fillStyle = G[2];
    for (let y = 0; y < b; y += 2)
      for (let x = (y / 2) % 2; x < w; x += 2)
        if (y > b * 0.4) c.fillRect(x, y, 1, 1);
    pell(c, w * 0.8, b * 0.25, 5, 5, G[2]);
    for (let i = 0; i < 4; i++) {
      const x = (R() * w) | 0,
        y = (b * 0.1 + R() * b * 0.2) | 0;
      c.fillStyle = G[2];
      c.fillRect(x, y, 12, 2);
      c.fillRect(x + 2, y - 2, 6, 2);
    }
    mountains(c, w, b - 10, R, G[1], 5, 16, 6);
    for (let i = 0; i < 5; i++) {
      const x = (R() * w) | 0;
      c.fillStyle = G[0];
      c.fillRect(x, b - 18, 6, 8);
      c.fillStyle = G[2];
      c.fillRect(x + 1, b - 17, 4, 2);
    }
    pixText(
      c,
      "PRESS START",
      Math.round(w * 0.5 - 22),
      Math.round(b * 0.4),
      G[0],
    );
    c.fillStyle = G[0];
    c.fillRect(0, b - 10, w, 1);
    boards(c, w, b - 9, R, true);
  },
  pirati(c, w, b, R) {
    bands(c, w, b, ["#3a1d4a", "#a8355a", "#f06a3a", "#ffb24a"]);
    pell(c, w * 0.5, b * 0.62, 10, 10, "#ffe08a");
    sea(c, w, Math.round(b * 0.62), b - 11, R, "#24497a", "#ff9a4a");
    const sx = Math.round(w * 0.72),
      sy = Math.round(b * 0.62);
    c.fillStyle = "#2a1810";
    c.fillRect(sx - 14, sy - 4, 28, 4);
    c.fillRect(sx - 12, sy, 24, 2);
    c.fillRect(sx - 1, sy - 26, 2, 22);
    c.fillRect(sx + 8, sy - 20, 1, 16);
    c.fillStyle = "#e8dcc0";
    c.fillRect(sx - 9, sy - 24, 18, 10);
    c.fillRect(sx + 3, sy - 18, 10, 8);
    c.fillStyle = "#111";
    c.fillRect(sx - 2, sy - 30, 6, 4);
    c.fillStyle = "#fff";
    c.fillRect(sx, sy - 29, 2, 2);
    palmS(c, w * 0.08, b - 10, 18, "#5a3a22", "#1f6b3a", R);
    palmS(c, w * 0.92, b - 10, 15, "#5a3a22", "#1f6b3a", R);
    c.fillStyle = "#8a5a2a";
    const tx = Math.round(w * 0.2);
    c.fillRect(tx, b - 15, 9, 5);
    c.fillStyle = "#ffd400";
    c.fillRect(tx + 1, b - 16, 7, 1);
    c.fillRect(tx + 3, b - 13, 3, 1);
    boards(c, w, b - 9, R);
  },
  stadio(c, w, b, R) {
    c.fillStyle = "#070a1a";
    c.fillRect(0, 0, w, b);
    for (const x0 of [0.08, 0.92]) {
      const x = Math.round(w * x0);
      c.fillStyle = "#3a3f55";
      c.fillRect(x, 6, 2, b - 14);
      c.fillStyle = "#fffbe0";
      c.fillRect(x - 5, 3, 12, 4);
      c.fillStyle = "rgba(255,251,224,.08)";
      for (let i = 0; i < 30; i++) c.fillRect(x - 5 - i, 7 + i, 12 + i * 2, 1);
    }
    crowd(c, w, Math.round(b * 0.25), b - 9, R, "#141a38");
    const jx = Math.round(w * 0.5 - 20);
    c.fillStyle = "#111";
    c.fillRect(jx, 2, 40, Math.round(b * 0.2));
    c.fillStyle = "#1d2a5a";
    c.fillRect(jx + 2, 4, 36, Math.round(b * 0.2) - 4);
    pixText(c, "SMASH", jx + 10, 6, "#ffd400");
    boards(c, w, b - 9, R, true);
  },
});
