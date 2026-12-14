// Edge Function: pede o código de acesso (OTP por e-mail) SÓ se o e-mail tiver uma compra ativa.
// Resposta é sempre a mesma (não revela se o e-mail comprou). Deploy com --no-verify-jwt.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { erro: "metodo" });

  let email = "";
  try {
    const b = await req.json();
    email = String(b?.email ?? "").trim().toLowerCase();
  } catch { /* ignora */ }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json(400, { erro: "email" });

  const url = Deno.env.get("SUPABASE_URL")!;
  const supabase = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data, error } = await supabase
    .from("compradores").select("cakto_order_id").eq("email", email).eq("status", "ativo").limit(1);
  if (error) { console.error("consulta falhou", error.code); return json(500, { erro: "db" }); }

  if (data && data.length > 0) {
    const r = await fetch(url + "/auth/v1/otp", {
      method: "POST",
      headers: { "content-type": "application/json", apikey: Deno.env.get("SUPABASE_ANON_KEY")! },
      body: JSON.stringify({ email, create_user: true }),
    });
    if (!r.ok) { console.error("otp falhou", r.status); return json(502, { erro: "otp" }); }
  }
  return json(200, { ok: true });
});
