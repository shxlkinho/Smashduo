/* ============ ONLINE (Supabase) ============
   Account ospite automatico, salvataggio cloud, rating Ranked calcolato dal server, classifica.
   Senza rete (o dove le chiamate sono bloccate) il gioco resta tutto offline in localStorage. */
const SB_URL = "https://kjrzwmhghvrbevpeeisx.supabase.co";
const SB_KEY = "sb_publishable_PA3HMP0lZamKciPDo8gW3Q_8kmJnTqZ";
var ON = { sb: null, user: null, prof: null, state: "off", err: "" };
function onSet(st, err = "") {
  ON.state = st;
  ON.err = err;
  if (screen === "profile") renderOnline();
}
async function onlineInit() {
  if (!window.supabase || !window.supabase.createClient) {
    onSet("off", "libreria non caricata");
    return;
  }
  try {
    ON.sb = window.supabase.createClient(SB_URL, SB_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
    onSet("conn");
    let {
      data: { session },
    } = await ON.sb.auth.getSession();
    if (!session) {
      const r = await ON.sb.auth.signInAnonymously();
      if (r.error) throw r.error;
      session = r.data.session;
    }
    ON.user = session.user;
    await pullSave();
    await refreshProfile();
    onSet("on");
    if (typeof acctChip === "function") acctChip();
    friendsInit().catch((e) => console.warn("amici", e));
    if (sessionStorage.getItem("sd_login")) {
      sessionStorage.removeItem("sd_login");
      if (!ON.user.is_anonymous)
        toast("Accesso fatto: i progressi sono salvati");
    }
  } catch (e) {
    ON.user = null;
    onSet("off", (e && e.message) || "offline");
  }
}
async function refreshProfile() {
  if (!ON.user) return;
  const { data, error } = await ON.sb
    .from("profiles")
    .select("*")
    .eq("id", ON.user.id)
    .single();
  if (error) throw error;
  ON.prof = data;
  if (data.matches > 0) {
    S.prof.rating = data.rating;
    save(true);
  }
  if (screen === "menu") menuInfo();
}
/* salvataggio cloud: vince il più recente (S._t = ultimo salvataggio locale) */
async function pullSave() {
  const { data, error } = await ON.sb
    .from("saves")
    .select("data")
    .eq("user_id", ON.user.id)
    .single();
  if (error) throw error;
  const rem = (data && data.data) || {};
  if (rem._t && rem._t > (S._t || 0)) {
    const keep = S._t;
    Object.keys(S).forEach((k) => delete S[k]);
    Object.assign(S, JSON.parse(JSON.stringify(DEF)), rem);
    if (!S._t) S._t = keep;
    save(true);
    refreshWallets();
    toast("Progressi caricati dal cloud");
  } else pushSave(0);
}
var _pushH = 0;
function pushSave(delay = 1500) {
  if (typeof ON === "undefined" || !ON || !ON.user) return;
  clearTimeout(_pushH);
  _pushH = setTimeout(async () => {
    const { error } = await ON.sb
      .from("saves")
      .update({ data: S, updated_at: new Date().toISOString() })
      .eq("user_id", ON.user.id);
    if (error) console.warn("cloud save", error.message);
  }, delay);
}
/* fine partita */
async function submitMatch(ev) {
  if (!ON.user) return null;
  const { data, error } = await ON.sb.rpc("submit_match", {
    p_mode: (ev.online ? "online" : ev.ranked ? "ranked" : "open") + ev.n,
    p_won: ev.win,
    p_score_me: ev.me,
    p_score_opp: ev.oppPts,
    p_aces: ev.aces,
    p_spikes: ev.spk,
    p_supers: ev.sup,
    p_seed: ev.seed >>> 0,
  });
  if (error) {
    console.warn("submit", error.message);
    return null;
  }
  ON.prof = data;
  S.prof.rating = data.rating;
  save();
  return data;
}
async function fetchBoard() {
  if (!ON.sb) return null;
  const { data, error } = await ON.sb.from("leaderboard").select("*");
  return error ? null : data;
}
async function setNick(n) {
  if (!ON.user) return "Sei offline";
  const { error } = await ON.sb
    .from("profiles")
    .update({ nickname: n })
    .eq("id", ON.user.id);
  if (error)
    return error.code === "23505"
      ? "Nome già preso"
      : "Da 3 a 16 caratteri: lettere, numeri o _";
  await refreshProfile();
  return null;
}
async function linkEmail(email) {
  if (!ON.user) return "Sei offline";
  const { error } = await ON.sb.auth.updateUser({ email });
  return error
    ? error.message
    : "Ti ho mandato una mail: confermala e i progressi restano tuoi anche su un altro telefono.";
}
/* UI nel profilo */
function renderOnline() {
  const el = $("#pOnline");
  if (!el) return;
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  if (ON.state !== "on") {
    el.innerHTML = `<div class="onl"><b>${ON.state === "conn" ? "Connessione…" : "Offline"}</b><small>${ON.state === "conn" ? "" : "I progressi restano salvati su questo telefono. Classifica e salvataggio cloud funzionano dalla versione online del gioco."}</small>${ON.state === "off" ? '<button class="btn sm" id="onRetry">Riprova</button>' : ""}</div>`;
    const rb = $("#onRetry");
    if (rb)
      rb.onclick = () => {
        SFX.click();
        onlineInit();
      };
    return;
  }
  const pr = ON.prof || {},
    guest = !ON.user.email;
  el.innerHTML = `<div class="onl"><b>Online · ${esc(pr.nickname || "")}</b><small>${guest ? "Account ospite: collega una mail per non perdere i progressi." : "Account: " + esc(ON.user.email)}</small><input id="onNick" maxlength="16" placeholder="Nuovo nome" autocomplete="off"><button class="btn sm" id="onNickB">Cambia nome</button>${guest ? '<input id="onMail" type="email" placeholder="La tua email" autocomplete="email"><button class="btn sm" id="onMailB">Collega</button>' : ""}<button class="btn sm" id="onBoard">Classifica</button></div>`;
  $("#onNickB").onclick = async () => {
    SFX.click();
    const v = $("#onNick").value.trim();
    if (!v) return;
    const e = await setNick(v);
    toast(e || "Nome aggiornato");
    renderOnline();
  };
  const mb = $("#onMailB");
  if (mb)
    mb.onclick = async () => {
      SFX.click();
      const v = $("#onMail").value.trim();
      if (!v) return;
      toast(await linkEmail(v));
    };
  $("#onBoard").onclick = () => {
    SFX.click();
    openBoard();
  };
}
async function openBoard() {
  const el = $("#boardBody");
  el.innerHTML = '<p class="bmsg">Carico la classifica…</p>';
  show("board");
  const rows = await fetchBoard();
  if (!rows) {
    el.innerHTML = '<p class="bmsg">Classifica non disponibile offline.</p>';
    return;
  }
  if (!rows.length) {
    el.innerHTML =
      '<p class="bmsg">Ancora nessuno in classifica: servono almeno 3 partite.</p>';
    return;
  }
  const me = ON.prof && ON.prof.nickname;
  el.innerHTML = rows
    .map((r) => {
      const lg = league(r.rating);
      const tx = document.createElement("span");
      tx.textContent = r.nickname;
      return `<div class="brow${r.nickname === me ? " me" : ""}"><b>${r.pos}</b><span class="bn">${tx.innerHTML}</span><span class="bl" style="color:${lg[2]}">${lg[1]}</span><span class="br">${r.rating}</span><small>${r.wins}/${r.matches} V</small></div>`;
    })
    .join("");
}
/* carico la libreria Supabase dalla CDN (versione fissata) e mi collego */
(function () {
  const sc = document.createElement("script");
  sc.src =
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js";
  sc.async = true;
  sc.onload = () => onlineInit();
  sc.onerror = () => onSet("off", "libreria non raggiungibile");
  document.head.appendChild(sc);
})();
dragScroll($("#boardBody"), "y");
dragScroll($("#pKpis"), "y");

/* accesso con Google / Apple. Da ospite provo a "collegare" l'account: stesso utente, non si perde niente.
   Se quell'account Google è già usato (es. su un altro telefono) entro direttamente in quello e tengo il salvataggio più recente. */
async function loginWith(provider) {
  if (!ON.sb) {
    toast("Online non disponibile adesso");
    return;
  }
  const redirectTo = location.origin + location.pathname;
  try {
    sessionStorage.setItem("sd_login", "1");
  } catch (e) {}
  let r = null;
  if (ON.user && ON.user.is_anonymous && ON.sb.auth.linkIdentity) {
    r = await ON.sb.auth.linkIdentity({ provider, options: { redirectTo } });
    if (!r.error) return;
  }
  r = await ON.sb.auth.signInWithOAuth({ provider, options: { redirectTo } });
  if (r.error) {
    const m = String(r.error.message || "");
    toast(
      /not enabled|unsupported provider|provider is not/i.test(m)
        ? provider === "apple"
          ? "Accesso con Apple in arrivo"
          : "Accesso con Google non ancora attivo"
        : "Accesso non riuscito: " + m,
    );
  }
}
async function logout() {
  if (!ON.sb) return;
  await ON.sb.auth.signOut();
  ON.user = null;
  ON.prof = null;
  $("#acctOv").classList.remove("on");
  toast("Sei uscito: ora giochi come ospite");
  await onlineInit();
  acctChip();
}
