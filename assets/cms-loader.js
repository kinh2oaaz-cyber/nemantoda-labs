window.__nlApplyCms = async function () {
  try {
    const candidates = ['/nemantoda-labs/cms-config.json', './cms-config.json', '../cms-config.json', '../../cms-config.json'];
    let cfg = null;
    for (const url of candidates) {
      try { const r = await fetch(url, { cache: 'no-store' }); if (r.ok) { cfg = await r.json(); break; } } catch {}
    }
    const base = (cfg && cfg.apiBaseUrl ? cfg.apiBaseUrl : '').replace(/\/$/, '');
    if (!base) return;

    const keys = ['brand', 'homepage', 'services', 'about', 'work', 'join', 'contact', 'footer', 'nav', 'seo', 'settings'];
    const out = {};
    await Promise.all(keys.map(async (k) => {
      try {
        const r = await fetch(`${base}/api/public/content/${k}`, { credentials: 'omit' });
        if (!r.ok) return;
        const d = await r.json();
        if (d && d.value) out[k] = d.value;
      } catch {}
    }));

    const safeUrl = (v, allowMailto=false) => {
      const s = String(v||'').trim(); if(!s) return '';
      try { const u = new URL(s, location.origin); if(u.protocol==='https:'||u.protocol==='http:'||(allowMailto&&u.protocol==='mailto:')) return u.toString(); } catch {}
      return '';
    };
    const setText = (sel, val) => { if (!val) return; document.querySelectorAll(sel).forEach(el => { el.textContent = String(val); }); };
    const setHref = (sel, val, allowMailto=false) => { const u = safeUrl(val, allowMailto); if (!u) return; document.querySelectorAll(sel).forEach(el => { el.setAttribute('href', u); }); };

    if (out.brand) {
      const b = out.brand;
      setText('[data-brand-name]', b.name);
      setText('[data-brand-descriptor]', b.descriptor);
      setText('[data-brand-location]', b.location);
      setText('[data-brand-email]', b.email);
      if (b.email) {
        setHref('a[href^="mailto:"]', `mailto:${String(b.email).trim()}`, true);
        document.querySelectorAll('a, p, span, li, div').forEach(el => {
          if (el.children.length) return;
          const t = (el.textContent || '').trim();
          if (t === 'nemantodalabs@gmail.com') el.textContent = b.email;
        });
      }
      if (b.location) {
        document.querySelectorAll('p, span, li, div').forEach(el => {
          if (el.children.length) return;
          if ((el.textContent || '').trim() === 'Online-based') el.textContent = b.location;
        });
      }
      setHref('a[data-social="linkedin"], a[href*="linkedin.com"]', b.linkedin);
      setHref('a[data-social="instagram"], a[href*="instagram.com"]', b.instagram);
      // title fallback
      if (b.name && document.title.includes('Nemantoda Labs')) document.title = document.title.replace('Nemantoda Labs', b.name);
    }

    if (out.homepage) {
      const h = out.homepage;
      const h1 = document.querySelector('.pth-hero h1, .hero-title, h1');
      const p = document.querySelector('.pth-hero .pth-sub, .hero-sub, .hero-copy p');
      const eye = document.querySelector('.pth-eyebrow, .eyebrow');
      if (h.title && h1) h1.textContent = h.title;
      if (h.body && p) p.textContent = h.body;
      if (h.eyebrow && eye) eye.textContent = h.eyebrow;
      const ctas = Array.from(document.querySelectorAll('a.btn, a.cta, a[href*="work"], a[href*="contact"]'));
      if (h.primaryCta) { const a = ctas.find(x => /explore|work/i.test(x.textContent||'')); if (a) a.textContent = h.primaryCta; }
      if (h.secondaryCta) { const a = ctas.find(x => /contact/i.test(x.textContent||'')); if (a) a.textContent = h.secondaryCta; }
    }

    const page = location.pathname.replace(/\/$/, '') || '/';
    const byPath = (map) => { for (const [k,v] of Object.entries(map)) if (page.endsWith(k) || (k==='/' && (page.endsWith('/nemantoda-labs') || page.endsWith('/nemantoda-labs/index.html')))) return v; return null; };
    const simplePage = (cfg, pathEnd) => {
      if (!cfg) return;
      if (!page.endsWith(pathEnd)) return;
      const h1 = document.querySelector('h1');
      const body = document.querySelector('.page-hero p, .section-hero p, .hero-sub, .pth-sub, main p');
      const eye = document.querySelector('.eyebrow, .pth-eyebrow');
      if (cfg.title && h1) h1.textContent = cfg.title;
      if (cfg.body && body) body.textContent = cfg.body;
      if (cfg.eyebrow && eye) eye.textContent = cfg.eyebrow;
    };
    simplePage(out.about, '/about');
    simplePage(out.work, '/work');
    simplePage(out.contact, '/contact');
    // join
    if (out.join && page.endsWith('/join-us')) {
      const j = out.join;
      const h1 = document.querySelector('h1'); if (j.headline && h1) h1.textContent = j.headline;
      const ps = document.querySelectorAll('main p');
      if (j.body && ps[0]) ps[0].textContent = j.body;
      if (j.note && ps[1]) ps[1].textContent = j.note;
      if (j.email) setHref('a[href^="mailto:"]', `mailto:${String(j.email).trim()}`, true);
    }

    // services
    if (out.services) {
      if (page.endsWith('/services') && out.services.intro) { const p = document.querySelector('.page-hero p, .section-hero p, .hero-sub'); if (p) p.textContent = out.services.intro; }
      if (Array.isArray(out.services.items) && Array.isArray(window.SERVICES)) {
        const items = out.services.items.map(it => ({ name: it.name, description: it.description || '', icon: (it.name||'').toLowerCase().includes('cloud')?'cloud':(it.name||'').toLowerCase().includes('mobile')?'mobile':(it.name||'').toLowerCase().includes('auto')?'automation':(it.name||'').toLowerCase().includes('soft')?'software':'web', status: it.status==='coming_later'?'soon':'active', featured: it.status!=='coming_later' }));
        window.SERVICES.splice(0, window.SERVICES.length, ...items);
        if (typeof window.renderServices === 'function') try { window.renderServices(); } catch {}
      }
    }

    // footer
    if (out.footer) {
      if (out.footer.note) setText('[data-footer-note]', out.footer.note);
      if (out.footer.copyright) {
        document.querySelectorAll('footer p, footer span, footer div').forEach(el => {
          if (el.children.length) return;
          const t=(el.textContent||'');
          if (t.includes('Nemantoda Labs') && t.toLowerCase().includes('all rights')) el.textContent = t.replace('Nemantoda Labs', out.footer.copyright);
        });
      }
    }

    // SEO
    if (out.seo) {
      if (out.seo.description) {
        const m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute('content', out.seo.description);
        const og = document.querySelector('meta[property="og:description"]'); if (og) og.setAttribute('content', out.seo.description);
      }
      if (out.seo.ogImage) {
        const og = document.querySelector('meta[property="og:image"]'); if (og) og.setAttribute('content', out.seo.ogImage);
      }
    }

    // projects
    try {
      const rp = await fetch(`${base}/api/public/projects`, { credentials: 'omit' });
      if (rp.ok) {
        const pd = await rp.json();
        if (pd && Array.isArray(pd.items)) {
          const mapped = pd.items.map((p) => ({
            title: String(p.title || p.name || '').slice(0,200),
            description: String(p.short || p.about || '').slice(0,500),
            summary: String(p.short || p.about || '').slice(0,500),
            image: safeUrl(p.image_url),
            status: String(p.stage || p.status || '').slice(0,60),
            category: (String(p.tags || '')).toLowerCase().includes('research') ? 'rnd' : (String(p.tags || '')).toLowerCase().includes('experiment') ? 'experiment' : (String(p.tags || '')).toLowerCase().includes('client') ? 'client' : 'product',
            technologies: String(p.tags || '').split(',').map(s=>s.trim()).filter(Boolean).slice(0,12),
            liveUrl: safeUrl(p.link_url),
            caseStudyUrl: '',
            featured: Number(p.sort_order || 0) <= 1,
          }));
          window.__CMS_PROJECTS__ = mapped;
          if (Array.isArray(window.PROJECTS)) {
            window.PROJECTS.splice(0, window.PROJECTS.length, ...mapped);
          } else {
            window.PROJECTS = mapped;
          }
          if (typeof window.renderProjects === 'function') {
            try { window.renderProjects(); } catch {}
          } else {
            // if script.js not ready yet, retry shortly
            setTimeout(() => { if (typeof window.renderProjects === 'function') { try { window.renderProjects(); } catch {} } }, 300);
            setTimeout(() => { if (typeof window.renderProjects === 'function') { try { window.renderProjects(); } catch {} } }, 1200);
          }
          window.dispatchEvent(new CustomEvent('cms:projects', { detail: mapped }));
        }
      }
    } catch {}

    window.__CMS__ = out;
  } catch (e) {
    // fail silently; static site remains functional
  }
};
window.__nlApplyCms();
