/* ============ RITRATTI VETTORIALI E CARTE ============
   Ritratto a mezzo busto disegnato in SVG (non in pixel) a partire dai dati del personaggio:
   pelle, capelli (taglio e colore), barba, fisico, maglia, dettagli e accessorio. Serve alle carte dei giocatori,
   alla schermata VS e alla schermata finale con lo Star Player. */
let SVGN = 0;
function charSVG(ch, skn) {
  if (!ch) return "";
  skn = skn || ch.skins[0];
  const u = "g" + ++SVGN,
    S0 = ch.skin || "#c98d5e",
    H0 = ch.hair || "#151515",
    sh = skn.shirt || "#2a7bff",
    tr = skn.trim || "#ffffff",
    ac = skn.acc || "none",
    aC = skn.accC || "#ffffff";
  const sd = (c, k) => shade(c, k),
    w = ch.b === "big" ? 8 : ch.b === "slim" ? -6 : 0;
  const body = `M${12 - w} 122 C${12 - w} 98 ${24 - w / 2} 85 40 81 L60 81 C${76 + w / 2} 85 ${88 + w} 98 ${88 + w} 122 Z`;
  let hairBack = "",
    hair = "",
    acc = "",
    beard = "";
  const cap = `M30 47 Q28 23 50 22 Q72 23 70 47 Q66 34 50 33 Q34 34 30 47Z`;
  switch (ch.hs) {
    case "buzz":
      hair = `<path d="M31 44 Q31 26 50 25 Q69 26 69 44 Q64 33 50 32 Q36 33 31 44Z" fill="${H0}" opacity=".9"/>`;
      break;
    case "fade":
      hair = `<path d="${cap}" fill="${H0}"/><path d="M30 47 Q29 38 33 33 L35 46Z M70 47 Q71 38 67 33 L65 46Z" fill="${H0}" opacity=".45"/>`;
      break;
    case "spiky":
      hair = `<path d="M30 44 L27 21 L37 30 L37 14 L45 26 L50 9 L55 26 L63 14 L63 30 L73 21 L70 44 Q66 33 50 32 Q34 33 30 44Z" fill="${H0}"/>`;
      break;
    case "mohawk":
      hair = `<path d="M31 44 Q31 27 50 26 Q69 27 69 44 Q64 33 50 32 Q36 33 31 44Z" fill="${H0}" opacity=".3"/><path d="M44 35 Q43 10 50 6 Q57 10 56 35Z" fill="${H0}"/>`;
      break;
    case "puffs":
      hairBack = `<circle cx="31" cy="25" r="11" fill="${H0}"/><circle cx="69" cy="25" r="11" fill="${H0}"/>`;
      hair = `<path d="${cap}" fill="${H0}"/>`;
      break;
    case "bob":
      hairBack = `<path d="M27 64 Q22 20 50 19 Q78 20 73 64 Z" fill="${H0}"/>`;
      hair = `<path d="M30 50 Q28 24 50 23 Q72 24 70 50 Q68 36 56 33 Q46 40 32 40 Q31 44 30 50Z" fill="${H0}"/>`;
      break;
    case "pony":
      hairBack = `<path d="M64 32 Q90 36 84 74 Q80 60 68 50Z" fill="${H0}"/>`;
      hair = `<path d="${cap}" fill="${H0}"/>`;
      break;
    case "braid":
      hairBack = [56, 64, 72, 80, 88, 96]
        .map(
          (y, i) =>
            `<ellipse cx="${70 + Math.min(i, 3)}" cy="${y}" rx="5" ry="4.6" fill="${i % 2 ? sd(H0, 0.12) : H0}"/>`,
        )
        .join("");
      hair = `<path d="${cap}" fill="${H0}"/>`;
      break;
    default:
      hair = `<path d="${cap}" fill="${H0}"/>`;
  }
  if (ch.beard)
    beard = `<path d="M31 52 Q32 74 50 76 Q68 74 69 52 Q66 66 58 66 Q50 63 42 66 Q34 66 31 52Z" fill="${H0}" opacity=".92"/>`;
  switch (ac) {
    case "band":
      acc = `<path d="M30 37 Q50 30 70 37 L70 42 Q50 35 30 42Z" fill="${aC}"/><path d="M30 37 Q50 30 70 37" stroke="#000" stroke-opacity=".18" fill="none"/>`;
      break;
    case "cap":
      acc = `<path d="M29 41 Q28 17 50 17 Q72 17 71 41Z" fill="${aC}"/><path d="M48 39 Q78 35 86 42 Q70 46 48 43Z" fill="${sd(aC, -0.18)}"/><circle cx="50" cy="18" r="2" fill="${sd(aC, -0.25)}"/>`;
      break;
    case "visor":
      acc = `<path d="M30 37 Q50 31 70 37 L70 41 Q50 35 30 41Z" fill="${aC}"/><path d="M40 38 Q50 32 82 39 Q70 45 42 42Z" fill="${sd(aC, -0.15)}" opacity=".95"/>`;
      break;
    case "shades":
      acc = `<rect x="34.5" y="45" width="13" height="8" rx="3.5" fill="#0d1018" stroke="${aC === "#141414" || aC === "#151515" || aC === "#111111" || aC === "#1b1b1b" ? "#2c3344" : aC}" stroke-width="1.4"/><rect x="52.5" y="45" width="13" height="8" rx="3.5" fill="#0d1018" stroke="${aC === "#141414" || aC === "#151515" || aC === "#111111" || aC === "#1b1b1b" ? "#2c3344" : aC}" stroke-width="1.4"/><path d="M47.5 48 H52.5" stroke="#2c3344" stroke-width="1.6"/><path d="M36.5 47 l4 0" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/><path d="M54.5 47 l4 0" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>`;
      break;
    case "halo":
      acc = `<ellipse cx="50" cy="11" rx="18" ry="5" fill="none" stroke="#ffe27a" stroke-width="3.2"/><ellipse cx="50" cy="11" rx="18" ry="5" fill="none" stroke="#fff6c8" stroke-width="1" opacity=".8"/>`;
      break;
    case "horns":
      acc = `<path d="M34 33 Q19 25 23 7 Q29 23 39 28Z" fill="${aC}" stroke="${sd(aC, -0.3)}" stroke-width="1"/><path d="M66 33 Q81 25 77 7 Q71 23 61 28Z" fill="${aC}" stroke="${sd(aC, -0.3)}" stroke-width="1"/>`;
      break;
    case "crown":
      acc = `<path d="M33 27 L33 12 L41 20 L50 7 L59 20 L67 12 L67 27Z" fill="#ffd54a" stroke="#a87a10" stroke-width="1.2"/><circle cx="50" cy="20" r="2.4" fill="#ff3d5a"/><circle cx="40" cy="23" r="1.6" fill="#4fd8ff"/><circle cx="60" cy="23" r="1.6" fill="#4fd8ff"/>`;
      break;
  }
  const shades = ac === "shades";
  return `<svg class="csvg" viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<radialGradient id="${u}s" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${sd(S0, 0.18)}"/><stop offset=".7" stop-color="${S0}"/><stop offset="1" stop-color="${sd(S0, -0.22)}"/></radialGradient>
<linearGradient id="${u}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sd(sh, 0.16)}"/><stop offset="1" stop-color="${sd(sh, -0.32)}"/></linearGradient></defs>
${hairBack}
<path d="${body}" fill="url(#${u}t)"/>
<path d="M${20 - w} 104 Q${24 - w} 92 ${33 - w / 2} 86" stroke="${tr}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/><path d="M${80 + w} 104 Q${76 + w} 92 ${67 + w / 2} 86" stroke="${tr}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/>
<rect x="43" y="62" width="14" height="22" rx="5" fill="${sd(S0, -0.14)}"/>
<path d="M40 81 L50 94 L60 81" stroke="${tr}" stroke-width="4" fill="none" stroke-linejoin="round"/>
<ellipse cx="31" cy="51" rx="4" ry="6" fill="${sd(S0, -0.08)}"/><ellipse cx="69" cy="51" rx="4" ry="6" fill="${sd(S0, -0.08)}"/>
<ellipse cx="50" cy="49" rx="19" ry="22" fill="url(#${u}s)"/>
${beard}
${shades ? "" : `<ellipse cx="42" cy="50" rx="3.8" ry="3.1" fill="#fff"/><ellipse cx="58" cy="50" rx="3.8" ry="3.1" fill="#fff"/><circle cx="42.6" cy="50.3" r="2.2" fill="#2a1b12"/><circle cx="58.6" cy="50.3" r="2.2" fill="#2a1b12"/><circle cx="43.3" cy="49.5" r=".7" fill="#fff"/><circle cx="59.3" cy="49.5" r=".7" fill="#fff"/>`}
<path d="M37 44.5 Q42 42 46.5 44.2 M53.5 44.2 Q58 42 63 44.5" stroke="${sd(H0, -0.05)}" stroke-width="2.3" fill="none" stroke-linecap="round"/>
<path d="M50 52 Q47.6 58 51 59.2" stroke="${sd(S0, -0.3)}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
<path d="M43.5 63.5 Q50 68.5 56.5 63.5" stroke="#6a2a22" stroke-width="2.1" fill="${ch.beard ? "none" : "#fff"}" fill-opacity=".9" stroke-linecap="round"/>
<ellipse cx="37" cy="58" rx="3.4" ry="2" fill="#ff7a7a" opacity=".18"/><ellipse cx="63" cy="58" rx="3.4" ry="2" fill="#ff7a7a" opacity=".18"/>
${hair}${acc}</svg>`;
}
/* personaggio in pixel 8-bit (lo stesso sprite del campo) nella sua posa, trasformato in immagine e tenuto in cache */
const SPURL = {};
function spriteURL(ch, skn, pose, fr = 0) {
  const k = ch.id + "|" + (skn && skn.id) + "|" + pose + "|" + fr;
  if (SPURL[k]) return SPURL[k];
  const c = document.createElement("canvas");
  drawPortrait(c, ch, skn, null, pose, fr);
  return (SPURL[k] = c.toDataURL());
}
/* carta del giocatore: cornice lucida per rarità, alone del colore della classe, personaggio in pixel nella sua posa, nome */
const rarK = (s) => (s && s.r === "s" ? "s" : s && s.r === "b" ? "b" : "g");
function cardHTML(ch, skn, o = {}) {
  if (!ch) return "";
  skn = skn || ch.skins[0];
  const cl = CLS[ch.cls] || CLS.versatile,
    esc = (s) =>
      String(s == null ? "" : s).replace(
        /[&<>"']/g,
        (c) => "&#" + c.charCodeAt(0) + ";",
      );
  const rk = o.team != null ? "t" + o.team : ch.me || o.me ? "me" : rarK(skn),
    name = o.name || ch.n.split(" ")[0];
  return `<div class="pc2 rr-${rk}${o.cls ? " " + o.cls : ""}" style="--cc:${cl.c}"><i class="pc2-glow"></i><i class="pc2-shine"></i>
 <span class="pc2-cls" style="background:${cl.c}">${cl.k}</span>${o.rating != null ? `<span class="pc2-rt"><b>${o.rating}</b><small>${rankImg(o.rating, 16, "xs")} ${esc(rankInfo(o.rating).label)}</small></span>` : ""}${o.tag ? `<span class="pc2-tag">${esc(o.tag)}</span>` : ""}
 <div class="pc2-art"><img class="pc2-px" src="${spriteURL(ch, skn, ...(o.pose ? [o.pose, 0] : sigOf(ch)))}" alt=""></div><div class="pc2-name"><b>${esc(name)}</b>${o.sub != null ? `<small>${esc(o.sub)}</small>` : ""}</div></div>`;
}
/* icona del ping: 4 tacche, colore in base ai millisecondi */
function pingIcon(ms) {
  const lv = ms == null ? 0 : ms < 90 ? 4 : ms < 160 ? 3 : ms < 260 ? 2 : 1,
    col = ["#5b6478", "#ff3d5a", "#ff8a1f", "#c6e83a", "#3ddc84"][lv];
  return `<span class="ping" title="Ping ${ms == null ? "?" : Math.round(ms) + " ms"}"><svg viewBox="0 0 14 12">${[0, 1, 2, 3].map((i) => `<rect x="${i * 3.6}" y="${9 - i * 3}" width="2.6" height="${3 + i * 3}" rx=".6" fill="${i < lv ? col : "#3a4254"}"/>`).join("")}</svg><small style="color:${col}">${ms == null ? "–" : Math.round(ms)}</small></span>`;
}
