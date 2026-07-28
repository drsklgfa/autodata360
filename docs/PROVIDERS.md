# Integração com provedores veiculares

## Regra

Somente APIs oficiais, licenciadas ou contratualmente autorizadas podem ser ativadas. O projeto não implementa CAPTCHA bypass, engenharia reversa, acesso a endpoints privados ou scraping de portais públicos.

## Contrato esperado

Os adaptadores HTTP genéricos enviam:

```http
GET {PROVIDER_URL}?plate=ABC1D23
Authorization: Bearer {TOKEN}
X-Correlation-Id: UUID
```

Resposta esperada:

```json
{
  "confidence": 92,
  "data": {
    "brand": "VOLKSWAGEN",
    "model": "GOLF GTI",
    "year": 2020,
    "fipeValueCents": 13500000,
    "debtsTotalCents": 85000,
    "auction_has_structural_damage": false
  }
}
```

## Campos normalizados

- `fipeValueCents`, `debtsTotalCents`: valores inteiros em centavos.
- `sinister_level`: `NONE`, `PEQUENA_MONTA`, `MEDIA_MONTA` ou `GRANDE_MONTA`.
- Indicadores booleanos devem vir acompanhados de evidência e data no adaptador específico antes do lançamento real.

## SERPRO/Senatran

O adaptador real deverá ser implementado conforme o contrato e a documentação disponibilizada após credenciamento e contratação. Não coloque certificado ou credenciais no repositório.

## Homologação obrigatória

Para cada fonte, registre: finalidade, base legal, contrato, custo, SLA, retenção, campos permitidos, ambiente sandbox, timeout, política de retentativa e contato de suporte.
