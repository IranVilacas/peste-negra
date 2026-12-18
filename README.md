# Peste Negra — Portfólio de Iran Vilacas

**Peste Negra** é o portfólio pessoal **original** de Iran Vilacas, em estilo terminal/cyberpunk: fundo escuro, neon verde/ciano, scanlines, efeito de digitação e um terminal interativo no navegador. Feito com HTML, CSS e JavaScript puros, sem dependências.

> Design, textos e código próprios. Não copia marca, layout, textos ou conteúdo de nenhum site de terceiros e não contém material vazado ou pirata — só projetos públicos do autor.

## O que tem (v2.1)

- **RPG jogável “Crônicas da Peste Negra”**: mapa explorável em canvas, 3 classes, batalhas por turno com habilidade/poção/fuga, XP e níveis, ouro, loja e descanso na vila, missão do Cristal do Véu, chefe final, D-pad para celular, setas/WASD e save automático no navegador
- Hero estilo terminal com **chuva matrix** em canvas, título com efeito **glitch**, brilho que segue o mouse, efeito de digitação e contadores animados
- **4 temas de cor** (verde, ciano, magenta, âmbar) salvos no navegador, relógio ao vivo e barra de progresso de leitura
- **Destaque rotativo** de projetos com setas, pontos clicáveis e pausa ao passar o mouse
- **Terminal interativo** com histórico (↑/↓), autocompletar (Tab), botões de comando rápido e comandos `help`, `sobre`, `projetos`, `seguranca`, `games`, `rpg`, `destaque`, `aleatorio`, `favoritos`, `skills`, `tema`, `data`, `contato`, `github`, `linkedin`, `peste`, `clear`
- Grade de projetos com **filtro por categoria, busca, ordenação, visão grade/lista, favoritos ★ salvos, copiar link, tags clicáveis e inclinação 3D** nos cards
- Skills clicáveis que filtram os projetos, linha do tempo, botão de projeto aleatório e copiar link do site
- Responsivo, acessível (foco visível, `prefers-reduced-motion` desliga animações) e com escape de HTML nos dados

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
src/rpg.js          RPG jogável: lógica testável + interface em canvas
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

Peste Negra — original terminal/cyberpunk-style personal portfolio by Iran Vilacas (Junior Software Analyst, Information Systems). Pure HTML/CSS/JS, no dependencies: matrix rain, glitch title, 4 color themes, rotating project spotlight, a playable in-browser RPG (exploration map, 3 classes, turn-based battles, levels, shop and a final boss, with local save), interactive terminal with history/autocomplete, favorites, sorting and 3D-tilt project cards, automated tests (`npm test`). All design, text and code are original; it only links to the author's public projects.

GitHub: https://github.com/IranVilacas · LinkedIn: https://www.linkedin.com/in/iran-vilacas-0ba99320a/

---
<!-- marca-iran-vilacas -->
### ✦ Marca do autor

<p align="center"><img src="https://raw.githubusercontent.com/IranVilacas/IranVilacas/main/assets/marca-iran.jpg" alt="Marca de Iran Vilacas" width="420"></p>

**Iran Vilacas** — Analista de Desenvolvimento Jr. | Sistemas de Informação  
[GitHub](https://github.com/IranVilacas) · [LinkedIn](https://www.linkedin.com/in/iran-vilacas-0ba99320a/) · Rio das Ostras/RJ, Brasil

> Construído com curiosidade, código e persistência. — **Iran Vilacas**
