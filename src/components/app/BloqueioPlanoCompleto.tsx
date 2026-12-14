import { CHECKOUT_COMPLETO_URL } from "@/config/app";

export function BloqueioPlanoCompleto({ titulo }: { titulo?: string }) {
  return (
    <div className="gaveta-card gaveta-lock-card">
      <p className="gaveta-badge">Plano Completo</p>
      <h1 className="gaveta-h1">{titulo ?? "Esta área faz parte do Plano Completo."}</h1>
      <p className="gaveta-muted">
        No Plano Completo você libera todo o conteúdo de um ano inteiro:
      </p>
      <ul className="gaveta-list">
        <li>Encontros 27 a 52 (Ciclos 3 e 4: Casa, Casamento e Firmeza)</li>
        <li>30 Conversas que Todo Homem Adia em Casa (Bônus 1)</li>
        <li>Raio-X da Casa, teste privado para escolher por onde começar (Bônus 2)</li>
        <li>Encontros no app e atualizações por e-mail sem custo extra (Bônus 3)</li>
      </ul>
      <a
        className="gaveta-btn-gold"
        href={CHECKOUT_COMPLETO_URL}
        rel="noopener noreferrer"
        target="_blank"
      >
        Ver o Plano Completo
      </a>
    </div>
  );
}
