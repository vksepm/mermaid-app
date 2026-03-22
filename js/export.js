import { state, dom } from './state.js';
import { renderSvgForExport } from './render.js';
import { toast, timestamp } from './ui.js';

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

export function exportSvg() {
  if (!state.currentSvg) { toast('No diagram', 'error'); return; }
  triggerDownload(new Blob([state.currentSvg], { type: 'image/svg+xml;charset=utf-8' }), `diagram_${timestamp()}.svg`);
  toast('SVG downloaded', 'success');
}

export async function exportRaster(format) {
  if (!state.currentSvg) { toast('No diagram', 'error'); return; }
  const svgEl = dom.diagramContainer.querySelector('svg');
  if (!svgEl) { toast('No SVG', 'error'); return; }

  let w = parseFloat(svgEl.getAttribute('width'));
  let h = parseFloat(svgEl.getAttribute('height'));
  if (!w || !h || isNaN(w) || isNaN(h)) {
    const vb = svgEl.getAttribute('viewBox');
    if (vb) { const p = vb.split(/[\s,]+/).map(Number); w = p[2]; h = p[3]; }
  }
  if (!w || !h) { const r = svgEl.getBoundingClientRect(); w = r.width / state.scale; h = r.height / state.scale; }

  let exportSvgStr;
  try { exportSvgStr = await renderSvgForExport(); }
  catch { toast('Re-render for export failed', 'error'); return; }
  if (!exportSvgStr) { toast('No diagram code', 'error'); return; }

  const dpr = 2;
  const cw = Math.ceil(w * dpr), ch = Math.ceil(h * dpr);
  const sized = exportSvgStr
    .replace(/width="[^"]*"/, `width="${w}"`)
    .replace(/height="[^"]*"/, `height="${h}"`);

  const url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml;charset=utf-8' }));
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const ctx = c.getContext('2d');
    if (format === 'jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch); }
    ctx.drawImage(img, 0, 0, cw, ch);
    URL.revokeObjectURL(url);
    c.toBlob((b) => {
      if (b) { triggerDownload(b, `diagram_${timestamp()}.${format}`); toast(`${format.toUpperCase()} downloaded`, 'success'); }
      else toast('Export failed', 'error');
    }, format === 'jpeg' ? 'image/jpeg' : 'image/png', 0.95);
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('Render failed', 'error'); };
  img.src = url;
}

export async function copySvg() {
  if (!state.currentSvg) { toast('No diagram', 'error'); return; }
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(state.currentSvg);
    else {
      const t = document.createElement('textarea');
      t.value = state.currentSvg; t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t); t.select(); document.execCommand('copy');
      document.body.removeChild(t);
    }
    toast('Copied to clipboard', 'success');
  } catch { toast('Copy failed', 'error'); }
}
