import { LegalLayout } from '../../components/legal-layout';
import { company } from '../../lib/company';
export default function RefundPage(){return <LegalLayout title="Política de Cancelamento e Reembolso">
  <section><h2>PIX não pago</h2><p>Cobranças não pagas expiram automaticamente e não geram relatório nem obrigação de pagamento.</p></section>
  <section><h2>Falha antes das consultas</h2><p>Quando o pagamento for confirmado, mas o processamento não iniciar por falha interna, o pedido poderá ser reprocessado ou reembolsado integralmente.</p></section>
  <section><h2>Relatório parcial</h2><p>Quando parte das fontes estiver indisponível, o laudo será identificado como parcial. O atendimento analisará reprocessamento ou reembolso conforme a relevância das fontes faltantes e a oferta apresentada.</p></section>
  <section><h2>Solicitação</h2><p>Envie o identificador do pedido para <a href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a>. O prazo e o meio de devolução seguem as regras do gateway e a legislação aplicável.</p></section>
</LegalLayout>}
