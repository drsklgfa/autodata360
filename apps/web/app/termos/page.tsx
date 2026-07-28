import { LegalLayout } from '../../components/legal-layout';
import { company } from '../../lib/company';
export default function TermsPage(){return <LegalLayout title="Termos de Uso">
  <section><h2>1. Responsável pelo serviço</h2><p>O serviço é operado por {company.legalName}, {company.taxId}, sob a marca {company.name}. Antes da publicação, os dados empresariais devem ser conferidos pelo responsável legal.</p></section>
  <section><h2>2. Finalidade</h2><p>Os relatórios são informativos e auxiliam a análise de veículos. Eles não substituem documentos oficiais, vistoria cautelar, inspeção mecânica, avaliação jurídica ou conferência presencial.</p></section>
  <section><h2>3. Uso permitido</h2><p>O cliente declara que utilizará a consulta para finalidade lícita. É proibido usar o serviço para perseguição, discriminação, fraude, exposição de pessoas ou tentativa de obter dados que a plataforma não esteja autorizada a fornecer.</p></section>
  <section><h2>4. Fontes e limitações</h2><p>Os dados dependem de fontes oficiais ou licenciadas, que podem apresentar indisponibilidade, atraso ou ausência de registros. Cada laudo identifica as fontes consultadas e o momento da consulta.</p></section>
  <section><h2>5. AutoScore</h2><p>O AutoScore é um indicador auxiliar calculado a partir dos dados disponíveis. Uma pontuação não representa garantia de procedência, ausência de vícios ou recomendação definitiva de compra.</p></section>
  <section><h2>6. Pagamento e entrega</h2><p>As consultas pagas começam somente após a confirmação do PIX pelo gateway. O prazo de entrega pode variar conforme a disponibilidade das fontes. Relatórios parciais serão identificados claramente.</p></section>
  <section><h2>7. Contato</h2><p>Dúvidas sobre o serviço podem ser enviadas para <a href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a>.</p></section>
</LegalLayout>}
