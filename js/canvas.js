import { state, dom } from './state.js';
import { MINIMAP_W } from './constants.js';

export function touchDist(a, b) {
  return Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
}

export function updateMinimap() {
  const dw = dom.diagramContainer.offsetWidth;
  const dh = dom.diagramContainer.offsetHeight;
  if (!dw || !dh || !dom.minimapSvgWrap.firstChild) return;

  const ms = MINIMAP_W / dw;
  const mmH = Math.round(dh * ms);

  dom.minimapInner.style.height = mmH + 'px';
  dom.minimapSvgWrap.style.transform = `scale(${ms})`;

  const vpRect = dom.viewport.getBoundingClientRect();
  const visX = -state.panX / state.scale;
  const visY = -state.panY / state.scale;
  const visW =  vpRect.width  / state.scale;
  const visH =  vpRect.height / state.scale;

  const rx = Math.max(0, visX * ms);
  const ry = Math.max(0, visY * ms);
  const rw = Math.min(visW * ms, MINIMAP_W - rx);
  const rh = Math.min(visH * ms, mmH - ry);

  dom.minimapVp.style.left   = rx + 'px';
  dom.minimapVp.style.top    = ry + 'px';
  dom.minimapVp.style.width  = Math.max(4, rw) + 'px';
  dom.minimapVp.style.height = Math.max(4, rh) + 'px';
}

export function refreshMinimapSvg() {
  if (!state.currentSvg) { dom.minimap.style.display = 'none'; return; }
  dom.minimap.style.display = '';
  dom.minimapSvgWrap.innerHTML = state.currentSvg;
  const svgEl = dom.minimapSvgWrap.querySelector('svg');
  if (svgEl) {
    let w = parseFloat(svgEl.getAttribute('width'));
    let h = parseFloat(svgEl.getAttribute('height'));
    if (!w || !h || isNaN(w) || isNaN(h)) {
      const vb = svgEl.getAttribute('viewBox');
      if (vb) { const p = vb.split(/[\s,]+/).map(Number); w = p[2]; h = p[3]; }
    }
    if (w && h) {
      svgEl.setAttribute('width',  w);
      svgEl.setAttribute('height', h);
    }
    svgEl.style.display = 'block';
  }
  requestAnimationFrame(updateMinimap);
}

export function applyTransform() {
  dom.transformRoot.style.transform =
    `translate(${state.panX}px, ${state.panY}px) scale(${state.scale})`;
  dom.zoomLabel.textContent = `${Math.round(state.scale * 100)}%`;
  updateMinimap();
}

export function zoomBy(delta, centerX, centerY) {
  const oldScale = state.scale;
  const factor = delta > 0 ? (1 + state.zoomStep) : (1 - state.zoomStep);
  let ns = Math.max(state.minScale, Math.min(state.maxScale, oldScale * factor));
  if (ns === oldScale) return;
  state.panX = centerX - (centerX - state.panX) * (ns / oldScale);
  state.panY = centerY - (centerY - state.panY) * (ns / oldScale);
  state.scale = ns;
  applyTransform();
}

export function fitToScreen() {
  const w = dom.diagramContainer.offsetWidth;
  const h = dom.diagramContainer.offsetHeight;
  if (!w || !h) return;
  const vpRect = dom.viewport.getBoundingClientRect();
  const pad = 60;
  let s = Math.min((vpRect.width - pad * 2) / w, (vpRect.height - pad * 2) / h);
  s = Math.max(state.minScale, Math.min(state.maxScale, s));
  state.panX = (vpRect.width  - w * s) / 2;
  state.panY = (vpRect.height - h * s) / 2;
  state.scale = s;
  state.diagramX = 0; state.diagramY = 0;
  dom.diagramContainer.style.transform = '';
  applyTransform();
}
