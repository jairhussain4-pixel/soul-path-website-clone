import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { getSupabase } from "@/lib/supabase";

export interface EntradaDiario {
  dia: string;
  numero: number | null;
  texto: string;
  atualizado_em: string;
}

interface PendenciaDiario {
  acao: "upsert" | "delete";
  dia: string;
  numero: number | null;
  texto: string;
  atualizado_em: string;
}

const chaveDiario = (userId: string) => `gaveta:diario:${userId}`;
const chavePendentes = (userId: string) => `gaveta:diario-pendentes:${userId}`;

function lerLocal<T>(chave: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(chave);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function salvarLocal<T>(chave: string, lista: T[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(chave, JSON.stringify(lista));
  } catch {
    // Ignora falha de localStorage
  }
}

function aplicarPendencias(base: EntradaDiario[], pendentes: PendenciaDiario[]): EntradaDiario[] {
  const mapa = new Map<string, EntradaDiario>();
  for (const item of base) {
    mapa.set(item.dia, item);
  }
  for (const p of pendentes) {
    if (p.acao === "delete") {
      mapa.delete(p.dia);
    } else {
      mapa.set(p.dia, {
        dia: p.dia,
        numero: p.numero,
        texto: p.texto,
        atualizado_em: p.atualizado_em,
      });
    }
  }
  return Array.from(mapa.values()).sort((a, b) => b.dia.localeCompare(a.dia));
}

export async function sincronizarDiario(userId: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const pendentes = lerLocal<PendenciaDiario>(chavePendentes(userId));
  if (pendentes.length === 0) return;

  const restantes: PendenciaDiario[] = [];
  for (const p of pendentes) {
    if (p.acao === "delete") {
      const { error } = await supabase
        .from("diario")
        .delete()
        .eq("user_id", userId)
        .eq("dia", p.dia);
      if (error) restantes.push(p);
    } else {
      const { error } = await supabase.from("diario").upsert(
        {
          user_id: userId,
          dia: p.dia,
          numero: p.numero,
          texto: p.texto,
          atualizado_em: p.atualizado_em,
        },
        { onConflict: "user_id,dia" },
      );
      if (error) restantes.push(p);
    }
  }
  salvarLocal(chavePendentes(userId), restantes);
}

async function buscarDiario(userId: string): Promise<EntradaDiario[]> {
  const local = lerLocal<EntradaDiario>(chaveDiario(userId));
  const pendentes = lerLocal<PendenciaDiario>(chavePendentes(userId));
  const supabase = getSupabase();
  if (!supabase) {
    return aplicarPendencias(local, pendentes);
  }

  await sincronizarDiario(userId);
  const { data, error } = await supabase
    .from("diario")
    .select("dia, numero, texto, atualizado_em")
    .order("dia", { ascending: false });

  if (error || !data) {
    return aplicarPendencias(local, pendentes);
  }

  const remoto: EntradaDiario[] = data.map((row) => ({
    dia: String(row.dia),
    numero: typeof row.numero === "number" ? row.numero : null,
    texto: String(row.texto),
    atualizado_em: String(row.atualizado_em),
  }));
  const combinado = aplicarPendencias(remoto, lerLocal<PendenciaDiario>(chavePendentes(userId)));
  salvarLocal(chaveDiario(userId), combinado);
  return combinado;
}

export function useDiario(userId: string | undefined) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["gaveta", "diario", userId],
    enabled: Boolean(userId),
    queryFn: () => buscarDiario(userId!),
    initialData: () => (userId ? lerLocal<EntradaDiario>(chaveDiario(userId)) : []),
  });

  useEffect(() => {
    if (!userId || typeof window === "undefined") return;
    const aoFicarOnline = () => {
      void sincronizarDiario(userId).then(() =>
        queryClient.invalidateQueries({ queryKey: ["gaveta", "diario", userId] }),
      );
    };
    window.addEventListener("online", aoFicarOnline);
    return () => window.removeEventListener("online", aoFicarOnline);
  }, [queryClient, userId]);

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
      if (!userId) throw new Error("Sessão inválida.");
      const limpo = texto.trim().slice(0, 280);
      if (!limpo) throw new Error("Escreva uma frase antes de guardar.");
      const agora = new Date().toISOString();

      const atual = lerLocal<EntradaDiario>(chaveDiario(userId));
      const entrada: EntradaDiario = { dia, numero, texto: limpo, atualizado_em: agora };
      salvarLocal(chaveDiario(userId), aplicarPendencias(atual, [{ acao: "upsert", ...entrada }]));

      const supabase = getSupabase();
      if (!supabase || (typeof navigator !== "undefined" && !navigator.onLine)) {
        const pendentes = lerLocal<PendenciaDiario>(chavePendentes(userId)).filter(
          (p) => p.dia !== dia,
        );
        pendentes.push({ acao: "upsert", ...entrada });
        salvarLocal(chavePendentes(userId), pendentes);
        return;
      }

      const { error } = await supabase.from("diario").upsert(
        {
          user_id: userId,
          dia,
          numero,
          texto: limpo,
          atualizado_em: agora,
        },
        { onConflict: "user_id,dia" },
      );

      if (error) {
        const pendentes = lerLocal<PendenciaDiario>(chavePendentes(userId)).filter(
          (p) => p.dia !== dia,
        );
        pendentes.push({ acao: "upsert", ...entrada });
        salvarLocal(chavePendentes(userId), pendentes);
      }
    },
    onSuccess: () => {
      if (userId) {
        void queryClient.invalidateQueries({ queryKey: ["gaveta", "diario", userId] });
      }
    },
  });

  const apagar = useMutation({
    mutationFn: async (dia: string) => {
      if (!userId) throw new Error("Sessão inválida.");
      const atual = lerLocal<EntradaDiario>(chaveDiario(userId));
      salvarLocal(
        chaveDiario(userId),
        atual.filter((e) => e.dia !== dia),
      );

      const supabase = getSupabase();
      if (!supabase || (typeof navigator !== "undefined" && !navigator.onLine)) {
        const pendentes = lerLocal<PendenciaDiario>(chavePendentes(userId)).filter(
          (p) => p.dia !== dia,
        );
        pendentes.push({
          acao: "delete",
          dia,
          numero: null,
          texto: "",
          atualizado_em: new Date().toISOString(),
        });
        salvarLocal(chavePendentes(userId), pendentes);
        return;
      }

      const { error } = await supabase.from("diario").delete().eq("user_id", userId).eq("dia", dia);
      if (error) {
        const pendentes = lerLocal<PendenciaDiario>(chavePendentes(userId)).filter(
          (p) => p.dia !== dia,
        );
        pendentes.push({
          acao: "delete",
          dia,
          numero: null,
          texto: "",
          atualizado_em: new Date().toISOString(),
        });
        salvarLocal(chavePendentes(userId), pendentes);
      }
    },
    onSuccess: () => {
      if (userId) {
        void queryClient.invalidateQueries({ queryKey: ["gaveta", "diario", userId] });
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
