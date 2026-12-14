import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizarEmail } from "@/lib/gaveta/auth";
import { TOTAL_ENCONTROS } from "@/lib/gaveta/desbloqueio";

export interface RegistroProgresso {
  numero: number;
  dia: string;
}

const chaveProgresso = (email: string) => `gaveta:progresso:${normalizarEmail(email)}`;

function lerListaLocal(email: string): RegistroProgresso[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(chaveProgresso(email));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const mapa = new Map<number, RegistroProgresso>();
    for (const item of parsed) {
      if (
        typeof item === "object" &&
        item !== null &&
        typeof (item as RegistroProgresso).numero === "number" &&
        typeof (item as RegistroProgresso).dia === "string"
      ) {
        const reg = item as RegistroProgresso;
        if (!mapa.has(reg.numero)) {
          mapa.set(reg.numero, reg);
        }
      }
    }
    return Array.from(mapa.values()).sort((a, b) => a.numero - b.numero);
  } catch {
    return [];
  }
}

function salvarListaLocal(email: string, lista: RegistroProgresso[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(chaveProgresso(email), JSON.stringify(lista));
  } catch {
    // Ignora falha de localStorage
  }
}

export interface ResultadoGuardar {
  status: "salvo" | "ja-existia";
  mensagem?: string;
}

export function useProgresso(email: string | undefined) {
  const queryClient = useQueryClient();
  const chaveEmail = email ? normalizarEmail(email) : undefined;

  const query = useQuery({
    queryKey: ["gaveta", "progresso", chaveEmail],
    enabled: Boolean(chaveEmail),
    queryFn: () => Promise.resolve(chaveEmail ? lerListaLocal(chaveEmail) : []),
    initialData: () => (chaveEmail ? lerListaLocal(chaveEmail) : []),
  });

  const concluir = useMutation({
    mutationFn: async ({
      numero,
      dia,
    }: {
      numero: number;
      dia: string;
    }): Promise<ResultadoGuardar> => {
      if (!chaveEmail) {
        throw new Error("Entre com o seu e-mail para guardar este encontro.");
      }

      const atual = lerListaLocal(chaveEmail);
      if (atual.some((r) => r.numero === numero)) {
        return { status: "ja-existia", mensagem: "Este encontro já estava guardado." };
      }

      if (atual.some((r) => r.dia === dia)) {
        throw new Error("Você já concluiu o encontro de hoje. O próximo abre amanhã.");
      }

      const feitos = atual.length ? Math.max(...atual.map((r) => r.numero)) : 0;
      if (numero !== feitos + 1 || numero < 1 || numero > TOTAL_ENCONTROS) {
        throw new Error("Conclua o encontro anterior antes de registrar este.");
      }

      const atualizado = [...atual, { numero, dia }].sort((a, b) => a.numero - b.numero);
      salvarListaLocal(chaveEmail, atualizado);
      return { status: "salvo" };
    },
    onSuccess: () => {
      if (chaveEmail) {
        const atualizado = lerListaLocal(chaveEmail);
        queryClient.setQueryData(["gaveta", "progresso", chaveEmail], atualizado);
      }
    },
  });

  const registros = query.data ?? [];
  return {
    registros,
    numeros: registros.map((r) => r.numero),
    dias: registros.map((r) => r.dia),
    carregando: query.isLoading,
    concluir,
  };
}
