import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { getSupabase } from "@/lib/supabase";

export interface RegistroProgresso {
  numero: number;
  dia: string;
}

const chaveProgresso = (userId: string) => `gaveta:progresso:${userId}`;
const chavePendentes = (userId: string) => `gaveta:pendentes:${userId}`;

function lerListaLocal(chave: string): RegistroProgresso[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(chave);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RegistroProgresso =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as RegistroProgresso).numero === "number" &&
        typeof (item as RegistroProgresso).dia === "string",
    );
  } catch {
    return [];
  }
}

function salvarListaLocal(chave: string, lista: RegistroProgresso[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(chave, JSON.stringify(lista));
  } catch {
    // Ignora falha de localStorage
  }
}

function unirRegistros(a: RegistroProgresso[], b: RegistroProgresso[]): RegistroProgresso[] {
  const mapa = new Map<number, RegistroProgresso>();
  for (const r of [...a, ...b]) {
    if (!mapa.has(r.numero)) {
      mapa.set(r.numero, r);
    }
  }
  return Array.from(mapa.values()).sort((x, y) => x.numero - y.numero);
}

function traduzirErroProgresso(code?: string, message?: string): string {
  const msg = message ?? "";
  if (msg.includes("encontro_fora_do_plano")) {
    return "Este encontro faz parte do Plano Completo.";
  }
  if (msg.includes("encontro_fora_de_ordem")) {
    return "Conclua o encontro anterior antes de registrar este.";
  }
  if (msg.includes("dia_invalido")) {
    return "A data deste registro está fora do dia de hoje.";
  }
  if (code === "23505") {
    return "Este encontro já estava guardado.";
  }
  return "Não foi possível guardar agora. Ele ficou salvo no aparelho e será enviado quando a conexão voltar.";
}

function ehErroDeRegra(code?: string, message?: string): boolean {
  const msg = message ?? "";
  return (
    code === "23505" ||
    msg.includes("encontro_fora_do_plano") ||
    msg.includes("encontro_fora_de_ordem") ||
    msg.includes("dia_invalido")
  );
}

export async function sincronizarPendentes(userId: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const pendentes = lerListaLocal(chavePendentes(userId));
  if (pendentes.length === 0) return;

  const restantes: RegistroProgresso[] = [];
  for (const item of pendentes.sort((a, b) => a.numero - b.numero)) {
    const { error } = await supabase
      .from("progresso")
      .insert({ numero: item.numero, dia: item.dia });
    if (error && error.code !== "23505" && !ehErroDeRegra(error.code, error.message)) {
      restantes.push(item);
    }
  }
  salvarListaLocal(chavePendentes(userId), restantes);
}

async function buscarProgresso(userId: string): Promise<RegistroProgresso[]> {
  const local = lerListaLocal(chaveProgresso(userId));
  const pendentes = lerListaLocal(chavePendentes(userId));
  const supabase = getSupabase();
  if (!supabase) {
    return unirRegistros(local, pendentes);
  }

  await sincronizarPendentes(userId);
  const { data, error } = await supabase
    .from("progresso")
    .select("numero, dia")
    .order("numero", { ascending: true });

  if (error || !data) {
    return unirRegistros(local, pendentes);
  }

  const remoto = data.map((row) => ({
    numero: Number(row.numero),
    dia: String(row.dia),
  }));
  const pendentesRestantes = lerListaLocal(chavePendentes(userId));
  const combinado = unirRegistros(remoto, pendentesRestantes);
  salvarListaLocal(chaveProgresso(userId), combinado);
  return combinado;
}

export interface ResultadoGuardar {
  status: "salvo" | "ja-existia" | "pendente-offline";
  mensagem?: string;
}

export function useProgresso(userId: string | undefined) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["gaveta", "progresso", userId],
    enabled: Boolean(userId),
    queryFn: () => buscarProgresso(userId!),
    initialData: () => (userId ? lerListaLocal(chaveProgresso(userId)) : []),
  });

  useEffect(() => {
    if (!userId || typeof window === "undefined") return;
    const aoFicarOnline = () => {
      void sincronizarPendentes(userId).then(() =>
        queryClient.invalidateQueries({ queryKey: ["gaveta", "progresso", userId] }),
      );
    };
    window.addEventListener("online", aoFicarOnline);
    return () => window.removeEventListener("online", aoFicarOnline);
  }, [queryClient, userId]);

  const concluir = useMutation({
    mutationFn: async ({
      numero,
      dia,
    }: {
      numero: number;
      dia: string;
    }): Promise<ResultadoGuardar> => {
      if (!userId) {
        throw new Error("Sessão inválida.");
      }

      const atual = lerListaLocal(chaveProgresso(userId));
      const supabase = getSupabase();

      if (!supabase || (typeof navigator !== "undefined" && !navigator.onLine)) {
        const pendentes = unirRegistros(lerListaLocal(chavePendentes(userId)), [{ numero, dia }]);
        salvarListaLocal(chavePendentes(userId), pendentes);
        salvarListaLocal(chaveProgresso(userId), unirRegistros(atual, [{ numero, dia }]));
        return {
          status: "pendente-offline",
          mensagem: "Guardado no aparelho. Será sincronizado quando a conexão voltar.",
        };
      }

      const { error } = await supabase.from("progresso").insert({ numero, dia });
      if (error) {
        if (error.code === "23505") {
          salvarListaLocal(chaveProgresso(userId), unirRegistros(atual, [{ numero, dia }]));
          return { status: "ja-existia", mensagem: "Este encontro já estava guardado." };
        }
        if (ehErroDeRegra(error.code, error.message)) {
          throw new Error(traduzirErroProgresso(error.code, error.message));
        }
        const pendentes = unirRegistros(lerListaLocal(chavePendentes(userId)), [{ numero, dia }]);
        salvarListaLocal(chavePendentes(userId), pendentes);
        salvarListaLocal(chaveProgresso(userId), unirRegistros(atual, [{ numero, dia }]));
        return {
          status: "pendente-offline",
          mensagem: traduzirErroProgresso(error.code, error.message),
        };
      }

      salvarListaLocal(chaveProgresso(userId), unirRegistros(atual, [{ numero, dia }]));
      return { status: "salvo" };
    },
    onSuccess: () => {
      if (userId) {
        void queryClient.invalidateQueries({ queryKey: ["gaveta", "progresso", userId] });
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
