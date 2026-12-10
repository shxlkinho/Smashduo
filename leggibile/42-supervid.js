/* ============ VIDEO DELLE SUPER + BENVENUTO v1.6 ============
   Una piccola scena in pixel art, vista di lato, che si ripete: un giocatore della classe scelta salta e tira la sua
   super, l'avversario legge l'indizio e la para. Serve a far capire cosa fa ogni tipo di personaggio prima di sceglierlo.
   Da v1.6 si gioca solo con il proprio giocatore: chi apre il gioco per la prima volta vede il messaggio di benvenuto. */
const SVHINT = {
  forza:
    "Dritta e velocissima. Indizio: il riquadro rosso mostra in quale quarto di campo arriva",
  abilita:
    "Esce dal campo e torna. Indizio: il riquadro rosso mostra il quarto di campo",
  velocita:
    "Scarti a destra e sinistra. Indizio: il riquadro rosso mostra il quarto di campo",
  versatile:
    "Può cambiare punto. Indizio: uno o due riquadri rossi, cade in uno dei due",
  tattica:
    "Radici per mezzo secondo, poi una schiacciata potente. Indizio: il riquadro rosso",
};
const SVL = {};
function superVid(cv, cls) {
  if (!cv) return;
  cv.dataset.cls = cls;
  if (SVL[cv.id]) return;
  const BW = 176,
    BH = 99;
  cv.width = BW;
  cv.height = BH;
  const c = cv.getContext("2d");
  c.imageSmoothingEnabled = false;
  const t0 = performance.now();
  const run = (now) => {
    if (!cv.isConnected || !cv.offsetParent) {
      delete SVL[cv.id];
      return;
    }
    SVL[cv.id] = requestAnimationFrame(run);
    svDraw(c, BW, BH, cv.dataset.cls, ((now - t0) / 1000) % 3.4);
  };
  SVL[cv.id] = requestAnimationFrame(run);
}
const svCh = (cls) => {
  if (S.me && S.me.cls === cls) {
    const m = myChar();
    return [m, m.skins[0]];
  }
  const ch = CH.find((x) => x.cls === cls) || CH[0];
  return [ch, ch.skins[0]];
};
function svDraw(c, W, H, cls, t) {
  const G = 78,
    NX = 88,
    col = CLS[cls].c,
    [ach, ask] = svCh(cls),
    dch = CHM.zuri || CH[1],
    dsk = dch.skins[0];
  const sk = c.createLinearGradient(0, 0, 0, G);
  sk.addColorStop(0, "#2f8fe0");
  sk.addColorStop(1, "#bfe6fb");
  c.fillStyle = sk;
  c.fillRect(0, 0, W, G);
  c.fillStyle = "#1f8ed8";
  c.fillRect(0, G - 14, W, 6);
  c.fillStyle = "#e9cd90";
  c.fillRect(0, G, W, H - G);
  c.fillStyle = "#d9b878";
  for (let x = 0; x < W; x += 9) c.fillRect(x, G + 6 + (x % 18 ? 4 : 0), 4, 1);
  c.fillStyle = "#1a1d26";
  c.fillRect(NX, G - 36, 2, 36);
  c.fillStyle = "rgba(30,32,40,.55)";
  for (let y = G - 34; y < G - 20; y += 3) c.fillRect(NX - 1, y, 4, 1);
  c.fillStyle = "#fff";
  c.fillRect(NX - 2, G - 36, 6, 2);
  /* tempi: 0-.7 salto con aura, .7 colpo, poi volo; la parata a tL; poi la palla torna su */
  const tH = 0.7,
    tL = {
      forza: 0.98,
      abilita: 1.8,
      velocita: 1.3,
      versatile: 1.7,
      tattica: 1.15,
    }[cls],
    tgt = {
      forza: 150,
      abilita: 132,
      velocita: 146,
      versatile: 150,
      tattica: 150,
    }[cls],
    alt = cls === "versatile" ? 122 : cls === "tattica" ? 120 : 0;
  const ell = (x, y, rw, rh, cc, f) => {
    c.save();
    c.beginPath();
    c.ellipse(x, y, rw, rh, 0, 0, TAU);
    if (f) {
      c.fillStyle = cc;
      c.fill();
    } else {
      c.strokeStyle = cc;
      c.lineWidth = 1;
      c.stroke();
    }
    c.restore();
  };
  const cross = (x, cc) => {
    const p = 1 + Math.sin(t * 14) * 0.15;
    ell(x, G + 3, 8 * p, 2.4 * p, cc);
    ell(x, G + 3, 4 * p, 1.2 * p, cc);
    c.fillStyle = cc;
    c.fillRect(x - 12, G + 3, 4, 1);
    c.fillRect(x + 8, G + 3, 4, 1);
  };
  const rainbow = (x) =>
    ["#ff3d3d", "#ff8a1f", "#ffd400", "#3ddc84", "#2f7bff", "#b25cff"].forEach(
      (cc, i) => ell(x, G + 3, 9 - i * 1.1, 2.8 - i * 0.3, cc),
    );
  /* attaccante */
  const jy =
      t < tH
        ? Math.sin(((t / tH) * Math.PI) / 2) * 20
        : t < tH + 0.5
          ? 20 * (1 - (t - tH) / 0.5) ** 2
          : 0,
    ax = 56,
    pose = t < tH - 0.1 ? "jump" : t < tH + 0.25 ? "spike" : "idle";
  if (t < tH) {
    c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 30);
    ell(ax, G - 14 - jy, 13, 17, col, true);
    c.globalAlpha = 1;
  }
  c.drawImage(sprite(ach, ask, pose, 0, false), ax - SW / 2, G - SH - jy + 1);
  /* traiettoria della palla: x,y e se è visibile */
  let bx = ax + 6,
    by = G - SH - jy - 2,
    vis = true,
    shadow = true,
    dec = null;
  const k = t < tH ? 0 : clamp((t - tH) / (tL - tH), 0, 1);
  const arc = (x0, y0, x1, h) => [
    lerp(x0, x1, k),
    lerp(y0, G - 3, k) - Math.sin(k * Math.PI) * h,
  ];
  if (t >= tH && t < tL) {
    const y0 = G - SH - 20 - 2;
    if (cls === "forza") {
      bx = lerp(ax + 6, tgt, k);
      by = lerp(y0, G - 16, k);
    } else if (cls === "abilita") {
      const q = k < 0.62 ? k / 0.62 : 1 - ((k - 0.62) / 0.38) * 0.55;
      bx = lerp(ax + 6, 172, q) - (k > 0.62 ? 0 : 0);
      if (k > 0.62) bx = lerp(172, tgt, (k - 0.62) / 0.38);
      by = lerp(y0, G - 3, k) - Math.sin(k * Math.PI) * 14;
    } else if (cls === "velocita") {
      bx = lerp(ax + 6, tgt, k);
      const zz = k * 5,
        fr = zz - Math.floor(zz),
        tri = (Math.floor(zz) % 2 ? 1 - fr : fr) * 2 - 1;
      by =
        lerp(y0, G - 3, k) +
        (k < 0.8 ? tri * 11 : tri * 11 * (1 - (k - 0.8) / 0.2));
    } else if (cls === "versatile") {
      const q = k;
      bx =
        q < 0.5
          ? lerp(ax + 6, (ax + 6 + alt) / 2, q * 2)
          : lerp((ax + 6 + alt) / 2, tgt, (q - 0.5) * 2);
      by = lerp(y0, G - 3, q) - Math.sin(q * Math.PI) * 16;
    } else {
      bx = lerp(ax + 6, tgt, k);
      by = lerp(y0, G - 3, k);
    }
  } else if (t >= tL) {
    const q = Math.min(1, (t - tL) / 0.9);
    bx = lerp(tgt, tgt - 30, q);
    by = G - 12 - Math.sin(q * Math.PI) * 40;
  }
  /* indizi a terra */
  /* v2.4: indizio = riquadro rosso sul quarto di campo (qui, di lato: metà avanti o metà dietro) */
  const seg = (x) => {
    const mid = NX + (W - NX) / 2,
      a = x < mid ? NX + 2 : mid,
      b = x < mid ? mid : W;
    c.save();
    c.globalAlpha = 0.25 + 0.15 * Math.sin(t * 9);
    c.fillStyle = "#ff2a2a";
    c.fillRect(a, G, b - a, 6);
    c.globalAlpha = 0.9;
    c.fillStyle = "#ff3d3d";
    c.fillRect(a, G, b - a, 1);
    c.restore();
  };
  if (t < tL) {
    if (t > 0.15) seg(tgt);
    if (cls === "versatile" && t >= tH) seg(alt);
    if (cls === "tattica" && t >= tH && t < tH + 0.5) {
      for (let i = 0; i < 5; i++) {
        c.fillStyle = i % 2 ? "#1f8a4c" : "#3ddc84";
        c.fillRect(
          156 + i * 3 - 6,
          G - 4 - ((i * 7 + Math.floor(t * 20)) % 5),
          2,
          6,
        );
      }
    }
  }
  if (t >= tH && t < tL) {
    if (shadow)
      ell(bx, G + 3, 3 + (by / G) * 1.5, 1.2, "rgba(10,12,20,.4)", true);
  }
  /* difensore: legge l'indizio e va sul punto */
  const dStart = cls === "forza" ? tgt + 5 : cls === "tattica" ? 156 : 150,
    dGo =
      cls === "forza"
        ? 9
        : cls === "velocita"
          ? tH + (tL - tH) * 0.5
          : cls === "abilita"
            ? tH + (tL - tH) * 0.45
            : cls === "tattica"
              ? tH + 0.5
              : tH + (tL - tH) * 0.5,
    d0 = cls === "versatile" ? (alt + tgt) / 2 + 6 : dStart,
    dx = t < dGo ? d0 : lerp(d0, tgt + 5, clamp((t - dGo) / 0.3, 0, 1));
  const dpose =
    t >= tL - 0.08 && t < tL + 0.35
      ? "bump"
      : t > dGo && t < tL
        ? "run"
        : "idle";
  c.drawImage(
    sprite(dch, dsk, dpose, Math.floor(t * 8) % 2, true),
    Math.round(dx - SW / 2),
    G - SH + 1,
  );
  /* palla e finta */
  const ball = (x, y, a) => {
    c.globalAlpha = a;
    c.fillStyle = "#14141c";
    c.fillRect(Math.round(x) - 3, Math.round(y) - 2, 6, 4);
    c.fillRect(Math.round(x) - 2, Math.round(y) - 3, 4, 6);
    c.fillStyle = "#fff";
    c.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
    c.fillStyle = col;
    c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 1);
    c.globalAlpha = 1;
  };
  if (t >= tH && t < tL && vis) {
    c.globalAlpha = 0.45;
    c.fillStyle = cls === "forza" ? "#ff8a1f" : col;
    for (let i = 1; i < 6; i++) {
      c.fillRect(Math.round(bx - (bx - ax) * i * 0.03), Math.round(by), 2, 2);
    }
    c.globalAlpha = 1;
  }
  if (vis && t >= tH - 0.02) ball(bx, by, 1);
  else if (t < tH) ball(ax + 6, G - SH - jy - 2, 1);
  if (dec) ball(dec[0], dec[1], k > 0.95 ? 0.3 : 0.8);
  /* scritte */
  c.font = "bold 9px Nunito,system-ui,sans-serif";
  c.textAlign = "center";
  if (t < tH + 0.3) {
    c.fillStyle = "#000";
    c.fillText(CLS[cls].sp.toUpperCase() + "!", W / 2 + 1, 15);
    c.fillStyle = col;
    c.fillText(CLS[cls].sp.toUpperCase() + "!", W / 2, 14);
  }
  if (t >= tL && t < tL + 0.9) {
    c.fillStyle = "#000";
    c.fillText("PARATA!", tgt + 1, G - 34);
    c.fillStyle = "#3ddc84";
    c.fillText("PARATA!", tgt, G - 35);
  }
}
/* ---------------- BENVENUTO v1.6 ---------------- */
let WELCLS = "versatile";
function openWelcome(force) {
  if (!force && S.v16 && S.me) return false;
  WELCLS = (S.me && S.me.cls) || WELCLS;
  renderWelcome();
  $("#welOv").classList.add("on");
  return true;
}
function renderWelcome() {
  $("#welCls").innerHTML = Object.keys(CLS)
    .map(
      (k) =>
        `<button class="${k === WELCLS ? "on" : ""}" data-k="${k}" style="--sc:${CLS[k].c}"><b>${CLS[k].n}</b><small>${CLS[k].sp}</small></button>`,
    )
    .join("");
  $$("#welCls button").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        WELCLS = b.dataset.k;
        renderWelcome();
      }),
  );
  const sp = $("#welSup");
  sp.innerHTML = superHTML(WELCLS);
  sp.style.setProperty("--sc", CLS[WELCLS].c);
  $("#welHint").textContent = SVHINT[WELCLS];
  $("#welGo").textContent = S.me ? "Va bene, gioca" : "Crea il mio giocatore";
  $("#welEdit").style.display = S.me ? "" : "none";
  requestAnimationFrame(() => superVid($("#welVid"), WELCLS));
}
$("#welGo").onclick = () => {
  SFX.click();
  S.v16 = 1;
  save();
  $("#welOv").classList.remove("on");
  if (!S.me) {
    openCreate();
    CR.cls = WELCLS;
    renderCreate();
  }
};
$("#welEdit").onclick = () => {
  SFX.click();
  S.v16 = 1;
  save();
  $("#welOv").classList.remove("on");
  openCreate();
};
/* serve il proprio giocatore per giocare qualsiasi modalità */
function needMe() {
  if (S.me) return false;
  toast("Prima crea il tuo giocatore");
  openWelcome(true);
  return true;
}
