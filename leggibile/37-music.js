/* ============ COLONNA SONORA 8-BIT ============
   Musica originale generata dal vivo con WebAudio (nessun file da scaricare).
   - "Fischi in Spiaggia" (lobby): 104 BPM, Fa maggiore, melodia fischiata con vibrato, chitarrina a pizzico sui contrattempi,
     basso che rimbalza e batteria pop. Ispirata all'atmosfera estiva dei pezzi con il fischio, ma melodia e accordi sono nuovi.
   - "Set Point" (partita): 128 BPM, Re minore, chiptune veloce con arpeggi e cassa dritta.
   Se in MUSIC (04-audio.js) metti i tuoi file mp3, il gioco usa quelli al posto di questi. */
const N_ = null;
/* note MIDI, una per sedicesimo (16 per battuta); un numero negativo allunga la nota precedente */
const TRACKS = {
  menu: {
    bpm: 104,
    swing: 0.08,
    chords: {
      A: [
        [53, 57, 60],
        [50, 53, 57],
        [46, 50, 53],
        [48, 52, 55],
      ],
      B: [
        [46, 50, 53],
        [48, 52, 55],
        [45, 48, 52],
        [50, 53, 57],
      ],
    },
    lead: {
      A: [
        [81, -1, -1, 79, 77, -1, 72, -1, N_, N_, 74, 72, 69, -1, -1, -1],
        [N_, N_, 74, 77, 81, -1, 79, -1, 77, -1, 74, -1, -1, -1, -1, -1],
        [74, -1, 77, -1, 82, -1, 81, -1, 79, -1, 77, -1, 74, -1, 77, -1],
        [79, -1, -1, -1, N_, N_, 76, 77, 79, -1, -1, -1, -1, -1, -1, -1],
      ],
      A2: [
        [81, -1, -1, 79, 77, -1, 72, -1, N_, N_, 74, 72, 69, -1, -1, -1],
        [N_, N_, 74, 77, 81, -1, 79, -1, 77, -1, 74, -1, -1, -1, -1, -1],
        [74, -1, 77, -1, 82, -1, 81, -1, 79, -1, 77, -1, 74, -1, 72, -1],
        [76, -1, 74, -1, 72, -1, 76, -1, 77, -1, -1, -1, -1, -1, -1, -1],
      ],
      B: [
        [77, 77, N_, 74, 77, -1, 79, -1, N_, N_, 77, -1, 74, -1, 72, -1],
        [76, 76, N_, 72, 76, -1, 79, -1, N_, N_, 81, -1, 79, -1, 76, -1],
        [81, -1, -1, -1, 79, -1, 76, -1, 72, -1, -1, -1, 76, -1, 79, -1],
        [77, -1, -1, -1, 76, -1, 74, -1, 72, -1, -1, -1, N_, N_, N_, N_],
      ],
    },
    form: [
      ["A", "A"],
      ["A", "A2"],
      ["B", "B"],
      ["A", "A2"],
    ],
    bass: [0, N_, 0, N_, 12, N_, 0, N_, 0, N_, 7, N_, 12, N_, 0, 7],
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0],
    clap: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 0],
    pluck: [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0],
    voice: "whistle",
  },
  match: {
    bpm: 128,
    swing: 0,
    chords: {
      A: [
        [50, 53, 57],
        [46, 50, 53],
        [53, 57, 60],
        [48, 52, 55],
      ],
      B: [
        [46, 50, 53],
        [48, 52, 55],
        [50, 53, 57],
        [45, 49, 52],
      ],
    },
    lead: {
      A: [
        [74, -1, 69, -1, 74, 76, 77, -1, 76, -1, 74, -1, 69, -1, -1, -1],
        [74, -1, 70, -1, 74, 77, 79, -1, 77, -1, 74, -1, 70, -1, -1, -1],
        [72, -1, 69, -1, 72, 74, 77, -1, 81, -1, 79, -1, 77, -1, 76, -1],
        [76, -1, 79, -1, 76, -1, 72, -1, 74, -1, 76, -1, 72, -1, -1, -1],
      ],
      A2: [
        [74, -1, 69, -1, 74, 76, 77, -1, 76, -1, 74, -1, 69, -1, -1, -1],
        [74, -1, 70, -1, 74, 77, 79, -1, 77, -1, 74, -1, 70, -1, -1, -1],
        [72, -1, 69, -1, 72, 74, 77, -1, 81, -1, 79, -1, 77, -1, 76, -1],
        [73, -1, 76, -1, 79, -1, 76, -1, 74, -1, -1, -1, -1, -1, -1, -1],
      ],
      B: [
        [77, -1, -1, 74, -1, -1, 70, -1, 74, -1, 77, -1, 79, -1, 77, -1],
        [76, -1, -1, 72, -1, -1, 67, -1, 72, -1, 76, -1, 79, -1, 76, -1],
        [77, -1, 81, -1, 77, -1, 74, -1, 81, -1, 77, -1, 74, -1, 69, -1],
        [73, -1, -1, -1, 76, -1, -1, -1, 79, -1, -1, -1, 81, -1, -1, -1],
      ],
    },
    form: [
      ["A", "A"],
      ["A", "A2"],
      ["B", "B"],
      ["A", "A2"],
    ],
    bass: [0, 0, 12, 0, 0, 0, 12, 0, 0, 0, 12, 0, 0, 7, 12, 7],
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    clap: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
    arp: 1,
    voice: "square",
  },
};
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
/* --- strumenti (funzionano sia dal vivo sia con OfflineAudioContext) --- */
function iKick(ac, out, t, v = 1) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
  g.gain.setValueAtTime(0.9 * v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.22);
}
const NZB = new WeakMap();
function nzBuf(ac) {
  let b = NZB.get(ac);
  if (!b) {
    b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const dd = b.getChannelData(0);
    for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
    NZB.set(ac, b);
  }
  return b;
}
function iNoise(ac, out, t, d, v, type, f, q = 1) {
  const b = nzBuf(ac);
  const s = ac.createBufferSource(),
    fl = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = b;
  fl.type = type;
  fl.frequency.value = f;
  fl.Q.value = q;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(fl);
  fl.connect(g);
  g.connect(out);
  s.start(t, Math.random() * 0.7, d + 0.02);
}
function iClap(ac, out, t) {
  iNoise(ac, out, t, 0.16, 0.5, "bandpass", 1500, 0.8);
  iNoise(ac, out, t + 0.012, 0.1, 0.3, "bandpass", 2200, 1);
}
function iHat(ac, out, t, open) {
  iNoise(ac, out, t, open ? 0.18 : 0.04, open ? 0.16 : 0.12, "highpass", 7500);
}
function iTone(ac, out, t, f, d, type, v, cut) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  let n = o;
  if (cut) {
    const fl = ac.createBiquadFilter();
    fl.type = "lowpass";
    fl.frequency.value = cut;
    o.connect(fl);
    n = fl;
  }
  n.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + d + 0.02);
}
/* fischio: sinusoide che sale di mezzo tono all'attacco, vibrato dopo un attimo, un filo di fiato */
function iWhistle(ac, out, t, f, d, v = 0.2) {
  const o = ac.createOscillator(),
    g = ac.createGain(),
    lfo = ac.createOscillator(),
    lg = ac.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(f * 0.944, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.045);
  lfo.frequency.value = 5.6;
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(d, 0.18));
  lfo.connect(lg);
  lg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.03);
  g.gain.setValueAtTime(v, t + Math.max(0.04, d - 0.06));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.04);
  o.connect(g);
  g.connect(out);
  o.start(t);
  lfo.start(t);
  o.stop(t + d + 0.06);
  lfo.stop(t + d + 0.06);
  iNoise(ac, out, t, Math.min(0.08, d), 0.025, "bandpass", f * 2, 4);
}
/* una battuta della traccia k, sezione s (A/A2/B), battuta i (0-3), a partire dal tempo t0.
   steps = passi per battuta (16 di solito, 12 per i pezzi in 6/8), spb = passi per battito del metronomo */
function chipBar(ac, out, lead, k, sec, i, t0) {
  const T = TRACKS[k],
    NS = T.steps || 16,
    st = 60 / T.bpm / (T.spb || 4),
    bar = T.lead[sec][i],
    ch = T.chords[sec === "A2" ? "A" : sec][i];
  const at = (j) => t0 + j * st + (j % 2 ? T.swing * st : 0);
  if (T.pad)
    iPad(
      ac,
      out,
      t0,
      ch.map((m) => mtof(m + 12)),
      NS * st,
      T.pad,
    );
  if (T.crash && i === 0) iCrash(ac, out, t0);
  for (let j = 0; j < NS; j++) {
    const t = at(j);
    if (T.kick[j]) iKick(ac, out, t, T.kick[j] === 2 ? 0.55 : 1);
    if (T.clap && T.clap[j]) iClap(ac, out, t);
    if (T.hat && T.hat[j]) iHat(ac, out, t, T.hat[j] === 2);
    if (T.conga && T.conga[j]) iConga(ac, out, t, T.conga[j] === 2);
    if (T.shaker && T.shaker[j])
      iShaker(ac, out, t, T.shaker[j] === 2 ? 0.08 : 0.04);
    if (T.rim && T.rim[j]) iRim(ac, out, t, T.rim[j] === 2 ? 0.22 : 0.13);
    if (T.snare && T.snare[j])
      iSnare(ac, out, t, T.snare[j] === 2 ? 0.32 : 0.2);
    if (T.timp && T.timp[j])
      iTimp(ac, out, t, mtof(ch[0] - 12), T.timp[j] === 2 ? 0.5 : 0.35);
    if (T.bass[j] !== N_)
      iTone(
        ac,
        out,
        t,
        mtof(ch[0] - 12 + T.bass[j]),
        st * (T.bassLen || 1.6),
        T.bassWave || "triangle",
        T.bassV || 0.32,
        T.bassCut,
      );
    if (T.pluck && T.pluck[j])
      ch.forEach((m, q) =>
        iTone(
          ac,
          out,
          t + q * 0.008,
          mtof(m + 12),
          st * 1.3,
          "square",
          0.035,
          2600,
        ),
      );
    if (T.stab && T.stab[j])
      ch.forEach((m, q) =>
        iBrass(ac, out, t + q * 0.004, mtof(m + 12), st * 0.85, 0.03),
      );
    if (T.pizz && T.pizz[j])
      ch.forEach((m, q) => iPizz(ac, out, t + q * 0.006, mtof(m + 12), 0.07));
    if (T.arp)
      iTone(ac, out, t, mtof(ch[j % 3] + 24), st * 0.8, "square", 0.03, 3200);
    const n = bar[j];
    if (n !== N_ && n > 0) {
      let len = 1;
      while (j + len < NS && bar[j + len] === -1) len++;
      const d = len * st * 0.95,
        f = mtof(n);
      if (T.voice === "whistle") iWhistle(ac, lead, t, f, d);
      else if (T.voice === "marimba") iMarimba(ac, lead, t, f, d);
      else if (T.voice === "epiano") iEP(ac, lead, t, f, d);
      else if (T.voice === "brass") iBrass(ac, lead, t, f, d, 0.075, true);
      else {
        iTone(ac, lead, t, f, d, "square", 0.07, 3600);
        iTone(ac, lead, t, f * 1.005, d, "square", 0.03, 2400);
      }
    }
  }
  return NS * st;
}
/* rete: volume musica + eco sulla melodia */
function chipBus(ac, dest) {
  const out = ac.createGain();
  out.gain.value = 0.55;
  out.connect(dest);
  const lead = ac.createGain();
  lead.gain.value = 1;
  lead.connect(out);
  const dl = ac.createDelay(1),
    fb = ac.createGain(),
    wet = ac.createGain();
  dl.delayTime.value = 0.29;
  fb.gain.value = 0.28;
  wet.gain.value = 0.22;
  lead.connect(dl);
  dl.connect(fb);
  fb.connect(dl);
  dl.connect(wet);
  wet.connect(out);
  return { out, lead };
}
/* sequencer dal vivo: programma le battute con un po' di anticipo */
const CHIP = { k: null, bus: null, t: 0, bar: 0, iv: 0 };
function chipPlay(k) {
  chipStop();
  if (!AC || !TRACKS[k]) return;
  const bus = chipBus(AC, AC.destination);
  CHIP.k = k;
  CHIP.bus = bus;
  CHIP.t = AC.currentTime + 0.08;
  CHIP.bar = 0;
  const tick = () => {
    if (CHIP.bus !== bus) return;
    while (CHIP.t < AC.currentTime + 0.35) {
      const T = TRACKS[k],
        f = T.form,
        blk = f[Math.floor(CHIP.bar / 8) % f.length],
        i = CHIP.bar % 4,
        sec = CHIP.bar % 8 < 4 ? blk[0] : blk[1];
      CHIP.t += chipBar(
        AC,
        bus.out,
        k === "menu" && CHIP.bar < 2 ? muteNode() : bus.lead,
        k,
        sec,
        i,
        CHIP.t,
      );
      CHIP.bar++;
    }
  };
  tick();
  CHIP.iv = setInterval(tick, 40);
}
let _mute = null;
function muteNode() {
  if (!_mute) {
    _mute = AC.createGain();
    _mute.gain.value = 0;
    _mute.connect(AC.destination);
  }
  return _mute;
}
function chipStop() {
  clearInterval(CHIP.iv);
  if (CHIP.bus) {
    const g = CHIP.bus.out;
    try {
      g.gain.setTargetAtTime(0, AC.currentTime, 0.08);
      setTimeout(() => {
        try {
          g.disconnect();
        } catch (e) {}
      }, 600);
    } catch (e) {}
  }
  CHIP.bus = null;
  CHIP.k = null;
}
/* anteprima: rende N battute in un buffer (serve per esportare il brano) */
async function chipRender(k, bars = 32, rate = 44100) {
  const T = TRACKS[k],
    len = (bars * (T.steps || 16) * 60) / T.bpm / (T.spb || 4) + 1.5,
    ac = new OfflineAudioContext(2, Math.ceil(len * rate), rate),
    bus = chipBus(ac, ac.destination);
  let t = 0.05;
  for (let b = 0; b < bars; b++) {
    const f = T.form,
      blk = f[Math.floor(b / 8) % f.length],
      sec = b % 8 < 4 ? blk[0] : blk[1];
    t += chipBar(ac, bus.out, bus.lead, k, sec, b % 4, t);
  }
  return ac.startRendering();
}
/* app in background: fermo la musica (i browser rallentano i timer e si sentirebbero buchi), al rientro riparte */
document.addEventListener("visibilitychange", () => {
  if (!AC) return;
  if (document.hidden) {
    chipStop();
  } else if (S.set.music && !MUSIC.menu)
    playMusic(screen === "game" ? "match" : "menu");
});
/* ============ BRANI DELLA PARTITA (v1.5) ============
   Tre pezzi nuovi, originali, che girano a rotazione con "Set Point" (uno diverso a ogni partita):
   - "Onda Olimpica": 138 BPM, Sol maggiore, pop latino solare con marimba/steel drum, conga e fiati a stoppato.
     Ispirato all'energia della musica del beach volley nei giochi olimpici, ma melodia e accordi sono nuovi.
   - "Ancora al Porto": 96 BPM, Re minore, ritmo zouk (tresillo sui bordi del rullante, shaker), piano elettrico
     morbido e pad caldo. Atmosfera romantica caraibica.
   - "Battaglia sulla Sabbia": 6/8 di corsa (12 passi per battuta), Mi minore, ottoni eroici, archi pizzicati,
     timpani e rullante: avventura da cartone animato. */
Object.assign(TRACKS, {
  onda: {
    bpm: 138,
    swing: 0.05,
    chords: {
      A: [
        [55, 59, 62],
        [52, 55, 59],
        [48, 52, 55],
        [50, 54, 57],
      ],
      B: [
        [48, 52, 55],
        [50, 54, 57],
        [47, 50, 54],
        [52, 55, 59],
      ],
    },
    lead: {
      A: [
        [74, -1, N_, 71, 74, -1, 76, -1, N_, 79, -1, 76, 74, -1, 71, -1],
        [71, -1, N_, 67, 71, -1, 74, -1, N_, 76, -1, 74, 71, -1, -1, -1],
        [72, -1, N_, 76, 79, -1, 76, -1, N_, 72, -1, 74, 76, -1, 79, -1],
        [81, -1, -1, 79, 78, -1, 76, -1, 74, -1, -1, -1, N_, N_, N_, N_],
      ],
      A2: [
        [74, -1, N_, 71, 74, -1, 76, -1, N_, 79, -1, 76, 74, -1, 71, -1],
        [71, -1, N_, 67, 71, -1, 74, -1, N_, 76, -1, 74, 71, -1, -1, -1],
        [72, -1, N_, 76, 79, -1, 76, -1, N_, 72, -1, 74, 76, -1, 79, -1],
        [78, -1, 74, -1, 76, -1, 78, -1, 79, -1, -1, -1, -1, -1, N_, N_],
      ],
      B: [
        [76, 76, N_, 76, N_, 79, -1, N_, 76, -1, 74, -1, 72, -1, -1, -1],
        [78, 78, N_, 78, N_, 81, -1, N_, 78, -1, 76, -1, 74, -1, -1, -1],
        [74, -1, 78, -1, 81, -1, 78, -1, 83, -1, 81, -1, 78, -1, 74, -1],
        [76, -1, -1, -1, 79, -1, -1, -1, 78, -1, 76, -1, 74, -1, 71, -1],
      ],
    },
    form: [
      ["A", "A2"],
      ["B", "B"],
      ["A", "A2"],
      ["B", "A2"],
    ],
    bass: [0, N_, N_, 7, N_, N_, 12, N_, 0, N_, N_, 7, N_, 12, 7, N_],
    bassWave: "triangle",
    bassV: 0.34,
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    clap: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    conga: [0, 0, 1, 0, 0, 2, 0, 1, 0, 0, 1, 0, 0, 2, 1, 0],
    shaker: [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1],
    stab: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    voice: "marimba",
  },
  porto: {
    bpm: 96,
    swing: 0.04,
    chords: {
      A: [
        [50, 53, 57],
        [46, 50, 53],
        [53, 57, 60],
        [48, 52, 55],
      ],
      B: [
        [43, 46, 50],
        [45, 49, 52],
        [50, 53, 57],
        [46, 50, 53],
      ],
    },
    lead: {
      A: [
        [81, -1, -1, -1, 79, -1, 77, -1, 76, -1, 77, -1, 74, -1, -1, -1],
        [N_, N_, 74, -1, 77, -1, 79, -1, 81, -1, -1, -1, 79, -1, 77, -1],
        [77, -1, -1, -1, 76, -1, 74, -1, 72, -1, 74, -1, 77, -1, -1, -1],
        [76, -1, -1, -1, -1, -1, N_, N_, 72, -1, 74, -1, 76, -1, 79, -1],
      ],
      A2: [
        [81, -1, -1, -1, 79, -1, 77, -1, 76, -1, 77, -1, 74, -1, -1, -1],
        [N_, N_, 74, -1, 77, -1, 79, -1, 81, -1, -1, -1, 79, -1, 77, -1],
        [77, -1, -1, -1, 76, -1, 74, -1, 72, -1, 74, -1, 77, -1, -1, -1],
        [76, -1, 74, -1, 72, -1, -1, -1, 74, -1, -1, -1, N_, N_, N_, N_],
      ],
      B: [
        [82, -1, -1, -1, 81, -1, 79, -1, 77, -1, -1, -1, 79, -1, 81, -1],
        [81, -1, -1, -1, 79, -1, 77, -1, 76, -1, -1, -1, 73, -1, 76, -1],
        [77, -1, 79, -1, 81, -1, -1, -1, 86, -1, 84, -1, 81, -1, -1, -1],
        [82, -1, 81, -1, 79, -1, 77, -1, 76, -1, -1, -1, -1, -1, N_, N_],
      ],
    },
    form: [
      ["A", "A2"],
      ["B", "B"],
      ["A", "A2"],
      ["B", "A2"],
    ],
    bass: [0, N_, N_, N_, N_, N_, 0, N_, N_, N_, 7, N_, N_, N_, 12, N_],
    bassLen: 3.2,
    bassWave: "sine",
    bassV: 0.42,
    kick: [1, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0, 0, 0, 0, 2, 0],
    rim: [2, 0, 0, 1, 0, 0, 2, 0, 0, 0, 1, 0, 2, 0, 0, 0],
    shaker: [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1],
    clap: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    pad: 0.05,
    voice: "epiano",
  },
  battaglia: {
    bpm: 118,
    spb: 3,
    steps: 12,
    swing: 0,
    chords: {
      A: [
        [52, 55, 59],
        [48, 52, 55],
        [50, 54, 57],
        [47, 51, 54],
      ],
      B: [
        [45, 48, 52],
        [52, 55, 59],
        [48, 52, 55],
        [47, 51, 54],
      ],
    },
    lead: {
      A: [
        [71, -1, 76, 76, -1, 78, 79, -1, 78, 76, -1, 71],
        [72, -1, 76, 79, -1, 76, 84, -1, 83, 81, -1, 79],
        [78, -1, 74, 78, -1, 81, 79, -1, 78, 76, -1, 74],
        [75, -1, 78, 83, -1, 81, 78, -1, -1, 75, -1, -1],
      ],
      A2: [
        [71, -1, 76, 76, -1, 78, 79, -1, 78, 76, -1, 71],
        [72, -1, 76, 79, -1, 76, 84, -1, 83, 81, -1, 79],
        [78, -1, 74, 78, -1, 81, 79, -1, 78, 76, -1, 74],
        [75, -1, 78, 81, -1, 78, 76, -1, -1, -1, N_, N_],
      ],
      B: [
        [81, -1, -1, 84, -1, 83, 81, -1, 79, 76, -1, -1],
        [79, -1, -1, 83, -1, 81, 79, -1, 78, 76, -1, -1],
        [76, -1, 79, 84, -1, 79, 76, -1, 79, 84, -1, 86],
        [87, -1, -1, 86, -1, -1, 83, -1, -1, 78, -1, 75],
      ],
    },
    form: [
      ["A", "A2"],
      ["B", "B"],
      ["A", "A2"],
      ["B", "A2"],
    ],
    bass: [0, N_, N_, 7, N_, N_, 0, N_, N_, 7, N_, 12],
    bassWave: "sawtooth",
    bassV: 0.16,
    bassCut: 700,
    bassLen: 1.4,
    kick: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    timp: [2, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0],
    snare: [0, 0, 0, 1, 0, 1, 0, 0, 0, 2, 1, 1],
    shaker: [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1],
    pizz: [0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1],
    crash: 1,
    voice: "brass",
  },
});
const MATCH_TRACKS = ["onda", "porto", "battaglia", "match"];
/* a ogni partita nuova cambia brano (lo stesso brano resta se la musica riparte durante la stessa partita) */
const MROT = { seed: null, k: null };
function matchTrack() {
  const seed = GM && GM.seed;
  if (MROT.k && MROT.seed === seed) return MROT.k;
  MROT.seed = seed;
  let i = ((S.mrot | 0) + 1) % MATCH_TRACKS.length;
  S.mrot = i;
  try {
    save();
  } catch (e) {}
  MROT.k = MATCH_TRACKS[i];
  return MROT.k;
}
/* --- strumenti nuovi --- */
function iMarimba(ac, out, t, f, d, v = 0.16) {
  const L = Math.min(0.55, d + 0.15);
  [
    [1, v],
    [4.01, v * 0.22],
    [2.01, v * 0.12],
  ].forEach(([m, a], q) => {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f * m, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(a, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (q ? L * 0.35 : L));
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + L + 0.02);
  });
  if (d > 0.3) {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f, t + 0.09);
    g.gain.setValueAtTime(0.0001, t + 0.09);
    g.gain.exponentialRampToValueAtTime(v * 0.4, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09 + Math.min(0.45, d));
    o.connect(g);
    g.connect(out);
    o.start(t + 0.09);
    o.stop(t + 0.6);
  }
}
function iEP(ac, out, t, f, d, v = 0.11) {
  const o = ac.createOscillator(),
    o2 = ac.createOscillator(),
    g = ac.createGain(),
    g2 = ac.createGain(),
    tr = ac.createOscillator(),
    tg = ac.createGain();
  o.type = "triangle";
  o2.type = "sine";
  o.frequency.setValueAtTime(f, t);
  o2.frequency.setValueAtTime(f * 2.003, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(v * 0.45, t + Math.min(0.5, d));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25);
  g2.gain.setValueAtTime(v * 0.5, t);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  tr.frequency.value = 4.8;
  tg.gain.value = v * 0.12;
  tr.connect(tg);
  tg.connect(g.gain);
  o.connect(g);
  o2.connect(g2);
  g.connect(out);
  g2.connect(out);
  o.start(t);
  o2.start(t);
  tr.start(t);
  o.stop(t + d + 0.3);
  o2.stop(t + 0.3);
  tr.stop(t + d + 0.3);
}
function iBrass(ac, out, t, f, d, v = 0.06, lead) {
  const fl = ac.createBiquadFilter(),
    g = ac.createGain();
  fl.type = "lowpass";
  fl.Q.value = 1.2;
  fl.frequency.setValueAtTime(500, t);
  fl.frequency.exponentialRampToValueAtTime(lead ? 3000 : 2200, t + 0.05);
  fl.frequency.exponentialRampToValueAtTime(
    lead ? 1500 : 900,
    t + Math.max(0.08, d),
  );
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.03);
  g.gain.setValueAtTime(v * 0.85, t + Math.max(0.04, d - 0.05));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.08);
  [0, lead ? 7 : 0].forEach((dt) => {
    const o = ac.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f, t);
    o.detune.value = dt;
    if (lead) {
      const l = ac.createOscillator(),
        lg = ac.createGain();
      l.frequency.value = 5.5;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(d, 0.25));
      l.connect(lg);
      lg.connect(o.frequency);
      l.start(t);
      l.stop(t + d + 0.1);
    }
    o.connect(fl);
    o.start(t);
    o.stop(t + d + 0.1);
  });
  fl.connect(g);
  g.connect(out);
}
function iPad(ac, out, t, fs, d, v) {
  const fl = ac.createBiquadFilter(),
    g = ac.createGain();
  fl.type = "lowpass";
  fl.frequency.value = 1100;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.25);
  g.gain.setValueAtTime(v, t + d - 0.15);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
  fs.forEach((f, i) => {
    const o = ac.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    o.detune.value = (i - 1) * 6;
    o.connect(fl);
    o.start(t);
    o.stop(t + d + 0.25);
  });
  fl.connect(g);
  g.connect(out);
}
function iPizz(ac, out, t, f, v) {
  iTone(ac, out, t, f, 0.16, "triangle", v, 1800);
}
function iConga(ac, out, t, hi) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(hi ? 360 : 250, t);
  o.frequency.exponentialRampToValueAtTime(hi ? 250 : 170, t + 0.08);
  g.gain.setValueAtTime(0.32, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.22);
}
function iShaker(ac, out, t, v) {
  iNoise(ac, out, t, 0.035, v, "highpass", 6500);
}
function iRim(ac, out, t, v) {
  iNoise(ac, out, t, 0.03, v, "bandpass", 2000, 5);
  iTone(ac, out, t, 1750, 0.025, "square", v * 0.25);
}
function iSnare(ac, out, t, v) {
  iNoise(ac, out, t, 0.13, v, "bandpass", 1800, 0.7);
  iTone(ac, out, t, 190, 0.08, "triangle", v * 0.6);
}
function iTimp(ac, out, t, f, v) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(f * 1.05, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.62);
  iNoise(ac, out, t, 0.08, v * 0.3, "lowpass", 400);
}
function iCrash(ac, out, t) {
  iNoise(ac, out, t, 1.1, 0.09, "highpass", 5000);
}
