// Flight Path TOC (vanilla adaptation of MC2 UI flight-path-toc)
// No React/framer-motion dependency; uses SVG + RAF + scroll-spy.
export function mountFlightPathToc(container, options = {}) {
  if (!container) return { destroy() {} };
  const items = (options.items && options.items.length ? options.items : []).map(it => ({
    id: it.id, label: it.label, depth: Math.max(0, Math.min(4, it.depth || 0))
  }));
  if (!items.length) return { destroy() {} };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const title = options.title || 'On This Page';
  const showHeader = options.showHeader !== false;
  const showProgress = options.showProgress !== false;
  const showContrail = options.showContrail !== false;

  // Geometry constants (matching component)
  const ROW_PITCH = 40;
  const TOP_STUB = 14;
  const RAIL_BASE_X = 14;
  const INDENT_STEP = 16;
  const BEND_VERTICAL_PAD = 10;
  const CORNER_FILLET = 5.5;
  const NODE_RADIUS = 4.2;
  const CONTRAIL_SPAN = 60;

  const state = { active: 0, hovered: null, curLen: 0, targetLen: 0, raf: 0, destroyed: false, lastDir: 1 };

  function buildPath(vertices, radius) {
    if (!vertices.length) return '';
    if (vertices.length === 1) return `M ${vertices[0].x} ${vertices[0].y}`;
    const cmds = [`M ${vertices[0].x.toFixed(2)} ${vertices[0].y.toFixed(2)}`];
    for (let i = 1; i < vertices.length - 1; i++) {
      const prev = vertices[i-1], curr = vertices[i], next = vertices[i+1];
      const v1x = curr.x-prev.x, v1y = curr.y-prev.y, v2x = next.x-curr.x, v2y = next.y-curr.y;
      const len1 = Math.hypot(v1x,v1y), len2 = Math.hypot(v2x,v2y);
      if (len1 < 0.01 || len2 < 0.01) { cmds.push(`L ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}`); continue; }
      const u1x=v1x/len1,u1y=v1y/len1,u2x=v2x/len2,u2y=v2y/len2;
      if (u1x*u2x+u1y*u2y > 0.999) { cmds.push(`L ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}`); continue; }
      const r = Math.min(radius, len1*0.45, len2*0.45);
      const pInX=curr.x-u1x*r, pInY=curr.y-u1y*r, pOutX=curr.x+u2x*r, pOutY=curr.y+u2y*r;
      cmds.push(`L ${pInX.toFixed(2)} ${pInY.toFixed(2)}`);
      cmds.push(`Q ${curr.x.toFixed(2)} ${curr.y.toFixed(2)} ${pOutX.toFixed(2)} ${pOutY.toFixed(2)}`);
    }
    const last = vertices[vertices.length-1];
    cmds.push(`L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`);
    return cmds.join(' ');
  }

  function buildGeometry() {
    let maxDepth = 0;
    const raw = items.map((item, idx) => {
      const depth = item.depth; if (depth > maxDepth) maxDepth = depth;
      return { id:item.id, depth, x: RAIL_BASE_X + depth*INDENT_STEP, y: TOP_STUB + idx*ROW_PITCH + ROW_PITCH/2 };
    });
    const startX = raw[0].x;
    const startY = Math.max(2, raw[0].y - TOP_STUB - 6);
    const vertices = [{x:startX, y:startY}];
    let cum = 0;
    const pushV = (nx,ny)=>{ const p=vertices[vertices.length-1]; cum += Math.hypot(nx-p.x, ny-p.y); vertices.push({x:nx,y:ny}); };
    const nodes = [];
    raw.forEach((pt, idx) => {
      if (idx===0) { pushV(pt.x, pt.y); nodes.push({...pt, approx:cum}); return; }
      const prev = raw[idx-1];
      if (pt.x === prev.x) { pushV(pt.x, pt.y); }
      else { pushV(prev.x, prev.y + BEND_VERTICAL_PAD); pushV(pt.x, pt.y - BEND_VERTICAL_PAD); pushV(pt.x, pt.y); }
      nodes.push({...pt, approx:cum});
    });
    const lastY = raw[raw.length-1].y;
    return { nodes, pathD: buildPath(vertices, CORNER_FILLET), width: RAIL_BASE_X + maxDepth*INDENT_STEP + 20, height: lastY + ROW_PITCH/2 + 6 };
  }

  const g = buildGeometry();

  // Build DOM
  container.classList.add('flight-toc');
  container.setAttribute('data-flight-toc-root','');
  container.innerHTML = `
    ${showHeader ? `
    <div class="flight-toc-header">
      <div class="flight-toc-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><line x1="21" y1="6" x2="3" y2="6"></line><line x1="15" y1="12" x2="3" y2="12"></line><line x1="17" y1="18" x2="3" y2="18"></line></svg>
        <span>${title}</span>
      </div>
      ${showProgress ? `<div class="flight-toc-progress" aria-hidden="true"><span class="cur">01</span>/<span class="tot">${String(items.length).padStart(2,'0')}</span></div>` : ''}
    </div>` : ''}
    <div class="flight-toc-body" style="min-height:${g.height}px">
      <svg class="flight-toc-svg" width="${g.width}" height="${g.height}" viewBox="0 0 ${g.width} ${g.height}" aria-hidden="true">
        <defs>
          <linearGradient id="ft-contrail" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="60">
            <stop offset="0%" stop-color="var(--toc-contrail)" stop-opacity="0"/>
            <stop offset="100%" stop-color="var(--toc-contrail)" stop-opacity="1"/>
          </linearGradient>
          <filter id="ft-glow" x="-40%" y="-15%" width="180%" height="130%">
            <feGaussianBlur stdDeviation="1.4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <mask id="ft-future-mask">
            <rect x="-20" y="-20" width="${g.width+40}" height="${g.height+40}" fill="white"/>
            <path class="ft-future-cutout" d="${g.pathD}" fill="none" stroke="black" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
            ${g.nodes.map(n=>`<circle cx="${n.x}" cy="${n.y}" r="${NODE_RADIUS+0.5}" fill="black"></circle>`).join('')}
            <circle class="ft-plane-cut" cx="0" cy="0" r="10.5" fill="black"/>
          </mask>
          <mask id="ft-visited-mask">
            <rect x="-20" y="-20" width="${g.width+40}" height="${g.height+40}" fill="white"/>
            ${g.nodes.map(n=>`<circle cx="${n.x}" cy="${n.y}" r="${NODE_RADIUS-0.4}" fill="black"></circle>`).join('')}
          </mask>
        </defs>
        <path class="ft-measure" d="${g.pathD}" fill="none" stroke="none"/>
        <path d="${g.pathD}" fill="none" stroke="var(--toc-line-future)" stroke-width="1.5" stroke-dasharray="4 4.5" stroke-linecap="round" stroke-linejoin="round" mask="url(#ft-future-mask)"/>
        <path class="ft-visited" d="${g.pathD}" fill="none" stroke="var(--toc-line-visited)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" mask="url(#ft-visited-mask)"/>
        ${showContrail ? `<path class="ft-contrail" d="${g.pathD}" fill="none" stroke="url(#ft-contrail)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" filter="url(#ft-glow)"/>` : ''}
        ${g.nodes.map((n,i)=>`<circle class="ft-node" data-i="${i}" cx="${n.x}" cy="${n.y}" r="${NODE_RADIUS}" fill="none" stroke="var(--toc-node-future)" stroke-width="1.5"></circle>`).join('')}
        <g class="ft-plane">
          <path d="M 0 11.2 C -1.1 11.2 -1.75 10.1 -1.75 8.4 L -1.75 2.6 L -9.9 -0.9 C -10.6 -1.22 -10.85 -1.95 -10.55 -2.62 C -10.3 -3.18 -9.75 -3.4 -9.1 -3.18 L -1.75 -1.0 L -1.75 -6.3 L -4.5 -8.1 C -4.9 -8.35 -5.0 -8.82 -4.78 -9.22 C -4.58 -9.58 -4.18 -9.7 -3.78 -9.55 L 0 -8.5 L 3.78 -9.55 C 4.18 -9.7 4.58 -9.58 4.78 -9.22 C 5.0 -8.82 4.9 -8.35 4.5 -8.1 L 1.75 -6.3 L 1.75 -1.0 L 9.1 -3.18 C 9.75 -3.4 10.3 -3.18 10.55 -2.62 C 10.85 -1.95 10.6 -1.22 9.9 -0.9 L 1.75 2.6 L 1.75 8.4 C 1.75 10.1 1.1 11.2 0 11.2 Z" fill="var(--toc-plane)"/>
        </g>
      </svg>
      <ul class="flight-toc-list" role="list">
        ${items.map((item, idx) => {
          const pad = RAIL_BASE_X + item.depth*INDENT_STEP + 20;
          return `<li class="flight-toc-item"><button type="button" class="flight-toc-btn" data-index="${idx}" data-id="${item.id}" style="padding-left:${pad}px" aria-current="${idx===0?'location':'false'}"><span class="active-pill" aria-hidden="true"></span><span class="label">${item.label}</span></button></li>`;
        }).join('')}
      </ul>
    </div>
  `;

  const measurePath = container.querySelector('.ft-measure');
  const visitedPath = container.querySelector('.ft-visited');
  const contrailPath = container.querySelector('.ft-contrail');
  const contrailGrad = container.querySelector('#ft-contrail');
  const futureCut = container.querySelector('.ft-future-cutout');
  const planeCut = container.querySelector('.ft-plane-cut');
  const plane = container.querySelector('.ft-plane');
  const nodeEls = Array.from(container.querySelectorAll('.ft-node'));
  const btns = Array.from(container.querySelectorAll('.flight-toc-btn'));
  const progressCur = container.querySelector('.flight-toc-progress .cur');

  function getLenAtY(targetY, total) {
    let lo=0, hi=total;
    for (let i=0;i<18;i++){ const mid=(lo+hi)*0.5; const pt=measurePath.getPointAtLength(mid); if (pt.y < targetY) lo=mid; else hi=mid; }
    return (lo+hi)*0.5;
  }

  let exact = g.nodes.map(n=>n.approx);
  function measure() {
    const total = measurePath.getTotalLength();
    if (total>0) exact = g.nodes.map(n => getLenAtY(n.y, total));
  }
  // measure after layout
  requestAnimationFrame(() => { measure(); setActive(0, true); render(0); });

  function setActive(index, immediate=false) {
    index = Math.max(0, Math.min(items.length-1, index));
    const prev = state.active;
    state.active = index;
    state.targetLen = exact[index] || 0;
    if (index !== prev) state.lastDir = index < prev ? -1 : 1;
    btns.forEach((b,i)=> b.setAttribute('aria-current', i===index ? 'location' : 'false'));
    if (progressCur) progressCur.textContent = String(index+1).padStart(2,'0');
    if (immediate || prefersReduced) { state.curLen = state.targetLen; render(state.curLen); }
    else startAnim();
  }

  function render(len) {
    const total = measurePath.getTotalLength();
    if (!total) return;
    const clamped = Math.max(0, Math.min(total, len));
    const pt = measurePath.getPointAtLength(clamped);
    // heading: follow direction of travel or rest up/down
    let angle = 0;
    const dist = Math.abs(state.targetLen - clamped);
    if (dist > 2 && !prefersReduced) {
      const dir = (state.targetLen - clamped) > 0 ? 1 : -1;
      const s1 = Math.max(0, Math.min(total, clamped - dir*2));
      const s2 = Math.max(0, Math.min(total, clamped + dir*5));
      const p1 = measurePath.getPointAtLength(s1), p2 = measurePath.getPointAtLength(s2);
      const dx=p2.x-p1.x, dy=p2.y-p1.y;
      if (Math.hypot(dx,dy)>0.05) angle = (Math.atan2(dy,dx)*180/Math.PI) - 90;
    } else {
      angle = state.lastDir === -1 ? 180 : 0;
    }
    plane.setAttribute('transform', `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
    planeCut.setAttribute('cx', pt.x.toFixed(2)); planeCut.setAttribute('cy', pt.y.toFixed(2));
    const dashOffset = Math.max(0, total-clamped).toFixed(2);
    const totalStr = total.toFixed(2);
    visitedPath.setAttribute('stroke-dasharray', totalStr);
    visitedPath.setAttribute('stroke-dashoffset', dashOffset);
    futureCut.setAttribute('stroke-dasharray', totalStr);
    futureCut.setAttribute('stroke-dashoffset', dashOffset);
    if (contrailPath && contrailGrad) {
      contrailPath.setAttribute('stroke-dasharray', totalStr);
      contrailPath.setAttribute('stroke-dashoffset', dashOffset);
      contrailGrad.setAttribute('y1', (pt.y - CONTRAIL_SPAN).toFixed(2));
      contrailGrad.setAttribute('y2', pt.y.toFixed(2));
    }
    nodeEls.forEach((c, idx) => {
      const nodeLen = exact[idx] ?? g.nodes[idx].approx;
      const d = nodeLen - clamped;
      const isH = state.hovered === idx;
      if (Math.abs(d) < 8.5) { c.style.opacity='0'; }
      else if (d < 0) { c.style.opacity='1'; c.setAttribute('fill', isH?'var(--toc-node-hover)':'var(--toc-node-visited)'); c.setAttribute('stroke','none'); c.setAttribute('r', String(isH?NODE_RADIUS+0.55:NODE_RADIUS)); }
      else { c.style.opacity='1'; c.setAttribute('fill','none'); c.setAttribute('stroke', isH?'var(--toc-node-hover)':'var(--toc-node-future)'); c.setAttribute('stroke-width', isH?'1.8':'1.5'); c.setAttribute('r', String(isH?NODE_RADIUS+0.45:NODE_RADIUS)); }
    });
  }

  function startAnim() {
    if (state.raf) return;
    const step = () => {
      state.raf = 0;
      const diff = state.targetLen - state.curLen;
      if (Math.abs(diff) < 0.5) { state.curLen = state.targetLen; render(state.curLen); return; }
      state.curLen += diff * 0.16; // smooth ease
      render(state.curLen);
      state.raf = requestAnimationFrame(step);
    };
    state.raf = requestAnimationFrame(step);
  }

  // Click handlers
  btns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const el = id && document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      setActive(idx);
    });
    btn.addEventListener('mouseenter', ()=>{ state.hovered = idx; render(state.curLen); });
    btn.addEventListener('mouseleave', ()=>{ state.hovered = null; render(state.curLen); });
    btn.addEventListener('focus', ()=>{ state.hovered = idx; render(state.curLen); });
    btn.addEventListener('blur', ()=>{ state.hovered = null; render(state.curLen); });
    btn.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key==='ArrowDown') next=(idx+1)%items.length;
      else if (e.key==='ArrowUp') next=(idx-1+items.length)%items.length;
      else if (e.key==='Home') next=0;
      else if (e.key==='End') next=items.length-1;
      if (next!==null){ e.preventDefault(); btns[next].focus(); btns[next].click(); }
    });
  });

  // Scroll spy
  const sectionEls = items.map(it => document.getElementById(it.id)).filter(Boolean);
  let spyLocked = false;
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver((entries) => {
    const visible = entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
    if (visible[0]) {
      const id = visible[0].target.id;
      const idx = items.findIndex(it=>it.id===id);
      if (idx >= 0) setActive(idx);
    }
  }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 }) : null;
  sectionEls.forEach(el => io && io.observe(el));

  // fallback scroll spy
  function onScroll() {
    let best = 0, bestDist = Infinity;
    items.forEach((it, idx) => {
      const el = document.getElementById(it.id); if(!el) return;
      const r = el.getBoundingClientRect();
      const dist = Math.abs(r.top - 140);
      if (r.top <= 220 && dist < bestDist) { bestDist = dist; best = idx; }
    });
    // only if no IO visible trigger recently; cheap enough
    if (!io) setActive(best);
  }
  window.addEventListener('scroll', onScroll, { passive:true });

  return {
    destroy() {
      state.destroyed = true;
      if (state.raf) cancelAnimationFrame(state.raf);
      window.removeEventListener('scroll', onScroll);
      if (io) io.disconnect();
      container.innerHTML = '';
      container.classList.remove('flight-toc');
    }
  };
}
