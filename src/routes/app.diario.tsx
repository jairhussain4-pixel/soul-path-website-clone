import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { useGaveta } from "@/lib/gaveta/context";
import { hojeLocal } from "@/lib/gaveta/desbloqueio";
import { useDiario } from "@/lib/gaveta/diario";
import { appHead } from "@/lib/gaveta/head";

export const Route = createFileRoute("/app/diario")({
  ssr: false,
  head: appHead,
  component: AppDiario,
});

const LIMITE_CARACTERES = 280;

function formatarDataPtBr(dia: string): string {
  const [ano, mes, d] = dia.split("-");
  if (!ano || !mes || !d) return dia;
  return `${d}/${mes}/${ano}`;
}

function AppDiario() {
  const { userId } = useGaveta();
  const { entradas, carregando, salvar, apagar } = useDiario(userId);
  const hoje = hojeLocal();

  const [diaAtivo, setDiaAtivo] = useState(hoje);
  const [numeroAtivo, setNumeroAtivo] = useState<number | null>(null);
  const [texto, setTexto] = useState("");
  const [editandoDia, setEditandoDia] = useState<string | null>(null);
  const [confirmarApagar, setConfirmarApagar] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const entradasOrdenadas = [...entradas].sort((a, b) => b.dia.localeCompare(a.dia));

  const aoSalvar = async (event: FormEvent) => {
    event.preventDefault();
    const limpo = texto.trim();
    if (!limpo) return;
    setErro(null);
    try {
      await salvar.mutateAsync({
        dia: diaAtivo,
        numero: numeroAtivo,
        texto: limpo.slice(0, LIMITE_CARACTERES),
      });
      setTexto("");
      setEditandoDia(null);
      setDiaAtivo(hoje);
      setNumeroAtivo(null);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível salvar agora.");
    }
  };

  const iniciarEdicao = (dia: string, textoAtual: string, numero: number | null) => {
    setEditandoDia(dia);
    setDiaAtivo(dia);
    setNumeroAtivo(numero);
    setTexto(textoAtual.slice(0, LIMITE_CARACTERES));
    setConfirmarApagar(null);
    setErro(null);
  };

  const cancelarEdicao = () => {
    setEditandoDia(null);
    setDiaAtivo(hoje);
    setNumeroAtivo(null);
    setTexto("");
    setErro(null);
  };

  const aoApagar = async (dia: string) => {
    setErro(null);
    try {
      await apagar.mutateAsync(dia);
      setConfirmarApagar(null);
      if (editandoDia === dia) {
        cancelarEdicao();
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível apagar esta linha.");
    }
  };

  return (
    <div className="gaveta-stack">
      <div>
        <p className="gaveta-section-kicker">Diário da Gaveta</p>
        <h1 className="gaveta-h1">Suas linhas</h1>
        <p className="gaveta-muted">Escreva uma frase só. É para você.</p>
      </div>

      <form className="gaveta-card gaveta-stack-sm" onSubmit={aoSalvar}>
        <div className="gaveta-row-between">
          <label className="gaveta-label" htmlFor="diario-texto">
            {editandoDia
              ? `Editando dia ${formatarDataPtBr(editandoDia)}`
              : `Hoje · ${formatarDataPtBr(hoje)}`}
          </label>
          <span className="gaveta-muted">
            {texto.length}/{LIMITE_CARACTERES}
          </span>
        </div>

        <textarea
          className="gaveta-textarea"
          id="diario-texto"
          maxLength={LIMITE_CARACTERES}
          onChange={(e) => setTexto(e.target.value.slice(0, LIMITE_CARACTERES))}
          placeholder="Escreva uma frase só. É para você."
          rows={3}
          value={texto}
        />

        {erro && <p className="gaveta-erro">{erro}</p>}

        <div className="gaveta-btn-row">
          <button
            className="gaveta-btn-gold"
            disabled={salvar.isPending || texto.trim().length === 0}
            type="submit"
          >
            {salvar.isPending ? "Guardando…" : editandoDia ? "Salvar alteração" : "Guardar linha"}
          </button>
          {editandoDia && (
            <button className="gaveta-btn-sec" onClick={cancelarEdicao} type="button">
              Cancelar
            </button>
          )}
        </div>
      </form>

      {carregando ? (
        <div className="gaveta-card">
          <p className="gaveta-muted">Carregando seu diário…</p>
        </div>
      ) : entradasOrdenadas.length === 0 ? (
        <div className="gaveta-card">
          <p className="gaveta-muted">Ainda não há linhas. A primeira pode ser hoje.</p>
        </div>
      ) : (
        <ul className="gaveta-stack gaveta-list-reset">
          {entradasOrdenadas.map((item) => (
            <li className="gaveta-card gaveta-stack-sm" key={item.dia}>
              <div className="gaveta-row-between">
                <span className="gaveta-badge">{formatarDataPtBr(item.dia)}</span>
                {item.numero !== null && (
                  <span className="gaveta-muted">Encontro {item.numero}</span>
                )}
              </div>

              <p className="gaveta-read-text">{item.texto}</p>

              <div className="gaveta-actions-inline">
                <button
                  className="gaveta-link-btn"
                  onClick={() => iniciarEdicao(item.dia, item.texto, item.numero)}
                  type="button"
                >
                  Editar
                </button>

                {confirmarApagar === item.dia ? (
                  <div className="gaveta-confirm-inline">
                    <button
                      className="gaveta-link-danger"
                      disabled={apagar.isPending}
                      onClick={() => void aoApagar(item.dia)}
                      type="button"
                    >
                      {apagar.isPending ? "Apagando…" : "Confirmar"}
                    </button>
                    <button
                      className="gaveta-link-btn"
                      onClick={() => setConfirmarApagar(null)}
                      type="button"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    className="gaveta-link-btn"
                    onClick={() => setConfirmarApagar(item.dia)}
                    type="button"
                  >
                    Apagar
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
