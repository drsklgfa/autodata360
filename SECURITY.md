# Política de segurança

Relate vulnerabilidades de forma privada ao responsável pelo produto. Não abra issue pública contendo credenciais, dados pessoais ou passos de exploração.

## Controles implementados

- JWT de curta duração e refresh token revogável.
- Senhas com bcrypt.
- Webhook autenticado, idempotente e reconfirmado.
- Trava de pagamento na API e no worker.
- Tokens aleatórios para pedidos públicos.
- PDFs privados com URL assinada.
- Rate limiting, Helmet e CORS restritivo.
- Auditoria e registro de custos.
- Minimização e máscara de dados pessoais.

## Segredos

Use o cofre de variáveis da plataforma. Rotacione imediatamente qualquer segredo exposto e invalide sessões afetadas.
