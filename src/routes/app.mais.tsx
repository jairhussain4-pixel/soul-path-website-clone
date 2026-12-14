import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { BonusCards } from "@/components/app/BonusCards";
import { InstallBanner } from "@/components/app/InstallBanner";
import { suporteEmail } from "@/config/app";
import { useGaveta } from "@/lib/gaveta/context";
import { appHead } from "@/lib/gaveta/head";

export const Route = createFileRoute("/app/mais")({
  ssr: false,
  head: appHead,
  component: AppBonus,
});

function AppBonus() {
  const { email, sair } = useGaveta();
  const [mostrarInstalar, setMostrarInstalar] = useState(false);
  const emailSuporte = suporteEmail();

  return (
    <div className="gaveta-stack">
      <div>
        <p className="gaveta-section-kicker">Bônus</p>
        <h1 className="gaveta-h1">Seus bônus</h1>
        {email && <p className="gaveta-muted">{email}</p>}
      </div>

      <BonusCards mostrarTitulo={false} />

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
        <button className="gaveta-btn-sec" onClick={sair} type="button">
          Sair
        </button>
      </section>
    </div>
  );
}
