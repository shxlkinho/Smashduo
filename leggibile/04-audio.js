/* ============ AUDIO (effetti sintetizzati) ============ */
// Colonna sonora: inserisci qui i file quando pronti, es. {menu:'music/menu.mp3', match:'music/match.mp3'}
const MUSIC = { menu: "", match: "" };
/* colonna sonora di ogni campo: metti il file in music/ e scrivi qui il nome, es. lido:'music/lido.mp3'. Senza file si usano le musiche 8-bit del gioco */
const COURT_OST = {};
let AC = null,
  MG = null,
  NB = null,
  musicEl = null;
function initAudio() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    MG = AC.createGain();
    MG.gain.value = 0.6;
    MG.connect(AC.destination);
    NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = NB.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) {
    AC = null;
  }
}
function tone(f, d, type = "sine", v = 0.3, to = 0, dl = 0) {
  if (!AC || !S.set.sfx) return;
  const t = AC.currentTime + dl,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(MG);
  o.start(t);
  o.stop(t + d + 0.03);
}
function noise(
  d,
  v = 0.3,
  ft = "lowpass",
  fq = 1000,
  q = 1,
  dl = 0,
  att = 0.005,
) {
  if (!AC || !S.set.sfx) return;
  const t = AC.currentTime + dl,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = NB;
  f.type = ft;
  f.frequency.value = fq;
  f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f);
  f.connect(g);
  g.connect(MG);
  s.start(t, Math.random() * 0.4);
  s.stop(t + d + 0.05);
}
const SFX = {
  bump() {
    tone(190, 0.13, "sine", 0.55, 80);
    noise(0.06, 0.25, "highpass", 1800);
  },
  set() {
    tone(420, 0.09, "triangle", 0.35, 260);
    noise(0.04, 0.15, "highpass", 2500);
  },
  spike() {
    noise(0.22, 0.75, "bandpass", 1400, 0.7);
    tone(120, 0.22, "sine", 0.9, 40);
    noise(0.12, 0.3, "highpass", 4000, 0.5, 0.0);
  },
  serve() {
    tone(240, 0.12, "sine", 0.5, 90);
    noise(0.08, 0.3, "bandpass", 1800, 1);
  },
  jump() {
    tone(260, 0.12, "sine", 0.15, 520);
  },
  net() {
    noise(0.35, 0.45, "lowpass", 420, 1);
    tone(90, 0.25, "triangle", 0.2, 60);
  },
  land() {
    noise(0.25, 0.5, "lowpass", 260, 1);
  },
  whistle() {
    if (!AC || !S.set.sfx) return;
    const t = AC.currentTime,
      o = AC.createOscillator(),
      l = AC.createOscillator(),
      lg = AC.createGain(),
      g = AC.createGain();
    o.type = "triangle";
    o.frequency.value = 2950;
    l.frequency.value = 34;
    lg.gain.value = 180;
    l.connect(lg);
    lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
    g.gain.setValueAtTime(0.22, t + 0.38);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g);
    g.connect(MG);
    o.start(t);
    l.start(t);
    o.stop(t + 0.55);
    l.stop(t + 0.55);
  },
  cheer() {
    noise(1.7, 0.22, "bandpass", 900, 0.35, 0, 0.25);
    noise(1.2, 0.12, "bandpass", 2200, 0.5, 0.1, 0.2);
  },
  click() {
    tone(880, 0.05, "square", 0.12);
  },
  coin() {
    tone(988, 0.08, "square", 0.16);
    tone(1480, 0.16, "square", 0.16, 0, 0.08);
  },
  super() {
    tone(180, 0.55, "sawtooth", 0.25, 1400);
    noise(0.5, 0.25, "highpass", 3000, 0.5, 0.05, 0.2);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) =>
      tone(f, 0.25, "square", 0.14, 0, i * 0.12),
    );
  },
  lose() {
    [392, 330, 262].forEach((f, i) =>
      tone(f, 0.3, "triangle", 0.18, 0, i * 0.16),
    );
  },
  beep(hi) {
    tone(hi ? 1320 : 660, hi ? 0.38 : 0.14, "square", 0.16);
  },
  dribble() {
    tone(140, 0.07, "sine", 0.35, 70);
    noise(0.05, 0.18, "lowpass", 500);
  },
  split() {
    tone(700, 0.18, "square", 0.14, 1400);
    tone(1050, 0.18, "square", 0.1, 520, 0.04);
    noise(0.2, 0.2, "highpass", 3500);
  },
  tick() {
    tone(1800, 0.03, "square", 0.06);
  },
};
function playMusic(k) {
  try {
    if (
      k === "match" &&
      typeof GM !== "undefined" &&
      GM.court &&
      COURT_OST[GM.court.id]
    ) {
      MUSIC["ost_" + GM.court.id] = COURT_OST[GM.court.id];
      k = "ost_" + GM.court.id;
    }
    const src = MUSIC[k];
    if (musicEl && (!src || musicEl.dataset.k !== k)) {
      musicEl.pause();
      musicEl = null;
    }
    if (!S.set.music) {
      if (typeof chipStop === "function") chipStop();
      return;
    }
    if (src) {
      if (typeof chipStop === "function") chipStop();
      if (musicEl) return;
      musicEl = new Audio(src);
      musicEl.dataset.k = k;
      musicEl.loop = true;
      musicEl.volume = 0.5;
      musicEl.play().catch(() => {});
      return;
    }
    if (k === "match") k = matchTrack();
    if (CHIP.k !== k) chipPlay(k);
  } catch (e) {}
}
function vib(ms) {
  if (!S.set.vib) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive)
    return;
  try {
    navigator.vibrate && navigator.vibrate(ms);
  } catch (e) {}
}
