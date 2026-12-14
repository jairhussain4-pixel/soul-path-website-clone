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
              style={{ gap: "4px" }}
              to="/app/mais"
            >
              <svg
                aria-hidden="true"
                fill="none"
                height="15"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                style={{ flexShrink: 0 }}
                viewBox="0 0 24 24"
                width="15"
              >
                <rect height="4" rx="1" width="18" x="3" y="8" />
                <path d="M12 8v13" />
                <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
              </svg>
              <span>Bônus</span>
            </Link>
          </nav>
        )}
      </div>
    </GavetaProvider>
  );
}
