"use strict";
const PROJECTS = [
  {name:"Lojuna Marketplace",category:"fullstack",stack:["React Native","Expo","TypeScript","Afiliados"],desc:"Marketplace original estilo vitrine social: catálogo, carrinho, cupons, checkout simulado, painel do vendedor e programa de afiliados com comissão, para Android, iOS e web.",url:"https://github.com/IranVilacas/lojuna-marketplace"},
  {name:"Santuários de Éter",category:"games",stack:["HTML","Canvas","JavaScript","Web Audio"],desc:"Jogo de arena em tempo real com cartas e torres, personagens 100% originais, IA tática, níveis, baús de recompensa e servidor autoritativo de referência.",url:"https://github.com/IranVilacas/santuarios-de-eter"},
  {name:"Portfólio Iran Vilacas (este site)",category:"fullstack",stack:["HTML","CSS","JavaScript"],desc:"Este portfólio interativo estilo terminal: chuva matrix, temas de cor, destaque rotativo, terminal com comandos, RPG jogável com batalhas por turno e chefe, favoritos e busca de projetos, sem dependências.",url:"https://github.com/IranVilacas/peste-negra"},
  {name:"Build Your Own CS Hub",category:"dados",stack:["Python","pytest","Roadmaps","System Design"],desc:"Hub prático de estudos de Ciência da Computação guiado por aprender construindo: 11 tópicos com prova de construção, lógica em Python com testes, APIs públicas, roadmaps, system design e implementações do zero (banco, compilador, SO, Docker, Git, blockchain).",url:"https://github.com/IranVilacas/build-your-own-cs-hub"},
  {name:"Benefits Incident Response Lab",category:"seguranca",stack:["Python","Testes"],desc:"Simula falhas reais já divulgadas em sistemas de benefícios e implementa correções: autorização em duas fases, estorno idempotente, circuit breaker e revogação de cartões virtuais.",url:"https://github.com/IranVilacas/benefits-incident-response-lab"},
  {name:"Food Benefit Security & Resilience Lab",category:"seguranca",stack:["Python","Idempotência"],desc:"Laboratório de resiliência para benefício alimentação: gasto duplo, retry sem cobrança dupla, PIN com bloqueio, fila offline e auditoria com hash encadeado.",url:"https://github.com/IranVilacas/food-benefit-security-resilience-lab"},
  {name:"Banking Security Failure Lab",category:"seguranca",stack:["Python","Concorrência"],desc:"Falhas bancárias simuladas e correções: double-spend com lock atômico, idempotência, autorização contra IDOR e auditoria encadeada.",url:"https://github.com/IranVilacas/banking-security-failure-lab"},
  {name:"Secure Password Vault Lab",category:"seguranca",stack:["Python","Criptografia"],desc:"Cofre de senhas local educacional: PBKDF2, encrypt-then-MAC, gerador de senhas e auditoria de força e reutilização.",url:"https://github.com/IranVilacas/secure-password-vault-lab"},
  {name:"Cybersecurity Defense Toolkit",category:"seguranca",stack:["Python","OWASP"],desc:"Kit defensivo: política de senhas, auditoria de headers HTTP, validação de entrada, anomalias em logs próprios e checklist OWASP.",url:"https://github.com/IranVilacas/cybersecurity-defense-toolkit"},
  {name:"Benefits Card Platform",category:"backend",stack:["Python","Domínio"],desc:"Plataforma de cartão de benefícios simulada: saldos por categoria, bloqueio, limites, expiração, compra idempotente, estorno único e extrato.",url:"https://github.com/IranVilacas/benefits-card-platform"},
  {name:"Scheduling API Spring Boot",category:"backend",stack:["Java","Spring Boot","PostgreSQL"],desc:"API de agendamentos com profissionais, serviços, conflito de horário (409), validação em português, Docker e CI.",url:"https://github.com/IranVilacas/scheduling-api-springboot"},
  {name:"Fiscal NFSe/NFCe .NET + Kafka",category:"backend",stack:["C#",".NET","Kafka","SQL Server"],desc:"API fiscal simulada de NFSe/NFCe com cálculo de impostos, XML, outbox transacional e produtor Kafka.",url:"https://github.com/IranVilacas/fiscal-nfse-nfce-dotnet-kafka"},
  {name:"Angular + Python Orders Dashboard",category:"fullstack",stack:["Angular","Python","SQLite"],desc:"Dashboard de pedidos com frontend Angular e API Python, testes de backend e lógica, CI verde.",url:"https://github.com/IranVilacas/angular-python-orders-dashboard"},
  {name:"Support Ticket System",category:"fullstack",stack:["ASP.NET Core","React","TypeScript"],desc:"Sistema de chamados com login JWT, CRUD, comentários, filtros, dashboard e frontend em português.",url:"https://github.com/IranVilacas/support-ticket-system"},
  {name:"Python Data Automation",category:"dados",stack:["Python","SQLite","CSV"],desc:"Limpeza de CSV, carga idempotente em SQLite e relatórios em Markdown/JSON, só com biblioteca padrão.",url:"https://github.com/IranVilacas/python-data-automation"},
  {name:"Public API Dashboard React",category:"fullstack",stack:["React","TypeScript","Vite"],desc:"Dashboard que consome API pública sem chave, com busca, filtros, ordenação e estados de carregamento e erro.",url:"https://github.com/IranVilacas/public-api-dashboard-react"},
  {name:"Vínculo",category:"mobile",stack:["React Native","Expo","Supabase"],desc:"App de relacionamento sério 18+ com perfil, galeria de 10 fotos, descoberta por distância, matches e chat, com regras de segurança no servidor.",url:"https://github.com/IranVilacas/vinculo-app"},
  {name:"AniLivre",category:"mobile",stack:["React Native","Expo","AniList"],desc:"Descoberta legal de anime com catálogo via AniList, favoritos e links de onde assistir legalmente. Sem episódios piratas.",url:"https://github.com/IranVilacas/anime-app"},
  {name:"Panam Assistente",category:"mobile",stack:["React Native","Expo","IA"],desc:"Assistente pessoal com agentes especializados, memória, tarefas, voz e aprovações seguras para ações externas.",url:"https://github.com/IranVilacas/panam-assistente-ia"},
  {name:"Ecos de Aurélia",category:"games",stack:["React Native","Expo"],desc:"RPG completo com 3 capítulos, 12 cenários, 14 missões, batalhas por turno, inventário, loja e dois finais.",url:"https://github.com/IranVilacas/ecos-de-aurelia-rpg"},
  {name:"Torres do Eclipse",category:"games",stack:["React Native","Expo"],desc:"Jogo de cartas e torres original com 43 cartas, 6 arenas, deck editável, IA e modo online preparado.",url:"https://github.com/IranVilacas/torres-do-eclipse"},
  {name:"Neon Dungeon Roguelike",category:"games",stack:["HTML","CSS","JavaScript"],desc:"Roguelike por turno no navegador: dungeon procedural com seed, combate, inventário, chefe a cada 5 andares e save local.",url:"https://github.com/IranVilacas/neon-dungeon-roguelike"},
  {name:"Orbit Game Launcher",category:"games",stack:["HTML","CSS","JavaScript"],desc:"Launcher e biblioteca de jogos original para PC/web: busca, favoritos, tempo jogado, estatísticas e exportar/importar JSON.",url:"https://github.com/IranVilacas/orbit-game-launcher"},
  {name:"Kali Linux Tools Guide",category:"seguranca",stack:["Documentação","Laboratório"],desc:"Guia educacional e defensivo de ferramentas Kali Linux para laboratório autorizado, com comandos e referências.",url:"https://github.com/IranVilacas/kali-linux-tools-guide"}
];
const CATEGORIES = ["todos","seguranca","backend","fullstack","mobile","games","dados"];
function filterProjects(category, query) {
  const q = (query || "").trim().toLowerCase();
  return PROJECTS.filter(p =>
    (category === "todos" || !category || p.category === category) &&
    (!q || (p.name + " " + p.desc + " " + p.stack.join(" ")).toLowerCase().includes(q))
  );
}
function stats() {
  const byCategory = {};
  for (const p of PROJECTS) byCategory[p.category] = (byCategory[p.category] || 0) + 1;
  return { total: PROJECTS.length, byCategory };
}
if (typeof module !== "undefined" && module.exports) module.exports = { PROJECTS, CATEGORIES, filterProjects, stats };
if (typeof window !== "undefined") window.PortfolioData = { PROJECTS, CATEGORIES, filterProjects, stats };
