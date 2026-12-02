/* ============ PEER-TO-PEER (WebRTC) ============
   Perché: con Supabase gratuito ogni messaggio "broadcast" conta 1 + 1 per ogni telefono che lo riceve, e il limite è
   100 messaggi al secondo per TUTTO il progetto. Una partita 2v2 con 4 giocatori veri ne usava più di 250 al secondo:
   Supabase scollegava tutti ("crash"). Ora, appena la partita parte, i telefoni si collegano direttamente tra loro
   (WebRTC DataChannel) e gli input passano da lì: gratis e più veloci. Supabase serve solo a presentarli (poche
   righe all'inizio). Se il collegamento diretto non riesce (alcune reti mobili lo bloccano), si resta su Supabase. */
const RTC_ICE = [
  { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
  { urls: "stun:stun.cloudflare.com:3478" },
];
var P2P = { peers: {} };
const p2pOk = () => typeof RTCPeerConnection !== "undefined" && !window.__noP2P;
function p2pReset() {
  for (const id in P2P.peers) p2pDrop(id);
  P2P.peers = {};
}
function p2pDrop(id) {
  const P = P2P.peers[id];
  if (!P) return;
  try {
    P.dc && P.dc.close();
  } catch (e) {}
  try {
    P.pc.close();
  } catch (e) {}
  delete P2P.peers[id];
}
/* chiamato quando cambia chi c'è (lobby o partita): chi ha l'id "più piccolo" chiama, l'altro risponde */
function p2pSync(ids) {
  if (!p2pOk()) return;
  for (const id of ids) {
    if (!id || id === myNetId) continue;
    const P = P2P.peers[id];
    if (P && !P.failed) continue;
    if (P && P.failed && (P.tries >= 2 || performance.now() - P.t0 < 4000))
      continue;
    if (myNetId < id) p2pCall(id, P ? P.tries + 1 : 1);
  }
  for (const id in P2P.peers) if (!ids.includes(id)) p2pDrop(id);
}
function p2pNew(id, tries = 1) {
  p2pDrop(id);
  const pc = new RTCPeerConnection({ iceServers: RTC_ICE });
  const P = { pc, dc: null, open: false, id, t0: performance.now(), tries };
  P2P.peers[id] = P;
  pc.onconnectionstatechange = () => {
    const s = pc.connectionState;
    if (s === "failed" || s === "closed" || s === "disconnected") {
      P.open = false;
      if (s !== "disconnected") P.failed = 1;
    }
  };
  pc.ondatachannel = (e) => p2pBind(P, e.channel);
  return P;
}
function p2pBind(P, dc) {
  P.dc = dc;
  dc.onopen = () => {
    P.open = true;
    P.failed = 0;
  };
  dc.onclose = () => {
    P.open = false;
  };
  dc.onmessage = (e) => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch (err) {
      return;
    }
    netRx(m, P.id);
  };
}
/* raccolgo tutti gli indirizzi possibili (max 1,8 s) e li mando in un solo messaggio: meno traffico su Supabase */
function p2pGather(pc) {
  return new Promise((res) => {
    if (pc.iceGatheringState === "complete") return res();
    const to = setTimeout(res, 1800);
    pc.addEventListener("icegatheringstatechange", () => {
      if (pc.iceGatheringState === "complete") {
        clearTimeout(to);
        res();
      }
    });
  });
}
async function p2pCall(id, tries) {
  const P = p2pNew(id, tries);
  try {
    p2pBind(P, P.pc.createDataChannel("sd", { ordered: true }));
    await P.pc.setLocalDescription(await P.pc.createOffer());
    await p2pGather(P.pc);
    if (P2P.peers[id] !== P) return;
    netSendCh({
      k: "rtc",
      to: id,
      d: { type: "offer", sdp: P.pc.localDescription.sdp },
    });
  } catch (e) {
    P.failed = 1;
  }
  setTimeout(() => {
    if (P2P.peers[id] === P && !P.open) P.failed = 1;
  }, 9000);
}
async function p2pRx(m) {
  if (m.to !== myNetId || !p2pOk() || !m.d) return;
  let P = P2P.peers[m.f];
  try {
    if (m.d.type === "offer") {
      P = p2pNew(m.f, P ? P.tries + 1 : 1);
      await P.pc.setRemoteDescription({ type: "offer", sdp: m.d.sdp });
      await P.pc.setLocalDescription(await P.pc.createAnswer());
      await p2pGather(P.pc);
      if (P2P.peers[m.f] !== P) return;
      netSendCh({
        k: "rtc",
        to: m.f,
        d: { type: "answer", sdp: P.pc.localDescription.sdp },
      });
    } else if (
      m.d.type === "answer" &&
      P &&
      P.pc.signalingState === "have-local-offer"
    )
      await P.pc.setRemoteDescription({ type: "answer", sdp: m.d.sdp });
  } catch (e) {
    if (P) P.failed = 1;
  }
}
function p2pSendTo(id, s) {
  const P = P2P.peers[id];
  if (!P || !P.open || !P.dc || P.dc.readyState !== "open") return false;
  try {
    P.dc.send(s);
    return true;
  } catch (e) {
    return false;
  }
}
const p2pOpen = (id) => {
  const P = P2P.peers[id];
  return !!(P && P.open);
};
/* quanti giocatori sono collegati in diretta (per l'icona nella striscia del ping) */
function p2pCount() {
  let n = 0;
  for (const id in P2P.peers) if (P2P.peers[id].open) n++;
  return n;
}
if (window.__smash && window.__smash.net)
  Object.assign(window.__smash.net, {
    p2p: () => p2pCount(),
    peers: () =>
      Object.keys(P2P.peers).map((id) => [
        id,
        P2P.peers[id].open,
        !!P2P.peers[id].failed,
      ]),
  });
