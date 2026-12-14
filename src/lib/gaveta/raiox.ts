import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { calcular, type AreaId } from "@/data/raiox";
import { getSupabase } from "@/lib/supabase";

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

const chaveRaiox = (userId: string) => `gaveta:raiox:${userId}`;

function lerLocal(userId: string): RegistroRaiox | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(chaveRaiox(userId));
    return raw ? (JSON.parse(raw) as RegistroRaiox) : null;
  } catch {
    return null;
  }
}

function salvarLocal(userId: string, registro: RegistroRaiox) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(chaveRaiox(userId), JSON.stringify(registro));
  } catch {
    // Ignora falha de localStorage
  }
}

async function buscarUltimoRaiox(userId: string): Promise<RegistroRaiox | null> {
  const local = lerLocal(userId);
  const supabase = getSupabase();
  if (!supabase) return local;

  const { data, error } = await supabase
    .from("raiox")
    .select("respostas, resultado, criado_em")
    .order("criado_em", { ascending: false })
    .limit(1);

  if (error || !data || data.length === 0) {
    return local;
  }

  const row = data[0];
  if (!row) return local;
  const registro: RegistroRaiox = {
    respostas: (row.respostas ?? {}) as Record<number, number | null>,
    resultado: (row.resultado ?? []) as ResultadoRaioxItem[],
    criado_em: String(row.criado_em),
  };
  salvarLocal(userId, registro);
  return registro;
}

export function useRaiox(userId: string | undefined, enabled: boolean) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["gaveta", "raiox", userId],
    enabled: Boolean(userId) && enabled,
    queryFn: () => buscarUltimoRaiox(userId!),
    initialData: () => (userId ? lerLocal(userId) : null),
  });

  const salvar = useMutation({
    mutationFn: async (respostas: Record<number, number | null>) => {
      if (!userId) throw new Error("Sessão inválida.");
      const resultado = calcular(respostas).map((r) => ({ ...r }));
      const registro: RegistroRaiox = {
        respostas,
        resultado,
        criado_em: new Date().toISOString(),
      };
      salvarLocal(userId, registro);

      const supabase = getSupabase();
      if (supabase && (typeof navigator === "undefined" || navigator.onLine)) {
        await supabase.from("raiox").insert({
          respostas,
          resultado,
        });
      }
      return registro;
    },
    onSuccess: (registro) => {
      if (userId) {
        queryClient.setQueryData(["gaveta", "raiox", userId], registro);
      }
    },
  });

  return {
    ultimo: query.data ?? null,
    carregando: query.isLoading,
    salvar,
  };
}
