import { createFileRoute } from "@tanstack/react-router";

import { CICLOS, ENCONTROS, encontroPorNumero } from "@/data/encontros";
import { useGaveta } from "@/lib/gaveta/context";
import { estadoHoje, hojeLocal, limiteDoPlano } from "@/lib/gaveta/desbloqueio";
import { appHead } from "@/lib/gaveta/head";
import { useProgresso } from "@/lib/gaveta/progresso";

export const Route = createFileRoute("/app/caminhada")({
  ssr: false,
  head: appHead,
  component: AppCaminhada,
});

function formatarDataPtBr(dia: string): string {
  const [ano, mes, d] = dia.split("-");
  if (!ano || !mes || !d) return dia;
  return `${d}/${mes}/${ano}`;
}

function AppCaminhada() {
  const { userId, plano } = useGaveta();
  const { registros, numeros, dias } = useProgresso(userId);
  const limite = limiteDoPlano(plano);
  const estado = estadoHoje({ numeros, dias, hoje: hojeLocal(), plano });
  const atual =
    estado.tipo === "disponivel"
      ? estado.numero
      : estado.tipo === "feito-hoje"
        ? estado.numero
        : estado.feitos;

  const recentes = [...registros]
    .sort((a, b) => b.dia.localeCompare(a.dia) || b.numero - a.numero)
    .slice(0, 10);

  return (
    <div className="gaveta-stack">
      <h1 className="gaveta-h1">Sua caminhada</h1>

      <div className="gaveta-stats-grid">
        <div className="gaveta-card">
          <p className="gaveta-muted">Noites feitas</p>
          <p className="gaveta-stat-num">{numeros.length}</p>
        </div>
        <div className="gaveta-card">
          <p className="gaveta-muted">Encontro atual</p>
          <p className="gaveta-stat-num">
            {atual} de {limite}
          </p>
        </div>
      </div>

      <section className="gaveta-card gaveta-stack-sm">
        <h2 className="gaveta-h2">Ciclos</h2>
        {CICLOS.map((ciclo) => {
          const bloqueadoNoBasico = plano === "basico" && ciclo.numero > 2;
          const totalDoCiclo = ENCONTROS.filter((e) => e.ciclo === ciclo.numero).length;
          const feitosNoCiclo = numeros.filter((n) => n >= ciclo.de && n <= ciclo.ate).length;
          const pct = Math.round((feitosNoCiclo / totalDoCiclo) * 100);

          return (
            <div
              className={bloqueadoNoBasico ? "gaveta-ciclo-row dimmed" : "gaveta-ciclo-row"}
              key={ciclo.numero}
            >
              <div className="gaveta-ciclo-head">
                <span>
                  Ciclo {ciclo.numero} · {ciclo.nome}: {feitosNoCiclo} de {totalDoCiclo}
                </span>
                {bloqueadoNoBasico && <span className="gaveta-muted">No Plano Completo</span>}
              </div>
              <div className="gaveta-bar-track">
                <div className="gaveta-bar-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      <section className="gaveta-card gaveta-stack-sm">
        <h2 className="gaveta-h2">Últimas noites</h2>
        {recentes.length === 0 ? (
          <p className="gaveta-muted">Nenhuma noite registrada ainda.</p>
        ) : (
          <ul className="gaveta-recent-list">
            {recentes.map((r) => {
              const enc = encontroPorNumero(r.numero);
              return (
                <li className="gaveta-recent-item" key={r.numero}>
                  <span className="gaveta-muted">{formatarDataPtBr(r.dia)}</span>
                  <span>
                    {r.numero}. {enc ? enc.titulo : `Encontro ${r.numero}`}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="gaveta-soft-note">
        Aqui só aparece o que você realmente fez. Sem metas, sem cobrança.
      </p>
    </div>
  );
}
