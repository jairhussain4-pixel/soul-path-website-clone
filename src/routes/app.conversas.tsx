import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { BloqueioPlanoCompleto } from "@/components/app/BloqueioPlanoCompleto";
import { CONVERSAS, NIVEIS } from "@/data/conversas";
import { useGaveta } from "@/lib/gaveta/context";
import { appHead } from "@/lib/gaveta/head";

export const Route = createFileRoute("/app/conversas")({
  ssr: false,
  head: appHead,
  component: AppConversas,
});

function AppConversas() {
  const { plano } = useGaveta();
  const [nivelAtivo, setNivelAtivo] = useState<1 | 2 | 3>(1);

  if (plano !== "completo") {
    return <BloqueioPlanoCompleto titulo="30 Conversas que Todo Homem Adia em Casa" />;
  }

  const infoNivel = NIVEIS.find((n) => n.nivel === nivelAtivo);
  const lista = CONVERSAS.filter((c) => c.nivel === nivelAtivo);

  return (
    <div className="gaveta-stack">
      <div className="gaveta-crumb-row">
        <Link className="gaveta-link-btn" to="/app/mais">
          ← Voltar
        </Link>
        <span className="gaveta-badge">Bônus 1</span>
      </div>

      <div>
        <h1 className="gaveta-h1">30 Conversas que Todo Homem Adia em Casa</h1>
        <p className="gaveta-muted">Roteiros simples em 3 níveis: Confessar, Consertar e Voltar.</p>
      </div>

      <div className="gaveta-tabs" role="tablist" aria-label="Níveis de conversa">
        {NIVEIS.map((nivel) => (
          <button
            aria-selected={nivelAtivo === nivel.nivel}
            className={nivelAtivo === nivel.nivel ? "gaveta-tab active" : "gaveta-tab"}
            key={nivel.nivel}
            onClick={() => setNivelAtivo(nivel.nivel)}
            role="tab"
            type="button"
          >
            {nivel.nome}
          </button>
        ))}
      </div>

      {infoNivel && (
        <p className="gaveta-muted">
          Nível {infoNivel.nivel} · {infoNivel.nome}: {infoNivel.descricao}
        </p>
      )}

      <div className="gaveta-stack">
        {lista.map((conv) => (
          <article className="gaveta-card gaveta-stack-sm" key={conv.numero}>
            <div className="gaveta-row-between">
              <span className="gaveta-badge">Conversa {conv.numero}</span>
              {conv.status === "pendente" && <span className="gaveta-muted">Em preparação</span>}
            </div>

            <h2 className="gaveta-h2">{conv.titulo}</h2>

            {conv.status === "pendente" ? (
              <p className="gaveta-muted">
                O roteiro desta conversa está em preparação e chega ao app em breve.
              </p>
            ) : (
              <>
                {conv.frase && (
                  <div className="gaveta-paper">
                    <p className="gaveta-paper-kicker">Leia em voz alta</p>
                    <p className="gaveta-paper-text">{conv.frase}</p>
                  </div>
                )}

                {conv.perguntas && conv.perguntas.length > 0 && (
                  <div>
                    <p className="gaveta-label">Perguntas</p>
                    <ol className="gaveta-list">
                      {conv.perguntas.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {conv.evitar && conv.evitar.length > 0 && (
                  <div>
                    <p className="gaveta-label">O que evitar</p>
                    <ul className="gaveta-list">
                      {conv.evitar.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
