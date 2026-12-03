/* ============ COSMETICI v2.0 + RARITÀ ============
   Ogni cosmetico ha una rarità: c Comune, r Raro, e Epico, l Leggendario (colore del bordo nel creatore e nei bauli).
   g = prezzo in gemme (si compra nel creatore), ch = si trova SOLO nei bauli. */
const RAR = {
  c: { n: "Comune", col: "#a7b4c8" },
  r: { n: "Raro", col: "#3ddc84" },
  e: { n: "Epico", col: "#b25cff" },
  l: { n: "Leggendario", col: "#ffb020" },
};
(() => {
  const add = (k, list) => CUST[k].opts.push(...list);
  add("hs", [
    { v: "long", n: "Lunghi", g: 20, r: "c" },
    { v: "topknot", n: "Chignon", g: 20, r: "c" },
    { v: "curly", n: "Ricci", r: "r", ch: 1 },
    { v: "afro", n: "Afro", g: 60, r: "r" },
  ]);
  add("hair", [
    { v: "#4dd2ff", g: 15, r: "c" },
    { v: "#7d3cff", r: "r", ch: 1 },
    { v: "#00e08a", r: "r", ch: 1 },
    { v: "#ff2a6d", g: 40, r: "r" },
  ]);
  add("shirt", [
    { v: "#6a3cff", g: 20, r: "c" },
    { v: "#00d1ff", g: 20, r: "c" },
    { v: "#ff5ac8", r: "r", ch: 1 },
    { v: "#1f1f3a", r: "r", ch: 1 },
  ]);
  add("shorts", [
    { v: "#7d3cff", r: "c", ch: 1 },
    { v: "#ff8a1f", g: 15, r: "c" },
  ]);
  add("acc", [
    { v: "beanie", n: "Berretto", g: 25, r: "c" },
    { v: "party", n: "Cappello da festa", r: "c", ch: 1 },
    { v: "flower", n: "Fiore", r: "c", ch: 1 },
    { v: "cowboy", n: "Cowboy", g: 70, r: "r" },
    { v: "pirate", n: "Benda pirata", r: "r", ch: 1 },
    { v: "mask", n: "Maschera da eroe", r: "r", ch: 1 },
    { v: "cat", n: "Orecchie da gatto", g: 80, r: "r" },
    { v: "tiara", n: "Tiara", r: "e", ch: 1 },
    { v: "bunny", n: "Orecchie da coniglio", g: 140, r: "e" },
    { v: "viking", n: "Elmo vichingo", r: "e", ch: 1 },
    { v: "cape", n: "Mantello", g: 160, r: "e" },
    { v: "flame", n: "Testa di fuoco", r: "l", ch: 1 },
    { v: "starhalo", n: "Corona di stelle", r: "l", ch: 1 },
    { v: "jetpack", n: "Jetpack", r: "l", ch: 1 },
  ]);
  add("chest", [
    { v: "smile", n: "Smile", g: 20, r: "c" },
    { v: "num1", n: "Numero 1", r: "c", ch: 1 },
    { v: "skull", n: "Teschio", r: "r", ch: 1 },
    { v: "flamec", n: "Fiamma", g: 60, r: "r" },
    { v: "yinyang", n: "Yin e yang", r: "r", ch: 1 },
    { v: "crownc", n: "Coroncina", r: "e", ch: 1 },
    { v: "diamond", n: "Diamante", g: 150, r: "e" },
    { v: "trophy", n: "Trofeo", r: "l", ch: 1 },
  ]);
  add("fit", [
    { v: "pajama", n: "Pigiama", r: "c", ch: 1 },
    { v: "basket", n: "Basket", g: 60, r: "r" },
    { v: "chef", n: "Chef", r: "r", ch: 1 },
    { v: "surf", n: "Muta da surf", g: 80, r: "r" },
    { v: "camo", n: "Mimetica", r: "r", ch: 1 },
    { v: "pirate", n: "Pirata", r: "e", ch: 1 },
    { v: "zombie", n: "Zombie", r: "e", ch: 1 },
    { v: "cyber", n: "Cyber neon", g: 220, r: "l" },
    { v: "king", n: "Re", r: "l", ch: 1 },
    { v: "knight", n: "Cavaliere", r: "l", ch: 1 },
    { v: "samurai", n: "Samurai", r: "l", ch: 1 },
    { v: "gold", n: "Completo d'oro", r: "l", ch: 1 },
  ]);
  add("accC", [
    { v: "#ff3fa4", r: "c", ch: 1 },
    { v: "#3ddc84", g: 10, r: "c" },
    { v: "#b25cff", r: "r", ch: 1 },
  ]);
  /* rarità ai cosmetici vecchi in base al prezzo */
  for (const k in CUST)
    for (const o of CUST[k].opts)
      if (!o.r && (o.g || o.p || o.pass || o.gift))
        o.r =
          o.gift || o.pass
            ? "l"
            : o.g > 150
              ? "l"
              : o.g > 80
                ? "e"
                : o.g > 30
                  ? "r"
                  : "c";
})();
/* tutti i cosmetici che si possono trovare nei bauli (non i doni e non quelli del Pass) */
function chestPool(r) {
  const out = [];
  for (const k in CUST) {
    if (k === "cls" || k === "b" || k === "skin") continue;
    for (const o of CUST[k].opts)
      if (o.r === r && !o.gift && !o.pass) out.push([k, o]);
  }
  return out;
}
