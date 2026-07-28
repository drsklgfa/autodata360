import { LegalLayout } from '../../components/legal-layout';
import { company } from '../../lib/company';
export default function PrivacyPage(){return <LegalLayout title="Política de Privacidade">
  <section><h2>1. Controlador</h2><p>{company.legalName}, {company.taxId}, é o controlador dos dados tratados diretamente pela plataforma. O canal de privacidade é <a href={`mailto:${company.privacyEmail}`}>{company.privacyEmail}</a>.</p></section>
  <section><h2>2. Dados tratados</h2><p>Podemos tratar nome, e-mail, telefone, dados de pagamento, placa consultada, registros técnicos de segurança e dados veiculares retornados por fontes autorizadas.</p></section>
  <section><h2>3. Finalidades</h2><ul><li>Criar e entregar pedidos e relatórios.</li><li>Confirmar pagamentos e prevenir fraude.</li><li>Prestar suporte e cumprir obrigações legais.</li><li>Proteger a plataforma e produzir auditoria operacional.</li></ul></section>
  <section><h2>4. Minimização</h2><p>Dados pessoais presentes nas fontes são minimizados e mascarados. CPF e nomes são parcialmente ocultados, e endereços detalhados não são exibidos no laudo.</p></section>
  <section><h2>5. Compartilhamento</h2><p>Dados podem ser processados por gateway de pagamento, infraestrutura de nuvem, armazenamento, mensageria e provedores veiculares contratados, dentro da finalidade do serviço.</p></section>
  <section><h2>6. Retenção e segurança</h2><p>Os prazos devem seguir a finalidade, contratos e obrigações aplicáveis. A plataforma utiliza controles de acesso, registros de auditoria, comunicação criptografada e links temporários para PDFs.</p></section>
  <section><h2>7. Direitos do titular</h2><p>Solicitações de confirmação, acesso, correção, oposição, portabilidade ou exclusão podem ser encaminhadas ao canal de privacidade, observadas as hipóteses legais de retenção.</p></section>
</LegalLayout>}
