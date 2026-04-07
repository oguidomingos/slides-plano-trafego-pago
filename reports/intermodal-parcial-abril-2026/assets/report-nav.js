(function() {
  const SLIDES = [
    "slides/01-capa.html",
    "slides/02-performance.html",
    "slides/03-leitura-executiva.html",
    "slides/04-o-que-falta.html",
    "slides/05-proximos-passos.html"
  ];

  const path = location.pathname.split("/reports/intermodal-parcial-abril-2026/")[1] || "index.html";
  const current = path === "index.html" ? SLIDES[0] : path;
  const idx = SLIDES.indexOf(current);

  function createNav() {
    if (idx === -1) return;

    const nav = document.createElement("div");
    nav.className = "slide-nav";

    if (idx > 0) {
      const prev = document.createElement("a");
      prev.href = "../" + SLIDES[idx - 1];
      prev.className = "slide-nav-btn";
      prev.textContent = "←";
      nav.appendChild(prev);
    }

    const counter = document.createElement("span");
    counter.className = "slide-nav-counter";
    counter.textContent = (idx + 1) + " / " + SLIDES.length;
    nav.appendChild(counter);

    if (idx < SLIDES.length - 1) {
      const next = document.createElement("a");
      next.href = "../" + SLIDES[idx + 1];
      next.className = "slide-nav-btn";
      next.textContent = "→";
      nav.appendChild(next);
    }

    const home = document.createElement("a");
    home.href = "../index.html";
    home.className = "slide-nav-home";
    home.textContent = "Índice";
    nav.appendChild(home);

    document.body.appendChild(nav);
  }

  function fillData() {
    const data = window.REPORT_DATA;
    if (!data) return;
    document.querySelectorAll("[data-bind]").forEach(function(el) {
      const key = el.getAttribute("data-bind");
      const value = key.split(".").reduce(function(acc, part) {
        return acc && acc[part];
      }, data);
      if (typeof value === "string") {
        el.textContent = value;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function() {
      fillData();
      createNav();
    });
  } else {
    fillData();
    createNav();
  }
})();
