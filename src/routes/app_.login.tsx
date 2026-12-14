import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { appConfigurado } from "@/config/app";
import { entrarComCodigo, pedirCodigo, usePlano, useSessao } from "@/lib/gaveta/auth";
import { appHead } from "@/lib/gaveta/head";

type LoginSearch = {
  "bem-vindo"?: "1";
};

export const Route = createFileRoute("/app_/login")({
  ssr: false,
  head: appHead,
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    return search["bem-vindo"] === "1" ? { "bem-vindo": "1" } : {};
  },
  component: AppLogin,
});

function AppLogin() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const bemVindo = search["bem-vindo"] === "1";

  const configurado = appConfigurado();
  const { session, carregando: carregandoSessao } = useSessao();
  const { plano } = usePlano(session?.user.id);

  const [passo, setPasso] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [avisoCodigo, setAvisoCodigo] = useState<string | null>(null);
  const [reenvioEm, setReenvioEm] = useState(0);

  useEffect(() => {
    if (!carregandoSessao && session && plano) {
      void navigate({ to: "/app", replace: true });
    }
  }, [carregandoSessao, navigate, plano, session]);

  useEffect(() => {
    if (reenvioEm <= 0) return;
    const id = window.setInterval(() => {
      setReenvioEm((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [reenvioEm]);

  const handlePedirCodigo = async (event: FormEvent) => {
    event.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await pedirCodigo(email);
      setAvisoCodigo(
        "Se este e-mail tiver uma compra ativa, enviamos um código para ele. Olhe também a caixa de spam ou Promoções.",
      );
      setPasso(2);
      setReenvioEm(60);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível enviar o código.");
    } finally {
      setEnviando(false);
    }
  };

  const handleReenviar = async () => {
    if (reenvioEm > 0 || enviando) return;
    setErro(null);
    setEnviando(true);
    try {
      await pedirCodigo(email);
      setAvisoCodigo("Enviamos um novo código se este e-mail tiver uma compra ativa.");
      setReenvioEm(60);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  };

  const handleEntrar = async (event: FormEvent) => {
    event.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await entrarComCodigo(email, codigo);
      void navigate({ to: "/app", replace: true });
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Código inválido ou expirado. Peça um novo código.",
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="gaveta gaveta-login-wrap">
      <div className="gaveta-login-box">
        {bemVindo && configurado && (
          <div className="gaveta-card gaveta-welcome">
            <p>
              <strong>Compra confirmada!</strong> Bem-vindo ao 52 Encontros com Jesus. Digite abaixo
              o e-mail que você usou no checkout para receber o seu código de acesso.
            </p>
          </div>
        )}

        <div className="gaveta-card">
          <h1 className="gaveta-login-title">
            A <span className="gaveta-gold">Gaveta</span>
          </h1>
          <p className="gaveta-muted gaveta-login-sub">O seu espaço dos 52 Encontros com Jesus</p>

          {!configurado ? (
            <p className="gaveta-status-msg">App em configuração. Volte em alguns minutos.</p>
          ) : passo === 1 ? (
            <form className="gaveta-form" onSubmit={handlePedirCodigo}>
              <label className="gaveta-label" htmlFor="gaveta-email">
                E-mail da compra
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
              <button className="gaveta-btn-gold" disabled={enviando} type="submit">
                {enviando ? "Enviando…" : "Receber código de acesso"}
              </button>
            </form>
          ) : (
            <form className="gaveta-form" onSubmit={handleEntrar}>
              {avisoCodigo && <p className="gaveta-info">{avisoCodigo}</p>}
              <label className="gaveta-label" htmlFor="gaveta-codigo">
                Código
              </label>
              <input
                autoComplete="one-time-code"
                className="gaveta-input gaveta-input-code"
                id="gaveta-codigo"
                inputMode="numeric"
                maxLength={8}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                required
                type="text"
                value={codigo}
              />
              {erro && <p className="gaveta-erro">{erro}</p>}
              <button className="gaveta-btn-gold" disabled={enviando} type="submit">
                {enviando ? "Entrando…" : "Entrar"}
              </button>
              <div className="gaveta-login-links">
                <button
                  className="gaveta-link-btn"
                  onClick={() => {
                    setPasso(1);
                    setCodigo("");
                    setErro(null);
                  }}
                  type="button"
                >
                  Usar outro e-mail
                </button>
                <button
                  className="gaveta-link-btn"
                  disabled={reenvioEm > 0 || enviando}
                  onClick={handleReenviar}
                  type="button"
                >
                  {reenvioEm > 0 ? `Reenviar código (${reenvioEm}s)` : "Reenviar código"}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="gaveta-login-tip">
          Dica: se você deu a compra de presente, entre com o e-mail digitado no checkout.
        </p>
      </div>
    </div>
  );
}
