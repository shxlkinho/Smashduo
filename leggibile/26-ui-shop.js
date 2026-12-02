/* --- negozio --- */
let shopTab = "campi";
function openShop(t) {
  shopTab = t;
  renderShop();
  show("shop");
}
$$("#shopTabs button").forEach(
  (b) =>
    (b.onclick = () => {
      SFX.click();
      shopTab = b.dataset.t;
      renderShop();
    }),
);
function renderShop() {
  $$("#shopTabs button").forEach((b) =>
    b.classList.toggle("on", b.dataset.t === shopTab),
  );
  const row = $("#shopRow");
  let h = "";
  if (shopTab === "skin") {
    CH.forEach((c) =>
      c.skins.forEach((s) => {
        if (s.id === "base") return;
        const o = owns(c.id, s.id),
          eq = (S.equip[c.id] || "base") === s.id;
        h += `<div class="item pcard${rar(s)}" style="color:#111"><canvas class="px" data-c="${c.id}" data-s="${s.id}"></canvas><div class="it" style="background:#111;color:#fff"><b>${s.n}</b><small>${c.n}</small><button class="buy${eq ? " eq" : o ? " owned" : ""}" data-c="${c.id}" data-s="${s.id}">${eq ? "In uso" : o ? "Usa" : (s.cur === "g" ? GEM : COIN) + s.price}</button></div></div>`;
      }),
    );
  } else if (shopTab === "campi") {
    COURTS.forEach((ct) => {
      const o = S.courts.includes(ct.id);
      h += `<div class="item" style="flex-basis:calc(var(--vw)*30)"><canvas data-ct="${ct.id}"></canvas><div class="it"><b>${ct.n}</b><small>${ct.sub}</small><button class="buy${o ? " owned" : ""}" data-ct="${ct.id}">${o ? "Sbloccato" : COIN + ct.price}</button></div></div>`;
    });
  } else if (shopTab === "emote") {
    EMOTES.forEach((e) => {
      const o = emOwned(e.id),
        eq = S.emote === e.id;
      h += `<div class="item pcard" style="color:#111"><canvas class="px" data-em="${e.id}"></canvas><div class="it" style="background:#111;color:#fff"><b>${e.n}</b><small>${e.d}</small><button class="buy${eq ? " eq" : o ? " owned" : ""}" data-emb="${e.id}">${eq ? "In uso" : o ? "Usa" : (e.cur === "g" ? GEM : COIN) + e.price}</button></div></div>`;
    });
  } else if (shopTab === "gemme") {
    [
      [80, "0,99 €"],
      [450, "4,99 €"],
      [1000, "9,99 €"],
      [2200, "19,99 €"],
    ].forEach(([g, p]) => {
      h += `<div class="item pack"><svg class="gem" viewBox="0 0 8 8">${GEM.replace(/<\/?svg[^>]*>/g, "")}</svg><b>${g}</b><small>${p}</small>${iapOk() ? `<button class="buy" data-gp="${g}">${p}</button>` : '<button class="buy dis" disabled>In arrivo</button>'}</div>`;
    });
    h += `<div class="item pack" style="text-align:left;flex-basis:calc(var(--vw)*26)"><b style="font-size:16px">Gemme</b><small style="text-transform:none">Servono per tutti i cosmetici e il pass Premium. Si guadagnano con missioni, pass e vittorie.</small></div>`;
  } else {
    const today = new Date().toISOString().slice(0, 10),
      done = S.daily === today;
    h += `<div class="item pack"><svg class="gem" viewBox="0 0 8 8">${COIN.replace(/<\/?svg[^>]*>/g, "")}</svg><b>Bonus</b><small>150 monete al giorno</small><button class="buy${done ? " owned" : ""}" id="dailyBtn">${done ? "Domani" : "Riscatta"}</button></div><div class="item pack"><b>Video</b><small>Uno spot: +50 monete</small><button class="buy${CG.ok ? "" : " dis"}" id="adBtn"${CG.ok ? "" : " disabled"}>${CG.ok ? "Guarda" : "In arrivo"}</button></div><div class="item pack"><b>Pass</b><small>Skin esclusive e premi Ranked</small><button class="buy dis" disabled>Stagione 1</button></div>`;
  }
  row.innerHTML = h;
  row.scrollLeft = 0;
  $$("#shopRow .buy[data-s]").forEach(
    (b) =>
      (b.onclick = () => {
        const c = CHM[b.dataset.c],
          s = c.skins.find((x) => x.id === b.dataset.s);
        if (owns(c.id, s.id)) {
          S.equip[c.id] = s.id;
          save();
          SFX.click();
          renderShop();
          return;
        }
        if (b.dataset.ask) {
          const have = s.cur === "g" ? S.gems : S.coins;
          if (have < s.price) {
            toast(
              s.cur === "g" ? "Gemme insufficienti." : "Monete insufficienti.",
            );
            renderShop();
            return;
          }
          if (s.cur === "g") S.gems -= s.price;
          else S.coins -= s.price;
          (S.owned[c.id] = S.owned[c.id] || []).push(s.id);
          S.equip[c.id] = s.id;
          save();
          SFX.coin();
          toast("Skin " + s.n + " sbloccata!");
          refreshWallets();
          renderShop();
        } else {
          b.dataset.ask = 1;
          b.textContent = "Conferma";
          SFX.click();
        }
      }),
  );
  $$("#shopRow .buy[data-ct]").forEach(
    (b) =>
      (b.onclick = () => {
        const ct = CTM[b.dataset.ct];
        if (S.courts.includes(ct.id)) return;
        if (S.coins < ct.price) {
          toast("Ti servono " + ct.price + " monete.");
          return;
        }
        if (!b.dataset.ask) {
          b.dataset.ask = 1;
          b.textContent = "Conferma";
          return;
        }
        S.coins -= ct.price;
        S.courts.push(ct.id);
        save();
        SFX.coin();
        toast(ct.n + " sbloccato!");
        refreshWallets();
        renderShop();
      }),
  );
  $$("#shopRow .buy[data-emb]").forEach(
    (b) =>
      (b.onclick = () => {
        const e = EMM[b.dataset.emb];
        if (emOwned(e.id)) {
          S.emote = e.id;
          save();
          SFX.click();
          renderShop();
          return;
        }
        if (!b.dataset.ask) {
          b.dataset.ask = 1;
          b.textContent = "Conferma";
          SFX.click();
          return;
        }
        const have = e.cur === "g" ? S.gems : S.coins;
        if (have < e.price) {
          toast(
            e.cur === "g"
              ? "Gemme insufficienti."
              : "Monete insufficienti: gioca per guadagnarne.",
          );
          renderShop();
          return;
        }
        if (e.cur === "g") S.gems -= e.price;
        else S.coins -= e.price;
        (S.emotes = S.emotes || ["palleggio"]).push(e.id);
        S.emote = e.id;
        save();
        SFX.coin();
        toast("Emote " + e.n + " sbloccata!");
        refreshWallets();
        renderShop();
      }),
  );
  const ab = $("#adBtn");
  if (ab && CG.ok)
    ab.onclick = () =>
      cgRewarded(() => {
        S.coins += 50;
        save();
        SFX.coin();
        toast("+50 monete!");
        refreshWallets();
      });
  const db = $("#dailyBtn");
  if (db)
    db.onclick = () => {
      const today = new Date().toISOString().slice(0, 10);
      if (S.daily === today) return;
      S.daily = today;
      S.coins += 150;
      save();
      SFX.coin();
      toast("+150 monete!");
      refreshWallets();
      renderShop();
    };
  requestAnimationFrame(() => {
    $$("#shopRow canvas[data-c]").forEach((cv2) => {
      const c = CHM[cv2.dataset.c];
      drawPortrait(
        cv2,
        c,
        c.skins.find((x) => x.id === cv2.dataset.s),
        null,
        "cheer",
        0,
      );
    });
    $$("#shopRow canvas[data-ct]").forEach((cv2) =>
      courtPreview(cv2, CTM[cv2.dataset.ct]),
    );
    $$("#shopRow canvas[data-em]").forEach((cv2) => {
      const e = EMM[cv2.dataset.em],
        a = e.at(0.35),
        me = lobbyMe();
      drawPortrait(cv2, me.ch, me.sk, null, a.pose, a.fr || 0);
    });
  });
}

/* acquisti con soldi veri: attivi solo dove c'è un negozio collegato (CrazyGames con acquisti in-game abilitati, giocatore registrato).
   Gli id dei pacchetti nel catalogo Xsolla devono essere gems_80, gems_450, gems_1000, gems_2200 */
function iapOk() {
  try {
    return !!(
      CG.ok &&
      window.CrazyGames &&
      CrazyGames.SDK &&
      CrazyGames.SDK.store &&
      CG.user
    );
  } catch (e) {
    return false;
  }
}
async function buyGemPack(g) {
  if (!iapOk()) return;
  try {
    const r = await CrazyGames.SDK.store.buyItem("gems_" + g);
    if (r && r.itemId) {
      S.gems += g;
      save();
      SFX.super();
      toast("+" + g + " gemme!");
      if (typeof renderShop === "function") renderShop();
      if (typeof refreshWallets === "function") refreshWallets();
    }
  } catch (e) {
    toast("Acquisto annullato");
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-gp]");
  if (b) buyGemPack(+b.dataset.gp);
});
