/* ============ DONI: Developer Gift (stella sul petto) per i Game Tester ============ */
/* chi lo riceve: id dell'account Supabase oppure nome utente (i nomi sono unici sul server) */
const GIFT_DEV = {
  uids: [
    "e4ebcc75-ea7a-47da-8447-f5a8169b710a",
    "308b1f52-a4dd-49eb-9030-f8f6d1bcb031",
    "b3afa788-ab8d-4436-a9d9-21e2909347ca",
  ],
  nicks: ["christian0577", "samuel", "kefas_tidio"],
};
function giftDevOk() {
  if (ON.state !== "on" || !ON.user) return false;
  if (GIFT_DEV.uids.includes(ON.user.id)) return true;
  const n = ((ON.prof && ON.prof.nickname) || "").toLowerCase();
  return GIFT_DEV.nicks.includes(n);
}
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
function drawGift() {
  pxArt($("#gLid"), GIFT_LID, (k) => GIFT_COL[k]);
  pxArt($("#gBody"), GIFT_BODY, (k) => GIFT_COL[k]);
  pxArt($("#gStar"), GIFT_STAR, (k, x, y) =>
    (x === 6 && y < 5) || (x === 5 && y >= 1 && y <= 3)
      ? "#fff7c2"
      : x < 6
        ? "#ffe14d"
        : x > 6
          ? "#f0ad00"
          : "#ffd400",
  );
}
/* mostra il dono una volta, quando non c'è altro sopra (nome, benvenuto, creatore) */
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
  if (!giftDevOk()) return;
  if (!S.own["chest:star"]) {
    S.own["chest:star"] = 1;
    save();
  }
  if (S.gifts.dev || $("#giftOv").classList.contains("on") || giftBusy())
    return;
  giftOpenOv();
}
function giftOpenOv() {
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
      "<b>Developer Gift</b><span>Grazie per essere stato un <b>Game Tester</b> di Smash Duo! Le tue partite e i tuoi consigli hanno reso il gioco migliore. Questa stella da mettere sul petto è solo per chi l'ha aiutato a crescere.</span>";
    $("#gRow2").hidden = false;
    $("#gEquip").hidden = false;
    S.gifts.dev = 1;
    save();
  }, 1250);
}
function giftEquip() {
  SFX.coin();
  if (!S.me) {
    toast("Crea il tuo giocatore: la stella la trovi nel creatore, in Extra");
    giftClose();
    if (typeof openWelcome === "function") openWelcome(true);
    return;
  }
  S.me = Object.assign({}, S.me, { chest: "star" });
  save();
  Object.keys(SPR).forEach((k) => {
    if (k.startsWith("me")) delete SPR[k];
  });
  if (typeof lobbyRefresh === "function") lobbyRefresh();
  toast("Stella equipaggiata sul petto!");
  giftClose();
}
function giftClose() {
  S.gifts.dev = 1;
  save();
  $("#giftOv").classList.remove("on", "opening", "opened");
}
$("#gOpen").onclick = giftOpen;
$("#gEquip").onclick = giftEquip;
$("#gClose").onclick = () => {
  SFX.click();
  giftClose();
  toast("La stella resta tua: la trovi nel creatore, in Extra");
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
