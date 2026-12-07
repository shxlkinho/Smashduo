/* --- pass stagionale --- */
const CHN = {
  silver: "Baule d'argento",
  gold: "Baule d'oro",
  epic: "Baule epico",
  legend: "Baule leggendario",
};
const rwHTML = (r) =>
  r.ch
    ? `<canvas class="rwch" data-ch="${r.ch}"></canvas><span>${CHN[r.ch]}</span>`
    : r.c
      ? `${COIN}<span>${r.c} monete</span>`
      : r.g
        ? `${GEM}<span>${r.g} gemme</span>`
        : `<span style="color:var(--acc)">★</span><span>${r.n}</span>`;
function openPass() {
  renderPass();
  show("pass");
}
function renderPass() {
  const lv = passLv(),
    into = S.pass.xp % PASSXP;
  $("#passLv").textContent = "Livello " + lv + "/" + PASS.length;
  $("#passXp").style.width =
    (lv >= PASS.length ? 100 : (into / PASSXP) * 100) + "%";
  $("#passXpT").textContent =
    lv >= PASS.length ? "Completato" : `${into}/${PASSXP} XP`;
  const pb = $("#passBuy");
  pb.textContent = S.pass.prem ? "Premium attivo" : `Premium ${PASSPRICE}`;
  pb.classList.toggle("dark", !!S.pass.prem);
  if (!S.pass.prem)
    pb.insertAdjacentHTML(
      "beforeend",
      GEM.replace("<svg", '<svg style="width:16px;height:16px"'),
    );
  $("#passRow").innerHTML = PASS.map((t, i) => {
    const n = i + 1,
      ok = lv >= n;
    const cell = (r, tr) => {
      const key = n + tr,
        got = S.pass.cl[key],
        lockP = tr === "p" && !S.pass.prem;
      return `<div class="rw${tr === "p" ? " pr" : ""}">${rwHTML(r)}${got ? '<button class="cl got" disabled>Preso</button>' : ok && !lockP ? `<button class="cl" data-k="${key}">Riscatta</button>` : `<span class="lk">${lockP ? "Premium" : "Livello " + n}</span>`}</div>`;
    };
    return `<div class="tier${ok ? " done" : ""}"><b>${n}</b>${cell(t[0], "f")}${cell(t[1], "p")}</div>`;
  }).join("");
  $$("#passRow canvas.rwch").forEach((cv) => {
    try {
      drawChest(cv, cv.dataset.ch);
    } catch (e) {}
  });
  $$("#passRow .cl[data-k]").forEach(
    (b) =>
      (b.onclick = () => {
        const key = b.dataset.k,
          n = parseInt(key),
          r = PASS[n - 1][key.endsWith("p") ? 1 : 0];
        if (r.c) S.coins += r.c;
        if (r.g) S.gems += r.g;
        if (r.own) S.own[r.own] = 1;
        if (r.ch && typeof chestAdd === "function") chestAdd(r.ch);
        S.pass.cl[key] = 1;
        save();
        SFX.coin();
        toast(
          r.own
            ? r.n + " sbloccato: lo trovi nel tuo giocatore"
            : r.ch
              ? CHN[r.ch] + ": lo trovi nei bauli in lobby"
              : "Premio riscattato!",
        );
        refreshWallets();
        renderPass();
      }),
  );
}
$("#passBuy").onclick = () => {
  if (S.pass.prem) return;
  if (S.gems < PASSPRICE) {
    toast(
      `Servono ${PASSPRICE} gemme: il negozio gemme arriva con la versione store.`,
    );
    return;
  }
  S.gems -= PASSPRICE;
  S.pass.prem = 1;
  save();
  SFX.super();
  toast("Pass Premium attivo!");
  refreshWallets();
  renderPass();
};
