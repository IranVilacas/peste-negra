"use strict";
(function () {
  const { PROJECTS, CATEGORIES, filterProjects, stats } = window.PortfolioData;
  const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  // Typing effect
  const lines = ["Java/Spring · C#/.NET · Python · SQL · React",
    "cibersegurança defensiva com testes",
    "apps mobile, games e automação",
    "buscando oportunidade júnior — disponibilidade imediata"];
  const typed = document.getElementById("typed");
  let li = 0, ci = 0, deleting = false;
  function tick() {
    const line = lines[li];
    typed.textContent = line.slice(0, ci);
    if (!deleting && ci < line.length) { ci++; setTimeout(tick, 45); }
    else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
    else if (ci > 0) { ci--; setTimeout(tick, 22); }
    else { deleting = false; li = (li + 1) % lines.length; setTimeout(tick, 350); }
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) typed.textContent = lines[0];
  else tick();

  // Hero stats
  const s = stats();
  document.getElementById("hero-stats").innerHTML =
    `<span class="stat"><b>${s.total}</b> projetos públicos</span>` +
    Object.entries(s.byCategory).map(([k, v]) => `<span class="stat"><b>${v}</b> ${esc(k)}</span>`).join("");

  // Filters + grid
  let category = "todos";
  const filtersEl = document.getElementById("filters");
  filtersEl.innerHTML = CATEGORIES.map(c =>
    `<button type="button" data-cat="${c}" class="${c === category ? "active" : ""}">${c}</button>`).join("");
  const grid = document.getElementById("grid"), count = document.getElementById("count"),
        empty = document.getElementById("empty"), search = document.getElementById("search");
  function render() {
    const list = filterProjects(category, search.value);
    count.textContent = `$ ls projetos/${category} — ${list.length} resultado(s)`;
    empty.hidden = list.length > 0;
    grid.innerHTML = list.map(p => `
      <article class="card">
        <span class="cat">${esc(p.category)}</span>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="tags">${p.stack.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">abrir no GitHub ↗</a>
      </article>`).join("");
  }
  filtersEl.addEventListener("click", e => {
    const btn = e.target.closest("button[data-cat]"); if (!btn) return;
    category = btn.dataset.cat;
    filtersEl.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === btn));
    render();
  });
  search.addEventListener("input", render);
  render();

  // Interactive terminal
  const out = document.getElementById("term-out");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-input");
  function print(text, cls) {
    const div = document.createElement("div");
    if (cls) div.className = cls;
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }
  print("bem-vindo à Peste Negra, terminal do portfólio de Iran Vilacas. digite 'help'.");
  const commands = {
    help: () => "comandos: help · sobre · projetos · seguranca · games · contato · github · clear",
    sobre: () => "Iran Vilacas — Analista de Desenvolvimento Jr., Sistemas de Informação (Estácio 2023–2026), Rio das Ostras/RJ.",
    projetos: () => PROJECTS.map(p => "- " + p.name).join("\n"),
    seguranca: () => filterProjects("seguranca", "").map(p => "- " + p.name).join("\n"),
    games: () => filterProjects("games", "").map(p => "- " + p.name).join("\n"),
    contato: () => "GitHub: github.com/IranVilacas · LinkedIn: linkedin.com/in/iran-vilacas-0ba99320a",
    github: () => { window.open("https://github.com/IranVilacas", "_blank", "noopener"); return "abrindo github.com/IranVilacas ..."; },
    clear: () => { out.innerHTML = ""; return ""; }
  };
  form.addEventListener("submit", e => {
    e.preventDefault();
    const raw = input.value.trim();
    print("peste-negra:~$ " + raw, "cmd");
    input.value = "";
    if (!raw) return;
    const fn = commands[raw.toLowerCase()];
    print(fn ? fn() : `comando não encontrado: ${raw} — digite 'help'`);
  });
})();
