import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { InstallBanner } from "@/components/app/InstallBanner";
import { suporteEmail } from "@/config/app";
import { useGaveta } from "@/lib/gaveta/context";
import { appHead } from "@/lib/gaveta/head";

export const Route = createFileRoute("/app/mais")({
  ssr: false,
  head: appHead,
  component: AppMais,
});

function AppMais() {
  const { email, plano, sair } = useGaveta();
  const [mostrarInstalar, setMostrarInstalar] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const emailSuporte = suporteEmail();
  const bloqueado = plano === "basico";

  const aoSair = async () => {
    setSaindo(true);
    try {
      await sair();
    } finally {
      setSaindo(false);
    }
  };

  return (
    <div className="gaveta-stack">
      <div>
        <p className="gaveta-section-kicker">Mais no app</p>
        <h1 className="gaveta-h1">Materiais e conta</h1>
        {email && <p className="gaveta-muted">{email}</p>}
      </div>

      <section className="gaveta-card gaveta-menu-list">
        <Link className="gaveta-menu-item" to="/app/raio-x">
          <div>
            <p className="gaveta-menu-title">Raio-X da Casa</p>
            <p className="gaveta-muted">Espelho simples para escolher por onde começar</p>
          </div>
          <span className="gaveta-menu-right">{bloqueado ? "🔒 Plano Completo" : "Abrir →"}</span>
        </Link>

        <Link className="gaveta-menu-item" to="/app/conversas">
          <div>
            <p className="gaveta-menu-title">30 Conversas que Todo Homem Adia em Casa</p>
            <p className="gaveta-muted">Roteiros curtos para falar sem se defender</p>
          </div>
          <span className="gaveta-menu-right">{bloqueado ? "🔒 Plano Completo" : "Abrir →"}</span>
        </Link>

        <Link className="gaveta-menu-item" to="/app/atualizacoes">
          <div>
            <p className="gaveta-menu-title">Atualizações</p>
            <p className="gaveta-muted">Novos encontros e materiais no app</p>
          </div>
          <span className="gaveta-menu-right">{bloqueado ? "🔒 Plano Completo" : "Abrir →"}</span>
        </Link>
      </section>

      <section className="gaveta-card gaveta-stack-sm">
        <button
          className="gaveta-btn-sec"
          onClick={() => setMostrarInstalar((v) => !v)}
          type="button"
        >
          Instalar o app
        </button>

        {mostrarInstalar && <InstallBanner forceShow onClose={() => setMostrarInstalar(false)} />}
      </section>

      {emailSuporte && (
        <section className="gaveta-card gaveta-stack-sm">
          <h2 className="gaveta-h2">Ajuda</h2>
          <p className="gaveta-muted">
            Precisa de ajuda com a sua conta ou compra? Escreva para{" "}
            <a className="gaveta-link-inline" href={`mailto:${emailSuporte}`}>
              {emailSuporte}
            </a>
            .
          </p>
        </section>
      )}

      <section className="gaveta-card">
        <button
          className="gaveta-btn-sec"
          disabled={saindo}
          onClick={() => void aoSair()}
          type="button"
        >
          {saindo ? "Saindo…" : "Sair"}
        </button>
      </section>
    </div>
  );
}
