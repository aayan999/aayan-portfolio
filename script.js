"use strict";

/* Aayan Faras portfolio interactions.
   Performance choices: no framework, transform/opacity/blur animation only,
   passive scroll handling through requestAnimationFrame, and
   IntersectionObserver instead of scroll-position polling for reveals. */

const root = document.documentElement;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Motion toggle, respecting the visitor's system preference first. */
const motionToggle = document.getElementById("motionToggle");
function setMotion(on) {
  root.dataset.motion = on ? "on" : "off";
  motionToggle.setAttribute("aria-pressed", String(on));
  motionToggle.innerHTML = '<span class="motion-icon" aria-hidden="true">' + (on ? "&#10073;&#10073;" : "&#9654;") + '</span> Motion ' + (on ? "on" : "off");
  try { localStorage.setItem("portfolio-motion", on ? "on" : "off"); } catch (error) { /* private mode */ }
}
let savedMotion = null;
try { savedMotion = localStorage.getItem("portfolio-motion"); } catch (error) { /* private mode */ }
setMotion(savedMotion ? savedMotion === "on" : !prefersReducedMotion.matches);
motionToggle.addEventListener("click", () => setMotion(root.dataset.motion !== "on"));

/* Scroll progress and floating navigation. */
const progressBar = document.getElementById("progressBar");
const siteNav = document.getElementById("siteNav");
let lastScrollY = window.scrollY;
let scrollTicking = false;

function onScrollFrame() {
  const scrollY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = "scaleX(" + (maxScroll > 0 ? scrollY / maxScroll : 0) + ")";

  const scrollingDown = scrollY > lastScrollY + 6;
  const scrollingUp = scrollY < lastScrollY - 6;
  if (scrollingDown && scrollY > 220) siteNav.classList.add("is-hidden");
  if (scrollingUp || scrollY <= 220) siteNav.classList.remove("is-hidden");
  if (Math.abs(scrollY - lastScrollY) > 6) lastScrollY = scrollY;
  scrollTicking = false;
}
window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScrollFrame);
  }
}, { passive: true });
onScrollFrame();

/* Mobile menu. */
const menuButton = document.getElementById("menuButton");
const mobileMenu = document.getElementById("mobileMenu");
function setMenu(open) {
  mobileMenu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
  if (open) siteNav.classList.remove("is-hidden");
}
menuButton.addEventListener("click", () => setMenu(mobileMenu.hidden));
mobileMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !mobileMenu.hidden) setMenu(false);
});

/* Reveal on scroll, once per element. */
const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-in");
      revealObserver.unobserve(entry.target);
    }
  }
}, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

/* Active navigation dot. */
const navLinks = document.querySelectorAll("[data-nav]");
const sectionObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    navLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.nav === entry.target.id));
  }
}, { rootMargin: "-38% 0px -52% 0px" });
["person", "work", "experience"].forEach((id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});

/* Discipline selector with crossfade. */
const disciplines = {
  backend: {
    title: "Designed before it is coded.",
    text: "APIs, databases and caching come first. I model the data, define the contract, then build the interface on top of a system that can explain itself.",
    stack: "Node.js / TypeScript / Express / PostgreSQL / MongoDB / Redis",
    counter: "01 / 03", caption: "Backend systems map"
  },
  ai: {
    title: "AI features with guardrails.",
    text: "Retrieval, structured output, rate limits and daily budgets. The model is one component in a system, never the whole system.",
    stack: "RAG / pgvector / LLM APIs / Structured output / Evals",
    counter: "02 / 03", caption: "Retrieval and guardrails"
  },
  core: {
    title: "Fundamentals under the frameworks.",
    text: "Data structures in C++, operating systems, computer networks, DBMS and SQL. Frameworks change. The mental models underneath do not.",
    stack: "DSA in C++ / OS / Computer Networks / DBMS / SQL",
    counter: "03 / 03", caption: "Fundamentals tree"
  }
};
const disciplineCopy = document.getElementById("disciplineCopy");
const disciplineTitle = document.getElementById("disciplineTitle");
const disciplineText = document.getElementById("disciplineText");
const disciplineStack = document.getElementById("disciplineStack");
const selectorButtons = document.querySelectorAll("[data-discipline]");
const systemDiagram = document.getElementById("systemDiagram");
const diagramCounter = document.getElementById("diagramCounter");
const diagramCaption = document.getElementById("diagramCaption");
let disciplineTimer = null;

selectorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-selected") === "true") return;
    selectorButtons.forEach((item) => item.setAttribute("aria-selected", String(item === button)));
    const next = disciplines[button.dataset.discipline];
    const apply = () => {
      disciplineTitle.textContent = next.title;
      disciplineText.textContent = next.text;
      disciplineStack.textContent = next.stack;
      systemDiagram.dataset.pattern = button.dataset.discipline;
      diagramCounter.textContent = next.counter;
      diagramCaption.textContent = next.caption;
      disciplineCopy.classList.remove("is-switching");
    };
    if (root.dataset.motion === "off") { apply(); return; }
    disciplineCopy.classList.add("is-switching");
    window.clearTimeout(disciplineTimer);
    disciplineTimer = window.setTimeout(apply, 220);
  });
});

/* Accordion: one panel open at a time, height animated in JS so it can
   reverse smoothly, disabled instantly when motion is off. */
const howSteps = document.querySelectorAll("#howSteps li");
document.querySelectorAll(".accordion-item").forEach((item, itemIndex) => {
  const button = item.querySelector("button");
  const panel = item.querySelector(".accordion-panel");
  const icon = button.querySelector(".acc-icon");

  button.addEventListener("click", () => {
    const willOpen = !item.classList.contains("is-open");

    document.querySelectorAll(".accordion-item.is-open").forEach((openItem) => {
      if (openItem === item) return;
      const openButton = openItem.querySelector("button");
      const openPanel = openItem.querySelector(".accordion-panel");
      openItem.classList.remove("is-open");
      openButton.setAttribute("aria-expanded", "false");
      openButton.querySelector(".acc-icon").textContent = "+";
      closePanel(openPanel);
    });

    item.classList.toggle("is-open", willOpen);
    button.setAttribute("aria-expanded", String(willOpen));
    icon.textContent = willOpen ? "-" : "+";
    if (willOpen) howSteps.forEach((step, stepIndex) => step.classList.toggle("is-active", stepIndex === itemIndex));
    if (willOpen) openPanel(panel); else closePanel(panel);
  });
});

function openPanel(panel) {
  panel.hidden = false;
  if (root.dataset.motion === "off") return;
  const targetHeight = panel.scrollHeight;
  panel.animate(
    [{ height: "0px", opacity: 0 }, { height: targetHeight + "px", opacity: 1 }],
    { duration: 520, easing: "cubic-bezier(.22, 1, .36, 1)" }
  );
}
function closePanel(panel) {
  if (root.dataset.motion === "off") { panel.hidden = true; return; }
  const startHeight = panel.scrollHeight;
  const animation = panel.animate(
    [{ height: startHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
    { duration: 420, easing: "cubic-bezier(.22, 1, .36, 1)" }
  );
  animation.onfinish = () => { panel.hidden = true; };
}

/* Interactive hero: smooth layered parallax, cursor glow and magnetic
   buttons. Transform and opacity only, pointer devices only, and fully
   disabled when motion is off. */
const emblem = document.getElementById("emblem");
const hero = document.querySelector(".hero");
const heroContent = document.querySelector(".hero-content");
const heroGlow = document.getElementById("heroGlow");
const finePointer = window.matchMedia("(pointer: fine)");
if (emblem && hero && heroContent && heroGlow && finePointer.matches) {
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  let glowX = window.innerWidth / 2, glowY = window.innerHeight / 2;
  let glowCurrentX = glowX, glowCurrentY = glowY;
  let rafId = null;
  const animateHero = () => {
    currentX += (targetX - currentX) * 0.065;
    currentY += (targetY - currentY) * 0.065;
    glowCurrentX += (glowX - glowCurrentX) * 0.11;
    glowCurrentY += (glowY - glowCurrentY) * 0.11;
    emblem.style.translate = (currentX * 30) + "px " + (currentY * 22) + "px";
    heroContent.style.translate = (currentX * -8) + "px " + (currentY * -6) + "px";
    heroGlow.style.transform = "translate(" + (glowCurrentX - 280) + "px, " + (glowCurrentY - 280) + "px)";
    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001 || Math.abs(glowX - glowCurrentX) > 0.5 || Math.abs(glowY - glowCurrentY) > 0.5) {
      rafId = requestAnimationFrame(animateHero);
    } else {
      rafId = null;
    }
  };
  const startHeroAnimation = () => { if (!rafId) rafId = requestAnimationFrame(animateHero); };
  hero.addEventListener("pointermove", (event) => {
    if (root.dataset.motion === "off") return;
    const rect = hero.getBoundingClientRect();
    targetX = (event.clientX / window.innerWidth - 0.5) * 2;
    targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    glowX = event.clientX - rect.left;
    glowY = event.clientY - rect.top;
    hero.classList.add("is-interactive");
    startHeroAnimation();
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    targetX = 0; targetY = 0;
    hero.classList.remove("is-interactive");
    startHeroAnimation();
  }, { passive: true });
  document.querySelectorAll(".button, .nav-contact, .menu-button").forEach((element) => {
    element.addEventListener("pointermove", (event) => {
      if (root.dataset.motion === "off") return;
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.16;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.22;
      element.style.translate = x + "px " + y + "px";
    }, { passive: true });
    element.addEventListener("pointerleave", () => { element.style.translate = ""; }, { passive: true });
  });
}

document.getElementById("year").textContent = String(new Date().getFullYear());
