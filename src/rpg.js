"use strict";
/* Crônicas de Iran Vilacas — RPG original jogável no navegador.
   Inspirado na estrutura de narrativa por storylets (cartas de oportunidade
   com escolhas e testes de qualidade), ameaças que acumulam e economia de
   ações — com história, nomes e textos 100% originais de Brumalta.
   Lógica pura testável no Node + interface DOM (guardada). Sem dependências. */

const RPG_CLASSES = {
  cavaleiro: { id: "cavaleiro", name: "Cavaleiro do Eclipse", icon: "🛡️", hp: 48, mp: 10, atk: 9, def: 4, skill: "Golpe Solar", skillCost: 4, skillMult: 1.8, desc: "Equilibrado e resistente.", qualities: { vigilancia: 2, persuasao: 1, forca: 3, sombra: 1 } },
  maga: { id: "maga", name: "Maga das Cinzas", icon: "🔮", hp: 36, mp: 20, atk: 7, def: 2, skill: "Nova de Brasas", skillCost: 5, skillMult: 2.4, desc: "Pouca vida, magia devastadora.", qualities: { vigilancia: 3, persuasao: 2, forca: 1, sombra: 1 } },
  ladino: { id: "ladino", name: "Ladino da Névoa", icon: "🗡️", hp: 40, mp: 14, atk: 11, def: 3, skill: "Ataque Furtivo", skillCost: 4, skillMult: 2.0, desc: "Dano alto e fuga fácil.", qualities: { vigilancia: 2, persuasao: 1, forca: 2, sombra: 3 } }
};
const QUALITY_NAMES = { vigilancia: "👁️ Vigilância", persuasao: "🗣️ Persuasão", forca: "💪 Força", sombra: "🌑 Sombra" };
const MENACE_NAMES = { ferimentos: "🩹 Ferimentos", pesadelos: "😱 Pesadelos", suspeita: "👀 Suspeita", febre: "🤒 Febre da Névoa" };
const MENACE_LIMIT = 7;

const RPG_ENEMIES = [
  { id: "rato", name: "Rato da Cripta", icon: "🐀", hp: 16, atk: 5, def: 0, xp: 14, gold: 8, minLevel: 1, dodge: 0.12, flees: true },
  { id: "esqueleto", name: "Esqueleto Errante", icon: "💀", hp: 24, atk: 7, def: 1, xp: 22, gold: 14, minLevel: 1, dodge: 0.03, inflicts: "bleed" },
  { id: "corvo", name: "Corvo da Praga", icon: "🐦‍⬛", hp: 20, atk: 9, def: 0, xp: 26, gold: 16, minLevel: 2, dodge: 0.18, flees: true, inflicts: "poison" },
  { id: "cultista", name: "Cultista do Véu", icon: "🧙", hp: 30, atk: 10, def: 2, xp: 38, gold: 26, minLevel: 2, dodge: 0.06, heals: true, inflicts: "febre" },
  { id: "golem", name: "Golem de Cinzas", icon: "🗿", hp: 48, atk: 12, def: 4, xp: 60, gold: 45, minLevel: 3, dodge: 0, slow: true, inflicts: "stun" }
];
const RPG_BOSS = { id: "senhor", name: "Senhor da Névoa", icon: "👑", hp: 95, atk: 14, def: 4, xp: 160, gold: 200, minLevel: 3, boss: true, dodge: 0.05, inflicts: "febre" };

const WEAPONS = [
  { name: "Arma de viagem", bonus: 0, price: 0 },
  { name: "Lâmina de Brumalta", bonus: 3, price: 60 },
  { name: "Espada do Véu Partido", bonus: 6, price: 140 }
];
const ARMORS = [
  { name: "Roupas reforçadas", bonus: 0, price: 0 },
  { name: "Cota do Ferreiro", bonus: 2, price: 55 },
  { name: "Manto de Placas do Véu", bonus: 4, price: 130 }
];
const WEATHERS = {
  limpo: { name: "Céu limpo", icon: "🌤️" },
  chuva: { name: "Chuva fina", icon: "🌧️" },
  nevoa: { name: "Névoa densa", icon: "🌫️" }
};

/* Mapa 14x10. # parede · T árvore · . chão · V vila · R ruínas · B portão do chefe */
const RPG_MAP = [
  "##############",
  "#V...TT......#",
  "#....TT..R...#",
  "#..##....##..#",
  "#..##..TT....#",
  "#......TT.##.#",
  "#.TT........B#",
  "#.TT..##..##.#",
  "#.....##.....#",
  "##############"
];
const RPG_W = RPG_MAP[0].length, RPG_H = RPG_MAP.length;
const POTION_PRICE = 15, POTION_HEAL = 22, REST_PRICE = 10, FOOD_PRICE = 8, CARRY_CAPACITY = 14;
const ACTIONS_PER_DAY = 24;

const CHAPTERS = [
  { title: "Prólogo — A estrada sem sol", quest: "Chegue à Vila de Brumalta e ouça o que os moradores temem." },
  { title: "Capítulo I — A vila das lamparinas", quest: "Derrote criaturas da névoa para enfraquecer o selo das ruínas." },
  { title: "Capítulo II — O selo das ruínas", quest: "O selo cedeu: busque o Cristal do Véu nas ruínas (R)." },
  { title: "Capítulo III — O Cristal do Véu", quest: "Com o cristal em mãos, prepare-se e abra o portão (B)." },
  { title: "Capítulo IV — O portão da névoa", quest: "Enfrente o Senhor da Névoa e liberte Brumalta." },
  { title: "Epílogo — Manhã sobre Brumalta", quest: "A névoa se dissipou. Brumalta respira outra vez." }
];

/* Storylets: cartas de oportunidade com escolhas, testes de qualidade e
   consequências narradas. Conteúdo original de Brumalta. */
const STORYLETS = [
  { id: "lamparina", where: "explore", icon: "🏮", title: "A lamparina acesa sozinha",
    text: "No meio da estrada, uma lamparina de ferro queima sem ninguém por perto. A chama se inclina na sua direção, como se respirasse.",
    choices: [
      { label: "Examinar a lamparina de perto", attr: "vigilancia", dc: 2,
        ok: "Sob a base, marcas de giz desenham um mapa antigo das ruínas. Você memoriza o caminho e se sente mais alerta.",
        fail: "A chama estala e apaga. Por um instante, algo sussurra seu nome — e some. O coração dispara.",
        okFx: { quality: "vigilancia", xp: 8 }, failFx: { menace: ["pesadelos", 1] } },
      { label: "Apagar a chama e seguir em silêncio", attr: "sombra", dc: 2,
        ok: "Você some na escuridão antes que qualquer coisa perceba. A estrada parece mais curta assim.",
        fail: "O vidro quente queima sua mão e o barulho atrai olhares na névoa.",
        okFx: { quality: "sombra", vigor: 6 }, failFx: { hp: -3, menace: ["ferimentos", 1] } },
      { label: "Ignorar e apressar o passo", attr: null,
        ok: "Nem toda luz merece resposta. Você segue, e a lamparina fica para trás.", fail: "",
        okFx: { vigor: -4 }, failFx: {} } ] },
  { id: "viajante", where: "vila", icon: "🧳", title: "O viajante de capa cinzenta",
    text: "Um viajante sem rosto visível sob o capuz oferece 'lembranças engarrafadas' por algumas moedas de latão. Os moradores fingem não ver.",
    choices: [
      { label: "Conversar e negociar", attr: "persuasao", dc: 2,
        ok: "Ele ri baixo e troca uma garrafa por histórias suas. Dentro dela, uma manhã de sol que você nunca viveu — revigorante.",
        fail: "Ele percebe seu interesse e dobra o preço, rindo. A vila inteira parece ter ouvido.",
        okFx: { quality: "persuasao", vigor: 18, mp: 4 }, failFx: { menace: ["suspeita", 1] } },
      { label: "Observar de longe, sem se aproximar", attr: "vigilancia", dc: 3,
        ok: "Você nota o símbolo costurado na capa: o mesmo das ruínas. Informação vale ouro aqui.",
        fail: "Ele vira o capuz na sua direção. Você desvia o olhar tarde demais.",
        okFx: { quality: "vigilancia", xp: 10 }, failFx: { menace: ["pesadelos", 1] } },
      { label: "Comprar uma garrafa (12 de ouro)", attr: null, cost: 12,
        ok: "A lembrança tem gosto de chuva de verão. Seu corpo agradece.", fail: "",
        okFx: { hp: 10, vigor: 12 }, failFx: {} } ] },
  { id: "sino", where: "vila", icon: "🔔", title: "O sino que toca sem vento",
    text: "O sino da capela toca três vezes, embora não haja vento nem sineiro. A anciã faz o sinal da lamparina e murmura: 'Ele está contando os vivos.'",
    choices: [
      { label: "Perguntar à anciã o que isso significa", attr: "persuasao", dc: 2,
        ok: "Ela conta do pacto antigo: enquanto o sino tocar, a névoa não entra nas casas. Você entende o medo da vila.",
        fail: "Ela se fecha: 'Forasteiros não precisam saber.' O silêncio pesa.",
        okFx: { quality: "persuasao", xp: 8 }, failFx: { menace: ["suspeita", 1] } },
      { label: "Subir na torre e investigar", attr: "forca", dc: 3,
        ok: "A corda está cortada há anos. Algo bate no sino por dentro — e para quando você chega. Você desce com as pernas firmes.",
        fail: "Um degrau podre cede e você cai sobre as pedras do pátio.",
        okFx: { quality: "forca", xp: 10 }, failFx: { hp: -5, menace: ["ferimentos", 1] } } ] },
  { id: "pegadas", where: "explore", icon: "👣", title: "Pegadas que terminam no nada",
    text: "Pegadas fundas na lama seguem pela estrada e simplesmente param, como se o dono tivesse sido erguido do chão.",
    choices: [
      { label: "Seguir o rastro com cautela", attr: "vigilancia", dc: 3,
        ok: "O rastro leva a uma bolsa abandonada com moedas e um bilhete: 'Não olhe para cima quando a névoa cantar.'",
        fail: "A névoa canta, baixinho. Você corre sem olhar para cima — mas ouve asas.",
        okFx: { quality: "vigilancia", gold: 22 }, failFx: { menace: ["pesadelos", 2], vigor: -8 } },
      { label: "Apagar as pegadas e mudar de rota", attr: "sombra", dc: 2,
        ok: "Ninguém saberá que você passou. Nem o que quer que tenha levado o dono das pegadas.",
        fail: "Você se perde entre as árvores e volta ao mesmo ponto, exausto.",
        okFx: { quality: "sombra", xp: 6 }, failFx: { vigor: -12 } } ] },
  { id: "poco", where: "vila", icon: "🪣", title: "O poço dos desejos calados",
    text: "Dizem que o poço da praça devolve o que se sussurra nele — às vezes. Uma moeda antiga repousa na borda, esperando.",
    choices: [
      { label: "Sussurrar um desejo e jogar a moeda", attr: "persuasao", dc: 3,
        ok: "A água devolve um brilho dourado e uma sensação de sorte. Algo lá embaixo aprovou.",
        fail: "A água devolve seu próprio sussurro, distorcido, com uma palavra a mais que você não disse.",
        okFx: { gold: 18, quality: "persuasao" }, failFx: { menace: ["pesadelos", 1] } },
      { label: "Beber da água do poço", attr: "forca", dc: 2,
        ok: "Gelada e limpa. O cansaço recua um pouco.",
        fail: "O gosto é de ferro e cinza. Seu estômago reclama o resto do dia.",
        okFx: { vigor: 14 }, failFx: { menace: ["febre", 1], vigor: -6 } } ] },
  { id: "carta", where: "explore", icon: "✉️", title: "A carta lacrada com cera negra",
    text: "Pregada numa árvore, uma carta com seu nome escrito em caligrafia perfeita. Você nunca disse seu nome a ninguém em Brumalta.",
    choices: [
      { label: "Abrir e ler", attr: "vigilancia", dc: 2,
        ok: "A carta descreve as ruínas e o cristal com precisão inquietante — e termina: 'Traga luz.' Útil, seja quem for o autor.",
        fail: "As letras se rearranjam enquanto você lê, formando coisas que você preferia não saber.",
        okFx: { quality: "vigilancia", xp: 12 }, failFx: { menace: ["pesadelos", 2] } },
      { label: "Queimar sem abrir", attr: "forca", dc: 2,
        ok: "A cera negra chia e a fumaça sobe contra o vento. Você se sente, estranhamente, no comando.",
        fail: "A carta não pega fogo. Você a larga e corre — e ela não está mais na árvore quando olha para trás.",
        okFx: { quality: "forca", vigor: 6 }, failFx: { menace: ["suspeita", 1] } } ] },
  { id: "mercador", where: "vila", icon: "⚖️", title: "O mercador das horas",
    text: "Uma banca que não estava aqui ontem vende 'horas descansadas' em frascos. O mercador sorri com dentes demais.",
    choices: [
      { label: "Negociar um frasco pequeno", attr: "persuasao", dc: 3,
        ok: "Você sai com um frasco e a sensação de ter dormido uma noite inteira em um gole.",
        fail: "Ele cobra em 'lembranças de infância' e você recua, com a vila observando.",
        okFx: { quality: "persuasao", vigor: 26, actions: 4 }, failFx: { menace: ["suspeita", 1] } },
      { label: "Denunciar a banca à anciã", attr: "vigilancia", dc: 2,
        ok: "A anciã cospe no chão e a banca some como fumaça. A vila agradece com comida quente.",
        fail: "Quando você volta com a anciã, a banca é só uma banca comum. Ela te olha com pena.",
        okFx: { food: 1, quality: "vigilancia" }, failFx: { menace: ["suspeita", 1] } } ] },
  { id: "corvos", where: "explore", icon: "🐦‍⬛", title: "Os corvos do telhado quebrado",
    text: "Dezenas de corvos observam você de uma casa sem telhado, todos virando a cabeça ao mesmo tempo.",
    choices: [
      { label: "Encarar de volta, sem recuar", attr: "forca", dc: 2,
        ok: "Um a um, eles desviam o olhar. O último deixa cair uma moeda brilhante antes de voar.",
        fail: "Eles avançam em nuvem, bicando e gritando, até você se abrigar.",
        okFx: { quality: "forca", gold: 14 }, failFx: { hp: -4, menace: ["ferimentos", 1] } },
      { label: "Passar abaixado, pela sombra", attr: "sombra", dc: 3,
        ok: "Você atravessa sem um único grasnido. A sombra é sua aliada aqui.",
        fail: "Um galho estala sob seu pé. O céu escurece de asas por um momento.",
        okFx: { quality: "sombra", xp: 8 }, failFx: { vigor: -8, menace: ["pesadelos", 1] } } ] }
];

const NPCS = {
  ancia: { name: "Anciã Marisol", icon: "👵", lines: [
    "“Você tem olhos de quem viu a estrada sem sol. Sente-se. A névoa não entra onde há lamparina acesa e gente teimosa.”",
    "“O selo das ruínas enfraquece quando as criaturas caem. Três bastam — depois, o cristal chama quem tiver coragem.”",
    "“O Cristal do Véu não é tesouro, criança. É uma chave que pesa. Use-a antes que ela use você.”",
    "“Se for ao portão, vá descansado, alimentado e com a arma afiada. O Senhor da Névoa coleciona os apressados.”",
    "“Você voltou. E o sino... o sino parou de contar. Obrigada.”" ] },
  ferreiro: { name: "Ferreiro Baltazar", icon: "🔨", lines: [
    "“Arma de viagem não corta névoa, forasteiro. Junta ouro e eu te faço uma lâmina de verdade.”",
    "“Ouviu o aço cantar? É a forja pedindo trabalho. Traga ouro que eu transformo em coragem.”",
    "“Com cristal no bolso, até o ferro fica nervoso. Quer uma armadura à altura?”",
    "“Afiei sua lâmina em pensamento. Agora vai lá e volta inteiro, ouviu?”",
    "“A forja amanheceu clara hoje. Primeira vez em anos. Foi você, né?”" ] },
  curandeira: { name: "Curandeira Lume", icon: "🌿", lines: [
    "“Ferimento, febre ou pesadelo — tudo aqui tem cheiro de névoa. Descanse, coma, e não lute exausto.”",
    "“Veneno de corvo e febre do Véu se tratam com tempo e caldo quente. Não seja herói com o corpo pedindo pausa.”",
    "“O cristal pulsa como coração. Se a febre subir, volte. Eu cuido de você.”",
    "“Antes do portão: barriga cheia, poção no cinto e cabeça fria. Promete?”",
    "“Sua febre passou. A da vila também. Respire, herói.”" ] }
};

function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= RPG_W || y >= RPG_H) return "#";
  return RPG_MAP[y][x];
}
function isWalkable(x, y) { return !"#T".includes(tileAt(x, y)); }
function xpForLevel(level) { return 40 + (level - 1) * 35; }
function effAtk(g) { return g.atk + WEAPONS[g.weapon || 0].bonus - (g.vigor < 25 ? 2 : 0); }
function effDef(g) { return g.def + ARMORS[g.armor || 0].bonus; }
function carryWeight(g) { return g.potions + g.food; }
function hourOf(g) { return Math.floor(g.clock.minutes / 60) % 24; }
function isNight(g) { const h = hourOf(g); return h >= 19 || h < 6; }
function clockText(g) {
  const h = hourOf(g), m = g.clock.minutes % 60;
  return `Dia ${g.clock.day} · ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} ${isNight(g) ? "🌙" : "☀️"}`;
}

function createGame(classId) {
  const cls = RPG_CLASSES[classId] || RPG_CLASSES.cavaleiro;
  const g = {
    version: 2, classId: cls.id, level: 1, xp: 0, gold: 40, potions: 2, food: 1,
    hp: cls.hp, maxHp: cls.hp, mp: cls.mp, maxMp: cls.mp,
    atk: cls.atk, def: cls.def, weapon: 0, armor: 0,
    x: 2, y: 1, kills: 0, crystal: false, bossDefeated: false,
    battle: null, storylet: null, over: false, won: false,
    chapter: 0, vigor: 100, maxVigor: 100,
    qualities: { ...cls.qualities },
    menaces: { ferimentos: 0, pesadelos: 0, suspeita: 0, febre: 0 },
    status: { poison: 0, bleed: 0, stun: 0 },
    clock: { day: 1, minutes: 8 * 60 }, actions: ACTIONS_PER_DAY, weather: "nevoa",
    seenStorylets: [], journal: [], talks: {},
    log: []
  };
  say(g, "📜 Prólogo — Brumalta foi uma vila de lamparinas e sinos, até a névoa descer das ruínas e o Senhor da Névoa tomar o portão do leste. Quem sai à noite, volta mudado — ou não volta.");
  say(g, `${cls.icon} ${cls.name} chega pela estrada sem sol, com uma carta sem remetente no bolso: “Traga luz.” A vila observa em silêncio.`);
  addJournal(g, "Cheguei a Brumalta. A névoa cobre as ruínas e o portão do leste.");
  return g;
}
function say(g, msg) { g.log.push(msg); if (g.log.length > 80) g.log.splice(0, g.log.length - 80); }
function addJournal(g, entry) { g.journal.push(`Dia ${g.clock.day} — ${entry}`); if (g.journal.length > 40) g.journal.shift(); }

function chapterFor(g) {
  if (g.won) return 5;
  if (g.crystal) return g.kills >= 3 ? 3 : 3;
  if (g.kills >= 3) return 2;
  if (g.kills >= 1 || g.journal.length > 1) return 1;
  return 0;
}
function checkChapter(g) {
  const c = chapterFor(g);
  if (c > g.chapter) {
    g.chapter = c;
    say(g, `📖 ${CHAPTERS[c].title}`);
    const notes = { 1: "A vila das lamparinas me aceitou, do jeito desconfiado dela.",
      2: "O selo das ruínas se quebrou. O cristal me espera.",
      3: "Peguei o Cristal do Véu. O portão pode ser aberto.",
      4: "Diante do portão da névoa. Não há volta.",
      5: "O Senhor da Névoa caiu. Manhã sobre Brumalta." };
    if (notes[c]) addJournal(g, notes[c]);
  }
}

function rollWeather(rng) { const r = rng(); return r < 0.4 ? "nevoa" : r < 0.7 ? "chuva" : "limpo"; }
function advanceTime(g, minutes, rng) {
  const before = hourOf(g);
  g.clock.minutes += minutes;
  while (g.clock.minutes >= 24 * 60) { g.clock.minutes -= 24 * 60; g.clock.day += 1; }
  const after = hourOf(g);
  if (after !== before && rng && rng() < 0.22) {
    const w = rollWeather(rng);
    if (w !== g.weather) { g.weather = w; say(g, `${WEATHERS[w].icon} O tempo muda: ${WEATHERS[w].name.toLowerCase()}.`); }
  }
  if (before < 19 && after >= 19) say(g, "🌙 A noite cai sobre Brumalta. As criaturas ficam mais ousadas — e mais fortes.");
  if (before >= 19 && after < 19 && after >= 6) say(g, "🌅 O dia clareia. A névoa recua um pouco.");
}
function spendAction(g, vigorCost) {
  g.actions = Math.max(0, g.actions - 1);
  g.vigor = Math.max(0, g.vigor - (vigorCost || 0));
  if (g.actions === 0) say(g, "🕯️ Suas ações do dia acabaram. Descanse na vila para recuperar o fôlego.");
  else if (g.vigor > 0 && g.vigor < 25) say(g, "🥱 Você está exausto: ataque reduzido. Coma algo ou descanse.");
}

function raiseMenace(g, key, amount, rng) {
  if (!amount) return;
  g.menaces[key] = Math.min(10, g.menaces[key] + amount);
  say(g, `${MENACE_NAMES[key]} sobe para ${g.menaces[key]}.`);
  if (g.menaces[key] >= MENACE_LIMIT) menaceConsequence(g, key, rng);
}
function menaceConsequence(g, key, rng) {
  g.menaces[key] = 3;
  if (key === "ferimentos") {
    const lost = Math.min(g.gold, 15); g.gold -= lost;
    g.x = 1; g.y = 1; g.battle = null; g.hp = Math.max(g.hp, Math.round(g.maxHp * 0.5));
    advanceTime(g, 6 * 60, rng);
    say(g, `🩹 Seus ferimentos cobram o preço: você desmaia e acorda na enfermaria da vila (-${lost} de ouro pelo cuidado).`);
    addJournal(g, "Acordei na enfermaria. Preciso me cuidar melhor.");
  } else if (key === "pesadelos") {
    g.vigor = Math.max(10, g.vigor - 40); g.actions = Math.max(0, g.actions - 6);
    say(g, "😱 Os pesadelos vencem: você passa horas encarando o teto, ouvindo o sino que não toca.");
    addJournal(g, "Os pesadelos me roubaram o descanso.");
  } else if (key === "suspeita") {
    const lost = Math.min(g.gold, 25); g.gold -= lost;
    say(g, `👀 A vila decide que você traz má sorte: multa e portas fechadas por hoje (-${lost} de ouro).`);
    addJournal(g, "A suspeita da vila custou caro.");
  } else if (key === "febre") {
    g.hp = Math.max(1, g.hp - 8); g.vigor = Math.max(10, g.vigor - 30);
    say(g, "🤒 A Febre da Névoa derruba você: tremores, suor frio e a voz do Senhor da Névoa ao longe.");
    addJournal(g, "A Febre da Névoa me derrubou.");
  }
}

function pickEnemy(g, rng) {
  const pool = RPG_ENEMIES.filter(e => e.minLevel <= g.level + 1);
  const base = pool[Math.floor(rng() * pool.length)];
  const scale = (1 + (g.level - 1) * 0.12) * (isNight(g) ? 1.15 : 1);
  return { ...base, hp: Math.round(base.hp * scale), maxHp: Math.round(base.hp * scale),
           atk: Math.round(base.atk * scale), status: { poison: 0, bleed: 0, stun: 0 }, healed: false };
}
function startBattle(g, enemy) {
  g.battle = { enemy, turn: 1 };
  say(g, `${enemy.icon} Um ${enemy.name} surge ${g.weather === "chuva" ? "da chuva" : "da névoa"}! (HP ${enemy.hp})${isNight(g) ? " A noite o torna mais feroz." : ""}`);
  return g;
}
function maybeStorylet(g, where, rng) {
  const pool = STORYLETS.filter(s => s.where === where && !g.seenStorylets.includes(s.id));
  const list = pool.length ? pool : STORYLETS.filter(s => s.where === where);
  if (!list.length) return false;
  const s = list[Math.floor(rng() * list.length)];
  g.storylet = s.id;
  if (!g.seenStorylets.includes(s.id)) g.seenStorylets.push(s.id);
  say(g, `${s.icon} ${s.title} — faça sua escolha no painel.`);
  return true;
}

function move(g, dx, dy, rng) {
  rng = rng || Math.random;
  if (g.over || g.battle || g.storylet) return g;
  const nx = g.x + dx, ny = g.y + dy;
  if (!isWalkable(nx, ny)) { say(g, "🧱 O caminho está bloqueado."); return g; }
  const tile = tileAt(nx, ny);
  if (tile === "B" && !g.crystal) { say(g, "🔒 O Portão da Névoa exige o Cristal do Véu das ruínas (R)."); return g; }
  g.x = nx; g.y = ny;
  /* Economia de ações suave: sem ações, andar ainda é possível, mas exaure. */
  spendAction(g, g.actions <= 0 ? 8 : 2); advanceTime(g, 30, rng);
  if (tile === "V") {
    say(g, "🏠 Vila de Brumalta: lamparinas acesas, cheiro de caldo e ferro quente. Descanse, compre suprimentos ou fale com os moradores.");
    if (rng() < 0.45) maybeStorylet(g, "vila", rng);
    return g;
  }
  if (tile === "R" && !g.crystal) {
    if (g.kills < 3) { say(g, `🏛️ As ruínas estão seladas por três marcas de garra: derrote ${3 - g.kills} criatura(s) para quebrar o selo.`); return g; }
    g.crystal = true; g.gold += 40; g.chapter = Math.max(g.chapter, 3);
    say(g, "💎 Entre colunas caídas, o Cristal do Véu pulsa como um coração frio. Você o pega (+40 de ouro em oferendas antigas). O portão (B) pode ser aberto.");
    checkChapter(g);
    return g;
  }
  if (tile === "B" && g.crystal && !g.bossDefeated) {
    g.chapter = 4; checkChapter(g);
    say(g, "👑 O portão range. Do outro lado, uma coroa flutua sobre a névoa — e algo antigo abre os olhos.");
    return startBattle(g, { ...RPG_BOSS, maxHp: RPG_BOSS.hp, status: { poison: 0, bleed: 0, stun: 0 }, healed: false });
  }
  const encounter = 0.28 + (isNight(g) ? 0.14 : 0) + (g.weather === "nevoa" ? 0.08 : g.weather === "chuva" ? -0.05 : 0);
  if (rng() < encounter) return startBattle(g, pickEnemy(g, rng));
  if (rng() < 0.16 && maybeStorylet(g, "explore", rng)) return g;
  return g;
}

function applyFx(g, fx, rng) {
  if (!fx) return;
  if (fx.gold) g.gold = Math.max(0, g.gold + fx.gold);
  if (fx.hp) g.hp = Math.max(1, Math.min(g.maxHp, g.hp + fx.hp));
  if (fx.mp) g.mp = Math.min(g.maxMp, g.mp + fx.mp);
  if (fx.vigor) g.vigor = Math.max(0, Math.min(g.maxVigor, g.vigor + fx.vigor));
  if (fx.actions) g.actions = Math.min(ACTIONS_PER_DAY, g.actions + fx.actions);
  if (fx.food) g.food += fx.food;
  if (fx.quality) { g.qualities[fx.quality] += 1; say(g, `${QUALITY_NAMES[fx.quality]} aumentou para ${g.qualities[fx.quality]}.`); }
  if (fx.xp) gainXp(g, fx.xp);
  if (fx.menace) raiseMenace(g, fx.menace[0], fx.menace[1], rng);
}
function chooseStorylet(g, index, rng) {
  rng = rng || Math.random;
  if (!g.storylet || g.over) return g;
  const s = STORYLETS.find(x => x.id === g.storylet);
  const choice = s && s.choices[index];
  if (!choice) return g;
  if (choice.cost && g.gold < choice.cost) { say(g, `🪙 Ouro insuficiente (custa ${choice.cost}). Escolha outra opção.`); return g; }
  if (choice.cost) g.gold -= choice.cost;
  g.storylet = null;
  spendAction(g, 3); advanceTime(g, 45, rng);
  let success = true;
  if (choice.attr) {
    const chance = Math.max(0.15, Math.min(0.92, 0.52 + (g.qualities[choice.attr] - choice.dc) * 0.11 + (g.level - 1) * 0.02));
    success = rng() < chance;
    say(g, `🎲 Teste de ${QUALITY_NAMES[choice.attr]} (dificuldade ${choice.dc}): ${success ? "sucesso" : "falha"}.`);
  }
  say(g, success ? choice.ok : choice.fail);
  applyFx(g, success ? choice.okFx : choice.failFx, rng);
  addJournal(g, `${s.title}: ${success ? "saí por cima" : "paguei o preço"}.`);
  checkChapter(g);
  return g;
}

function talkToNpc(g, npcId, rng) {
  rng = rng || Math.random;
  const npc = NPCS[npcId];
  if (!npc || g.battle || g.storylet || g.over) return g;
  if (!atVillage(g)) { say(g, "🏠 Os moradores estão na vila (V)."); return g; }
  const stage = Math.min(4, g.won ? 4 : g.crystal ? 3 : g.kills >= 3 ? 2 : g.kills >= 1 ? 1 : 0);
  say(g, `${npc.icon} ${npc.name}: ${npc.lines[stage]}`);
  const key = npcId + ":" + g.clock.day;
  if (!g.talks[key]) {
    g.talks[key] = true;
    if (npcId === "ancia") { g.qualities.persuasao += 0; gainXp(g, 4); }
    if (npcId === "curandeira" && (g.menaces.febre > 0 || g.status.poison > 0)) {
      g.menaces.febre = Math.max(0, g.menaces.febre - 1); g.status.poison = 0;
      say(g, "🌿 Lume prepara um chá amargo: a febre e o veneno recuam.");
    }
    if (npcId === "ferreiro") say(g, `🔨 Baltazar aponta a forja: próxima arma ${WEAPONS[g.weapon + 1] ? WEAPONS[g.weapon + 1].name + " (" + WEAPONS[g.weapon + 1].price + "🪙)" : "— você já tem a melhor"}; armadura ${ARMORS[g.armor + 1] ? ARMORS[g.armor + 1].name + " (" + ARMORS[g.armor + 1].price + "🪙)" : "— a melhor"}.`);
  }
  advanceTime(g, 20, rng);
  checkChapter(g);
  return g;
}

function gainXp(g, amount) {
  g.xp += amount;
  while (g.xp >= xpForLevel(g.level)) {
    g.xp -= xpForLevel(g.level); g.level += 1;
    g.maxHp += 8; g.maxMp += 3; g.atk += 2; g.def += 1;
    g.hp = g.maxHp; g.mp = g.maxMp; g.vigor = g.maxVigor;
    say(g, `⬆️ Nível ${g.level}! O corpo aprende com a névoa: vida, mana e vigor restaurados.`);
    addJournal(g, `Alcancei o nível ${g.level}.`);
  }
}
function die(g, rng) {
  const lost = Math.round(g.gold * 0.3);
  g.gold -= lost; g.battle = null; g.storylet = null;
  g.status = { poison: 0, bleed: 0, stun: 0 };
  g.x = 1; g.y = 1; g.hp = Math.round(g.maxHp * 0.4); g.mp = Math.round(g.maxMp * 0.5);
  g.vigor = 50; g.actions = ACTIONS_PER_DAY;
  g.clock.day += 1; g.clock.minutes = 7 * 60; g.weather = rollWeather(rng || Math.random);
  say(g, `☠️ Você cai na névoa... e acorda na enfermaria de Brumalta na manhã seguinte, sem ${lost} de ouro e com a anciã balançando a cabeça. A história continua — mais cautelosa.`);
  addJournal(g, "Caí na névoa e acordei na enfermaria. Perdi ouro, ganhei juízo.");
  raiseMenace(g, "ferimentos", 1, rng);
}
function tickStatus(g, who, rng) {
  const st = who === "hero" ? g.status : g.battle.enemy.status;
  let dmg = 0;
  if (st.poison > 0) { dmg += 3; st.poison -= 1; }
  if (st.bleed > 0) { dmg += 2; st.bleed -= 1; }
  if (dmg > 0) {
    if (who === "hero") { g.hp -= dmg; say(g, `🤢 Veneno/sangramento drena você: -${dmg} HP.`); }
    else { g.battle.enemy.hp -= dmg; say(g, `🤢 ${g.battle.enemy.name} sofre com veneno/sangramento: -${dmg} HP.`); }
  }
  return dmg;
}
function inflict(target, kind, label, rng) {
  if (!kind || rng() >= 0.3) return;
  if (kind === "febre") return; /* tratado como ameaça no herói */
  target.status[kind] = Math.max(target.status[kind], 2);
  say(label.g, `${kind === "poison" ? "🤢 Veneno" : kind === "bleed" ? "🩸 Sangramento" : "💫 Atordoamento"} atinge ${label.who}!`);
}
function enemyTurn(g, rng) {
  const e = g.battle.enemy;
  tickStatus(g, "enemy", rng);
  if (e.hp <= 0) { winBattle(g, rng); return; }
  if (e.status.stun > 0) { e.status.stun -= 1; say(g, `💫 ${e.name} está atordoado e perde o turno.`); return; }
  if (e.flees && e.hp <= e.maxHp * 0.3 && rng() < 0.35) {
    say(g, `💨 ${e.name}, ferido, foge para a névoa. Sem recompensa — mas você respira.`);
    g.battle = null; return;
  }
  if (e.heals && !e.healed && e.hp <= e.maxHp * 0.4) {
    e.healed = true; const heal = Math.round(e.maxHp * 0.35); e.hp += heal;
    say(g, `🧙 ${e.name} entoa um cântico do Véu e se cura: +${heal} HP.`);
    return;
  }
  if (e.slow && g.battle.turn % 2 === 0) { say(g, `🗿 ${e.name} é lento: ergue os braços de pedra, preparando o golpe.`); return; }
  const dodgeChance = 0.05 + g.qualities.sombra * 0.015 + (g.weather === "nevoa" ? 0.04 : 0);
  if (rng() < dodgeChance) { say(g, `🌑 Você some na névoa: ${e.name} acerta o vazio.`); return; }
  const dmg = Math.max(1, Math.round(e.atk * (0.8 + rng() * 0.5)) - effDef(g));
  g.hp -= dmg;
  say(g, `${e.icon} ${e.name} acerta você: -${dmg} HP.`);
  if (e.inflicts === "febre" && rng() < 0.3) raiseMenace(g, "febre", 1, rng);
  else inflict(g, e.inflicts, { g, who: "você" }, rng);
  if (g.hp <= 0) die(g, rng);
}
function winBattle(g, rng) {
  const e = g.battle.enemy;
  g.battle = null; g.kills += 1; g.gold += e.gold;
  say(g, `🏆 ${e.name} derrotado! +${e.xp} XP, +${e.gold} de ouro.`);
  if (rng() < 0.3 && carryWeight(g) < CARRY_CAPACITY) { g.potions += 1; say(g, "🧪 Caiu uma poção de vida!"); }
  if (rng() < 0.25) { g.qualities.forca += 1; say(g, `💪 Força aumentou para ${g.qualities.forca}.`); }
  gainXp(g, e.xp);
  if (e.boss) {
    g.bossDefeated = true; g.won = true; g.over = true; g.chapter = 5;
    say(g, "🌅 A coroa cai e se parte nas pedras. O Senhor da Névoa se desfaz em fumaça fria — e, pela primeira vez em anos, o sol nasce sobre Brumalta.");
    addJournal(g, "Derrotei o Senhor da Névoa. Brumalta está livre.");
  } else if (g.kills === 3 && !g.crystal) say(g, "🏛️ Ao longe, pedra range: o selo das ruínas (R) se quebrou.");
  checkChapter(g);
}

function battleAction(g, action, rng) {
  rng = rng || Math.random;
  if (!g.battle || g.over || g.storylet) return g;
  const cls = RPG_CLASSES[g.classId], e = g.battle.enemy;
  spendAction(g, action === "skill" ? 5 : 3); advanceTime(g, 15, rng);
  tickStatus(g, "hero", rng);
  if (g.hp <= 0) { die(g, rng); return g; }
  if (g.status.stun > 0) {
    g.status.stun -= 1; say(g, "💫 Atordoado, você perde o turno.");
    g.battle.turn += 1; enemyTurn(g, rng); return g;
  }
  if (action === "flee") {
    if (e.boss) { say(g, "👑 Não há fuga do Senhor da Névoa! O portão se fecha atrás de você."); enemyTurn(g, rng); return g; }
    const chance = (g.classId === "ladino" ? 0.85 : 0.6) + g.qualities.sombra * 0.02;
    if (rng() < Math.min(0.95, chance)) {
      say(g, "🏃 Você escapa pela névoa, com o coração na boca.");
      g.battle = null;
      if (rng() < 0.3) { g.qualities.sombra += 1; say(g, `🌑 Sombra aumentou para ${g.qualities.sombra}.`); }
    } else { say(g, "🚫 Fuga falhou! A criatura corta seu caminho."); enemyTurn(g, rng); }
    return g;
  }
  if (action === "potion") {
    if (g.potions <= 0) { say(g, "🧪 Sem poções! Compre na vila."); return g; }
    if (g.hp >= g.maxHp) { say(g, "❤️ Vida já está cheia."); return g; }
    g.potions -= 1;
    const heal = Math.min(POTION_HEAL, g.maxHp - g.hp);
    g.hp += heal; say(g, `🧪 Poção usada: +${heal} HP.`);
    g.battle.turn += 1; enemyTurn(g, rng); return g;
  }
  let mult = 1, label = "⚔️ Ataque";
  if (action === "skill") {
    if (g.mp < cls.skillCost) { say(g, `✨ Mana insuficiente para ${cls.skill} (custa ${cls.skillCost}).`); return g; }
    g.mp -= cls.skillCost; mult = cls.skillMult; label = `✨ ${cls.skill}`;
  } else if (action !== "attack") return g;
  const missChance = 0.07 + (g.weather === "chuva" ? 0.05 : g.weather === "nevoa" ? 0.04 : 0) + (isNight(g) ? 0.04 : 0) - g.qualities.vigilancia * 0.008;
  if (rng() < Math.max(0.02, missChance)) {
    say(g, `${label}: você erra — ${g.weather === "chuva" ? "a chuva embaralha a visão" : "a névoa engole o golpe"}.`);
    g.battle.turn += 1; enemyTurn(g, rng); return g;
  }
  if (rng() < (e.dodge || 0)) {
    say(g, `${label}: ${e.name} se esquiva no último instante.`);
    g.battle.turn += 1; enemyTurn(g, rng); return g;
  }
  const crit = rng() < 0.15 + g.qualities.vigilancia * 0.01;
  const dmg = Math.max(1, Math.round(effAtk(g) * mult * (0.85 + rng() * 0.4) * (crit ? 1.6 : 1)) - e.def);
  e.hp -= dmg;
  say(g, `${label}: -${dmg} HP no ${e.name}${crit ? " (CRÍTICO!)" : ""}.`);
  if (action === "skill") inflict(e, g.classId === "ladino" ? "bleed" : "stun", { g, who: e.name }, rng);
  g.mp = Math.min(g.maxMp, g.mp + 1);
  if (e.hp <= 0) { winBattle(g, rng); return g; }
  g.battle.turn += 1;
  enemyTurn(g, rng);
  return g;
}

function atVillage(g) { return tileAt(g.x, g.y) === "V" || (g.x <= 2 && g.y <= 2); }
function shopGuard(g, what) {
  if (g.battle || g.storylet || g.over) return false;
  if (!atVillage(g)) { say(g, `🏠 Volte à vila (V) para ${what}.`); return false; }
  return true;
}
function buyPotion(g) {
  if (!shopGuard(g, "comprar poções")) return g;
  if (carryWeight(g) >= CARRY_CAPACITY) { say(g, `🎒 Mochila cheia (peso ${carryWeight(g)}/${CARRY_CAPACITY}). Use algo antes de comprar.`); return g; }
  if (g.gold < POTION_PRICE) { say(g, `🪙 Ouro insuficiente: poção custa ${POTION_PRICE}.`); return g; }
  g.gold -= POTION_PRICE; g.potions += 1;
  say(g, `🧪 Poção comprada por ${POTION_PRICE} de ouro. Total: ${g.potions}.`);
  return g;
}
function buyFood(g) {
  if (!shopGuard(g, "comprar comida")) return g;
  if (carryWeight(g) >= CARRY_CAPACITY) { say(g, `🎒 Mochila cheia (peso ${carryWeight(g)}/${CARRY_CAPACITY}).`); return g; }
  if (g.gold < FOOD_PRICE) { say(g, `🪙 Ouro insuficiente: comida custa ${FOOD_PRICE}.`); return g; }
  g.gold -= FOOD_PRICE; g.food += 1;
  say(g, `🍞 Pão escuro e queijo da vila comprados por ${FOOD_PRICE} de ouro. Total: ${g.food}.`);
  return g;
}
function eatFood(g) {
  if (g.battle || g.storylet || g.over) return g;
  if (g.food <= 0) { say(g, "🍞 Sem comida! Compre na vila."); return g; }
  if (g.vigor >= g.maxVigor && g.hp >= g.maxHp) { say(g, "😌 Você já está alimentado e descansado."); return g; }
  g.food -= 1;
  g.vigor = Math.min(g.maxVigor, g.vigor + 45);
  g.hp = Math.min(g.maxHp, g.hp + 6);
  say(g, "🍞 Você come devagar, olhando a névoa. Vigor restaurado (+45) e +6 HP.");
  return g;
}
function buyGear(g, kind) {
  if (!shopGuard(g, "comprar equipamento")) return g;
  const list = kind === "weapon" ? WEAPONS : ARMORS;
  const cur = kind === "weapon" ? g.weapon : g.armor;
  const next = list[cur + 1];
  if (!next) { say(g, "🔨 Baltazar ri: “Você já tem o melhor que minha forja faz.”"); return g; }
  if (g.gold < next.price) { say(g, `🪙 ${next.name} custa ${next.price} de ouro.`); return g; }
  g.gold -= next.price;
  if (kind === "weapon") g.weapon += 1; else g.armor += 1;
  say(g, `${kind === "weapon" ? "🗡️" : "🛡️"} Você equipa ${next.name} (+${next.bonus} ${kind === "weapon" ? "ataque" : "defesa"}) por ${next.price} de ouro.`);
  addJournal(g, `Comprei ${next.name} na forja de Baltazar.`);
  return g;
}
function rest(g, rng) {
  rng = rng || Math.random;
  if (!shopGuard(g, "descansar")) return g;
  if (g.hp >= g.maxHp && g.mp >= g.maxMp && g.vigor >= g.maxVigor && g.actions >= ACTIONS_PER_DAY) {
    say(g, "😌 Você já está totalmente descansado."); return g;
  }
  if (g.gold < REST_PRICE) { say(g, `🪙 Descanso custa ${REST_PRICE} de ouro.`); return g; }
  g.gold -= REST_PRICE;
  g.hp = g.maxHp; g.mp = g.maxMp; g.vigor = g.maxVigor; g.actions = ACTIONS_PER_DAY;
  g.status = { poison: 0, bleed: 0, stun: 0 };
  g.menaces.pesadelos = Math.max(0, g.menaces.pesadelos - 1);
  g.clock.day += 1; g.clock.minutes = 7 * 60; g.weather = rollWeather(rng);
  say(g, `🛏️ Você dorme na estalagem ouvindo a chuva no telhado. Amanhece o dia ${g.clock.day}: vida, mana, vigor e ações restaurados (-${REST_PRICE} ouro). Tempo: ${WEATHERS[g.weather].name.toLowerCase()}.`);
  if (rng() < 0.3) maybeStorylet(g, "vila", rng);
  return g;
}
function questText(g) {
  if (g.won) return "🌅 Senhor da Névoa derrotado. Brumalta está livre!";
  const base = CHAPTERS[g.chapter].quest;
  if (!g.crystal && g.kills < 3 && g.chapter >= 1) return `${base} (${g.kills}/3)`;
  return base;
}

if (typeof module !== "undefined" && module.exports)
  module.exports = { RPG_CLASSES, RPG_ENEMIES, RPG_BOSS, RPG_MAP, STORYLETS, NPCS, CHAPTERS, WEAPONS, ARMORS,
    tileAt, isWalkable, xpForLevel, createGame, move, battleAction, buyPotion, buyFood, eatFood, buyGear,
    rest, questText, chooseStorylet, talkToNpc, effAtk, effDef, isNight, clockText, atVillage,
    POTION_PRICE, REST_PRICE, FOOD_PRICE, MENACE_LIMIT, ACTIONS_PER_DAY };

/* ---------------- Interface (navegador) ---------------- */
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const SAVE_KEY = "iran-rpg-save";
  let game = null;
  try { const raw = localStorage.getItem(SAVE_KEY); if (raw) game = JSON.parse(raw); } catch (e) { /* sem save */ }
  /* Save de versão antiga/incompatível: reinicia sem quebrar. */
  if (!game || game.version !== 2 || !RPG_CLASSES[game.classId] || !game.qualities || !game.clock)
    game = createGame("cavaleiro");

  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(game)); } catch (e) { /* ignore */ } }
  function bar(el, val, max) { if (el) el.style.width = Math.max(0, Math.min(100, val / max * 100)) + "%"; }
  function hash(x, y) { let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }

  function draw() {
    const cv = $("rpg-canvas"); if (!cv) return;
    const ctx = cv.getContext("2d");
    const T = cv.width / RPG_W, now = Date.now();
    const base = { "#": [27, 42, 32], T: [18, 53, 31], ".": [13, 30, 18], V: [42, 36, 16], R: [29, 20, 48], B: [51, 13, 29] };
    for (let y = 0; y < RPG_H; y++) for (let x = 0; x < RPG_W; x++) {
      const t = tileAt(x, y), c = base[t] || base["."], v = 0.82 + hash(x, y) * 0.4;
      ctx.fillStyle = `rgb(${c[0] * v | 0},${c[1] * v | 0},${c[2] * v | 0})`;
      ctx.fillRect(x * T, y * T, T, T);
      /* textura: pedrinhas/relva determinísticas */
      ctx.fillStyle = "rgba(255,255,255,.06)";
      for (let i = 0; i < 4; i++) ctx.fillRect(x * T + hash(x * 4 + i, y) * (T - 3), y * T + hash(x, y * 4 + i) * (T - 3), 2, 2);
      if (t === ".") { ctx.strokeStyle = "rgba(90,200,130,.25)"; ctx.beginPath();
        const gx = x * T + T * (0.3 + hash(x, y * 7) * 0.4), gy = y * T + T * 0.8;
        ctx.moveTo(gx, gy); ctx.lineTo(gx - 2, gy - 6); ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 5, gy - 7); ctx.stroke(); }
      ctx.strokeStyle = "rgba(51,255,136,.07)";
      ctx.strokeRect(x * T + .5, y * T + .5, T - 1, T - 1);
      ctx.font = `${T * 0.62}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const icon = { T: "🌲", V: "🏠", R: game.crystal ? "🏛️" : "💎", B: "👑", "#": "🧱" }[t];
      if (icon) {
        ctx.fillStyle = "rgba(0,0,0,.35)";
        ctx.beginPath(); ctx.ellipse(x * T + T / 2, y * T + T * 0.82, T * 0.3, T * 0.1, 0, 0, 7); ctx.fill();
        ctx.fillText(icon, x * T + T / 2, y * T + T / 2);
      }
      if (t === "V") { /* lamparina da vila */
        const flicker = 0.75 + Math.sin(now / 160 + x) * 0.25;
        const grad = ctx.createRadialGradient(x * T + T / 2, y * T + T / 2, 2, x * T + T / 2, y * T + T / 2, T * 1.6);
        grad.addColorStop(0, `rgba(255,190,90,${0.35 * flicker})`); grad.addColorStop(1, "rgba(255,190,90,0)");
        ctx.fillStyle = grad; ctx.fillRect(x * T - T, y * T - T, T * 3, T * 3);
      }
    }
    /* herói com sombra e luz */
    const hx = game.x * T + T / 2, hy = game.y * T + T / 2;
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.beginPath(); ctx.ellipse(hx, hy + T * 0.36, T * 0.3, T * 0.1, 0, 0, 7); ctx.fill();
    ctx.font = `${T * 0.78}px serif`;
    ctx.shadowColor = "rgba(51,255,136,.9)"; ctx.shadowBlur = 12;
    ctx.fillText(RPG_CLASSES[game.classId].icon, hx, hy);
    ctx.shadowBlur = 0;
    /* ciclo dia/noite: véu escuro com luz ao redor do herói */
    const h = hourOf(game);
    const darkness = h >= 19 || h < 6 ? 0.55 : h >= 17 ? 0.3 : h < 8 ? 0.18 : 0.05;
    if (darkness > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(4,8,24,${darkness})`; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = "destination-out";
      const light = ctx.createRadialGradient(hx, hy, 4, hx, hy, T * 2.6);
      light.addColorStop(0, "rgba(0,0,0,.85)"); light.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = light; ctx.fillRect(hx - T * 3, hy - T * 3, T * 6, T * 6);
      ctx.restore();
    }
    /* clima */
    if (game.weather === "chuva") {
      ctx.strokeStyle = "rgba(160,210,255,.5)"; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < 90; i++) {
        const rx = (hash(i, 3) * cv.width + now / 6) % cv.width;
        const ry = (hash(i, 9) * cv.height + now / 2.4) % cv.height;
        ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 11);
      }
      ctx.stroke();
    }
    if (game.weather === "nevoa") {
      for (let layer = 0; layer < 3; layer++) {
        ctx.fillStyle = `rgba(190,230,210,${0.05 + layer * 0.03})`;
        for (let i = 0; i < 6; i++) {
          const fx = ((i * 131 + layer * 67 + now / (70 + layer * 40)) % (cv.width + 220)) - 110;
          ctx.beginPath(); ctx.ellipse(fx, 30 + layer * 60 + i * 46, 110, 15, 0, 0, 7); ctx.fill();
        }
      }
    }
    if (game.battle) {
      const e = game.battle.enemy;
      ctx.fillStyle = "rgba(0,0,0,.62)"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.font = "84px serif";
      ctx.fillText(e.icon, cv.width / 2, cv.height / 2 - 34);
      ctx.font = "bold 20px monospace"; ctx.fillStyle = "#ffd7e4";
      ctx.fillText(`${e.name} · HP ${Math.max(0, e.hp)}/${e.maxHp}`, cv.width / 2, cv.height / 2 + 34);
      ctx.fillStyle = "#000a"; ctx.fillRect(cv.width / 2 - 110, cv.height / 2 + 48, 220, 12);
      ctx.fillStyle = "#ff2e88"; ctx.fillRect(cv.width / 2 - 110, cv.height / 2 + 48, 220 * Math.max(0, e.hp) / e.maxHp, 12);
      const st = [e.status.poison && "🤢", e.status.bleed && "🩸", e.status.stun && "💫"].filter(Boolean).join(" ");
      if (st) { ctx.font = "18px serif"; ctx.fillText(st, cv.width / 2, cv.height / 2 + 84); }
    }
    if (game.over) {
      ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.font = "bold 34px monospace"; ctx.fillStyle = game.won ? "#33ff88" : "#ff2e88";
      ctx.fillText(game.won ? "🌅 VITÓRIA!" : "☠️ FIM DE JOGO", cv.width / 2, cv.height / 2);
    }
  }

  function render() {
    const cls = RPG_CLASSES[game.classId];
    $("rpg-hero").textContent = `${cls.icon} ${cls.name} · Nv ${game.level}`;
    if ($("rpg-chapter")) $("rpg-chapter").textContent = `📖 ${CHAPTERS[game.chapter].title}`;
    if ($("rpg-clock")) $("rpg-clock").textContent =
      `${clockText(game)} · ${WEATHERS[game.weather].icon} ${WEATHERS[game.weather].name} · 🕯️ ações ${game.actions}/${ACTIONS_PER_DAY}`;
    $("rpg-hp-text").textContent = `HP ${game.hp}/${game.maxHp}`;
    $("rpg-mp-text").textContent = `MP ${game.mp}/${game.maxMp}`;
    $("rpg-xp-text").textContent = `XP ${game.xp}/${xpForLevel(game.level)}`;
    bar($("rpg-hp-bar"), game.hp, game.maxHp);
    bar($("rpg-mp-bar"), game.mp, game.maxMp);
    bar($("rpg-xp-bar"), game.xp, xpForLevel(game.level));
    if ($("rpg-vigor-text")) $("rpg-vigor-text").textContent = `Vigor ${game.vigor}/${game.maxVigor}`;
    bar($("rpg-vigor-bar"), game.vigor, game.maxVigor);
    const st = [game.status.poison && "🤢 veneno", game.status.bleed && "🩸 sangrando", game.status.stun && "💫 atordoado"].filter(Boolean).join(" · ");
    $("rpg-stats").textContent = `⚔️ ${effAtk(game)} · 🛡️ ${effDef(game)} · 🪙 ${game.gold} · 🧪 ${game.potions} · 🍞 ${game.food} · ☠️ ${game.kills}${game.crystal ? " · 💎" : ""}${st ? " · " + st : ""}`;
    if ($("rpg-qualities")) $("rpg-qualities").textContent =
      Object.keys(QUALITY_NAMES).map(k => `${QUALITY_NAMES[k]} ${game.qualities[k]}`).join(" · ");
    if ($("rpg-menaces")) $("rpg-menaces").textContent =
      Object.keys(MENACE_NAMES).map(k => `${MENACE_NAMES[k]} ${game.menaces[k]}/${MENACE_LIMIT}`).join(" · ");
    if ($("rpg-inventory")) $("rpg-inventory").textContent =
      `🎒 Peso ${carryWeight(game)}/${CARRY_CAPACITY} · 🗡️ ${WEAPONS[game.weapon].name} · 🛡️ ${ARMORS[game.armor].name}`;
    if ($("rpg-journal")) $("rpg-journal").innerHTML =
      game.journal.slice(-8).map(j => `<li>${j.replace(/</g, "&lt;")}</li>`).join("");
    $("rpg-quest").textContent = questText(game);
    $("rpg-skill-btn").textContent = `✨ ${cls.skill} (${cls.skillCost} MP)`;
    const log = $("rpg-log");
    log.innerHTML = game.log.slice(-9).map(l => `<div>${l.replace(/</g, "&lt;")}</div>`).join("");
    log.scrollTop = log.scrollHeight;
    /* storylet pendente */
    const panel = $("rpg-storylet");
    if (panel) {
      const s = STORYLETS.find(x => x.id === game.storylet);
      panel.hidden = !s;
      if (s) {
        $("rpg-storylet-title").textContent = `${s.icon} ${s.title}`;
        $("rpg-storylet-text").textContent = s.text;
        $("rpg-storylet-choices").innerHTML = "";
        s.choices.forEach((c, i) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "btn";
          b.textContent = c.label + (c.attr ? ` (${QUALITY_NAMES[c.attr]}, dif. ${c.dc})` : "");
          b.addEventListener("click", () => act(() => chooseStorylet(game, i)));
          $("rpg-storylet-choices").appendChild(b);
        });
      }
    }
    const inBattle = !!game.battle;
    $("rpg-battle").hidden = !inBattle;
    $("rpg-explore").hidden = inBattle || game.over || !!game.storylet;
    $("rpg-new").hidden = !game.over;
    document.querySelectorAll("[data-rpg-class]").forEach(b =>
      b.classList.toggle("active", b.dataset.rpgClass === game.classId));
    draw(); save();
  }
  function act(fn) { fn(); render(); }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("rpg-canvas")) return;
    document.querySelectorAll("[data-rpg-class]").forEach(b =>
      b.addEventListener("click", () => act(() => { game = createGame(b.dataset.rpgClass); })));
    document.querySelectorAll("[data-rpg-move]").forEach(b =>
      b.addEventListener("click", () => {
        const [dx, dy] = b.dataset.rpgMove.split(",").map(Number);
        act(() => move(game, dx, dy));
      }));
    document.querySelectorAll("[data-rpg-action]").forEach(b =>
      b.addEventListener("click", () => act(() => battleAction(game, b.dataset.rpgAction))));
    document.querySelectorAll("[data-rpg-npc]").forEach(b =>
      b.addEventListener("click", () => act(() => talkToNpc(game, b.dataset.rpgNpc))));
    $("rpg-buy").addEventListener("click", () => act(() => buyPotion(game)));
    if ($("rpg-buy-food")) $("rpg-buy-food").addEventListener("click", () => act(() => buyFood(game)));
    if ($("rpg-eat")) $("rpg-eat").addEventListener("click", () => act(() => eatFood(game)));
    if ($("rpg-buy-weapon")) $("rpg-buy-weapon").addEventListener("click", () => act(() => buyGear(game, "weapon")));
    if ($("rpg-buy-armor")) $("rpg-buy-armor").addEventListener("click", () => act(() => buyGear(game, "armor")));
    $("rpg-rest").addEventListener("click", () => act(() => rest(game)));
    $("rpg-reset").addEventListener("click", () => act(() => { game = createGame(game.classId); }));
    $("rpg-new").addEventListener("click", () => act(() => { game = createGame(game.classId); }));
    document.addEventListener("keydown", e => {
      const sec = $("rpg"); if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
      const k = keys[e.key];
      if (k && !game.battle && !game.storylet && !game.over && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); act(() => move(game, k[0], k[1]));
      }
    });
    setInterval(draw, 120); /* chuva, névoa e lamparina animadas */
    render();
  });
  if (typeof window !== "undefined") window.IranRPG = { createGame, move, battleAction, chooseStorylet, talkToNpc };
}
