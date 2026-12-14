import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { encontroPorNumero } from "@/data/encontros";
import { useGaveta } from "@/lib/gaveta/context";
import { estadoHoje, hojeLocal, limiteDoPlano } from "@/lib/gaveta/desbloqueio";
import { appHead } from "@/lib/gaveta/head";
import { useProgresso } from "@/lib/gaveta/progresso";

type EncontroSearch = {
  via?: "raiox";
};

export const Route = createFileRoute("/app/encontro/$numero")({
  ssr: false,
  head: appHead,
  validateSearch: (search: Record<string, unknown>): EncontroSearch => {
    return search["via"] === "raiox" ? { via: "raiox" } : {};
  },
  component: AppEncontroLeitura,
});

function AppEncontroLeitura() {
  const navigate = useNavigate();
  const { numero: rawNumero } = Route.useParams();
  const { via } = Route.useSearch();
  const numero = Number(rawNumero);

  const { userId, plano } = useGaveta();
  const { numeros, dias, concluir } = useProgresso(userId);
  const hoje = hojeLocal();
  const limite = limiteDoPlano(plano);
  const estado = estadoHoje({ numeros, dias, hoje, plano });

  const [confirmarSemTimer, setConfirmarSemTimer] = useState(false);
  const [avisoSalvar, setAvisoSalvar] = useState<string | null>(null);
  const [erroSalvar, setErroSalvar] = useState<string | null>(null);

  const enc = Number.isInteger(numero) ? encontroPorNumero(numero) : undefined;
  const maxConcluido = numeros.length ? Math.max(...numeros) : 0;
  const acessoViaRaiox = via === "raiox" && plano === "completo";
  const liberado =
    Boolean(enc) &&
    ((numero <= limite &&
      numero <= maxConcluido + 1 &&
      (numero <= maxConcluido || estado.tipo === "disponivel")) ||
      acessoViaRaiox);

  if (!enc || !liberado) {
    return (
      <div className="gaveta-card gaveta-stack">
        <h1 className="gaveta-h1">Este encontro ainda não abriu.</h1>
        <p className="gaveta-muted">
          Os encontros abrem em ordem, um por noite, dentro do seu plano.
        </p>
        <Link className="gaveta-btn-gold" to="/app">
          Voltar ao encontro de hoje
        </Link>
      </div>
    );
  }

  const ehDisponivelHoje = estado.tipo === "disponivel" && estado.numero === enc.numero;

  const marcarSemTimer = async () => {
    setErroSalvar(null);
    try {
      const res = await concluir.mutateAsync({ numero: enc.numero, dia: hoje });
      setConfirmarSemTimer(false);
      if (res.mensagem) {
        setAvisoSalvar(res.mensagem);
      } else {
        void navigate({ to: "/app" });
      }
    } catch (err) {
      setErroSalvar(err instanceof Error ? err.message : "Não foi possível guardar.");
    }
  };

  return (
    <div className="gaveta-stack">
      <div className="gaveta-crumb-row">
        <Link className="gaveta-link-btn" to="/app/encontros">
          ← Todos os encontros
        </Link>
        <span className="gaveta-badge">Encontro {enc.numero}</span>
      </div>

      <header className="gaveta-card">
        <h1 className="gaveta-h1">
          {enc.titulo}
          {enc.subtitulo ? `: ${enc.subtitulo}` : ""}
        </h1>
        <p className="gaveta-ref">{enc.ref}</p>
      </header>

      <section className="gaveta-card">
        <h2 className="gaveta-h2">Antes de começar</h2>
        {enc.antes && <p className="gaveta-read-text">{enc.antes}</p>}
        <p className="gaveta-mesa">Deixe o celular na gaveta, com o som desligado.</p>
      </section>

      <section className="gaveta-paper">
        <h2 className="gaveta-paper-h2">1. Abra a cena</h2>
        {enc.status === "pendente" ? (
          <p className="gaveta-paper-text">
            O texto deste encontro está sendo preparado e chega ao app em breve. Enquanto isso, leia
            a cena na Bíblia que você tem em casa (veja a referência acima) e use o cronômetro
            normalmente.
          </p>
        ) : (
          enc.cena?.map((paragrafo, idx) => (
            <p className="gaveta-paper-text" key={idx}>
              {paragrafo}
            </p>
          ))
        )}
      </section>

      {enc.frase && (
        <section className="gaveta-card">
          <h2 className="gaveta-h2">Uma frase para guardar</h2>
          <blockquote className="gaveta-quote">&ldquo;{enc.frase.texto}&rdquo;</blockquote>
          <p className="gaveta-muted">{enc.frase.ref} · em palavras próprias</p>
        </section>
      )}

      <section className="gaveta-paper">
        <h2 className="gaveta-paper-h2">2. Fale e ore</h2>
        {enc.status === "completo" ? (
          <>
            {enc.perguntaSozinho && (
              <p className="gaveta-paper-text">
                <strong>Se estiver sozinho:</strong> {enc.perguntaSozinho}
              </p>
            )}
            {enc.perguntaADois && (
              <p className="gaveta-paper-text">
                <strong>Se estiver a dois:</strong> {enc.perguntaADois}
              </p>
            )}
            {enc.oracao && enc.oracao.length > 0 && (
              <div className="gaveta-prayer">
                {enc.oracao.map((linha, idx) => (
                  <p className="gaveta-paper-text" key={idx}>
                    {linha}
                  </p>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="gaveta-paper-text">A pergunta e a oração deste encontro chegam em breve.</p>
        )}
      </section>

      {enc.gaveta && (
        <section className="gaveta-card">
          <h2 className="gaveta-h2">3. Feche a gaveta</h2>
          <p className="gaveta-read-text">{enc.gaveta}</p>
        </section>
      )}

      {enc.desafio && (
        <section className="gaveta-card">
          <h2 className="gaveta-h2">Desafio da semana</h2>
          <p className="gaveta-read-text">{enc.desafio}</p>
        </section>
      )}

      <p className="gaveta-soft-note">
        A cena é um reconto em palavras próprias. Leia o texto original em {enc.ref} na Bíblia que
        você preferir.
      </p>

      {ehDisponivelHoje && (
        <div className="gaveta-actions">
          <Link
            className="gaveta-btn-gold"
            params={{ numero: String(enc.numero) }}
            to="/app/timer/$numero"
          >
            Pôr o celular na gaveta – 7 minutos
          </Link>

          {!confirmarSemTimer ? (
            <button
              className="gaveta-link-btn"
              onClick={() => setConfirmarSemTimer(true)}
              type="button"
            >
              Já fiz este encontro sem o cronômetro
            </button>
          ) : (
            <div className="gaveta-card gaveta-confirm-box">
              <p>Confirmar que você já concluiu o Encontro {enc.numero} hoje?</p>
              {erroSalvar && <p className="gaveta-erro">{erroSalvar}</p>}
              {avisoSalvar && <p className="gaveta-info">{avisoSalvar}</p>}
              <div className="gaveta-btn-row">
                <button
                  className="gaveta-btn-gold"
                  disabled={concluir.isPending}
                  onClick={marcarSemTimer}
                  type="button"
                >
                  {concluir.isPending ? "Guardando…" : "Confirmar"}
                </button>
                <button
                  className="gaveta-btn-sec"
                  onClick={() => setConfirmarSemTimer(false)}
                  type="button"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
