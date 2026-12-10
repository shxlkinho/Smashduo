/* ============ INPUT ============ */
const joyZ = $("#joyZone"),
  joyB = $("#joyBase"),
  joyK = $("#joyKnob"),
  act = $("#actBtn"),
  actK = $("#actKnob");
let joyId = null,
  joyC = [0, 0],
  actId = null,
  actC = [0, 0];
joyZ.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  initAudio();
  joyId = e.pointerId;
  joyZ.setPointerCapture(e.pointerId);
  const [x, y] = toApp(e.clientX, e.clientY);
  const zr = joyZ.getBoundingClientRect();
  const o = toApp(
    ROT ? (FLIP ? zr.left : zr.right) : zr.left,
    ROT && FLIP ? zr.bottom : zr.top,
  );
  joyC = [x, y];
  joyB.style.left = x - o[0] + "px";
  joyB.style.top = y - o[1] + "px";
  joyK.style.transform = "";
  INP.jx = INP.jy = 0;
});
joyZ.addEventListener("pointermove", (e) => {
  if (e.pointerId !== joyId) return;
  const [x, y] = toApp(e.clientX, e.clientY);
  let dx = x - joyC[0],
    dy = y - joyC[1];
  const L = Math.hypot(dx, dy),
    R = 52;
  if (L > R) {
    dx *= R / L;
    dy *= R / L;
  }
  joyK.style.transform = `translate(${dx}px,${dy}px)`;
  INP.jx = dx / R;
  INP.jy = dy / R;
});
const joyEnd = (e) => {
  if (e.pointerId !== joyId) return;
  joyId = null;
  INP.jx = INP.jy = 0;
  joyK.style.transform = "";
};
joyZ.addEventListener("pointerup", joyEnd);
joyZ.addEventListener("pointercancel", joyEnd);
/* tasto azione (mirino) e tasto super: stessi gesti (tocca o trascina per mirare). Il super attiva la super, il normale la toglie */
const supB = $("#supBtn"),
  supK = $("#supKnob");
let actEl = null;
function bindPad(el, knob, isSup) {
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    initAudio();
    if (actId !== null) return;
    const IN = GM.ctrl && GM.ctrl.in;
    if (isSup && !(GM.ctrl && GM.ctrl.meter >= 100)) return;
    if (GM.mode === "play") RAW.arm = isSup ? 2 : IN && IN.armed ? 3 : 0;
    actId = e.pointerId;
    actEl = el;
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    actC = toApp(r.left + r.width / 2, r.top + r.height / 2);
    RAW.hold = { ax: 0, ay: 0, L: 0 };
    RAW.press++;
    el.classList.add("down");
    knob.style.transform = "";
  });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== actId || actEl !== el || !RAW.hold) return;
    const [x, y] = toApp(e.clientX, e.clientY);
    let dx = x - actC[0],
      dy = y - actC[1];
    const R = 80,
      L = Math.hypot(dx, dy);
    const k = L > R ? R / L : 1;
    dx *= k;
    dy *= k;
    knob.style.transform = `translate(${dx * 0.45}px,${dy * 0.45}px)`;
    RAW.hold = { ax: dx / R, ay: dy / R, L: Math.min(1, L / R) };
  });
  const end = (e) => {
    if (e.pointerId !== actId || actEl !== el) return;
    actId = null;
    actEl = null;
    el.classList.remove("down");
    knob.style.transform = "";
    const h = RAW.hold || { L: 0, ax: 0, ay: 0 };
    RAW.hold = null;
    RAW.rel = {
      type: h.L > 0.2 && e.type !== "pointercancel" ? "aim" : "tap",
      ax: h.ax,
      ay: h.ay,
      L: h.L,
      c: e.type === "pointercancel",
    };
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
}
bindPad(act, actK, false);
bindPad(supB, supK, true);
/* tastiera (PC): WASD o frecce per muoversi, Spazio per l'azione, Spazio + direzione per mirare, E per la super, Esc pausa */
const KEYS = {};
const GAMEKEYS = [
  "Space",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
];
function keyAim() {
  const x = INP.kx,
    y = INP.ky,
    l = Math.hypot(x, y);
  return l ? { ax: x / l, ay: y / l, L: 1 } : { ax: 0, ay: 0, L: 0 };
}
addEventListener("keydown", (e) => {
  if (
    GM.mode === "play" &&
    screen === "game" &&
    GAMEKEYS.includes(e.code) &&
    !(e.target && e.target.tagName === "INPUT")
  )
    e.preventDefault();
  if (e.repeat) return;
  KEYS[e.code] = 1;
  keyVec();
  if (e.code === "Space" && GM.mode === "play") {
    initAudio();
    RAW.hold = keyAim();
    RAW.press++;
  }
  if (e.code === "Escape" && GM.mode === "play") togglePause(true);
  if (e.code === "KeyE" && GM.mode === "play") RAW.arm = 1;
});
addEventListener("keyup", (e) => {
  KEYS[e.code] = 0;
  keyVec();
  if (e.code === "Space" && GM.mode === "play") {
    const h = RAW.hold || { ax: 0, ay: 0, L: 0 };
    RAW.hold = null;
    RAW.rel = { type: h.L > 0.2 ? "aim" : "tap", ax: h.ax, ay: h.ay, L: h.L };
  }
});
addEventListener("blur", () => {
  for (const k in KEYS) KEYS[k] = 0;
  keyVec();
});
/* v2.5: con Spazio tenuto premuto i tasti di direzione servono solo a mirare (alzata, schiacciata, battuta): il giocatore non si sposta */
function keyVec() {
  INP.kx =
    (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) -
    (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0);
  INP.ky =
    (KEYS.ArrowDown || KEYS.KeyS ? 1 : 0) - (KEYS.ArrowUp || KEYS.KeyW ? 1 : 0);
  INP.mkx = KEYS.Space ? 0 : INP.kx;
  INP.mky = KEYS.Space ? 0 : INP.ky;
  if (KEYS.Space && RAW.hold) RAW.hold = keyAim();
}
/* tasto SUPER: tocchi la barra quando è carica per attivarla (e di nuovo per annullare) */
$("#meter").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  e.stopPropagation();
  initAudio();
  if (GM.mode === "play") RAW.arm = 1;
});
/* Un passo di input per ogni passo logico: legge l'input grezzo (o il replay), lo registra e lo applica allo stato */
const q2 = (v) => Math.round(v * 100) / 100;
function inputStep() {
  if (GM.net && GM.net.spec) {
    specInputStep();
    return;
  }
  if (GM.net) {
    netInputStep();
    return;
  }
  let e;
  const rp = GM.replay;
  if (rp) {
    const L = rp.log;
    while (rp.i < L.length && L[rp.i][0] < GM.tick) rp.i++;
    const cur = rp.i < L.length && L[rp.i][0] === GM.tick ? L[rp.i] : null;
    if (cur) {
      rp.st = { jx: cur[1], jy: cur[2], h: cur[5] };
      e = {
        jx: cur[1],
        jy: cur[2],
        p: cur[3],
        r: cur[4],
        h: cur[5],
        a: cur[6] || 0,
      };
    } else {
      const s = rp.st || { jx: 0, jy: 0, h: null };
      e = { jx: s.jx, jy: s.jy, p: 0, r: null, h: s.h, a: 0 };
    }
  } else {
    e = {
      jx: q2(clamp(INP.jx + (INP.mkx || 0), -1, 1)),
      jy: q2(clamp(INP.jy + (INP.mky || 0), -1, 1)),
      p: RAW.press ? 1 : 0,
      r: RAW.rel,
      h: RAW.hold ? [q2(RAW.hold.ax), q2(RAW.hold.ay), q2(RAW.hold.L)] : null,
      a: RAW.arm | 0,
    };
    RAW.press = 0;
    RAW.rel = null;
    RAW.arm = 0;
    const rec = GM.rec;
    if (rec) {
      const l = rec.log,
        pv = l.length ? l[l.length - 1] : null;
      const hs = JSON.stringify(e.h);
      if (
        e.p ||
        e.r ||
        e.a ||
        !pv ||
        pv[1] !== e.jx ||
        pv[2] !== e.jy ||
        JSON.stringify(pv[5]) !== hs
      )
        l.push(
          e.a
            ? [GM.tick, e.jx, e.jy, e.p, e.r, e.h, e.a]
            : [GM.tick, e.jx, e.jy, e.p, e.r, e.h],
        );
    }
  }
  if (GM.ctrl && GM.ctrl.in) applyIn(GM.ctrl, e);
}
/* applica un input (joystick, pressione, rilascio, mira, attiva-super) al giocatore umano p */
function applyIn(p, e) {
  const I = p.in;
  I.jx = e.jx;
  I.jy = e.jy;
  I.hold = e.h ? { ax: e.h[0], ay: e.h[1], L: e.h[2] } : null;
  if (e.a === 2) {
    if (p.meter >= 100 && !GM.cine) I.armed = true;
  } else if (e.a === 3) I.armed = false;
  else if (e.a && p.meter >= 100 && !GM.cine) I.armed = !I.armed;
  I.press = !!e.p;
  I.rel = !!e.r;
  if (e.p) I.pressT = GM.t;
  if (e.r && !e.r.c) {
    I.pending = { type: e.r.type, ax: e.r.ax, ay: e.r.ay, L: e.r.L, t: GM.t };
    if (e.r.type === "aim") I.lastAim = { type: "aim", ax: e.r.ax, ay: e.r.ay };
  }
}
/* legge l'input grezzo del telefono (una volta per passo logico) */
function sampleLocal() {
  const e = {
    jx: q2(clamp(INP.jx + (INP.mkx || 0), -1, 1)),
    jy: q2(clamp(INP.jy + (INP.mky || 0), -1, 1)),
    p: RAW.press ? 1 : 0,
    r: RAW.rel,
    h: RAW.hold ? [q2(RAW.hold.ax), q2(RAW.hold.ay), q2(RAW.hold.L)] : null,
    a: RAW.arm | 0,
  };
  RAW.press = 0;
  RAW.rel = null;
  RAW.arm = 0;
  if (VFLIP) {
    e.jx = -e.jx;
    if (e.h) e.h[0] = -e.h[0];
    if (e.r) e.r = Object.assign({}, e.r, { ax: -e.r.ax });
  }
  return e;
}
/* Rigioca una partita registrata (stesso seed + stessi input = stessa partita) */
function replayMatch(rec) {
  const a = rec.args;
  S.set.assist = rec.assist;
  newMatch(
    a[0],
    a[1].map(charOf),
    a[1].map((id, i) => {
      const c = charOf(id);
      return c.skins.find((k) => k.id === a[2][i]) || c.skins[0];
    }),
    CTM[a[3]],
    a[4],
    a[5],
    a[6],
    a[7],
    rec.seed,
  );
  GM.replay = { log: rec.log, i: 0, st: null };
  GM.rec = null;
}
const stateHash = () => {
  const b = GM.ball;
  let h = [
    GM.tick,
    GM.state,
    GM.teams.map((t) => t.score).join(":"),
    b.x.toFixed(4),
    b.y.toFixed(4),
    b.z.toFixed(4),
  ];
  for (const t of GM.teams)
    for (const p of t.p) h.push(p.x.toFixed(4), p.z.toFixed(4));
  return h.join("|");
};
window.__smash = {
  getRec: () => GM.rec || GM.lastRec,
  replay: (r) => replayMatch(r || GM.lastRec),
  step: (n) => {
    for (let i = 0; i < n; i++) update(STEP);
  },
  hash: stateHash,
  raw: RAW,
  inp: INP,
  gm: GM,
  S: () => S,
  mis: {
    state: () => misState(),
    progress: (e) => misProgress(e),
    claimable: () => misClaimable(),
  },
  on: () => ON,
  net: {
    host: (r, l, f) => netHost(r, l, f || "1v1"),
    join: (r) => netJoin(r),
    spec: (r) => netSpectate(r, "test"),
    rx: (m) => netRx(m),
    st: () => NET,
  },
};
