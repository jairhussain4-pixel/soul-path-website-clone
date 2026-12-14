import type { Session } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { appConfigurado, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/config/app";
import type { Plano } from "@/lib/gaveta/desbloqueio";
import { getSupabase } from "@/lib/supabase";

const MAX_TENTATIVAS_POS_COMPRA = 8;
const INTERVALO_POS_COMPRA_MS = 3000;

export async function pedirCodigo(email: string): Promise<void> {
  if (!appConfigurado()) {
    throw new Error("App em configuração. Volte em alguns minutos.");
  }
  const limpo = email.trim().toLowerCase();
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/solicitar-codigo`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
        authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ email: limpo }),
    });
  } catch {
    throw new Error("Sem conexão. Tente de novo.");
  }
  if (!res.ok) {
    if (res.status === 400) {
      throw new Error("Digite um e-mail válido.");
    }
    throw new Error("Não foi possível enviar o código agora. Tente de novo.");
  }
}

export async function entrarComCodigo(email: string, token: string): Promise<Session> {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error("App em configuração. Volte em alguns minutos.");
  }
  const codigo = token.replace(/\D/g, "").trim();
  if (codigo.length < 6 || codigo.length > 8) {
    throw new Error("Código inválido ou expirado. Peça um novo código.");
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: codigo,
    type: "email",
  });
  if (error || !data.session) {
    throw new Error("Código inválido ou expirado. Peça um novo código.");
  }
  return data.session;
}

export async function buscarPlanoAtual(): Promise<Plano | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("plano_atual");
  if (error) {
    throw new Error("Não foi possível verificar a sua compra.");
  }
  return data === "basico" || data === "completo" ? data : null;
}

function limparCachesDoUsuario(userId?: string) {
  if (typeof window === "undefined") return;
  try {
    const prefixos = userId
      ? [
          `gaveta:progresso:${userId}`,
          `gaveta:pendentes:${userId}`,
          `gaveta:diario:${userId}`,
          `gaveta:diario-pendentes:${userId}`,
          `gaveta:raiox:${userId}`,
        ]
      : [
          "gaveta:progresso:",
          "gaveta:pendentes:",
          "gaveta:diario:",
          "gaveta:diario-pendentes:",
          "gaveta:raiox:",
        ];

    const chavesParaRemover: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && prefixos.some((p) => (userId ? k === p : k.startsWith(p)))) {
        chavesParaRemover.push(k);
      }
    }
    chavesParaRemover.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignora falha de localStorage
  }
}

export async function sairDaGaveta(userId?: string): Promise<void> {
  const supabase = getSupabase();
  if (supabase) {
    await supabase.auth.signOut();
  }
  limparCachesDoUsuario(userId);
}

export function useSessao() {
  const [session, setSession] = useState<Session | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setCarregando(false);
      return;
    }

    let ativo = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!ativo) return;
        setSession(data.session ?? null);
        setCarregando(false);
      })
      .catch(() => {
        if (!ativo) return;
        setSession(null);
        setCarregando(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!ativo) return;
      setSession(nextSession ?? null);
      setCarregando(false);
    });

    return () => {
      ativo = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { session, carregando };
}

export function usePlano(userId: string | undefined) {
  const queryClient = useQueryClient();
  const [tentativas, setTentativas] = useState(0);

  useEffect(() => {
    setTentativas(0);
  }, [userId]);

  const query = useQuery({
    queryKey: ["gaveta", "plano", userId],
    enabled: Boolean(userId) && appConfigurado(),
    queryFn: buscarPlanoAtual,
    staleTime: 60_000,
    retry: 1,
  });

  const confirmandoCompra =
    Boolean(userId) &&
    !query.isLoading &&
    !query.isError &&
    query.data === null &&
    tentativas < MAX_TENTATIVAS_POS_COMPRA;

  useEffect(() => {
    if (!confirmandoCompra || query.isFetching) return;
    const timer = window.setTimeout(() => {
      setTentativas((t) => t + 1);
      void queryClient.invalidateQueries({ queryKey: ["gaveta", "plano", userId] });
    }, INTERVALO_POS_COMPRA_MS);
    return () => window.clearTimeout(timer);
  }, [confirmandoCompra, query.isFetching, queryClient, userId]);

  const tentarNovamente = () => {
    setTentativas(0);
    void query.refetch();
  };

  return {
    plano: query.data ?? null,
    carregando: query.isLoading,
    confirmandoCompra,
    erro: query.isError,
    tentarNovamente,
  };
}
