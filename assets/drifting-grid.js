/**
 * Vanilla port of MC2 UI DriftingGridPattern for the static Nemantoda site.
 * Keeps behavior: drifting SVG grid, glowing cells, fade mask, pause offscreen/reduced motion.
 */
export function mountDriftingGrid(root, opts = {}) {
  if (!root) return () => {};
  const cellSize = opts.cellSize ?? 44;
  const speed = opts.speed ?? 12;
  const angle = opts.angle ?? 35;
  const strokeDasharray = opts.strokeDasharray ?? "";
  const squares = opts.squares ?? 14;
  const interval = opts.interval ?? 1600;
  const fade = opts.fade ?? true;
  const lineColor = opts.lineColor ?? "rgba(255,255,255,0.10)";
  const squareColor = opts.squareColor ?? "#2166D5";
  const background = opts.background ?? "#0B0F14";

  root.classList.add("drifting-grid");
  root.style.background = background;
  root.setAttribute("aria-hidden", "true");

  const uid = "dg-" + Math.random().toString(36).slice(2, 9);
  const patternId = uid + "-p";
  const maskId = uid + "-m";

  root.innerHTML = `
    <svg class="drifting-grid__svg" aria-hidden="true">
      <defs>
        <pattern id="${patternId}" width="${cellSize}" height="${cellSize}" patternUnits="userSpaceOnUse">
          <path d="M ${cellSize} 0 L 0 0 0 ${cellSize}" fill="none" stroke="${lineColor}" stroke-width="1" ${strokeDasharray ? `stroke-dasharray="${strokeDasharray}"` : ""}></path>
        </pattern>
        ${fade ? `<radialGradient id="${maskId}"><stop offset="30%" stop-color="white"/><stop offset="75%" stop-color="black"/></radialGradient>
        <mask id="${maskId}-mask"><rect width="100%" height="100%" fill="url(#${maskId})"/></mask>` : ""}
      </defs>
      <g class="dg-drift">
        <rect width="200%" height="200%" x="-50%" y="-50%" fill="url(#${patternId})" ${fade ? `mask="url(#${maskId}-mask)"` : ""}></rect>
        <g class="dg-squares"></g>
      </g>
    </svg>`;

  const svg = root.querySelector("svg");
  const drift = root.querySelector(".dg-drift");
  const sqGroup = root.querySelector(".dg-squares");
  const maskGrad = root.querySelector(`#${CSS.escape(maskId)}`);
  const maskRect = root.querySelector(`#${CSS.escape(maskId)}-mask rect`);

  // Make mask responsive to element size
  const updateMask = () => {
    if (!maskGrad) return;
    const w = root.clientWidth || 1;
    const h = root.clientHeight || 1;
    // Use an ellipse via gradientTransform isn't supported on radialGradient consistently; simpler: use CSS mask on svg.
  };
  // Prefer CSS mask for better support
  if (fade) {
    svg.style.maskImage = "radial-gradient(ellipse at center, black 30%, transparent 75%)";
    svg.style.webkitMaskImage = "radial-gradient(ellipse at center, black 30%, transparent 75%)";
    // remove SVG mask nodes (not needed)
    const m = root.querySelector(`#${CSS.escape(maskId)}-mask`);
    if (m) m.remove();
    const rg = root.querySelector(`#${CSS.escape(maskId)}`);
    if (rg) rg.remove();
    const rect = root.querySelector("rect");
    if (rect) rect.removeAttribute("mask");
  }

  const offset = { x: 0, y: 0 };
  let raf = 0, last = 0, timer, visible = false, seed = 7, nextId = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rad = (angle * Math.PI) / 180;
  const vx = Math.cos(rad) * speed;
  const vy = Math.sin(rad) * speed;

  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const apply = () => {
    const t = `translate(${offset.x.toFixed(2)} ${offset.y.toFixed(2)})`;
    drift.setAttribute("transform", t);
  };

  const pick = () => {
    const w = root.clientWidth;
    const h = root.clientHeight;
    const cols = Math.ceil(w / cellSize);
    const rows = Math.ceil(h / cellSize);
    const startX = Math.floor(-offset.x / cellSize);
    const startY = Math.floor(-offset.y / cellSize);
    sqGroup.innerHTML = "";
    for (let i = 0; i < squares; i++) {
      const gx = startX + Math.floor(rand() * cols);
      const gy = startY + Math.floor(rand() * rows);
      const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("x", String(gx * cellSize + 1));
      r.setAttribute("y", String(gy * cellSize + 1));
      r.setAttribute("width", String(cellSize - 1));
      r.setAttribute("height", String(cellSize - 1));
      r.setAttribute("fill", squareColor);
      r.style.opacity = "0.18";
      r.style.animation = `dgPulse ${interval * 1.25}ms ease-in-out ${(i % 5) * 180}ms infinite`;
      if (reduce) r.style.animation = "none";
      sqGroup.appendChild(r);
    }
  };

  const frame = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    offset.x += vx * dt;
    offset.y += vy * dt;
    apply();
    if (visible) raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (reduce) { apply(); pick(); return; }
    if (speed !== 0) { last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
    clearInterval(timer); timer = setInterval(pick, interval);
  };
  const stop = () => { cancelAnimationFrame(raf); clearInterval(timer); };

  // inject keyframes once
  if (!document.getElementById("dg-style")) {
    const style = document.createElement("style");
    style.id = "dg-style";
    style.textContent = `@keyframes dgPulse{0%,100%{opacity:.06}50%{opacity:.22}}`;
    document.head.appendChild(style);
  }

  requestAnimationFrame(pick);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start(); else stop();
  });
  io.observe(root);

  return () => { stop(); io.disconnect(); root.innerHTML = ""; root.classList.remove("drifting-grid"); };
}
