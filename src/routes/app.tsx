import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

import { suporteEmail } from "@/config/app";
import { sairDaGaveta, usePlano, useSessao } from "@/lib/gaveta/auth";
import { GavetaProvider } from "@/lib/gaveta/context";
import { appHead } from "@/lib/gaveta/head";

export const Route = createFileRoute("/app")({
  ssr: false,
  head: appHead,
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { session, carregando: carregandoSessao } = useSessao();
  const userId = session?.user.id;
  const {
    plano,
    carregando: carregandoPlano,
    confirmandoCompra,
    tentarNovamente,
  } = usePlano(userId);

  useEffect(() => {
    if (typeof window !== "undefined" && import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignora falha silenciosa no registro offline
      });
    }
  }, []);

  useEffect(() => {
    if (!carregandoSessao && !session) {
      void navigate({ to: "/app/login", replace: true });
    }
  }, [carregandoSessao, navigate, session]);

  if (carregandoSessao || !session) {
    return (
      <div className="gaveta gaveta-center">
        <p className="gaveta-loading-txt">Abrindo A Gaveta…</p>
      </div>
    );
  }

  if (carregandoPlano) {
    return (
      <div className="gaveta gaveta-center">
        <p className="gaveta-loading-txt">Abrindo A Gaveta…</p>
      </div>
    );
  }

  if (confirmandoCompra) {
    return (
      <div className="gaveta gaveta-center">
        <div className="gaveta-card gaveta-status-card">
          <p className="gaveta-loading-txt">Estamos confirmando a sua compra…</p>
          <p className="gaveta-muted">Isso leva apenas alguns segundos.</p>
        </div>
      </div>
    );
  }

  if (!plano) {
    const emailSuporte = suporteEmail();
    return (
      <div className="gaveta gaveta-center">
        <div className="gaveta-card gaveta-status-card">
          <h1 className="gaveta-h1">Não encontramos uma compra ativa para este e-mail.</h1>
          <p className="gaveta-muted">
            Entre com o mesmo e-mail que você usou no checkout. Se a compra foi agora, aguarde um
            minuto e tente de novo.
          </p>
          {emailSuporte && (
            <p className="gaveta-muted">Precisa de ajuda? Escreva para {emailSuporte}.</p>
          )}
          <div className="gaveta-btn-row">
            <button className="gaveta-btn-gold" onClick={tentarNovamente} type="button">
              Tentar de novo
            </button>
            <button
              className="gaveta-btn-sec"
              onClick={async () => {
                await sairDaGaveta(userId);
                void navigate({ to: "/app/login", replace: true });
              }}
              type="button"
            >
              Sair
            </button>
          </div>
        </div>
      </div>
    );
  }

  const email = session.user.email ?? "";
  const sair = async () => {
    await sairDaGaveta(userId);
    void navigate({ to: "/app/login", replace: true });
  };

  const ehTimer = pathname.startsWith("/app/timer");

  return (
    <GavetaProvider value={{ userId: userId!, email, plano, sair }}>
      <div className="gaveta">
        {!ehTimer && (
          <header className="gaveta-topbar">
            <Link className="gaveta-brand" to="/app">
              A GAVETA
            </Link>
            <span className="gaveta-plan-pill">
              {plano === "completo" ? "Plano Completo" : "Plano Básico"}
            </span>
          </header>
        )}

        <main className={ehTimer ? "gaveta-main gaveta-main-timer" : "gaveta-main"}>
          <Outlet />
        </main>

        {!ehTimer && (
          <nav aria-label="Navegação do app" className="gaveta-nav">
            <Link
              activeOptions={{ exact: true }}
              activeProps={{ className: "gaveta-nav-item active" }}
              className="gaveta-nav-item"
              to="/app"
            >
              <span>Hoje</span>
            </Link>
            <Link
              activeProps={{ className: "gaveta-nav-item active" }}
              className="gaveta-nav-item"
              to="/app/encontros"
            >
              <span>Encontros</span>
            </Link>
            <Link
              activeProps={{ className: "gaveta-nav-item active" }}
              className="gaveta-nav-item"
              to="/app/caminhada"
            >
              <span>Caminhada</span>
            </Link>
            <Link
              activeProps={{ className: "gaveta-nav-item active" }}
              className="gaveta-nav-item"
              to="/app/diario"
            >
              <span>Diário</span>
            </Link>
            <Link
              activeProps={{ className: "gaveta-nav-item active" }}
              className="gaveta-nav-item"
              to="/app/mais"
            >
              <span>Mais</span>
            </Link>
          </nav>
        )}
      </div>
    </GavetaProvider>
  );
}
