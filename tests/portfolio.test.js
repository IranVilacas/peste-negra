"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { PROJECTS, CATEGORIES, filterProjects, stats } = require("../src/projects.js");

test("tem pelo menos 15 projetos", () => assert.ok(PROJECTS.length >= 15));
test("inclui projetos recentes Lojuna, Santuários de Éter e o próprio site", () => {
  const names = PROJECTS.map(p => p.name);
  for (const n of ["Lojuna Marketplace", "Santuários de Éter", "Peste Negra (este site)"])
    assert.ok(names.includes(n), n);
});
test("v2 interativa: matrix, temas, destaque, favoritos e terminal turbinado", () => {
  const root = path.join(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const app = fs.readFileSync(path.join(root, "src/app.js"), "utf8");
  const css = fs.readFileSync(path.join(root, "src/styles.css"), "utf8");
  for (const id of ["matrix", "spotlight", "term-chips", "fav-toggle", "view-toggle", "sort", "random-btn", "to-top", "toast", "clock"])
    assert.ok(html.includes(`id="${id}"`), id);
  for (const feat of ["peste-theme", "peste-favs", "ArrowUp", "Tab", "aleatorio", "destaque", "tema"])
    assert.ok(app.includes(feat), feat);
  for (const theme of ["ciano", "magenta", "ambar"])
    assert.ok(css.includes(`data-theme="${theme}"`), theme);
});
test("todo projeto tem nome, descrição, stack e URL do GitHub de Iran", () => {
  for (const p of PROJECTS) {
    assert.ok(p.name && p.desc.length > 30, p.name);
    assert.ok(Array.isArray(p.stack) && p.stack.length > 0, p.name);
    assert.match(p.url, /^https:\/\/github\.com\/IranVilacas\/[\w.-]+$/);
  }
});
test("categorias são válidas e todas têm projeto", () => {
  for (const p of PROJECTS) assert.ok(CATEGORIES.includes(p.category), p.category);
  for (const c of CATEGORIES.slice(1)) assert.ok(filterProjects(c, "").length > 0, c);
});
test("filtro por categoria e busca funcionam", () => {
  assert.ok(filterProjects("games", "").every(p => p.category === "games"));
  assert.ok(filterProjects("todos", "kafka").some(p => p.name.includes("Kafka")));
  assert.equal(filterProjects("todos", "xyz-inexistente").length, 0);
  assert.equal(filterProjects("todos", "").length, PROJECTS.length);
});
test("stats soma o total", () => {
  const s = stats();
  assert.equal(Object.values(s.byCategory).reduce((a, b) => a + b, 0), s.total);
});
test("sem duplicados de nome ou URL", () => {
  assert.equal(new Set(PROJECTS.map(p => p.name)).size, PROJECTS.length);
  assert.equal(new Set(PROJECTS.map(p => p.url)).size, PROJECTS.length);
});
test("conteúdo original: sem marca ou vazamento de terceiros", () => {
  const root = path.join(__dirname, "..");
  const files = ["index.html", "src/projects.js", "src/app.js", "README.md"];
  const all = files.map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n").toLowerCase();
  for (const banned of ["cyberleek", "portwatch", "gta", "leaks", "vodka", "fatal model"])
    assert.ok(!all.includes(banned), banned);
});
test("index referencia css e scripts existentes", () => {
  const root = path.join(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const ref of ["src/styles.css", "src/projects.js", "src/app.js"]) {
    assert.ok(html.includes(ref), ref);
    assert.ok(fs.existsSync(path.join(root, ref)), ref);
  }
});
