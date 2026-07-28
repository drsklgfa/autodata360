# Checklist para lançamento comercial

## Código e infraestrutura

- [ ] CI verde em `main`.
- [ ] Banco migrado e seed executado.
- [ ] Backups automáticos e restauração testada.
- [ ] Redis persistente e com autenticação/TLS.
- [ ] API e worker em serviços separados.
- [ ] S3/R2 privado com URLs temporárias.
- [ ] Domínios, HTTPS, CORS e headers revisados.
- [ ] Monitoramento de erros, métricas e alertas configurados.

## Pagamentos

- [ ] Conta Asaas homologada.
- [ ] PIX Sandbox testado do começo ao fim.
- [ ] Token de webhook forte.
- [ ] Confirmação por consulta direta ao gateway validada.
- [ ] Eventos duplicados, atrasados e fora de ordem testados.
- [ ] Política de cancelamento e reembolso publicada.

## Dados veiculares

- [ ] Cada fornecedor possui autorização comercial.
- [ ] Custos reais cabem no limite de cada produto.
- [ ] Evidência, data e fonte aparecem no laudo.
- [ ] Fallback e relatório parcial foram homologados.
- [ ] `DEMO_DATA_MODE=false` em produção.
- [ ] Nenhum dado fictício aparece em laudo real.

## LGPD e jurídico

- [ ] Encarregado/canal de privacidade definido.
- [ ] Termos, política e contratos revisados por advogado.
- [ ] RIPD e registro das operações de tratamento concluídos.
- [ ] Retenção e exclusão automática configuradas.
- [ ] Atendimento ao titular documentado.
- [ ] AutoScore apresentado como indicador, não garantia.

## Operação

- [ ] Procedimento de suporte e reprocessamento.
- [ ] Painel de margem e custo acompanhado diariamente.
- [ ] Alertas para fila parada, fornecedor fora do ar e margem negativa.
- [ ] Plano de incidentes e comunicação ao cliente.
