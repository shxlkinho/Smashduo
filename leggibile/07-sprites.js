/* ============ SPRITE PIXEL ============ */
const SPR = {};
const SW = 20,
  SH = 28;
function sprite(ch, skn, pose, fr = 0, flip = false) {
  const key = ch.id + "|" + skn.id + "|" + pose + "|" + fr + "|" + flip;
  if (SPR[key]) return SPR[key];
  const cv2 = document.createElement("canvas");
  cv2.width = SW;
  cv2.height = SH;
  const c = cv2.getContext("2d");
  const px = (x, y, col, w = 1, h = 1) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  const skin = ch.skin,
    dsk = shade(skin, -0.25),
    hair = ch.hair,
    sh = skn.shirt,
    dsh = shade(sh, -0.22),
    shorts = skn.shorts,
    trim = skn.trim;
  const big = ch.b === "big",
    slim = ch.b === "slim";
  const u = pose === "bump" ? 1 : pose === "sad" ? 1 : 0;
  const air = pose === "jump" || pose === "spike" || pose === "knock";
  const tx0 = big ? 6 : 7,
    tx1 = slim ? 11 : 12;
  // gambe
  const leg = (pts, col) => pts.forEach(([x, y]) => px(x, y, col, 2, 1));
  let back = [],
    front = [],
    shB = [7, 27],
    shF = [11, 27];
  const straight = (x, y0, y1) => {
    const a = [];
    for (let y = y0; y <= y1; y++) a.push([x, y]);
    return a;
  };
  if (pose === "run" && fr !== 1) {
    const f = fr === 0 ? 1 : -1;
    front = [...straight(11, 20, 23), ...straight(11 + f, 24, 26)];
    back = [...straight(8, 20, 23), ...straight(8 - f, 24, 26)];
    shF = [11 + f, 27];
    shB = [8 - f - 1, 27];
  } else if (pose === "run") {
    front = straight(10, 20, 26);
    back = straight(9, 20, 26);
    shF = [10, 27];
    shB = [8, 27];
  } else if (air) {
    front = [...straight(11, 20, 22), [12, 23], [12, 24]];
    back = [...straight(8, 20, 23)];
    shF = [12, 25];
    shB = [7, 24];
  } else if (pose === "bump") {
    front = [
      [11, 21],
      [12, 22],
      [12, 23],
      [12, 24],
      [11, 25],
      [11, 26],
    ];
    back = [
      [8, 21],
      [8, 22],
      [7, 23],
      [7, 24],
      [8, 25],
      [8, 26],
    ];
    shF = [11, 27];
    shB = [7, 27];
  } else {
    front = straight(11, 20, 26);
    back = straight(8, 20, 26);
  }
  // braccia
  const sx0 = tx0 - 1,
    sx1 = tx1 + 1,
    sy = 12 + u;
  let aB = [],
    aF = [];
  const col = (x, y0, y1) => {
    const a = [];
    for (let y = y0; y <= y1; y++) a.push([x, y]);
    return a;
  };
  switch (pose) {
    case "run":
      if (fr === 1) {
        aB = col(sx0, sy, sy + 4);
        aF = col(sx1, sy, sy + 4);
      } else {
        const f = fr === 0 ? 1 : -1;
        aF = [
          [sx1, sy],
          [sx1 + f, sy + 1],
          [sx1 + f, sy + 2],
          [sx1 + 2 * f, sy + 3],
        ];
        aB = [
          [sx0, sy],
          [sx0 - f, sy + 1],
          [sx0 - f, sy + 2],
          [sx0 - 2 * f, sy + 3],
        ];
      }
      break;
    case "bump":
      aF = [
        [sx1, sy],
        [sx1 + 1, sy + 1],
        [sx1 + 2, sy + 2],
        [sx1 + 3, sy + 3],
        [sx1 + 3, sy + 4],
      ];
      aB = [
        [sx1 - 1, sy + 1],
        [sx1, sy + 2],
        [sx1 + 1, sy + 3],
        [sx1 + 2, sy + 4],
      ];
      break;
    case "set":
      aF = [...col(13, 2, 11)];
      aB = [...col(8, 2, 11)];
      break;
    case "jump":
      aF = [
        [13, 11],
        [13, 10],
        [13, 9],
        [14, 8],
        [14, 7],
        [14, 6],
        [15, 5],
        [15, 4],
      ];
      aB = [
        [6, 11],
        [6, 10],
        [6, 9],
        [5, 8],
        [5, 7],
        [5, 6],
        [4, 5],
        [4, 4],
      ];
      break;
    case "spike":
    case "serve":
      if (fr === 0) {
        aF = [
          [12, 11],
          [12, 10],
          [12, 9],
          [11, 8],
          [11, 7],
          [10, 6],
          [10, 5],
          [9, 4],
          [9, 3],
        ];
        aB = [
          [13, 11],
          [14, 10],
          [15, 9],
          [16, 8],
        ];
      } else {
        aF = [
          [13, 11],
          [14, 10],
          [15, 9],
          [16, 8],
          [17, 7],
          [18, 6],
        ];
        aB = [
          [sx0, sy],
          [sx0 - 1, sy + 2],
          [sx0 - 1, sy + 4],
        ];
      }
      break;
    case "cheer": {
      const o = fr ? 1 : 0;
      aF = [
        [13, 11],
        [13, 10],
        [14, 9],
        [14, 8],
        [15, 7],
        [15, 6],
        [16, 5 - o],
        [16, 4 - o],
      ];
      aB = [
        [6, 11],
        [6, 10],
        [5, 9],
        [5, 8],
        [4, 7],
        [4, 6],
        [3, 5 - o],
        [3, 4 - o],
      ];
      break;
    }
    case "flex":
      aF = [
        [13, 12],
        [14, 11],
        [14, 10],
        [14, 9],
        [13, 8],
      ];
      aB = [
        [6, 12],
        [5, 11],
        [5, 10],
        [5, 9],
        [6, 8],
      ];
      break;
    case "point":
      aF = [
        [13, 12],
        [14, 12],
        [15, 12],
        [16, 12],
        [17, 11],
      ];
      aB = col(sx0, sy, sy + 4);
      break;
    case "knock":
      aF = [
        [13, 11],
        [14, 10],
        [15, 11],
        [16, 10],
      ];
      aB = [
        [6, 11],
        [5, 10],
        [4, 11],
        [3, 10],
      ];
      break;
    default:
      aB = col(sx0, sy, sy + 4);
      aF = col(sx1, sy, sy + 4);
  }
  aB.forEach(([x, y]) => px(x, y, dsk));
  leg(back, dsk);
  px(shB[0], shB[1], "#bfc6d2", 3, 1);
  leg(front, skin);
  px(shF[0], shF[1], "#f4f6fa", 3, 1);
  // pantaloncini e maglia
  px(tx0, 18 + u, shorts, tx1 - tx0 + 1, 3);
  px(tx0, 18 + u, shade(shorts, -0.2), 1, 3);
  px(tx0, 11 + u, sh, tx1 - tx0 + 1, 8);
  px(tx0, 11 + u, dsh, 1, 8);
  px(tx1 - 1, 12 + u, trim, 1, 6);
  px(tx0 + 2, 11 + u, trim, 2, 1);
  // testa
  const hy = 4 + u;
  px(9, 10 + u, skin, 2, 1);
  px(7, hy, skin, 6, 6);
  px(7, hy + 5, "transparent");
  c.clearRect(7, hy + 5, 1, 1);
  c.clearRect(12, hy + 5, 1, 1);
  px(13, hy + 3, skin);
  px(7, hy + 3, dsk);
  px(11, hy + 2, "#14141c");
  const H = (x, y, w = 1, h = 1) => px(x, y, hair, w, h);
  switch (ch.hs) {
    case "buzz":
      H(7, hy, 6);
      H(7, hy + 1, 2);
      H(7, hy + 2);
      break;
    case "fade":
      H(8, hy - 1, 4);
      H(7, hy, 6);
      H(7, hy + 1);
      H(7, hy + 2);
      break;
    case "spiky":
      H(8, hy - 2);
      H(10, hy - 2);
      H(12, hy - 2);
      H(7, hy - 1, 6);
      H(7, hy, 6);
      H(7, hy + 1);
      H(7, hy + 2);
      break;
    case "pony":
      H(8, hy - 1, 4);
      H(7, hy, 6);
      H(7, hy + 1);
      H(7, hy + 2);
      H(5, hy + 1, 2, 2);
      H(5, hy + 3, 1, 2);
      break;
    case "braid":
      H(8, hy - 1, 4);
      H(7, hy, 6);
      H(7, hy + 1);
      H(7, hy + 2);
      H(6, hy + 2, 1, 7);
      break;
    case "puffs":
      H(6, hy - 2, 2, 2);
      H(11, hy - 2, 2, 2);
      H(7, hy - 1, 6);
      H(7, hy, 6);
      H(7, hy + 1);
      break;
    case "mohawk":
      px(7, hy, shade(hair, 0.35), 6, 1);
      H(9, hy - 3, 2, 4);
      break;
    case "bob":
      H(8, hy - 1, 4);
      H(7, hy, 6);
      H(7, hy + 1, 2);
      H(7, hy + 2, 1, 3);
      H(8, hy + 4);
      break;
  }
  if (ch.beard) {
    H(9, hy + 5, 3);
    H(12, hy + 4);
  }
  const A = skn.acc,
    X = skn.accC;
  if (A === "band" || A === "visor") px(7, hy + 1, X, 6, 1);
  if (A === "visor") px(13, hy + 1, X, 2, 1);
  if (A === "cap") {
    px(7, hy - 1, X, 6, 2);
    px(13, hy, X, 2, 1);
  }
  if (A === "shades") px(10, hy + 2, X, 3, 1);
  if (A === "crown") {
    px(7, hy - 1, X, 6, 1);
    px(7, hy - 2, X);
    px(9, hy - 2, X);
    px(12, hy - 2, X);
  }
  if (A === "horns") {
    px(6, hy - 2, X, 1, 2);
    px(13, hy - 2, X, 1, 2);
  }
  if (A === "halo") px(8, hy - 3, X, 4, 1);
  aF.forEach(([x, y]) => px(x, y, skin));
  const hF = aF[aF.length - 1];
  if (hF) px(hF[0], hF[1], shade(skin, 0.12));
  // contorno
  const im = c.getImageData(0, 0, SW, SH),
    d = im.data,
    out = new Uint8ClampedArray(d);
  const op = (x, y) => x >= 0 && y >= 0 && x < SW && y < SH && d[(y * SW + x) * 4 + 3] > 0;
  for (let y = 0; y < SH; y++)
    for (let x = 0; x < SW; x++) {
      if (op(x, y)) continue;
      if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) {
        const i = (y * SW + x) * 4;
        out[i] = 16;
        out[i + 1] = 16;
        out[i + 2] = 24;
        out[i + 3] = 255;
      }
    }
  im.data.set(out);
  c.putImageData(im, 0, 0);
  if (flip) {
    const f = document.createElement("canvas");
    f.width = SW;
    f.height = SH;
    const fc = f.getContext("2d");
    fc.translate(SW, 0);
    fc.scale(-1, 1);
    fc.drawImage(cv2, 0, 0);
    return (SPR[key] = f);
  }
  return (SPR[key] = cv2);
}
function poseFrame(p) {
  const t = GM.t;
  switch (p.pose) {
    case "run":
      return ["run", [0, 1, 2, 1][Math.floor(t * 10 + p.i * 2) % 4]];
    case "spike":
    case "serve":
      return [p.pose, p.poseT < 0.08 ? 0 : 1];
    case "cheer":
      return ["cheer", Math.floor(t * 6) % 2];
    default:
      return [p.pose, 0];
  }
}
/* mini-scena per carte e menu */
function drawPortrait(cvs, ch, skn, bg = null, pose = "idle", fr = 0, scale = 0) {
  const w = SW + 4,
    h = SH + 2;
  cvs.width = w;
  cvs.height = h;
  const c = cvs.getContext("2d");
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, w, h);
  if (bg) {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
  }
  c.fillStyle = "rgba(0,0,0,.25)";
  c.fillRect(6, h - 3, 12, 2);
  c.drawImage(sprite(ch, skn, pose, fr), 2, h - SH - 1);
}
