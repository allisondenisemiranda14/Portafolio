// =========================================================
// Portafolio · JavaScript
// 1) Menú en celulares
// 2) Año actual en el pie de página
// 3) Botón modo claro / oscuro (recuerda tu elección)
// 4) Marca la sección actual en el menú
// 5) Aparición suave, contadores y barra de progreso
// 6) Texto que se escribe solo en la portada
// 7) Efecto de brillo e inclinación en las tarjetas
// =========================================================

const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Menú en celulares
const menuButton = document.getElementById("menu-btn");
const menu = document.getElementById("menu");

menuButton.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("abierto");
  menuButton.setAttribute("aria-expanded", isOpen);
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.classList.remove("abierto");
    menuButton.setAttribute("aria-expanded", false);
  });
});

// 2. Año actual
document.getElementById("anio").textContent = new Date().getFullYear();

// 3. Modo claro / oscuro
const themeButton = document.getElementById("theme-btn");
const root = document.documentElement;
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function currentTheme() {
  return root.dataset.theme || (darkQuery.matches ? "dark" : "light");
}

function showTheme() {
  const dark = currentTheme() === "dark";
  themeButton.textContent = dark ? "☀️" : "🌙";
  themeButton.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
}

try {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") root.dataset.theme = saved;
} catch (e) { /* sin almacenamiento */ }

themeButton.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) { /* ignorar */ }
  showTheme();
});
showTheme();

// 4. Sección actual en el menú
const links = [...menu.querySelectorAll("a")];
const sections = links
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((link) =>
            link.classList.toggle("activo", link.getAttribute("href") === "#" + entry.target.id)
          );
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((section) => spy.observe(section));
}

// 5a. Contadores animados
function contar(el) {
  const meta = parseInt(el.dataset.count, 10);
  if (reducirMovimiento || isNaN(meta)) { el.textContent = meta; return; }
  const duracion = 1200;
  const inicio = performance.now();
  el.textContent = "0";
  (function paso(ahora) {
    const t = Math.min((ahora - inicio) / duracion, 1);
    el.textContent = Math.round(meta * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(paso);
  })(inicio);
}

// 5b. Aparición suave al hacer scroll
if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          entry.target.querySelectorAll("[data-count]").forEach(contar);
          reveal.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document
    .querySelectorAll(".card, .historia, .puesto, .grupos > div, .datos-rapidos li, .dato, .codigo")
    .forEach((el) => {
      el.classList.add("reveal");
      reveal.observe(el);
    });
} else {
  document.querySelectorAll("[data-count]").forEach(contar);
}

// 5c. Barra de progreso de lectura
const barra = document.getElementById("progreso");
function actualizarBarra() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  barra.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
}
window.addEventListener("scroll", actualizarBarra, { passive: true });
actualizarBarra();

// 6. Texto que se escribe solo
const typed = document.getElementById("typed");
if (typed && !reducirMovimiento) {
  const palabras = typed.dataset.words.split("|");
  let i = 0, j = 0, borrando = false;
  (function escribir() {
    const palabra = palabras[i];
    j += borrando ? -1 : 1;
    typed.textContent = palabra.slice(0, j);
    let espera = borrando ? 40 : 85;
    if (!borrando && j === palabra.length) { borrando = true; espera = 1600; }
    else if (borrando && j === 0) { borrando = false; i = (i + 1) % palabras.length; espera = 350; }
    setTimeout(escribir, espera);
  })();
}

// 7. Brillo que sigue al mouse e inclinación suave en tarjetas
if (window.matchMedia("(hover: hover)").matches && !reducirMovimiento) {
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty("--mx", x + "px");
      card.style.setProperty("--my", y + "px");
      const rx = ((y / r.height) - 0.5) * -5;
      const ry = ((x / r.width) - 0.5) * 5;
      card.style.transform = "perspective(800px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-4px)";
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  });
}
