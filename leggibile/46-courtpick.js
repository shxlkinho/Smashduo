/* ============ v1.8: SCELTA DEL CAMPO CON SCHIACCIATA A MURO ============
   Dopo la schermata VS di una partita online: il tuo giocatore schiaccia la palla contro un muro di riquadri,
   uno per campo. Una luce gira sui riquadri e la palla colpisce quello del campo estratto (g.court, scelto a caso
   dall'host). È solo grafica: dura CP_DUR secondi e finisce prima del conto alla rovescia (GM.cd0 online). */
const CP_DUR = 3.6;
function showCourtPick(courtId) {
  const host = $("#vsOv");
  if (!host || !host.parentNode) return;
  let ov = $("#cpOv");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "cpOv";
    ov.innerHTML = "<canvas></canvas>";
    host.parentNode.insertBefore(ov, host.nextSibling);
  }
  const cv = ov.querySelector("canvas"),
    dpr = Math.min(2, window.devicePixelRatio || 1),
    W = ov.parentNode.clientWidth || innerWidth,
    H = ov.parentNode.clientHeight || innerHeight;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.style.width = W + "px";
  cv.style.height = H + "px";
  const c = cv.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.imageSmoothingEnabled = false;
  const pick = Math.max(
      0,
      COURTS.findIndex((k) => k.id === courtId),
    ),
    me = GM.ctrl || GM.teams[0].p[0],
    ch = me.ch,
    sk = me.sk;
  /* muro: 2 file di riquadri a destra */
  const n = COURTS.length,
    cols = Math.ceil(n / 2),
    wx = W * 0.44,
    ww = W * 0.52,
    wy = H * 0.14,
    tw = ww / cols,
    th = H * 0.28,
    tiles = COURTS.map((k, i) => {
      const r = i < cols ? 0 : 1,
        ci = r ? i - cols : i,
        off = r && n % 2 ? tw / 2 : 0;
      return {
        k,
        x: wx + off + ci * tw + 4,
        y: wy + r * (th + 10),
        w: tw - 8,
        h: th,
      };
    });
  const T = tiles[pick],
    bx0 = W * 0.2,
    floor = H * 0.88,
    parts = [];
  let t0 = performance.now(),
    hitDone = false,
    last = -1;
  ov.classList.add("on");
  ov.style.opacity = 1;
  cancelAnimationFrame(showCourtPick.raf);
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  function tile(o, lit, dim) {
    const k = o.k;
    c.save();
    c.fillStyle = "#10101a";
    c.fillRect(o.x - 3, o.y - 3, o.w + 6, o.h + 6);
    c.fillStyle = k.g1;
    c.fillRect(o.x, o.y, o.w, o.h);
    c.fillStyle = k.c1;
    c.fillRect(o.x + o.w * 0.12, o.y + o.h * 0.3, o.w * 0.76, o.h * 0.48);
    c.strokeStyle = k.line;
    c.lineWidth = 2;
    c.strokeRect(o.x + o.w * 0.12, o.y + o.h * 0.3, o.w * 0.76, o.h * 0.48);
    c.beginPath();
    c.moveTo(o.x + o.w / 2, o.y + o.h * 0.22);
    c.lineTo(o.x + o.w / 2, o.y + o.h * 0.8);
    c.stroke();
    c.fillStyle = "rgba(0,0,0,.55)";
    c.fillRect(o.x, o.y + o.h - 20, o.w, 20);
    c.fillStyle = "#fff";
    c.font = `${Math.round(Math.min(18, o.w / 6))}px "Jersey 10",monospace`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(tr(k.n).toUpperCase(), o.x + o.w / 2, o.y + o.h - 10);
    if (dim) {
      c.fillStyle = "rgba(8,8,16,.62)";
      c.fillRect(o.x, o.y, o.w, o.h);
    }
    if (lit) {
      c.strokeStyle = lit === 2 ? "#fff" : "#ffd400";
      c.lineWidth = lit === 2 ? 6 : 4;
      c.strokeRect(o.x - 2, o.y - 2, o.w + 4, o.h + 4);
    }
    c.restore();
  }
  function frame(now) {
    const t = (now - t0) / 1000;
    if (t > CP_DUR + 0.1) {
      ov.classList.remove("on");
      return;
    }
    const shake = hitDone ? Math.max(0, 0.35 - (t - 1.45)) * 14 : 0;
    c.save();
    c.clearRect(0, 0, W, H);
    c.translate(shake ? rnd(-shake, shake) : 0, shake ? rnd(-shake, shake) : 0);
    /* sfondo: palestra scura, muro di mattoni, pavimento */
    c.fillStyle = "#161a26";
    c.fillRect(-20, -20, W + 40, H + 40);
    c.fillStyle = "#1d2232";
    for (let y = 0; y < floor; y += 16)
      for (let x = ((y / 16) % 2) * 14; x < W; x += 28)
        c.fillRect(x, y, 26, 14);
    c.fillStyle = "#2a2f42";
    c.fillRect(-20, floor, W + 40, H);
    c.fillStyle = "#ffd400";
    c.fillRect(-20, floor, W + 40, 3);
    c.fillStyle = "#ffd400";
    c.font = `${Math.round(H * 0.07)}px "Jersey 10",monospace`;
    c.textAlign = "left";
    c.textBaseline = "top";
    c.fillText(tr("SCELTA DEL CAMPO"), W * 0.04, H * 0.04);
    /* luce che gira sui riquadri, rallenta e si ferma sul campo estratto quando arriva la palla */
    const tHit = 1.45;
    let cur;
    if (t < tHit) {
      const steps = Math.floor(14 * ease(t / tHit)) + pick + n * 2;
      cur = steps % n;
    } else cur = pick;
    if (cur !== last && t < tHit) {
      last = cur;
      try {
        SFX.tick();
      } catch (e) {}
    }
    tiles.forEach((o, i) =>
      tile(o, i === cur ? (t >= tHit ? 2 : 1) : 0, t >= tHit && i !== pick),
    );
    /* giocatore: lancio, salto, schiacciata (a 0,95 s), atterraggio */
    const jumpT = 0.55,
      spkT = 0.95,
      landT = 1.35;
    let pose = "idle",
      dy = 0;
    if (t > jumpT && t < landT) {
      const k = (t - jumpT) / (landT - jumpT);
      dy = -Math.sin(k * Math.PI) * H * 0.22;
      pose = t < spkT ? "jump" : "spike";
    } else if (t >= landT) pose = t > 2 ? "cheer" : "idle";
    const f = Math.max(1, (H * 0.36) / 56);
    drawFig(c, ch, sk, bx0, floor + dy, f, { pose, fr: 0 }, 1);
    /* palla: lanciata in alto, poi schiacciata dritta sul riquadro */
    const hx = bx0 + H * 0.06,
      hy = floor + dy - H * 0.36;
    let px,
      py,
      r = Math.max(5, H * 0.03);
    if (t < spkT) {
      const k = t / spkT;
      px = hx;
      py =
        floor - H * 0.28 - Math.sin(k * Math.PI) * H * 0.34 + (k > 0.5 ? 0 : 0);
      py = Math.min(py, floor - H * 0.2);
      if (t > jumpT)
        py = lerp(py, hy, Math.min(1, (t - jumpT) / (spkT - jumpT)));
    } else if (t < tHit) {
      const k = ease((t - spkT) / (tHit - spkT));
      const sx = bx0 + H * 0.08,
        sy = floor - H * 0.58;
      px = lerp(sx, T.x + T.w / 2, k);
      py = lerp(sy, T.y + T.h / 2, k) - Math.sin(k * Math.PI) * H * 0.04;
      for (let i = 1; i < 6; i++) {
        const kk = Math.max(0, k - i * 0.05);
        c.globalAlpha = 0.5 - i * 0.08;
        c.fillStyle = "#ffd400";
        c.beginPath();
        c.arc(
          lerp(sx, T.x + T.w / 2, kk),
          lerp(sy, T.y + T.h / 2, kk),
          r * (1 - i * 0.12),
          0,
          7,
        );
        c.fill();
      }
      c.globalAlpha = 1;
    } else {
      const k = Math.min(1, (t - tHit) / 0.9);
      px = T.x + T.w / 2 - k * W * 0.12;
      py = T.y + T.h / 2 + Math.min(floor - T.y - T.h / 2 - r, k * k * H * 0.9);
    }
    if (t >= tHit && !hitDone) {
      hitDone = true;
      try {
        SFX.spike();
        vib(40);
        if (screen === "game" && GM.mode === "play") playMusic("match");
      } catch (e) {}
      for (let i = 0; i < 28; i++)
        parts.push({
          x: T.x + T.w / 2,
          y: T.y + T.h / 2,
          vx: rnd(-260, 260),
          vy: rnd(-320, 120),
          l: rnd(0.4, 0.9),
          t: 0,
          col: i % 3 ? T.k.line : "#fff",
        });
    }
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(px, py, r, 0, 7);
    c.fill();
    c.strokeStyle = "#10101a";
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = "#ffd400";
    c.beginPath();
    c.arc(px, py, r, Math.PI * 0.1, Math.PI * 0.9);
    c.fill();
    /* crepe e scintille sul riquadro colpito */
    if (hitDone) {
      c.strokeStyle = "rgba(16,16,26,.8)";
      c.lineWidth = 2;
      const cx = T.x + T.w / 2,
        cy = T.y + T.h / 2;
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.3,
          L = Math.min(T.w, T.h) * 0.45;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx + Math.cos(a) * L * 0.5, cy + Math.sin(a) * L * 0.5 + 3);
        c.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L);
        c.stroke();
      }
      const dt = 1 / 60;
      for (const q of parts) {
        q.t += dt;
        q.vy += 600 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        if (q.t < q.l) {
          c.fillStyle = q.col;
          c.fillRect(q.x, q.y, 4, 4);
        }
      }
      const k = Math.min(1, (t - tHit) / 0.25),
        sc = 1 + (1 - k) * 0.6;
      c.fillStyle = "rgba(10,10,18,.85)";
      c.fillRect(W * 0.3, H * 0.775, W * 0.62, H * 0.1);
      c.save();
      c.translate(W * 0.61, H * 0.825);
      c.scale(sc, sc);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = `${Math.round(H * 0.1)}px "Jersey 10",monospace`;
      c.lineWidth = 6;
      c.strokeStyle = "#10101a";
      const txt = tr("SI GIOCA A") + ": " + tr(T.k.n).toUpperCase();
      c.strokeText(txt, 0, 0);
      c.fillStyle = "#ffd400";
      c.fillText(txt, 0, 0);
      c.restore();
    }
    c.restore();
    ov.style.opacity = t > CP_DUR - 0.4 ? Math.max(0, (CP_DUR - t) / 0.4) : 1;
    showCourtPick.raf = requestAnimationFrame(frame);
  }
  showCourtPick.raf = requestAnimationFrame(frame);
}
function hideCourtPick() {
  cancelAnimationFrame(showCourtPick.raf);
  const ov = $("#cpOv");
  if (ov) ov.classList.remove("on");
}
