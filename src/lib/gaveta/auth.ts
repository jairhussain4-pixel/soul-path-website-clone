import { useEffect, useState } from "react";

const EMAIL_STORAGE_KEY = "gaveta:email";
const AUTH_EVENT = "gaveta:auth";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizarEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function lerEmailSalvo(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const salvo = window.localStorage.getItem(EMAIL_STORAGE_KEY);
    if (!salvo) return null;
    const limpo = normalizarEmail(salvo);
    return EMAIL_REGEX.test(limpo) ? limpo : null;
  } catch {
    return null;
  }
}

export function entrarNaGaveta(rawEmail: string): string {
  const email = normalizarEmail(rawEmail);
  if (!EMAIL_REGEX.test(email)) {
    throw new Error("Digite um e-mail válido.");
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(EMAIL_STORAGE_KEY, email);
    } catch {
      throw new Error("Não foi possível guardar o seu e-mail neste aparelho.");
    }
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
  return email;
}

export function sairDaGaveta(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(EMAIL_STORAGE_KEY);
  } catch {
    // Ignora falha de localStorage
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function useSessao() {
  const [email, setEmail] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const atualizar = () => {
      setEmail(lerEmailSalvo());
      setCarregando(false);
    };
    atualizar();

    window.addEventListener(AUTH_EVENT, atualizar);
    window.addEventListener("storage", atualizar);
    return () => {
      window.removeEventListener(AUTH_EVENT, atualizar);
      window.removeEventListener("storage", atualizar);
    };
  }, []);

  return { email, carregando };
}
