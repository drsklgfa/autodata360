# GitHub Pages — demonstração de portfólio

O diretório `portfolio/` contém uma experiência estática e independente do backend comercial. Ele pode ser publicado diretamente no GitHub Pages e funciona em qualquer nome de repositório porque todos os caminhos são relativos.

## O que a demonstração faz

- valida placas nos formatos antigo e Mercosul;
- exibe um preview fictício identificado como demonstração;
- permite escolher os planos Essencial e Completo;
- mostra um checkout PIX simulado;
- executa uma timeline de processamento no navegador;
- apresenta AutoScore, fatores, histórico e fontes fictícias;
- exibe uma prévia visual do PDF;
- não realiza chamadas externas, cobranças ou consultas reais.

## Publicação automática

O workflow `.github/workflows/pages.yml` publica o conteúdo de `portfolio/` a cada alteração enviada para a branch `main`. Ele também pode ser executado manualmente na aba **Actions**.

### Configuração única no GitHub

1. Crie o repositório e envie todo o projeto.
2. Abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **GitHub Actions** como origem.
4. Abra **Actions → Deploy Portfolio Demo to GitHub Pages**.
5. Clique em **Run workflow** na branch `main`.
6. Ao concluir, o endereço aparecerá na etapa de deployment e em **Settings → Pages**.

O endereço padrão de um repositório chamado `autodata-360` será:

```text
https://SEU-USUARIO.github.io/autodata-360/
```

## Atualização da página

Edite apenas estes arquivos:

```text
portfolio/index.html
portfolio/assets/styles.css
portfolio/assets/app.js
```

Depois envie a alteração para `main`. O deploy será automático.

## Segurança

- nenhum segredo deve ser colocado em `portfolio/`;
- a página é totalmente estática;
- o workflow possui apenas as permissões mínimas para leitura do repositório e publicação no Pages;
- o conteúdo declara de forma visível que os dados e pagamentos são fictícios;
- a versão comercial permanece separada em `apps/web`, `apps/api` e `apps/worker`.

## Domínio personalizado

Após o primeiro deploy, um domínio pode ser configurado em **Settings → Pages → Custom domain**. Faça isso apenas depois de configurar os registros DNS na empresa responsável pelo domínio.
