/* ============ v1.7: 7 CAMPI NUOVI ============
   Spiaggia (base), Paradiso, Inferno, Olimpiadi (pubblico che fa i cori), Giungla, Spazio, Neon.
   BACK = sfondo fisso fino all'orizzonte, GROUND = dettagli sul terreno fuori dal campo, ANIM = parti animate (disegnate ogni frame). */
function grad(c, w, b, stops) {
  for (let y = 0; y < b; y++) {
    const t = y / Math.max(1, b - 1);
    let i = 0;
    while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
    const [t0, c0] = stops[i],
      [t1, c1] = stops[i + 1];
    const k = clamp((t - t0) / (t1 - t0), 0, 1);
    c.fillStyle = mixC8(c0, c1, k);
    c.fillRect(0, y, w, 1);
  }
}
function mixC8(a, b, k) {
  const A = parseInt(a.slice(1), 16),
    B = parseInt(b.slice(1), 16);
  const r = Math.round((A >> 16) + ((B >> 16) - (A >> 16)) * k),
    g = Math.round(
      ((A >> 8) & 255) + (((B >> 8) & 255) - ((A >> 8) & 255)) * k,
    ),
    bl = Math.round((A & 255) + ((B & 255) - (A & 255)) * k);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}
function cloud(c, x, y, s, col, sh) {
  x = Math.round(x);
  y = Math.round(y);
  pell(c, x, y, 7 * s, 3 * s, col);
  pell(c, x - 6 * s, y + 1 * s, 5 * s, 2 * s, col);
  pell(c, x + 7 * s, y + 1 * s, 5 * s, 2 * s, col);
  pell(c, x + 2 * s, y - 2 * s, 5 * s, 3 * s, col);
  if (sh) {
    c.fillStyle = sh;
    c.fillRect(x - 10 * s, y + 2 * s + 1, 21 * s, 1);
  }
}
/* tribune a gradoni con pubblico: tipo di tifosi diverso per ogni campo */
function stands(c, w, y0, y1, R, o) {
  const rows = Math.floor((y1 - y0) / 4);
  c.fillStyle = o.bg;
  c.fillRect(0, y0, w, y1 - y0);
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * 4;
    c.fillStyle = o.step;
    c.fillRect(0, y + 3, w, 1);
    for (let x = (r % 2) * 2; x < w; x += 4) {
      if (R() < (o.gap || 0.08)) continue;
      const body = o.body[Math.floor(R() * o.body.length)];
      c.fillStyle = body;
      c.fillRect(x, y + 1, 3, 2);
      c.fillStyle = o.skin[Math.floor(R() * o.skin.length)];
      c.fillRect(x + 1, y, 1, 1);
      if (o.beanie) {
        c.fillStyle = o.beanie[Math.floor(R() * o.beanie.length)];
        c.fillRect(x, y - 1, 3, 1);
        c.fillStyle = "#ffffff";
        c.fillRect(x + 1, y - 2, 1, 1);
      }
      if (o.halo && R() < 0.8) {
        c.fillStyle = "#ffe066";
        c.fillRect(x, y - 1, 3, 1);
      }
      if (o.horns && R() < 0.8) {
        c.fillStyle = "#1a0505";
        c.fillRect(x, y - 1, 1, 1);
        c.fillRect(x + 2, y - 1, 1, 1);
      }
      if (o.helmet) {
        c.fillStyle = "#e8eef8";
        c.fillRect(x, y - 1, 3, 2);
        c.fillStyle = "#4fd8ff";
        c.fillRect(x + 1, y, 1, 1);
      }
    }
  }
}
function flagsRow(c, w, y, R, cols) {
  for (let x = 6; x < w; x += 18 + Math.round(R() * 10)) {
    c.fillStyle = "#d8dde8";
    c.fillRect(x, y - 9, 1, 9);
    const a = cols[Math.floor(R() * cols.length)],
      b = cols[Math.floor(R() * cols.length)];
    c.fillStyle = a;
    c.fillRect(x + 1, y - 9, 6, 2);
    c.fillStyle = b;
    c.fillRect(x + 1, y - 7, 6, 2);
  }
}
function rays(c, cx, top, b, n, col) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.28;
    for (let r = 0; r < b * 1.4; r += 1) {
      const x = Math.round(cx + Math.cos(a) * r * 1.6),
        y = Math.round(top - Math.sin(a) * r);
      if (y >= 0 && y < b && (r >> 1) % 2) c.fillRect(x, y, 2, 1);
    }
  }
}
function building(c, x, y, w, h, col, win, R, lit = 0.35) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
  for (let yy = y + 2; yy < y + h - 1; yy += 3)
    for (let xx = x + 1; xx < x + w - 1; xx += 2)
      if (R() < lit) {
        c.fillStyle = win[Math.floor(R() * win.length)];
        c.fillRect(xx, yy, 1, 1);
      }
}
Object.assign(BACK, {
  /* SPIAGGIA: il campo base */
  lido(c, w, b, R) {
    grad(c, w, b, [
      [0, "#3fa9f5"],
      [0.55, "#8fd3ff"],
      [1, "#d8f1ff"],
    ]);
    pell(c, w * 0.82, b * 0.2, 9, 9, "rgba(255,240,170,.35)");
    pell(c, w * 0.82, b * 0.2, 5, 5, "#fff6c8");
    for (let i = 0; i < 5; i++)
      cloud(
        c,
        R() * w,
        b * (0.08 + R() * 0.22),
        R() < 0.5 ? 1 : 0.6,
        "#ffffff",
        "rgba(160,200,230,.6)",
      );
    const sy = Math.round(b * 0.5);
    mountains(c, w, sy, R, "#7fb3c9", 2, 9, 14);
    c.fillStyle = "#6ea8bf";
    c.fillRect(Math.round(w * 0.12), sy - 6, 30, 6);
    sea(c, w, sy, b - 14, R, "#1d8fd6", "#7fd4ff");
    c.fillStyle = "#2aa2e6";
    for (let i = 0; i < w; i += 7) c.fillRect(i, sy + 5 + ((i * 7) % 9), 4, 1);
    c.fillStyle = "#f3d79c";
    c.fillRect(0, b - 16, w, 4);
    for (let i = 0; i < 9; i++) {
      const x = Math.round((i * w) / 9 + R() * 20);
      const cols = ["#ff5a4e", "#ffd400", "#2f7bff", "#3ddc84", "#ff9ad5"];
      const col = cols[i % 5];
      c.fillStyle = "#8a6a44";
      c.fillRect(x, b - 22, 1, 8);
      c.fillStyle = col;
      c.fillRect(x - 5, b - 24, 11, 2);
      c.fillRect(x - 3, b - 25, 7, 1);
      c.fillStyle = "#fff";
      c.fillRect(x - 1, b - 24, 3, 2);
    }
    for (let i = 0; i < 4; i++)
      palmS(c, R() * w, b - 14, 14 + R() * 8, "#8a5a32", "#2f9e5a", R);
    stands(c, w, b - 13, b - 9, R, {
      bg: "#e6c78b",
      step: "#cfae72",
      body: ["#ff5a4e", "#ffd400", "#fff", "#2f7bff", "#3ddc84", "#ff9ad5"],
      skin: ["#e2a877", "#7a4a2a", "#f1c6a0", "#5e3a22"],
    });
    boards(c, w, b - 9, R);
  },
  /* PARADISO */
  cielo(c, w, b, R) {
    grad(c, w, b, [
      [0, "#5fb4ff"],
      [0.5, "#ffc9e6"],
      [1, "#ffe9a8"],
    ]);
    rays(c, w / 2, 0, b, 9, "rgba(255,250,215,.45)");
    for (let i = 0; i < 6; i++)
      cloud(
        c,
        R() * w,
        b * (0.12 + R() * 0.3),
        0.7 + R() * 0.6,
        "#ffffff",
        "rgba(255,214,240,.7)",
      );
    const gx = Math.round(w / 2),
      gy = b - 14;
    c.fillStyle = "#fff6dc";
    c.fillRect(gx - 34, gy - 34, 8, 34);
    c.fillRect(gx + 26, gy - 34, 8, 34);
    c.fillStyle = "#e9d39a";
    c.fillRect(gx - 34, gy - 36, 8, 2);
    c.fillRect(gx + 26, gy - 36, 8, 2);
    c.fillRect(gx - 35, gy - 2, 10, 2);
    c.fillRect(gx + 25, gy - 2, 10, 2);
    c.fillStyle = "#e0a91e";
    for (let x = gx - 25; x < gx + 26; x += 4) c.fillRect(x, gy - 26, 1, 26);
    for (let k = 0; k < 10; k++) {
      const t = k / 9,
        x = Math.round(gx - 26 + t * 52),
        y = Math.round(gy - 30 - Math.sin(t * Math.PI) * 8);
      c.fillRect(x, y, 4, 2);
    }
    c.fillRect(gx - 26, gy - 14, 52, 1);
    pell(c, gx, gy - 38, 4, 4, "#fff6a8");
    pell(c, gx, gy - 38, 2, 2, "#ffffff");
    for (let i = 0; i < 3; i++) {
      const x = R() * w * 0.3 + (i % 2 ? w * 0.68 : 0),
        y = b * (0.35 + R() * 0.15);
      pell(c, x, y, 10, 2, "#ffffff");
      c.fillStyle = "#d9c08a";
      c.fillRect(Math.round(x) - 6, Math.round(y) + 2, 12, 2);
      c.fillRect(Math.round(x) - 3, Math.round(y) + 4, 6, 2);
    }
    for (let i = 0; i < w; i += 10)
      cloud(c, i + R() * 6, b - 15, 0.8, "#ffffff");
    stands(c, w, b - 13, b - 9, R, {
      bg: "#c9c0ef",
      step: "#a99ddf",
      body: ["#ffffff", "#fdf2ff", "#fff7d6"],
      skin: ["#f1c6a0", "#e2a877", "#7a4a2a", "#c98d5e"],
      halo: 1,
    });
    let x = 0,
      i = 0;
    while (x < w) {
      c.fillStyle = i % 2 ? "#fff8e6" : "#f6e7b8";
      c.fillRect(x, b - 9, 64, 9);
      c.fillStyle = "#e0b23a";
      c.fillRect(x, b - 9, 64, 1);
      c.fillRect(x + 63, b - 9, 1, 9);
      pixText(
        c,
        ["SMASH DUO", "PARADISO", "OPEN MATCH", "STAGIONE 2"][i % 4],
        x +
          Math.round(
            (64 -
              pixW(
                ["SMASH DUO", "PARADISO", "OPEN MATCH", "STAGIONE 2"][i % 4],
              )) /
              2,
          ),
        b - 7,
        "#b8862a",
      );
      x += 64;
      i++;
    }
  },
  /* INFERNO */
  inferno(c, w, b, R) {
    grad(c, w, b, [
      [0, "#140306"],
      [0.5, "#5a0d0d"],
      [1, "#c4361a"],
    ]);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = R() < 0.5 ? "#ff8a3d" : "#ffd060";
      c.fillRect((R() * w) | 0, (R() * b * 0.7) | 0, 1, 1);
    }
    pell(c, w * 0.2, b * 0.22, 8, 8, "#ff5a1f");
    pell(c, w * 0.2, b * 0.22, 5, 5, "#ffb03a");
    mountains(c, w, b - 14, R, "#2a0707", 14, 34, 9);
    mountains(c, w, b - 14, R, "#160303", 6, 18, 7);
    for (let i = 0; i < 4; i++) {
      let x = Math.round(R() * w),
        y = Math.round(b * 0.45);
      c.fillStyle = "#ff6a1a";
      while (y < b - 14) {
        c.fillRect(x, y, 2, 2);
        y += 2;
        x += Math.round(R() * 2 - 1);
      }
    }
    const vx = Math.round(w * 0.7);
    c.fillStyle = "#200404";
    for (let k = 0; k < 26; k++)
      c.fillRect(vx - 26 + k, b - 14 - k, 52 - 2 * k, 1);
    c.fillStyle = "#ff5a1f";
    c.fillRect(vx - 3, b - 41, 6, 3);
    c.fillStyle = "#ffb03a";
    c.fillRect(vx - 1, b - 43, 2, 2);
    for (const sx of [w * 0.08, w * 0.92]) {
      const x = Math.round(sx);
      c.fillStyle = "#120202";
      for (let k = 0; k < 30; k++) {
        c.fillRect(
          x - Math.round((30 - k) / 6),
          b - 14 - k,
          Math.max(1, Math.round((30 - k) / 3)),
          1,
        );
      }
    }
    stands(c, w, b - 13, b - 9, R, {
      bg: "#2a0a0a",
      step: "#160404",
      body: ["#7a0f0f", "#a51616", "#3b0606", "#5c0a0a"],
      skin: ["#d43a2a", "#b52a1e", "#8a1c14"],
      horns: 1,
    });
    let x = 0,
      i = 0;
    while (x < w) {
      c.fillStyle = i % 2 ? "#1a0606" : "#240808";
      c.fillRect(x, b - 9, 64, 9);
      c.fillStyle = "#ff6a1a";
      c.fillRect(x, b - 9, 64, 1);
      c.fillRect(x + 63, b - 9, 1, 9);
      const t = ["SMASH DUO", "INFERNO", "OPEN MATCH", "STAGIONE 2"][i % 4];
      pixText(c, t, x + Math.round((64 - pixW(t)) / 2), b - 7, "#ff8a3d");
      x += 64;
      i++;
    }
  },
  /* OLIMPIADI: stadio pieno */
  olimpia(c, w, b, R) {
    grad(c, w, b, [
      [0, "#2f7fe0"],
      [1, "#a9dcff"],
    ]);
    for (let i = 0; i < 3; i++)
      cloud(c, R() * w, b * (0.06 + R() * 0.08), 0.6, "#ffffff");
    const top = Math.round(b * 0.16);
    c.fillStyle = "#3a4256";
    c.fillRect(0, top, w, 4);
    c.fillStyle = "#d6dbe6";
    for (let x = 0; x < w; x += 22) {
      c.fillRect(x, top - 8, 1, 8);
      c.fillRect(x - 2, top - 10, 5, 2);
      c.fillStyle = "#fffbe0";
      c.fillRect(x - 2, top - 11, 5, 1);
      c.fillStyle = "#d6dbe6";
    }
    stands(c, w, top + 4, Math.round(b * 0.48), R, {
      bg: "#2c3a5e",
      step: "#1f2a45",
      body: ["#ff3d5a", "#2f7bff", "#ffd400", "#ffffff", "#3ddc84", "#ff8a1f"],
      skin: ["#e2a877", "#7a4a2a", "#f1c6a0", "#5e3a22", "#c98d5e"],
      gap: 0.03,
    });
    c.fillStyle = "#1b2236";
    c.fillRect(0, Math.round(b * 0.48), w, 2);
    stands(c, w, Math.round(b * 0.48) + 2, b - 13, R, {
      bg: "#36466e",
      step: "#26334f",
      body: ["#ff3d5a", "#2f7bff", "#ffd400", "#ffffff", "#3ddc84"],
      skin: ["#e2a877", "#7a4a2a", "#f1c6a0", "#5e3a22"],
      gap: 0.03,
    });
    const sx = Math.round(w / 2);
    c.fillStyle = "#10131c";
    c.fillRect(sx - 30, top - 2, 60, 18);
    c.fillStyle = "#1d2a4a";
    c.fillRect(sx - 28, top, 56, 14);
    pixText(
      c,
      "SMASH DUO",
      (sx - pixW("SMASH DUO") / 2) | 0,
      top + 2,
      "#ffd400",
    );
    pixText(c, "FINALE", (sx - pixW("FINALE") / 2) | 0, top + 8, "#ffffff");
    const tx = Math.round(w * 0.1);
    c.fillStyle = "#c7ccd8";
    c.fillRect(tx - 1, top - 6, 3, 14);
    c.fillStyle = "#8b93a6";
    c.fillRect(tx - 4, top - 8, 9, 3);
    flagsRow(c, w, b - 13, R, [
      "#ff3d5a",
      "#ffffff",
      "#2f7bff",
      "#ffd400",
      "#3ddc84",
      "#111111",
      "#ff8a1f",
    ]);
    boards(c, w, b - 9, R);
  },
  /* GIUNGLA */
  giungla(c, w, b, R) {
    grad(c, w, b, [
      [0, "#7fd3c0"],
      [0.6, "#c9f0d8"],
      [1, "#e6f7d0"],
    ]);
    mountains(c, w, Math.round(b * 0.62), R, "#7fbfa0", 8, 22, 10);
    mountains(c, w, Math.round(b * 0.75), R, "#4f9a72", 6, 18, 8);
    const tx = Math.round(w * 0.18),
      ty = Math.round(b * 0.75);
    c.fillStyle = "#8a8f7a";
    for (let k = 0; k < 5; k++)
      c.fillRect(tx - 20 + k * 4, ty - 10 - k * 4, 40 - k * 8, 4);
    c.fillStyle = "#6f7462";
    c.fillRect(tx - 3, ty - 30, 6, 6);
    c.fillStyle = "#2e3a2a";
    c.fillRect(tx - 1, ty - 28, 2, 4);
    c.fillStyle = "#3f8a3a";
    for (let k = 0; k < 12; k++)
      c.fillRect(tx - 20 + R() * 40, ty - R() * 28, 2, 1);
    const wx = Math.round(w * 0.62),
      wt = Math.round(b * 0.18);
    c.fillStyle = "#4c6b4a";
    c.fillRect(wx - 14, wt - 4, 28, 6);
    c.fillStyle = "#bfefff";
    c.fillRect(wx - 9, wt, 18, b - 14 - wt);
    c.fillStyle = "#e9fbff";
    for (let y = wt; y < b - 14; y += 3)
      c.fillRect(wx - 9 + ((y * 5) % 14), y, 3, 2);
    pell(c, wx, b - 15, 16, 3, "#e9fbff");
    for (let i = 0; i < 8; i++) {
      const x = R() * w,
        h = 20 + R() * 16;
      c.fillStyle = "#3d2a18";
      c.fillRect(x | 0, (b - 14 - h) | 0, 3, h | 0);
      c.fillStyle = i % 2 ? "#1f6b34" : "#2b8a43";
      pell(c, x + 1, b - 14 - h, 10, 5, c.fillStyle);
      pell(c, x - 5, b - 12 - h, 6, 3, "#1a5a2c");
    }
    c.fillStyle = "#2d7a3a";
    for (let x = 0; x < w; x += 9) {
      const L = 6 + ((x * 13) % 18);
      for (let y = 0; y < L; y++)
        c.fillRect(x + Math.round(Math.sin(y * 0.5)), y, 1, 1);
      c.fillStyle = "#3fae4f";
      c.fillRect(x - 1, L, 3, 2);
      c.fillStyle = "#2d7a3a";
    }
    stands(c, w, b - 13, b - 9, R, {
      bg: "#6b4a2a",
      step: "#4f3620",
      body: ["#ff8a1f", "#ffd400", "#3ddc84", "#ff5a4e", "#ffffff"],
      skin: ["#7a4a2a", "#5e3a22", "#e2a877", "#c98d5e"],
    });
    let x = 0,
      i = 0;
    while (x < w) {
      c.fillStyle = i % 2 ? "#8a6a3a" : "#9c7a46";
      c.fillRect(x, b - 9, 64, 9);
      c.fillStyle = "#5a4020";
      for (let k = 0; k < 64; k += 8) c.fillRect(x + k, b - 9, 1, 9);
      const t = ["SMASH DUO", "GIUNGLA", "OPEN MATCH", "STAGIONE 2"][i % 4];
      pixText(c, t, x + Math.round((64 - pixW(t)) / 2), b - 7, "#fff3c4");
      x += 64;
      i++;
    }
  },
  /* SPAZIO */
  luna(c, w, b, R) {
    grad(c, w, b, [
      [0, "#05060f"],
      [0.7, "#140d2e"],
      [1, "#2a1748"],
    ]);
    for (let i = 0; i < 6; i++) {
      const x = R() * w,
        y = R() * b * 0.7,
        r = 10 + R() * 16;
      pell(
        c,
        x,
        y,
        r,
        r * 0.5,
        i % 2 ? "rgba(178,92,255,.10)" : "rgba(79,216,255,.08)",
      );
    }
    stars(c, w, b - 14, R, 130);
    const px = Math.round(w * 0.78),
      py = Math.round(b * 0.3);
    pell(c, px, py, 10, 10, "#e0a060");
    pell(c, px - 2, py - 3, 7, 6, "#f0c080");
    c.fillStyle = "#c4844a";
    c.fillRect(px - 9, py + 1, 18, 2);
    for (let x = -18; x <= 18; x++) {
      const y = Math.round(x * 0.25);
      c.fillStyle = Math.abs(x) > 11 ? "#f3d7a8" : "rgba(0,0,0,0)";
      if (Math.abs(x) > 11) c.fillRect(px + x, py + y, 1, 1);
    }
    pell(c, w * 0.16, b * 0.22, 6, 6, "#3a7bd5");
    pell(c, w * 0.16 - 1, b * 0.22 - 1, 3, 2, "#3ddc84");
    pell(c, w * 0.16 + 2, b * 0.22 + 2, 2, 1, "#3ddc84");
    const y0 = b - 30;
    c.fillStyle = "#3a4256";
    c.fillRect(0, y0, w, 16);
    c.fillStyle = "#4c5570";
    c.fillRect(0, y0, w, 2);
    for (let x = 0; x < w; x += 40) {
      c.fillStyle = "#2a3044";
      c.fillRect(x, y0 - 6, 24, 22);
      c.fillStyle = "#5a6482";
      c.fillRect(x + 2, y0 - 4, 20, 2);
      c.fillStyle = "#ff3d5a";
      c.fillRect(x + 21, y0 - 5, 1, 1);
    }
    c.fillStyle = "#0b1022";
    c.fillRect(0, y0 + 3, w, 10);
    c.fillStyle = "rgba(127,231,255,.25)";
    c.fillRect(0, y0 + 3, w, 1);
    for (let x = 2; x < w; x += 4) {
      if (R() < 0.2) continue;
      c.fillStyle = "#e8eef8";
      c.fillRect(x, y0 + 6, 3, 3);
      c.fillStyle = "#4fd8ff";
      c.fillRect(x + 1, y0 + 7, 1, 1);
      c.fillStyle = ["#ff8a1f", "#e8eef8", "#ffd400"][Math.floor(R() * 3)];
      c.fillRect(x, y0 + 9, 3, 3);
    }
    c.fillStyle = "#7fe7ff";
    c.fillRect(0, b - 14, w, 1);
    let x = 0,
      i = 0;
    while (x < w) {
      c.fillStyle = i % 2 ? "#101425" : "#141a30";
      c.fillRect(x, b - 9, 64, 9);
      const t = ["SMASH DUO", "SPAZIO", "OPEN MATCH", "STAGIONE 2"][i % 4];
      pixText(
        c,
        t,
        x + Math.round((64 - pixW(t)) / 2),
        b - 7,
        ["#7fe7ff", "#b25cff", "#ffd400"][i % 3],
      );
      x += 64;
      i++;
    }
    c.fillStyle = "#2a3044";
    c.fillRect(0, b - 13, w, 4);
  },
  /* NEON */
  neon(c, w, b, R) {
    grad(c, w, b, [
      [0, "#0d0221"],
      [0.55, "#2d0b5a"],
      [1, "#ff3fa4"],
    ]);
    stars(c, w, b * 0.5, R, 40, "#ffd6f5");
    const sx = Math.round(w / 2),
      sy = Math.round(b * 0.6);
    for (let y = -18; y <= 0; y++) {
      const half = Math.round(Math.sqrt(324 - y * y));
      if (y > -10 && y % 3 === 0) continue;
      c.fillStyle = mixC8("#ffe14d", "#ff3fa4", (y + 18) / 18);
      c.fillRect(sx - half, sy + y, half * 2, 1);
    }
    let x = 0;
    while (x < w) {
      const bw = 8 + Math.round(R() * 14),
        bh = 10 + Math.round(R() * (b * 0.45));
      building(
        c,
        x,
        b - 14 - bh,
        bw,
        bh,
        "#120626",
        ["#3cf2ff", "#ff3fa4", "#ffd400", "#b25cff"],
        R,
        0.3,
      );
      if (R() < 0.3) {
        c.fillStyle = "#3cf2ff";
        c.fillRect(x + 1, b - 14 - bh - 3, 1, 3);
      }
      x += bw + 1;
    }
    for (let i = 0; i < 4; i++) {
      const nx = Math.round(R() * (w - 40)),
        ny = Math.round(b * 0.45 + R() * b * 0.2),
        t = ["SMASH", "DUO", "VOLLEY", "24/7"][i];
      c.fillStyle = "#0a0418";
      c.fillRect(nx - 2, ny - 2, pixW(t) + 4, 9);
      pixText(c, t, nx, ny, ["#3cf2ff", "#ff3fa4", "#ffd400", "#3ddc84"][i]);
    }
    stands(c, w, b - 13, b - 9, R, {
      bg: "#1a0b33",
      step: "#0d0420",
      body: ["#3cf2ff", "#ff3fa4", "#ffd400", "#b25cff", "#3ddc84"],
      skin: ["#e2a877", "#7a4a2a", "#f1c6a0", "#5e3a22"],
    });
    boards(c, w, b - 9, R, 1);
  },
});
/* terreno fuori dal campo */
const GROUND = {
  cielo(c, cm, R) {
    for (let i = 0; i < 90; i++) {
      const q = P(cm, R() * 40 - 20, 0, -6 + R() * 16);
      pell(
        c,
        q.x,
        q.y,
        (3 + R() * 4) | 0,
        (1 + R() * 1.5) | 0,
        "rgba(255,255,255,.55)",
      );
    }
  },
  inferno(c, cm, R) {
    for (let i = 0; i < 14; i++) {
      let x = R() * 40 - 20,
        z = -6 + R() * 16;
      for (let k = 0; k < 8; k++) {
        const nx = x + R() * 1.2 - 0.6,
          nz = z + R() * 0.6;
        wline(c, cm, [x, 0, z], [nx, 0, nz], k % 2 ? "#ff6a1a" : "#ffb03a");
        x = nx;
        z = nz;
      }
    }
  },
  olimpia(c, cm, R) {
    for (let k = 0; k < 7; k++) {
      const z = 5.2 + k * 0.75;
      wline(c, cm, [-24, 0, z], [24, 0, z], "rgba(255,255,255,.55)");
    }
    for (let k = 0; k < 4; k++) {
      const z = -5.9 + k * 0.45;
      wline(c, cm, [-24, 0, z], [24, 0, z], "rgba(255,255,255,.45)");
    }
  },
  giungla(c, cm, R) {
    for (let i = 0; i < 220; i++) {
      const q = P(cm, R() * 44 - 22, 0, -6 + R() * 16);
      c.fillStyle = R() < 0.5 ? "#2e7a2c" : "#5cbf4a";
      c.fillRect(Math.round(q.x), Math.round(q.y) - 1, 1, 2);
    }
    for (let i = 0; i < 10; i++) {
      const q = P(cm, (R() < 0.5 ? -1 : 1) * (10 + R() * 10), 0, -5 + R() * 14);
      pell(c, q.x, q.y, 3, 1, "#c94c8a");
      pell(c, q.x, q.y, 1, 1, "#ffd400");
    }
  },
  luna(c, cm, R) {
    for (let x = -24; x <= 24; x += 2)
      wline(c, cm, [x, 0, -6.2], [x, 0, 10], "rgba(127,231,255,.12)");
    for (let z = -6; z < 10; z += 2)
      wline(c, cm, [-24, 0, z], [24, 0, z], "rgba(127,231,255,.12)");
  },
  lido(c, cm, R) {
    for (let i = 0; i < 160; i++) {
      const q = P(cm, R() * 44 - 22, 0, -6 + R() * 16);
      c.fillStyle = R() < 0.5 ? "rgba(120,80,30,.2)" : "rgba(255,255,255,.35)";
      c.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
    }
  },
};
/* parti animate, disegnate sopra lo sfondo a ogni frame (K = scala HD) */
function courtAnim(c, K) {
  const id = GM.court.id,
    t = GM.t,
    b = GM.back;
  if (typeof courtAnim25 === "function" && courtAnim25(c, K, id, t, b)) return;
  if (id === "neve") {
    neveAnim(c, K, t, b);
    return;
  }
  if (id === "lido") {
    const sy = Math.round(b * 0.5);
    c.fillStyle = "rgba(255,255,255,.7)";
    for (let i = 0; i < 9; i++) {
      const x = ((i * 97 + t * (6 + (i % 3) * 4)) % (LW + 20)) - 10;
      c.fillRect(
        Math.round(x) * K,
        (sy + 3 + ((i * 11) % Math.max(1, b - sy - 20))) * K,
        4 * K,
        K,
      );
    }
  } else if (id === "cielo") {
    c.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 4; i++) {
      const x = ((i * 131 + t * (4 + i)) % (LW + 60)) - 30,
        y = b * (0.15 + i * 0.07);
      for (const [dx, rx] of [
        [0, 8],
        [-7, 5],
        [7, 6],
      ])
        c.fillRect(
          Math.round(x + dx - rx) * K,
          Math.round(y) * K,
          rx * 2 * K,
          3 * K,
        );
    }
    c.fillStyle = "#fff6a8";
    for (let i = 0; i < 10; i++) {
      if ((t * 2 + i * 0.37) % 1 < 0.5) continue;
      c.fillRect(
        ((i * 71) % LW) * K,
        ((i * 29) % Math.max(1, b - 16)) * K,
        K,
        K,
      );
    }
  } else if (id === "inferno") {
    for (let i = 0; i < 18; i++) {
      const y = b - ((t * 18 + i * 23) % b),
        x = (i * 53 + Math.sin(t * 2 + i) * 4) % LW;
      c.fillStyle = i % 3 ? "#ff8a3d" : "#ffd060";
      c.fillRect(Math.round(x) * K, Math.round(y) * K, K, K);
    }
    const vx = Math.round(LW * 0.7);
    c.fillStyle = "rgba(255,120,30,.8)";
    for (let i = 0; i < 4; i++) {
      const k = (t * 1.5 + i * 0.25) % 1;
      c.fillRect(
        (vx - 1 + Math.round(Math.sin(i + t) * 3)) * K,
        Math.round(b - 42 - k * 14) * K,
        2 * K,
        2 * K,
      );
    }
  } else if (id === "olimpia") {
    const top = Math.round(b * 0.16),
      y1 = b - 13;
    c.fillStyle = "rgba(255,255,255,.9)";
    for (let i = 0; i < 5; i++) {
      if ((t * 3 + i * 0.61) % 1 > 0.08) continue;
      c.fillRect(
        ((i * 97 + Math.floor(t)) % LW) * K,
        (top + 6 + ((i * 17) % Math.max(1, y1 - top - 8))) * K,
        2 * K,
        2 * K,
      );
    }
    const wave = ((t * 60) % (LW + 60)) - 30;
    for (let x = Math.max(0, wave - 14); x < Math.min(LW, wave + 14); x += 4) {
      const up = Math.round(2 * Math.cos((((x - wave) / 14) * Math.PI) / 2));
      c.fillStyle = ["#ff3d5a", "#2f7bff", "#ffd400", "#ffffff"][
        ((x / 4) | 0) % 4
      ];
      c.fillRect(Math.round(x) * K, (top + 6 - up) * K, 3 * K, 2 * K);
      c.fillRect(
        Math.round(x) * K,
        (Math.round(b * 0.48) + 4 - up) * K,
        3 * K,
        2 * K,
      );
    }
    const tx = Math.round(LW * 0.1);
    c.fillStyle = ((t * 8) | 0) % 2 ? "#ffb03a" : "#ff5a1f";
    c.fillRect((tx - 2) * K, (top - 12) * K, 5 * K, 4 * K);
    c.fillStyle = "#ffe14d";
    c.fillRect(
      (tx - 1) * K,
      (top - 14 + (((t * 6) | 0) % 2)) * K,
      3 * K,
      3 * K,
    );
  } else if (id === "giungla") {
    const wx = Math.round(LW * 0.62),
      wt = Math.round(b * 0.18);
    c.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 10; i++) {
      const y = wt + ((t * 40 + i * 9) % (b - 14 - wt));
      c.fillRect(
        (wx - 8 + ((i * 5) % 16)) * K,
        Math.round(y) * K,
        2 * K,
        3 * K,
      );
    }
    for (let i = 0; i < 3; i++) {
      const x = ((t * (10 + i * 4) + i * 120) % (LW + 20)) - 10,
        y = b * 0.3 + Math.sin(t * 3 + i) * 4;
      c.fillStyle = ["#ff5a4e", "#ffd400", "#19c3ff"][i];
      c.fillRect(Math.round(x) * K, Math.round(y) * K, 3 * K, K);
      c.fillRect(
        Math.round(x + 1) * K,
        Math.round(y - 1 + (((t * 8) | 0) % 2) * 2) * K,
        K,
        K,
      );
    }
  } else if (id === "luna") {
    c.fillStyle = "#fff";
    for (let i = 0; i < 14; i++) {
      if ((t * 1.3 + i * 0.29) % 1 < 0.3)
        c.fillRect(
          ((i * 67) % LW) * K,
          ((i * 23) % Math.max(1, b - 32)) * K,
          K,
          K,
        );
    }
    const k = (t * 0.35) % 1;
    if (k < 0.25) {
      const x = LW * (0.2 + k * 2),
        y = b * (0.1 + k * 0.6);
      c.fillStyle = "#ffffff";
      c.fillRect(Math.round(x) * K, Math.round(y) * K, 2 * K, K);
      c.fillStyle = "rgba(255,255,255,.4)";
      c.fillRect(Math.round(x - 6) * K, Math.round(y - 2) * K, 6 * K, K);
    }
  } else if (id === "neon") {
    for (let z = -6 + ((t * 1.2) % 2); z < 10; z += 2) {
      const q1 = P(GM.camHD || GM.cam, -24, 0, z),
        q2 = P(GM.camHD || GM.cam, 24, 0, z);
      c.fillStyle = "rgba(255,63,164,.25)";
      c.fillRect(
        Math.max(0, q1.x),
        Math.round(q1.y),
        Math.min(LW * K, q2.x) - Math.max(0, q1.x),
        K,
      );
    }
    if (((t * 7) | 0) % 11 === 0) {
      c.fillStyle = "rgba(13,2,33,.55)";
      c.fillRect(0, Math.round(b * 0.45) * K, LW * K, Math.round(b * 0.2) * K);
    }
  }
}
/* cori del pubblico alle Olimpiadi: battimani a ritmo e "oooh" ogni tanto */
let chantT = 0;
function chantFrame(dt) {
  if (
    !GM.court ||
    GM.court.id !== "olimpia" ||
    GM.mode !== "play" ||
    !AC ||
    !S.set.sfx
  )
    return;
  chantT -= dt;
  if (chantT > 0) return;
  chantT = 9 + Math.random() * 7;
  const pat =
    Math.random() < 0.5
      ? [0, 0.42, 0.84, 1.05, 1.26]
      : [0, 0.3, 0.6, 1.2, 1.5, 1.8, 2.4];
  pat.forEach((d) => noise(0.07, 0.32, "bandpass", 1800, 1.2, d));
  const n = noise;
  setTimeout(() => {
    try {
      tone(392, 0.9, "sawtooth", 0.05, 330);
      tone(494, 0.9, "sawtooth", 0.04, 415);
      n(1, 0.08, "bandpass", 700, 0.9);
    } catch (e) {}
  }, 2600);
}

/* ============ v1.8: NEVE, stadio innevato ============ */
function snowPeaks(c, w, base, R, col, cap, hmin, hmax) {
  let x = 0,
    y = base - hmin;
  while (x < w) {
    const ny = base - hmin - Math.round(R() * (hmax - hmin)),
      s = Math.max(4, Math.round(R() * 12) + 4);
    for (let i = 0; i < s; i++) {
      const yy = Math.round(lerp(y, ny, i / s));
      c.fillStyle = col;
      c.fillRect(x + i, yy, 1, base - yy);
      c.fillStyle = cap;
      c.fillRect(x + i, yy, 1, Math.max(1, Math.round((base - yy) * 0.3)));
    }
    x += s;
    y = ny;
  }
}
function pine(c, x, y, h) {
  x = Math.round(x);
  y = Math.round(y);
  c.fillStyle = "#4a3424";
  c.fillRect(x, y - 2, 1, 2);
  for (let i = 0; i < h; i++) {
    const wv = Math.round((h - i) * 0.45);
    c.fillStyle = i % 3 === 0 ? "#f4f8ff" : "#2f5a4a";
    c.fillRect(x - wv, y - 2 - i, wv * 2 + 1, 1);
  }
  c.fillStyle = "#ffffff";
  c.fillRect(x, y - 2 - h, 1, 1);
}
Object.assign(BACK, {
  neve(c, w, b, R) {
    grad(c, w, b, [
      [0, "#121c40"],
      [0.45, "#36508e"],
      [1, "#a6c0e6"],
    ]);
    stars(c, w, b * 0.35, R, 45, "#e4ecff");
    pell(c, w * 0.86, b * 0.13, 6, 6, "#f4f7ff");
    pell(c, w * 0.86 + 3, b * 0.13 - 2, 5, 5, "#2a3d72");
    snowPeaks(c, w, Math.round(b * 0.44), R, "#6f86b3", "#eef4ff", 6, 20);
    snowPeaks(c, w, Math.round(b * 0.5), R, "#566e9e", "#dfe9fa", 3, 12);
    for (let i = 0; i < 22; i++)
      pine(c, R() * w, b * 0.5 + R() * 3, 5 + Math.round(R() * 5));
    const top = Math.round(b * 0.5) + 2;
    c.fillStyle = "#2b3550";
    c.fillRect(0, top, w, 3);
    c.fillStyle = "#f4f8ff";
    c.fillRect(0, top - 1, w, 1);
    for (let x = 14; x < w; x += 64) {
      c.fillStyle = "#8f9ab2";
      c.fillRect(x, top - 24, 2, 24);
      c.fillStyle = "#20283c";
      c.fillRect(x - 5, top - 28, 12, 5);
      c.fillStyle = "#fff8d8";
      for (let k = 0; k < 5; k++) c.fillRect(x - 4 + k * 2, top - 27, 1, 3);
      c.fillStyle = "rgba(255,248,216,.12)";
      c.fillRect(x - 14, top - 23, 30, 20);
    }
    stands(c, w, top + 3, b - 13, R, {
      bg: "#3a4a6e",
      step: "#2a3756",
      body: ["#d62a46", "#ffffff", "#1f5fd6", "#ffd400", "#2e8b57", "#ff8a1f"],
      skin: ["#e2a877", "#7a4a2a", "#f1c6a0", "#5e3a22", "#c98d5e"],
      beanie: ["#d62a46", "#1f5fd6", "#ffd400", "#2e8b57", "#ffffff"],
      gap: 0.04,
    });
    c.fillStyle = "#f4f8ff";
    for (let x = 0; x < w; x += 2)
      c.fillRect(x, top + 3, 2, 1 + ((x * 7) % 3 === 0 ? 1 : 0));
    const sx = Math.round(w / 2);
    c.fillStyle = "#10131c";
    c.fillRect(sx - 31, top - 14, 62, 16);
    c.fillStyle = "#1b2a52";
    c.fillRect(sx - 29, top - 12, 58, 12);
    pixText(
      c,
      "WINTER CUP",
      (sx - pixW("WINTER CUP") / 2) | 0,
      top - 11,
      "#ffffff",
    );
    pixText(
      c,
      "SMASH DUO",
      (sx - pixW("SMASH DUO") / 2) | 0,
      top - 5,
      "#7fd0ff",
    );
    c.fillStyle = "#f4f8ff";
    c.fillRect(0, b - 14, w, 2);
    boards(c, w, b - 9, R);
  },
});
GROUND.neve = function (c, cm, R) {
  for (let i = 0; i < 14; i++) {
    const q = P(cm, (R() < 0.5 ? -1 : 1) * (11 + R() * 11), 0, -6 + R() * 15);
    pell(c, q.x, q.y, (6 + R() * 6) | 0, (2 + R() * 2) | 0, "#ffffff");
    pell(c, q.x - 1, q.y + 1, 4, 1, "#dbe6f4");
  }
  for (let i = 0; i < 260; i++) {
    const q = P(cm, R() * 44 - 22, 0, -6 + R() * 16);
    c.fillStyle = R() < 0.6 ? "rgba(150,175,210,.35)" : "rgba(255,255,255,.9)";
    c.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
  }
  for (let k = 0; k < 6; k++) {
    let x = -20 + R() * 6,
      z = -5 + R() * 14;
    for (let s = 0; s < 10; s++) {
      const q = P(cm, x, 0, z);
      c.fillStyle = "rgba(140,165,205,.45)";
      c.fillRect(Math.round(q.x), Math.round(q.y), 2, 1);
      x += 0.55;
      z += s % 2 ? 0.18 : -0.18;
    }
  }
};
/* fiocchi di neve che cadono su tutto lo schermo */
function neveAnim(c, K, t, b) {
  for (let i = 0; i < 46; i++) {
    const sp = 7 + (i % 5) * 3,
      x =
        ((((i * 53 + t * (2 + (i % 3)) + Math.sin(t * 1.3 + i) * 5) %
          (LW + 10)) +
          LW +
          10) %
          (LW + 10)) -
        5,
      y = ((t * sp + i * 37) % (LH + 6)) - 3,
      big = i % 4 === 0;
    c.fillStyle = big ? "#ffffff" : "rgba(255,255,255,.75)";
    c.fillRect(
      Math.round(x) * K,
      Math.round(y) * K,
      (big ? 2 : 1) * K,
      (big ? 2 : 1) * K,
    );
  }
  c.fillStyle = "rgba(255,248,216,.9)";
  const top = Math.round(b * 0.5) + 2;
  for (let x = 14; x < LW; x += 64)
    if ((t * 0.7 + x * 0.01) % 3 < 2.9)
      for (let k = 0; k < 5; k++)
        c.fillRect((x - 4 + k * 2) * K, (top - 27) * K, K, 3 * K);
}
