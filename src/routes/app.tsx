import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

import { sairDaGaveta, useSessao } from "@/lib/gaveta/auth";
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
  const { email, carregando } = useSessao();

  useEffect(() => {
    if (typeof window !== "undefined" && import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignora falha silenciosa no registro offline
      });
    }
  }, []);

  useEffect(() => {
    if (!carregando && !email) {
      void navigate({ to: "/app/login", replace: true });
    }
  }, [carregando, email, navigate]);

  if (carregando || !email) {
    return (
      <div className="gaveta gaveta-center">
        <p className="gaveta-loading-txt">Abrindo A Gaveta…</p>
      </div>
    );
  }

  const sair = () => {
    sairDaGaveta();
    void navigate({ to: "/app/login", replace: true });
  };

  const ehTimer = pathname.startsWith("/app/timer");

  return (
    <GavetaProvider value={{ email, sair }}>
      <div className="gaveta">
        {!ehTimer && (
          <header className="gaveta-topbar">
            <Link className="gaveta-brand" to="/app">
              A GAVETA
            </Link>
            <button className="gaveta-plan-pill" onClick={sair} type="button">
              Sair
            </button>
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
