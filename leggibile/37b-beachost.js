/* ============ COLONNA SONORA BEACH (v2.1) ============
   Quattro brani originali, generati dal vivo con WebAudio come gli altri (nessun file, nessun problema di diritti):
   - "Onda Lunga": dembow da spiaggia, 96 BPM, Sol minore, marimba in primo piano, shaker e basso profondo.
   - "Steel Pan Party": soca caraibica, 126 BPM, Do maggiore, melodia di steel drum, rullante in levare e congas.
   - "Surf Point": surf rock anni '60, 168 BPM, Mi minore, chitarra twang con tremolo, basso al galoppo.
   - "Tramonto a Lomé": afro house, 120 BPM, La minore, marimba, congas e shaker: il campo di casa.
   Melodie, accordi e ritmi sono scritti da zero per Smash Duo.
   Da v2.1 le partite usano questi brani (uno per campo, oppure quello scelto in Opzioni); i vecchi mp3 restano
   come scelta "Brani mp3" in Opzioni, ma non partono più da soli perché non sono nostri. */

/* --- strumenti nuovi --- */
/* steel drum: fondamentale + ottava + dodicesima, attacco secco con un filo di "ping" che scende */
function iSteel(ac, out, t, f, d, v = 0.11) {
  const L = Math.min(0.9, d + 0.35);
  [
    [1, v, 1],
    [2, v * 0.55, 0.6],
    [3, v * 0.16, 0.35],
    [4.18, v * 0.07, 0.2],
  ].forEach(([m, a, k]) => {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f * m * 1.012, t);
    o.frequency.exponentialRampToValueAtTime(f * m, t + 0.03);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(a, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + L * k);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + L + 0.02);
  });
}
/* chitarra surf: dente di sega filtrato, attacco che "twanga" salendo di poco, tremolo veloce */
function iSurf(ac, out, t, f, d, v = 0.07) {
  const fl = ac.createBiquadFilter(),
    g = ac.createGain(),
    trm = ac.createGain(),
    lfo = ac.createOscillator(),
    lg = ac.createGain();
  fl.type = "bandpass";
  fl.Q.value = 1.1;
  fl.frequency.setValueAtTime(2600, t);
  fl.frequency.exponentialRampToValueAtTime(1400, t + Math.max(0.06, d));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.004);
  g.gain.exponentialRampToValueAtTime(v * 0.5, t + Math.min(0.2, d));
  g.gain.setValueAtTime(v * 0.5, t + Math.max(0.02, d - 0.03));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.1);
  trm.gain.value = 1;
  lfo.frequency.value = 8.5;
  lg.gain.value = d > 0.25 ? 0.35 : 0;
  lfo.connect(lg);
  lg.connect(trm.gain);
  [
    ["sawtooth", 0],
    ["square", 5],
  ].forEach(([ty, dt]) => {
    const o = ac.createOscillator();
    o.type = ty;
    o.frequency.setValueAtTime(f * 0.985, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.025);
    o.detune.value = dt;
    o.connect(fl);
    o.start(t);
    o.stop(t + d + 0.12);
  });
  fl.connect(g);
  g.connect(trm);
  trm.connect(out);
  lfo.start(t);
  lfo.stop(t + d + 0.12);
}
/* tom per i fill del surf */
function iTom(ac, out, t, v = 0.4) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(190, t);
  o.frequency.exponentialRampToValueAtTime(95, t + 0.18);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.27);
}

/* il sequencer di 37-music.js chiama una voce per nome: aggiungo le nuove senza toccare quelle vecchie */
const _chipBar0 = chipBar;
chipBar = function (ac, out, lead, k, sec, i, t0) {
  const T = TRACKS[k];
  if (T.voice !== "steel" && T.voice !== "surf" && !T.tom)
    return _chipBar0(ac, out, lead, k, sec, i, t0);
  /* voce nuova: suono la base con la voce "marimba" muta e poi la melodia con lo strumento giusto */
  const v0 = T.voice;
  T.voice = "__none";
  const dur = _chipBar0(ac, out, muteFor(ac), k, sec, i, t0);
  T.voice = v0;
  const NS = T.steps || 16,
    st = 60 / T.bpm / (T.spb || 4),
    bar = T.lead[sec][i];
  const at = (j) => t0 + j * st + (j % 2 ? T.swing * st : 0);
  for (let j = 0; j < NS; j++) {
    const t = at(j);
    if (T.tom && T.tom[j]) iTom(ac, out, t, T.tom[j] === 2 ? 0.5 : 0.32);
    const n = bar[j];
    if (n !== N_ && n > 0) {
      let len = 1;
      while (j + len < NS && bar[j + len] === -1) len++;
      const d = len * st * 0.95,
        f = mtof(n);
      if (v0 === "steel") iSteel(ac, lead, t, f, d);
      else if (v0 === "surf") iSurf(ac, lead, t, f, d);
      else iMarimba(ac, lead, t, f, d);
    }
  }
  return dur;
};
const MUTES = new WeakMap();
function muteFor(ac) {
  let m = MUTES.get(ac);
  if (!m) {
    m = ac.createGain();
    m.gain.value = 0;
    m.connect(ac.destination);
    MUTES.set(ac, m);
  }
  return m;
}

/* "Onda Lunga" — dembow da spiaggia */
TRACKS.onda = {
  bpm: 96,
  swing: 0,
  name: "Onda Lunga",
  chords: {
    A: [
      [55, 58, 62],
      [51, 55, 58],
      [46, 50, 53],
      [53, 57, 60],
    ],
    B: [
      [51, 55, 58],
      [46, 50, 53],
      [53, 57, 60],
      [50, 54, 57],
    ],
  },
  lead: {
    A: [
      [74, -1, 72, 70, -1, 67, -1, 70, 72, -1, 74, -1, 77, -1, 74, -1],
      [75, -1, 74, 72, -1, 70, -1, 67, 70, -1, -1, -1, N_, N_, 67, 70],
      [74, -1, 72, 70, -1, 74, -1, 77, 79, -1, 77, -1, 74, -1, 72, -1],
      [72, -1, 70, -1, 69, -1, 65, -1, 69, -1, -1, -1, N_, N_, N_, N_],
    ],
    A2: [
      [74, -1, 72, 70, -1, 67, -1, 70, 72, -1, 74, -1, 77, -1, 74, -1],
      [75, -1, 74, 72, -1, 70, -1, 67, 70, -1, -1, -1, N_, N_, 67, 70],
      [74, -1, 72, 70, -1, 74, -1, 77, 79, -1, 77, -1, 74, -1, 72, -1],
      [72, -1, 74, -1, 77, -1, 74, -1, 79, -1, -1, -1, N_, N_, N_, N_],
    ],
    B: [
      [79, -1, N_, 79, N_, 77, -1, 74, -1, -1, 77, -1, 79, -1, 82, -1],
      [82, -1, N_, 79, N_, 77, -1, 74, -1, -1, 70, -1, 74, -1, 77, -1],
      [77, -1, N_, 77, N_, 74, -1, 72, -1, -1, 74, -1, 77, -1, 79, -1],
      [81, -1, 79, -1, 78, -1, 74, -1, 78, -1, -1, -1, N_, N_, N_, N_],
    ],
  },
  form: [
    ["A", "A2"],
    ["B", "B"],
    ["A", "A2"],
    ["B", "A2"],
  ],
  bass: [0, N_, N_, 0, N_, N_, 0, N_, 0, N_, N_, 0, N_, N_, 7, N_],
  bassWave: "sine",
  bassV: 0.42,
  bassLen: 2.2,
  kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  snare: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0],
  hat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
  shaker: [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  pizz: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0],
  voice: "marimba",
};

/* "Steel Pan Party" — soca */
TRACKS.pan = {
  bpm: 126,
  swing: 0,
  name: "Steel Pan Party",
  chords: {
    A: [
      [48, 52, 55],
      [53, 57, 60],
      [55, 59, 62],
      [48, 52, 55],
    ],
    B: [
      [57, 60, 64],
      [53, 57, 60],
      [55, 59, 62],
      [55, 59, 62],
    ],
  },
  lead: {
    A: [
      [72, -1, 76, -1, 79, -1, 76, 79, -1, 81, -1, 79, 76, -1, 72, -1],
      [77, -1, 81, -1, 84, -1, 81, 84, -1, 86, -1, 84, 81, -1, 77, -1],
      [79, -1, 83, -1, 86, -1, 83, 86, -1, 88, -1, 86, 83, -1, 79, -1],
      [84, -1, 83, -1, 79, -1, 76, -1, 72, -1, -1, -1, N_, N_, N_, N_],
    ],
    A2: [
      [72, -1, 76, -1, 79, -1, 76, 79, -1, 81, -1, 79, 76, -1, 72, -1],
      [77, -1, 81, -1, 84, -1, 81, 84, -1, 86, -1, 84, 81, -1, 77, -1],
      [79, -1, 83, -1, 86, -1, 83, 86, -1, 88, -1, 86, 83, -1, 79, -1],
      [76, -1, 79, -1, 84, -1, 88, -1, 84, -1, -1, -1, N_, N_, N_, N_],
    ],
    B: [
      [81, 81, N_, 79, 81, -1, 84, -1, 81, -1, 79, -1, 76, -1, -1, -1],
      [77, 77, N_, 76, 77, -1, 81, -1, 77, -1, 76, -1, 72, -1, -1, -1],
      [74, -1, 76, -1, 77, -1, 79, -1, 81, -1, 83, -1, 84, -1, 86, -1],
      [86, -1, -1, -1, 83, -1, -1, -1, 79, -1, -1, -1, 74, -1, -1, -1],
    ],
  },
  form: [
    ["A", "A2"],
    ["B", "B"],
    ["A", "A2"],
    ["B", "A2"],
  ],
  bass: [0, N_, N_, 12, N_, N_, 0, N_, 0, N_, N_, 12, N_, N_, 7, N_],
  bassWave: "triangle",
  bassV: 0.34,
  bassLen: 1.8,
  kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  snare: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
  clap: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  conga: [0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 1, 0, 2, 0, 0],
  rim: [0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0],
  pizz: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
  crash: 1,
  voice: "steel",
};

/* "Surf Point" — surf rock */
TRACKS.surf = {
  bpm: 168,
  swing: 0,
  name: "Surf Point",
  chords: {
    A: [
      [52, 55, 59],
      [48, 52, 55],
      [50, 54, 57],
      [47, 51, 54],
    ],
    B: [
      [57, 60, 64],
      [52, 55, 59],
      [48, 52, 55],
      [47, 51, 54],
    ],
  },
  lead: {
    A: [
      [76, -1, -1, 74, 76, -1, 79, -1, 76, -1, 74, -1, 71, -1, -1, -1],
      [72, -1, -1, 71, 72, -1, 76, -1, 72, -1, 71, -1, 67, -1, -1, -1],
      [74, -1, -1, 72, 74, -1, 78, -1, 81, -1, 78, -1, 74, -1, -1, -1],
      [75, -1, -1, -1, 78, -1, -1, -1, 71, -1, -1, -1, N_, N_, N_, N_],
    ],
    A2: [
      [76, -1, -1, 74, 76, -1, 79, -1, 76, -1, 74, -1, 71, -1, -1, -1],
      [72, -1, -1, 71, 72, -1, 76, -1, 72, -1, 71, -1, 67, -1, -1, -1],
      [74, -1, -1, 72, 74, -1, 78, -1, 81, -1, 78, -1, 74, -1, -1, -1],
      [75, -1, 78, -1, 81, -1, 83, -1, -1, -1, -1, -1, N_, N_, N_, N_],
    ],
    B: [
      [81, 81, 81, 81, 79, 79, 79, 79, 76, 76, 76, 76, 72, -1, -1, -1],
      [79, 79, 79, 79, 76, 76, 76, 76, 71, 71, 71, 71, 67, -1, -1, -1],
      [76, 76, 76, 76, 79, 79, 79, 79, 84, -1, 83, -1, 79, -1, 76, -1],
      [78, -1, -1, -1, 75, -1, -1, -1, 71, -1, 74, -1, 75, -1, 78, -1],
    ],
  },
  form: [
    ["A", "A2"],
    ["B", "B"],
    ["A", "A2"],
    ["B", "A2"],
  ],
  bass: [0, N_, 0, 0, 7, N_, 7, 7, 12, N_, 12, 12, 7, N_, 7, 7],
  bassWave: "triangle",
  bassV: 0.3,
  bassLen: 0.9,
  kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 0],
  tom: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2],
  crash: 1,
  voice: "surf",
};

/* "Tramonto a Lomé" — afro house */
TRACKS.lome = {
  bpm: 120,
  swing: 0.04,
  name: "Tramonto a Lomé",
  chords: {
    A: [
      [57, 60, 64],
      [52, 55, 59],
      [53, 57, 60],
      [55, 59, 62],
    ],
    B: [
      [53, 57, 60],
      [55, 59, 62],
      [57, 60, 64],
      [57, 60, 64],
    ],
  },
  lead: {
    A: [
      [76, -1, N_, 72, -1, N_, 74, -1, 76, -1, N_, 79, -1, 76, -1, N_],
      [74, -1, N_, 71, -1, N_, 72, -1, 74, -1, N_, 76, -1, 74, -1, N_],
      [72, -1, N_, 69, -1, N_, 72, -1, 77, -1, N_, 76, -1, 74, -1, N_],
      [71, -1, N_, 74, -1, N_, 79, -1, -1, -1, N_, N_, N_, N_, N_, N_],
    ],
    A2: [
      [76, -1, N_, 72, -1, N_, 74, -1, 76, -1, N_, 79, -1, 76, -1, N_],
      [74, -1, N_, 71, -1, N_, 72, -1, 74, -1, N_, 76, -1, 74, -1, N_],
      [72, -1, N_, 69, -1, N_, 72, -1, 77, -1, N_, 76, -1, 74, -1, N_],
      [74, -1, N_, 76, -1, N_, 79, -1, 83, -1, -1, -1, N_, N_, N_, N_],
    ],
    B: [
      [81, -1, 79, -1, 77, -1, 76, -1, 77, -1, N_, 72, -1, -1, N_, N_],
      [79, -1, 77, -1, 76, -1, 74, -1, 76, -1, N_, 71, -1, -1, N_, N_],
      [76, -1, 77, -1, 79, -1, 81, -1, 84, -1, 83, -1, 81, -1, 79, -1],
      [81, -1, -1, -1, -1, -1, -1, -1, N_, N_, 76, -1, 79, -1, 81, -1],
    ],
  },
  form: [
    ["A", "A2"],
    ["B", "B"],
    ["A", "A2"],
    ["B", "A2"],
  ],
  bass: [0, N_, N_, 0, N_, N_, 12, N_, N_, 0, N_, N_, 7, N_, N_, N_],
  bassWave: "sine",
  bassV: 0.4,
  bassLen: 1.9,
  kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  clap: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  hat: [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0],
  conga: [0, 0, 1, 0, 0, 1, 0, 2, 0, 0, 1, 0, 2, 0, 1, 0],
  shaker: [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  voice: "marimba",
};

/* quale brano per quale campo (in "Automatica"); la rotazione vale per i campi senza brano */
const COURT_TRACK = {
  lido: "onda",
  olimpia: "pan",
  giungla: "lome",
  neon: "sole",
  luna: "surf",
  cielo: "pan",
  neve: "beethoven",
  inferno: "surf",
};
const OST_LIST = [
  ["auto", "Automatica (una per campo)"],
  ["onda", "Onda Lunga"],
  ["pan", "Steel Pan Party"],
  ["surf", "Surf Point"],
  ["lome", "Tramonto a Lomé"],
  ["sole", "Salto nel Sole"],
  ["beethoven", "Sfida in Do minore"],
  ["mp3", "Brani mp3 (non originali)"],
];
MATCH_TRACKS.length = 0;
MATCH_TRACKS.push("onda", "pan", "surf", "lome", "sole", "beethoven");
const _matchTrack0 = matchTrack;
matchTrack = function () {
  const pick = S.set.ost || "auto";
  if (pick !== "auto" && pick !== "mp3" && TRACKS[pick]) return pick;
  const id = GM && GM.court && GM.court.id;
  if (COURT_TRACK[id] && TRACKS[COURT_TRACK[id]]) return COURT_TRACK[id];
  return _matchTrack0();
};
function ostName() {
  const o = OST_LIST.find((x) => x[0] === (S.set.ost || "auto"));
  return o ? o[1] : OST_LIST[0][1];
}
