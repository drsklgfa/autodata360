# Runbook operacional

## Serviços

- `web`: interface pública, conta do cliente e painel administrativo.
- `api`: autenticação, preview, pedidos, pagamentos, webhooks, SSE e relatórios.
- `worker`: fontes veiculares, orçamento, AutoScore, PDF, storage e manutenção.
- PostgreSQL: dados transacionais e auditoria.
- Redis: cache, filas e eventos temporários.
- S3/R2: PDFs privados.

## Ordem de implantação

1. Criar PostgreSQL, Redis e bucket privado.
2. Implantar API e executar `npm run db:deploy` e `npm run db:seed`.
3. Implantar worker com as mesmas variáveis de banco, Redis, storage e provedores.
4. Implantar web com a URL pública da API.
5. Cadastrar a URL HTTPS do webhook no Asaas.
6. Fazer a primeira compra em sandbox e acompanhar API, fila, worker e PDF.

## Verificações rápidas

- API: `GET /v1/health`.
- Swagger: `/docs`, quando habilitado.
- Redis: fila `generate-report-queue` sem jobs travados.
- Banco: pedidos pagos devem avançar para `QUEUED`, `PROCESSING` e `READY`/`PARTIAL`.
- Storage: objetos privados e download apenas por URL temporária.

## Incidentes

### PIX pago, relatório não iniciado

1. Verificar `payment_events`.
2. Conferir valor e `externalReference` reconfirmados.
3. Conferir conexão Redis e fila.
4. Usar reprocessamento administrativo apenas com pagamento `PAID`.

### Provedor indisponível

1. Conferir `api_logs` e `report_sources`.
2. Desabilitar o provedor por variável/configuração.
3. Confirmar se o orçamento permite fallback.
4. Não inventar dados; entregar parcial ou falhar de forma explícita.

### Estorno

O painel bloqueia estorno durante `QUEUED` ou `PROCESSING`. Após conclusão, registrar motivo e usar a ação administrativa; o evento fica auditado.

### Vazamento de segredo

1. Revogar imediatamente a credencial.
2. Gerar nova chave/token.
3. Atualizar os serviços.
4. Invalidar sessões e URLs temporárias quando aplicável.
5. Revisar logs e registrar o incidente.

## Rotina diária

- Conferir falhas de worker, webhooks ignorados e custos por fornecedor.
- Conferir margem real por produto.
- Conferir PIX expirados e jobs retidos.
- Conferir alertas de segurança e disponibilidade.

## Rotina periódica

- Testar restauração de backup.
- Rotacionar segredos.
- Atualizar dependências após CI e homologação.
- Revisar fornecedores, custos, limites e política de retenção.
