import { createFileRoute, Link } from "@tanstack/react-router";

import { BloqueioPlanoCompleto } from "@/components/app/BloqueioPlanoCompleto";
import { ATUALIZACOES } from "@/data/atualizacoes";
import { useGaveta } from "@/lib/gaveta/context";
import { appHead } from "@/lib/gaveta/head";

export const Route = createFileRoute("/app/atualizacoes")({
  ssr: false,
  head: appHead,
  component: AppAtualizacoes,
});

function formatarDataPtBr(dia: string): string {
  const [ano, mes, d] = dia.split("-");
  if (!ano || !mes || !d) return dia;
  return `${d}/${mes}/${ano}`;
}

function AppAtualizacoes() {
  const { plano } = useGaveta();

  if (plano !== "completo") {
    return <BloqueioPlanoCompleto titulo="Atualizações" />;
  }

  return (
    <div className="gaveta-stack">
      <div className="gaveta-crumb-row">
        <Link className="gaveta-link-btn" to="/app/mais">
          ← Voltar
        </Link>
        <span className="gaveta-badge">Bônus 3</span>
      </div>

      <div>
        <h1 className="gaveta-h1">Atualizações</h1>
        <p className="gaveta-muted">Novos encontros e materiais publicados no seu app.</p>
      </div>

      <div className="gaveta-stack">
        {ATUALIZACOES.map((item) => (
          <article className="gaveta-card gaveta-stack-sm" key={`${item.data}-${item.titulo}`}>
            <span className="gaveta-badge">{formatarDataPtBr(item.data)}</span>
            <h2 className="gaveta-h2">{item.titulo}</h2>
            <p className="gaveta-read-text">{item.texto}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
