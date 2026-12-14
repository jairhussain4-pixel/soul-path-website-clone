import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { BloqueioPlanoCompleto } from "@/components/app/BloqueioPlanoCompleto";
import { CONVERSAS } from "@/data/conversas";
import { encontroPorNumero } from "@/data/encontros";
import { AREAS, AVISO, ESCALA, PERGUNTAS } from "@/data/raiox";
import { useGaveta } from "@/lib/gaveta/context";
import { appHead } from "@/lib/gaveta/head";
import { useRaiox } from "@/lib/gaveta/raiox";

export const Route = createFileRoute("/app/raio-x")({
  ssr: false,
  head: appHead,
  component: AppRaiox,
});

function formatarDataHoraPtBr(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleDateString("pt-BR");
}

function textoFaixa(
  areaId: (typeof AREAS)[number]["id"],
  faixa: "perto" | "meio" | "longe" | null,
) {
  const area = AREAS.find((a) => a.id === areaId);
  if (!area || !faixa) return null;
  if (faixa === "perto") return area.textoPerto;
  if (faixa === "meio") return area.textoMeio;
  return area.textoLonge;
}

function conversaSugerida(nivel: 1 | 2 | 3) {
  return (
    CONVERSAS.find((c) => c.nivel === nivel && c.status === "completo") ??
    CONVERSAS.find((c) => c.nivel === nivel)
  );
}

function AppRaiox() {
  const { userId, plano } = useGaveta();
  const ehCompleto = plano === "completo";
  const { ultimo, carregando, salvar } = useRaiox(userId, ehCompleto);

  const [refazendo, setRefazendo] = useState(false);
  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState<Record<number, number | null>>({});
  const [erro, setErro] = useState<string | null>(null);

  if (!ehCompleto) {
    return <BloqueioPlanoCompleto titulo="Raio-X da Casa" />;
  }

  if (carregando) {
    return (
      <div className="gaveta-card">
        <p className="gaveta-muted">Carregando seu Raio-X da Casa…</p>
      </div>
    );
  }

  const mostrarResultado = Boolean(ultimo) && !refazendo;

  if (mostrarResultado && ultimo) {
    const prioridades = [...ultimo.resultado]
      .filter((item): item is typeof item & { pct: number } => item.pct !== null)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 2);

    return (
      <div className="gaveta-stack">
        <div className="gaveta-crumb-row">
          <Link className="gaveta-link-btn" to="/app/mais">
            ← Voltar
          </Link>
          <span className="gaveta-badge">Bônus 2</span>
        </div>

        <header className="gaveta-card gaveta-stack-sm">
          <h1 className="gaveta-h1">Raio-X da Casa</h1>
          <p className="gaveta-muted">Último Raio-X: {formatarDataHoraPtBr(ultimo.criado_em)}</p>
          <p className="gaveta-muted">
            Barra maior = mais perto · Barra menor = vale começar por aqui.
          </p>
        </header>

        <section className="gaveta-card gaveta-stack-sm">
          <h2 className="gaveta-h2">Seu retrato desta semana</h2>
          {AREAS.map((area) => {
            const item = ultimo.resultado.find((r) => r.area === area.id);
            const pct = item?.pct ?? null;
            const resumo = textoFaixa(area.id, item?.faixa ?? null);

            return (
              <div className="gaveta-ciclo-row" key={area.id}>
                <div className="gaveta-ciclo-head">
                  <span>{area.nome}</span>
                  <span className="gaveta-muted">{pct === null ? "Não se aplica" : `${pct}%`}</span>
                </div>
                <div className="gaveta-bar-track">
                  <div className="gaveta-bar-fill" style={{ width: `${pct ?? 0}%` }} />
                </div>
                {resumo && <p className="gaveta-muted">{resumo}</p>}
              </div>
            );
          })}
        </section>

        {prioridades.length > 0 && (
          <section className="gaveta-stack">
            <h2 className="gaveta-h2">Por onde começar</h2>
            {prioridades.map((item) => {
              const area = AREAS.find((a) => a.id === item.area);
              if (!area) return null;
              const enc = encontroPorNumero(area.encontro);
              const conv = conversaSugerida(area.nivelConversa);

              return (
                <div className="gaveta-card gaveta-stack-sm" key={area.id}>
                  <div className="gaveta-row-between">
                    <span className="gaveta-badge">{area.nome}</span>
                    <span className="gaveta-muted">{item.pct}%</span>
                  </div>

                  <div>
                    <p className="gaveta-muted">Encontro sugerido</p>
                    <Link
                      className="gaveta-link-inline"
                      params={{ numero: String(area.encontro) }}
                      search={{ via: "raiox" }}
                      to="/app/encontro/$numero"
                    >
                      Encontro {area.encontro}
                      {enc ? `: ${enc.titulo}` : ""} →
                    </Link>
                  </div>

                  {conv && (
                    <div>
                      <p className="gaveta-muted">Conversa sugerida</p>
                      {conv.status === "pendente" ? (
                        <p className="gaveta-read-text">Conversa em preparação</p>
                      ) : (
                        <Link className="gaveta-link-inline" to="/app/conversas">
                          {conv.titulo} (Nível {conv.nivel}) →
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        <div className="gaveta-actions">
          <button
            className="gaveta-btn-sec"
            onClick={() => {
              setRespostas({});
              setIndice(0);
              setErro(null);
              setRefazendo(true);
            }}
            type="button"
          >
            Refazer
          </button>
        </div>

        <p className="gaveta-soft-note">{AVISO}</p>
      </div>
    );
  }

  const perguntaAtual = PERGUNTAS[indice];
  const areaAtual = perguntaAtual ? AREAS.find((a) => a.id === perguntaAtual.area) : undefined;
  const total = PERGUNTAS.length;

  const responder = async (valor: number | null) => {
    if (!perguntaAtual) return;
    const novas = { ...respostas, [perguntaAtual.id]: valor };
    setRespostas(novas);
    setErro(null);

    if (indice < total - 1) {
      setIndice((i) => i + 1);
      return;
    }

    try {
      await salvar.mutateAsync(novas);
      setRefazendo(false);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível salvar o Raio-X.");
    }
  };

  return (
    <div className="gaveta-stack">
      <div className="gaveta-crumb-row">
        <Link className="gaveta-link-btn" to="/app/mais">
          ← Voltar
        </Link>
        <span className="gaveta-badge">
          Pergunta {indice + 1} de {total}
        </span>
      </div>

      <div className="gaveta-bar-track">
        <div
          className="gaveta-bar-fill"
          style={{ width: `${Math.round(((indice + 1) / total) * 100)}%` }}
        />
      </div>

      {perguntaAtual && (
        <section className="gaveta-card gaveta-stack">
          {areaAtual && <p className="gaveta-section-kicker">{areaAtual.nome}</p>}
          <h1 className="gaveta-h1">{perguntaAtual.texto}</h1>

          <div className="gaveta-actions">
            {ESCALA.map((opcao) => (
              <button
                className="gaveta-btn-sec"
                disabled={salvar.isPending}
                key={opcao.valor}
                onClick={() => void responder(opcao.valor)}
                type="button"
              >
                {opcao.rotulo}
              </button>
            ))}

            <button
              className="gaveta-btn-ghost"
              disabled={salvar.isPending}
              onClick={() => void responder(null)}
              type="button"
            >
              Não se aplica
            </button>
          </div>

          {erro && <p className="gaveta-erro">{erro}</p>}

          {indice > 0 && (
            <button
              className="gaveta-link-btn"
              disabled={salvar.isPending}
              onClick={() => setIndice((i) => Math.max(0, i - 1))}
              type="button"
            >
              ← Pergunta anterior
            </button>
          )}
        </section>
      )}

      {ultimo && (
        <button className="gaveta-link-btn" onClick={() => setRefazendo(false)} type="button">
          Ver meu último resultado
        </button>
      )}

      <p className="gaveta-soft-note">{AVISO}</p>
    </div>
  );
}
