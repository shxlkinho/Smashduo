/* ============ LINGUE (v1.6.2) ============
   Il gioco è scritto in italiano. Le altre lingue sono dizionari "frase italiana → traduzione" (file 00-lang-xx.js).
   Le frasi vengono tradotte da sole: testi della pagina (anche quelli che cambiano), attributi e scritte disegnate nel campo.
   {} in una chiave = parte variabile (numeri, nomi): "Vittorie {} · Sconfitte {}" → "Wins {} · Losses {}".
   Per aggiungere una lingua: copia 00-lang-en.js, traduci i valori, aggiungi la lingua in LANG_LIST. */
const LANGS = {};
const LANG_LIST = [
  ["it", "Italiano"],
  ["en", "English"],
];
let LANG = (() => {
  try {
    const s = JSON.parse(localStorage.getItem("smashduo1") || "null");
    if (s && s.set && s.set.lang) return s.set.lang;
  } catch (e) {}
  if (window.CG_BUILD)
    return "en"; /* versione CrazyGames: si parte in inglese (si cambia dal menu) */
  const n = (
    (navigator.languages && navigator.languages[0]) ||
    navigator.language ||
    "it"
  )
    .slice(0, 2)
    .toLowerCase();
  return n === "it" ? "it" : LANG_LIST.some((l) => l[0] === n) ? n : "en";
})();
const I18N = { d: null, up: null, re: [], cache: new Map(), outs: new Set() };
function i18nInit() {
  const d = LANGS[LANG];
  if (LANG === "it" || !d) {
    I18N.d = null;
    return;
  }
  I18N.d = new Map();
  I18N.up = new Map();
  I18N.re = [];
  for (const k in d) {
    const v = d[k];
    const kk = k.replace(/\s+/g, " ").trim();
    if (kk.includes("{}")) {
      const rx = new RegExp(
        "^" +
          kk
            .split("{}")
            .map((x) => x.replace(/[.*+?^$()|[\]\\]/g, "\\$&"))
            .join("(.+?)") +
          "$",
      );
      I18N.re.push([rx, v]);
      I18N.re.push([new RegExp(rx.source, "i"), v, 1]);
    } else {
      I18N.d.set(kk, v);
      I18N.up.set(kk.toUpperCase(), v.toUpperCase());
    }
  }
  I18N.re.sort(
    (a, b) =>
      b[0].source.replace(/\(\.\+\?\)/g, "").length -
        a[0].source.replace(/\(\.\+\?\)/g, "").length ||
      (a[2] ? 1 : 0) - (b[2] ? 1 : 0),
  );
  document.documentElement.lang = LANG;
}
/* traduce una stringa (ritorna la stessa se non la conosce) */
function tr(s) {
  if (!I18N.d || typeof s !== "string") return s;
  const c = I18N.cache.get(s);
  if (c !== undefined) return c;
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/),
    core = m[2].replace(/\s+/g, " ");
  let out = null;
  if (core && /[A-Za-zÀ-ù]/.test(core) && !I18N.outs.has(core)) {
    out = I18N.d.get(core);
    if (out == null && core === core.toUpperCase()) out = I18N.up.get(core);
    if (out == null)
      for (const [rx, v, ci] of I18N.re) {
        const r = core.match(rx);
        if (r) {
          let i = 1;
          out = v.replace(/\{\}/g, () => {
            const x = r[i++];
            return x == null ? "" : tr(x);
          });
          if (ci && core === core.toUpperCase()) out = out.toUpperCase();
          break;
        }
      }
  }
  if (out != null && I18N.outs.size < 8000)
    I18N.outs.add(out.replace(/\s+/g, " ").trim());
  if (out == null && window.__i18nAudit && core.length > 1)
    window.__i18nAudit.add(core);
  const res = out == null ? s : m[1] + out + m[3];
  if (I18N.cache.size < 6000) I18N.cache.set(s, res);
  return res;
}
/* pagina: testi e attributi, anche quando il gioco li cambia */
const I18N_SKIP = new Set([
  "SCRIPT",
  "STYLE",
  "TEXTAREA",
  "INPUT",
  "CANVAS",
  "svg",
]);
function trNode(n) {
  if (n.nodeType === 3) {
    const p = n.parentNode;
    if (
      !p ||
      I18N_SKIP.has(p.nodeName) ||
      (p.closest && p.closest(".chatMsgs,.notr"))
    )
      return;
    const v = n.nodeValue,
      t = tr(v);
    if (t !== v) n.nodeValue = t;
    return;
  }
  if (
    n.nodeType === 1 &&
    (n.nodeName === "INPUT" || n.nodeName === "TEXTAREA")
  ) {
    const v = n.getAttribute("placeholder");
    if (v) {
      const t = tr(v);
      if (t !== v) n.setAttribute("placeholder", t);
    }
    return;
  }
  if (
    n.nodeType !== 1 ||
    I18N_SKIP.has(n.nodeName) ||
    (n.classList &&
      (n.classList.contains("chatMsgs") || n.classList.contains("notr")))
  )
    return;
  for (const a of ["aria-label", "placeholder", "title"])
    if (n.hasAttribute && n.hasAttribute(a)) {
      const v = n.getAttribute(a),
        t = tr(v);
      if (t !== v) n.setAttribute(a, t);
    }
  for (let c = n.firstChild; c; c = c.nextSibling) trNode(c);
}
function i18nStart() {
  i18nInit();
  if (!I18N.d) return;
  const C = CanvasRenderingContext2D.prototype;
  for (const f of ["fillText", "strokeText", "measureText"]) {
    const o = C[f];
    C[f] = function (t, ...a) {
      return o.call(this, typeof t === "string" ? tr(t) : t, ...a);
    };
  }
  const _t = document.title;
  document.title = tr(_t);
  trNode(document.body);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "characterData") trNode(m.target);
      else if (m.type === "attributes") trNode(m.target);
      else m.addedNodes.forEach(trNode);
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-label", "placeholder", "title"],
  });
}
function setLang(l) {
  if (l === LANG) return;
  try {
    if (typeof S !== "undefined" && S && S.set) {
      S.set.lang = l;
      save(true);
    }
  } catch (e) {}
  try {
    const s = JSON.parse(localStorage.getItem("smashduo1") || "{}");
    s.set = s.set || {};
    s.set.lang = l;
    localStorage.setItem("smashduo1", JSON.stringify(s));
  } catch (e) {}
  location.reload();
}
