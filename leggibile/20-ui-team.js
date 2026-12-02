/* --- personaggi --- */
let CM = "roster",
  DET = "kossi",
  askSkin = null;
const SEL = { n: S.mode || 2, act: 0, slots: [] };
function defSlots(n) {
  const base = (n === 3 ? S.last3 : S.last).filter((id) =>
    id === "me" ? !!S.me : !!CHM[id],
  );
  const all = ["me", ...CH.map((c) => c.id)].filter(
    (id) => id !== "me" || S.me,
  );
  for (const id of all)
    if (base.length < n * 2 && !base.includes(id)) base.push(id);
  const r = base.slice(0, n * 2);
  if (S.me && !r.includes("me")) r[0] = "me";
  return r;
}
SEL.slots = defSlots(SEL.n);
const rar = (s) => (s.r === "g" ? "" : s.r === "s" ? " r-s" : " r-b");
const slotName = (i) => (i === 0 ? "Tu" : i < SEL.n ? "Compagno" : "CPU");
function openChars(mode) {
  CM = mode;
  $("#charsTitle").textContent = mode === "select" ? "Squadra" : "Campioni";
  $("#slots").style.display = mode === "select" ? "" : "none";
  $("#segMode").style.display = mode === "select" ? "" : "none";
  if (mode === "select") {
    SEL.slots = defSlots(SEL.n);
    SEL.act = 0;
    DET = SEL.slots[0];
    seg(
      $("#segMode"),
      "",
      [2, 3],
      ["2v2", "3v3"],
      () => SEL.n,
      (v) => {
        SEL.n = v;
        S.mode = v;
        SEL.slots = defSlots(v);
        SEL.act = 0;
        DET = SEL.slots[0];
        renderChars();
      },
    );
  } else if (DET === "me" && !S.me) DET = "kossi";
  renderChars();
  show("chars");
}
function shieldCell(id) {
  const ch = charOf(id),
    s = skinOf(id);
  const si = CM === "select" ? SEL.slots.indexOf(id) : -1;
  return `<button class="scell${id === DET ? " sel" : ""}" data-c="${id}">${cardHTML(ch, s, { tag: si >= 0 ? (si === 0 ? "TU" : si < SEL.n ? "COMP" : "CPU") : "", sub: ch.nick })}</button>`;
}
function renderChars() {
  const g = $("#charGrid");
  const ids = [...(S.me ? ["me"] : []), ...CH.map((c) => c.id)];
  g.innerHTML =
    ids.map(shieldCell).join("") +
    (S.me
      ? ""
      : `<button class="scell" id="addMe"><span class="add">+ Crea il tuo giocatore</span></button>`);
  $$("#charGrid .scell[data-c]").forEach((b) => {
    const id = b.dataset.c;
    b.onclick = () => {
      if (dragMoved) return;
      SFX.click();
      if (CM === "select") {
        const cur = SEL.slots.indexOf(id);
        if (cur >= 0 && cur !== SEL.act) SEL.slots[cur] = SEL.slots[SEL.act];
        SEL.slots[SEL.act] = id;
      }
      DET = id;
      askSkin = null;
      renderChars();
    };
  });
  const am = $("#addMe");
  if (am)
    am.onclick = () => {
      SFX.click();
      openCreate();
    };
  renderDetail();
  renderSlots();
}
function renderDetail() {
  const c = charOf(DET),
    cl = CLS[c.cls];
  $("#dinfo").dataset.o = 0;
  $("#dinfo .inner").style.transform = "";
  $("#dCls").textContent = cl.n;
  $("#dCls").style.background = cl.c;
  $("#dName").textContent = c.n;
  $("#dNick").textContent = c.nick;
  $("#dStats").innerHTML = [
    ["Potenza", "pot"],
    ["Velocità", "vel"],
    ["Salto", "sal"],
    ["Tecnica", "tec"],
  ]
    .map(
      ([n, k]) =>
        `<div class="stat"><span>${n}</span><span class="seg5">${[0, 1, 2, 3, 4].map((i) => `<i style="${i < c.st[k] ? "background:" + cl.c : ""}"></i>`).join("")}</span><b></b></div>`,
    )
    .join("");
  $("#dSpec").innerHTML = superHTML(c.cls);
  $("#dSpec").style.setProperty("--sc", cl.c);
  $("#dBio").textContent = c.bio;
  if (c.me) {
    $("#dSkins").innerHTML =
      `<button class="chip on" id="editMe">Modifica giocatore</button>`;
    $("#editMe").onclick = () => {
      SFX.click();
      openCreate();
    };
    return;
  }
  const eq = S.equip[c.id] || "base";
  $("#dSkins").innerHTML = c.skins
    .map((s) => {
      const o = owns(c.id, s.id);
      const cls =
        s.id === eq ? "chip on" : askSkin === s.id ? "chip ask" : "chip";
      const lab =
        s.id === eq
          ? "In uso"
          : o
            ? "Usa"
            : askSkin === s.id
              ? "Conferma"
              : `${s.cur === "g" ? GEM : COIN}${s.price}`;
      return `<button class="${cls}" data-s="${s.id}"><span class="sw" style="background:${s.shirt}"></span>${s.n} · ${lab}</button>`;
    })
    .join("");
  $$("#dSkins .chip").forEach(
    (b) => (b.onclick = () => skinTap(c, b.dataset.s)),
  );
}
function skinTap(c, sid) {
  const s = c.skins.find((x) => x.id === sid);
  if (owns(c.id, sid)) {
    S.equip[c.id] = sid;
    save();
    SFX.click();
    askSkin = null;
  } else if (askSkin !== sid) {
    askSkin = sid;
    SFX.click();
  } else {
    const have = s.cur === "g" ? S.gems : S.coins;
    if (have < s.price) {
      toast(
        s.cur === "g"
          ? "Gemme insufficienti."
          : "Monete insufficienti: gioca per guadagnarne.",
      );
      askSkin = null;
    } else {
      if (s.cur === "g") S.gems -= s.price;
      else S.coins -= s.price;
      (S.owned[c.id] = S.owned[c.id] || []).push(sid);
      S.equip[c.id] = sid;
      save();
      SFX.coin();
      toast(`Skin ${s.n} sbloccata!`);
      askSkin = null;
      refreshWallets();
    }
  }
  renderChars();
}
function renderSlots() {
  if (CM !== "select") return;
  const el = $("#slots");
  el.innerHTML =
    SEL.slots
      .map(
        (id, i) =>
          `${i === SEL.n ? '<span class="vs">VS</span>' : ""}<button class="slot t${i < SEL.n ? 0 : 1}${i === SEL.act ? " on" : ""}" data-i="${i}"><canvas class="px"></canvas><span>${slotName(i)}<b>${charOf(id).n.split(" ")[0]}</b></span></button>`,
      )
      .join("") +
    `<span class="sp"></span><button class="btn dark sm" id="rndBtn">Casuali</button><button class="btn" id="nextBtn">Avanti ▶</button>`;
  $$("#slots .slot").forEach((b) => {
    b.onclick = () => {
      SFX.click();
      SEL.act = +b.dataset.i;
      DET = SEL.slots[SEL.act];
      renderChars();
    };
    const id = SEL.slots[+b.dataset.i];
    drawPortrait(b.querySelector("canvas"), charOf(id), skinOf(id));
  });
  $("#rndBtn").onclick = () => {
    SFX.click();
    const rest = CH.map((c) => c.id)
      .filter((id) => id !== SEL.slots[0])
      .sort(() => Math.random() - 0.5);
    SEL.slots = [SEL.slots[0], ...rest.slice(0, SEL.n * 2 - 1)];
    renderChars();
  };
  $("#nextBtn").onclick = () => {
    SFX.click();
    if (SEL.n === 3) S.last3 = SEL.slots.slice();
    else S.last = SEL.slots.slice();
    save();
    openCourts();
  };
}

dragScroll($("#charGrid"), "x");
/* v1.6: si gioca solo col proprio giocatore, compagni e avversari sono bot scelti a caso */
function botSlots(n) {
  const pool = CH.map((c) => c.id).sort(() => Math.random() - 0.5);
  return ["me", ...pool.slice(0, n * 2 - 1)];
}
