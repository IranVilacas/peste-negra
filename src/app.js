"use strict";
(function () {
  const { PROJECTS, CATEGORIES, filterProjects, stats } = window.PortfolioData;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);

  // Toast
  let toastTimer;
  function toast(msg) {
    const el = $("toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }
  function copyText(text, okMsg) {
    const done = () => toast(okMsg);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => toast(text));
    else toast(text);
  }

  // Themes (persisted)
  const THEMES = ["verde", "ciano", "magenta", "ambar"];
  function setTheme(name, announce) {
    if (!THEMES.includes(name)) return false;
    document.documentElement.dataset.theme = name;
    try { localStorage.setItem("iran-theme", name); } catch (e) { /* sem storage */ }
    document.querySelectorAll("[data-theme-btn]").forEach(b => b.classList.toggle("active", b.dataset.themeBtn === name));
    if (announce) toast("tema aplicado: " + name);
    return true;
  }
  let savedTheme = "verde";
  try { savedTheme = localStorage.getItem("iran-theme") || "verde"; } catch (e) { /* sem storage */ }
  setTheme(savedTheme, false);
  document.querySelectorAll("[data-theme-btn]").forEach(b =>
    b.addEventListener("click", () => setTheme(b.dataset.themeBtn, true)));

  // Clock
  const clock = $("clock");
  function tickClock() { clock.textContent = new Date().toLocaleTimeString("pt-BR"); }
  tickClock(); setInterval(tickClock, 1000);

  // Matrix rain
  const canvas = $("matrix");
  if (!reduced && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const chars = "01<>/\\{}[]#$IRANVILACAS*+=".split("");
    let cols = [], raf = null, last = 0;
    function resize() {
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
      cols = Array.from({ length: Math.floor(canvas.width / 18) }, () => Math.random() * -60);
    }
    function draw(t) {
      raf = requestAnimationFrame(draw);
      if (t - last < 66 || document.hidden) return;
      last = t;
      ctx.fillStyle = "rgba(5,8,7,0.16)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = "15px monospace";
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--green").trim() || "#33ff88";
      cols.forEach((y, i) => {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * 18, y * 18);
        cols[i] = y * 18 > canvas.height && Math.random() > 0.976 ? 0 : y + 1;
      });
    }
    resize(); window.addEventListener("resize", resize); raf = requestAnimationFrame(draw);
  }

  // Cursor glow
  const glow = $("glow");
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", e => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; }, { passive: true });
  } else glow.style.display = "none";

  // Scroll progress + back to top + reveal
  const progress = $("progress"), toTop = $("to-top");
  window.addEventListener("scroll", () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    toTop.classList.toggle("show", h.scrollTop > 600);
  }, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
  } else document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));

  // Glitch title
  const title = $("title");
  title.addEventListener("click", () => {
    title.classList.add("burst"); toast("⚡ glitch ativado — IRAN_VILACAS v3.0");
    setTimeout(() => title.classList.remove("burst"), 900);
  });

  // Typing effect
  const lines = ["Java/Spring · C#/.NET · Python · SQL · React",
    "cibersegurança defensiva com testes",
    "marketplace, apps mobile e games originais",
    "buscando oportunidade júnior — disponibilidade imediata"];
  const typed = $("typed");
  let li = 0, ci = 0, deleting = false;
  function tick() {
    const line = lines[li];
    typed.textContent = line.slice(0, ci);
    if (!deleting && ci < line.length) { ci++; setTimeout(tick, 45); }
    else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
    else if (ci > 0) { ci--; setTimeout(tick, 22); }
    else { deleting = false; li = (li + 1) % lines.length; setTimeout(tick, 350); }
  }
  if (reduced) typed.textContent = lines[0]; else tick();

  // Hero stats with animated counters
  const s = stats();
  $("hero-stats").innerHTML =
    `<span class="stat"><b data-count="${s.total}">0</b> projetos públicos</span>` +
    Object.entries(s.byCategory).map(([k, v]) => `<span class="stat"><b data-count="${v}">0</b> ${esc(k)}</span>`).join("");
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = Number(el.dataset.count);
    if (reduced) { el.textContent = target; return; }
    const start = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - start) / 900);
      el.textContent = Math.round(target * p);
      if (p < 1) requestAnimationFrame(step);
    })(start);
  });

  // Stack ticker
  const stackItems = [...new Set(PROJECTS.flatMap(p => p.stack))];
  const tickerHTML = stackItems.map(t => `<span><b>&gt;</b> ${esc(t)}</span>`).join("");
  $("ticker").innerHTML = tickerHTML + tickerHTML;

  // Spotlight carousel
  const FEATURED = ["Lojuna Marketplace", "Santuários de Éter", "Vínculo", "Benefits Incident Response Lab", "Torres do Eclipse", "Fiscal NFSe/NFCe .NET + Kafka"];
  const ICONS = { seguranca: "🛡", backend: "⚙", fullstack: "🧩", mobile: "📱", games: "🎮", dados: "📊" };
  const featured = FEATURED.map(n => PROJECTS.find(p => p.name === n)).filter(Boolean);
  let spotIdx = 0, spotTimer = null;
  const spotDots = $("spot-dots");
  spotDots.innerHTML = featured.map((p, i) =>
    `<button type="button" data-spot="${i}" aria-label="Destaque: ${esc(p.name)}"></button>`).join("");
  function showSpot(i) {
    spotIdx = (i + featured.length) % featured.length;
    const p = featured[spotIdx];
    const box = $("spotlight");
    box.classList.remove("spot-fade"); void box.offsetWidth; box.classList.add("spot-fade");
    $("spot-cat").textContent = p.category + " · destaque " + (spotIdx + 1) + "/" + featured.length;
    $("spot-name").textContent = p.name;
    $("spot-desc").textContent = p.desc;
    $("spot-tags").innerHTML = p.stack.map(t => `<span class="tag">${esc(t)}</span>`).join("");
    $("spot-link").href = p.url;
    $("spot-icon").textContent = ICONS[p.category] || "◆";
    spotDots.querySelectorAll("button").forEach((b, j) => b.classList.toggle("active", j === spotIdx));
  }
  function spotAuto() {
    clearInterval(spotTimer);
    if (!reduced) spotTimer = setInterval(() => { if (!document.hidden) showSpot(spotIdx + 1); }, 5200);
  }
  $("spot-prev").addEventListener("click", () => { showSpot(spotIdx - 1); spotAuto(); });
  $("spot-next").addEventListener("click", () => { showSpot(spotIdx + 1); spotAuto(); });
  spotDots.addEventListener("click", e => {
    const b = e.target.closest("button[data-spot]"); if (!b) return;
    showSpot(Number(b.dataset.spot)); spotAuto();
  });
  $("spotlight").addEventListener("pointerenter", () => clearInterval(spotTimer));
  $("spotlight").addEventListener("pointerleave", spotAuto);
  showSpot(0); spotAuto();

  // Favorites (persisted)
  let favorites = new Set();
  try { favorites = new Set(JSON.parse(localStorage.getItem("iran-favs") || "[]")); } catch (e) { favorites = new Set(); }
  function saveFavs() { try { localStorage.setItem("iran-favs", JSON.stringify([...favorites])); } catch (e) { /* sem storage */ } }

  // Filters + grid
  let category = "todos", onlyFavs = false;
  const filtersEl = $("filters");
  filtersEl.innerHTML = CATEGORIES.map(c =>
    `<button type="button" data-cat="${c}" class="${c === category ? "active" : ""}">${c}</button>`).join("");
  const grid = $("grid"), count = $("count"), empty = $("empty"),
        search = $("search"), sort = $("sort");
  function render() {
    let list = filterProjects(category, search.value);
    if (onlyFavs) list = list.filter(p => favorites.has(p.url));
    if (sort.value === "nome") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (sort.value === "categoria") list = [...list].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name, "pt-BR"));
    count.textContent = `$ ls projetos/${category}${onlyFavs ? " --favoritos" : ""} — ${list.length} resultado(s) · ★ ${favorites.size} favorito(s)`;
    empty.hidden = list.length > 0;
    grid.innerHTML = list.map((p, i) => `
      <article class="card" style="animation-delay:${Math.min(i * 45, 450)}ms">
        <span class="num">#${String(i + 1).padStart(2, "0")}</span>
        <button type="button" class="fav ${favorites.has(p.url) ? "on" : ""}" data-fav="${esc(p.url)}" aria-label="Favoritar ${esc(p.name)}" aria-pressed="${favorites.has(p.url)}">${favorites.has(p.url) ? "★" : "☆"}</button>
        <span class="cat">${ICONS[p.category] || "◆"} ${esc(p.category)}</span>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="tags">${p.stack.map(t => `<button type="button" class="tag" data-tag="${esc(t)}" title="Filtrar por ${esc(t)}">${esc(t)}</button>`).join("")}</div>
        <div class="card-actions">
          <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">abrir no GitHub ↗</a>
          <button type="button" class="copy-btn" data-copy="${esc(p.url)}">copiar link</button>
        </div>
      </article>`).join("");
  }
  filtersEl.addEventListener("click", e => {
    const btn = e.target.closest("button[data-cat]"); if (!btn) return;
    category = btn.dataset.cat;
    filtersEl.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === btn));
    render();
  });
  search.addEventListener("input", render);
  sort.addEventListener("change", render);
  const favToggle = $("fav-toggle");
  favToggle.addEventListener("click", () => {
    onlyFavs = !onlyFavs;
    favToggle.classList.toggle("active", onlyFavs);
    favToggle.setAttribute("aria-pressed", String(onlyFavs));
    render();
    if (onlyFavs && favorites.size === 0) toast("nenhum favorito ainda — toque na ☆ de um projeto");
  });
  const viewToggle = $("view-toggle");
  viewToggle.addEventListener("click", () => {
    const list = grid.classList.toggle("list");
    viewToggle.textContent = list ? "▦ grade" : "☰ lista";
    viewToggle.setAttribute("aria-pressed", String(list));
  });
  grid.addEventListener("click", e => {
    const fav = e.target.closest("button[data-fav]");
    if (fav) {
      const url = fav.dataset.fav;
      if (favorites.has(url)) { favorites.delete(url); toast("removido dos favoritos"); }
      else { favorites.add(url); toast("★ adicionado aos favoritos"); }
      saveFavs(); render(); return;
    }
    const tag = e.target.closest("button[data-tag]");
    if (tag) { search.value = tag.dataset.tag; render(); toast("filtrando por: " + tag.dataset.tag); return; }
    const cp = e.target.closest("button[data-copy]");
    if (cp) copyText(cp.dataset.copy, "link do projeto copiado ✓");
  });
  // 3D tilt on cards
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    grid.addEventListener("pointermove", e => {
      const card = e.target.closest(".card"); if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-3px)`;
    });
    grid.addEventListener("pointerout", e => {
      const card = e.target.closest(".card");
      if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
    });
  }
  render();

  // Skills filter projects
  $("skills").addEventListener("click", e => {
    const b = e.target.closest("button[data-skill]"); if (!b) return;
    const skill = b.dataset.skill;
    if (CATEGORIES.includes(skill)) {
      category = skill; search.value = "";
      filtersEl.querySelectorAll("button").forEach(x => x.classList.toggle("active", x.dataset.cat === skill));
    } else search.value = skill;
    render();
    document.getElementById("projetos").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  });

  // Random project -> spotlight if featured, else open search result
  function randomProject() {
    const p = PROJECTS[Math.floor(Math.random() * PROJECTS.length)];
    const idx = featured.findIndex(f => f.url === p.url);
    if (idx >= 0) { showSpot(idx); spotAuto(); }
    else {
      category = "todos"; search.value = p.name;
      filtersEl.querySelectorAll("button").forEach(x => x.classList.toggle("active", x.dataset.cat === "todos"));
      render();
    }
    toast("🎲 projeto sorteado: " + p.name);
    document.getElementById(idx >= 0 ? "destaque" : "projetos").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    return p;
  }
  $("random-btn").addEventListener("click", randomProject);
  $("copy-site").addEventListener("click", () => copyText(location.href.split("#")[0], "link do site copiado ✓"));

  // Interactive terminal: history, tab-complete, chips, more commands
  const out = $("term-out"), form = $("term-form"), input = $("term-input");
  function print(text, cls) {
    const div = document.createElement("div");
    if (cls) div.className = cls;
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }
  print("bem-vindo ao portfólio de Iran Vilacas v3.0. digite 'help'.");
  const commands = {
    help: () => "comandos: help · sobre · projetos · seguranca · games · rpg · destaque · aleatorio · favoritos · skills · tema <verde|ciano|magenta|ambar> · data · contato · github · linkedin · iran · experiencia · tecnologias · codigo · clear",
    sobre: () => "Iran Vilacas — Analista de Desenvolvimento Jr., Sistemas de Informação (Estácio 2023–2026), Rio das Ostras/RJ.",
    projetos: () => PROJECTS.map(p => "- " + p.name).join("\n"),
    seguranca: () => filterProjects("seguranca", "").map(p => "- " + p.name).join("\n"),
    games: () => filterProjects("games", "").map(p => "- " + p.name).join("\n"),
    rpg: () => { document.getElementById("rpg").scrollIntoView({behavior:"smooth"}); return "🎮 Crônicas de Iran Vilacas: explore, lute por turno e derrote o Senhor da Névoa!"; },
    destaque: () => { showSpot(spotIdx + 1); spotAuto(); return "destaque agora: " + featured[spotIdx].name; },
    aleatorio: () => "🎲 " + randomProject().name,
    favoritos: () => favorites.size ? PROJECTS.filter(p => favorites.has(p.url)).map(p => "★ " + p.name).join("\n") : "nenhum favorito ainda — toque na ☆ de um projeto.",
    skills: () => "Java/Spring · C#/.NET · Python · SQL · React/TypeScript · Angular · Expo · Kafka/RabbitMQ · cibersegurança defensiva",
    tema: arg => setTheme((arg || "").toLowerCase(), true) ? "tema aplicado: " + arg.toLowerCase() : "uso: tema verde|ciano|magenta|ambar",
    data: () => new Date().toLocaleString("pt-BR"),
    contato: () => "GitHub: github.com/IranVilacas · LinkedIn: linkedin.com/in/iran-vilacas-0ba99320a",
    github: () => { window.open("https://github.com/IranVilacas", "_blank", "noopener"); return "abrindo github.com/IranVilacas ..."; },
    linkedin: () => { window.open("https://www.linkedin.com/in/iran-vilacas-0ba99320a/", "_blank", "noopener"); return "abrindo LinkedIn ..."; },
    iran: () => { title.classList.add("burst"); setTimeout(() => title.classList.remove("burst"), 1200); return "⚡ IRAN_VILACAS v3.0 — glitch ativado."; },
    experiencia: () => { document.getElementById("experiencia").scrollIntoView({behavior:"smooth"}); return "🎓 Estácio 2023–2026 · Alura Java/Spring/microsserviços/IA/segurança · bootcamp Microsoft AI-103 · projetos públicos com testes."; },
    tecnologias: () => { document.getElementById("tecnologias").scrollIntoView({behavior:"smooth"}); return "⚙️ Java/Spring · C#/.NET · Python · React/TypeScript · Angular · Expo · SQL · Kafka/RabbitMQ · segurança defensiva."; },
    codigo: () => { document.getElementById("codigo").scrollIntoView({behavior:"smooth"}); return "💻 vitrine de código: github.com/IranVilacas/build-your-own-cs-hub"; },
    clear: () => { out.innerHTML = ""; return ""; }
  };
  const history = []; let histIdx = -1;
  function run(raw) {
    print("iran-vilacas:~$ " + raw, "cmd");
    if (!raw) return;
    history.unshift(raw); histIdx = -1;
    const [cmd, ...rest] = raw.toLowerCase().split(/\s+/);
    const fn = commands[cmd];
    const result = fn ? fn(rest.join(" ")) : `comando não encontrado: ${raw} — digite 'help'`;
    if (result) print(result);
  }
  form.addEventListener("submit", e => { e.preventDefault(); const raw = input.value.trim(); input.value = ""; run(raw); });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowUp") { e.preventDefault(); if (histIdx < history.length - 1) input.value = history[++histIdx] || ""; }
    else if (e.key === "ArrowDown") { e.preventDefault(); histIdx = Math.max(-1, histIdx - 1); input.value = histIdx >= 0 ? history[histIdx] : ""; }
    else if (e.key === "Tab") {
      e.preventDefault();
      const partial = input.value.trim().toLowerCase();
      const match = Object.keys(commands).find(c => c.startsWith(partial) && partial);
      if (match) input.value = match;
    }
  });
  const chips = ["help", "destaque", "aleatorio", "seguranca", "games", "rpg", "tema magenta", "favoritos", "contato"];
  $("term-chips").innerHTML = chips.map(c => `<button type="button" data-cmd="${c}">$ ${c}</button>`).join("");
  $("term-chips").addEventListener("click", e => {
    const b = e.target.closest("button[data-cmd]"); if (b) run(b.dataset.cmd);
  });

  // Parallax/tilt leve no logotipo do hero
  const heroLogo = $("hero-logo");
  if (heroLogo && !reduced && window.matchMedia("(pointer: fine)").matches) {
    heroLogo.addEventListener("pointermove", e => {
      const r = heroLogo.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      heroLogo.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`;
    });
    heroLogo.addEventListener("pointerleave", () => { heroLogo.style.transform = ""; });
  }
})();
