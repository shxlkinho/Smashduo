/* --- creatore personaggio --- */
let CR = null,
  CTAB = 0;
const ownKey = (k, v) => k + ":" + v;
const optFree = (o) => !o.p && !o.g && !o.pass && !o.gift && !o.ch;
const optOwned = (k, o) => optFree(o) || !!S.own[ownKey(k, o.v)];
function openCreate() {
  CR = Object.assign({}, DEFME, S.me || {});
  CTAB = 0;
  $("#cName").value = CR.name || "";
  renderCreate();
  show("create");
}
$("#cName").addEventListener("input", (e) => {
  CR.name = e.target.value.slice(0, 12);
  drawCPrev();
});
function drawCPrev() {
  const ch = buildMe(CR);
  $("#cPrev").innerHTML = cardHTML(ch, ch.skins[0], {
    rating: S.prof.rating,
    name: CR.name || "Tu",
    sub: CLS[ch.cls].n,
    pose: CR.pose,
  });
}
function lockedSel() {
  const l = [];
  for (const k in CUST) {
    const o = CUST[k].opts.find((x) => x.v === CR[k]);
    if (o && !optOwned(k, o)) l.push([k, o]);
  }
  return l;
}
function renderCreate() {
  $("#cTabs").innerHTML = CTABS.map(
    (t, i) =>
      `<button class="${i === CTAB ? "on" : ""}" data-i="${i}">${t[0]}</button>`,
  ).join("");
  $$("#cTabs button").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        CTAB = +b.dataset.i;
        renderCreate();
      }),
  );
  $("#cOpts").innerHTML = CTABS[CTAB][1]
    .map((k) => {
      const g = CUST[k];
      return `<div class="cgrp"><span>${g.lab}</span><div class="copt">${g.opts
        .map((o, i) => {
          if (o.gift && !optOwned(k, o)) return "";
          const sw = !o.n;
          const own = optOwned(k, o);
          const pv = PREVK.includes(k)
            ? `<img class="cpv" alt="" src="${optPreview(k, o.v)}">`
            : "";
          const pr = own
            ? o.gift
              ? '<span class="pr gift">★</span>'
              : ""
            : o.pass
              ? '<span class="pr">PASS</span>'
              : o.ch
                ? '<span class="pr ch">BAULE</span>'
                : `<span class="pr">${o.g ? GEM : COIN}${o.g || o.p}</span>`;
          return `<button style="--rc:${o.r ? RAR[o.r].col : "transparent"};${sw ? `background:${o.v}` : ""}" class="${o.r ? "rar " : ""}${sw ? "sw " : ""}${CR[k] === o.v ? "on " : ""}${own ? "" : "lock"}" data-k="${k}" data-i="${i}" aria-label="${g.lab} ${o.n || o.v}">${pv}${o.n || ""}${pr}</button>`;
        })
        .join("")}</div></div>`;
    })
    .join("");
  if (CTAB === 0) {
    $("#cOpts").insertAdjacentHTML(
      "beforeend",
      `<div class="cSup"><p class="special" style="--sc:${CLS[CR.cls].c}">${superHTML(CR.cls)}</p><div class="cVidW"><canvas id="cVid" class="px"></canvas><small>${SVHINT[CR.cls]}</small></div></div>`,
    );
    requestAnimationFrame(() => superVid($("#cVid"), CR.cls));
  }
  $$("#cOpts button").forEach(
    (b) =>
      (b.onclick = () => {
        SFX.click();
        const k = b.dataset.k,
          o = CUST[k].opts[+b.dataset.i];
        CR[k] = o.v;
        renderCreate();
      }),
  );
  const lk = lockedSel();
  const buy = $("#cBuy");
  if (lk.length) {
    const [k, o] = lk[0];
    const name = o.n || CUST[k].lab;
    if (o.gift) {
      $("#cMsg").textContent = `${name}: è un dono, non si compra.`;
      buy.hidden = true;
    } else if (o.ch) {
      $("#cMsg").textContent =
        `${name} (${RAR[o.r].n}): si trova solo nei bauli.`;
      buy.hidden = false;
      buy.textContent = "Apri i bauli";
      buy.onclick = () => openChests();
    } else if (o.pass) {
      $("#cMsg").textContent =
        `${name}: si sblocca solo col Pass Stagione ${o.pass === 2 ? 2 : 1}.`;
      buy.hidden = true;
    } else {
      $("#cMsg").textContent = `Stai provando: ${name}. Compralo per salvarlo.`;
      buy.hidden = false;
      buy.innerHTML = `Compra ${o.g ? GEM : COIN}${o.g || o.p}`;
      buy.onclick = () => {
        const have = o.g ? S.gems : S.coins,
          price = o.g || o.p;
        if (have < price) {
          toast(o.g ? "Gemme insufficienti." : "Monete insufficienti.");
          return;
        }
        if (o.g) S.gems -= price;
        else S.coins -= price;
        S.own[ownKey(k, o.v)] = 1;
        save();
        SFX.coin();
        toast(name + " sbloccato!");
        refreshWallets();
        renderCreate();
      };
    }
  } else {
    $("#cMsg").textContent =
      "Le opzioni con il prezzo si provano gratis: si comprano per salvarle.";
    buy.hidden = true;
  }
  drawCPrev();
}
$("#cSave").onclick = () => {
  const lk = lockedSel();
  if (lk.length) {
    toast(
      "Prima sblocca: " + lk.map(([k, o]) => o.n || CUST[k].lab).join(", "),
    );
    return;
  }
  CR.name = (CR.name || "").trim() || "Giocatore";
  S.me = Object.assign({}, CR);
  save();
  SFX.coin();
  toast("Giocatore salvato: lo trovi in Open Match e Ranked.");
  Object.keys(SPR).forEach((k) => {
    if (k.startsWith("me")) delete SPR[k];
  });
  show("menu");
};

/* anteprima piccola su ogni pulsante (taglio, accessori, petto, completo, posa, fisico, barba) */
const PREVK = ["hs", "acc", "chest", "fit", "pose", "b", "beard"];
const PVC = new Map();
function optPreview(k, v) {
  const m = Object.assign({}, CR, { [k]: v });
  if (k === "acc" && v !== "none" && (!m.accC || m.accC === m.hair))
    m.accC = "#ffffff";
  const key = JSON.stringify(m) + k;
  if (PVC.has(key)) return PVC.get(key);
  const ch = buildMe(m);
  let u = "";
  try {
    const sp = sprite(ch, ch.skins[0], k === "pose" ? v : "idle", 0);
    /* ritaglio sulla parte che cambia: testa per taglio/accessori/barba, busto per il petto, tutto il corpo per il resto */
    const head =
        k === "hs" ||
        k === "beard" ||
        (k === "acc" &&
          v !== "wings" &&
          v !== "tail" &&
          v !== "cape" &&
          v !== "jetpack"),
      chest = k === "chest";
    const r = head ? [3, 0, 14, 13] : chest ? [5, 9, 11, 11] : [0, 0, SW, SH];
    const S3 = 4,
      cv = document.createElement("canvas");
    cv.width = r[2] * S3;
    cv.height = r[3] * S3;
    const c = cv.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.drawImage(sp, r[0], r[1], r[2], r[3], 0, 0, cv.width, cv.height);
    u = cv.toDataURL();
  } catch (e) {}
  if (PVC.size > 400) PVC.clear();
  PVC.set(key, u);
  return u;
}
