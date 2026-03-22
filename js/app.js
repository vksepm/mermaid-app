import { dom, state } from './state.js';
import { NAV_STEP, STORAGE } from './constants.js';
import { applyTransform, zoomBy, fitToScreen, touchDist, updateMinimap, refreshMinimapSvg } from './canvas.js';
import { renderDiagram } from './render.js';
import { exportSvg, exportRaster, copySvg } from './export.js';
import { toggleWrap, toggleMaximize, toggleDrawer, toggleShortcuts, toggleFullscreen, toast } from './ui.js';
import { syncHighlight } from './highlight.js';
import { saveCode, loadSavedState } from './storage.js';
import { toggleHistory } from './history.js';
import { toggleTemplates } from './templates.js';

// ── 1. Populate dom object ──
Object.assign(dom, {
  app:               document.getElementById('app'),
  drawer:            document.getElementById('drawer'),
  textarea:          document.getElementById('code-textarea'),
  highlightOverlay:  document.getElementById('code-highlight-overlay'),
  renderBtn:         document.getElementById('render-btn'),
  themeSelect:       document.getElementById('theme-select'),
  errorBox:          document.getElementById('error-box'),
  btnWrap:           document.getElementById('btn-wrap-toggle'),
  btnMaximize:       document.getElementById('btn-maximize-drawer'),
  btnTemplates:      document.getElementById('btn-templates'),
  btnHistory:        document.getElementById('btn-history'),
  exportSvgBtn:      document.getElementById('export-svg-btn'),
  exportPngBtn:      document.getElementById('export-png-btn'),
  exportJpegBtn:     document.getElementById('export-jpeg-btn'),
  exportCopyBtn:     document.getElementById('export-copy-btn'),
  resizeHandle:      document.getElementById('drawer-resize-handle'),
  workspace:         document.getElementById('workspace'),
  viewport:          document.getElementById('canvas-viewport'),
  transformRoot:     document.getElementById('canvas-transform-root'),
  diagramContainer:  document.getElementById('diagram-container'),
  btnToggleDrawer:   document.getElementById('btn-toggle-drawer-float'),
  btnZoomIn:         document.getElementById('btn-zoom-in'),
  btnZoomOut:        document.getElementById('btn-zoom-out'),
  btnFit:            document.getElementById('btn-fit'),
  zoomLabel:         document.getElementById('zoom-label'),
  btnFullscreen:     document.getElementById('btn-fullscreen'),
  navUp:             document.getElementById('nav-up'),
  navDown:           document.getElementById('nav-down'),
  navLeft:           document.getElementById('nav-left'),
  navRight:          document.getElementById('nav-right'),
  navCenter:         document.getElementById('nav-center'),
  minimap:           document.getElementById('minimap'),
  minimapInner:      document.getElementById('minimap-inner'),
  minimapSvgWrap:    document.getElementById('minimap-svg-wrap'),
  minimapVp:         document.getElementById('minimap-vp'),
  toastContainer:    document.getElementById('toast-container'),
  shortcutsBackdrop: document.getElementById('shortcuts-backdrop'),
  btnCloseShortcuts: document.getElementById('btn-close-shortcuts'),
  historyBackdrop:   document.getElementById('history-backdrop'),
  historyList:       document.getElementById('history-list'),
  btnCloseHistory:   document.getElementById('btn-close-history'),
  btnClearHistory:   document.getElementById('btn-clear-history'),
  templatesBackdrop: document.getElementById('templates-backdrop'),
  templatesGrid:     document.getElementById('templates-grid'),
  btnCloseTemplates: document.getElementById('btn-close-templates'),
  drawerBackdrop:    document.getElementById('drawer-backdrop'),
  btnCollapseDrawer: document.getElementById('btn-collapse-drawer'),
});

// ── 2. Load saved state ──
const saved = loadSavedState();
dom.textarea.value = saved.code;
dom.themeSelect.value = saved.theme;
if (saved.wrap) toggleWrap();
if (saved.drawerWidth !== 380) {
  state.drawerWidth = saved.drawerWidth;
  document.documentElement.style.setProperty('--drawer-width', saved.drawerWidth + 'px');
}
if (window.innerWidth <= 640) toggleDrawer(); // start collapsed on phones

// ── 3. Canvas — pan/zoom mouse events ──
dom.viewport.addEventListener('mousedown', (e) => {
  if (e.target === dom.viewport || e.target === dom.transformRoot) {
    state.isPanning = true;
    state.panStartX = e.clientX; state.panStartY = e.clientY;
    state.panOriginX = state.panX; state.panOriginY = state.panY;
    dom.viewport.classList.add('grabbing');
    e.preventDefault();
  }
});

window.addEventListener('mousemove', (e) => {
  if (state.isPanning) {
    state.panX = state.panOriginX + (e.clientX - state.panStartX);
    state.panY = state.panOriginY + (e.clientY - state.panStartY);
    applyTransform();
  }
  if (state.isDraggingDiagram) {
    state.diagramX = state.diagOffsetX + (e.clientX - state.diagStartX) / state.scale;
    state.diagramY = state.diagOffsetY + (e.clientY - state.diagStartY) / state.scale;
    dom.diagramContainer.style.transform = `translate(${state.diagramX}px,${state.diagramY}px)`;
    updateMinimap();
  }
  if (state.isResizingDrawer) {
    const w = Math.max(260, Math.min(window.innerWidth - 100, e.clientX));
    state.drawerWidth = w;
    document.documentElement.style.setProperty('--drawer-width', w + 'px');
    localStorage.setItem(STORAGE.DRAWER_W, w);
  }
});

window.addEventListener('mouseup', () => {
  state.isPanning        && (state.isPanning = false, dom.viewport.classList.remove('grabbing'));
  state.isDraggingDiagram && (state.isDraggingDiagram = false, dom.diagramContainer.classList.remove('grabbing'));
  state.isResizingDrawer  && (state.isResizingDrawer = false, dom.resizeHandle.classList.remove('active'));
});

dom.viewport.addEventListener('wheel', (e) => {
  e.preventDefault();
  const r = dom.viewport.getBoundingClientRect();
  zoomBy(-e.deltaY, e.clientX - r.left, e.clientY - r.top);
}, { passive: false });

// ── 4. Diagram drag ──
dom.diagramContainer.addEventListener('mousedown', (e) => {
  if (e.target.closest('a')) return;
  state.isDraggingDiagram = true;
  state.diagStartX = e.clientX; state.diagStartY = e.clientY;
  state.diagOffsetX = state.diagramX; state.diagOffsetY = state.diagramY;
  dom.diagramContainer.classList.add('grabbing');
  e.preventDefault(); e.stopPropagation();
});

// ── 5. Touch ──
dom.viewport.addEventListener('touchstart', (e) => {
  if (e.touches.length === 1) {
    state.isTouchPanning = true;
    state.panStartX = e.touches[0].clientX; state.panStartY = e.touches[0].clientY;
    state.panOriginX = state.panX; state.panOriginY = state.panY;
  } else if (e.touches.length === 2) {
    state.isTouchPanning = false; state.isPinching = true;
    state.lastTouchDist = touchDist(e.touches[0], e.touches[1]);
    state.panOriginX = state.panX; state.panOriginY = state.panY;
  }
}, { passive: true });

dom.viewport.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (state.isTouchPanning && e.touches.length === 1) {
    state.panX = state.panOriginX + (e.touches[0].clientX - state.panStartX);
    state.panY = state.panOriginY + (e.touches[0].clientY - state.panStartY);
    applyTransform();
  } else if (state.isPinching && e.touches.length === 2) {
    const dist = touchDist(e.touches[0], e.touches[1]);
    const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
    const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    const r = dom.viewport.getBoundingClientRect();
    const cx = midX - r.left, cy = midY - r.top;
    const oldScale = state.scale;
    let ns = Math.max(state.minScale, Math.min(state.maxScale, oldScale * dist / state.lastTouchDist));
    state.panX = cx - (cx - state.panX) * (ns / oldScale);
    state.panY = cy - (cy - state.panY) * (ns / oldScale);
    state.scale = ns; state.lastTouchDist = dist;
    applyTransform();
  }
}, { passive: false });

dom.viewport.addEventListener('touchend', () => { state.isTouchPanning = false; state.isPinching = false; });

// ── 6. Minimap click navigation ──
dom.minimap.addEventListener('click', (e) => {
  const dw = dom.diagramContainer.offsetWidth;
  const dh = dom.diagramContainer.offsetHeight;
  if (!dw || !dh) return;
  const ms = 200 / dw;
  const rect = dom.minimapInner.getBoundingClientRect();
  const cx = (e.clientX - rect.left) / ms;
  const cy = (e.clientY - rect.top)  / ms;
  const vpRect = dom.viewport.getBoundingClientRect();
  state.panX = vpRect.width  / 2 - cx * state.scale;
  state.panY = vpRect.height / 2 - cy * state.scale;
  applyTransform();
});

// ── 7. Drawer resize handle ──
dom.resizeHandle.addEventListener('mousedown', (e) => {
  state.isResizingDrawer = true;
  dom.resizeHandle.classList.add('active');
  e.preventDefault();
});

// ── 8. Nav pad ──
dom.navUp.addEventListener('click',     () => { state.panY += NAV_STEP; applyTransform(); });
dom.navDown.addEventListener('click',   () => { state.panY -= NAV_STEP; applyTransform(); });
dom.navLeft.addEventListener('click',   () => { state.panX += NAV_STEP; applyTransform(); });
dom.navRight.addEventListener('click',  () => { state.panX -= NAV_STEP; applyTransform(); });
dom.navCenter.addEventListener('click', () => fitToScreen());

// ── 9. Keyboard shortcuts ──
document.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  const inTA = document.activeElement === dom.textarea;

  if (e.key === 'Tab' && inTA) {
    e.preventDefault();
    const s = dom.textarea.selectionStart, end = dom.textarea.selectionEnd;
    dom.textarea.value = dom.textarea.value.substring(0, s) + '  ' + dom.textarea.value.substring(end);
    dom.textarea.selectionStart = dom.textarea.selectionEnd = s + 2;
    syncHighlight();
    return;
  }
  if (mod && e.key === 'Enter')  { e.preventDefault(); renderDiagram(); return; }
  if (mod && e.key === 'b')      { e.preventDefault(); toggleDrawer(); return; }
  if (mod && e.shiftKey && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); toggleFullscreen(); return; }
  if (mod && e.key === '0')      { e.preventDefault(); fitToScreen(); return; }
  if (mod && (e.key === '=' || e.key === '+')) {
    e.preventDefault(); const r = dom.viewport.getBoundingClientRect(); zoomBy(1, r.width/2, r.height/2); return;
  }
  if (mod && e.key === '-') {
    e.preventDefault(); const r = dom.viewport.getBoundingClientRect(); zoomBy(-1, r.width/2, r.height/2); return;
  }
  if (mod && !e.shiftKey && e.key === 's') { e.preventDefault(); exportSvg(); return; }
  if (mod && e.shiftKey && (e.key === 's' || e.key === 'S')) { e.preventDefault(); exportRaster('png'); return; }
  if (e.key === '?' && !inTA) { e.preventDefault(); toggleShortcuts(); return; }

  // New: Alt+H = history, Alt+T = templates
  if (e.altKey && (e.key === 'h' || e.key === 'H')) { e.preventDefault(); toggleHistory(); return; }
  if (e.altKey && (e.key === 't' || e.key === 'T')) { e.preventDefault(); toggleTemplates(); return; }

  if (e.key === 'Escape') {
    if (dom.historyBackdrop.classList.contains('open'))   { toggleHistory(true); return; }
    if (dom.templatesBackdrop.classList.contains('open')) { toggleTemplates(true); return; }
    if (dom.shortcutsBackdrop.classList.contains('open')) { toggleShortcuts(true); return; }
    if (document.fullscreenElement) document.exitFullscreen();
    else if (state.drawerMaximized) toggleMaximize();
    else if (state.drawerOpen) toggleDrawer();
    return;
  }
  if (!inTA && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();
    if (e.key === 'ArrowUp')         state.panY += NAV_STEP;
    else if (e.key === 'ArrowDown')  state.panY -= NAV_STEP;
    else if (e.key === 'ArrowLeft')  state.panX += NAV_STEP;
    else                             state.panX -= NAV_STEP;
    applyTransform();
  }
});

// ── 10. Button wiring ──
dom.renderBtn.addEventListener('click', renderDiagram);
dom.exportSvgBtn.addEventListener('click', exportSvg);
dom.exportPngBtn.addEventListener('click', () => exportRaster('png'));
dom.exportJpegBtn.addEventListener('click', () => exportRaster('jpeg'));
dom.exportCopyBtn.addEventListener('click', copySvg);
dom.btnWrap.addEventListener('click', toggleWrap);
dom.btnMaximize.addEventListener('click', toggleMaximize);
dom.btnToggleDrawer.addEventListener('click', toggleDrawer);
dom.btnCollapseDrawer.addEventListener('click', toggleDrawer);
dom.btnZoomIn.addEventListener('click',  () => { const r = dom.viewport.getBoundingClientRect(); zoomBy( 1, r.width/2, r.height/2); });
dom.btnZoomOut.addEventListener('click', () => { const r = dom.viewport.getBoundingClientRect(); zoomBy(-1, r.width/2, r.height/2); });
dom.btnFit.addEventListener('click', fitToScreen);
dom.btnFullscreen.addEventListener('click', toggleFullscreen);

// Shortcuts modal
dom.btnCloseShortcuts.addEventListener('click', () => toggleShortcuts(true));
dom.shortcutsBackdrop.addEventListener('click', (e) => { if (e.target === dom.shortcutsBackdrop) toggleShortcuts(true); });

// History modal
dom.btnHistory.addEventListener('click', () => toggleHistory());
dom.btnCloseHistory.addEventListener('click', () => toggleHistory(true));
dom.btnClearHistory.addEventListener('click', () => {
  localStorage.removeItem(STORAGE.HISTORY);
  toggleHistory(true);
  toast('History cleared', 'success');
});
dom.historyBackdrop.addEventListener('click', (e) => { if (e.target === dom.historyBackdrop) toggleHistory(true); });

// Templates modal
dom.btnTemplates.addEventListener('click', () => toggleTemplates());
dom.btnCloseTemplates.addEventListener('click', () => toggleTemplates(true));
dom.templatesBackdrop.addEventListener('click', (e) => { if (e.target === dom.templatesBackdrop) toggleTemplates(true); });

// Drawer backdrop (mobile)
dom.drawerBackdrop.addEventListener('click', () => toggleDrawer());

// ── 11. Auto-save and highlight sync ──
dom.textarea.addEventListener('input', () => {
  syncHighlight();
  saveCode();
});

dom.textarea.addEventListener('scroll', () => {
  if (!dom.highlightOverlay) return;
  dom.highlightOverlay.scrollTop  = dom.textarea.scrollTop;
  dom.highlightOverlay.scrollLeft = dom.textarea.scrollLeft;
});

dom.themeSelect.addEventListener('change', () => {
  localStorage.setItem(STORAGE.THEME, dom.themeSelect.value);
  renderDiagram();
});

// ── 12. Init ──
dom.minimap.style.display = 'none';
syncHighlight();
applyTransform();
renderDiagram();
