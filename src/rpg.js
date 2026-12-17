"use strict";
/* Crônicas da Peste Negra — RPG original jogável no navegador.
   Lógica pura testável no Node + interface DOM (guardada). Sem dependências. */

const RPG_CLASSES = {
  cavaleiro: { id: "cavaleiro", name: "Cavaleiro do Eclipse", icon: "🛡️", hp: 46, mp: 10, atk: 9, def: 4, skill: "Golpe Solar", skillCost: 4, skillMult: 1.8, desc: "Equilibrado e resistente." },
  maga: { id: "maga", name: "Maga das Cinzas", icon: "🔮", hp: 34, mp: 20, atk: 7, def: 2, skill: "Nova de Brasas", skillCost: 5, skillMult: 2.4, desc: "Pouca vida, magia devastadora." },
  ladino: { id: "ladino", name: "Ladino da Névoa", icon: "🗡️", hp: 38, mp: 14, atk: 11, def: 3, skill: "Ataque Furtivo", skillCost: 4, skillMult: 2.0, desc: "Dano alto e fuga fácil." }
};

const RPG_ENEMIES = [
  { id: "rato", name: "Rato da Cripta", icon: "🐀", hp: 16, atk: 5, def: 0, xp: 14, gold: 8, minLevel: 1 },
  { id: "esqueleto", name: "Esqueleto Errante", icon: "💀", hp: 24, atk: 7, def: 1, xp: 22, gold: 14, minLevel: 1 },
  { id: "corvo", name: "Corvo da Praga", icon: "🐦‍⬛", hp: 20, atk: 9, def: 0, xp: 26, gold: 16, minLevel: 2 },
  { id: "cultista", name: "Cultista do Véu", icon: "🧙", hp: 30, atk: 10, def: 2, xp: 38, gold: 26, minLevel: 2 },
  { id: "golem", name: "Golem de Cinzas", icon: "🗿", hp: 48, atk: 11, def: 4, xp: 60, gold: 45, minLevel: 3 }
];
const RPG_BOSS = { id: "senhor", name: "Senhor da Peste Negra", icon: "👑", hp: 95, atk: 14, def: 4, xp: 160, gold: 200, minLevel: 3, boss: true };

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
const POTION_PRICE = 15, POTION_HEAL = 22, REST_PRICE = 10;

function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= RPG_W || y >= RPG_H) return "#";
  return RPG_MAP[y][x];
}
function isWalkable(x, y) { return !"#T".includes(tileAt(x, y)); }
function xpForLevel(level) { return 40 + (level - 1) * 35; }

function createGame(classId) {
  const cls = RPG_CLASSES[classId] || RPG_CLASSES.cavaleiro;
  return {
    version: 1, classId: cls.id, level: 1, xp: 0, gold: 30, potions: 2,
    hp: cls.hp, maxHp: cls.hp, mp: cls.mp, maxMp: cls.mp,
    atk: cls.atk, def: cls.def, x: 2, y: 1, kills: 0, crystal: false,
    bossDefeated: false, battle: null, over: false, won: false,
    log: [`${cls.icon} ${cls.name} chega à Vila de Brumalta. A névoa da Peste Negra cobre as ruínas a leste.`,
          "Missão: derrote 3 criaturas, pegue o Cristal do Véu nas ruínas (R) e enfrente o Senhor da Peste no portão (B)."]
  };
}
function say(g, msg) { g.log.push(msg); if (g.log.length > 60) g.log.splice(0, g.log.length - 60); }

function pickEnemy(g, rng) {
  const pool = RPG_ENEMIES.filter(e => e.minLevel <= g.level + 1);
  const base = pool[Math.floor(rng() * pool.length)];
  const scale = 1 + (g.level - 1) * 0.12;
  return { ...base, hp: Math.round(base.hp * scale), maxHp: Math.round(base.hp * scale), atk: Math.round(base.atk * scale) };
}
function startBattle(g, enemy) {
  g.battle = { enemy, turn: 1 };
  say(g, `${enemy.icon} Um ${enemy.name} surge da névoa! (HP ${enemy.hp})`);
  return g;
}

function move(g, dx, dy, rng) {
  rng = rng || Math.random;
  if (g.over || g.battle) return g;
  const nx = g.x + dx, ny = g.y + dy;
  if (!isWalkable(nx, ny)) { say(g, "🧱 O caminho está bloqueado."); return g; }
  const tile = tileAt(nx, ny);
  if (tile === "B" && !g.crystal) { say(g, "🔒 O Portão da Peste exige o Cristal do Véu das ruínas (R)."); return g; }
  g.x = nx; g.y = ny;
  if (tile === "V") { say(g, "🏠 Vila de Brumalta: descanse ou compre poções nos botões abaixo."); return g; }
  if (tile === "R" && !g.crystal) {
    if (g.kills < 3) { say(g, `🏛️ As ruínas estão seladas: derrote ${3 - g.kills} criatura(s) para quebrar o selo.`); return g; }
    g.crystal = true; g.gold += 40;
    say(g, "💎 Você pegou o Cristal do Véu! +40 de ouro. O portão do chefe (B) está aberto.");
    return g;
  }
  if (tile === "B" && g.crystal && !g.bossDefeated) return startBattle(g, { ...RPG_BOSS, maxHp: RPG_BOSS.hp });
  if (rng() < 0.32) return startBattle(g, pickEnemy(g, rng));
  return g;
}

function gainXp(g, amount) {
  g.xp += amount;
  while (g.xp >= xpForLevel(g.level)) {
    g.xp -= xpForLevel(g.level); g.level += 1;
    g.maxHp += 8; g.maxMp += 3; g.atk += 2; g.def += 1;
    g.hp = g.maxHp; g.mp = g.maxMp;
    say(g, `⬆️ Nível ${g.level}! Vida e mana restauradas, ataque e defesa aumentaram.`);
  }
}
function enemyTurn(g, rng) {
  const e = g.battle.enemy;
  const dmg = Math.max(1, Math.round(e.atk * (0.8 + rng() * 0.5)) - g.def);
  g.hp -= dmg;
  say(g, `${e.icon} ${e.name} acerta você: -${dmg} HP.`);
  if (g.hp <= 0) {
    g.hp = 0; g.over = true; g.battle = null;
    say(g, "☠️ Você caiu na névoa... Comece uma nova jornada.");
  }
}
function winBattle(g) {
  const e = g.battle.enemy;
  g.battle = null; g.kills += 1; g.gold += e.gold;
  say(g, `🏆 ${e.name} derrotado! +${e.xp} XP, +${e.gold} de ouro.`);
  if (rngDrop()) { g.potions += 1; say(g, "🧪 Caiu uma poção de vida!"); }
  gainXp(g, e.xp);
  if (e.boss) {
    g.bossDefeated = true; g.won = true; g.over = true;
    say(g, "🌅 O Senhor da Peste Negra desmorona. A névoa se dissipa sobre Brumalta — você venceu!");
  } else if (g.kills === 3 && !g.crystal) say(g, "🏛️ O selo das ruínas (R) se quebrou. Vá buscar o Cristal do Véu!");
}
let _rng = Math.random;
function rngDrop() { return _rng() < 0.3; }

function battleAction(g, action, rng) {
  rng = rng || Math.random; _rng = rng;
  if (!g.battle || g.over) return g;
  const cls = RPG_CLASSES[g.classId], e = g.battle.enemy;
  if (action === "flee") {
    if (e.boss) { say(g, "👑 Não há fuga do Senhor da Peste!"); enemyTurn(g, rng); return g; }
    const chance = g.classId === "ladino" ? 0.85 : 0.6;
    if (rng() < chance) { say(g, "🏃 Você escapou pela névoa."); g.battle = null; }
    else { say(g, "🚫 Fuga falhou!"); enemyTurn(g, rng); }
    return g;
  }
  if (action === "potion") {
    if (g.potions <= 0) { say(g, "🧪 Sem poções! Compre na vila."); return g; }
    if (g.hp >= g.maxHp) { say(g, "❤️ Vida já está cheia."); return g; }
    g.potions -= 1;
    const heal = Math.min(POTION_HEAL, g.maxHp - g.hp);
    g.hp += heal; say(g, `🧪 Poção usada: +${heal} HP.`);
    enemyTurn(g, rng); return g;
  }
  let mult = 1, label = "⚔️ Ataque";
  if (action === "skill") {
    if (g.mp < cls.skillCost) { say(g, `✨ Mana insuficiente para ${cls.skill} (custa ${cls.skillCost}).`); return g; }
    g.mp -= cls.skillCost; mult = cls.skillMult; label = `✨ ${cls.skill}`;
  } else if (action !== "attack") return g;
  const crit = rng() < 0.15;
  const dmg = Math.max(1, Math.round(g.atk * mult * (0.85 + rng() * 0.4) * (crit ? 1.6 : 1)) - e.def);
  e.hp -= dmg;
  say(g, `${label}: -${dmg} HP no ${e.name}${crit ? " (CRÍTICO!)" : ""}.`);
  g.mp = Math.min(g.maxMp, g.mp + 1);
  if (e.hp <= 0) { winBattle(g); return g; }
  g.battle.turn += 1;
  enemyTurn(g, rng);
  return g;
}

function atVillage(g) { return tileAt(g.x, g.y) === "V" || (g.x <= 2 && g.y <= 2); }
function buyPotion(g) {
  if (g.battle || g.over) return g;
  if (!atVillage(g)) { say(g, "🏠 Volte à vila (V) para comprar poções."); return g; }
  if (g.gold < POTION_PRICE) { say(g, `🪙 Ouro insuficiente: poção custa ${POTION_PRICE}.`); return g; }
  g.gold -= POTION_PRICE; g.potions += 1;
  say(g, `🧪 Poção comprada por ${POTION_PRICE} de ouro. Total: ${g.potions}.`);
  return g;
}
function rest(g) {
  if (g.battle || g.over) return g;
  if (!atVillage(g)) { say(g, "🏠 Só dá para descansar na vila (V)."); return g; }
  if (g.hp >= g.maxHp && g.mp >= g.maxMp) { say(g, "😌 Você já está totalmente descansado."); return g; }
  if (g.gold < REST_PRICE) { say(g, `🪙 Descanso custa ${REST_PRICE} de ouro.`); return g; }
  g.gold -= REST_PRICE; g.hp = g.maxHp; g.mp = g.maxMp;
  say(g, `🛏️ Você descansou na estalagem: vida e mana cheias (-${REST_PRICE} ouro).`);
  return g;
}
function questText(g) {
  if (g.won) return "🌅 Peste Negra derrotada. Brumalta está livre!";
  if (g.bossDefeated) return "Missão concluída.";
  if (!g.crystal && g.kills < 3) return `Missão: derrote criaturas (${g.kills}/3) para abrir as ruínas.`;
  if (!g.crystal) return "Missão: pegue o Cristal do Véu nas ruínas (R).";
  return "Missão final: entre no portão (B) e derrote o Senhor da Peste Negra.";
}

if (typeof module !== "undefined" && module.exports)
  module.exports = { RPG_CLASSES, RPG_ENEMIES, RPG_BOSS, RPG_MAP, tileAt, isWalkable, xpForLevel, createGame, move, battleAction, buyPotion, rest, questText, POTION_PRICE, REST_PRICE };

/* ---------------- Interface (navegador) ---------------- */
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const SAVE_KEY = "peste-rpg-save";
  let game = null;
  try { const raw = localStorage.getItem(SAVE_KEY); if (raw) game = JSON.parse(raw); } catch (e) { /* sem save */ }
  if (!game || !RPG_CLASSES[game.classId]) game = createGame("cavaleiro");

  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(game)); } catch (e) { /* ignore */ } }
  function bar(el, val, max) { el.style.width = Math.max(0, Math.min(100, val / max * 100)) + "%"; }

  function draw() {
    const cv = $("rpg-canvas"); if (!cv) return;
    const ctx = cv.getContext("2d");
    const T = cv.width / RPG_W;
    const colors = { "#": "#1b2a20", T: "#12351f", ".": "#0a1a10", V: "#2a2410", R: "#1d1430", B: "#330d1d" };
    for (let y = 0; y < RPG_H; y++) for (let x = 0; x < RPG_W; x++) {
      const t = tileAt(x, y);
      ctx.fillStyle = colors[t] || colors["."];
      ctx.fillRect(x * T, y * T, T, T);
      ctx.strokeStyle = "rgba(51,255,136,.08)";
      ctx.strokeRect(x * T + .5, y * T + .5, T - 1, T - 1);
      ctx.font = `${T * 0.62}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const icon = { T: "🌲", V: "🏠", R: game.crystal ? "🏛️" : "💎", B: "👑", "#": "🧱" }[t];
      if (icon) ctx.fillText(icon, x * T + T / 2, y * T + T / 2 + 1);
    }
    /* névoa decorativa */
    ctx.fillStyle = "rgba(180,255,210,.05)";
    for (let i = 0; i < 7; i++) ctx.fillRect(((i * 97 + Date.now() / 90) % (cv.width + 160)) - 80, 24 + i * 52, 150, 16);
    /* herói */
    ctx.font = `${T * 0.78}px serif`;
    ctx.shadowColor = "rgba(51,255,136,.9)"; ctx.shadowBlur = 12;
    ctx.fillText(RPG_CLASSES[game.classId].icon, game.x * T + T / 2, game.y * T + T / 2 + 1);
    ctx.shadowBlur = 0;
    if (game.battle) {
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.font = "84px serif";
      ctx.fillText(game.battle.enemy.icon, cv.width / 2, cv.height / 2 - 26);
      ctx.font = "bold 20px monospace"; ctx.fillStyle = "#ffd7e4";
      ctx.fillText(`${game.battle.enemy.name} · HP ${Math.max(0, game.battle.enemy.hp)}/${game.battle.enemy.maxHp}`, cv.width / 2, cv.height / 2 + 44);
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
    $("rpg-hp-text").textContent = `HP ${game.hp}/${game.maxHp}`;
    $("rpg-mp-text").textContent = `MP ${game.mp}/${game.maxMp}`;
    $("rpg-xp-text").textContent = `XP ${game.xp}/${xpForLevel(game.level)}`;
    bar($("rpg-hp-bar"), game.hp, game.maxHp);
    bar($("rpg-mp-bar"), game.mp, game.maxMp);
    bar($("rpg-xp-bar"), game.xp, xpForLevel(game.level));
    $("rpg-stats").textContent = `⚔️ ${game.atk} · 🛡️ ${game.def} · 🪙 ${game.gold} · 🧪 ${game.potions} · ☠️ ${game.kills}${game.crystal ? " · 💎" : ""}`;
    $("rpg-quest").textContent = questText(game);
    $("rpg-skill-btn").textContent = `✨ ${cls.skill} (${cls.skillCost} MP)`;
    const log = $("rpg-log");
    log.innerHTML = game.log.slice(-9).map(l => `<div>${l.replace(/</g, "&lt;")}</div>`).join("");
    log.scrollTop = log.scrollHeight;
    const inBattle = !!game.battle;
    $("rpg-battle").hidden = !inBattle;
    $("rpg-explore").hidden = inBattle || game.over;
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
    $("rpg-buy").addEventListener("click", () => act(() => buyPotion(game)));
    $("rpg-rest").addEventListener("click", () => act(() => rest(game)));
    $("rpg-reset").addEventListener("click", () => act(() => { game = createGame(game.classId); }));
    $("rpg-new").addEventListener("click", () => act(() => { game = createGame(game.classId); }));
    document.addEventListener("keydown", e => {
      const sec = $("rpg"); if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
      const k = keys[e.key];
      if (k && !game.battle && !game.over && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); act(() => move(game, k[0], k[1]));
      }
    });
    setInterval(draw, 900); /* névoa animada */
    render();
  });
  if (typeof window !== "undefined") window.PesteRPG = { createGame, move, battleAction };
}
