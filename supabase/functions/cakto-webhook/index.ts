// Edge Function: recebe o webhook da Cakto e liberta/revoga o acesso ao app.
// Deploy com a verificação de JWT DESLIGADA (a Cakto não envia JWT): --no-verify-jwt
import { createClient } from "npm:@supabase/supabase-js@2";
import { decidir, IDS_PADRAO, origemValida } from "./cakto.ts";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { erro: "metodo" });

  const secret = Deno.env.get("CAKTO_WEBHOOK_SECRET");
  if (!secret) return json(503, { erro: "CAKTO_WEBHOOK_SECRET nao configurado" });

  const corpo = new Uint8Array(await req.arrayBuffer());
  let payload: unknown;
  try {
    payload = JSON.parse(new TextDecoder().decode(corpo));
  } catch {
    return json(400, { erro: "json" });
  }

  const ok = await origemValida(
    secret,
    corpo,
    payload,
    req.headers.get("x-cakto-timestamp"),
    req.headers.get("x-cakto-signature"),
  );
  if (!ok) return json(401, { erro: "origem" });

  const ids = {
    basico: Deno.env.get("CAKTO_PRODUTO_BASICO_ID") ?? IDS_PADRAO.basico,
    completo: Deno.env.get("CAKTO_PRODUTO_COMPLETO_ID") ?? IDS_PADRAO.completo,
  };
  const acoes = decidir(payload, ids);
  if (acoes.length === 0) return json(200, { ok: true, acoes: 0 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  for (const a of acoes) {
    if (a.tipo === "conceder") {
      const { error } = await supabase.from("compradores").upsert(
        { cakto_order_id: a.orderId, email: a.email, plano: a.plano, nome: a.nome, status: "ativo", updated_at: new Date().toISOString() },
        { onConflict: "cakto_order_id" },
      );
      if (error) { console.error("upsert falhou", a.orderId, error.code); return json(500, { erro: "db" }); }
    } else {
      const { error } = await supabase
        .from("compradores")
        .update({ status: "revogado", updated_at: new Date().toISOString() })
        .eq("cakto_order_id", a.orderId);
      if (error) { console.error("revogar falhou", a.orderId, error.code); return json(500, { erro: "db" }); }
    }
  }
  return json(200, { ok: true, acoes: acoes.length });
});
