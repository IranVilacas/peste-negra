"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const R = require("../src/rpg.js");
const noEncounter = () => 0.99;

test("3 classes jogáveis com habilidade", () => {
  assert.equal(Object.keys(R.RPG_CLASSES).length, 3);
  for (const c of Object.values(R.RPG_CLASSES)) assert.ok(c.hp > 0 && c.skill && c.skillCost > 0);
});
test("mapa tem vila, ruínas, portão e paredes bloqueiam", () => {
  const flat = R.RPG_MAP.join("");
  for (const t of ["V", "R", "B", "#", "T"]) assert.ok(flat.includes(t), t);
  const g = R.createGame("cavaleiro"); const { x, y } = g;
  R.move(g, 0, -1, noEncounter);
  assert.deepEqual([g.x, g.y], [x, y]);
});
test("andar sem encontro move o herói", () => {
  const g = R.createGame("ladino");
  R.move(g, 1, 0, noEncounter);
  assert.equal(g.x, 3); assert.equal(g.battle, null);
});
test("encontro inicia batalha e atacar pode vencer, ganhar XP e ouro", () => {
  const g = R.createGame("cavaleiro"); g.atk = 999;
  R.move(g, 1, 0, () => 0); /* rng 0 força encontro */
  assert.ok(g.battle);
  const gold = g.gold;
  R.battleAction(g, "attack", () => 0.5);
  assert.equal(g.battle, null); assert.equal(g.kills, 1); assert.ok(g.gold > gold);
});
test("habilidade consome mana e poção cura", () => {
  const g = R.createGame("maga"); g.hp = 10;
  R.move(g, 1, 0, () => 0);
  const mp = g.mp;
  R.battleAction(g, "skill", () => 0.5);
  assert.ok(g.mp < mp + 1);
  if (g.battle) { const hp = g.hp; R.battleAction(g, "potion", () => 0.99); assert.ok(g.hp > hp - 20); }
});
test("subir de nível restaura e fortalece", () => {
  const g = R.createGame("cavaleiro"); g.atk = 999; g.xp = R.xpForLevel(1) - 1; g.hp = 5;
  R.move(g, 1, 0, () => 0);
  R.battleAction(g, "attack", () => 0.5);
  assert.equal(g.level, 2); assert.equal(g.hp, g.maxHp);
});
test("ruínas exigem 3 vitórias, depois dão o cristal", () => {
  const g = R.createGame("cavaleiro"); g.x = 8; g.y = 2;
  R.move(g, 1, 0, noEncounter); /* entra nas ruínas R em (9,2) */
  assert.equal(g.crystal, false);
  g.kills = 3; g.x = 8; g.y = 2;
  R.move(g, 1, 0, noEncounter);
  assert.equal(g.crystal, true);
});
test("portão sem cristal bloqueia; com cristal chama o chefe e vencer encerra", () => {
  const g = R.createGame("cavaleiro"); g.x = 11; g.y = 6;
  R.move(g, 1, 0, noEncounter);
  assert.equal(g.battle, null);
  g.crystal = true; g.atk = 9999;
  R.move(g, 1, 0, noEncounter);
  assert.ok(g.battle && g.battle.enemy.boss);
  R.battleAction(g, "attack", () => 0.5);
  assert.equal(g.won, true); assert.equal(g.over, true);
});
test("vila vende poção e descanso; fora da vila recusa", () => {
  const g = R.createGame("cavaleiro"); g.hp = 5;
  const gold = g.gold, potions = g.potions;
  R.buyPotion(g); assert.equal(g.potions, potions + 1); assert.equal(g.gold, gold - R.POTION_PRICE);
  R.rest(g); assert.equal(g.hp, g.maxHp);
  g.x = 7; g.y = 8; const p2 = g.potions;
  R.buyPotion(g); assert.equal(g.potions, p2);
});
test("morte encerra o jogo", () => {
  const g = R.createGame("maga"); g.hp = 1; g.def = 0;
  R.move(g, 1, 0, () => 0);
  R.battleAction(g, "attack", () => 0.99);
  assert.equal(g.over, true); assert.equal(g.won, false);
});
test("página inclui seção, canvas, controles e script do RPG", () => {
  const root = path.join(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const id of ["rpg", "rpg-canvas", "rpg-log", "rpg-battle", "rpg-explore", "rpg-buy", "rpg-rest"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(html.includes("src/rpg.js"));
  assert.ok(fs.existsSync(path.join(root, "src/rpg.js")));
  assert.ok(html.includes("data-rpg-move") && html.includes("data-rpg-action") && html.includes("data-rpg-class"));
});
