/**
 * Rotary Dial (vanilla adaptation inspired by MC2 UI RotaryDialFeatures)
 * Mount: mountRotaryDial(container, { label, features: [{name,title,text,chips?}], defaultIndex })
 */
export function mountRotaryDial(container, opts = {}) {
  if (!container) return;
  const features = Array.isArray(opts.features) ? opts.features : [];
  if (!features.length) return;
  const label = opts.label || 'Selection';
  const SWEEP = 240;
  const n = features.length;
  const step = n > 1 ? SWEEP / (n - 1) : 0;
  const angle = (i) => -SWEEP / 2 + i * step;
  let at = Math.min(Math.max(0, opts.defaultIndex || 0), n - 1);
  let held = false;
  let last = null;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  container.innerHTML = `
    <div class="rotary-dial">
      <div class="rotary-dial__wheel">
        ${features.map((f,i)=>{ const a=(angle(i)*Math.PI)/180; const left=50+Math.sin(a)*41; const top=50-Math.cos(a)*41; return `<button type="button" class="rotary-dial__label-btn ${i===at?'is-active':''}" data-index="${i}" style="left:${left}%;top:${top}%">${escapeHtml(f.name)}</button>`; }).join('')}
        <svg viewBox="-100 -100 200 200" aria-hidden="true" class="rotary-dial__svg">
          ${Array.from({length:(n-1)*5+1},(_,i)=>{ const on=i===at*5; const main=i%5===0; const rot=-SWEEP/2 + (i*step)/5; return `<path class="rotary-dial__tick ${on?'is-active':(main?'is-main':'is-minor')}" d="M0 ${main?-64:-61}V-56" transform="rotate(${rot})" stroke-linecap="round" fill="none"></path>`; }).join('')}
        </svg>
        <div class="rotary-dial__knob" role="slider" tabindex="0" aria-label="${escapeHtml(label)}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${at+1}" aria-valuetext="${escapeHtml(features[at].name)}">
          <div class="rotary-dial__knob-face" style="transform:rotate(${angle(at)}deg)">
            <span class="rotary-dial__pointer"></span>
          </div>
        </div>
      </div>
      <div class="rotary-dial__panel" aria-live="polite">
        <div class="rotary-dial__panel-inner"></div>
      </div>
    </div>`;

  const knob = container.querySelector('.rotary-dial__knob');
  const face = container.querySelector('.rotary-dial__knob-face');
  const panel = container.querySelector('.rotary-dial__panel-inner');
  const labelBtns = Array.from(container.querySelectorAll('.rotary-dial__label-btn'));
  const ticks = Array.from(container.querySelectorAll('.rotary-dial__tick'));

  function escapeHtml(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

  function render(){
    const f = features[at];
    const chips = Array.isArray(f.chips) ? f.chips : [];
    panel.innerHTML = `
      <p class="rotary-dial__eyebrow">${escapeHtml(label)}</p>
      <h3 class="rotary-dial__title">${escapeHtml(f.title)}</h3>
      <p class="rotary-dial__text">${escapeHtml(f.text)}</p>
      ${chips.length ? `<div class="rotary-dial__meta">${chips.map(c=>`<span class="rotary-dial__chip">${escapeHtml(c)}</span>`).join('')}</div>` : ''}
    `;
    panel.style.animation = 'none'; panel.offsetHeight; panel.style.animation = '';
    face.style.transform = `rotate(${angle(at)}deg)`;
    knob.setAttribute('aria-valuenow', String(at+1));
    knob.setAttribute('aria-valuetext', f.name);
    labelBtns.forEach((b,i)=>b.classList.toggle('is-active', i===at));
    ticks.forEach((t,i)=>{ const on=i===at*5; const main=i%5===0; t.classList.toggle('is-active', on); t.classList.toggle('is-main', !on && main); t.classList.toggle('is-minor', !on && !main); });
  }

  function go(i){
    const next = Math.min(n-1, Math.max(0,i));
    if (next === at) return;
    at = next;
    render();
  }

  function pointed(e){
    const q = knob.getBoundingClientRect();
    return (Math.atan2(e.clientX - q.left - q.width/2, -(e.clientY - q.top - q.height/2)) * 180) / Math.PI;
  }
  function move(e){
    if (last === null) return;
    const a = pointed(e);
    const by = ((a - last + 540) % 360) - 180;
    last = a;
    const current = angle(at) + by; // approximate
    // compute based on pointer absolute angle relative to start
    // easier: track cumulative angle
  }

  // Pointer drag with cumulative angle
  let baseAngle = angle(at);
  let dragStartPointer = 0;
  let dragStartAngle = 0;
  function onDown(e){
    if (e.button) return;
    knob.setPointerCapture(e.pointerId);
    held = true; knob.classList.add('is-held');
    dragStartPointer = pointed(e);
    dragStartAngle = angle(at);
    baseAngle = angle(at);
  }
  function onMove(e){
    if (!held) return;
    const a = pointed(e);
    const by = ((a - dragStartPointer + 540) % 360) - 180;
    const nextAngle = Math.max(-SWEEP/2 - 8, Math.min(SWEEP/2 + 8, dragStartAngle + by));
    face.style.transform = `rotate(${nextAngle}deg)`;
    const idx = Math.round((nextAngle + SWEEP/2) / step);
    const clamped = Math.min(n-1, Math.max(0, idx));
    if (clamped !== at){ at = clamped; render(); face.style.transform = `rotate(${nextAngle}deg)`; knob.classList.add('is-held'); }
    baseAngle = nextAngle;
  }
  function onUp(){ if(!held) return; held=false; knob.classList.remove('is-held'); face.style.transform = `rotate(${angle(at)}deg)`; render(); }

  knob.addEventListener('pointerdown', onDown);
  knob.addEventListener('pointermove', onMove);
  knob.addEventListener('pointerup', onUp);
  knob.addEventListener('pointercancel', onUp);
  knob.addEventListener('keydown', (e) => {
    const map = {ArrowRight:at+1,ArrowUp:at+1,ArrowLeft:at-1,ArrowDown:at-1,Home:0,End:n-1};
    if (map[e.key] === undefined) return;
    e.preventDefault(); go(map[e.key]);
  });
  labelBtns.forEach(btn => btn.addEventListener('click', ()=> go(Number(btn.dataset.index||0))));

  render();
}
