export function mountCircularCarousel(container, opts = {}) {
  if (!container) return;
  const items = (opts.items && opts.items.length ? opts.items : []);
  if (!items.length) return;
  const cardW = opts.cardWidth || 220;
  const aspect = opts.aspectRatio || 1;
  const cardH = cardW / aspect;
  const gap = opts.gap ?? 25;
  const speed = opts.speed ?? 14; // deg/sec
  const fadeColor = opts.fadeColor || '#ffffff';
  const count = items.length;
  const step = 360 / count;
  const radius = Math.max((count * (cardW + gap)) / (2 * Math.PI), cardW * 0.8);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  container.innerHTML = `
    <div class="circular-carousel" tabindex="0" aria-label="Work carousel" style="--cc-fade:${fadeColor};--cc-radius:${opts.cornerRadius ?? 12}px;">
      <div class="circular-carousel__view">
        <div class="circular-carousel__stage">
          <div class="circular-carousel__camera">
            <div class="circular-carousel__ring"></div>
          </div>
        </div>
      </div>
      ${opts.captions ? `<div class="circular-carousel__caption"><span class="circular-carousel__title"></span><span class="circular-carousel__subtitle"></span><span class="circular-carousel__count"></span></div>` : ``}
    </div>`;
  const root = container.querySelector('.circular-carousel');
  const stage = container.querySelector('.circular-carousel__stage');
  const camera = container.querySelector('.circular-carousel__camera');
  const ring = container.querySelector('.circular-carousel__ring');
  const titleEl = container.querySelector('.circular-carousel__title');
  const subEl = container.querySelector('.circular-carousel__subtitle');
  const countEl = container.querySelector('.circular-carousel__count');

  const cards = items.map((item, i) => {
    const card = document.createElement('div');
    card.className = 'circular-carousel__card';
    const img = document.createElement('img');
    img.src = item.src; img.alt = item.alt || ''; img.draggable = false; img.loading = 'lazy';
    img.style.width = cardW + 'px'; img.style.height = cardH + 'px';
    img.style.left = (-cardW/2) + 'px'; img.style.top = (-cardH/2) + 'px';
    card.appendChild(img);
    ring.appendChild(card);
    return { card, img, item };
  });

  let angle = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, target = null, paused = false;
  function layout(){
    const rect = root.getBoundingClientRect();
    const w = rect.width || 800; const h = rect.height || 560;
    const fit = Math.min(1, (w*0.9)/(radius*2 + cardW), (h*0.72)/(cardH*1.6));
    stage.style.perspective = `${Math.max(900, radius*3)}px`;
    camera.style.transform = `translateZ(${-radius}px) rotateX(-6deg)`;
    ring.style.transform = `rotateY(${angle}deg)`;
    cards.forEach((c, i) => { c.card.style.transform = `rotateY(${i*step}deg) translateZ(${radius}px)`; });
    stage.style.transform = `scale(${fit})`;
  }
  function setCaption(){
    if (!opts.captions) return;
    const idx = ((Math.round(-angle/step)%count)+count)%count;
    const it = items[idx];
    titleEl.textContent = it.title || it.alt || '';
    subEl.textContent = it.subtitle || '';
    countEl.textContent = `${String(idx+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;
  }
  function frame(now){
    frame._last = frame._last || now;
    const dt = Math.min(0.05, (now - frame._last)/1000);
    frame._last = now;
    if (!dragging && !paused && !reduce) {
      if (target !== null) {
        const diff = target - angle;
        angle += diff * Math.min(1, dt*5);
        if (Math.abs(diff) < 0.2) { angle = target; target = null; }
      } else {
        angle += speed * dt;
      }
    }
    layout(); setCaption();
    requestAnimationFrame(frame);
  }
  root.addEventListener('pointerdown', (e)=>{ dragging=true; lastX=e.clientX; lastT=performance.now(); target=null; root.setPointerCapture(e.pointerId); });
  root.addEventListener('pointermove', (e)=>{ if(!dragging) return; const dx=e.clientX-lastX; const now=performance.now(); const dt=Math.max(0.001,(now-lastT)/1000); vel = dx/dt * 0.02; angle += dx * 0.25; lastX=e.clientX; lastT=now; });
  root.addEventListener('pointerup', ()=>{ if(!dragging) return; dragging=false; angle += vel; target = Math.round(angle/step)*step; vel=0; });
  root.addEventListener('pointercancel', ()=>{ dragging=false; });
  root.addEventListener('mouseenter', ()=>{ paused = !!opts.pauseOnHover; });
  root.addEventListener('mouseleave', ()=>{ paused = false; dragging=false; });
  root.addEventListener('keydown', (e)=>{ if(e.key==='ArrowRight') target = Math.round(angle/step)*step - step; if(e.key==='ArrowLeft') target = Math.round(angle/step)*step + step; });
  window.addEventListener('resize', layout);
  layout(); setCaption(); requestAnimationFrame(frame);
}