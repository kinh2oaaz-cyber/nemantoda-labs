// Vanilla adaptation of MC2 UI ScrollStepFeatures for Nemantoda Labs (static site).
const ICONS = {
  plug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8Z"/></svg>',
  wand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 4-1 1 4 4 1-1a2.1 2.1 0 0 0-3-3Z"/><path d="m14 5-9.5 9.5a1 1 0 0 0-.3.7V18h2.8a1 1 0 0 0 .7-.3L17 8.2"/><path d="m9 15 4 4"/><path d="M19 13v.01"/><path d="M22 16v.01"/><path d="M16 19v.01"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
  rocket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 10 6-10 6L2 8Z"/><path d="m22 12-10 6-10-6"/><path d="m22 16-10 6-10-6"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.9 2.5 12 8l5.5 2.1L12 12.2 9.9 18 7.8 10.1 2.5 10Z"/><path d="M18 14l.8 2.2 2.2.8-2.2.8L18 20l-.8-2.2-2.2-.8 2.2-.8Z"/></svg>'
};

export function mountScrollStepFeatures(container, options = {}) {
  if (!container) return () => {};
  const {
    eyebrow = '',
    title = '',
    features = []
  } = options;

  container.innerHTML = `
    <div class="ssf">
      <div class="ssf-head">
        ${eyebrow ? `<p class="ssf-eyebrow">${eyebrow}</p>` : ''}
        <h2 class="ssf-title">${title}</h2>
      </div>
      <div class="ssf-grid">
        <ol class="ssf-steps">
          ${features.map((f, i) => `
            <li class="ssf-step${i === 0 ? ' is-active' : ''}" data-index="${i}">
              <button type="button" class="ssf-btn" aria-pressed="${i === 0 ? 'true' : 'false'}">
                <span class="ssf-icon">${ICONS[f.icon] || ICONS.spark}</span>
                <span class="ssf-copy">
                  <span class="ssf-kicker">Step ${i + 1}</span>
                  <span class="ssf-step-title">${f.title || ''}</span>
                  <span class="ssf-step-desc">${f.description || ''}</span>
                </span>
              </button>
              <div class="ssf-mobile-visual">
                <img src="${f.image || ''}" alt="${f.alt || f.title || ''}" loading="lazy">
              </div>
            </li>
          `).join('')}
        </ol>
        <div class="ssf-sticky-col">
          <div class="ssf-sticky">
            <div class="ssf-visual">
              ${features.map((f, i) => `
                <div class="ssf-visual-item${i === 0 ? ' is-active' : ''}" data-index="${i}">
                  <img src="${f.image || ''}" alt="${f.alt || f.title || ''}" loading="${i === 0 ? 'eager' : 'lazy'}">
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>`;

  const steps = Array.from(container.querySelectorAll('.ssf-step'));
  const visuals = Array.from(container.querySelectorAll('.ssf-visual-item'));
  let active = 0;
  const setActive = (i) => {
    if (i < 0 || i >= steps.length || i === active) return;
    active = i;
    steps.forEach((s, idx) => {
      s.classList.toggle('is-active', idx === i);
      const btn = s.querySelector('.ssf-btn');
      if (btn) btn.setAttribute('aria-pressed', idx === i ? 'true' : 'false');
    });
    visuals.forEach((v, idx) => v.classList.toggle('is-active', idx === i));
  };

  steps.forEach((step, i) => {
    const btn = step.querySelector('.ssf-btn');
    if (btn) btn.addEventListener('click', () => setActive(i));
  });

  // Scroll activation (like motion onViewportEnter with middle band)
  const onScroll = () => {
    const vh = window.innerHeight || 800;
    const mid = vh * 0.5;
    let best = active;
    let bestDist = Infinity;
    steps.forEach((step, i) => {
      const r = step.getBoundingClientRect();
      const center = r.top + r.height / 2;
      const dist = Math.abs(center - mid);
      // only consider if visible-ish
      if (r.bottom > vh * 0.15 && r.top < vh * 0.85 && dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setActive(best);
  };
  let ticking = false;
  const scrollHandler = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); };
  window.addEventListener('scroll', scrollHandler, { passive: true });
  window.addEventListener('resize', scrollHandler);
  onScroll();

  return () => {
    window.removeEventListener('scroll', scrollHandler);
    window.removeEventListener('resize', scrollHandler);
  };
}
