# Peste Negra — Portfólio de Iran Vilacas

**Peste Negra** é o portfólio pessoal **original** de Iran Vilacas, em estilo terminal/cyberpunk: fundo escuro, neon verde/ciano, scanlines, efeito de digitação e um terminal interativo no navegador. Feito com HTML, CSS e JavaScript puros, sem dependências.

> Design, textos e código próprios. Não copia marca, layout, textos ou conteúdo de nenhum site de terceiros e não contém material vazado ou pirata — só projetos públicos do autor.

## O que tem

- Hero estilo terminal com efeito de digitação e estatísticas calculadas dos dados
- **Terminal interativo**: digite `help`, `sobre`, `projetos`, `seguranca`, `games`, `contato`, `github`, `clear`
- Grade de projetos com **filtro por categoria** (segurança, backend, fullstack, mobile, games, dados) e **busca** por nome/stack
- Seções sobre e contato, com links para GitHub e LinkedIn
- Responsivo, acessível (foco visível, `prefers-reduced-motion`) e com escape de HTML nos dados

## Como rodar

Abra `index.html` no navegador, ou sirva a pasta:

```bash
npx serve .
```

## Testes

```bash
npm test       # node --test: dados, filtros, stats, originalidade, referências
npm run check  # checagem de sintaxe
```

## Estrutura

```
index.html          página
src/projects.js     dados dos projetos + filtro/busca/stats (testável no Node)
src/app.js          digitação, grade, filtros e terminal interativo
src/styles.css      tema terminal/cyberpunk
tests/              testes automatizados
docs/               guia de entrevista
```

## Publicar no GitHub Pages

1. Crie o repositório `IranVilacas/peste-negra` e envie os arquivos.
2. Em **Settings → Pages**, escolha a branch `main` e a pasta raiz.
3. O site fica em `https://iranvilacas.github.io/peste-negra/`.

---

# English

Peste Negra — original terminal/cyberpunk-style personal portfolio by Iran Vilacas (Junior Software Analyst, Information Systems). Pure HTML/CSS/JS, no dependencies: typing effect, interactive in-browser terminal (`help`, `projetos`, `seguranca`, `games`, `contato`), project grid with category filters and search, automated tests (`npm test`). All design, text and code are original; it only links to the author's public projects.

GitHub: https://github.com/IranVilacas · LinkedIn: https://www.linkedin.com/in/iran-vilacas-0ba99320a/
