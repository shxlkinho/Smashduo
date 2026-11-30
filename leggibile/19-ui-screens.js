/* ============ SCHERMATE ============ */
let screen = "title";
function show(id) {
  $$(".screen").forEach((s) => s.classList.toggle("on", s.id === id));
  screen = id;
  const inGame = id === "game";
  hud.hidden = !inGame;
  ctr.hidden = !inGame;
  if (id === "menu") {
    menuInfo();
    misBadge();
  }
  refreshWallets();
  requestAnimationFrame(refreshCanvases);
}
function menuInfo() {
  const P = S.prof,
    lg = league(P.rating);
  $("#lvl").textContent = P.rating;
  $("#lvl").style.background = lg[2];
  $("#pname").textContent = S.me && S.me.name ? S.me.name : "Giocatore";
  $("#rec").textContent = `${lg[1]} · ${P.w} V / ${P.m - P.w} S`;
  $("#rkTag").textContent = lg[1] + " · " + P.rating;
  $("#rkSub").textContent = S.me ? "Col tuo giocatore" : "Crea prima il tuo giocatore";
  $("#psTag").textContent = "Livello " + passLv() + (S.pass.prem ? " · Premium" : "");
  $("#meSub").textContent = S.me ? "Modifica aspetto e posa" : "Crealo e personalizzalo";
}
function toast(t) {
  const e = $("#toast");
  e.textContent = t;
  e.classList.add("on");
  clearTimeout(toast.h);
  toast.h = setTimeout(() => e.classList.remove("on"), 2400);
}
function refreshWallets() {
  $$(".wallet").forEach(
    (w) =>
      (w.innerHTML = `<span class="pill">${COIN}<span>${S.coins}</span></span><span class="pill">${GEM}<span>${S.gems}</span></span>`),
  );
}
function startDemo() {
  const n = Math.random() < 0.3 ? 3 : 2;
  const ids = [...CH].sort(() => Math.random() - 0.5).slice(0, n * 2);
  const ct = COURTS[Math.floor(Math.random() * COURTS.length)];
  newMatch(
    "demo",
    ids,
    ids.map((c) => c.skins[Math.floor(Math.random() * 2)]),
    ct,
    99,
    1,
    n,
  );
}
/* schermo intero: va chiesto durante un tocco (regola dei browser). Su Android blocca anche l'orizzontale */
function goFull() {
  const d = document.documentElement,
    rq = d.requestFullscreen || d.webkitRequestFullscreen;
  if (document.fullscreenElement || document.webkitFullscreenElement || !rq) return;
  try {
    const p = rq.call(d, { navigationUI: "hide" });
    const lock = () => {
      try {
        screen.orientation &&
          screen.orientation.lock &&
          screen.orientation.lock("landscape").catch(() => {});
      } catch (e) {}
    };
    p && p.then ? p.then(lock, () => {}) : lock();
  } catch (e) {}
}
function toggleFull() {
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  } else goFull();
}
const IOS = /iP(hone|od)/.test(navigator.userAgent) && !window.MSStream,
  STANDALONE =
    matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches ||
    navigator.standalone;
$("#fsBtn").onclick = () => {
  SFX.click();
  if (IOS && !STANDALONE) {
    toast("Su iPhone: tocca Condividi → Aggiungi a schermata Home, poi apri il gioco da lì");
    return;
  }
  toggleFull();
};
$("#startBtn").onclick = () => {
  initAudio();
  goFull();
  SFX.click();
  show("menu");
  playMusic("menu");
  autoJoinFromLink();
};
$("#title").addEventListener("click", (e) => {
  if (e.target.id !== "startBtn") $("#startBtn").click();
});
$$("[data-back]").forEach(
  (b) =>
    (b.onclick = () => {
      SFX.click();
      show(b.dataset.back);
    }),
);
$$("[data-go]").forEach(
  (t) =>
    (t.onclick = () => {
      SFX.click();
      const g = t.dataset.go;
      if (g === "play") openChars("select");
      else if (g === "ranked") startRanked();
      else if (g === "chars") openChars("roster");
      else if (g === "shop") openShop("skin");
      else if (g === "opts") openOpts();
      else if (g === "pass") openPass();
      else if (g === "me") openCreate();
      else if (g === "profile") openProfile();
      else if (g === "missions") openMis();
      else if (g === "online") openOnline();
    }),
);
/* arte delle carte modalità */
function modeArt(cvs) {
  const kind = cvs.dataset.art,
    r = cvs.getBoundingClientRect();
  const h = 72,
    w = Math.max(60, Math.round(h * (r.width / Math.max(1, r.height))));
  cvs.width = w;
  cvs.height = h;
  const c = cvs.getContext("2d");
  c.imageSmoothingEnabled = false;
  const R = mulberry(kind.length * 7);
  if (kind === "play") {
    c.fillStyle = "#e0bf80";
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) {
      c.fillStyle = "#d6b574";
      c.fillRect(x, 0, 6, h);
    }
    c.fillStyle = "#fff";
    c.fillRect(0, h - 14, w, 1);
    c.fillStyle = "#1a1d26";
    c.fillRect(Math.round(w / 2), 10, 1, h - 20);
    c.fillStyle = "#fff";
    c.fillRect(Math.round(w / 2) - 1, 10, 3, 1);
    const a = CHM.kossi,
      b = CHM.zuri,
      d = CHM.rocco;
    c.drawImage(sprite(a, a.skins[0], "spike", 1), Math.round(w / 2) - 34, h - SH - 16);
    c.drawImage(sprite(b, b.skins[0], "run", 0), Math.round(w / 2) - 58, h - SH - 8);
    c.drawImage(sprite(d, d.skins[0], "jump", 0, true), Math.round(w / 2) + 10, h - SH - 18);
    c.fillStyle = "#14141c";
    c.fillRect(Math.round(w / 2) - 6, 13, 5, 5);
    c.fillStyle = "#fff";
    c.fillRect(Math.round(w / 2) - 5, 14, 3, 3);
  } else if (kind === "ranked") {
    c.fillStyle = "#1a1530";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = "rgba(255,212,0,.5)";
      c.fillRect(R() * w, R() * h, 1, 1);
    }
    const x = Math.round(w / 2) - 9,
      y = 16;
    c.fillStyle = "#14141c";
    c.fillRect(x - 1, y - 1, 20, 22);
    c.fillStyle = "#ffd400";
    c.fillRect(x, y, 18, 10);
    c.fillRect(x + 4, y + 10, 10, 4);
    c.fillRect(x + 7, y + 14, 4, 3);
    c.fillRect(x + 3, y + 17, 12, 3);
    c.fillStyle = "#fff3a0";
    c.fillRect(x + 2, y + 2, 3, 5);
    pixText(c, "S1", x + 4, y + 30, "#ffd400");
  } else if (kind === "chars") {
    c.fillStyle = "#16213a";
    c.fillRect(0, 0, w, h);
    const ids = ["ingrid", "kenji", "bea", "dash"];
    ids.forEach((id, i) => {
      const ch = CHM[id];
      c.drawImage(
        sprite(ch, ch.skins[0], i % 2 ? "idle" : "cheer", 0),
        Math.round(w / 2 - 46 + i * 22),
        h - SH - 6,
      );
    });
  } else if (kind === "pass") {
    c.fillStyle = "#1d1608";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const x = Math.round(w / 2 - 36 + i * 12),
        y = 40 - i * 4;
      c.fillStyle = i < passLv() / 2 ? "#ffd400" : "#3a3220";
      c.fillRect(x, y, 9, h - y - 8);
    }
    pixText(c, "S1", Math.round(w / 2) - 3, 8, "#ffd400");
  } else if (kind === "me") {
    c.fillStyle = "#10244f";
    c.fillRect(0, 0, w, h);
    const me = myChar();
    if (me) {
      const [ps, pf] = sigOf(me);
      c.drawImage(sprite(me, me.skins[0], ps, pf), Math.round(w / 2) - 10, h - SH - 6);
    } else {
      pixText(c, "CREA", Math.round(w / 2) - 8, 24, "#ffd400");
      pixText(c, "+", Math.round(w / 2) - 1, 36, "#fff", 2);
    }
  } else if (kind === "online") {
    c.fillStyle = "#101a3a";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      c.fillStyle = "rgba(79,216,255,.35)";
      c.fillRect(Math.round(R() * w), Math.round(R() * h), 1, 1);
    }
    const a = CHM.dash,
      b2 = CHM.ingrid;
    c.drawImage(sprite(a, a.skins[0], "spike", 1), Math.round(w / 2) - 34, h - SH - 12);
    c.drawImage(sprite(b2, b2.skins[0], "jump", 0, true), Math.round(w / 2) + 12, h - SH - 12);
    pixText(c, "VS", Math.round(w / 2) - 4, 14, "#ffd400", 2);
  } else if (kind === "missions") {
    c.fillStyle = "#0f2a22";
    c.fillRect(0, 0, w, h);
    const x = Math.round(w / 2) - 14,
      y = 8;
    c.fillStyle = "#14141c";
    c.fillRect(x - 1, y - 1, 30, h - 14);
    c.fillStyle = "#e8dcc0";
    c.fillRect(x, y, 28, h - 16);
    c.fillStyle = "#8a6a3a";
    c.fillRect(x + 9, y - 3, 10, 5);
    for (let i = 0; i < 4; i++) {
      const yy = y + 8 + i * 12;
      c.fillStyle = i < 2 ? "#3ddc84" : "#b8ab90";
      c.fillRect(x + 4, yy, 5, 5);
      if (i < 2) {
        c.fillStyle = "#14141c";
        c.fillRect(x + 5, yy + 2, 1, 1);
        c.fillRect(x + 6, yy + 3, 1, 1);
        c.fillRect(x + 7, yy + 1, 1, 2);
      }
      c.fillStyle = "#6a6050";
      c.fillRect(x + 12, yy + 1, 12, 2);
    }
  } else {
    c.fillStyle = "#2a1630";
    c.fillRect(0, 0, w, h);
    const ch = CHM.rocco;
    c.drawImage(sprite(ch, ch.skins[2], "cheer", 1), Math.round(w / 2) - 10, h - SH - 6);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? "#ffd400" : "#4fd8ff";
      c.fillRect(Math.round(R() * w), Math.round(R() * h * 0.6), 2, 2);
    }
  }
}
