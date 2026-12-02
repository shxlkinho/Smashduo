/* ============ DONI ai Game Tester ============
   Ogni dono: chi lo riceve (id dell'account Supabase o nome utente: i nomi sono unici sul server), cosa sblocca, il messaggio.
   Si mostrano uno alla volta, una volta sola, quando il giocatore è nel menu. */
const GIFTS = [
  {
    id: "dev",
    k: "chest",
    v: "star",
    name: "Developer Gift",
    where: "Extra",
    uids: [
      "e4ebcc75-ea7a-47da-8447-f5a8169b710a",
      "308b1f52-a4dd-49eb-9030-f8f6d1bcb031",
      "b3afa788-ab8d-4436-a9d9-21e2909347ca",
    ],
    nicks: ["christian0577", "samuel", "kefas_tidio"],
    msg: "Grazie per essere stato un <b>Game Tester</b> di Smash Duo! Le tue partite e i tuoi consigli hanno reso il gioco migliore. Questa stella da mettere sul petto è solo per chi l'ha aiutato a crescere.",
  },
  {
    id: "tux",
    k: "fit",
    v: "tux",
    name: "Tux",
    where: "Divisa",
    uids: [
      "308b1f52-a4dd-49eb-9030-f8f6d1bcb031",
      "5b75be58-4a29-4052-bcdd-e845d594d73f",
      "e4ebcc75-ea7a-47da-8447-f5a8169b710a",
    ],
    nicks: ["samuel", "izo", "christian0577"],
    msg: "Un completo elegante nero con il papillon, pantaloni compresi. Grazie per aver giocato e testato Smash Duo fin dall'inizio!",
  },
];
function giftFor(g) {
  if (ON.state !== "on" || !ON.user) return false;
  if (g.uids.includes(ON.user.id)) return true;
  const n = ((ON.prof && ON.prof.nickname) || "").toLowerCase();
  return g.nicks.includes(n);
}
const giftDevOk = () => giftFor(GIFTS[0]);
/* pixel art: pacco (coperchio + scatola) e stella grande */
const GIFT_LID = [
  "....YYY..YYY....",
  "...Y...YY...Y...",
  "...Y...YY...Y...",
  "....YYYYYYYY....",
  "LLLLLLLYYLLLLLLL",
  "LLLLLLLYYLLLLLLL",
];
const GIFT_BODY = [
  "DDDDDDDYYDDDDDDD",
  ".HBBBBBYYBBBBBB.",
  ".HBBBBBYYBBBBBB.",
  ".HBBBBBYYBBBBBB.",
  ".HBBBBBYYBBBBBB.",
  ".HBBBBBYYBBBBBB.",
  ".HBBBBBYYBBBBBB.",
  ".HBBBBBYYBBBBBB.",
  ".DDDDDDYYDDDDDD.",
];
const GIFT_STAR = [
  "......#......",
  ".....###.....",
  ".....###.....",
  "....#####....",
  "#############",
  ".###########.",
  "..#########..",
  "...#######...",
  "...#######...",
  "..####.####..",
  "..###...###..",
  ".###.....###.",
  ".#.........#.",
];
const GIFT_COL = {
  Y: "#ffd400",
  L: "#ff5566",
  B: "#e0283c",
  D: "#a3142a",
  H: "#ff7f8c",
};
function pxArt(cv, rows, colOf) {
  const w = rows[0].length + 2,
    h = rows.length + 2;
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d");
  c.clearRect(0, 0, w, h);
  const on = (x, y) =>
    y >= 0 &&
    y < rows.length &&
    x >= 0 &&
    x < rows[0].length &&
    rows[y][x] !== ".";
  for (let y = -1; y <= rows.length; y++)
    for (let x = -1; x <= rows[0].length; x++) {
      if (on(x, y)) {
        c.fillStyle = colOf(rows[y][x], x, y);
        c.fillRect(x + 1, y + 1, 1, 1);
      } else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) {
        c.fillStyle = "#10101a";
        c.fillRect(x + 1, y + 1, 1, 1);
      }
    }
}
let GCUR = null;
function drawGift() {
  pxArt($("#gLid"), GIFT_LID, (k) => GIFT_COL[k]);
  pxArt($("#gBody"), GIFT_BODY, (k) => GIFT_COL[k]);
  const st = $("#gStar"),
    it = $("#gItem");
  if (GCUR && GCUR.id !== "dev") {
    st.hidden = true;
    it.hidden = false;
    const m = Object.assign({}, S.me || DEFME, { [GCUR.k]: GCUR.v });
    const ch = buildMe(m);
    it.src = spriteURL(ch, ch.skins[0], "flex", 0);
  } else {
    st.hidden = false;
    it.hidden = true;
    pxArt(st, GIFT_STAR, (k, x, y) =>
      (x === 6 && y < 5) || (x === 5 && y >= 1 && y <= 3)
        ? "#fff7c2"
        : x < 6
          ? "#ffe14d"
          : x > 6
            ? "#f0ad00"
            : "#ffd400",
    );
  }
}
function giftBusy() {
  return (
    screen !== "menu" ||
    ["#nickOv", "#welOv", "#acctOv", "#mmOv", "#chatOv", "#ptInvOv"].some(
      (s) => {
        const e = $(s);
        return e && e.classList.contains("on");
      },
    )
  );
}
function giftCheck() {
  S.gifts = S.gifts || {};
  let next = null;
  for (const g of GIFTS) {
    if (!giftFor(g)) continue;
    const key = g.k + ":" + g.v;
    if (!S.own[key]) {
      S.own[key] = 1;
      save();
    }
    if (!S.gifts[g.id] && !next) next = g;
  }
  if (!next || $("#giftOv").classList.contains("on") || giftBusy()) return;
  GCUR = next;
  giftOpenOv();
}
function giftOpenOv() {
  if (!GCUR) GCUR = GIFTS[0];
  const ov = $("#giftOv");
  ov.classList.remove("opened", "opening");
  $("#gMsg").innerHTML = "";
  $("#gRow1").hidden = false;
  $("#gRow2").hidden = true;
  drawGift();
  ov.classList.add("on");
  SFX.beep && SFX.beep();
}
function giftOpen() {
  const ov = $("#giftOv");
  if (ov.classList.contains("opening")) return;
  ov.classList.add("opening");
  $("#gRow1").hidden = true;
  SFX.click();
  setTimeout(() => {
    SFX.super && SFX.super();
    ov.classList.add("opened");
  }, 700);
  setTimeout(() => {
    SFX.coin();
    $("#gMsg").innerHTML =
      "<b>" + GCUR.name + "</b><span>" + GCUR.msg + "</span>";
    $("#gRow2").hidden = false;
    $("#gEquip").hidden = false;
    S.gifts[GCUR.id] = 1;
    save();
  }, 1250);
}
function giftEquip() {
  SFX.coin();
  if (!S.me) {
    toast(
      "Crea il tuo giocatore: il dono lo trovi nel creatore, in " + GCUR.where,
    );
    giftClose();
    if (typeof openWelcome === "function") openWelcome(true);
    return;
  }
  S.me = Object.assign({}, S.me, { [GCUR.k]: GCUR.v });
  save();
  Object.keys(SPR).forEach((k) => {
    if (k.startsWith("me")) delete SPR[k];
  });
  if (typeof lobbyRefresh === "function") lobbyRefresh();
  toast(GCUR.name + " equipaggiato!");
  giftClose();
}
function giftClose() {
  if (GCUR) S.gifts[GCUR.id] = 1;
  save();
  $("#giftOv").classList.remove("on", "opening", "opened");
  GCUR = null;
}
$("#gOpen").onclick = giftOpen;
$("#gEquip").onclick = giftEquip;
$("#gClose").onclick = () => {
  SFX.click();
  const w = GCUR ? GCUR.where : "Extra";
  giftClose();
  toast("Il dono resta tuo: lo trovi nel creatore, in " + w);
};
setInterval(() => {
  try {
    giftCheck();
  } catch (e) {}
}, 1500);
setInterval(() => {
  if (S.refundMsg && typeof screen !== "undefined" && screen === "menu") {
    toast(
      "Campi rinnovati: ti abbiamo restituito " +
        S.refundMsg +
        " monete dei campi tolti",
    );
    delete S.refundMsg;
    save();
    if (typeof refreshWallets === "function") refreshWallets();
  }
}, 2000);
