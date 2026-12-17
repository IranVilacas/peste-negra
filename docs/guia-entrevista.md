# Guia de entrevista — Peste Negra

**O que é:** Peste Negra, portfólio pessoal original de Iran Vilacas, em HTML/CSS/JS puros, estética terminal/cyberpunk, com terminal interativo, filtros e busca sobre os dados dos projetos.

**Decisões para explicar:**
- Dados separados em `src/projects.js` com funções puras (`filterProjects`, `stats`) reutilizadas pela página e pelos testes no Node (padrão UMD simples).
- Sem framework de propósito: página leve, hospedável em qualquer lugar (GitHub Pages), e demonstra domínio de DOM, eventos e acessibilidade.
- Segurança: escape de HTML ao renderizar dados, links externos com `rel="noopener noreferrer"`, nenhum dado pessoal sensível (sem telefone/e-mail).
- Acessibilidade: foco visível, `prefers-reduced-motion` desliga animações, layout responsivo.
- Originalidade: visual inspirado no gênero terminal/cyberpunk, mas design, textos e código próprios; só links para projetos públicos do autor.

**Evolução possível:** tema claro, página de detalhe por projeto, i18n pt/en, analytics respeitando privacidade.
