# Implantação 100% online — Railway + Vercel + Cloudflare R2

Nenhum componente precisa ficar instalado no computador do operador.

## 1. Serviços necessários

- GitHub para o repositório.
- Railway para PostgreSQL, Redis, API e worker.
- Vercel para o frontend.
- Cloudflare R2 ou AWS S3 para PDFs.
- Asaas para PIX.
- Provedores veiculares contratados.

## 2. Preparar segredos

Execute uma única vez em ambiente seguro:

```bash
node scripts/generate-secrets.mjs
```

Nunca salve os valores no GitHub.

## 3. Railway

Crie um projeto e adicione:

1. PostgreSQL.
2. Redis.
3. Serviço `autodata-api` apontando para `apps/api/Dockerfile`.
4. Serviço `autodata-worker` apontando para `apps/worker/Dockerfile`.

Cadastre as variáveis do `.env.example` nos dois serviços. O worker precisa das variáveis de provedores, banco, Redis, S3 e WhatsApp. A API precisa das variáveis de banco, Redis, segurança, Asaas, preview e S3.

### Comando de migração

Antes do primeiro deploy da API, execute no ambiente Railway:

```bash
npm run db:deploy
npm run db:seed
```

O healthcheck da API é `/v1/health`. A documentação Swagger fica em `/docs`.

## 4. Cloudflare R2

1. Crie bucket privado `autodata-reports`.
2. Gere credenciais S3 com permissão apenas no bucket.
3. Configure endpoint, access key, secret, bucket e região `auto`.
4. Mantenha acesso público desativado. O download ocorre por URL assinada temporária.

## 5. Asaas

Comece no Sandbox:

1. Configure `PAYMENT_PROVIDER=asaas`.
2. Cadastre a API Key do Sandbox.
3. Crie o webhook HTTPS para `https://api.seudominio.com.br/v1/webhooks/pix`.
4. Defina um token forte e copie-o para `ASAAS_WEBHOOK_TOKEN`.
5. Teste cobrança, expiração, confirmação, duplicidade e atraso do webhook.
6. Somente depois troque URL e chave para produção.

## 6. Vercel

Importe o repositório e selecione `apps/web` como Root Directory. Configure:

```text
NEXT_PUBLIC_API_URL=https://api.seudominio.com.br/v1
```

Associe o domínio e confirme que `CORS_ORIGINS` da API contém exatamente o domínio do frontend.

## 7. Produção real

Altere obrigatoriamente:

```text
PAYMENT_PROVIDER=asaas
PREVIEW_PROVIDER=http
DEMO_DATA_MODE=false
```

Cadastre URLs, tokens e custos dos fornecedores autorizados. Não ative uma fonte que não permita uso comercial.

## 8. Verificação final

- `GET /v1/health` retorna `ok`.
- Catálogo contém os dois produtos.
- Preview funciona com fonte licenciada.
- PIX Sandbox é criado.
- Webhook inválido retorna 401.
- Webhook repetido não cria outro job.
- Worker bloqueia pedido sem pagamento.
- PDF fica privado e expira.
- Backup e restauração foram testados.
