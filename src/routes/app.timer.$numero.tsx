import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { encontroPorNumero } from "@/data/encontros";
import { useGaveta } from "@/lib/gaveta/context";
import { estadoHoje, hojeLocal } from "@/lib/gaveta/desbloqueio";
import { useDiario } from "@/lib/gaveta/diario";
import { appHead } from "@/lib/gaveta/head";
import { useProgresso } from "@/lib/gaveta/progresso";

export const Route = createFileRoute("/app/timer/$numero")({
  ssr: false,
  head: appHead,
  component: AppTimer,
});

const DURACAO_MS = 7 * 60 * 1000;

interface WakeLockRef {
  release: () => Promise<void>;
}

function etapaDoTimer(decorridoMs: number): string {
  if (decorridoMs < 3 * 60 * 1000) return "Abra a cena";
  if (decorridoMs < 6 * 60 * 1000) return "Fale e ore";
  return "Feche a gaveta";
}

function formatarMmSs(ms: number): string {
  const totalSeg = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}

function AppTimer() {
  const navigate = useNavigate();
  const { numero: rawNumero } = Route.useParams();
  const numero = Number(rawNumero);

  const { userId, plano } = useGaveta();
  const { numeros, dias, carregando, concluir } = useProgresso(userId);
  const { salvar: salvarDiario } = useDiario(userId);
  const hoje = hojeLocal();
  const estado = estadoHoje({ numeros, dias, hoje, plano });

  const enc = Number.isInteger(numero) ? encontroPorNumero(numero) : undefined;
  const validoHoje = estado.tipo === "disponivel" && estado.numero === numero && Boolean(enc);

  const [fase, setFase] = useState<"antes" | "rodando" | "concluido" | "diario">("antes");
  const [restanteMs, setRestanteMs] = useState<number>(DURACAO_MS);
  const [mostrarTexto, setMostrarTexto] = useState(false);
  const [confirmarParar, setConfirmarParar] = useState(false);
  const [wakeLockSuportado, setWakeLockSuportado] = useState(true);
  const [avisoSalvo, setAvisoSalvo] = useState<string | null>(null);
  const [erroSalvo, setErroSalvo] = useState<string | null>(null);
  const [textoDiario, setTextoDiario] = useState("");

  const endTimeRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockRef | null>(null);

  useEffect(() => {
    if (!carregando && !validoHoje && fase === "antes") {
      void navigate({ to: "/app", replace: true });
    }
  }, [carregando, fase, navigate, validoHoje]);

  const liberarWakeLock = () => {
    const wl = wakeLockRef.current;
    wakeLockRef.current = null;
    if (wl) {
      void wl.release().catch(() => {
        // Ignora erro ao liberar
      });
    }
  };

  const pedirWakeLock = async () => {
    const nav = navigator as unknown as {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockRef> };
    };
    if (!nav.wakeLock) {
      setWakeLockSuportado(false);
      return;
    }
    try {
      wakeLockRef.current = await nav.wakeLock.request("screen");
    } catch {
      setWakeLockSuportado(false);
    }
  };

  useEffect(() => {
    if (fase !== "rodando") return;

    const atualizar = () => {
      if (endTimeRef.current === null) return;
      const falta = Math.max(0, endTimeRef.current - Date.now());
      setRestanteMs(falta);
      if (falta <= 0) {
        liberarWakeLock();
        try {
          navigator.vibrate?.([200, 100, 200]);
        } catch {
          // Ignora se vibrate não estiver disponível
        }
        setFase("concluido");
      }
    };

    const intervalId = window.setInterval(atualizar, 250);
    const onVisibility = () => {
      atualizar();
      if (document.visibilityState === "visible") {
        void pedirWakeLock();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fase]);

  useEffect(() => {
    return () => liberarWakeLock();
  }, []);

  if (!enc) {
    return null;
  }

  const comecar = async () => {
    endTimeRef.current = Date.now() + DURACAO_MS;
    setRestanteMs(DURACAO_MS);
    setFase("rodando");
    await pedirWakeLock();
  };

  const guardarEncontro = async () => {
    setErroSalvo(null);
    try {
      const res = await concluir.mutateAsync({ numero: enc.numero, dia: hoje });
      if (res.mensagem) {
        setAvisoSalvo(res.mensagem);
      }
      setFase("diario");
    } catch (err) {
      setErroSalvo(err instanceof Error ? err.message : "Não foi possível guardar.");
    }
  };

  const guardarDiarioEVoltar = async (event: FormEvent) => {
    event.preventDefault();
    if (textoDiario.trim()) {
      await salvarDiario.mutateAsync({
        dia: hoje,
        numero: enc.numero,
        texto: textoDiario,
      });
    }
    void navigate({ to: "/app", replace: true });
  };

  const decorridoMs = DURACAO_MS - restanteMs;
  const progresso = Math.min(1, Math.max(0, decorridoMs / DURACAO_MS));
  const raio = 92;
  const circunferencia = 2 * Math.PI * raio;
  const offset = circunferencia * (1 - progresso);

  return (
    <div className="gaveta-timer-screen">
      {fase === "antes" && (
        <div className="gaveta-timer-card">
          <p className="gaveta-badge">Encontro {enc.numero}</p>
          <h1 className="gaveta-h1">{enc.titulo}</h1>
          <p className="gaveta-timer-tip">Apoie o celular na gaveta aberta, com o brilho baixo.</p>
          <button className="gaveta-btn-gold" onClick={comecar} type="button">
            Começar os 7 minutos
          </button>
          <button
            className="gaveta-link-btn"
            onClick={() => void navigate({ to: "/app" })}
            type="button"
          >
            Voltar
          </button>
        </div>
      )}

      {fase === "rodando" && (
        <div className="gaveta-timer-running">
          <p className="gaveta-timer-step">{etapaDoTimer(decorridoMs)}</p>

          <div className="gaveta-ring-wrap">
            <svg className="gaveta-ring" viewBox="0 0 220 220">
              <circle className="gaveta-ring-bg" cx="110" cy="110" r={raio} />
              <circle
                className="gaveta-ring-fg"
                cx="110"
                cy="110"
                r={raio}
                strokeDasharray={circunferencia}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="gaveta-ring-time">{formatarMmSs(restanteMs)}</div>
          </div>

          {!wakeLockSuportado && (
            <p className="gaveta-muted">Se a tela apagar, o tempo continua contando.</p>
          )}

          <button
            className="gaveta-btn-sec"
            onClick={() => setMostrarTexto((v) => !v)}
            type="button"
          >
            {mostrarTexto ? "Esconder o texto do encontro" : "Mostrar o texto do encontro"}
          </button>

          {mostrarTexto && (
            <div className="gaveta-timer-text">
              <h2 className="gaveta-h2">
                {enc.titulo} ({enc.ref})
              </h2>
              {enc.status === "pendente" ? (
                <p>
                  Leia a cena na Bíblia que você tem em casa ({enc.ref}) enquanto o tempo corre.
                </p>
              ) : (
                <>
                  {enc.cena?.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  {enc.perguntaSozinho && (
                    <p>
                      <strong>Sozinho:</strong> {enc.perguntaSozinho}
                    </p>
                  )}
                  {enc.perguntaADois && (
                    <p>
                      <strong>A dois:</strong> {enc.perguntaADois}
                    </p>
                  )}
                  {enc.oracao?.map((o, i) => (
                    <p key={`o-${i}`}>{o}</p>
                  ))}
                </>
              )}
            </div>
          )}

          {!confirmarParar ? (
            <button
              className="gaveta-link-btn"
              onClick={() => setConfirmarParar(true)}
              type="button"
            >
              Parar
            </button>
          ) : (
            <div className="gaveta-card gaveta-confirm-box">
              <p>Parar e voltar?</p>
              <div className="gaveta-btn-row">
                <button
                  className="gaveta-btn-sec"
                  onClick={() => {
                    liberarWakeLock();
                    void navigate({ to: "/app" });
                  }}
                  type="button"
                >
                  Sim, voltar
                </button>
                <button
                  className="gaveta-btn-gold"
                  onClick={() => setConfirmarParar(false)}
                  type="button"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {fase === "concluido" && (
        <div className="gaveta-timer-card">
          <p className="gaveta-done-badge">Encontro feito ✓</p>
          <h1 className="gaveta-h1">Agora feche a gaveta com calma.</h1>
          {erroSalvo && <p className="gaveta-erro">{erroSalvo}</p>}
          <button
            className="gaveta-btn-gold"
            disabled={concluir.isPending}
            onClick={guardarEncontro}
            type="button"
          >
            {concluir.isPending ? "Guardando…" : "Guardar este encontro"}
          </button>
        </div>
      )}

      {fase === "diario" && (
        <div className="gaveta-timer-card">
          {avisoSalvo && <p className="gaveta-info">{avisoSalvo}</p>}
          <h1 className="gaveta-h1">Uma linha para o Diário da Gaveta? (opcional)</h1>
          <form className="gaveta-form" onSubmit={guardarDiarioEVoltar}>
            <textarea
              className="gaveta-textarea"
              maxLength={280}
              onChange={(e) => setTextoDiario(e.target.value)}
              placeholder="O que ficou comigo hoje…"
              rows={3}
              value={textoDiario}
            />
            <p className="gaveta-counter">{textoDiario.length}/280</p>
            <button className="gaveta-btn-gold" disabled={salvarDiario.isPending} type="submit">
              {salvarDiario.isPending ? "Guardando…" : "Guardar e voltar"}
            </button>
            <button
              className="gaveta-btn-ghost"
              onClick={() => void navigate({ to: "/app", replace: true })}
              type="button"
            >
              Pular
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
