import { createFileRoute, Link } from "@tanstack/react-router";

import { LEGAL_CONFIG } from "@/config/offer";

export const Route = createFileRoute("/termos-de-uso")({
  head: () => ({
    meta: [{ title: "Termos de Uso · 52 Encontros com Jesus para Homens" }],
  }),
  component: TermosDeUso,
});

function TermosDeUso() {
  return (
    <main className="legal-page">
      <div className="legal-card">
        <Link className="back-link" to="/">
          ← Voltar para a página inicial
        </Link>
        <h1>Termos de Uso</h1>
        <p>
          Estes Termos de Uso regulam o acesso e a utilização do material digital{" "}
          <strong>52 Encontros com Jesus para Homens</strong>, disponibilizado por{" "}
          <strong>{LEGAL_CONFIG.responsavel}</strong>. [A REVER: inserir endereço completo e
          informações cadastrais, se aplicável.]
        </p>

        <h2>1. Objeto e licença de uso</h2>
        <p>
          Ao adquirir o Plano Básico ou o Plano Completo, você recebe uma licença pessoal,
          intransferível e não exclusiva para acessar os arquivos digitais (PDF e área de membros) e
          imprimi-los para uso pessoal, familiar ou em casal. É proibida a revenda, redistribuição
          comercial ou publicação aberta dos arquivos. [A REVER: confirmar regras específicas de
          compartilhamento familiar/presente.]
        </p>

        <h2>2. Entrega do produto</h2>
        <p>
          O acesso é enviado automaticamente para o e-mail informado no checkout após a confirmação
          do pagamento pela plataforma Cakto. Caso não localize a mensagem, verifique a caixa de spam
          ou entre em contato pelo e-mail {LEGAL_CONFIG.emailSuporte}.
        </p>

        <h2>3. Garantia e reembolso</h2>
        <p>
          Oferecemos garantia incondicional de 15 dias corridos a contar da data da compra. Para
          solicitar o reembolso dentro desse prazo, escreva para {LEGAL_CONFIG.emailSuporte} ou
          utilize o canal da plataforma de pagamento. [A REVER: confirmar fluxo de solicitação de
          reembolso na Cakto.]
        </p>

        <h2>4. Natureza do conteúdo</h2>
        <p>
          O 52 Encontros com Jesus para Homens é um material de apoio devocional e não substitui orientação
          pastoral, aconselhamento profissional nem tratamento de saúde.
        </p>

        <h2>5. Contato e foro</h2>
        <p>
          Dúvidas sobre estes Termos podem ser enviadas para {LEGAL_CONFIG.emailSuporte}. [A REVER:
          definir cidade/estado do foro competente conforme a sede do responsável.]
        </p>
      </div>
    </main>
  );
}
