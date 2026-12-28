(async function () {
  try {
    const candidates = ['/nemantoda-labs/cms-config.json', './cms-config.json', '../cms-config.json', '../../cms-config.json'];
    let cfg = null;
    for (const url of candidates) {
      try { const r = await fetch(url, { cache: 'no-store' }); if (r.ok) { cfg = await r.json(); break; } } catch {}
    }
    const base = (cfg && cfg.apiBaseUrl ? cfg.apiBaseUrl : '').replace(/\/$/, '');
    if (!base) return;
    const keys = ['brand', 'homepage', 'services', 'join'];
    const out = {};
    await Promise.all(keys.map(async (k) => {
      try {
        const r = await fetch(`${base}/api/public/content/${k}`, { credentials: 'omit' });
        if (!r.ok) return;
        const d = await r.json();
        if (d && d.value) out[k] = d.value;
      } catch {}
    }));
    if (Object.keys(out).length === 0) return;
    // apply brand/contact
    if (out.brand) {
      const b = out.brand;
      const setText = (sel, val) => { if (!val) return; document.querySelectorAll(sel).forEach(el => { el.textContent = val; }); };
      const setHref = (sel, val) => { if (!val) return; document.querySelectorAll(sel).forEach(el => { el.setAttribute('href', val); }); };
      setText('[data-brand-name]', b.name);
      setText('[data-brand-descriptor]', b.descriptor);
      setText('[data-brand-location]', b.location);
      setText('[data-brand-email]', b.email);
      setHref('a[href^="mailto:"]', b.email ? `mailto:${b.email}` : null);
      setHref('a[data-social="linkedin"]', b.linkedin);
      setHref('a[data-social="instagram"]', b.instagram);
      // common footer/contact text replacements
      document.querySelectorAll('a, p, span, li, h1, h2, h3, div').forEach(el => {
        if (el.children.length) return;
        const t = (el.textContent || '').trim();
        if (b.email && t === 'nemantodalabs@gmail.com') el.textContent = b.email;
        if (b.location && t === 'Online-based') el.textContent = b.location;
      });
    }
    if (out.homepage) {
      const h = out.homepage;
      const h1 = document.querySelector('.pth-hero h1, .hero-title, h1');
      const p = document.querySelector('.pth-hero .pth-sub, .hero-sub, .hero-copy p');
      const eye = document.querySelector('.pth-eyebrow, .eyebrow');
      if (h.title && h1) h1.textContent = h.title;
      if (h.body && p) p.textContent = h.body;
      if (h.eyebrow && eye) eye.textContent = h.eyebrow;
    }
    // projects
    try {
      const rp = await fetch(`${base}/api/public/projects`, { credentials: 'omit' });
      if (rp.ok) {
        const pd = await rp.json();
        if (pd && Array.isArray(pd.items) && pd.items.length) {
          window.__CMS_PROJECTS__ = pd.items;
          window.dispatchEvent(new CustomEvent('cms:projects', { detail: pd.items }));
        }
      }
    } catch {}
    window.__CMS__ = out;
  } catch (e) {
    // fail silently; static site remains functional
  }
})();
