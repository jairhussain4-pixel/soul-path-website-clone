// Funções puras do webhook Cakto (sem dependências, testáveis em Node e Deno).

export type Plano = "basico" | "completo";
export interface Ids { basico: string; completo: string }
export const IDS_PADRAO: Ids = {
  basico: "510940d9-051b-46ed-95c6-6a77e694d4ae",
  completo: "1cc61496-54a0-4b55-9e55-b5a7b3194bdc",
};
export type Acao =
  | { tipo: "conceder"; orderId: string; email: string; plano: Plano; nome: string | null }
  | { tipo: "revogar"; orderId: string };

const enc = new TextEncoder();

function hex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function igualConstante(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/** HMAC-SHA256 de "{timestamp}.{corpo cru}", cabeçalho "v1=<hex>" (pode vir "v1=...,v2=..."). */
export async function assinaturaValida(
  secret: string,
  corpo: Uint8Array,
  timestamp: string | null,
  assinatura: string | null,
  agoraMs: number = Date.now(),
  toleranciaSeg = 300,
): Promise<boolean> {
  if (!timestamp || !assinatura) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(agoraMs / 1000 - ts) > toleranciaSeg) return false;
  const prefixo = enc.encode(timestamp + ".");
  const msg = new Uint8Array(prefixo.length + corpo.length);
  msg.set(prefixo, 0);
  msg.set(corpo, prefixo.length);
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const esperado = "v1=" + hex(await crypto.subtle.sign("HMAC", key, msg));
  return assinatura.split(",").map((s) => s.trim()).some((s) => igualConstante(s, esperado));
}

/** Aceita a assinatura do cabeçalho OU o campo "secret" do corpo (ambos documentados pela Cakto). */
export async function origemValida(
  secret: string,
  corpo: Uint8Array,
  payload: unknown,
  timestamp: string | null,
  assinatura: string | null,
  agoraMs: number = Date.now(),
): Promise<boolean> {
  if (await assinaturaValida(secret, corpo, timestamp, assinatura, agoraMs)) return true;
  const s = (payload as { secret?: unknown } | null)?.secret;
  return typeof s === "string" && igualConstante(s, secret);
}

const EVENTOS_CONCEDER = new Set(["purchase_approved"]);
const EVENTOS_REVOGAR = new Set(["refund", "refunded", "chargeback", "chargedback"]);

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

/** Converte o payload da Cakto em ações. "data" pode ser objeto (V1) ou lista (V2). */
export function decidir(payload: unknown, ids: Ids = IDS_PADRAO): Acao[] {
  const p = payload as { event?: unknown; data?: unknown } | null;
  const evento = str(p?.event);
  if (!evento) return [];
  const itens = Array.isArray(p?.data) ? (p!.data as unknown[]) : p?.data ? [p!.data] : [];
  const acoes: Acao[] = [];
  for (const raw of itens) {
    const d = raw as Record<string, any> | null;
    const orderId = str(d?.id);
    if (!orderId) continue;
    if (EVENTOS_REVOGAR.has(evento)) {
      acoes.push({ tipo: "revogar", orderId });
      continue;
    }
    if (EVENTOS_CONCEDER.has(evento)) {
      if (d?.status && d.status !== "paid") continue;
      const produtoId = str(d?.product?.id);
      const plano: Plano | null = produtoId === ids.completo ? "completo" : produtoId === ids.basico ? "basico" : null;
      const email = str(d?.customer?.email)?.toLowerCase() ?? null;
      if (!plano || !email) continue; // order bumps/outros produtos: ignorar
      acoes.push({ tipo: "conceder", orderId, email, plano, nome: str(d?.customer?.name) });
    }
  }
  return acoes;
}
