import { LEGAL_CONFIG } from "@/config/offer";

export const SUPABASE_URL = "[SUPABASE_URL]";
export const SUPABASE_PUBLISHABLE_KEY = "[SUPABASE_PUBLISHABLE_KEY]";

export const CHECKOUT_COMPLETO_URL = "https://pay.cakto.com.br/nambdke";
export const SITE_URL = "https://soul-path-page-weaver.lovable.app";

export function suporteEmail(): string | null {
  const email = LEGAL_CONFIG.emailSuporte.trim();
  if (!email || email.startsWith("[")) {
    return null;
  }
  return email;
}

export function appConfigurado(): boolean {
  return (
    SUPABASE_URL.length > 0 &&
    SUPABASE_PUBLISHABLE_KEY.length > 0 &&
    !SUPABASE_URL.startsWith("[") &&
    !SUPABASE_PUBLISHABLE_KEY.startsWith("[")
  );
}
