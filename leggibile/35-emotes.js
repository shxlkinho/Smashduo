/* ============ EMOTE ============
   Animazioni del personaggio nella lobby, fatte con le pose esistenti (idle, set, flex, cheer…) più spostamenti,
   rotazioni ed effetti. Ognuno parte con una emote gratis (Palleggio); le altre si comprano nel negozio.
   at(t): posa al tempo t (secondi). fx(c,t,cx,top,u): effetti sopra al personaggio (u = un pixel dello sprite). */
const EMOTES = [
  {
    id: "palleggio",
    n: "Palleggio",
    d: "Palleggi di testa, senza far cadere la palla",
    price: 0,
    cur: "c",
    len: 3.2,
    at: (t) => {
      const ph = (t * 1.6) % 1;
      return {
        pose: ph < 0.18 ? "set" : "idle",
        fr: ph < 0.18 ? 0 : 1,
        dy: ph < 0.18 ? 1 : 0,
      };
    },
    fx: (c, t, cx, top, u) => {
      const ph = (t * 1.6) % 1,
        h = Math.sin(ph * Math.PI) * 9;
      emBall(c, cx + u, top - u * 1.5 - h * u, u);
    },
  },
  {
    id: "muscoli",
    n: "Muscoli",
    d: "Fa vedere chi comanda in spiaggia",
    price: 300,
    cur: "c",
    len: 2.6,
    at: (t) => ({ pose: "flex", fr: 0, dy: Math.floor(t * 4) % 2 }),
    fx: (c, t, cx, top, u) => {
      for (let i = 0; i < 4; i++) {
        const a = t * 3 + i * 1.6;
        if (Math.sin(t * 9 + i) > 0.2)
          emSpark(
            c,
            cx + Math.cos(a) * u * 12,
            top + u * 10 + Math.sin(a) * u * 8,
            u,
            "#ffd400",
          );
      }
    },
  },
  {
    id: "robot",
    n: "Robot",
    d: "Movimenti a scatti, bip bop",
    price: 400,
    cur: "c",
    len: 3.2,
    at: (t) => {
      const k = Math.floor(t * 3.5) % 6;
      return [
        { pose: "set", fr: 0 },
        { pose: "point", fr: 0 },
        { pose: "point", fr: 0, flip: 1 },
        { pose: "idle", fr: 0, dx: 1 },
        { pose: "bump", fr: 0 },
        { pose: "idle", fr: 0, dx: -1 },
      ][k];
    },
    fx: (c, t, cx, top, u) => {
      if (Math.floor(t * 3.5) % 2)
        emText(c, "BIP", cx + u * 10, top, u, "#7fe7ff");
      else emText(c, "BOP", cx - u * 12, top + u * 2, u, "#7fe7ff");
    },
  },
  {
    id: "fischio",
    n: "Fischietto",
    d: "Fischia a ritmo con la musica della lobby",
    price: 500,
    cur: "c",
    len: 3.4,
    at: (t) => ({
      pose: "point",
      fr: 0,
      rot: Math.sin(t * 5.4) * 0.07,
      dy: Math.round(Math.abs(Math.sin(t * 5.4)) * 1),
    }),
    fx: (c, t, cx, top, u) => {
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.9 + i / 3) % 1;
        c.globalAlpha = 1 - k;
        emNote(
          c,
          cx + u * 12 + Math.sin(k * 7 + i) * u * 3,
          top + u * 8 - k * u * 22,
          u,
          ["#ffffff", "#ffd400", "#3ddc84"][i],
        );
        c.globalAlpha = 1;
      }
    },
  },
  {
    id: "sabbia",
    n: "Ballo della sabbia",
    d: "Passo laterale, a destra e a sinistra",
    price: 600,
    cur: "c",
    len: 3.2,
    at: (t) => {
      const s = Math.floor(t * 2) % 2;
      return {
        pose: "run",
        fr: Math.floor(t * 8) % 3,
        flip: s,
        dx: Math.round(Math.sin(t * Math.PI * 2) * 3),
      };
    },
    fx: (c, t, cx, top, u) => {
      if (Math.floor(t * 8) % 3 === 0) {
        c.fillStyle = "rgba(255,240,200,.8)";
        c.fillRect(
          cx - u * 6 + Math.sin(t * 20) * u * 4,
          top + u * 27,
          u * 2,
          u,
        );
      }
    },
  },
  {
    id: "lacrime",
    n: "Ci sono rimasto male",
    d: "Per quando il muro avversario ti stampa",
    price: 200,
    cur: "c",
    len: 2.8,
    at: (t) => ({ pose: "sad", fr: 0, dy: Math.floor(t * 2) % 2 }),
    fx: (c, t, cx, top, u) => {
      for (let i = 0; i < 2; i++) {
        const k = (t * 1.4 + i * 0.5) % 1;
        c.fillStyle = "#7fd3ff";
        c.fillRect(cx + u * (2 + i * 2), top + u * (8 + k * 10), u, u * 2);
      }
    },
  },
  {
    id: "capriola",
    n: "Capriola",
    d: "Salto mortale all'indietro, atterraggio da 10",
    price: 30,
    cur: "g",
    len: 2.2,
    at: (t) => {
      const k = Math.min(1, t / 1.1);
      if (t < 1.1)
        return {
          pose: "jump",
          fr: 0,
          dy: -Math.round(Math.sin(k * Math.PI) * 16),
          rot: -k * Math.PI * 2,
        };
      return { pose: "cheer", fr: Math.floor(t * 6) % 2 };
    },
    fx: (c, t, cx, top, u) => {
      if (t > 1.1 && t < 1.6)
        for (let i = 0; i < 6; i++)
          emSpark(
            c,
            cx + (i - 2.5) * u * 5,
            top + u * 26 - Math.sin(i) * u * 3,
            u,
            "#ffffff",
          );
    },
  },
  {
    id: "muro",
    n: "Muro!",
    d: "Salta a muro e non passa nessuno",
    price: 40,
    cur: "g",
    len: 2.6,
    at: (t) => {
      const ph = (t * 1.3) % 1;
      return {
        pose: "set",
        fr: 0,
        dy: -Math.round(Math.sin(ph * Math.PI) * 10),
      };
    },
    fx: (c, t, cx, top, u) => {
      const ph = (t * 1.3) % 1;
      if (ph > 0.35 && ph < 0.7)
        emText(c, "MURO!", cx, top - u * 14, u, "#ff3d3d");
    },
  },
];
const EMM = {};
EMOTES.forEach((e) => (EMM[e.id] = e));
const emOwned = (id) =>
  EMM[id] && (EMM[id].price === 0 || (S.emotes || []).includes(id));
/* piccoli disegni per gli effetti (in unità sprite u) */
function emBall(c, x, y, u) {
  const r = Math.max(2, u * 1.7);
  c.fillStyle = "#14141c";
  c.beginPath();
  c.arc(x, y, r + u * 0.6, 0, TAU);
  c.fill();
  c.fillStyle = "#ffd400";
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
  c.fillStyle = "#2f7bff";
  c.beginPath();
  c.arc(x, y, r, 0, TAU * 0.33);
  c.lineTo(x, y);
  c.fill();
  c.fillStyle = "#fff";
  c.fillRect(x - r * 0.5, y - r * 0.6, u, u);
}
function emSpark(c, x, y, u, col) {
  c.fillStyle = col;
  c.fillRect(x, y - u, u, u * 3);
  c.fillRect(x - u, y, u * 3, u);
}
function emNote(c, x, y, u, col) {
  c.fillStyle = "#14141c";
  c.fillRect(x - u, y + u * 2, u * 3, u * 3);
  c.fillStyle = col;
  c.fillRect(x - u * 0.5, y + u * 2.5, u * 2, u * 2);
  c.fillRect(x + u, y - u * 2, u * 0.8, u * 5);
  c.fillRect(x + u, y - u * 2, u * 2.5, u * 0.9);
}
function emText(c, t, x, y, u, col) {
  c.save();
  c.font = `700 ${Math.round(u * 6)}px "Pixelify Sans",monospace`;
  c.textAlign = "center";
  c.fillStyle = "#000";
  c.fillText(t, x + u * 0.7, y + u * 0.7);
  c.fillStyle = col;
  c.fillText(t, x, y);
  c.restore();
}
/* disegna un personaggio con una posa animata: x = centro, foot = piedi, f = scala dello sprite HD (un pixel HD = f px) */
function drawFig(c, ch, sk, x, foot, f, a, face = 1) {
  a = a || { pose: "idle", fr: 0 };
  const flip = face < 0 !== !!a.flip;
  const s = spriteHD(ch, sk, a.pose, a.fr || 0, flip),
    u = 2 * f;
  const w = s.width * f,
    h = s.height * f;
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(
    Math.round(x + (a.dx || 0) * u),
    Math.round(foot + (a.dy || 0) * u),
  );
  if (a.rot) {
    c.translate(0, -h * 0.45);
    c.rotate(a.rot);
    c.translate(0, h * 0.45);
  }
  c.drawImage(s, -Math.round(w / 2), -h + u, w, h);
  c.restore();
  return { top: foot - h + u + (a.dy || 0) * u, u };
}
/* ruota delle emote: mostra quelle che hai e quelle da comprare */
function openEmotes() {
  const el = $("#emoteGrid");
  el.innerHTML = EMOTES.map((e) => {
    const own = emOwned(e.id);
    return `<button class="emo${own ? "" : " lock"}${S.emote === e.id ? " on" : ""}" data-em="${e.id}"><canvas class="px"></canvas><b>${e.n}</b><small>${own ? (e.price ? "Tua" : "Gratis") : (e.cur === "g" ? GEM : COIN) + e.price}</small></button>`;
  }).join("");
  el.querySelectorAll("[data-em]").forEach((b) => {
    const e = EMM[b.dataset.em],
      a = e.at(0.3),
      me = lobbyMe();
    drawPortrait(
      b.querySelector("canvas"),
      me.ch,
      me.sk,
      null,
      a.pose,
      a.fr || 0,
    );
    b.onclick = () => {
      SFX.click();
      if (!emOwned(e.id)) {
        $("#emoteOv").classList.remove("on");
        openShop("emote");
        return;
      }
      S.emote = e.id;
      save();
      $("#emoteOv").classList.remove("on");
      lobbyEmote(e.id);
    };
  });
  $("#emoteOv").classList.add("on");
}
$("#emoteClose").onclick = () => {
  SFX.click();
  $("#emoteOv").classList.remove("on");
};
$("#emoteOv").addEventListener("click", (e) => {
  if (e.target.id === "emoteOv") $("#emoteOv").classList.remove("on");
});
