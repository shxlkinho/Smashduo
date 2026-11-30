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
