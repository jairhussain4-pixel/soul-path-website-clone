import { createContext, useContext } from "react";

export interface GavetaContextValue {
  email: string;
  sair: () => void;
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
