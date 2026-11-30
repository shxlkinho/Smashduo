# Smash Duo · v0.6 (Fase 1: architettura)

Beach volley arcade 2v2 / 3v3 in pixel art, HTML5 + Canvas, nessuna dipendenza esterna (solo il font Pixelify Sans da Google Fonts).

## Comandi

```bash
node tools/build.mjs          # unisce src/ in dist/index.html
python3 tests/test.py         # test automatici (serve Playwright + Chrome)
```

`dist/index.html` è il file unico da pubblicare: va bene per il browser, per l'artifact e come `www/index.html` in Capacitor.

## Struttura

| Cartella / file | Cosa contiene |
| --- | --- |
| `src/index.template.html` | Markup di tutte le schermate, HUD, overlay |
| `src/style.css` | Stile dei menu (palette scura, Pixelify Sans, card a scudo) |
| `src/js/01-util.js` | Utility, font pixel 3x5, **RNG seminato** (`R`, `rr`, `seedRNG`) |
| `src/js/02-data.js` | Classi, personaggi, skin, campi, personalizzazione, Pass, leghe |
| `src/js/03-save.js` | Salvataggi in localStorage (`S`) |
| `src/js/04-audio.js` | Effetti sonori sintetizzati e aggancio colonna sonora (`MUSIC`) |
| `src/js/05-layout.js` | Dimensioni, rotazione automatica in verticale, buffer a bassa risoluzione (200 px di altezza) |
| `src/js/06-camera.js` | Proiezione prospettica e primitive pixel (linee, anelli, ellissi) |
| `src/js/07-sprites.js` | Sprite procedurali 20x28 con contorno, cache per personaggio, skin, posa e fotogramma |
| `src/js/08-scenery.js` | Scenografie e campi (sfondo pre-renderizzato una volta per campo) |
| `src/js/09-state.js` | Stato partita `GM`, giocatori, squadre, `newMatch`, `resetRally` |
| `src/js/10-trajectory.js` | Traiettorie, mira, qualità del colpo, colori per giocatore |
| `src/js/11-actions.js` | Battuta, bagher, alzata, schiacciata, super, tuffo, muro, KO |
| `src/js/12-ai.js` | IA: posizionamento, chi prende la palla, muro, tuffi |
| `src/js/13-human.js` | Giocatore umano: tempismo, muro, tuffo, battuta lancia e colpisci |
| `src/js/14-match-flow.js` | `update()` a passo fisso, palla, punti, avviso super |
| `src/js/15-render.js` | Rendering pixel nel buffer e scritte a piena risoluzione |
| `src/js/16-hud.js` | Tabellone, barra super, etichetta del tasto, card del punto |
| `src/js/17-input.js` | Joystick, tasto azione, tastiera, **`inputStep()`, registrazione e replay** |
| `src/js/18`–`27` | Interfaccia: scorrimento, menu, squadra, campi, sessione partita, creatore, profilo, Pass, negozio, opzioni |
| `src/js/99-main.js` | Ciclo principale con **logica a 60 Hz fissi** e avvio |
| `tools/build.mjs` | Build: concatena i moduli nell'ordine dei numeri e controlla la sintassi |
| `tests/test.py` | Test: menu in orizzontale e verticale, partita completa, replay identico |

## Scelte della Fase 1

**Moduli ordinati invece di import/export ES.** Il codice condivide molto stato mutabile (`GM`, `S`, cache degli sprite). Convertirlo a `import/export` voleva dire riscrivere centinaia di riferimenti, con un rischio di regressioni alto e nessun vantaggio per chi gioca. Ogni modulo ha una sola responsabilità e il build li unisce nell'ordine numerico. Il passaggio a moduli ES veri resta possibile più avanti, un file alla volta.

**Logica a passo fisso.** `update(1/60)` gira un numero intero di volte per fotogramma: la fisica è identica a 30, 60 o 120 Hz. Il rendering va al ritmo dello schermo.

**Partite riproducibili.**
- Ogni partita ha un `seed`. La logica usa solo `R()` / `rr()` seminati; gli effetti visivi usano `Math.random`, così non alterano la partita.
- L'input passa da `RAW` a `inputStep()`, una volta per passo, e viene registrato in `GM.rec`.
- `__smash.replay(rec)` rigioca la partita identica: è la base dei replay della Fase 2.

**API di test in console:** `__smash.step(n)`, `__smash.hash()`, `__smash.getRec()`, `__smash.replay()`.

## Ancora aperto

- La registrazione resta in memoria (`GM.lastRec`): non viene salvata.
- I replay automatici dei punti sono nella Fase 2.
- Le misure di prestazioni su telefoni di fascia bassa vanno fatte sui dispositivi veri (Fase 5).
