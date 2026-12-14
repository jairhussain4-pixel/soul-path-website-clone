import { Link } from "@tanstack/react-router";

interface BonusItem {
  badge: string;
  titulo: string;
  descricao: string;
  to: "/app/conversas" | "/app/raio-x" | "/app/atualizacoes";
}

const BONUS_ITEMS: BonusItem[] = [
  {
    badge: "Bônus 1",
    titulo: "30 Conversas que Todo Homem Adia em Casa",
    descricao: "Uma conversa por vez, para destravar o que ficou calado.",
    to: "/app/conversas",
  },
  {
    badge: "Bônus 2",
    titulo: "Raio-X da Casa",
    descricao: "Descubra em 3 minutos onde a sua casa mais precisa de atenção.",
    to: "/app/raio-x",
  },
  {
    badge: "Bônus 3",
    titulo: "Atualizações",
    descricao: "Novos conteúdos que chegam aqui e no seu e-mail.",
    to: "/app/atualizacoes",
  },
];

/** Cartões clicáveis dos 3 bônus compartilhados entre Hoje e Bônus. */
export function BonusCards({ mostrarTitulo = true }: { mostrarTitulo?: boolean }) {
  return (
    <section aria-label="Seus bônus" className="gaveta-stack-sm">
      {mostrarTitulo && <p className="gaveta-section-kicker">Seus bônus</p>}

      {BONUS_ITEMS.map((item) => (
        <Link
          className="gaveta-card gaveta-stack-sm"
          key={item.to}
          style={{ textDecoration: "none", color: "inherit" }}
          to={item.to}
        >
          <div className="gaveta-row-between">
            <span className="gaveta-badge">{item.badge}</span>
            <span className="gaveta-menu-right">Abrir →</span>
          </div>
          <h2 className="gaveta-h2">{item.titulo}</h2>
          <p className="gaveta-muted">{item.descricao}</p>
        </Link>
      ))}
    </section>
  );
}
