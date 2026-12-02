/* ============ CICLO ============ */
function refreshCanvases() {
  if (screen === "menu") $$("#modes canvas").forEach(modeArt);
  if (screen === "menu") acctChip();
  if (screen === "courts")
    $$("#courtRow .court").forEach((b) =>
      courtPreview(b.querySelector("canvas"), CTM[b.dataset.ct]),
    );
}
/* Logica a passo fisso 60 Hz: identica su telefoni lenti e veloci; il rendering va al ritmo dello schermo */
const STEP = 1 / 60;
let last = performance.now(),
  acc = 0;
/* il ciclo non deve mai fermarsi: un errore in un fotogramma (disegno, rete, HUD) prima bloccava tutto il gioco */
let frameErrs = 0;
function frame(now) {
  requestAnimationFrame(frame);
  try {
    frameBody(now);
  } catch (e) {
    if (++frameErrs < 6) console.error("frame", e);
    if (
      GM.net &&
      !GM.net.spec &&
      frameErrs > 200 &&
      typeof netEnd === "function"
    )
      netEnd("Errore del gioco: partita interrotta.", false);
  }
}
function frameBody(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (GM.teams && !GM.paused && !(GM.mode === "play" && GM.state === "end")) {
    acc += dt;
    let n = 0;
    const spec = GM.net && GM.net.spec,
      lim = spec && specLag() > 40 ? 400 : 8;
    if (spec && lim > 8) acc = lim * STEP;
    while (acc >= STEP && n < lim) {
      if (spec ? !specReady() : GM.net && !netReady()) {
        acc = Math.min(acc, STEP * 3);
        break;
      }
      update(STEP);
      acc -= STEP;
      n++;
    }
    if (n === lim) acc = 0;
  } else acc = 0;
  if (GM.net && !GM.net.spec) netFrame(now);
  if (
    GM.net &&
    GM.net.spec &&
    GM.state !== "end" &&
    now - NET.lastRx > NET_TIMEOUT
  )
    specEnd("La partita non risponde più.");
  if (GM.train) trainFrame(dt);
  if (screen === "menu") lobbyFrame(now);
  else render();
  hudFrame();
  if (screen === "chars") {
    const c = charOf(DET);
    const fr = Math.floor(now / 500) % 2;
    const k = c.id + fr + (S.equip[c.id] || "");
    if (frame.k !== k) {
      frame.k = k;
      const [ps, pf] = sigOf(c);
      drawPortrait(
        $("#detailCv"),
        c,
        skinOf(DET),
        null,
        fr ? ps : "idle",
        fr ? pf : 0,
      );
    }
  }
}
addEventListener("resize", () => {
  clearTimeout(layout.h);
  layout.h = setTimeout(layout, 120);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && GM.mode === "play" && GM.state !== "end")
    togglePause(true);
});
startDemo();
layout();
refreshWallets();
if (document.fonts)
  document.fonts.ready.then(() => {
    buildBG();
    refreshCanvases();
  });
requestAnimationFrame(frame);
if (AUTO) {
  SEL.n = 2;
  SEL.slots = ["kossi", "bea", "rocco", "zuri"];
  setTimeout(() => {
    S.tut = 1;
    startMatch();
  }, 300);
}
Object.assign(window.__smash, {
  courtShot: (id, w = 400, h = 200) => {
    const cv2 = document.createElement("canvas");
    cv2.width = w;
    cv2.height = h;
    const c = cv2.getContext("2d");
    const cm = makeCam(w, h);
    drawBG(c, cm, CTM[id], w, h);
    drawNet(c, cm);
    return cv2.toDataURL();
  },
  COURTS,
  submit: submitMatch,
  beginMatch,
  startTraining,
  trEv,
  resetRally,
  CTM,
  TSTEPS,
});
Object.assign(window.__smash, {
  music: async (k, b) => {
    const buf = await chipRender(k, b);
    const L = buf.getChannelData(0),
      R2 = buf.getChannelData(1),
      n = L.length,
      dv = new DataView(new ArrayBuffer(44 + n * 4));
    const ws = (o, s) => {
      for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i));
    };
    ws(0, "RIFF");
    dv.setUint32(4, 36 + n * 4, true);
    ws(8, "WAVEfmt ");
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 2, true);
    dv.setUint32(24, buf.sampleRate, true);
    dv.setUint32(28, buf.sampleRate * 4, true);
    dv.setUint16(32, 4, true);
    dv.setUint16(34, 16, true);
    ws(36, "data");
    dv.setUint32(40, n * 4, true);
    let peak = 0;
    for (let i = 0; i < n; i++)
      peak = Math.max(peak, Math.abs(L[i]), Math.abs(R2[i]));
    const g = peak > 0.95 ? 0.95 / peak : 1;
    for (let i = 0; i < n; i++) {
      dv.setInt16(
        44 + i * 4,
        Math.max(-1, Math.min(1, L[i] * g)) * 32767,
        true,
      );
      dv.setInt16(
        46 + i * 4,
        Math.max(-1, Math.min(1, R2[i] * g)) * 32767,
        true,
      );
    }
    const u8 = new Uint8Array(dv.buffer);
    let s = "";
    for (let i = 0; i < u8.length; i += 32768)
      s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    return [btoa(s), peak];
  },
  lobby: {
    phase: (v) => {
      LB.phaseT = v;
    },
    sel: (m, f) => lobbySelect(m, f),
    sheet: (v) => lobbySheet(v),
    emote: (id) => lobbyEmote(id),
    ready: () => lobbyReady(),
    st: () => LB,
  },
});
window.__smash.ev = (src) => eval(src);
