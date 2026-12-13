// Configuração central da oferta 52 Encontros com Jesus para Homens.
// Preencha os placeholders antes de publicar em produção.

export const CHECKOUT_LINKS = {
  basico: "[LINK_CAKTO_BASICO]",
  completo: "[LINK_CAKTO_COMPLETO]",
} as const;

// Tracking preparado e DESLIGADO enquanto permanecer com valores placeholder.
export const META_PIXEL_ID = "[PIXEL_META_NOVO]";
export const UTMIFY_PIXEL_ID = "[UTMIFY_NOVO]";

export const LEGAL_CONFIG = {
  responsavel: "[NOME/CNPJ REAL DO RESPONSÁVEL]",
  emailSuporte: "[E-MAIL DE SUPORTE REAL]",
  prazoResposta: "[PRAZO REAL DE RESPOSTA]",
} as const;

export function isTrackingConfigured(id: string): boolean {
  const trimmed = id.trim();
  return trimmed.length > 0 && !trimmed.startsWith("[") && !trimmed.endsWith("]");
}

const FORWARDED_EXACT_KEYS = new Set(["fbclid", "src", "sck", "a"]);

/**
 * Repassa parâmetros de campanha (utm_*, fbclid, src, sck e a) para a URL
 * de destino sem validar nem alterar o link base configurado.
 */
export function buildCheckoutUrl(baseUrl: string, currentSearch: string): string {
  if (!currentSearch) return baseUrl;

  const incoming = new URLSearchParams(currentSearch);
  const forwarded = new URLSearchParams();

  incoming.forEach((value, key) => {
    if (key.startsWith("utm_") || FORWARDED_EXACT_KEYS.has(key)) {
      forwarded.append(key, value);
    }
  });

  const query = forwarded.toString();
  if (!query) return baseUrl;

  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}${query}`;
}
