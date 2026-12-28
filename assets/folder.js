// Vanilla Folder (adapted from React Bits Folder) for Nemantoda Labs static site.
export function mountFolder(container, options = {}) {
  if (!container) return () => {};
  const {
    label = 'Projects',
    items = [],
    tabPosition = 'right',
    defaultOpen = false,
    onItemClick
  } = options;
  const docs = (items.length ? items : [
    { title: 'Project brief', description: 'Template ? to be added', badge: 'Document' },
    { title: 'Case study', description: 'Coming when a project ships', badge: 'Pending' },
    { title: 'Screenshots', description: 'Product visuals', badge: 'Media' }
  ]).slice(0, 6);

  container.innerHTML = `
    <div class="nl-folder-root${defaultOpen ? ' is-open' : ''}">
      <div class="nl-folder-stage" role="button" tabindex="0" aria-expanded="${defaultOpen ? 'true' : 'false'}" aria-label="${label} folder">
        <div class="nl-folder-back" aria-hidden="true">
          <div class="nl-folder-back-fill"></div>
          <span class="nl-folder-tab is-${tabPosition}">${label}</span>
          <svg class="nl-folder-back-rim" viewBox="0 0 260 218" preserveAspectRatio="none"><path class="nl-folder-focus" d="M14 42 Q14 28 28 28 L96 28 C108 28 108 0 122 0 L170 0 C184 0 184 28 196 28 L232 28 Q246 28 246 42 L246 204 Q246 218 232 218 L28 218 Q14 218 14 204 Z"/></svg>
        </div>
        <div class="nl-folder-items">
          ${docs.map((item, i) => renderItem(item, i)).join('')}
        </div>
        <div class="nl-folder-front" aria-hidden="true"></div>
      </div>
    </div>
    <div class="nl-folder-zoom" aria-hidden="true">
      <div class="nl-folder-zoom-card" role="dialog" aria-modal="true" aria-label="Project document">
        <button type="button" class="nl-folder-zoom-close" aria-label="Close">?</button>
        <div class="nl-folder-zoom-body"></div>
      </div>
    </div>`;

  const root = container.querySelector('.nl-folder-root');
  const stage = container.querySelector('.nl-folder-stage');
  const zoom = container.querySelector('.nl-folder-zoom');
  const zoomBody = container.querySelector('.nl-folder-zoom-body');
  const closeBtn = container.querySelector('.nl-folder-zoom-close');
  let isOpen = !!defaultOpen;

  function renderItem(item, i) {
    if (item.image) {
      return `<div class="nl-folder-item" data-i="${i}" tabindex="-1" role="button" aria-label="${escapeHtml(item.title || 'Item')}">
        <div class="nl-doc-photo"><img src="${escapeAttr(item.image)}" alt="${escapeAttr(item.alt || item.title || '')}" loading="lazy"><span class="nl-doc-photo-label">${escapeHtml(item.title || '')}</span></div>
      </div>`;
    }
    return `<div class="nl-folder-item" data-i="${i}" tabindex="-1" role="button" aria-label="${escapeHtml(item.title || 'Document')}">
      <div class="nl-doc">
        <span class="nl-doc-title">${escapeHtml(item.title || 'Untitled')}</span>
        ${item.description ? `<span class="nl-doc-desc">${escapeHtml(item.description)}</span>` : ''}
        <span class="nl-doc-line" style="width:92%"></span>
        <span class="nl-doc-line" style="width:82%"></span>
        <span class="nl-doc-line" style="width:88%"></span>
        <span class="nl-doc-block"></span>
        <span class="nl-doc-line" style="width:70%"></span>
        <span class="nl-doc-line" style="width:56%"></span>
        ${item.badge ? `<span class="nl-doc-badge">${escapeHtml(item.badge)}</span>` : ''}
      </div>
    </div>`;
  }
  function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function escapeAttr(s){ return escapeHtml(s).replace(/'/g,'&#39;'); }

  function setOpen(next){
    isOpen = !!next;
    root.classList.toggle('is-open', isOpen);
    stage.setAttribute('aria-expanded', String(isOpen));
    container.querySelectorAll('.nl-folder-item').forEach(el => { el.tabIndex = isOpen ? 0 : -1; });
  }
  function openZoom(item){
    const title = item.title || 'Project document';
    const desc = item.details || item.description || 'Details will be added here when the project is documented.';
    const badge = item.badge || 'Document';
    zoomBody.innerHTML = `
      <p class="k">${escapeHtml(badge)}</p>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(desc)}</p>
      ${item.image ? `<img src="${escapeAttr(item.image)}" alt="${escapeAttr(item.alt||title)}" style="width:100%;border-radius:10px;filter:grayscale(100%);margin:8px 0 16px;display:block;">` : ''}
      <div class="meta">
        <div><span>Status:</span> ${escapeHtml(item.status || 'To be added')}</div>
        <div><span>Type:</span> ${escapeHtml(item.type || 'Project file / document')}</div>
        <div><span>Note:</span> Real project files and details will be added as work is documented.</div>
      </div>`;
    zoom.classList.add('is-open');
    zoom.setAttribute('aria-hidden','false');
  }
  function closeZoom(){ zoom.classList.remove('is-open'); zoom.setAttribute('aria-hidden','true'); }

  stage.addEventListener('click', (e) => {
    if (e.target.closest('.nl-folder-item')) return;
    setOpen(!isOpen);
  });
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!isOpen); }
    if (e.key === 'Escape') setOpen(false);
  });
  container.querySelectorAll('.nl-folder-item').forEach((el, i) => {
    const handler = (e) => {
      e.stopPropagation();
      if (!isOpen) { setOpen(true); return; }
      if (onItemClick) onItemClick(docs[i], i);
      openZoom(docs[i]);
    };
    el.addEventListener('click', handler);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(e); } });
  });
  closeBtn.addEventListener('click', closeZoom);
  zoom.addEventListener('click', (e) => { if (e.target === zoom) closeZoom(); });
  const onDocKey = (e) => { if (e.key === 'Escape') { closeZoom(); if (isOpen) setOpen(false); } };
  document.addEventListener('keydown', onDocKey);

  return () => { document.removeEventListener('keydown', onDocKey); container.innerHTML = ''; };
}
