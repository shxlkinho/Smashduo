# Codice di Smash Duo in versione leggibile

Questa cartella contiene **lo stesso identico codice** di `src/js`, solo formattato
(una istruzione per riga, rientri, spazi), così si legge e si studia meglio.

Il gioco vero si modifica in `src/js` e si ricostruisce con `node tools/build.mjs`.

## Da dove iniziare
1. `99-main.js` – il game loop (60 volte al secondo: aggiorna e disegna)
2. `09-state.js` – com'è fatta una partita (squadre, giocatori, palla)
3. `14-match-flow.js` – cosa succede ogni tick (movimenti, palla, punti)
4. `10-trajectory.js` – fisica e previsione della palla
5. `11-actions.js` – battuta, bagher, alzata, schiacciata, muro, tuffo, super
6. `12-ai.js` e `13-human.js` – come si muovono la CPU e il giocatore
7. `06-camera.js` e `15-render.js` – il finto 3D e il disegno
8. `30-net.js` – online 1v1 e 2v2: lobby, lockstep a 4 posti, sostituzione con la CPU di chi esce
9. `33-training.js` – tutorial a passi e allenamento libero
10. `34-teams.js` – team con stemma e classifica team
11. `35-emotes.js` – emote (pose animate + effetti)
12. `36-lobby.js` – lobby: cielo che cambia, partitella sullo sfondo, PRONTO e menu modalità
13. `37-music.js` – colonna sonora 8-bit: note, strumenti e sequencer
14. `38-portrait.js` – ritratti vettoriali (SVG) e carte dei giocatori, icona del ping
15. `39-match-fx.js` – punteggio stile Rocket League, schermata VS, Star Player a fine partita
16. `40-party.js` – gruppo di amici, inviti, chat temporanea, schermata di ricerca partita
17. `41-p2p.js` – collegamento diretto tra telefoni (WebRTC) per non sforare i limiti di Supabase
18. `42-supervid.js` – video delle super (scena in pixel che si ripete) e messaggio di benvenuto v1.6
19. `43-nick.js` – nome utente obbligatorio al primo avvio
20. `44-gift.js` – doni ai Game Tester: Developer Gift (stella sul petto) e schermata HAI RICEVUTO UN DONO
21. `00-i18n.js`, `00-lang-en.js`, `00zz-i18n-go.js` – lingue: traduttore automatico, dizionario inglese, avvio
22. `08b-courts.js` – i 7 campi della v1.7: sfondi, terreno, animazioni e cori
23. `45-cheer.js` – tifo degli spettatori con le emoji
24. `17b-kbhud.js` – comandi da PC: tasti WASD/Spazio/E al posto di joystick e mirini
25. `02b-cosmetics.js` – cosmetici nuovi della v2.0 e rarità (Comune, Raro, Epico, Leggendario)
26. `47-modepanel.js` – menu modalità a pannello: Free Match online/offline, Ranked, Allenamento
27. `48-chests.js` – bauli (argento, oro, epico, leggendario): come si ottengono, premi e apertura animata
28. `02c-season2.js` – Pass Stagione 2 "Onda Tropicale": 30 livelli, bauli come premio, 13 cosmetici a tema spiaggia
29. `37b-beachost.js` – colonna sonora beach originale: Onda Lunga, Steel Pan Party, Surf Point, Tramonto a Lomé (steel drum e chitarra surf nuovi)
30. `49-cup.js` – Torneo della Spiaggia: tabellone a 8 squadre, 3 turni contro CPU sempre più forte, Coppa e premi
31. `00-lang-en2.js` – traduzioni inglesi delle novità v2.1
32. `11b-superpaths.js` – super rifatte (v2.2): traiettorie disegnate per Cannonata (spirale), Boomerang (esce e rientra), Zig-Zag (4 scarti), Radici (1 secondo + pallonetto)
33. `05b-orient.js` – solo orizzontale (v2.3): su telefono in verticale il gioco non parte e spiega come togliere il blocco rotazione
