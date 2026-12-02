// Smash Duo · conferma pagamento PayPal (Supabase Edge Function)
// Riceve { orderID, pack } dal gioco, controlla con PayPal che l'ordine sia del giocatore e dell'importo giusto,
// lo incassa (capture) e registra le gemme in public.purchases. Le gemme le consegna poi claim_gems().
// Segreti richiesti: PAYPAL_CLIENT_ID, PAYPAL_SECRET (Live). Facoltativo: PAYPAL_API (default Live).
import { createClient } from "npm:@supabase/supabase-js@2";

const PACKS: Record<string, { gems: number; value: string }> = {
  "80": { gems: 80, value: "0.99" },
  "450": { gems: 450, value: "4.99" },
  "1000": { gems: 1000, value: "9.99" },
  "2200": { gems: 2200, value: "19.99" },
};
const API = Deno.env.get("PAYPAL_API") ?? "https://api-m.paypal.com";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const out = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function ppToken() {
  const id = Deno.env.get("PAYPAL_CLIENT_ID")!, sec = Deno.env.get("PAYPAL_SECRET")!;
  const r = await fetch(API + "/v1/oauth2/token", {
    method: "POST",
    headers: { Authorization: "Basic " + btoa(id + ":" + sec), "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  if (!r.ok) throw new Error("paypal auth " + r.status);
  return (await r.json()).access_token as string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return out("ok");
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const auth = req.headers.get("Authorization") ?? "";
    const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return out({ error: "not_signed_in" }, 401);

    const { orderID, pack } = await req.json();
    const P = PACKS[String(pack)];
    if (!P || typeof orderID !== "string" || !/^[A-Z0-9]{8,32}$/.test(orderID)) return out({ error: "bad_request" }, 400);

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: seen } = await admin.from("purchases").select("order_id").eq("order_id", orderID).maybeSingle();
    if (seen) return out({ ok: true, already: true });

    const tok = await ppToken();
    const H = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };
    const o = await (await fetch(API + "/v2/checkout/orders/" + orderID, { headers: H })).json();
    const pu = o?.purchase_units?.[0];
    if (!pu || pu.custom_id !== user.id || pu.amount?.currency_code !== "EUR" || pu.amount?.value !== P.value)
      return out({ error: "order_mismatch" }, 400);

    let status = o.status;
    if (status === "APPROVED") {
      const c = await (await fetch(API + "/v2/checkout/orders/" + orderID + "/capture", { method: "POST", headers: H })).json();
      status = c.status;
    }
    if (status !== "COMPLETED") return out({ error: "not_completed", status }, 402);

    const { error } = await admin.from("purchases").insert({ order_id: orderID, user_id: user.id, gems: P.gems, amount: P.value, currency: "EUR" });
    if (error && !String(error.message).includes("duplicate")) throw error;
    return out({ ok: true, gems: P.gems });
  } catch (e) {
    return out({ error: String((e as Error).message ?? e) }, 500);
  }
});
