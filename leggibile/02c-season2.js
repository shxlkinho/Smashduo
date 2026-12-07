/* ============ STAGIONE 2 · ONDA TROPICALE (v2.1) ============
   Pass da 30 livelli (prima erano 12): ogni livello ha un premio gratis e uno Premium.
   Premi nuovi: bauli (ch), 13 cosmetici a tema spiaggia che si sbloccano SOLO col Pass Stagione 2 (pass:2).
   Chi aveva premi della Stagione 1 raggiunti ma non riscattati li riceve in automatico al primo avvio (49-cup.js). */
const SEASON = 2,
  SEASON_N = "Onda Tropicale";
(() => {
  const add = (k, list) => CUST[k].opts.push(...list);
  add("hair", [
    { v: "#ff8a5c", pass: 2 },
    { v: "#14d1c6", pass: 2 },
  ]);
  add("shirt", [
    { v: "#ff6f61", pass: 2 },
    { v: "#14d1c6", pass: 2 },
  ]);
  add("shorts", [{ v: "#14d1c6", pass: 2 }]);
  add("accC", [{ v: "#ff6f61", pass: 2 }]);
  add("acc", [
    { v: "straw", n: "Cappello di paglia", pass: 2 },
    { v: "snorkel", n: "Maschera da sub", pass: 2 },
    { v: "flowercrown", n: "Corona di fiori", pass: 2 },
    { v: "surfboard", n: "Tavola da surf", pass: 2 },
  ]);
  add("chest", [
    { v: "palm", n: "Palma", pass: 2 },
    { v: "wave", n: "Onda", pass: 2 },
    { v: "lei", n: "Collana di fiori", pass: 2 },
    { v: "cup", n: "Coppa del Torneo", gift: 1 },
  ]);
  add("fit", [
    { v: "hawaii", n: "Camicia hawaiana", pass: 2 },
    { v: "lifeguard", n: "Bagnino", pass: 2 },
    { v: "sunset", n: "Completo Tramonto", pass: 2 },
  ]);
  PASS.length = 0;
  PASS.push(
    [{ c: 100 }, { g: 20 }],
    [{ c: 120 }, { own: "shirt:#ff6f61", n: "Maglia Corallo S2" }],
    [{ ch: "silver" }, { c: 300 }],
    [{ own: "acc:straw", n: "Cappello di paglia" }, { g: 30 }],
    [{ c: 150 }, { own: "chest:palm", n: "Petto Palma" }],
    [{ g: 15 }, { ch: "gold" }],
    [{ c: 200 }, { own: "hair:#ff8a5c", n: "Capelli Corallo S2" }],
    [{ own: "chest:wave", n: "Petto Onda" }, { c: 400 }],
    [{ c: 200 }, { own: "acc:snorkel", n: "Maschera da sub" }],
    [{ ch: "gold" }, { g: 50 }],
    [{ c: 250 }, { own: "shorts:#14d1c6", n: "Pantaloncini Turchesi S2" }],
    [{ g: 20 }, { own: "fit:hawaii", n: "Camicia hawaiana" }],
    [{ c: 250 }, { ch: "gold" }],
    [{ own: "chest:lei", n: "Collana di fiori" }, { c: 500 }],
    [{ ch: "gold" }, { own: "acc:flowercrown", n: "Corona di fiori" }],
    [{ c: 300 }, { g: 60 }],
    [{ g: 25 }, { own: "shirt:#14d1c6", n: "Maglia Turchese S2" }],
    [{ c: 300 }, { ch: "epic" }],
    [{ own: "hair:#14d1c6", n: "Capelli Turchesi S2" }, { c: 600 }],
    [{ ch: "gold" }, { own: "fit:lifeguard", n: "Bagnino" }],
    [{ c: 350 }, { g: 70 }],
    [{ g: 30 }, { own: "acc:surfboard", n: "Tavola da surf" }],
    [{ c: 400 }, { ch: "epic" }],
    [{ ch: "gold" }, { c: 800 }],
    [{ g: 40 }, { own: "accC:#ff6f61", n: "Accessorio Corallo" }],
    [{ c: 450 }, { g: 80 }],
    [{ ch: "epic" }, { ch: "epic" }],
    [{ c: 500 }, { g: 100 }],
    [{ g: 50 }, { ch: "legend" }],
    [{ ch: "legend" }, { own: "fit:sunset", n: "Completo Tramonto" }],
  );
})();
/* la Stagione 1 com'era, per dare a chi aggiorna i premi raggiunti e non ancora presi */
const PASS_S1 = [
  [{ c: 100 }, { g: 20 }],
  [{ c: 100 }, { own: "shirt:#ff2d55" }],
  [{ c: 150 }, { c: 300 }],
  [{ own: "hs:spiky" }, { g: 30 }],
  [{ c: 150 }, { own: "hair:#ffd400" }],
  [{ c: 200 }, { c: 400 }],
  [{ own: "pose:flex" }, { g: 40 }],
  [{ c: 200 }, { own: "shirt:#d4a62a" }],
  [{ c: 250 }, { g: 50 }],
  [{ g: 20 }, { own: "acc:crown" }],
  [{ c: 300 }, { c: 600 }],
  [{ own: "acc:shades" }, { own: "acc:halo" }],
];
