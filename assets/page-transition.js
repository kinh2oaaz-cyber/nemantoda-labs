(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  if (window.__nlPageTransition) return;
  window.__nlPageTransition = true;

  const NS = 'http://www.w3.org/2000/svg';
  const wipe = document.createElementNS(NS, 'svg');
  wipe.id = 'wipe';
  wipe.setAttribute('viewBox', '0 0 100 100');
  wipe.setAttribute('preserveAspectRatio', 'none');
  wipe.setAttribute('aria-hidden', 'true');
  const brush = document.createElementNS(NS, 'path');
  brush.setAttribute('d', 'M6 6L90 14L6 32L90 50L6 68L90 86L6 98');
  brush.setAttribute('class', 'ink');
  wipe.appendChild(brush);
  document.body.appendChild(wipe);

  let busy = false;
  const animate = (ms, step) => new Promise(done => {
    const t0 = performance.now();
    const f = now => { const t = Math.min(1, (now - t0) / ms); step(t); t < 1 ? requestAnimationFrame(f) : done(); };
    requestAnimationFrame(f);
  });

  function samePageHash(url) {
    return url.origin === location.origin && url.pathname === location.pathname && !!url.hash;
  }
  function isInternalPage(url) {
    if (url.origin !== location.origin) return false;
    if (url.href === location.href) return false;
    if (samePageHash(url)) return false;
    // only html pages / directories
    if (url.pathname.match(/\.(png|jpg|jpeg|gif|svg|webp|pdf|zip)$/i)) return false;
    return true;
  }

  async function cover() {
    const len = brush.len = brush.getTotalLength();
    brush.style.strokeDasharray = len + " " + len;
    brush.style.strokeDashoffset = len;
    wipe.classList.add('on');
    await animate(650, t => { brush.style.strokeDashoffset = len * (1 - t); });
  }
  async function reveal() {
    const len = brush.len || brush.getTotalLength();
    await animate(500, t => { brush.style.strokeDashoffset = -len * t; });
    wipe.classList.remove('on');
  }

  async function swapTo(url, push = true) {
    if (busy) return;
    busy = true;
    try {
      await cover();
      const res = await fetch(url.href, { credentials: 'same-origin' });
      if (!res.ok) throw new Error('fetch failed');
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const newMain = doc.querySelector('main');
      const curMain = document.querySelector('main');
      if (!newMain || !curMain) throw new Error('missing main');

      // collect scripts BEFORE replacing main (replaceWith moves newMain out of doc)
      const scripts = Array.from(doc.querySelectorAll('script')).filter(s => {
        const src = s.getAttribute('src') || '';
        const txt = s.textContent || '';
        if (src.includes('site-shell.js') || src.includes('page-transition.js')) return false;
        if ((//script.js(?|$)/.test(src)) || (//cms-loader.js(?|$)/.test(src)) || src === 'script.js') return false;
        return !!src || txt.includes('mountRotaryDial') || txt.includes('mountCircularCarousel') || txt.includes('mountLanyard') || txt.includes('mountHeroAscii') || txt.includes('mountPerspectiveTunnel') || txt.includes('mountOrbitImages') || txt.includes('mountGhostCursor') || txt.includes('mountScrollStepFeatures') || txt.includes('mountFolder') || txt.includes('__nlMount');
      });

      document.title = doc.title || document.title;
      curMain.replaceWith(newMain);

      // update bottom dock active state + fix hrefs for new base
      const path = url.pathname.replace(/\\/g,'/');
      const page = path.includes('/about') ? 'about' : path.includes('/services') ? 'services' : path.includes('/work') ? 'work' : path.includes('/contact') ? 'contact' : path.includes('/join-us') ? 'join-us' : 'home';
      const newBase = page === 'home' ? './' : '../';
      window.__SITE_BASE__ = newBase;
      window.__SITE_PAGE__ = page;
      const pageHref = (p) => newBase + (p === 'home' ? '' : p + '/');
      const routes = ['home','about','services','work','contact'];
      document.querySelectorAll('.mac-dock-item').forEach(a => {
        const label = (a.getAttribute('data-label') || '').toLowerCase();
        const route = label === 'our work' ? 'work' : label;
        if (routes.includes(route)) a.setAttribute('href', pageHref(route));
        const match = route === page;
        a.classList.toggle('is-active', !!match);
        a.classList.toggle('is-open', !!match);
        if (match) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
      });
      // update header/footer internal links
      const brand = document.querySelector('.brand');
      if (brand) brand.setAttribute('href', pageHref('home'));
      const navJoin = document.querySelector('.nav-join');
      if (navJoin) navJoin.setAttribute('href', pageHref('join-us'));
      document.querySelectorAll('#site-footer-slot a[href]').forEach(a => {
        const href = a.getAttribute('href') || '';
        if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http') || href.startsWith('#')) return;
        if (href.includes('about')) a.setAttribute('href', pageHref('about'));
        else if (href.includes('services')) a.setAttribute('href', pageHref('services'));
        else if (href.includes('work')) a.setAttribute('href', pageHref('work'));
        else if (href.includes('contact')) a.setAttribute('href', pageHref('contact'));
        else if (href.includes('join-us')) a.setAttribute('href', pageHref('join-us'));
        else a.setAttribute('href', pageHref('home'));
      });

      // cleanup previous page-mounted components before swap-in scripts
      try { if (window.__nlEndIntro) window.__nlEndIntro(); } catch(e) {}
      ['__nlCleanupTunnel','__nlCleanupOrbit','__nlCleanupLanyard','__nlCleanupElectricLogo'].forEach((k) => {
        try { const fn = window[k]; if (typeof fn === 'function') fn(); } catch (e) {}
        window[k] = null;
      });
      ['__nlMountTunnel','__nlMountOrbit','__nlMountLanyard','__nlMountElectricLogo','__nlMountHeroAscii'].forEach((k) => { window[k] = null; });

      // update URL before running page scripts so relative imports/paths resolve correctly
      if (push) history.pushState({ url: url.href }, '', url.href);
      window.scrollTo({ top: 0, behavior: 'auto' });

      // re-run page-specific scripts from fetched doc
      document.querySelectorAll('[data-nl-page-script]').forEach(n => n.remove());
      for (const s of scripts) {
        const ns = document.createElement('script');
        for (const attr of Array.from(s.attributes)) ns.setAttribute(attr.name, attr.value);
        if (!s.src) ns.textContent = s.textContent;
        ns.dataset.nlPageScript = '1';
        document.body.appendChild(ns);
      }

      if (window.__nlInitPage) window.__nlInitPage();
      try { if (window.__nlApplyCms) window.__nlApplyCms(); } catch(e) {}
      // module scripts mount async; run init again after they settle
      setTimeout(() => { try { if (window.__nlInitPage) window.__nlInitPage(); } catch(e) {} }, 60);
      setTimeout(() => { try { if (window.__nlInitPage) window.__nlInitPage(); } catch(e) {} }, 350);

      await reveal();
    } catch (err) {
      window.location.href = url.href;
    } finally {
      busy = false;
    }
  }

  // in-page anchor ink wipe (from transition.zip)
  async function wipeToHash(a) {
    const target = document.getElementById(a.hash.slice(1));
    if (!target) return;
    if (busy) return;
    busy = true;
    try {
      await cover();
      const prev = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      target.scrollIntoView();
      document.documentElement.style.scrollBehavior = prev;
      history.pushState(null, '', a.hash);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      await reveal();
    } finally { busy = false; }
  }

  document.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const url = new URL(href, window.location.href);

    // same-page hash
    if (samePageHash(url) && !a.classList.contains('skip')) {
      e.preventDefault();
      wipeToHash(a);
      return;
    }

    if (href.startsWith('#')) return;
    if (!isInternalPage(url)) return;
    e.preventDefault();
    swapTo(url, true);
  });

  window.addEventListener('popstate', () => {
    const url = new URL(window.location.href);
    swapTo(url, false);
  });
})();

