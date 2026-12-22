<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="site-portfolio/public/brand/anibele/anibele-escuro.svg">
    <img src="site-portfolio/public/brand/anibele/anibele-claro.svg" alt="anibele." width="240">
  </picture>
</p>

# Portfólio de Gustavo Anibele

Sou desenvolvedor full stack e, neste portfólio, apresento meus projetos, decisões de engenharia, repertório tecnológico e trajetória profissional. Os estudos de caso demonstram minha atuação no desenvolvimento de software e na construção de soluções para diferentes contextos.

**Status** — versão preparada para avaliação local. A publicação no GitHub Pages está prevista para depois da aprovação.

## Projetos

| Projeto | O que o estudo de caso apresenta |
| --- | --- |
| **DG7 Imóveis** | Projeto comercial que conecta um catálogo público à gestão interna de imóveis. O estudo descreve publicação de anúncios, controle de acesso e tratamento de arquivos. |
| **Pizzaria Mauá** | Sistema acadêmico para uma pizzaria fictícia. O estudo acompanha o pedido da mesa ao caixa e apresenta a fila da cozinha, a concorrência de estoque e a idempotência do reenvio. |
| **Gabriel Conterato** | Site institucional de fisioterapia. O estudo destaca a adaptação entre telas, a ordem de leitura e as decisões de interface. |
| **Adogte** | Plataforma de adoção responsável em desenvolvimento. O estudo descreve a liderança da equipe, o levantamento de requisitos e as regras propostas para o catálogo. |

## Implementação

O site usa **React, TypeScript, React Router, Vite e CSS**, com ícones Lucide, SVG e elementos nativos de imagem e vídeo. O catálogo de tecnologias descreve o repertório apresentado no portfólio. A lista de dependências efetivas fica no [package.json](site-portfolio/package.json).

- **Idiomas e temas.** Português brasileiro, inglês e espanhol com rotas próprias. Temas claro e escuro com preferência armazenada localmente.
- **Responsividade e acessibilidade.** Layouts adaptados a telas estreitas, atalho para o conteúdo, navegação por teclado, textos alternativos, rótulos acessíveis e suporte a movimento reduzido.
- **Mídia e animação.** Imagens responsivas, pôsteres, carregamento tardio quando adequado e reprodução condicionada à visibilidade nas galerias que usam prévias automáticas.
- **Pré-renderização e SEO.** O build gera HTML para 15 páginas de conteúdo, além das páginas de erro. Inclui títulos e descrições localizados, canonical, hreflang, sitemap, robots.txt e imagem de compartilhamento. O React hidrata a página no navegador.

## Estrutura

```text
.github/workflows/         Workflow manual do GitHub Pages
site-portfolio/
  public/                 Mídias públicas, marca e avisos de terceiros
  scripts/                Pré-renderização, servidor estático e validação
  src/
    app/                  Rotas, metadados e entrada da pré-renderização
    pages/                Home e estudos de caso
    components/           Interface compartilhada
    content/              Conteúdo editorial e catálogos
    i18n/                 Dicionários por idioma
    styles/               Estilos e temas
  tests/                  Testes unitários e de navegador
```

## Executar localmente

Use Node.js **26.13.0**, versão configurada na CI, e npm. O validador de páginas requer Python 3.9 ou posterior. Os testes de navegador usam Google Chrome.

```sh
cd site-portfolio
npm ci
npm run dev
```

Abra [a home em português](http://127.0.0.1:5173/pt/) no servidor de desenvolvimento. Para conferir as rotas e os metadados tal como saem no artefato público, gere o build e sirva a versão pré-renderizada.

```sh
npm run build
node scripts/serve.mjs
```

A versão pública local fica em [127.0.0.1:4176/pt/](http://127.0.0.1:4176/pt/).

### Comandos

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento do Vite. |
| `npm run typecheck` | Verifica os tipos sem emitir arquivos. |
| `npm run lint` | Analisa o código com ESLint. |
| `npm test` | Executa os testes unitários com Vitest. |
| `npm run build` | Verifica os tipos, compila e pré-renderiza as páginas em `dist/`. |
| `npm run preview` | Inicia a prévia do Vite para um build existente. |
| `python scripts/validate-pages.py` | Valida as rotas, referências e metadados em `dist/`. |
| `npm run test:e2e` | Executa os testes Playwright sobre o build público já gerado. |
| `npm run review:local` | Compila e serve a revisão privada na porta 4175. Requer acervo local adicional. |

O build público funciona com os arquivos versionados e as dependências do lockfile. A revisão privada depende de mídias e recursos que ficam fora do repositório publicável.

## Publicação planejada

O [workflow de publicação](.github/workflows/pages.yml) usa a branch `main` de `anibele/anibele.github.io`. A base do Vite é `/` e o endereço canônico planejado é `https://anibele.github.io`. Depois da aprovação, configure GitHub Actions como origem do Pages e acione manualmente o workflow **Portfólio no GitHub Pages**. A automação instala as dependências, verifica o projeto e envia somente `site-portfolio/dist` para publicação.

## Créditos e licenças

Os [avisos de terceiros](site-portfolio/public/third-party-notices.txt) incluem React, React Router, Lucide e componentes distribuídos com o site. As [licenças do acervo de logotipos](site-portfolio/public/logos/LICENSE.txt) e as [fontes gráficas da seção de estudos](site-portfolio/public/logos/learning-sources.txt) acompanham os recursos correspondentes. As marcas identificam as instituições e ferramentas citadas.

As mídias dos estudos são apresentadas no contexto de cada projeto. As demonstrações isoladas com dados sintéticos são identificadas na interface. Os avisos dos componentes de terceiros não concedem licença geral para reutilizar a marca Anibele, a identidade visual ou as mídias dos projetos.

## Contato

- [E-mail](mailto:gustavoanibele@gmail.com)
- [LinkedIn](https://www.linkedin.com/in/gustavoanibele/)
- [GitHub](https://github.com/anibele)
