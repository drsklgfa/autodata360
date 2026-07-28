import { LegalLayout } from '../../components/legal-layout';
import { company } from '../../lib/company';
export default function SupportPage(){return <LegalLayout title="Central de Suporte">
  <section><h2>Atendimento</h2><p>Para localizar rapidamente seu pedido, envie o identificador exibido na tela, a placa consultada e o e-mail informado no checkout para <a href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a>.</p></section>
  <section><h2>Problemas comuns</h2><ul><li>PIX pago e ainda pendente: aguarde a confirmação bancária e atualize a tela.</li><li>Fonte temporariamente indisponível: o laudo poderá ser reprocessado pela equipe.</li><li>PDF não abre: solicite um novo link temporário na página do pedido.</li><li>Token perdido: o suporte realizará validação antes de recuperar o acesso.</li></ul></section>
</LegalLayout>}
