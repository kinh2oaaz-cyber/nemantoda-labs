(() => {
  const path = window.location.pathname.replace(/\\/g,'/');
  const depth = (path.match(/\/(about|services|work|contact|join-us)\/?$/) || path.match(/\/(about|services|work|contact|join-us)\/index\.html$/)) ? 1 : 0;
  const base = depth ? '../' : './';
  const page = (() => {
    if (path.includes('/about')) return 'about';
    if (path.includes('/services')) return 'services';
    if (path.includes('/work')) return 'work';
    if (path.includes('/contact')) return 'contact';
    if (path.includes('/join-us')) return 'join-us';
    return 'home';
  })();
  const link = (p) => base + (p === 'home' ? '' : p + '/');
  const icon = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.8V21h13V9.8"/></svg>',
    about: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="3.2"/><path d="M5 20.5c0-4 3.1-6.5 7-6.5s7 2.5 7 6.5"/></svg>',
    services: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7.5h7v5H4zM13 7.5h7v5h-7zM8.5 16.5h7v4h-7z"/><path d="M7.5 12.5v2M16.5 12.5v2"/></svg>',
    work: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3.5" y="4.5" width="7" height="6" rx="1.2"/><rect x="13.5" y="4.5" width="7" height="6" rx="1.2"/><rect x="3.5" y="13.5" width="7" height="6" rx="1.2"/><rect x="13.5" y="13.5" width="7" height="6" rx="1.2"/></svg>',
    contact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6h16v12H4z"/><path d="m4 7 8 7 8-7"/></svg>'
  };
  const dockItems = [
    {id:'home', label:'Home', href:link('home')},
    {id:'about', label:'About', href:link('about')},
    {id:'services', label:'Services', href:link('services')},
    {id:'work', label:'Our Work', href:link('work')},
    {id:'contact', label:'Contact', href:link('contact')},
  ];

  const nav = document.getElementById('site-nav-slot');
  if (nav) {
    nav.innerHTML = `
    <header class="site-header site-header-transparent site-header-minimal" id="site-header">
      <nav class="nav nav-topbar" aria-label="Primary">
        <a class="brand" href="${link('home')}" aria-label="Nemantoda Labs home">
          <img src="${base}assets/brand/nemantoda-labs-logo.png" alt="Nemantoda Labs logo" class="brand-mark" width="44" height="44">
          <span class="brand-name">NEMANTODA LABS</span>
        </a>
        <a class="pearl-btn nav-join" href="${link('join-us')}"><span class="pearl-wrap"><span class="pearl-label"><span aria-hidden="true">&#10022;</span>Join Us</span></span></a>
      </nav>
    </header>

    <div class="mac-dock-wrap" id="mac-dock-wrap" aria-label="Site navigation">
      <nav class="mac-dock" id="dock-nav">
        ${dockItems.map(it => `
          <a class="mac-dock-item${page===it.id?' is-open':''}" href="${it.href}" ${page===it.id?'aria-current="page"':''} data-label="${it.label}">
            <span class="mac-dock-icon">${icon[it.id]}</span>
            <span class="mac-dock-label">${it.label}</span>
            <span class="mac-dock-indicator" aria-hidden="true"></span>
          </a>`).join('')}
      </nav>
    </div>`;
  }

  const footer = document.getElementById('site-footer-slot');
  if (footer) {
    const year = new Date().getFullYear();
    footer.innerHTML = `
    <footer class="site-footer site-footer-rich" id="footer">
      <div class="footer-ascii-bg" id="footer-ascii-bg" aria-hidden="true"></div>
      <div class="footer-glow" aria-hidden="true"></div>
      <div class="container footer-cta-band">
        <div>
          <p class="eyebrow">Nemantoda Labs</p>
          <h2 class="footer-cta-title">Let's turn meaningful ideas into <span class="hero-title-accent">useful technology.</span></h2>
          <p class="footer-cta-copy">Whether you're interested in a project, partnership, or collaboration, we're open to meaningful conversations.</p>
        </div>
        <div class="footer-cta-actions">
          <a class="pearl-btn" href="${link('contact')}"><span class="pearl-wrap"><span class="pearl-label"><span aria-hidden="true">&#10022;</span>Contact Us</span></span></a>
          <a class="footer-quiet-link" href="${link('work')}">See our work <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></a>
        </div>
      </div>
      <div class="container footer-inner">
        <div class="footer-brand">
          <div class="footer-logo-row">
            <img src="${base}assets/brand/nemantoda-labs-logo.png" alt="Nemantoda Labs" class="footer-logo" width="44" height="44">
            <span class="footer-name">NEMANTODA LABS</span>
          </div>
          <p class="footer-descriptor">A Tech Corp. · Builders of Technology.</p>
          <p class="footer-tagline">We Build What We Use. We Share What We Build.</p>
          <div class="footer-brand-mark">
            <img src="${base}assets/brand/nemantoda-mark-2.png" alt="" aria-hidden="true" loading="lazy">
          </div>
        </div>
        <div class="footer-cols">
          <div class="footer-col">
            <p class="footer-heading">Company</p>
            <ul class="footer-links">
              <li><a href="${link('about')}">About</a></li>
              <li><a href="${link('services')}">Services</a></li>
              <li><a href="${link('work')}">Our Work</a></li>
              <li><a href="${link('contact')}">Contact</a></li>
              <li><a href="${link('join-us')}">Join Us</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <p class="footer-heading">Connect</p>
            <ul class="footer-links">
              <li><span id="footer-email"><a href="mailto:nemantodalabs@gmail.com">nemantodalabs@gmail.com</a></span></li>
              <li><span id="footer-linkedin"><a href="https://www.linkedin.com/in/nemantoda-labs-86500b459/" target="_blank" rel="noopener noreferrer">LinkedIn</a></span></li>
              <li><span id="footer-instagram"><a href="https://www.instagram.com/nemantodalabs" target="_blank" rel="noopener noreferrer">Instagram</a></span></li>
            </ul>
          </div>
          <div class="footer-col">
            <p class="footer-heading">Studio</p>
            <ul class="footer-links">
              <li><span class="footer-muted">Black &amp; White</span></li>
              <li><span class="footer-muted">Designed &amp; engineered with care</span></li>
              <li><span class="footer-muted">Online-based</span></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="container footer-bottom">
        <p class="footer-copy">&copy; <span id="footer-year">${year}</span> <span id="footer-company">Nemantoda Labs</span>. All rights reserved.</p>
        <a class="back-to-top" href="#top" aria-label="Back to top">Back to top <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></a>
      </div>
    </footer>`;
  }

  // Top bar scroll state
  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = ()=>{ header.classList.toggle('scrolled', window.scrollY > 10); };
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  }

  // macOS Dock magnification (vanilla, adapted for bottom nav)
  const dock = document.getElementById('dock-nav');
  if (dock) {
    const items = Array.from(dock.querySelectorAll('.mac-dock-item'));
    const baseSize = 52;
    const maxScale = 1.55;
    const minScale = 1;
    const effectWidth = 260;
    let mouseX = null;
    let raf = 0;
    let current = items.map(() => 1);
    const tick = () => {
      const rect = dock.getBoundingClientRect();
      items.forEach((item, i) => {
        let target = minScale;
        if (mouseX !== null) {
          const r = item.getBoundingClientRect();
          const center = (r.left - rect.left) + r.width / 2;
          const dist = Math.abs(mouseX - center);
          if (dist < effectWidth / 2) {
            const theta = ((center - (mouseX - effectWidth / 2)) / effectWidth) * 2 * Math.PI;
            const capped = Math.min(Math.max(theta, 0), 2 * Math.PI);
            target = minScale + ((1 - Math.cos(capped)) / 2) * (maxScale - minScale);
          }
        }
        current[i] += (target - current[i]) * 0.2;
        const s = current[i];
        const lift = (s - 1) * 18;
        item.style.transform = `translateY(${-lift}px) scale(${s})`;
        item.style.zIndex = String(Math.round(s * 10));
      });
      const moving = mouseX !== null || current.some((s) => Math.abs(s - minScale) > 0.003);
      if (moving) raf = requestAnimationFrame(tick); else { raf = 0; items.forEach(it=>{it.style.transform=''; it.style.zIndex='';}); current = items.map(()=>1); }
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    dock.addEventListener('mousemove', (e) => { mouseX = e.clientX - dock.getBoundingClientRect().left; start(); });
    dock.addEventListener('mouseleave', () => { mouseX = null; start(); });
  }

  window.__SITE_BASE__ = base;
  window.__SITE_PAGE__ = page;

  // Global pen SVG (for handwriting/underline animations)
  if (!document.getElementById('pen')) {
    const penWrap = document.createElement('div');
    penWrap.innerHTML = `<svg id="pen" viewBox="0 0 300 300" aria-hidden="true" style="position:fixed;left:0;top:0;width:270px;height:270px;overflow:visible;z-index:1300;pointer-events:none;opacity:0;filter:drop-shadow(10px 14px 7px rgba(10,16,30,.25))"><defs><linearGradient id="lac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1a1a"/><stop offset="0.18" stop-color="#6a6a6a"/><stop offset="0.27" stop-color="#e8e8e8"/><stop offset="0.34" stop-color="#3a3a3a"/><stop offset="0.62" stop-color="#1f1f1f"/><stop offset="0.9" stop-color="#0b0b0b"/><stop offset="1" stop-color="#4a4a4a"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b6b6b"/><stop offset="0.25" stop-color="#f2f2f2"/><stop offset="0.45" stop-color="#bdbdbd"/><stop offset="0.75" stop-color="#7a7a7a"/><stop offset="1" stop-color="#d6d6d6"/></linearGradient><linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8a8a"/><stop offset="0.3" stop-color="#ffffff"/><stop offset="0.55" stop-color="#cfcfcf"/><stop offset="1" stop-color="#707070"/></linearGradient></defs><g transform="rotate(-38)"><path d="M14 4Q34 14 66 11V0H14Z" fill="#05070d"/><path d="M0 0C10-3 24-12 40-14Q50-15 66-11V11Q50 15 40 14C24 12 10 3 0 0Z" fill="url(#steel)" stroke="#59616d" stroke-width=".6"/><path d="M22-7Q36-11 52-9L62-7V7L52 9Q36 11 22 7Q32 0 22-7Z" fill="url(#gold)"/><path d="M1 0H37" stroke="#2b2f36" stroke-width=".9"/><circle cx="40" r="2.8" fill="#20242b"/><circle r="1.8" fill="#8c93a0"/><path d="M64-12Q84-10 102-15V15Q84 10 64 12Z" fill="url(#lac)"/><rect x="101" y="-17" width="5" height="34" rx="1" fill="url(#gold)"/><rect x="108" y="-18" width="3" height="36" fill="url(#gold)"/><path d="M112-18C150-21 205-20 244-18V18C205 20 150 21 112 18Z" fill="url(#lac)"/><rect x="244" y="-19" width="10" height="38" rx="2" fill="url(#gold)"/><path d="M254-18H276C292-17 300-9 300 0S292 17 276 18H254Z" fill="url(#lac)"/><path d="M124-11C160-13 200-13 236-11" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/><path d="M249-19V-23H236L162-21Q150-21 150-25Q150-29 162-28L240-30Q252-30 254-19Z" fill="url(#gold)" stroke="#6e4b22" stroke-width=".5"/><circle cx="155" cy="-24.5" r="4.5" fill="url(#gold)"/></g></svg>`;
    document.body.appendChild(penWrap.firstElementChild);
  }


  // Ghost cursor (site-wide, subtle B/W)
  (async () => {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
      const saveData = !!(navigator.connection && navigator.connection.saveData);
      // Skip heavy WebGL cursor on mobile/coarse pointers and low-end/average devices for performance.
      if (coarse || lowPower || saveData) return;
      const highEnd = (navigator.hardwareConcurrency || 0) >= 8 && (navigator.deviceMemory || 0) >= 8;
      if (!highEnd) return;
      let mountEl = document.getElementById('ghost-cursor-mount');
      if (!mountEl) {
        mountEl = document.createElement('div');
        mountEl.id = 'ghost-cursor-mount';
        mountEl.setAttribute('aria-hidden', 'true');
        mountEl.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none;';
        document.body.appendChild(mountEl);
      }
      if (mountEl.dataset.mounted === '1') return;
      const mod = await import(new URL(base + 'assets/ghost-cursor.js?v=7', window.location.href).href);
      if (!mod.mountGhostCursor || mountEl.dataset.mounted === '1') return;
      mountEl.dataset.mounted = '1';
      mod.mountGhostCursor(mountEl, {
        color: '#d8d8d8', size: 60, trailLength: 36, inertia: 0.5,
        turbulence: 0.35, drift: 0.18, bloomStrength: 0.35,
        grainIntensity: 0.03, edgeIntensity: 0.14, zIndex: 1,
        maxDevicePixelRatio: 1
      });
      window.__nlMountGhost = () => {}; // already mounted globally
    } catch (e) { /* no-op */ }
  })();

  // page transition
  const pt = document.createElement('script');
  pt.src = base + 'assets/page-transition.js?v=15';
  pt.defer = true;
  document.body.appendChild(pt);

})();


