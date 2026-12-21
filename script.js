/* =========================================================
   PORTFOLIO — Christ Anderson
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Configuration ---------- */
  const CONTACT_EMAIL = "votre.email@exemple.com"; // <-- à modifier (utilisé par le formulaire)
  const ROLES = ["Cloud & Infrastructure", "Networks and Systems", "Cybersécurité"];

  /* =======================================================
     1. THÈME (sombre / clair) avec mémorisation
     ======================================================= */
  const root = document.documentElement;
  const themeBtn = $("#themeToggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeBtn.innerHTML = theme === "dark"
      ? '<i class="fa-solid fa-moon"></i>'
      : '<i class="fa-solid fa-sun"></i>';
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0b1020" : "#f6f8fc");
  }

  let savedTheme = null;
  try { savedTheme = localStorage.getItem("theme"); } catch (e) { /* stockage indisponible */ }
  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  applyTheme(savedTheme || (prefersLight ? "light" : "dark"));

  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
    initCanvasColors();
  });

  /* =======================================================
     2. MENU MOBILE
     ======================================================= */
  const burger = $("#burger");
  const navLinks = $("#navLinks");

  function closeMenu() {
    navLinks.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }
  burger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    burger.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  $$(".nav-link").forEach((l) => l.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* =======================================================
     3. SCROLL : navbar, progression, bouton retour haut
     ======================================================= */
  const navbar = $("#navbar");
  const progress = $("#scrollProgress");
  const toTop = $("#toTop");

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navbar.classList.toggle("scrolled", y > 30);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    toTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* =======================================================
     4. LIEN ACTIF selon la section visible (scroll spy)
     ======================================================= */
  const sections = $$("main section[id]");
  const links = $$(".nav-link");

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id));
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* =======================================================
     5. EFFET DE FRAPPE (titre d'accueil)
     ======================================================= */
  const typingEl = $("#typing");
  let roleIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const word = ROLES[roleIdx];
    typingEl.textContent = word.substring(0, charIdx);

    let delay = deleting ? 35 : 80;
    if (!deleting && charIdx === word.length) { delay = 1700; deleting = true; }
    else if (deleting && charIdx === 0) { deleting = false; roleIdx = (roleIdx + 1) % ROLES.length; delay = 400; }
    else { charIdx += deleting ? -1 : 1; }

    setTimeout(type, delay);
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typingEl.textContent = ROLES.join(" · ");
  } else {
    type();
  }

  /* =======================================================
     6. APPARITION AU SCROLL (reveal)
     ======================================================= */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // léger décalage en cascade pour les éléments d'une même grille
          const siblings = entry.target.parentElement ? Array.from(entry.target.parentElement.children) : [];
          const i = Math.max(0, siblings.indexOf(entry.target));
          entry.target.style.transitionDelay = Math.min(i * 70, 350) + "ms";
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  /* =======================================================
     7. COMPTEURS ANIMÉS
     ======================================================= */
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1500;
    const start = performance.now();

    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const countObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); } });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => countObserver.observe(el));

  /* =======================================================
     8. FILTRE DES PROJETS
     ======================================================= */
  const filterBtns = $$(".filter");
  const cards = $$(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;

      cards.forEach((card) => {
        const match = f === "all" || card.dataset.category === f;
        card.classList.toggle("hide", !match);
        card.classList.remove("pop");
        if (match) {
          card.style.transitionDelay = "0ms";
          card.classList.add("visible");
          void card.offsetWidth; // relance l'animation
          card.classList.add("pop");
        }
      });
    });
  });

  /* =======================================================
     9. FOND ANIMÉ « RÉSEAU » (canvas)
     ======================================================= */
  const canvas = $("#networkCanvas");
  const ctx = canvas.getContext("2d");
  let W, H, nodes = [], nodeColor = "56,189,248", lineColor = "99,102,241";
  const mouse = { x: null, y: null };

  function initCanvasColors() {
    const light = root.getAttribute("data-theme") === "light";
    nodeColor = light ? "2,132,199" : "56,189,248";
    lineColor = light ? "79,70,229" : "99,102,241";
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(Math.floor((W * H) / 14000), 90);
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 1,
    }));
  }

  function drawNetwork() {
    ctx.clearRect(0, 0, W, H);
    const maxDist = 140;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${nodeColor},0.75)`;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < maxDist) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${lineColor},${(1 - d / maxDist) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // interaction avec la souris
      if (mouse.x !== null) {
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 170) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${nodeColor},${(1 - dm / 170) * 0.5})`;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawNetwork);
  }

  const heroEl = $("#accueil");
  heroEl.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  heroEl.addEventListener("mouseleave", () => { mouse.x = null; mouse.y = null; });

  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resizeCanvas, 150); });

  initCanvasColors();
  resizeCanvas();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) drawNetwork();

  /* =======================================================
     10. FORMULAIRE DE CONTACT (ouvre le client mail)
         Pour un vrai envoi sans client mail : Formspree / EmailJS
     ======================================================= */
  const form = $("#contactForm");
  const statusEl = $("#formStatus");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    $$(".field", form).forEach((f) => f.classList.remove("error"));
    statusEl.className = "form-status";

    let valid = true;
    if (!name) { form.name.closest(".field").classList.add("error"); valid = false; }
    if (!emailOk) { form.email.closest(".field").classList.add("error"); valid = false; }
    if (!message) { form.message.closest(".field").classList.add("error"); valid = false; }

    if (!valid) {
      statusEl.textContent = "Merci de remplir correctement tous les champs.";
      statusEl.classList.add("err");
      return;
    }

    const subject = encodeURIComponent("Contact depuis votre portfolio — " + name);
    const body = encodeURIComponent(message + "\n\n— " + name + " (" + email + ")");
    window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;

    statusEl.textContent = "Votre application de messagerie va s'ouvrir pour finaliser l'envoi.";
    statusEl.classList.add("ok");
    form.reset();
  });

  /* =======================================================
     11. ANNÉE DU FOOTER
     ======================================================= */
  $("#year").textContent = new Date().getFullYear();
})();





/* =========================================================
   MODALE BADGES
   ========================================================= */
(function initBadgesModal() {
  const modal = document.getElementById('badgesModal');
  const openBtn = document.getElementById('openBadges');
  const closeBtn = document.getElementById('closeBadges');
  if (!modal || !openBtn) return;

  const open = () => {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openBtn.addEventListener('click', open);
  closeBtn && closeBtn.addEventListener('click', close);
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) close();
  });
})();
