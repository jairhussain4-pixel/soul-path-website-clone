import { createFileRoute, Link } from "@tanstack/react-router";

import { LEGAL_CONFIG } from "@/config/offer";

export const Route = createFileRoute("/politica-de-privacidade")({
  head: () => ({
    meta: [{ title: "Política de Privacidade · 52 Encontros com Jesus para Homens" }],
  }),
  component: PoliticaDePrivacidade,
});

function PoliticaDePrivacidade() {
  return (
    <main className="legal-page">
      <div className="legal-card">
        <Link className="back-link" to="/">
          ← Voltar para a página inicial
        </Link>
        <h1>Política de Privacidade</h1>
        <p>
          Esta Política de Privacidade descreve como os dados são tratados no âmbito do projeto{" "}
          <strong>52 Encontros com Jesus para Homens</strong>, sob responsabilidade de{" "}
          <strong>{LEGAL_CONFIG.responsavel}</strong>, em conformidade com a Lei Geral de Proteção
          de Dados (LGPD — Lei n.º 13.709/2018). [A REVER: incluir dados completos do controlador.]
        </p>

        <h2>1. Dados coletados nesta página</h2>
        <p>
          Esta página de apresentação não possui formulários próprios de cadastro nem processa
          pagamentos diretamente. Os parâmetros de campanha na URL (como <code>utm_*</code> e a
          variante de exibição <code>a</code>) são usados apenas para ajustar o texto de abertura na
          sessão do navegador (via <code>sessionStorage</code>) e encaminhar a origem ao checkout da
          Cakto quando você clica em um botão de plano.
        </p>

        <h2>2. Dados no checkout e entrega</h2>
        <p>
          As informações de compra (como nome, e-mail e dados de pagamento) são coletadas
          diretamente no ambiente seguro da plataforma Cakto para processamento do pedido e envio
          do acesso ao material. [A REVER: detalhar eventuais ferramentas de e-mail marketing ou
          suporte conectadas após a compra.]
        </p>

        <h2>3. Cookies e ferramentas de análise</h2>
        <p>
          No momento, não há scripts de rastreamento ou pixels de publicidade ativos nesta página.
          Caso ferramentas de medição sejam habilitadas futuramente, esta política será atualizada
          para informá-las claramente. [A REVER: atualizar quando o Pixel da Meta e/ou Utmify forem
          ativados.]
        </p>

        <h2>4. Direitos do titular e contato</h2>
        <p>
          Você pode solicitar informações, correção ou exclusão de dados tratados em razão da sua
          compra ou atendimento pelo e-mail {LEGAL_CONFIG.emailSuporte}. [A REVER: definir canal
          oficial do encarregado de dados, se aplicável.]
        </p>
      </div>
    </main>
  );
}
