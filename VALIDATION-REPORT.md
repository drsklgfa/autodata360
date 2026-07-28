# Relatório de validação — AutoData 360° v1.1.0

Data da revisão: 28/07/2026

## Escopo desta atualização

A versão 1.1.0 preserva o núcleo comercial da versão 1.0.0 e acrescenta uma demonstração independente para GitHub Pages em `portfolio/`, com publicação automática por GitHub Actions.

## Validações concluídas nesta atualização

- 145 arquivos presentes antes da geração dos checksums.
- JavaScript da demonstração validado com `node --check`: **0 erros sintáticos**.
- 13 arquivos JSON analisados: **0 erros de estrutura**.
- HTML analisado com parser estrutural:
  - 25 identificadores únicos;
  - 5 etapas e 5 painéis da demonstração;
  - nenhum link interno quebrado;
  - nenhum asset local ausente.
- CSS analisado com parser: **0 erros de sintaxe detectados**.
- Card social validado em PNG: **1200 × 630 px**.
- Fluxo percorrido em navegador Chromium automatizado:
  - abertura da página;
  - seleção do veículo demonstrativo;
  - escolha do relatório Completo;
  - confirmação do PIX simulado;
  - processamento das cinco etapas;
  - abertura do laudo final.
- Console do navegador durante o fluxo: **0 erros**.
- Teste mobile em viewport 390 × 844 px:
  - **sem rolagem horizontal**;
  - placa inválida rejeitada corretamente;
  - placa Mercosul aceita corretamente;
  - navegação para a escolha de plano concluída.
- Workflow do GitHub Pages revisado com:
  - permissões mínimas `contents: read`, `pages: write` e `id-token: write`;
  - ambiente protegido `github-pages`;
  - controle de concorrência;
  - validação dos arquivos antes do upload;
  - verificação básica contra segredos no diretório público;
  - ações compatíveis com a geração atual do GitHub Pages.
- Busca por `.env` real, chaves, certificados, logs, caches, builds e `node_modules`: **nenhum artefato indevido encontrado**.
- Todos os seis pacotes do monorepo marcados como versão **1.1.0**.

## Proteções da demonstração

- nenhum acesso ao backend comercial;
- nenhuma chamada a API externa;
- nenhum pagamento real;
- nenhum dado de veículo real;
- aviso persistente de ambiente demonstrativo;
- caminhos relativos compatíveis com repositórios de qualquer nome;
- página 404 própria;
- `.nojekyll` incluído no artefato do Pages.

## Validação do núcleo comercial

A validação já registrada na versão 1.0.0 permanece aplicável ao código comercial preservado: normalização de placas, AutoScore, máscaras LGPD, regras de pagamento, migração PostgreSQL, trava do worker e idempotência do webhook.

O ambiente de geração continua sem garantia de acesso estável ao registro npm. Assim, o build integrado completo de Next.js, NestJS, Prisma e BullMQ não foi reapresentado como executado. O workflow `.github/workflows/ci.yml` permanece responsável por instalar dependências, gerar o Prisma Client, verificar tipos, testar e compilar em um runner com rede disponível.

## Resultado

A demonstração de portfólio está pronta para ser publicada no GitHub Pages e funciona sem infraestrutura externa. A versão comercial permanece separada e exige credenciais, contratos e homologação dos serviços reais antes da abertura de vendas.
