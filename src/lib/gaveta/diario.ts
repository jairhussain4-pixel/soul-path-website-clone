import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizarEmail } from "@/lib/gaveta/auth";

export interface EntradaDiario {
  dia: string;
  numero: number | null;
  texto: string;
  atualizado_em: string;
}

const chaveDiario = (email: string) => `gaveta:diario:${normalizarEmail(email)}`;

function lerLocal(email: string): EntradaDiario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(chaveDiario(email));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return (parsed as EntradaDiario[])
      .filter((e) => typeof e?.dia === "string" && typeof e?.texto === "string")
      .sort((a, b) => b.dia.localeCompare(a.dia));
  } catch {
    return [];
  }
}

function salvarLocal(email: string, lista: EntradaDiario[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(chaveDiario(email), JSON.stringify(lista));
  } catch {
    // Ignora falha de localStorage
  }
}

export function useDiario(email: string | undefined) {
  const queryClient = useQueryClient();
  const chaveEmail = email ? normalizarEmail(email) : undefined;

  const query = useQuery({
    queryKey: ["gaveta", "diario", chaveEmail],
    enabled: Boolean(chaveEmail),
    queryFn: () => Promise.resolve(chaveEmail ? lerLocal(chaveEmail) : []),
    initialData: () => (chaveEmail ? lerLocal(chaveEmail) : []),
  });

  const salvar = useMutation({
    mutationFn: async ({
      dia,
      numero,
      texto,
    }: {
      dia: string;
      numero: number | null;
      texto: string;
    }) => {
      if (!chaveEmail) {
        throw new Error("Entre com o seu e-mail para guardar no diário.");
      }
      const limpo = texto.trim().slice(0, 280);
      if (!limpo) {
        throw new Error("Escreva uma frase antes de guardar.");
      }
      const atual = lerLocal(chaveEmail).filter((e) => e.dia !== dia);
      const entrada: EntradaDiario = {
        dia,
        numero,
        texto: limpo,
        atualizado_em: new Date().toISOString(),
      };
      const proximo = [entrada, ...atual].sort((a, b) => b.dia.localeCompare(a.dia));
      salvarLocal(chaveEmail, proximo);
      return proximo;
    },
    onSuccess: (proximo) => {
      if (chaveEmail) {
        queryClient.setQueryData(["gaveta", "diario", chaveEmail], proximo);
      }
    },
  });

  const apagar = useMutation({
    mutationFn: async (dia: string) => {
      if (!chaveEmail) {
        throw new Error("Entre com o seu e-mail para apagar esta linha.");
      }
      const proximo = lerLocal(chaveEmail).filter((e) => e.dia !== dia);
      salvarLocal(chaveEmail, proximo);
      return proximo;
    },
    onSuccess: (proximo) => {
      if (chaveEmail) {
        queryClient.setQueryData(["gaveta", "diario", chaveEmail], proximo);
      }
    },
  });

  return {
    entradas: query.data ?? [],
    carregando: query.isLoading,
    salvar,
    apagar,
  };
}
