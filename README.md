# AutoData 360° — Commercial Edition v1.1.0

Plataforma online de consulta veicular por placa, checkout PIX, processamento assíncrono, AutoScore, PDF, painel do cliente, administração e estrutura B2B.

## Regra central de segurança financeira

O worker recusa qualquer job cujo pagamento não esteja confirmado como `PAID` no banco. O webhook é idempotente, valida o token do gateway e reconfirma a cobrança diretamente no provedor antes de liberar a fila.

## Aplicações

- `apps/web`: Next.js, Tailwind e componentes no padrão Shadcn UI.
- `apps/api`: NestJS, autenticação, pedidos, pagamentos, webhooks, SSE e administração.
- `apps/worker`: BullMQ, orquestração de provedores, AutoScore, LGPD, PDF e notificações.
- `packages/database`: PostgreSQL + Prisma.
- `packages/shared`: validações, tipos e regras compartilhadas.

## Início rápido para validação técnica

```bash
cp .env.example .env
npm install
docker compose up -d
npm run db:migrate
npm run db:seed
npm run build
npm test
```

O Docker local é opcional e serve apenas para desenvolvimento. O guia de implantação 100% online está em `docs/DEPLOY-ONLINE.md`.

## Produção

1. PostgreSQL e Redis gerenciados.
2. API e worker em serviços separados e permanentes.
3. Frontend na Vercel.
4. PDFs em Cloudflare R2, AWS S3 ou serviço compatível.
5. Asaas em sandbox antes de produção.
6. Provedores veiculares autorizados e contratados.

## Atenção comercial

A aplicação não inclui credenciais, contratos, licenças ou acesso a bases veiculares de terceiros. O modo de demonstração é identificado como fictício. Para comercializar consultas reais, configure fornecedores autorizados e faça revisão jurídica dos documentos em `docs/legal/`.

## Demonstração no GitHub Pages

Esta versão inclui uma página de portfólio completa em `portfolio/`, com deploy automático pelo workflow `.github/workflows/pages.yml`.

A demonstração funciona sem backend e permite percorrer busca por placa, escolha do relatório, PIX simulado, processamento e visualização do AutoScore. Todos os dados são fictícios e identificados claramente.

Consulte [docs/GITHUB-PAGES.md](docs/GITHUB-PAGES.md) para ativar a publicação.

### Prévia da página

![AutoData 360° — página de portfólio](docs/screenshots/portfolio-home.png)

![AutoData 360° — laudo demonstrativo](docs/screenshots/portfolio-report.png)
