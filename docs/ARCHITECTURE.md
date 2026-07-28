# Arquitetura comercial

## Componentes

1. **Web Next.js**: landing page, busca, checkout, acompanhamento, laudo e painel administrativo.
2. **API NestJS**: autenticação, catálogo, preview, pedidos, PIX, webhooks, status, download e administração.
3. **Worker BullMQ**: valida a trava de pagamento, consulta provedores, controla custos, compila dados, aplica LGPD, calcula score e gera PDF.
4. **PostgreSQL**: fonte de verdade transacional.
5. **Redis**: cache do preview e backend da fila.
6. **S3/R2**: PDFs privados.

## Fluxo financeiro protegido

```text
Placa → Preview → Pedido → PIX pendente
                          ↓
              Webhook autenticado
                          ↓
            Consulta direta ao gateway
                          ↓
         Status pago + valor compatível?
                 não ↙       ↘ sim
                 ignora      grava PAID
                                  ↓
                           adiciona à fila
                                  ↓
                    worker reconfirma PAID
                                  ↓
                       chama fornecedores
```

## Idempotência

- `IdempotencyKey.key` impede pedidos duplicados.
- `PaymentEvent(provider, externalEventId)` impede webhook duplicado.
- Job BullMQ usa `report-{orderId}`.
- `Report.orderId` é único.

## Isolamento de fornecedores

Cada fornecedor implementa contrato independente. Falhas são registradas por fonte e podem produzir relatório parcial sem derrubar todo o pedido.

## Limite de margem

Cada produto define `maxProviderCostCents`. O worker seleciona somente chamadas que cabem no orçamento. Custos efetivos são registrados em `ApiLog` e aparecem no painel.
