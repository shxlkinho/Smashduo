# Smash Duo · v2.6

Beach volley arcade 2v2 / 3v3 in pixel art, HTML5 + Canvas, nessuna dipendenza esterna (font Nunito da Google Fonts; il font pixel Jersey 10 è incluso nel file).

## Comandi

```bash
node tools/build.mjs          # unisce src/ in dist/index.html
python3 tests/test.py         # menu, partita completa, replay (serve Playwright + Chrome)
python3 tests/feature_test.py # conto alla rovescia, palleggio, 3 minuti + punto d'oro, super Gemelli, tutorial
python3 tests/net4_test.py 2v2   # 4 telefoni finti: lobby, partita, uno sparisce, uno esce
python3 tests/net4_test.py 1v1   # online 1 contro 1
python3 tests/spec_test.py    # spettatore
python3 tests/online_mock.py  # Supabase finto: salvataggi, classifiche, team
python3 tests/p2p_test.py     # collegamento diretto WebRTC, traffico Supabase, host che esce, pacchetti persi
python3 tests/party_test.py   # gruppo di amici, chat, ricerca partita in gruppo
python3 tests/visual_test.py  # VS, ping, Star Player, super parabili, blocco orizzontale
python3 tests/v16_test.py
python3 tests/v161_test.py
python3 tests/lang_test.py     # benvenuto con video della super, solo il proprio giocatore, Partita libera
```

`dist/index.html` è il file unico da pubblicare: va bene per il browser, per l'artifact e come `www/index.html` in Capacitor.

## Struttura

| Cartella / file | Cosa contiene |
| --- | --- |
| `src/index.template.html` | Markup di tutte le schermate, HUD, overlay |
| `src/style.css` | Stile dei menu (palette scura, font Jersey 10, card a scudo) |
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

## Novità v1.5

| Novità | Dove |
| --- | --- |
| **Online stabile**: in partita i telefoni si collegano direttamente (WebRTC). Prima ogni partita 2v2 mandava più di 250 messaggi al secondo a Supabase, che col piano gratuito ne regge 100 per tutto il progetto e scollegava tutti. Ora in partita il traffico su Supabase è circa zero | `41-p2p.js`, `30-net.js` (`netSend`) |
| Se il collegamento diretto non riesce si resta su Supabase con pacchetti più grandi; ogni pacchetto ripete il precedente e chi perde input li richiede (`nd`): la partita non si blocca più | `30-net.js` (`netFlush`, `histRange`) |
| Se l'host esce la partita continua: diventa host il giocatore vero col posto più basso | `30-net.js` (`succS`, `applyDrop`) |
| Il ciclo di gioco non si ferma più per un errore in un fotogramma | `99-main.js` (`frame`) |
| **Schermata VS** quando si trova la partita: nome vs nome, personaggi, bot compagni, ping | `39-match-fx.js` (`showVS`) |
| **Icona del ping** per ogni giocatore in tutte le partite online | `38-portrait.js` (`pingIcon`), `39-match-fx.js` (`netStripFrame`) |
| **Punti stile Rocket League** (ace 100, schiacciata 100, super 150, muro 100, assist 50, parata super 75...) e **Star Player** a fine partita con riflettore, nastro e coriandoli stile Brawl Stars | `39-match-fx.js` |
| **Gruppo di amici**: inviti, l'amico compare nella lobby accanto a te, solo il capogruppo avvia. Gruppo da 2: ricerca 2v2 insieme (stessa squadra) o sfida 1v1 tra voi; da 3-4: lobby privata | `40-party.js` |
| **Chat** solo testo con amici e gruppo, mai salvata (sparisce dopo 30 minuti o chiudendo il gioco) | `40-party.js` (`CHAT`) |
| Nuova **schermata di ricerca partita** con radar, tempo, posti trovati e carte | `40-party.js` (`mmShow`) |
| **Sempre in orizzontale**: ricalcolo del layout quando iPhone sbaglia le misure, opzione Capovolto, sensore su Android | `05-layout.js`, `27-ui-options.js` |
| Musica della partita nuova: **Sfida in Do minore**, arrangiamento 8-bit su Beethoven (Quinta Sinfonia e arpeggi alla "Chiaro di luna", pubblico dominio), 168 BPM | `37-music.js` |
| Secondo brano della partita, alternato al primo: **Salto nel Sole**, electro house melodica originale, 128 BPM, lead supersaw | `37-music.js` (`iSupersaw`) |
| **Carte giocatore nuove**: personaggio in pixel 8-bit nella sua posa, cornice lucida per rarità, riflesso animato. Selezione su due righe grandi che scorrono | `38-portrait.js` (`spriteURL`, `cardHTML`) |
| Nuovo personaggio **Dario Conti "Lo Stratega"** (Tattica, senese) con 3 skin | `02-data.js` |
| **Super rifatte**, tutte parabili con un indizio: Meteora (mirino rosso), Fantasma (ombra viola sempre visibile), Picchiata (punto d'impatto azzurro), Arcobaleno (due cerchi), Gemelli (solo la vera ha l'ombra). Descrizione e "come pararla" nella scheda del personaggio | `02-data.js` (`CLS`), `11-actions.js`, `15-render.js` (`drawSuperTells`) |

**Server:** `supabase/003_party_mm.sql` (ricerca partita per gruppi) va applicato al progetto "Smash Duo" (SQL Editor → incolla → Run).
Finché non è applicato, un gruppo che preme PRONTO in 2v2 finisce in una lobby privata con la CPU.

**Protocollo online (NETV 5):** `rtc` (presentazione WebRTC), `in` con `h` (hash ogni 4 s) e `pi` (ping) dentro, `nd` (rimanda input), `pg`/`po` con `to:'*'`.

## Novità v1.6

| Novità | Dove |
| --- | --- |
| Si gioca **solo col proprio giocatore**: niente più selezione dei personaggi. Compagni e avversari della CPU sono bot (aspetto dei vecchi personaggi, segnati come BOT) | `20-ui-team.js` (`botSlots`), `36-lobby.js` (`lobbyReady`) |
| Corretto il bug: PRONTO in Partita libera → campo → indietro rompeva la selezione. Ora dal campo si torna alla lobby | `index.template.html` (`#courts`) |
| **Messaggio di benvenuto** una sola volta: spiega la novità, fa scegliere il tipo di personaggio e mostra a destra il **video della super** di quel tipo | `42-supervid.js` (`openWelcome`, `superVid`) |
| Il video della super c'è anche nel creatore, scheda Classe | `23-ui-creator.js` |
| Tolte dal negozio le skin dei vecchi personaggi | `26-ui-shop.js` |

## Novità v1.6.1

| Novità | Dove |
| --- | --- |
| Fine partita: Rivincita e Menu più in alto (lontani dalla barra home dell'iPhone) e tocco affidabile anche se il telefono non manda il click | `22-match-session.js` (`tapBtn`), `style.css` (`.endFoot`) |
| Le impostazioni scorrono verso il basso (anche col telefono girato) | `27-ui-options.js` (`dragScroll`), `style.css` (`.optsBody`) |
| Tolto del tutto l'aiuto "Assistita" che faceva correre da soli verso la palla | `13-human.js`, `27-ui-options.js`, `03-save.js` |
| **Developer Gift**: stella da mettere sul petto, solo per i Game Tester (Christian0577, Samuel). Al primo avvio compare HAI RICEVUTO UN DONO → Apri → stella e ringraziamento → Equipaggia/Chiudi. Poi si trova nel creatore, scheda Extra, gruppo Petto | `44-gift.js`, `02-data.js` (`CUST.chest`), `07-sprites.js` |
| Versione online `NETV` 6: chi ha la v1.6 deve riaprire il gioco per giocare online con la v1.6.1 | `30-net.js` |

## Novità v1.6.2

| Novità | Dove |
| --- | --- |
| **Lingue**: italiano e inglese. Al primo avvio la lingua è quella del telefono (italiano se il telefono è in italiano, altrimenti inglese); si cambia dalla schermata iniziale e dalle Opzioni | `00-i18n.js` (`tr`, `setLang`), `00zz-i18n-go.js`, `27-ui-options.js` |
| Le traduzioni sono un dizionario "frase italiana → traduzione": la pagina, i testi che cambiano e le scritte disegnate nel campo si traducono da soli. `{}` = parte variabile | `00-lang-en.js` |
| **Aggiungere una lingua** (francese, turco, portoghese…): copia `00-lang-en.js` in `00-lang-xx.js`, cambia `LANGS.en` in `LANGS.xx` e traduci i valori (le chiavi restano in italiano), poi aggiungi `['xx','Nome']` a `LANG_LIST` in `00-i18n.js` | `src/js/` |
| Schermata iniziale: palla infuocata dell'icona (senza sfondo) a destra, sopra il gioco dietro | `index.template.html` (`.tBall`) |

## Novità v1.6.3

| Novità | Dove |
| --- | --- |
| Tasti nuovi: anello colorato con dentro un cerchio pieno; il tasto azione ha il mirino | `index.template.html` (`#actBtn`), `style.css` (`.cbtn`) |
| **Tasto Super** accanto al mirino: si carica lungo il cerchio, ha l'icona del tipo di super. Toccalo o trascinalo per mirare e fai la super; col tasto mirino fai schiacciate normali anche se la super è carica | `17-input.js` (`bindPad`, `RAW.arm` 2 = attiva, 3 = togli), `16-hud.js` (`supFrame`, `SUPICO`) |
| Colonna sonora per ogni campo: metti l'mp3 in `music/` e scrivilo in `COURT_OST` (es. `lido:'music/lido.mp3'`) | `04-audio.js` |

## Novità v1.6.4

| Novità | Dove |
| --- | --- |
| Barra in alto del menu: icone nuove (stesso stile, colorate) e sempre visibili. Prima, su alcuni telefoni (larghezza tra 640 e 920 pixel) sparivano sia le icone sia i nomi | `index.template.html` (`.ltabs .ti`), `style.css` |

## Novità v1.7

| Novità | Dove |
| --- | --- |
| **7 campi nuovi**, uno diverso dall'altro: Spiaggia (base), Olimpiadi (stadio pieno, ola, fiaccola, cori dagli spalti), Giungla (cascata, rovine, liane, uccelli), Neon (sole synthwave, città, insegne), Spazio (pianeti, stazione, astronauti), Paradiso (porte d'oro, nuvole, tifosi con l'aureola), Inferno (lava, vulcano, tifosi con le corna). Tolti gli altri 11 campi: chi li aveva comprati riceve indietro le monete | `08b-courts.js` (`BACK`, `GROUND`, `courtAnim`, `chantFrame`), `02-data.js` (`COURTS`, `OLDCOURTS`), `03-save.js` |
| La palla fuori non va più sul pubblico: rimbalza sulle transenne | `14-match-flow.js` (`updBall`) |
| **Colonna sonora** delle partite (`music/ost.mp3`): intro una volta, poi gira senza stacchi tra 13,119 s e 116,360 s (punti trovati confrontando il suono) | `04-audio.js` (`OST_DEF`, `ostPlay`) |
| Nuovo tabellone del punteggio in alto al centro, stile diretta TV, con il punteggio che "salta" a ogni punto | `index.template.html` (`.sb`), `16-hud.js` (`updHUD`) |
| Tasti con anello più sottile, tasto Super un po' più in alto | `style.css` |
| Versione online `NETV` 7 | `30-net.js` |

### v1.7 · aggiornamento cosmetici e tifo (versione invariata)

| Novità | Dove |
| --- | --- |
| Cosmetici nuovi: **Completi** (Hawaiana, Tuta, Ninja, Astronauta, Tunica, Diavolo, Tux), accessori (Cuffie, Bandana, Occhialini, Ali, Coda da diavolo), petto (Cuore, Fulmine, Medaglia) | `07-sprites.js` (`FITS`), `02-data.js` (`CUST`) |
| Tutti i cosmetici si comprano solo con le **gemme** (prezzi vecchi in monete ÷ 10) | `02-data.js` |
| Ogni pulsante del creatore ha una **piccola anteprima** ritagliata sulla parte che cambia | `23-ui-creator.js` (`optPreview`) |
| Doni generalizzati: Developer Gift (Christian0577, Samuel) e **Tux** (Samuel, izo, Christian0577) | `44-gift.js` (`GIFTS`) |
| **Tifo degli spettatori**: chi guarda manda emoji che compaiono a tutti | `45-cheer.js`, `30-net.js` (messaggio `ch`) |
| Pacchetti gemme con soldi veri: pronti per il negozio CrazyGames (Xsolla, id `gems_80`, `gems_450`, `gems_1000`, `gems_2200`), restano "In arrivo" finché non viene attivato | `26-ui-shop.js` (`iapOk`, `buyGemPack`) |

### v2.0 · menu modalità, bauli, cosmetici e super nuove

| Novità | Dove |
| --- | --- |
| **Menu modalità** a pannello che entra da destra: Free Match con interruttore Online / Offline · Bot, Ranked solo online (1v1 e 2v2), Allenamento. In lobby il bollino dice sempre se giochi online o contro i bot | `47-modepanel.js`, `36-lobby.js` |
| **Bauli** Argento, Oro, Epico, Leggendario: ogni 3 vittorie (contro i bot valgono mezza), uno gratis al giorno, in vendita nel Negozio. Apertura animata con tocchi e premi uno alla volta | `48-chests.js` |
| **Cosmetici nuovi** con rarità (4 tagli, colori, 14 accessori, 8 simboli, 12 completi): molti si trovano solo nei bauli | `02b-cosmetics.js`, `07-sprites.js` |
| **Super riscritte** (tranne Arcobaleno): Cannonata (Forza), Boomerang (Abilità), Zig-Zag (Velocità), Radici (Tattica) | `11-actions.js`, `14-match-flow.js`, `15-render.js`, `42-supervid.js` |
| Comandi da PC (WASD, Spazio, E) e versione CrazyGames in inglese | `17b-kbhud.js`, `00-i18n.js` |
| Protocollo online NETV 9: le versioni vecchie non si mischiano con la 2.0 | `30-net.js` |

## Dashboard

`dashboard.html` (online su `/Smashduo/dashboard.html`): giocatori online in tempo reale (presenza del canale `sd-lobby`, divisi tra menu, partita online, contro la CPU e spettatori), grafico dell'ultima ora, giocatori totali/nuovi/attivi, partite al giorno, orari di gioco, modalità, leghe e classifica.
I numeri dal database arrivano dalla funzione `dash_stats()`: va applicato `supabase/004_dashboard.sql` (solo conteggi, nessun dato personale).

## Novità v2.1

| Novità | Dove |
| --- | --- |
| **Muro = 1 tocco** (regola del beach volley): se il muro tocca la palla e resta nel tuo campo, è il primo dei 3 tocchi; il compagno alza, poi si attacca | `11-actions.js` (`blockHit`) |
| **Torneo della Spiaggia**: tabellone a 8 squadre, quarti a 7 punti (CPU facile), semifinale a 9 (media), finale a 11 sulle Olimpiadi (difficile). Coppa: 500 monete, 30 gemme, baule d'oro, petto "Coppa del Torneo" | `49-cup.js`, card nel menu modalità |
| **Colonna sonora beach originale** (WebAudio, nessun diritto da pagare): Onda Lunga (dembow), Steel Pan Party (soca), Surf Point (surf rock), Tramonto a Lomé (afro house). Un brano per campo, oppure scelto in Opzioni | `37b-beachost.js`, `27-ui-options.js` |
| I vecchi mp3 (non nostri) non partono più da soli: restano come scelta "Brani mp3" in Opzioni | `04-audio.js` |
| **Pass Stagione 2 · Onda Tropicale**: 30 livelli, bauli tra i premi, 13 cosmetici nuovi (cappello di paglia, maschera da sub, corona di fiori, tavola da surf, camicia hawaiana, bagnino, completo Tramonto...). I premi della Stagione 1 raggiunti e non riscattati arrivano in automatico | `02c-season2.js`, `07-sprites.js`, `25-ui-pass.js` |

Test: `python3 tests/v21_test.py`

## Novità v2.2 · super rifatte

Prima le super erano tiri quasi dritti (la curva del Boomerang era di circa 40 cm). Ora la palla segue una traiettoria disegnata, ben visibile, e si può parare solo nell'ultimo tratto (`fx.open`).

| Super | Come vola ora |
| --- | --- |
| Cannonata (Forza) | spirale a trivella con scia di fuoco, dritta addosso a un difensore |
| Boomerang (Abilità) | esce davvero dal campo, larga di oltre 2 metri, e torna sulla riga laterale |
| Zig-Zag (Velocità) | 4 scarti secchi a destra e sinistra, scintilla a ogni angolo |
| Radici (Tattica) | radici da 1 secondo (prima 0,6) + pallonetto altissimo nel punto più scoperto |
| Arcobaleno (Versatile) | invariato |

Codice: `11b-superpaths.js` (`superPath`, `pathStep`). Test: `python3 tests/v22_test.py`

## Novità v2.3

| Novità | Dove |
| --- | --- |
| **Solo orizzontale**: su telefono/tablet in verticale il gioco non parte; schermata "Gira il telefono" con le istruzioni per togliere il blocco rotazione (iPhone: Centro di Controllo; Android: Rotazione automatica). In partita offline va in pausa da sola; online avvisa che la partita continua | `05b-orient.js` |
| **Grafica in partita**: ombre dei giocatori più grandi che si stringono nel salto, ombra della palla che cambia con l'altezza, pali della rete imbottiti e ombra della rete, luce del campo (sole caldo o luci colorate per Neon/Spazio/Inferno) con vignettatura, impronte sulla sabbia | `15-render.js` (`lightPass`, `drawPrints`) |

Test: `python3 tests/v23_test.py`

## Novità v2.6 · menu modalità nuovo e fix del menu bloccato

- **Menu "Scegli come giocare" rifatto** come il riferimento: cornice con angoli d'oro, tasto chiudi rosso, card arrotondate con bollini (Online, Solo online, Nuovo, Bot, Offline), pulsanti grandi solo "1 VS 1 / 2 VS 2", "🏆 2 VS 2" nel Torneo e "→ GIOCA ORA" nell'Allenamento, interruttore Online / Offline con pallino. Disegni nuovi in pixel art: spiaggia con palme (al tramonto quando è Offline), coppa S2 con coriandoli, torneo con tifosi e bandiere, campo d'allenamento con fari e coni (`50-modeart.js`, fondo di `style.css`).
- **Fix: a fine partita il menu a volte non rispondeva.** Il tocco su "Menu" faceva comparire il menu sotto il dito e il click che il telefono manda subito dopo finiva sul menu: apriva il pannello modalità o lasciava a metà il trascinamento. Ora per mezzo secondo dopo il ritorno al menu i tocchi sul menu vengono ignorati, il pannello parte sempre chiuso, pausa e fine partita vengono chiuse e il timer della schermata finale non può riaprirsi nel menu (`22-match-session.js` `toMenu`, `36-lobby.js` `lobbySheet`).
- Protocollo di rete invariato (NETV 11): si gioca online anche con chi ha la 2.5.

Test: `python3 tests/v26_test.py`

## Novità v2.5 · interfaccia e stadi nuovi

- **Menu principale più pulito**: stagione, livello, nome e record in un pannello a sinistra; tolto il suggerimento "Scorri in su" che copriva la chat; la scheda Ranked non copre più la scritta "Solo online".
- **Rank a destra solo in Ranked**: il pannello con stemma, divisione, ELO e barra compare solo quando è selezionata la modalità Ranked.
- **Nuovo stemma Argento**: scudo d'argento con zaffiro e corona d'alloro, ben distinto dalla medaglia di Bronzo.
- **4 stadi nuovi**: Dolci, Aula, Nave pirata, Tetto (prezzi 500 / 300 / 700 / 400 monete) con oggetti di scena e cerchio centrale (`src/js/08c-courts25.js`).
- **PC**: tenendo premuto Spazio, WASD/frecce scelgono solo la direzione dell'alzata e non muovono più il giocatore.
- Protocollo di rete NETV 11 (chi ha la 2.4 deve aggiornare per giocare online).

## Novità v2.4 · ranked, stemmi e gameplay

| Novità | Dove |
| --- | --- |
| **9 rank** con stemma prezioso in pixel art (conchiglia con perla, medaglie di bronzo e argento, coppa d'oro, coppa di platino con le ali, smeraldo, diamante, corona con i rubini, trofeo Leggenda). Dal Bronzo al Campione ogni rank ha 3 divisioni (III, II, I), una ogni 50 punti ELO | `02d-ranks.js` (`rankInfo`, `rankImg`, `rankCard`, `rankLadder`), `02-data.js` (`LEAGUES`) |
| L'ELO personale sale e scende in Ranked e online: profilo con scheda del rank e scala di tutti i rank, fine partita con ELO guadagnato/perso e scritta di promozione o retrocessione. Stemmi anche in menu, classifiche, lobby, card dei giocatori e team (anche il rating del team ha il suo rank) | `24-ui-profile.js`, `22-match-session.js`, `29-online.js`, `30-net.js`, `34-teams.js`, `38-portrait.js` |
| **Stemmi dei club** in pixel art 24x24 con 15 colori: 6 forme, 9 disegni, 9 simboli nuovi (Modello), editor pixel con matita, secchiello, contagocce, specchio e annulla (Disegna), immagine caricata e convertita nella tavolozza (Importa). Viaggiano compressi in 398 byte (`{v:2,d}`): entrano nel limite di 600 byte della tabella `teams`, nessun aggiornamento del database. Gli stemmi vecchi vengono convertiti | `34-teams.js` (`crestPreset`, `crestPack`, `crestEditor`) |
| **Cannonata** (Forza) dritta, alla velocità della schiacciata massima (tutti i passaggi Perfetti); se la linea dritta tocca la rete il bersaglio si allunga verso il fondo | `11b-superpaths.js` |
| **Radici** (Tattica): niente più pallonetto, schiacciata di potenza Buona; radici di mezzo secondo. Misurato su 60 super: punto per chi attacca 37 volte (prima 55, la super più forte di tutte) | `11-actions.js` |
| **Alzata con direzione**: chi alza trascina il tasto (flick) su o giù per mandarla verso il lato lontano o vicino, destra/sinistra per alzarla più vicina o più lontana dalla rete. Da PC: Spazio + W/S/A/D. Senza flick va sull'attaccante come prima | `11-actions.js` (`doSet`), `13-human.js` |
| In partita restano solo le scritte **Perfetto, Buono, Muro** (via Scarso, Tuffo, KO, Parata, nome della super, Rete, elenco dei punti). Tutorial e allenamento non cambiano | `14-match-flow.js` (`floatTxt`), `39-match-fx.js` |
| **Super**: tolti mirini, cerchi e cerchio tratteggiato. Un riquadro rosso indica solo in quale dei 4 quarti del campo (avanti/dietro, destra/sinistra) cadrà la palla; l'Arcobaleno ne mostra due se i punti possibili sono in quarti diversi | `15-render.js` (`quadMark`, `screenQuad`), `42-supervid.js` |
| Protocollo online NETV 10: le versioni vecchie non si mischiano con la 2.4 | `30-net.js` |

Test: `python3 tests/v24_test.py`
