import { LEGAL_CONFIG } from "@/config/offer";

export const SITE_URL = "https://soul-path-page-weaver.lovable.app";

export function suporteEmail(): string | null {
  const email = LEGAL_CONFIG.emailSuporte.trim();
  if (!email || email.startsWith("[")) {
    return null;
  }
  return email;
}
