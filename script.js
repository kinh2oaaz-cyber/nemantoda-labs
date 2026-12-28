/**
 * NEMANTODA LABS - Site Script
 * ==========================================================
 * EDITABLE CONFIGURATION (edit this section first)
 * ==========================================================
 */
const BRAND = {
  name: "NEMANTODA LABS",
  descriptor: "A Tech Corp.",
  positioning: "Builders of Technology.",
  tagline: "We Build What We Use. We Share What We Build.",
  headline: "Building What's Next, Together.",
  subheadline: "We build software, applications and digital products designed to solve real problems. From engineering solutions for others to developing tools of our own, we turn ideas into technology that works.",
  email: "nemantodalabs@gmail.com",
  phone: "",
  location: "Online-based",
  website: "[ADD_OFFICIAL_DOMAIN]",
  linkedin: "https://www.linkedin.com/in/nemantoda-labs-86500b459/",
  instagram: "https://www.instagram.com/nemantodalabs",
  logo: "assets/brand/nemantoda-labs-logo.png", // Default: Photos/1.png copy. Swap with official logo.
  inkColor: "#2166D5"
};

/** SERVICES - show only capabilities you are ready to offer. */
const SERVICES = [
  { icon: "web",      name: "Websites & Digital Experiences", description: "Modern company websites, landing pages, and content-led experiences that make a clear, confident impression." },
  { icon: "app",      name: "Web Applications",               description: "Dashboards, portals, and browser-based products built around real workflows and practical needs." },
  { icon: "mobile",   name: "Mobile Applications",            description: "A future development direction. Mobile products for Android, iOS, and cross-platform needs — coming later." },
  { icon: "software", name: "Custom Software",                description: "Software shaped around specific operational or business needs when off-the-shelf tools fall short." },
  { icon: "ai",       name: "AI & Automation",                description: "Practical AI integrations and workflow automation that save time and support better decisions." },
  { icon: "design",   name: "Product Design & UI/UX",         description: "User flows, interface systems, prototypes, and product experiences that bring clarity to complex ideas." }
];

/**
 * PROJECTS - add only real, founder-approved projects.
 * { id, title, category, summary, image, liveUrl, caseStudyUrl, status }
 * IMPORTANT: no fake client work. Label concepts/internal projects honestly.
 */
const PROJECTS = [];

/* INK PALETTE - bottle tap cycles these. New colour applies to strokes not yet started. */
const INKS = ["#2166D5", "#12345B", "#69B4F2", "#0B0F14"];
const INK_NAMES = ["Electric blue", "Blue-black", "Sky blue", "Charcoal"];

/* ==========================================================
   HELPERS
   ========================================================== */
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
const NS = "http://www.w3.org/2000/svg";

function clamp(v,min,max){return Math.min(max,Math.max(min,v));}
function isPlaceholder(value) {
  if (!value) return true;
  const v = String(value).trim();
  return v === "" || v.startsWith("[") || v.includes("ADD_") || v.includes("OPTIONAL_");
}
function safeUrl(value) {
  if (isPlaceholder(value)) return null;
  try { const url = new URL(value); if (url.protocol === "http:" || url.protocol === "https:") return url.href; } catch (_) {}
  return null;
}
function safeEmail(value) {
  if (isPlaceholder(value)) return null;
  const v = String(value).trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : null;
}
function escapeHtml(str) {
  return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function prefersReducedMotion() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
function isCoarsePointer() { return window.matchMedia("(pointer: coarse)").matches; }

/* ==========================================================
   ICONS
   ========================================================== */
const ICONS = {
  web: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.2"/><path d="M3 8h18" stroke="currentColor" stroke-width="1.2"/><circle cx="6" cy="6" r=".6" fill="currentColor"/><circle cx="8.2" cy="6" r=".6" fill="currentColor"/><path d="M9 13h6M9 15.5h4" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>`,
  app: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.2"/><rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.2"/><rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.2"/><rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.2"/></svg>`,
  mobile: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.2" stroke="currentColor" stroke-width="1.2"/><path d="M10 6h4" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><circle cx="12" cy="17.2" r=".7" fill="currentColor"/></svg>`,
  software: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  ai: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v2.5M12 18.5V21M4.2 7.5 6.4 8.8M17.6 15.2l2.2 1.3M3 12h2.5M18.5 12H21M4.2 16.5l2.2-1.3M17.6 8.8l2.2-1.3" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.2"/><circle cx="12" cy="12" r="1.5" fill="currentColor" opacity=".7"/></svg>`,
  design: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20h9" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`
};

/* ==========================================================
   RENDER
   ========================================================== */
function renderServices() {
  const grid = $("#services-grid");
  if (!grid) return;
  grid.classList.add("hover-feature-grid");
  grid.innerHTML = "";
  SERVICES.forEach((s) => {
    const card = document.createElement("article");
    card.className = "hf-card reveal";
    card.tabIndex = 0;
    card.innerHTML = `
      <div class="hf-icon">${ICONS[s.icon] || ICONS.web}</div>
      <h3 class="hf-title-wrap"><span class="hf-bar" aria-hidden="true"></span><span class="hf-title">${escapeHtml(s.name)}</span></h3>
      <p class="hf-desc">${escapeHtml(s.description)}</p>`;
    grid.appendChild(card);
  });
}

function getWorkCategoryLabel(cat){
  const map = {client:'Client Project', product:'Our Product', rnd:'Research & Development', experiment:'Experiment & Prototype'};
  return map[cat] || 'Project';
}

function renderWorkCards(grid, empty, items){
  if (!grid) return;
  grid.innerHTML = '';
  const valid = (items || []).filter(p => p && p.title && (p.description || p.summary));
  if (!valid.length){ if (empty) empty.classList.add('visible'); return; }
  if (empty) empty.classList.remove('visible');
  valid.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'work-card reveal visible';
    const imgUrl = safeUrl(p.image);
    const imgHtml = imgUrl
      ? `<div class="work-card-media"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(p.title)} preview" loading="lazy"></div>`
      : `<div class="work-card-media"><div class="work-card-placeholder"><span>Project preview</span></div></div>`;
    const status = p.status ? `<span class="work-card-status">${escapeHtml(p.status)}</span>` : '';
    const linkUrl = safeUrl(p.liveUrl) || safeUrl(p.caseStudyUrl);
    const linkLabel = safeUrl(p.liveUrl) ? 'Visit project' : (safeUrl(p.caseStudyUrl) ? 'View case study' : '');
    const linkHtml = linkUrl ? `<a class="work-card-link" href="${escapeHtml(linkUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(linkLabel)} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></a>` : '';
    const desc = p.description || p.summary || '';
    const tech = Array.isArray(p.technologies) && p.technologies.length ? `<p class="work-card-tech">${p.technologies.map(escapeHtml).join(' / ')}</p>` : '';
    card.innerHTML = `${imgHtml}<div class="work-card-body"><div class="work-card-meta"><span class="work-card-category">${escapeHtml(getWorkCategoryLabel(p.category))}</span>${status}</div><h3 class="work-card-title">${escapeHtml(p.title)}</h3><p class="work-card-desc">${escapeHtml(desc)}</p>${tech}${linkHtml}</div>`;
    grid.appendChild(card);
  });
}

function renderProjects() {
  const grid = $("#work-grid");
  const empty = $("#work-empty");
  const filters = $$("#work-filters [data-filter]");
  if (grid) {
    const apply = (filter) => {
      const items = (PROJECTS || []).filter(p => filter === 'all' ? true : p.category === filter);
      renderWorkCards(grid, empty, items);
      if (empty) {
        if (!items.length) {
          empty.classList.add('visible');
          const t = empty.querySelector('.work-empty-title');
          const tx = empty.querySelector('.work-empty-text');
          if (filter !== 'all') {
            if (t) t.textContent = 'No items in this category yet.';
            if (tx) tx.textContent = 'This category is part of our roadmap. Real work will appear here when available.';
          } else {
            if (t) t.textContent = 'Our first case studies are taking shape.';
            if (tx) tx.textContent = "We only show real work. As projects and products are completed, they'll appear here with honest status and details.";
          }
        }
      }
    };
    let active = 'all';
    apply(active);
    filters.forEach(btn => btn.addEventListener('click', () => {
      active = btn.getAttribute('data-filter') || 'all';
      filters.forEach(b => b.classList.toggle('is-active', b === btn));
      apply(active);
    }));
  }
  const homeGrid = $("#home-work-grid");
  const homeEmpty = $("#home-work-empty");
  if (homeGrid) {
    const featured = (PROJECTS || []).filter(p => p && p.featured).slice(0,3);
    const items = featured.length ? featured : (PROJECTS || []).slice(0,3);
    renderWorkCards(homeGrid, homeEmpty, items);
  }
}

function applyBrand() {
  const email = safeEmail(BRAND.email);
  const emailDisplay = $("#contact-email-display");
  const detailEmail = $("#detail-email");
  const footerEmailItem = $("#footer-email-item") || $("#footer-email");
  const primaryCta = $("#contact-primary-cta");
  const contactNote = $("#contact-note");

  if (email) {
    const mailto = `mailto:${email}?subject=${encodeURIComponent("Project inquiry - Nemantoda Labs")}`;
    if (emailDisplay) emailDisplay.innerHTML = `<a href="${mailto}">${escapeHtml(email)}</a>`;
    if (detailEmail) detailEmail.innerHTML = `<a href="${mailto}">${escapeHtml(email)}</a>`;
    if (footerEmailItem) footerEmailItem.innerHTML = `<a href="${mailto}">${escapeHtml(email)}</a>`;
    if (primaryCta) primaryCta.href = mailto;
    if (contactNote) contactNote.textContent = "We'll get back to you as soon as we can.";
  } else {
    if (emailDisplay) emailDisplay.textContent = "[ADD_PUBLIC_COMPANY_EMAIL]";
    if (detailEmail) detailEmail.textContent = "[ADD_PUBLIC_COMPANY_EMAIL]";
    if (footerEmailItem) footerEmailItem.innerHTML = `<span class="footer-placeholder">[ADD_PUBLIC_COMPANY_EMAIL]</span>`;
    if (primaryCta) {
      primaryCta.href = "#contact";
      primaryCta.addEventListener("click", (e) => {
        if (!safeEmail(BRAND.email)) {
          e.preventDefault();
          if (contactNote) contactNote.innerHTML = "<strong>Contact email not configured yet.</strong> Add a public company email in <code>script.js</code> (BRAND.email) to activate this button.";
        }
      });
    }
    if (contactNote) contactNote.innerHTML = "<strong>Setup note:</strong> add your public company email in <code>script.js</code> (BRAND.email). No email address is guessed or shown as a fake link.";
  }

  const location = !isPlaceholder(BRAND.location) ? BRAND.location : null;
  const detailLocation = $("#detail-location");
  if (detailLocation) detailLocation.textContent = location || "Online-based";

  const linkedin = safeUrl(BRAND.linkedin);
  const instagram = safeUrl(BRAND.instagram);
  const socialsWrap = $("#contact-socials");
  if (socialsWrap) {
    const socials = [];
    if (linkedin) socials.push({ label: "LinkedIn", url: linkedin });
    if (instagram) socials.push({ label: "Instagram", url: instagram });
    socialsWrap.innerHTML = socials.length
      ? socials.map(s => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a>`).join("")
      : `<span class="placeholder-inline">[Add LinkedIn / Instagram URLs in script.js]</span>`;
  }
  const footerLinkedin = $("#footer-linkedin-item") || $("#footer-linkedin");
  const footerInstagram = $("#footer-instagram-item") || $("#footer-instagram");
  if (footerLinkedin) footerLinkedin.innerHTML = linkedin ? `<a href="${escapeHtml(linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : `<span class="footer-placeholder">[ADD_LINKEDIN_COMPANY_URL]</span>`;
  if (footerInstagram) footerInstagram.innerHTML = instagram ? `<a href="${escapeHtml(instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a>` : `<span class="footer-placeholder">[ADD_INSTAGRAM_PROFILE_URL]</span>`;

  const year = $("#footer-year");
  if (year) year.textContent = String(new Date().getFullYear());
}

/* ==========================================================
   NAV
   ========================================================== */
function initNav() {
  const header = $("#site-header");
  const toggle = $("#nav-toggle");
  const menu = $("#nav-menu");
  if (!header) return;
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("open", open);
      document.body.classList.toggle("nav-open", open);
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    $$(".nav-link, .nav-cta", menu).forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); } });
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (window.innerWidth > 768) setOpen(false); }, 100); });
  }
}

/* ==========================================================
   REVEAL
   ========================================================== */
function initReveal() {
  if (prefersReducedMotion()) { $$(".reveal").forEach(el => el.classList.add("visible")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("visible"); io.unobserve(entry.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach(el => io.observe(el));
}

/* ==========================================================
   PEN ANIMATION (adapted from provided reference)
   - Intro: draws "NEMANTODA LABS" signature in hero + underline, pen follows.
   - Scroll: heading underlines and process circles draw/rewind with scroll; pen follows active stroke.
   - Reduced motion: no pen/intro animation, content shown.
   ========================================================== */
const reduce = prefersReducedMotion();
let ink = 0;
try { ink = Math.max(0, (+localStorage.getItem("nl-ink") || 0) % INKS.length); } catch (_) { ink = 0; }

function setInk() {
  document.documentElement.style.setProperty("--pen-ink", INKS[ink % INKS.length]);
  // Update bottle label
  const btn = $("#ink-bottle-btn");
  if (btn) btn.setAttribute("aria-label", `Change ink colour. Current: ${INK_NAMES[ink % INK_NAMES.length]}.`);
}
setInk();

function initInkBottle() {
  const btn = $("#ink-bottle-btn");
  if (!btn || btn.dataset.bound === "1") { 
    const fill = $("#ink-fill");
    if (fill) fill.style.fill = INKS[ink % INKS.length];
    return; 
  }
  btn.dataset.bound = "1";
  const pop = $("#ink-pop");
  const fill = $("#ink-fill");
  const applyFill = () => { if (fill) fill.style.fill = INKS[ink % INKS.length]; };
  applyFill();
  btn.addEventListener("click", () => {
    ink = (ink + 1) % INKS.length;
    setInk();
    applyFill();
    try { localStorage.setItem("nl-ink", String(ink)); } catch (_) {}
    btn.classList.remove("dipping");
    void btn.offsetWidth;
    btn.classList.add("dipping");
    if (pop) { pop.textContent = INK_NAMES[ink % INK_NAMES.length] + " ink"; pop.classList.add("show"); clearTimeout(pop._t); pop._t = setTimeout(() => pop.classList.remove("show"), 1200); }
    schedule();
  });
}

/* ---------- SVG helpers ---------- */
function makePath(svg, d, x = 0, y = 0, cls = "ink") {
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", d);
  p.setAttribute("class", cls);
  if (x || y) p.setAttribute("transform", `translate(${x} ${y}) skewX(-8)`);
  svg.appendChild(p);
  return p;
}
function drawPath(p, n) {
  const l = p._len ??= p.getTotalLength();
  p.style.strokeDasharray = String(l);
  p.style.strokeDashoffset = String(l * (1 - n));
  p.style.visibility = n > 0 ? "visible" : "hidden";
  if (n > 0 && !p.style.stroke) p.style.stroke = INKS[ink % INKS.length];
}
function getPen() { return document.getElementById('sig-pen') || document.getElementById('pen'); }
function movePenTo(p, n) {
  const pen = getPen();
  if (!pen || !p._len) return;
  const pt = p.getPointAtLength(p._len * n).matrixTransform(p.getScreenCTM());
  pen.style.opacity = "1";
  const isSig = pen.id === 'sig-pen';
  const ox = isSig ? 8 : 18;
  const oy = isSig ? 86 : 8;
  pen.style.transform = `translate(${pt.x - ox}px,${pt.y - oy}px)`;
}

/* ---------- Signature (hero) ---------- */
const G = {
  N:[34,"M0 60L0 0L34 60L34 0"],
  E:[30,"M30 0L0 0L0 60L30 60M0 30L24 30"],
  M:[44,"M0 60L4 0L22 40L40 0L44 60"],
  A:[36,"M0 60L18 0L36 60M7 39L29 39"],
  T:[36,"M0 0L36 0M18 0L18 60"],
  O:[38,"M19 0C-6 0-6 60 19 60C44 60 44 0 19 0"],
  D:[35,"M0 0L0 60C46 60 46 0 0 0"],
  L:[28,"M0 0L0 60L28 60"],
  B:[30,"M0 0L0 60C38 60 38 30 0 30C32 30 32 0 0 0"],
  S:[32,"M30 8C22-4 0 0 2 16C4 30 32 28 32 44C32 62 8 64 0 52"]
};

let sig = $("#sig");
const strokes = [];
function buildSignature() {
  sig = $("#sig");
  if (!sig) return;
  sig.innerHTML = "";
  strokes.length = 0;
  let x = 0;
  for (const c of "NEMANTODA LABS") {
    if (c === " ") { x += 24; continue; }
    const glyph = G[c];
    if (!glyph) { x += 24; continue; }
    const [w, d] = glyph;
    d.split(/(?=M)/).forEach(seg => strokes.push(makePath(sig, seg, x, 0, "ink")));
    x += w + 10;
  }
  // underline
  strokes.push(makePath(sig, "M4 76C160 68 400 84 590 70", 0, 0, "ink"));
  // compute lengths
  strokes.forEach(p => { try { p._len = p.getTotalLength(); } catch (_) { p._len = 0; } });
}

/* ---------- Scroll doodles (underlines + process circles) ---------- */
const marks = [];
function addMark(host, box, d, after) {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", box);
  s.setAttribute("class", "doodle");
  s.setAttribute("aria-hidden", "true");
  if (after) host.after(s); else host.appendChild(s);
  marks.push({ s, p: makePath(s, d, 0, 0, "ink") });
}

function buildDoodles() {
  marks.length = 0;
  // Heading underlines (skip hero h1; target section headings)
  $$(".section-heading[data-ink-heading]").forEach(h => {
    // a simple underline doodle
    addMark(h, "0 0 220 20", "M3 12C60 4 150 18 217 7", true);
  });
  // Process circles
  $$(".process-num-wrap").forEach(wrap => {
    addMark(wrap, "0 0 56 56", "M30 3C-4 0-6 52 28 53C60 54 62 6 22 6", false);
  });
  // (Contact already has a static arrow graphic; no extra doodle needed.)

  // sort by document position
  marks.sort((a, b) => a.s.compareDocumentPosition(b.s) & 4 ? -1 : 1);
  marks.forEach(m => { try { m.p._len = m.p.getTotalLength(); } catch (_) { m.p._len = 0; } });
}

/* ---------- Animation loop ---------- */
const penEl = $("#pen");
let intro = false;
let queued = false;
let raf;

function render() {
  queued = false;
  if (reduce || intro) return;
  let active = null;
  marks.forEach(m => {
    const r = m.s.getBoundingClientRect();
    const n = Math.max(0, Math.min(1, (window.innerHeight * 0.85 - r.top) / (window.innerHeight * 0.30)));
    drawPath(m.p, n);
    if (n > 0 && n < 1) active = [m.p, n];
  });
  if (active && penEl && !isCoarsePointer() && window.innerWidth >= 900) movePenTo(active[0], active[1]);
  else if (penEl) penEl.style.opacity = "0";
}

function schedule() {
  if (!queued) { queued = true; requestAnimationFrame(render); }
}

function endIntro() {
  if (!intro) return;
  intro = false;
  window.__nlIntroPlayed = true;
  cancelAnimationFrame(raf);
  strokes.forEach(p => drawPath(p, 1));
  const penEl = getPen();
  if (penEl) penEl.style.opacity = "0";
  document.body.classList.remove("intro");
  const skip = $("#skip-intro-btn");
  if (skip) skip.hidden = true;
  schedule();
}
window.__nlEndIntro = endIntro;

function runIntro() {
  const sigEl = document.getElementById('sig');
  if (!sigEl) return;
  if (!strokes.length || sig !== sigEl) { sig = sigEl; buildSignature(); }
  // Only animate intro when at top, no hash, motion allowed, and fine pointer desktop
  const canAnimate = !reduce && window.scrollY < 10 && !location.hash && !isCoarsePointer() && window.innerWidth >= 900;
  // If we already played the intro once this session, or can't animate, just show final state
  if (!canAnimate || window.__nlIntroPlayed) {
    strokes.forEach(p => drawPath(p, 1));
    const skip = $("#skip-intro-btn");
    if (skip) skip.hidden = true;
    const pen = getPen(); if (pen) pen.style.opacity = '0';
    return;
  }
  if (intro) return;

  intro = true;
  document.body.classList.add("intro");
  const skip = $("#skip-intro-btn");
  if (skip) {
    skip.hidden = false;
    skip.addEventListener("click", endIntro, { once: true });
  }
  strokes.forEach(p => drawPath(p, 0));

  const total = strokes.reduce((s, p) => s + (p._len || 0), 0) || 1;
  const start = performance.now();

  const tick = (now) => {
    let done = Math.max(0, (now - start - 500) / 6500) * total;
    if (done >= total) return endIntro();
    for (const p of strokes) {
      const len = p._len || 1;
      const n = Math.max(0, Math.min(1, done / len));
      drawPath(p, n);
      if (n > 0 && n < 1) movePenTo(p, n);
      done -= len;
    }
    // fly-in from right during the initial pause
    if (now - start < 500 && strokes[0] && strokes[0]._len) {
      const q = strokes[0].getPointAtLength(0).matrixTransform(strokes[0].getScreenCTM());
      if (penEl) {
        penEl.style.opacity = "1";
        penEl.style.transform = `translate(${q.x + (window.innerWidth - q.x) * (1 - (now - start) / 500) - 8}px,${q.y - 86}px)`;
      }
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  ["wheel", "touchstart", "keydown", "pointerdown", "scroll"].forEach(e =>
    addEventListener(e, endIntro, { once: true, passive: true })
  );
}

/* ==========================================================
   INIT
   ========================================================== */
function initPenUnderlines(){
  const targets = Array.from(document.querySelectorAll('.pen-underline, .hero-title-accent'));
  targets.forEach((el) => {
    if (el.dataset.penReady === '1') return;
    el.dataset.penReady = '1';
    if (!el.style.position) el.style.position = 'relative';
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','pen-underline-svg');
    svg.setAttribute('viewBox','0 0 200 20');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d','M2 12 C 30 9, 55 15, 80 11 S 140 8, 160 12 S 190 15, 198 11');
    path.setAttribute('class','pen-underline-path');
    svg.appendChild(path);
    el.appendChild(svg);
    requestAnimationFrame(() => {
      const len = path.getTotalLength ? path.getTotalLength() : 220;
      path.style.strokeDasharray = String(len);
      path.style.strokeDashoffset = String(len);
      path._penLen = len;
    });
  });

  const movePenToPath = (path, len, progress) => {
    const pen = document.getElementById('pen');
    if (!pen) return;
    if (window.__SITE_PAGE__ === 'home') return;
    try {
      const svg = path.ownerSVGElement;
      const pt = path.getPointAtLength(Math.max(0, Math.min(len, len * progress)));
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const p = svg.createSVGPoint(); p.x = pt.x; p.y = pt.y;
      const s = p.matrixTransform(ctm);
      pen.style.opacity = '1';
      pen.style.transform = `translate(${s.x}px, ${s.y}px)`;
    } catch (e) {}
  };
  const hidePen = () => { const pen = document.getElementById('pen'); if (pen) pen.style.opacity = '0'; };

  const draw = (el) => {
    const path = el.querySelector('.pen-underline-path');
    if (!path || path.dataset.drawn === '1') return;
    path.dataset.drawn = '1';
    const len = path._penLen || (path.getTotalLength ? path.getTotalLength() : 220);
    const start = performance.now();
    const dur = 1600;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      path.style.strokeDashoffset = String(len * (1 - e));
      movePenToPath(path, len, e);
      if (t < 1) requestAnimationFrame(step);
      else setTimeout(hidePen, 350);
    };
    requestAnimationFrame(step);
  };

  if (prefersReducedMotion()) { targets.forEach((el)=>{ const p=el.querySelector('.pen-underline-path'); if(p){ p.style.strokeDashoffset='0'; p.dataset.drawn='1'; } }); return; }
  if (!('IntersectionObserver' in window)) { targets.forEach(draw); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { draw(en.target); io.unobserve(en.target); } });
  }, { threshold: 0.35 });
  targets.forEach((el) => io.observe(el));
}

function init() {
  if (window.__CMS__ && window.__CMS__.services && Array.isArray(window.__CMS__.services.items)) {
    const items = window.__CMS__.services.items.map(it => ({ name: it.name, description: it.description || '', icon: (it.name||'').toLowerCase().includes('cloud')?'cloud':(it.name||'').toLowerCase().includes('mobile')?'mobile':(it.name||'').toLowerCase().includes('auto')?'automation':(it.name||'').toLowerCase().includes('soft')?'software':'web', status: it.status==='coming_later'?'soon':'active', featured: it.status!=='coming_later' }));
    SERVICES.splice(0, SERVICES.length, ...items);
  }
  window.SERVICES = SERVICES;
  window.renderServices = renderServices;
  renderServices();
  renderProjects();
  applyBrand();
  initNav();
  initReveal();
  initInkBottle();
  buildSignature();
  buildDoodles();
  initPenUnderlines();
  runIntro();
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", () => { buildDoodles(); schedule(); });
  schedule();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
/* ---------- Glow pill active link sync ---------- */
(() => {
  const header = $("#site-header");
  const links = $$(".nav-link[data-nav]");
  const sections = ["about","services","work","process","contact"].map(id => document.getElementById(id)).filter(Boolean);
  if (!links.length) return;

  function setActive(id) {
    links.forEach(a => {
      const on = a.getAttribute("data-nav") === id;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current");
    });
  }

  function onScroll() {
    let current = "";
    const offset = 140;
    sections.forEach(sec => {
      const r = sec.getBoundingClientRect();
      if (r.top <= offset && r.bottom > offset) current = sec.id;
    });
    if (!current && window.scrollY < 120) current = "";
    if (current) setActive(current);
    else links.forEach(a => { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // mobile menu open class for styling
  const toggle = $("#nav-toggle");
  if (toggle && header) {
    const sync = () => header.classList.toggle("menu-open", toggle.getAttribute("aria-expanded") === "true");
    toggle.addEventListener("click", () => requestAnimationFrame(sync));
    document.addEventListener("click", () => requestAnimationFrame(sync));
    window.addEventListener("resize", () => requestAnimationFrame(sync));
  }
})();
/* ---------- Split contact form (static/demo-safe) ---------- */
(() => {
  const form = $("#contact-form");
  if (!form) return;
  const nameEl = $("#contact-name");
  const emailEl = $("#contact-email");
  const msgEl = $("#contact-message");
  const status = $("#contact-form-status");
  const success = $("#contact-success");
  const successText = $("#contact-success-text");
  const resetBtn = $("#contact-reset");
  const count = $("#message-count");
  const note = $("#contact-note");

  const setErr = (id, msg) => { const el = document.getElementById(id); if (el) el.textContent = msg || ""; };
  const val = () => ({ name: nameEl.value.trim(), email: emailEl.value.trim(), message: msgEl.value.trim() });
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const configuredEmail = () => {
    const v = String((BRAND && BRAND.email) || "").trim();
    return (v && !v.includes("ADD_") && !v.includes("[") && emailOk(v)) ? v : "";
  };

  function validate(showAll) {
    const v = val();
    let ok = true;
    const nameBad = v.name.length < 2;
    const emailBad = !emailOk(v.email);
    const msgBad = v.message.length < 10;
    if (showAll || nameEl.dataset.touched) setErr("err-name", nameBad ? "Please enter your name." : "");
    if (showAll || emailEl.dataset.touched) setErr("err-email", emailBad ? "Enter a valid email address." : "");
    if (showAll || msgEl.dataset.touched) setErr("err-message", msgBad ? "Tell us a little more (at least 10 characters)." : "");
    nameEl.setAttribute("aria-invalid", String((showAll || nameEl.dataset.touched) && nameBad));
    emailEl.setAttribute("aria-invalid", String((showAll || emailEl.dataset.touched) && emailBad));
    msgEl.setAttribute("aria-invalid", String((showAll || msgEl.dataset.touched) && msgBad));
    if (nameBad || emailBad || msgBad) ok = false;
    return { ok, firstBad: nameBad ? nameEl : emailBad ? emailEl : msgBad ? msgEl : null, v };
  }

  [nameEl,emailEl,msgEl].forEach(el => {
    el.addEventListener("blur", () => { el.dataset.touched = "1"; validate(false); });
    el.addEventListener("input", () => { if (count && el === msgEl) count.textContent = `${msgEl.value.length}/1000`; validate(false); });
  });
  if (count) count.textContent = `${msgEl.value.length}/1000`;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    nameEl.dataset.touched = emailEl.dataset.touched = msgEl.dataset.touched = "1";
    const { ok, firstBad, v } = validate(true);
    status.className = "split-form-status";
    status.textContent = "";
    if (!ok) { firstBad && firstBad.focus(); return; }

    const target = configuredEmail();
    if (!target) {
      // Honest placeholder behavior: no fake send
      status.className = "split-form-status is-error";
      status.textContent = "Public email is not configured yet. Add BRAND.email in script.js to enable direct sending.";
      if (note) note.textContent = "Contact form is ready, but a public company email has not been configured yet.";
      return;
    }

    // Real configured email: open mailto (static-site safe)
    const subject = encodeURIComponent(`Project inquiry from ${v.name}`);
    const body = encodeURIComponent(`Name: ${v.name}\nEmail: ${v.email}\n\n${v.message}`);
    window.location.href = `mailto:${target}?subject=${subject}&body=${body}`;
    form.hidden = true;
    success.hidden = false;
    successText.textContent = `Thanks, ${v.name.split(" ")[0]}. Your email app should open with your message to ${target}.`;
  });

  resetBtn && resetBtn.addEventListener("click", () => {
    form.reset();
    [nameEl,emailEl,msgEl].forEach(el => { delete el.dataset.touched; el.setAttribute("aria-invalid","false"); });
    setErr("err-name",""); setErr("err-email",""); setErr("err-message","");
    status.textContent = ""; status.className = "split-form-status";
    if (count) count.textContent = "0/1000";
    success.hidden = true; form.hidden = false;
  });
})();
/* ---------- Sticky stack cards (03) ---------- */
(() => {
  const wrap = document.getElementById('work-stack');
  if (!wrap) return;
  const cards = $$('.sticky-stack-card .stack-card', wrap);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!cards.length) return;
  function update(){
    const rect = wrap.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const total = Math.max(1, wrap.offsetHeight - vh * 0.5);
    const scrolled = clamp(-rect.top, 0, total);
    const progress = scrolled / total;
    cards.forEach((card, i) => {
      const start = i / cards.length;
      const t = clamp((progress - start) / Math.max(0.0001, (1 - start)), 0, 1);
      const scale = reduce ? 1 : (1 - ((cards.length - i) * 0.04 * t));
      card.style.transform = `scale(${scale})`;
    });
  }
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();


window.__nlInitPage = function(){
  try{ renderServices(); }catch(e){}
  try{ window.PROJECTS = PROJECTS; window.renderProjects = renderProjects; renderProjects(); }catch(e){}
  try{ initReveal(); }catch(e){}
  try{ applyBrand(); }catch(e){}
  try{ initInkBottle(); }catch(e){}
  try{ buildSignature(); }catch(e){}
  try{ buildDoodles(); }catch(e){}
  try{ runIntro(); }catch(e){}
  try{ if (window.__nlMountTunnel) window.__nlMountTunnel(); }catch(e){}
  try{ if (window.__nlMountElectricLogo) window.__nlMountElectricLogo(); }catch(e){}
  try{ if (window.__nlMountOrbit) window.__nlMountOrbit(); }catch(e){}
  try{ if (window.__nlMountHeroAscii) window.__nlMountHeroAscii(); }catch(e){}
  try{ if (window.__nlMountLanyard) window.__nlMountLanyard(); }catch(e){}
};

