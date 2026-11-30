/* ============ CRAZYGAMES ============
   Attivo solo nella versione caricata su CrazyGames (window.CG_BUILD). Altrove non fa niente.
   - avvisa il portale quando inizia/finisce il gioco vero (gameplayStart/Stop)
   - festeggia le vittorie (happytime)
   - spot tra una partita e l'altra (midgame, il portale ne mostra al massimo uno ogni 3 minuti)
   - spot volontario nel negozio per +50 monete (rewarded) */
var CG = { ok: false, sdk: null };
async function cgInit() {
  if (!window.CG_BUILD || !window.CrazyGames || !window.CrazyGames.SDK) return;
  try {
    await window.CrazyGames.SDK.init();
    CG.sdk = window.CrazyGames.SDK;
    CG.ok = CG.sdk.environment !== "disabled";
  } catch (e) {
    console.warn("CrazyGames SDK", e);
  }
}
function cgGame(on) {
  if (!CG.ok) return;
  try {
    on ? CG.sdk.game.gameplayStart() : CG.sdk.game.gameplayStop();
  } catch (e) {}
}
function cgHappy() {
  if (CG.ok)
    try {
      CG.sdk.game.happytime();
    } catch (e) {}
}
function cgAd(type, done, reward) {
  if (!CG.ok) {
    done && done(false);
    return;
  }
  const resume = (ok) => {
    done && done(ok);
  };
  try {
    CG.sdk.ad.requestAd(type, {
      adStarted: () => {
        try {
          AC && AC.suspend();
          musicEl && musicEl.pause();
        } catch (e) {}
      },
      adFinished: () => {
        try {
          AC && AC.resume();
          musicEl && musicEl.play().catch(() => {});
        } catch (e) {}
        reward && reward();
        resume(true);
      },
      adError: () => {
        try {
          AC && AC.resume();
          musicEl && musicEl.play().catch(() => {});
        } catch (e) {}
        resume(false);
      },
    });
  } catch (e) {
    resume(false);
  }
}
function cgMidgame(then) {
  cgAd("midgame", () => then && then());
}
function cgRewarded(reward) {
  cgAd(
    "rewarded",
    (ok) => {
      if (!ok) toast("Nessuno spot disponibile adesso, riprova più tardi");
    },
    reward,
  );
}
if (window.CG_BUILD) {
  document.documentElement.classList.add("cg");
  cgInit();
}
