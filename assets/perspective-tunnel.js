export function mountPerspectiveTunnel(container, opts = {}) {
  if (!container) return () => {};
  const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=640&q=60`;
  const DEFAULTS = [
    { src: u('1765776035390-e9f3d5080cb3'), title: 'Soft Curve', place: 'Structure' },
    { src: u('1763046289892-857b83dc070f'), title: 'White Stair', place: 'Form' },
    { src: u('1785997258233-8feb3adf7340'), title: 'Light Study', place: 'Space' },
    { src: u('1496865534669-25ec2a3a0fd3'), title: 'Facade No. 4', place: 'Systems' },
    { src: u('1548248823-ce16a73b6d49'), title: 'Blue Arc', place: 'Interface' },
    { src: u('1758801305015-d5d1bb9be1d2'), title: 'Timber Steps', place: 'Craft' },
    { src: u('1622396481322-3b83d186701b'), title: 'Noon Block', place: 'Product' },
    { src: u('1769008301504-0236118f86cd'), title: 'Corner', place: 'Detail' },
    { src: u('1522404419647-18cb51cc5c7a'), title: 'Teal Hour', place: 'Vision' },
    { src: u('1601993957728-1e56ab70c5a8'), title: 'Ascent', place: 'Build' },
    { src: u('1549791084-5f78368b208b'), title: 'Plane & Sky', place: 'Future' }
  ];
  const lowPower = !!opts.lowPower || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  const basePanels = opts.panels || DEFAULTS;
  const panels = lowPower ? basePanels.filter((_,i)=> i % 2 === 0 || i < 2).slice(0,6) : basePanels.slice(0, 8);
  const speed = opts.speed ?? 1;
  const FAR = 3000;
  const NEAR = 620;

  container.innerHTML = `
    <div class="pth-root">
      <div class="pth-scene"></div>
      <div class="pth-vignette" aria-hidden="true"></div>
      <div class="pth-center">
        <div id="pth-electric-logo" class="pth-electric-logo" aria-hidden="true"></div>
        <p class="pth-eyebrow">${opts.eyebrow || 'A Technology Company · Nemantoda Labs'}</p>
        <h1 class="pth-title">${opts.title || "Building What's Next,<br><span class='pth-title-muted'>Together.</span>"}</h1>
        <p class="pth-desc">${opts.description || 'We build software, applications and digital products designed to solve real problems.'}</p>
        <div class="pth-cta-row">
          <a class="pth-btn" href="${opts.ctaHref || 'work/'}">${opts.ctaLabel || 'Explore Our Work'} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></a>
          <a class="pth-btn pth-btn-ghost" href="${opts.secondaryHref || 'about/'}">${opts.secondaryLabel || 'Discover Nemantoda Labs'}</a>
        </div>
      </div>
      <div class="pth-bottom">
        <span class="pth-caption" aria-live="polite"></span>
        <span class="pth-hint">Scroll to travel</span>
        <span class="pth-counter"></span>
      </div>
    </div>`;

  const root = container.querySelector('.pth-root');
  const scene = container.querySelector('.pth-scene');
  const caption = container.querySelector('.pth-caption');
  const counter = container.querySelector('.pth-counter');
  const items = [];
  const fogs = [];

  panels.forEach((p, i) => {
    const item = document.createElement('div');
    item.className = 'pth-item';
    item.innerHTML = `
      <div class="pth-card">
        <img src="${p.src}" alt="${p.title}" draggable="false" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async" />
        <div class="pth-fog"></div>
      </div>
      <p class="pth-meta"><span>${p.title}</span><span>${String(i+1).padStart(2,'0')}</span></p>`;
    scene.appendChild(item);
    items.push(item);
    fogs.push(item.querySelector('.pth-fog'));
  });

  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const n = panels.length;
  const span = FAR + NEAR;
  const gap = span / n;
  let rx = 0, ry = 0;
  const size = () => { const w = root.clientWidth; const h = root.clientHeight; rx = w < 640 ? w * 0.4 : w * 0.34; ry = h * 0.3; };
  size();
  const ro = new ResizeObserver(size); ro.observe(root);

  const cam = { x:0, y:0, tx:0, ty:0 };
  const onMove = (e) => { if (lowPower || coarse) return; const r = root.getBoundingClientRect(); cam.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; cam.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
  let vel = 0;
  const onWheel = (e) => { vel = Math.max(-6, Math.min(6, vel + e.deltaY * 0.004)); };
  root.addEventListener('pointermove', onMove, { passive: true });
  root.addEventListener('wheel', onWheel, { passive: true });

  let offset = gap * 0.5;
  let last = performance.now();
  let shown = -1;
  let raf = 0;
  let visible = true;
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver((entries) => { visible = !!(entries[0] && entries[0].isIntersecting); if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }, { threshold: 0.05 }) : null;
  if (io) io.observe(root);
  const highEnd = (navigator.hardwareConcurrency || 0) >= 8 && (navigator.deviceMemory || 0) >= 8;
  // Low-end: 30fps. Normal: 60fps. High-end: native refresh (60/75/120).
  const minFrame = lowPower ? (1000 / 30) : (highEnd ? 0 : (1000 / 60));
  let lastDraw = 0;
  const frame = (now) => {
    if (!visible) { raf = 0; return; }
    raf = requestAnimationFrame(frame);
    if (minFrame && (now - lastDraw) < minFrame) return;
    lastDraw = now;
    const dt = Math.min(50, now - last); last = now;
    vel *= 0.94;
    if (!still) offset += (0.11 * speed + vel) * dt;
    cam.x += (cam.tx - cam.x) * 0.05;
    cam.y += (cam.ty - cam.y) * 0.05;
    scene.style.transform = `rotateX(${cam.y * -4}deg) rotateY(${cam.x * 6}deg)`;
    let nearest = 0; let nearestZ = -Infinity;
    for (let i = 0; i < n; i++) {
      const node = items[i]; if (!node) continue;
      const z = ((((i * gap + offset) % span) + span) % span) - FAR;
      const a = i * 2.399963 + 0.6;
      node.style.transform = `translate3d(${Math.cos(a) * rx}px, ${Math.sin(a) * ry}px, ${z}px) rotateZ(${(i % 2 ? -1 : 1) * (2 + (i % 4))}deg)`;
      node.style.opacity = String(Math.max(0, Math.min(1, (z + FAR) / 500, (NEAR - z) / 380)));
      const fog = fogs[i]; if (fog) fog.style.opacity = String(Math.min(0.7, Math.max(0, -z / FAR) * 0.8));
      if (z < 260 && z > nearestZ) { nearestZ = z; nearest = i; }
    }
    if (nearest !== shown) {
      shown = nearest;
      if (caption) caption.textContent = `${panels[nearest].title} — ${panels[nearest].place}`;
      if (counter) counter.textContent = `${String(nearest + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    }
  };
  raf = requestAnimationFrame(frame);

  return () => { cancelAnimationFrame(raf); if (io) io.disconnect(); ro.disconnect(); root.removeEventListener('pointermove', onMove); root.removeEventListener('wheel', onWheel); };
}
