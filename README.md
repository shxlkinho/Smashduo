# Smash Duo · v1.4

Beach volley arcade 2v2 / 3v3 in pixel art, HTML5 + Canvas, nessuna dipendenza esterna (solo il font Pixelify Sans da Google Fonts).

## Comandi

```bash
node tools/build.mjs          # unisce src/ in dist/index.html
python3 tests/test.py         # menu, partita completa, replay (serve Playwright + Chrome)
python3 tests/feature_test.py # conto alla rovescia, palleggio, 3 minuti + punto d'oro, super Gemelli, tutorial
python3 tests/net4_test.py 2v2   # 4 telefoni finti: lobby, partita, uno sparisce, uno esce
python3 tests/net4_test.py 1v1   # online 1 contro 1
python3 tests/spec_test.py    # spettatore
python3 tests/online_mock.py  # Supabase finto: salvataggi, classifiche, team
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

## Novità v1.3

| Novità | Dove |
| --- | --- |
| Conto alla rovescia 3-2-1-VIA con zoom della telecamera dal tuo giocatore al campo | `14-match-flow.js` (`count`), `15-render.js` (`camZoom`) |
| Il battitore palleggia due volte prima di battere | `09-state.js` (`placeHeld`), `14-match-flow.js` |
| Schiacciata a segno: zoom sul punto, onde d'urto, lampo e colonna di luce | `14-match-flow.js` (`land`), `15-render.js` (`drawSpkFx`) |
| Nuova classe **Tattica** con super **Gemelli**: a metà volo la palla si sdoppia, solo una è vera. Nuovo personaggio Ama Lawson | `02-data.js`, `14-match-flow.js` (`splitBall`) |
| Partite a **3 minuti** (online, Ranked e opzione "3 min" in Partita libera). In parità allo scadere: **punto d'oro** | `09-state.js`, `14-match-flow.js` (`timeUp`, `goldenPoint`) |
| **Tutorial** a 9 passi e **allenamento libero** (CPU facile, battuta verso di te, super sempre carica) | `33-training.js` |
| **Online 2v2**: lobby a 4 posti con codice o partita rapida, i posti vuoti li prende la CPU, chi esce viene sostituito dalla CPU | `30-net.js` |
| **ELO** vero online (K 32 contro il rating medio degli avversari) | `29-online.js` (`eloDelta`), server `submit_match` |
| **Team** fino a 10 giocatori con nome, sigla e stemma; il team guadagna/perde un terzo dei punti dei membri (doppio in 2v2 con compagno dello stesso team) | `34-teams.js`, `supabase/002_team_elo_2v2.sql` |
| **Classifica globale** a schede: giocatori (con sigla del team) e team | `29-online.js` (`openBoard`) |

**Server:** `supabase/002_team_elo_2v2.sql` va applicato al progetto Supabase "Smash Duo" (SQL Editor → incolla → Run).
Finché non è applicato il gioco funziona lo stesso: le partite si salvano col formato vecchio, le lobby 2v2 con codice funzionano,
mentre team, partita rapida 2v2 ed ELO mostrano un messaggio.

**Protocollo online (NETV 3):** messaggi `hi`/`lobby`/`move`/`leave` nella lobby, `pg`/`po` per il ping, `go` per partire,
`in` (input di un posto), `h` (hash ogni 2 s), `hb` (battito ogni secondo), `bye` (uscita con l'ultimo passo inviato),
`drop` (l'host dichiara uscito chi non risponde da 5 s, con gli ultimi input ricevuti). Chi esce passa alla CPU dallo stesso passo su tutti i telefoni.

## Novità v1.4

| Novità | Dove |
| --- | --- |
| **Lobby stile Fortnite**: il tuo personaggio al centro con i compagni accanto, modalità in basso a sinistra, **PRONTO** in basso a destra, tab rettangolari in alto | `36-lobby.js`, `index.template.html` (`#menu`) |
| Menu modalità che si apre **trascinando dal basso** (o toccando la modalità): Online 1v1/2v2, Ranked, Partita libera 2v2/3v3, Allenamento | `36-lobby.js` (`lobbySheet`, `lobbySelect`) |
| Sfondo in pixel art: cielo al tramonto, mare con riflessi, palme che ondeggiano, partitella con la palla a colombella e schiacciate | `36-lobby.js` (`lobbyFrame`, `mmUpdate`) |
| **Ciclo del cielo**: se non tocchi niente per 10 s il cielo passa tramonto → notte → alba → giorno (14 s fermo + 7 s di passaggio) | `36-lobby.js` (`LSKY`, `skyNow`) |
| **Animazioni da fermo**: respiro in partita e nella lobby, gesti casuali dei compagni | `07-sprites.js` (`idleFr`), `36-lobby.js` |
| **Emote**: 8 emote, *Palleggio* gratis per tutti, le altre nel negozio (scheda Emote) | `35-emotes.js`, `26-ui-shop.js` |
| **10 campi nuovi**: Giardino Sakura, Oasi del Deserto, Cascata nella Giungla, Ghiacciaio Polare, Spiaggia di Lomé, Vulcano, Isola dei Pirati, Game Boy, Arena Notturna, Base Lunare | `08-scenery.js`, `02-data.js` |
| **Colonna sonora 8-bit originale** generata dal vivo: *Fischi in Spiaggia* (lobby, 104 BPM, melodia fischiata) e *Set Point* (partita, 128 BPM). Se metti i tuoi mp3 in `MUSIC` il gioco usa quelli | `37-music.js`, `04-audio.js` |
