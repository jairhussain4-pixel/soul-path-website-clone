import { createFileRoute, Link } from "@tanstack/react-router";

import { InstallBanner } from "@/components/app/InstallBanner";
import { CHECKOUT_COMPLETO_URL } from "@/config/app";
import { CICLOS, encontroPorNumero } from "@/data/encontros";
import { useGaveta } from "@/lib/gaveta/context";
import { estadoHoje, hojeLocal, limiteDoPlano } from "@/lib/gaveta/desbloqueio";
import { appHead } from "@/lib/gaveta/head";
import { useProgresso } from "@/lib/gaveta/progresso";

export const Route = createFileRoute("/app/")({
  ssr: false,
  head: appHead,
  component: AppHoje,
});

function TituloEmOuro({ texto }: { texto: string }) {
  const palavras = texto.trim().split(/\s+/);
  if (palavras.length <= 1) {
    return <span className="gaveta-gold">{texto}</span>;
  }
  const ultima = palavras.pop();
  return (
    <>
      {palavras.join(" ")} <span className="gaveta-gold">{ultima}</span>
    </>
  );
}

function AppHoje() {
  const { userId, plano } = useGaveta();
  const { numeros, dias, carregando } = useProgresso(userId);
  const hoje = hojeLocal();
  const limite = limiteDoPlano(plano);
  const estado = estadoHoje({ numeros, dias, hoje, plano });

  if (carregando) {
    return (
      <div className="gaveta-card">
        <p className="gaveta-muted">Carregando o encontro desta noite…</p>
      </div>
    );
  }

  return (
    <div className="gaveta-stack">
      <p className="gaveta-section-kicker">O encontro desta noite</p>

      {estado.tipo === "disponivel" &&
        (() => {
          const enc = encontroPorNumero(estado.numero);
          const cicloInfo = enc ? CICLOS.find((c) => c.numero === enc.ciclo) : undefined;
          return (
            <div className="gaveta-card gaveta-hero-card">
              <div className="gaveta-meta-row">
                <span className="gaveta-badge">
                  Encontro {estado.numero} de {limite}
                </span>
                {cicloInfo && (
                  <span className="gaveta-muted">
                    Ciclo {cicloInfo.numero}: {cicloInfo.nome}
                  </span>
                )}
              </div>

              {enc && (
                <>
                  <h1 className="gaveta-h1-lg">
                    <TituloEmOuro texto={enc.titulo} />
                  </h1>
                  {enc.subtitulo && <p className="gaveta-subtitulo">{enc.subtitulo}</p>}
                  <p className="gaveta-ref">{enc.ref}</p>

                  {enc.objeto && (
                    <p className="gaveta-mesa">
                      <strong>Na mesa hoje:</strong> {enc.objeto}
                    </p>
                  )}
                  {enc.perguntaAbertura && (
                    <p className="gaveta-mesa">
                      <strong>Pergunta para abrir a conversa:</strong> {enc.perguntaAbertura}
                    </p>
                  )}
                </>
              )}

              <div className="gaveta-actions">
                <Link
                  className="gaveta-btn-gold"
                  params={{ numero: String(estado.numero) }}
                  to="/app/timer/$numero"
                >
                  Pôr o celular na gaveta – 7 minutos
                </Link>
                <Link
                  className="gaveta-btn-sec"
                  params={{ numero: String(estado.numero) }}
                  to="/app/encontro/$numero"
                >
                  Ler o encontro antes
                </Link>
              </div>
            </div>
          );
        })()}

      {estado.tipo === "feito-hoje" &&
        (() => {
          const enc = encontroPorNumero(estado.numero);
          return (
            <div className="gaveta-card gaveta-hero-card">
              <p className="gaveta-done-badge">Encontro de hoje feito ✓</p>
              {enc && (
                <h1 className="gaveta-h1">
                  Encontro {enc.numero}: {enc.titulo}
                </h1>
              )}
              <p className="gaveta-muted">O próximo abre amanhã.</p>
              <div className="gaveta-actions">
                <Link
                  className="gaveta-btn-sec"
                  params={{ numero: String(estado.numero) }}
                  to="/app/encontro/$numero"
                >
                  Reler o encontro de hoje
                </Link>
              </div>
            </div>
          );
        })()}

      {estado.tipo === "fim-do-plano" && (
        <div className="gaveta-card gaveta-hero-card">
          {plano === "basico" ? (
            <>
              <h1 className="gaveta-h1">Você concluiu os 26 encontros do Plano Básico.</h1>
              <p className="gaveta-muted">Os encontros 27 a 52 fazem parte do Plano Completo.</p>
              <div className="gaveta-actions">
                <a
                  className="gaveta-btn-gold"
                  href={CHECKOUT_COMPLETO_URL}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Ver o Plano Completo
                </a>
              </div>
            </>
          ) : (
            <>
              <h1 className="gaveta-h1">
                Você concluiu os 52 encontros. Pode reler qualquer um quando quiser.
              </h1>
              <div className="gaveta-actions">
                <Link className="gaveta-btn-sec" to="/app/encontros">
                  Ver os 52 encontros
                </Link>
              </div>
            </>
          )}
        </div>
      )}

      <p className="gaveta-soft-note">
        Sem cobrança. Se uma noite passar em branco, o encontro continua esperando por você.
      </p>

      <InstallBanner />
    </div>
  );
}
