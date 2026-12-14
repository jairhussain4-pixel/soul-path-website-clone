import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { CICLOS, ENCONTROS } from "@/data/encontros";
import { useGaveta } from "@/lib/gaveta/context";
import { cicloDe, estadoHoje, hojeLocal, limiteDoPlano } from "@/lib/gaveta/desbloqueio";
import { appHead } from "@/lib/gaveta/head";
import { useProgresso } from "@/lib/gaveta/progresso";

export const Route = createFileRoute("/app/encontros")({
  ssr: false,
  head: appHead,
  component: AppEncontros,
});

function AppEncontros() {
  const { userId, plano } = useGaveta();
  const { numeros, dias } = useProgresso(userId);
  const limite = limiteDoPlano(plano);
  const estado = estadoHoje({ numeros, dias, hoje: hojeLocal(), plano });
  const maxFeito = numeros.length ? Math.max(...numeros) : 0;
  const cicloAtual =
    estado.tipo === "disponivel" ? cicloDe(estado.numero) : cicloDe(Math.max(1, maxFeito));

  const [cicloAberto, setCicloAberto] = useState<number>(cicloAtual);

  return (
    <div className="gaveta-stack">
      <h1 className="gaveta-h1">Os 52 encontros</h1>

      {CICLOS.map((ciclo) => {
        const aberto = cicloAberto === ciclo.numero;
        const lista = ENCONTROS.filter((e) => e.ciclo === ciclo.numero);

        return (
          <section className="gaveta-card gaveta-acc" key={ciclo.numero}>
            <button
              aria-expanded={aberto}
              className="gaveta-acc-btn"
              onClick={() => setCicloAberto(aberto ? 0 : ciclo.numero)}
              type="button"
            >
              <span>
                Ciclo {ciclo.numero} · {ciclo.nome} ({ciclo.de} a {ciclo.ate})
              </span>
              <span aria-hidden="true" className="gaveta-gold">
                {aberto ? "−" : "+"}
              </span>
            </button>

            {aberto && (
              <ul className="gaveta-enc-list">
                {lista.map((enc) => {
                  const concluido = numeros.includes(enc.numero);
                  const foraDoPlano = enc.numero > limite;
                  const disponivelHoje =
                    estado.tipo === "disponivel" && estado.numero === enc.numero;
                  const liberado = !foraDoPlano && (concluido || disponivelHoje);

                  const conteudoLinha = (
                    <div className="gaveta-enc-row">
                      <div className="gaveta-enc-num">{enc.numero}</div>
                      <div className="gaveta-enc-info">
                        <div className="gaveta-enc-title">
                          {enc.titulo}
                          {enc.ciclo === 1 && enc.subtitulo ? ` — ${enc.subtitulo}` : ""}
                        </div>
                        <div className="gaveta-enc-ref">{enc.ref}</div>
                      </div>
                      <div className="gaveta-enc-state">
                        {concluido ? (
                          <span className="gaveta-state-done">✓</span>
                        ) : foraDoPlano ? (
                          <span className="gaveta-state-lock">🔒 Plano Completo</span>
                        ) : disponivelHoje ? (
                          <span className="gaveta-state-next">Hoje</span>
                        ) : (
                          <span className="gaveta-state-lock">🔒 abre depois do anterior</span>
                        )}
                      </div>
                    </div>
                  );

                  return (
                    <li className="gaveta-enc-item" key={enc.numero}>
                      {liberado ? (
                        <Link
                          className="gaveta-enc-link"
                          params={{ numero: String(enc.numero) }}
                          to="/app/encontro/$numero"
                        >
                          {conteudoLinha}
                        </Link>
                      ) : (
                        <div className="gaveta-enc-locked">{conteudoLinha}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
