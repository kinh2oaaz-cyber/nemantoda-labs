// Vanilla Dock (adapted from React Bits Dock) - simplified (no menus)
const THEMES = {
  dark: {
    '--dock-panel': 'rgba(38, 35, 46, 0.72)',
    '--dock-panel-edge': 'rgba(255, 255, 255, 0.10)',
    '--dock-panel-highlight': 'rgba(255, 255, 255, 0.08)',
    '--dock-panel-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.55), 0 6px 16px -8px rgba(0, 0, 0, 0.35)',
    '--dock-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
    '--dock-tile-edge': 'rgba(255, 255, 255, 0.07)',
    '--dock-tile-highlight': 'rgba(255, 255, 255, 0.12)',
    '--dock-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
    '--dock-ink': '#f4f4f5',
    '--dock-label': '#2a2731',
    '--dock-label-ink': '#f4f4f5',
    '--dock-dot': 'rgba(255, 255, 255, 0.72)',
    '--dock-separator': 'rgba(255, 255, 255, 0.12)',
    '--dock-press': 'brightness(0.75)',
    '--dock-accent': '#0a84ff'
  },
  light: {
    '--dock-panel': 'rgba(240, 240, 243, 0.84)',
    '--dock-panel-edge': 'rgba(24, 24, 27, 0.08)',
    '--dock-panel-highlight': 'rgba(255, 255, 255, 0.95)',
    '--dock-panel-shadow': '0 22px 44px -22px rgba(24, 24, 27, 0.22), 0 6px 16px -10px rgba(24, 24, 27, 0.12)',
    '--dock-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
    '--dock-tile-edge': 'rgba(24, 24, 27, 0.08)',
    '--dock-tile-highlight': 'rgba(255, 255, 255, 1)',
    '--dock-tile-shadow': '0 4px 10px -5px rgba(24, 24, 27, 0.25)',
    '--dock-ink': '#27272a',
    '--dock-label': '#ffffff',
    '--dock-label-ink': '#18181b',
    '--dock-dot': '#2166D5',
    '--dock-separator': 'rgba(24, 24, 27, 0.12)',
    '--dock-press': 'brightness(0.92)',
    '--dock-accent': '#2166D5'
  }
};

function clamp(v,min,max){ return Math.min(max, Math.max(min,v)); }

export function mountDock(container, opts = {}) {
  if (!container) return { destroy(){} };
  const items = opts.items || [];
  const base = Math.max(16, opts.baseItemSize || 50);
  const peak = Math.max(base, opts.magnification || 70);
  const thickness = Math.max(base, opts.panelHeight || 68);
  const gap = Math.max(0, opts.gap ?? 10);
  const distance = Math.max(1, opts.distance || 200);
  const theme = THEMES[opts.theme || 'light'] || THEMES.light;
  const side = opts.position || 'bottom';

  container.className = `dock dock--${side}`;
  container.setAttribute('role','toolbar');
  container.setAttribute('aria-label','Navigation');
  container.style.setProperty('--dock-base', base+'px');
  container.style.setProperty('--dock-thickness', thickness+'px');
  container.style.setProperty('--dock-gap', gap+'px');
  container.style.setProperty('--dock-pad', ((thickness-base)/2)+'px');
  container.style.setProperty('--dock-reach', (peak-base)+'px');
  container.style.setProperty('--dock-round', String(clamp(opts.roundness ?? 0.5,0,1)));
  Object.entries(theme).forEach(([k,v])=>container.style.setProperty(k,v));

  container.innerHTML = items.map((item, i) => {
    if (item.separator) return `<span class="dock-separator" aria-hidden="true"></span>`;
    return `
      <button type="button" class="dock-item" data-index="${i}" aria-label="${item.label||''}" ${item.active ? 'data-active="1"' : ''}>
        <span class="dock-tile"><span class="dock-face">${item.icon||''}</span></span>
        ${item.active ? '<span class="dock-dot" aria-hidden="true"></span>' : ''}
        <span class="dock-label" aria-hidden="true">${item.label||''}</span>
      </button>`;
  }).join('');

  const nodes = Array.from(container.querySelectorAll('.dock-item'));
  const states = nodes.map(()=>({size:base, v:0, target:base}));
  let raf = 0, last = 0, pointerInside = false, px = 0;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function layoutSizes() {
    const rect = container.getBoundingClientRect();
    const centerXBase = [];
    // compute centers based on base sizes
    let cursor = 0;
    const spans = items.filter(it=>!it?.separator).map(()=>base);
    // easier: use actual node centers when at base
    nodes.forEach((node, idx) => {
      const r = node.getBoundingClientRect();
      centerXBase[idx] = r.left + r.width/2;
    });
    return {rect};
  }

  function setTargets(clientX) {
    const rect = container.getBoundingClientRect();
    const totalW = nodes.length * base + gap * Math.max(0, nodes.length-1);
    let left = rect.left + (rect.width - totalW)/2;
    nodes.forEach((node, i) => {
      const center = left + i*(base+gap) + base/2;
      const reach = Math.abs(clientX - center) / distance;
      const t = base + (peak-base) * (reach < 1 ? Math.cos((reach*Math.PI)/2)**2 : 0);
      states[i].target = t;
    });
  }
  function resetTargets(){ states.forEach(s=>s.target=base); }

  function tick(now){
    raf = 0;
    const dt = Math.min(0.032, Math.max(0.001, (now-last)/1000)); last = now;
    let moving = false;
    nodes.forEach((node,i)=>{
      const s = states[i];
      if (reduce) { s.size = s.target; s.v = 0; }
      else {
        const k = 150/0.1; const c = 12/0.1;
        const h = dt;
        s.v = (s.v + h*k*(s.target-s.size)) / (1 + h*c + h*h*k);
        s.size += s.v*h;
        if (Math.abs(s.v) < 0.01 && Math.abs(s.target-s.size) < 0.01) { s.size=s.target; s.v=0; } else moving = true;
      }
      const size = Math.max(1, s.size);
      node.style.width = size+'px';
      node.style.height = size+'px';
      const tile = node.firstElementChild;
      if (tile) tile.style.transform = `scale(${size/base})`;
    });
    if (moving) raf = requestAnimationFrame(tick);
  }
  function wake(){ if(!raf){ last=performance.now(); raf=requestAnimationFrame(tick);} }

  container.addEventListener('pointermove', (e)=>{ pointerInside=true; px=e.clientX; setTargets(e.clientX); wake(); });
  container.addEventListener('pointerleave', ()=>{ pointerInside=false; resetTargets(); wake(); });
  container.addEventListener('focusin', ()=>{ resetTargets(); wake(); });

  nodes.forEach((node,i)=>{
    node.addEventListener('click', ()=>{ const item = items.filter(it=>!it?.separator)[i]; if(item && item.onClick) item.onClick(); });
    node.addEventListener('focus', ()=>{ resetTargets(); states[i].target = peak; wake(); });
    node.addEventListener('blur', ()=>{ if(!pointerInside) { resetTargets(); wake(); } });
  });

  // initial
  resetTargets(); nodes.forEach((node,i)=>{ node.style.width=base+'px'; node.style.height=base+'px'; });

  return { destroy(){ if(raf) cancelAnimationFrame(raf); container.innerHTML=''; } };
}
