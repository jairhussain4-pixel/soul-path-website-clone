import { createContext, useContext } from "react";

import type { Plano } from "@/lib/gaveta/desbloqueio";

export interface GavetaContextValue {
  userId: string;
  email: string;
  plano: Plano;
  sair: () => Promise<void>;
}

const GavetaContext = createContext<GavetaContextValue | null>(null);

export const GavetaProvider = GavetaContext.Provider;

export function useGaveta(): GavetaContextValue {
  const ctx = useContext(GavetaContext);
  if (!ctx) {
    throw new Error("useGaveta deve ser usado dentro do layout /app");
  }
  return ctx;
}
