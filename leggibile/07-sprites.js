/* ============ SPRITE PIXEL ============ */
const SPR = {};
const SW = 20,
  SH = 28;
/* completi (v1.7): j giacca, p pantaloni lunghi, sl maniche lunghe, sh scarpe, d dettagli sul busto */
const FITS = {
  tux: {
    j: "#16161c",
    p: "#16161c",
    sl: 1,
    sh: "#0b0b0f",
    d: (px, a, b, u) => {
      px(9, 11 + u, "#ffffff", 3, 4);
      px(10, 11 + u, "#e8e8ee", 1, 4);
      px(9, 11 + u, "#c41a2a", 3, 1);
      px(10, 12 + u, "#16161c");
      px(8, 12 + u, "#2a2a33", 1, 5);
      px(12, 12 + u, "#2a2a33", 1, 5);
    },
  },
  hawaii: {
    j: "#19b7a6",
    p: null,
    sl: 0,
    sh: null,
    d: (px, a, b, u) => {
      for (const [x, y, c] of [
        [a + 1, 12, "#ff5a7a"],
        [a + 4, 13, "#ffd400"],
        [a + 2, 15, "#ff5a7a"],
        [a + 4, 17, "#ffffff"],
        [a + 1, 17, "#ffd400"],
        [a + 3, 11, "#ffffff"],
      ])
        px(x, y + u, c);
      px(10, 11 + u, "#ffffff", 1, 1);
    },
  },
  track: {
    j: "#2a2f8a",
    p: "#2a2f8a",
    sl: 1,
    sh: "#ffffff",
    d: (px, a, b, u) => {
      px(a, 12 + u, "#ffffff", 1, 6);
      px(b, 12 + u, "#ffffff", 1, 6);
      px(10, 11 + u, "#d8dcff", 1, 7);
    },
  },
  ninja: {
    j: "#121218",
    p: "#121218",
    sl: 1,
    sh: "#121218",
    d: (px, a, b, u) => {
      px(a, 17 + u, "#d62a2a", b - a + 1, 1);
      px(b - 1, 18 + u, "#d62a2a", 1, 2);
    },
  },
  astro: {
    j: "#e9edf5",
    p: "#e9edf5",
    sl: 1,
    sh: "#9aa3b5",
    d: (px, a, b, u) => {
      px(9, 12 + u, "#3a7bd5", 3, 2);
      px(9, 14 + u, "#ff3d5a", 1, 1);
      px(11, 14 + u, "#3ddc84", 1, 1);
      px(a, 16 + u, "#9aa3b5", b - a + 1, 1);
    },
  },
  robe: {
    j: "#ffffff",
    p: "#f3f0ff",
    sl: 1,
    sh: "#e0b23a",
    d: (px, a, b, u) => {
      px(a, 17 + u, "#e0b23a", b - a + 1, 1);
      px(10, 11 + u, "#f6e7b8", 1, 6);
    },
  },
  pirate: {
    j: "#1d1d2b",
    p: "#3a2a1a",
    sl: 1,
    sh: "#2a1a0a",
    d: (px, a, b, u) => {
      px(a, 12 + u, "#ffffff", b - a + 1, 1);
      px(a, 14 + u, "#ffffff", b - a + 1, 1);
      px(a, 16 + u, "#ffffff", b - a + 1, 1);
      px(a, 17 + u, "#c41a2a", b - a + 1, 1);
      px(10, 17 + u, "#ffd400");
    },
  },
  king: {
    j: "#7a1fd6",
    p: "#7a1fd6",
    sl: 1,
    sh: "#ffd400",
    d: (px, a, b, u) => {
      px(a, 11 + u, "#ffffff", b - a + 1, 1);
      px(a, 12 + u, "#e8e8f0", 1, 7);
      px(b, 12 + u, "#e8e8f0", 1, 7);
      px(10, 13 + u, "#ffd400", 1, 4);
      px(9, 14 + u, "#ffd400", 3, 1);
    },
  },
  knight: {
    j: "#b9c2d0",
    p: "#8f98a8",
    sl: 1,
    sh: "#6a7282",
    d: (px, a, b, u) => {
      px(a + 1, 12 + u, "#e4e9f2", b - a - 1, 1);
      px(10, 13 + u, "#c41a2a", 1, 4);
      px(9, 14 + u, "#c41a2a", 3, 1);
      px(a, 17 + u, "#6a7282", b - a + 1, 1);
    },
  },
  hawaii: {
    j: "#1fa1ff",
    d: (px, a, b, u) => {
      const m = Math.round((a + b) / 2);
      px(a + 1, 12 + u, "#ffd400");
      px(b - 1, 14 + u, "#ff5a7a");
      px(a + 1, 16 + u, "#ffffff");
      px(b - 2, 12 + u, "#ff5a7a");
      px(a + 2, 17 + u, "#ffd400");
      px(b - 1, 17 + u, "#3ddc84");
      px(m, 11 + u, "#ffffff", 1, 8);
    },
  },
  lifeguard: {
    j: "#e8262b",
    p: "#e8262b",
    d: (px, a, b, u) => {
      const m = Math.round((a + b) / 2);
      px(m, 12 + u, "#ffffff", 1, 3);
      px(m - 1, 13 + u, "#ffffff", 3, 1);
    },
  },
  sunset: {
    j: "#ff7a1a",
    p: "#3a1f5c",
    d: (px, a, b, u) => {
      px(a, 11 + u, "#ffd400", b - a + 1, 2);
      px(a, 13 + u, "#ff7a1a", b - a + 1, 2);
      px(a, 15 + u, "#ff3fa4", b - a + 1, 2);
      px(a, 17 + u, "#7d3cff", b - a + 1, 2);
    },
  },
  surf: {
    j: "#101820",
    p: "#101820",
    sl: 1,
    sh: "#101820",
    d: (px, a, b, u) => {
      px(a, 13 + u, "#19c3ff", b - a + 1, 1);
      px(a, 15 + u, "#ff8a1f", b - a + 1, 1);
      px(b - 1, 11 + u, "#19c3ff", 1, 7);
    },
  },
  basket: {
    j: "#ff7a1a",
    p: null,
    sl: 0,
    sh: "#ffffff",
    d: (px, a, b, u) => {
      px(a, 11 + u, "#ffffff", b - a + 1, 1);
      px(a, 11 + u, "#ffffff", 1, 8);
      px(b, 11 + u, "#ffffff", 1, 8);
      px(9, 13 + u, "#ffffff", 1, 3);
      px(11, 13 + u, "#ffffff", 1, 3);
      px(10, 13 + u, "#ffffff");
    },
  },
  chef: {
    j: "#ffffff",
    p: "#26262e",
    sl: 1,
    sh: "#141418",
    d: (px, a, b, u) => {
      px(9, 12 + u, "#c9ced8");
      px(9, 14 + u, "#c9ced8");
      px(11, 12 + u, "#c9ced8");
      px(11, 14 + u, "#c9ced8");
      px(a, 17 + u, "#e63b2e", b - a + 1, 1);
    },
  },
  zombie: {
    j: "#5b6b3a",
    p: "#3a3f52",
    sl: 0,
    sh: "#2a2a2a",
    d: (px, a, b, u) => {
      px(a + 1, 13 + u, "#3a4524", 2, 2);
      px(b - 1, 16 + u, "#3a4524", 1, 2);
      px(10, 12 + u, "#8b1a1a");
      px(a, 18 + u, "#5b6b3a", 1, 1);
    },
  },
  gold: {
    j: "#e0b020",
    p: "#e0b020",
    sl: 1,
    sh: "#fff1a0",
    d: (px, a, b, u) => {
      px(a + 1, 12 + u, "#fff1a0", 1, 5);
      px(10, 11 + u, "#fff6c8", 1, 7);
      px(b - 1, 14 + u, "#b88a00", 1, 3);
    },
  },
  samurai: {
    j: "#8a1020",
    p: "#1a1a24",
    sl: 1,
    sh: "#1a1a24",
    d: (px, a, b, u) => {
      px(a, 12 + u, "#1a1a24", 1, 5);
      px(b, 12 + u, "#1a1a24", 1, 5);
      px(9, 11 + u, "#f3d9a0", 3, 1);
      px(10, 12 + u, "#f3d9a0", 1, 4);
      px(a, 17 + u, "#ffd400", b - a + 1, 1);
    },
  },
  cyber: {
    j: "#12122a",
    p: "#12122a",
    sl: 1,
    sh: "#2ff3ff",
    d: (px, a, b, u) => {
      px(a, 12 + u, "#ff3fa4", 1, 6);
      px(b, 12 + u, "#2ff3ff", 1, 6);
      px(9, 13 + u, "#2ff3ff", 3, 1);
      px(10, 15 + u, "#ff3fa4", 1, 1);
      px(a, 17 + u, "#2ff3ff", b - a + 1, 1);
    },
  },
  camo: {
    j: "#5a6b3a",
    p: "#5a6b3a",
    sl: 1,
    sh: "#2e2a1e",
    d: (px, a, b, u) => {
      for (const [x, y, c] of [
        [a + 1, 12, "#3a4524"],
        [a + 3, 14, "#8a7a4a"],
        [a + 2, 16, "#3a4524"],
        [a + 4, 12, "#8a7a4a"],
        [a + 4, 17, "#3a4524"],
      ])
        px(x, y + u, c, 1, 1);
    },
  },
  pajama: {
    j: "#9ad2ff",
    p: "#9ad2ff",
    sl: 1,
    sh: "#ffffff",
    d: (px, a, b, u) => {
      for (let y = 12; y < 19; y += 2) px(a, y + u, "#ffffff", b - a + 1, 1);
      px(10, 11 + u, "#ffffff", 1, 7);
    },
  },
  devil: {
    j: "#a51616",
    p: "#5c0a0a",
    sl: 0,
    sh: "#1a0505",
    d: (px, a, b, u) => {
      px(9, 12 + u, "#1a0505", 1, 1);
      px(11, 12 + u, "#1a0505", 1, 1);
      px(10, 14 + u, "#ff6a1a", 1, 2);
    },
  },
};
function sprite(ch, skn, pose, fr = 0, flip = false) {
  const key = ch.id + "|" + skn.id + "|" + pose + "|" + fr + "|" + flip;
  if (SPR[key]) return SPR[key];
  const cv2 = document.createElement("canvas");
  cv2.width = SW;
  cv2.height = SH;
  const c = cv2.getContext("2d", { willReadFrequently: true });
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
  const FIT = FITS[skn.fit] || null;
  const jk = FIT ? FIT.j : null,
    pants = FIT && FIT.p;
  const big = ch.b === "big",
    slim = ch.b === "slim";
  const u =
    pose === "bump"
      ? 1
      : pose === "sad"
        ? 1
        : pose === "idle" && fr === 1
          ? 1
          : 0;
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
  aB.forEach(([x, y], i) =>
    px(x, y, FIT && FIT.sl && i < aB.length - 1 ? shade(jk, -0.25) : dsk),
  );
  const shoe = FIT && FIT.sh;
  leg(back, pants ? shade(pants, -0.25) : dsk);
  px(shB[0], shB[1], shoe || "#bfc6d2", 3, 1);
  leg(front, pants || skin);
  px(shF[0], shF[1], shoe ? shade(shoe, 0.15) : "#f4f6fa", 3, 1);
  // pantaloncini e maglia
  const SHc = jk || sh,
    SOc = pants || shorts;
  px(tx0, 18 + u, SOc, tx1 - tx0 + 1, 3);
  px(tx0, 18 + u, shade(SOc, -0.2), 1, 3);
  px(tx0, 11 + u, SHc, tx1 - tx0 + 1, 8);
  px(tx0, 11 + u, shade(SHc, -0.22), 1, 8);
  if (FIT) FIT.d(px, tx0, tx1, u);
  else {
    px(tx1 - 1, 12 + u, trim, 1, 6);
    px(tx0 + 2, 11 + u, trim, 2, 1);
  }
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
    case "afro":
      H(6, hy - 3, 8, 3);
      H(5, hy - 1, 10, 2);
      H(5, hy + 1, 2, 3);
      H(13, hy + 1, 1, 2);
      px(7, hy - 3, shade(hair, 0.25), 3, 1);
      break;
    case "long":
      H(8, hy - 1, 4);
      H(7, hy, 6);
      H(7, hy + 1, 2);
      H(6, hy + 1, 1, 8);
      H(7, hy + 2, 1, 6);
      break;
    case "topknot":
      H(9, hy - 3, 2, 2);
      H(8, hy - 1, 4);
      H(7, hy, 6);
      H(7, hy + 1);
      H(7, hy + 2);
      break;
    case "curly":
      H(7, hy - 2, 1);
      H(9, hy - 2, 1);
      H(11, hy - 2, 1);
      H(6, hy - 1, 8);
      H(6, hy, 7);
      H(6, hy + 1, 2);
      H(6, hy + 2, 1, 2);
      px(8, hy - 1, shade(hair, 0.3), 1, 1);
      px(11, hy - 1, shade(hair, 0.3), 1, 1);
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
  if (A === "phones") {
    px(7, hy - 1, X, 6, 1);
    px(6, hy + 1, X, 1, 3);
    px(13, hy + 1, X, 1, 3);
    px(6, hy + 2, shade(X, -0.3), 1, 1);
  }
  if (A === "bandana") {
    px(7, hy, X, 6, 2);
    px(5, hy + 1, X, 2, 1);
    px(5, hy + 2, X, 1, 1);
  }
  if (A === "goggles") {
    px(7, hy + 2, "#2a2f3a", 6, 1);
    px(9, hy + 2, X, 2, 1);
    px(11, hy + 2, X, 2, 1);
  }
  if (A === "wings") {
    const w = "#ffffff",
      e = "#d6dcea";
    px(3, 11 + u, w, 3, 1);
    px(2, 12 + u, w, 4, 1);
    px(2, 13 + u, e, 3, 1);
    px(14, 11 + u, w, 3, 1);
    px(14, 12 + u, w, 4, 1);
    px(15, 13 + u, e, 3, 1);
  }
  if (A === "tail") {
    px(13, 19 + u, "#c41a1a", 1, 1);
    px(14, 20 + u, "#c41a1a", 1, 2);
    px(15, 22 + u, "#c41a1a", 1, 1);
    px(15, 21 + u, "#ff3d3d", 2, 1);
  }

  /* v2.0 accessori nuovi */
  if (A === "beanie") {
    px(7, hy - 1, X, 6, 2);
    px(7, hy, shade(X, -0.25), 6, 1);
    px(9, hy - 2, "#ffffff", 2, 1);
  }
  if (A === "party") {
    px(9, hy - 1, X, 3, 1);
    px(10, hy - 2, X, 2, 1);
    px(10, hy - 3, X, 1, 1);
    px(10, hy - 3, "#ffffff");
    px(9, hy - 1, "#ffd400");
  }
  if (A === "cowboy") {
    px(5, hy, X, 10, 1);
    px(8, hy - 2, X, 4, 2);
    px(8, hy - 1, shade(X, -0.35), 4, 1);
  }
  if (A === "tiara") {
    px(8, hy - 1, "#ffd400", 4, 1);
    px(9, hy - 2, "#ffd400");
    px(11, hy - 2, "#ffd400");
    px(10, hy - 2, "#ff3fa4");
  }
  if (A === "pirate") {
    px(7, hy + 1, "#141414", 6, 1);
    px(11, hy + 2, "#141414", 2, 1);
  }
  if (A === "mask") {
    px(7, hy + 2, X, 6, 1);
    px(6, hy + 2, X, 1, 2);
    px(11, hy + 2, "#ffffff");
  }
  if (A === "cat") {
    px(7, hy - 2, X, 2, 2);
    px(11, hy - 2, X, 2, 2);
    px(8, hy - 1, "#ff9ad5");
    px(11, hy - 1, "#ff9ad5");
  }
  if (A === "bunny") {
    px(8, hy - 4, X, 1, 4);
    px(11, hy - 4, X, 1, 4);
    px(8, hy - 3, "#ff9ad5", 1, 2);
    px(11, hy - 3, "#ff9ad5", 1, 2);
  }
  if (A === "viking") {
    px(7, hy - 1, "#8f98a8", 6, 2);
    px(9, hy - 1, "#c9d0dc", 2, 1);
    px(5, hy - 2, "#f1e7c8", 2, 1);
    px(5, hy - 3, "#f1e7c8");
    px(13, hy - 2, "#f1e7c8", 2, 1);
    px(14, hy - 3, "#f1e7c8");
  }
  if (A === "flame") {
    px(8, hy - 2, "#ff5a1f", 5, 2);
    px(9, hy - 3, "#ff8a1f", 3, 1);
    px(10, hy - 4, "#ffd400", 1, 1);
    px(9, hy - 2, "#ffd400", 2, 1);
    px(7, hy - 1, "#ff5a1f", 1, 1);
    px(12, hy - 3, "#ff5a1f");
  }
  if (A === "starhalo") {
    px(7, hy - 3, "#ffd400");
    px(9, hy - 4, "#fff3a0");
    px(10, hy - 3, "#ffd400");
    px(12, hy - 4, "#fff3a0");
    px(13, hy - 2, "#ffd400");
    px(6, hy - 1, "#ffd400");
  }
  if (A === "flower") {
    px(7, hy - 1, "#ff5a7a", 2, 2);
    px(8, hy - 1, "#ffd400");
    px(9, hy, "#3ddc84");
  }
  if (A === "cape") {
    const k = X,
      d = shade(X, -0.3);
    px(5, 11 + u, k, 2, 1);
    px(4, 12 + u, k, 2, 6);
    px(3, 15 + u, d, 1, 4);
    px(4, 18 + u, d, 2, 1);
    px(13, 11 + u, k, 1, 1);
  }
  if (A === "jetpack") {
    px(4, 12 + u, "#9aa3b5", 3, 5);
    px(4, 12 + u, "#c9d0dc", 1, 5);
    px(4, 17 + u, "#ff8a1f", 3, 1);
    px(5, 18 + u, "#ffd400", 1, 2);
    px(4, 19 + u, "#ff5a1f", 1, 1);
  }
  /* v2.1 Stagione 2 · Onda Tropicale */
  if (A === "straw") {
    px(5, hy, "#e8c35a", 10, 1);
    px(7, hy - 2, "#f0d27a", 6, 2);
    px(7, hy - 1, X, 6, 1);
    px(5, hy, "#c99a2e", 1, 1);
    px(14, hy, "#c99a2e", 1, 1);
  }
  if (A === "snorkel") {
    px(7, hy + 2, "#2fb8ff", 6, 1);
    px(10, hy + 2, "#d8f6ff", 2, 1);
    px(7, hy + 1, "#1a6fa8", 6, 1);
    px(6, hy - 1, "#ffd400", 1, 5);
    px(6, hy - 2, "#ff5a1f", 1, 1);
  }
  if (A === "flowercrown") {
    px(7, hy - 1, "#3ddc84", 6, 1);
    px(7, hy - 2, "#ff5a7a");
    px(9, hy - 2, "#ffd400");
    px(11, hy - 2, "#ff9ad5");
    px(12, hy - 1, "#ff5a7a");
  }
  if (A === "surfboard") {
    px(3, 9 + u, "#ffffff", 2, 12);
    px(3, 9 + u, X, 1, 12);
    px(3, 8 + u, "#ffffff", 1, 1);
    px(4, 14 + u, "#ff5a1f", 1, 2);
  }
  if (skn.chest === "lei") {
    px(8, 11 + u, "#ff5a7a");
    px(9, 12 + u, "#ffd400");
    px(10, 12 + u, "#ff5a7a");
    px(11, 12 + u, "#3ddc84");
    px(12, 11 + u, "#ffd400");
    px(10, 13 + u, "#ff9ad5");
  }
  if (skn.chest === "palm") {
    px(10, 13 + u, "#8a5a2b", 1, 4);
    px(8, 12 + u, "#3ddc84", 5, 1);
    px(9, 11 + u, "#2fae5c", 3, 1);
    px(8, 13 + u, "#2fae5c");
    px(12, 13 + u, "#2fae5c");
  }
  if (skn.chest === "wave") {
    px(8, 14 + u, "#2fb8ff", 5, 1);
    px(9, 13 + u, "#2fb8ff", 2, 1);
    px(10, 12 + u, "#d8f6ff");
    px(8, 15 + u, "#1a6fa8", 5, 1);
  }
  if (skn.chest === "cup") {
    px(9, 12 + u, "#dfe8ff", 3, 2);
    px(8, 12 + u, "#8f98a8");
    px(12, 12 + u, "#8f98a8");
    px(10, 14 + u, "#dfe8ff");
    px(9, 15 + u, "#8f98a8", 3, 1);
    px(10, 12 + u, "#ffd400");
  }
  if (skn.chest === "medal") {
    px(9, 11 + u, "#2f7bff", 1, 2);
    px(11, 11 + u, "#ff3d5a", 1, 2);
    px(9, 13 + u, "#ffd400", 3, 2);
    px(10, 13 + u, "#fff3a0");
  }
  if (skn.chest === "heart") {
    px(8, 13 + u, "#ff3d5a", 2, 1);
    px(11, 13 + u, "#ff3d5a", 2, 1);
    px(8, 14 + u, "#ff3d5a", 5, 1);
    px(9, 15 + u, "#ff3d5a", 3, 1);
    px(10, 16 + u, "#ff3d5a");
    px(8, 13 + u, "#ff9aa8");
  }
  if (skn.chest === "bolt") {
    px(10, 12 + u, "#ffd400", 2, 1);
    px(9, 13 + u, "#ffd400", 2, 1);
    px(9, 14 + u, "#ffd400", 3, 1);
    px(10, 15 + u, "#ffd400", 2, 1);
    px(10, 16 + u, "#ffd400");
  }
  if (skn.chest === "skull") {
    px(9, 12 + u, "#ffffff", 3, 2);
    px(9, 13 + u, "#141414");
    px(11, 13 + u, "#141414");
    px(10, 14 + u, "#ffffff", 1, 1);
    px(9, 15 + u, "#ffffff");
    px(11, 15 + u, "#ffffff");
  }
  if (skn.chest === "flamec") {
    px(10, 12 + u, "#ffd400");
    px(9, 13 + u, "#ff8a1f", 3, 1);
    px(9, 14 + u, "#ff5a1f", 3, 2);
    px(10, 14 + u, "#ffd400");
  }
  if (skn.chest === "crownc") {
    px(8, 13 + u, "#ffd400", 5, 2);
    px(8, 12 + u, "#ffd400");
    px(10, 12 + u, "#ffd400");
    px(12, 12 + u, "#ffd400");
    px(10, 13 + u, "#ff3d5a");
  }
  if (skn.chest === "diamond") {
    px(9, 12 + u, "#7fe7ff", 3, 1);
    px(8, 13 + u, "#2fb8ff", 5, 1);
    px(9, 14 + u, "#2fb8ff", 3, 1);
    px(10, 15 + u, "#2fb8ff");
    px(9, 12 + u, "#ffffff");
  }
  if (skn.chest === "yinyang") {
    px(9, 12 + u, "#ffffff", 3, 4);
    px(10, 12 + u, "#141414", 2, 2);
    px(9, 14 + u, "#141414", 1, 2);
    px(10, 13 + u, "#ffffff");
    px(10, 14 + u, "#141414");
  }
  if (skn.chest === "trophy") {
    px(9, 12 + u, "#ffd400", 3, 2);
    px(8, 12 + u, "#c98a00");
    px(12, 12 + u, "#c98a00");
    px(10, 14 + u, "#ffd400");
    px(9, 15 + u, "#c98a00", 3, 1);
    px(9, 12 + u, "#fff3a0");
  }
  if (skn.chest === "smile") {
    px(9, 12 + u, "#ffd400", 3, 4);
    px(9, 13 + u, "#141414");
    px(11, 13 + u, "#141414");
    px(9, 15 + u, "#141414", 3, 1);
  }
  if (skn.chest === "num1") {
    px(10, 12 + u, "#ffffff", 1, 4);
    px(9, 13 + u, "#ffffff");
    px(9, 16 + u, "#ffffff", 3, 1);
  }
  if (skn.chest === "star") {
    const g = "#ffd400",
      l = "#fff3a0",
      o = "#c98a00";
    px(10, 12 + u, l);
    px(8, 13 + u, g, 5, 1);
    px(10, 13 + u, l);
    px(9, 14 + u, g, 3, 1);
    px(11, 14 + u, o);
    px(9, 15 + u, g);
    px(11, 15 + u, o);
  }
  aF.forEach(([x, y], i) =>
    px(x, y, FIT && FIT.sl && i < aF.length - 1 ? jk : skin),
  );
  const hF = aF[aF.length - 1];
  if (hF) px(hF[0], hF[1], shade(skin, 0.12));
  // contorno
  const im = c.getImageData(0, 0, SW, SH),
    d = im.data,
    out = new Uint8ClampedArray(d);
  const op = (x, y) =>
    x >= 0 && y >= 0 && x < SW && y < SH && d[(y * SW + x) * 4 + 3] > 0;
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
    case "idle":
      return ["idle", idleFr(t, p.t * 2 + p.i)];
    default:
      return [p.pose, 0];
  }
}
/* respiro da fermo: ogni tanto il busto scende di un pixel (sfasato per ogni giocatore) */
const idleFr = (t, k) => Math.floor(t * 1.6 + k * 0.37) % 2;
/* mini-scena per carte e menu */
function drawPortrait(
  cvs,
  ch,
  skn,
  bg = null,
  pose = "idle",
  fr = 0,
  scale = 0,
) {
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
/* ---------- versione HD (doppia risoluzione) per la partita ----------
   Scale2x arrotonda i contorni senza perdere lo stile pixel; poi aggiungo dettagli che a 20×28 non ci stavano:
   occhio con riflesso, bocca, luce sui capelli e sulla maglia. */
const SPRHD = {},
  HDK = 2;
function scale2x(src) {
  const w = src.width,
    h = src.height,
    sc = src.getContext("2d").getImageData(0, 0, w, h),
    s = new Uint32Array(sc.data.buffer);
  const o = document.createElement("canvas");
  o.width = w * 2;
  o.height = h * 2;
  const oc = o.getContext("2d", { willReadFrequently: true }),
    oi = oc.createImageData(w * 2, h * 2),
    d = new Uint32Array(oi.data.buffer);
  const at = (x, y) =>
    s[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const E = s[y * w + x],
        B = at(x, y - 1),
        D = at(x - 1, y),
        F = at(x + 1, y),
        H = at(x, y + 1);
      let e0 = E,
        e1 = E,
        e2 = E,
        e3 = E;
      if (B !== H && D !== F) {
        e0 = D === B ? D : E;
        e1 = B === F ? F : E;
        e2 = D === H ? D : E;
        e3 = H === F ? F : E;
      }
      const i = y * 2 * w * 2 + x * 2;
      d[i] = e0;
      d[i + 1] = e1;
      d[i + w * 2] = e2;
      d[i + w * 2 + 1] = e3;
    }
  oc.putImageData(oi, 0, 0);
  return o;
}
function spriteHD(ch, skn, pose, fr = 0, flip = false) {
  const key = ch.id + "|" + skn.id + "|" + pose + "|" + fr + "|" + flip;
  if (SPRHD[key]) return SPRHD[key];
  const o = scale2x(sprite(ch, skn, pose, fr, false)),
    c = o.getContext("2d", { willReadFrequently: true });
  const u =
      pose === "bump" || pose === "sad" || (pose === "idle" && fr === 1)
        ? 1
        : 0,
    hy = 4 + u;
  const px = (x, y, col, w = 1, h = 1) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  // occhio: bianco + pupilla + riflesso
  px(21, hy * 2 + 3, "#f4f6fa", 2, 2);
  px(22, hy * 2 + 4, "#14141c", 2, 2);
  px(22, hy * 2 + 4, "#ffffff");
  // sopracciglio e bocca
  px(21, hy * 2 + 2, shade(ch.hair, -0.2), 3, 1);
  px(21, hy * 2 + 8, shade(ch.skin, -0.32), 3, 1);
  // luce sui capelli (prima riga di pixel del colore dei capelli)
  const im = c.getImageData(0, 0, o.width, o.height),
    dd = im.data,
    hr = parseInt(ch.hair.slice(1), 16),
    hR = (hr >> 16) & 255,
    hG = (hr >> 8) & 255,
    hB = hr & 255;
  for (let x = 0; x < o.width; x++)
    for (let y = 0; y < o.height * 0.4; y++) {
      const i = (y * o.width + x) * 4;
      if (dd[i + 3] && dd[i] === hR && dd[i + 1] === hG && dd[i + 2] === hB) {
        const up = ((y - 1) * o.width + x) * 4;
        if (y > 0 && dd[up + 3] && dd[up] === 16) continue;
        dd[i] = Math.min(255, hR + 60);
        dd[i + 1] = Math.min(255, hG + 60);
        dd[i + 2] = Math.min(255, hB + 60);
        break;
      }
    }
  c.putImageData(im, 0, 0);
  // riflesso sulla maglia
  const tx0 = ch.b === "big" ? 6 : 7;
  px(tx0 * 2 + 2, (11 + u) * 2 + 1, "rgba(255,255,255,.35)", 1, 10);
  if (flip) {
    const f = document.createElement("canvas");
    f.width = o.width;
    f.height = o.height;
    const fc = f.getContext("2d");
    fc.translate(o.width, 0);
    fc.scale(-1, 1);
    fc.drawImage(o, 0, 0);
    return (SPRHD[key] = f);
  }
  return (SPRHD[key] = o);
}
/* palla HD: spicchi gialli/bianchi/blu come una vera palla da beach volley, 8 fotogrammi di rotazione */
const BALLHD = [];
function ballFrame(k) {
  if (BALLHD[k]) return BALLHD[k];
  const R = 7,
    N = R * 2 + 3,
    o = document.createElement("canvas");
  o.width = N;
  o.height = N;
  const c = o.getContext("2d"),
    im = c.createImageData(N, N),
    d = im.data;
  const pal = [
      [255, 212, 0],
      [247, 248, 251],
      [47, 123, 255],
    ],
    cx = N / 2,
    cy = N / 2,
    rot = ((k / 8) * Math.PI * 2) / 3;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const dx = x + 0.5 - cx,
        dy = y + 0.5 - cy,
        r = Math.hypot(dx, dy),
        i = (y * N + x) * 4;
      if (r > R + 1) continue;
      let col;
      if (r > R - 0.2) col = [20, 20, 28];
      else {
        const a = Math.atan2(dy, dx) + rot + 0.9 * Math.sin((r / R) * Math.PI),
          t = ((a + Math.PI * 4) / ((Math.PI * 2) / 3)) % 3,
          b = Math.floor(t),
          fr = t - b;
        col = pal[b];
        if (fr < 0.08 || fr > 0.94) col = [58, 63, 82];
        const sh = (dx * 0.55 + dy * 0.8) / R;
        if (sh > 0.45) col = col.map((v) => (v * 0.76) | 0);
        else if (sh < -0.55 && r < R - 1.5)
          col = col.map((v) => Math.min(255, (v * 1.08 + 18) | 0));
      }
      d[i] = col[0];
      d[i + 1] = col[1];
      d[i + 2] = col[2];
      d[i + 3] = 255;
    }
  c.putImageData(im, 0, 0);
  c.fillStyle = "#fff";
  c.fillRect(Math.round(cx - 3), Math.round(cy - 4), 2, 1);
  c.fillRect(Math.round(cx - 4), Math.round(cy - 3), 1, 1);
  return (BALLHD[k] = o);
}
