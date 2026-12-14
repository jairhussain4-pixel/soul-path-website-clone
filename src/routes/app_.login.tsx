import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { entrarNaGaveta, useSessao } from "@/lib/gaveta/auth";
import { appHead } from "@/lib/gaveta/head";

type LoginSearch = {
  "bem-vindo"?: "1";
};

export const Route = createFileRoute("/app_/login")({
  ssr: false,
  head: appHead,
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    const val = search["bem-vindo"];
    return val === "1" || val === 1 ? { "bem-vindo": "1" } : {};
  },
  component: AppLogin,
});

function AppLogin() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const bemVindo = search["bem-vindo"] === "1";

  const { email: emailSalvo, carregando } = useSessao();
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!carregando && emailSalvo) {
      void navigate({ to: "/app", replace: true });
    }
  }, [carregando, emailSalvo, navigate]);

  const handleEntrar = (event: FormEvent) => {
    event.preventDefault();
    setErro(null);
    try {
      entrarNaGaveta(email);
      void navigate({ to: "/app", replace: true });
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Digite um e-mail válido.");
    }
  };

  return (
    <div className="gaveta gaveta-login-wrap">
      <div className="gaveta-login-box">
        {bemVindo && (
          <div className="gaveta-card gaveta-welcome">
            <p>
              <strong>Compra confirmada!</strong> Bem-vindo ao 52 Encontros com Jesus. Digite abaixo
              o seu e-mail para entrar no app.
            </p>
          </div>
        )}

        <div className="gaveta-card">
          <h1 className="gaveta-login-title">
            A <span className="gaveta-gold">Gaveta</span>
          </h1>
          <p className="gaveta-muted gaveta-login-sub">O seu espaço dos 52 Encontros com Jesus</p>

          <form className="gaveta-form" onSubmit={handleEntrar}>
            <label className="gaveta-label" htmlFor="gaveta-email">
              Seu e-mail
            </label>
            <input
              autoComplete="email"
              className="gaveta-input"
              id="gaveta-email"
              inputMode="email"
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              required
              type="email"
              value={email}
            />
            {erro && <p className="gaveta-erro">{erro}</p>}
            <button className="gaveta-btn-gold" type="submit">
              Entrar
            </button>
          </form>
        </div>

        <p className="gaveta-login-tip">
          Use sempre o mesmo e-mail para manter os seus encontros e o Diário guardados neste
          aparelho.
        </p>
      </div>
    </div>
  );
}
