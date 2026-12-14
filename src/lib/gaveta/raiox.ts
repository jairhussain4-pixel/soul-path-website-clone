import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizarEmail } from "@/lib/gaveta/auth";
import { calcular, type AreaId } from "@/data/raiox";

export interface ResultadoRaioxItem {
  area: AreaId;
  pct: number | null;
  faixa: "perto" | "meio" | "longe" | null;
}

export interface RegistroRaiox {
  respostas: Record<number, number | null>;
  resultado: ResultadoRaioxItem[];
  criado_em: string;
}

const chaveRaiox = (email: string) => `gaveta:raiox:${normalizarEmail(email)}`;

function lerLocal(email: string): RegistroRaiox | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(chaveRaiox(email));
    return raw ? (JSON.parse(raw) as RegistroRaiox) : null;
  } catch {
    return null;
  }
}

function salvarLocal(email: string, registro: RegistroRaiox) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(chaveRaiox(email), JSON.stringify(registro));
  } catch {
    // Ignora falha de localStorage
  }
}

export function useRaiox(email: string | undefined) {
  const queryClient = useQueryClient();
  const chaveEmail = email ? normalizarEmail(email) : undefined;

  const query = useQuery({
    queryKey: ["gaveta", "raiox", chaveEmail],
    enabled: Boolean(chaveEmail),
    queryFn: () => Promise.resolve(chaveEmail ? lerLocal(chaveEmail) : null),
    initialData: () => (chaveEmail ? lerLocal(chaveEmail) : null),
  });

  const salvar = useMutation({
    mutationFn: async (respostas: Record<number, number | null>) => {
      if (!chaveEmail) {
        throw new Error("Entre com o seu e-mail para guardar o Raio-X.");
      }
      const resultado = calcular(respostas).map((r) => ({ ...r }));
      const registro: RegistroRaiox = {
        respostas,
        resultado,
        criado_em: new Date().toISOString(),
      };
      salvarLocal(chaveEmail, registro);
      return registro;
    },
    onSuccess: (registro) => {
      if (chaveEmail) {
        queryClient.setQueryData(["gaveta", "raiox", chaveEmail], registro);
      }
    },
  });

  return {
    ultimo: query.data ?? null,
    carregando: query.isLoading,
    salvar,
  };
}
