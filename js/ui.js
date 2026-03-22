import { state, dom } from './state.js';
import { STORAGE } from './constants.js';

export function timestamp() {
  const d = new Date();
  return d.getFullYear()
    + String(d.getMonth() + 1).padStart(2, '0')
    + String(d.getDate()).padStart(2, '0')
    + String(d.getHours()).padStart(2, '0')
    + String(d.getMinutes()).padStart(2, '0')
    + String(d.getSeconds()).padStart(2, '0');
}

export function toast(message, type = 'info') {
  const icon = type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info';
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="material-symbols-rounded">${icon}</span>${message}`;
  dom.toastContainer.appendChild(el);
  setTimeout(() => {
    el.classList.add('fade-out');
    el.addEventListener('animationend', () => el.remove());
  }, 2200);
}

export function showError(msg) { dom.errorBox.textContent = msg; dom.errorBox.classList.add('visible'); }
export function hideError()    { dom.errorBox.textContent = ''; dom.errorBox.classList.remove('visible'); }

export function toggleWrap() {
  state.wrapEnabled = !state.wrapEnabled;
  dom.textarea.classList.toggle('wrap-on', state.wrapEnabled);
  if (dom.highlightOverlay) dom.highlightOverlay.classList.toggle('wrap-on', state.wrapEnabled);
  dom.btnWrap.classList.toggle('active', state.wrapEnabled);
  dom.btnWrap.dataset.tip = state.wrapEnabled ? 'Disable word wrap' : 'Enable word wrap';
  localStorage.setItem(STORAGE.WRAP, state.wrapEnabled);
}

export function toggleMaximize() {
  state.drawerMaximized = !state.drawerMaximized;
  dom.drawer.classList.toggle('maximized', state.drawerMaximized);
  const icon = dom.btnMaximize.querySelector('.material-symbols-rounded');
  icon.textContent = state.drawerMaximized ? 'close_fullscreen' : 'open_in_full';
  dom.btnMaximize.dataset.tip = state.drawerMaximized ? 'Restore editor' : 'Expand editor';
  dom.btnMaximize.classList.toggle('active', state.drawerMaximized);
  if (state.drawerMaximized && !state.drawerOpen) toggleDrawer();
}

export function toggleDrawer() {
  if (state.drawerMaximized) { toggleMaximize(); return; }
  state.drawerOpen = !state.drawerOpen;
  dom.drawer.classList.toggle('collapsed', !state.drawerOpen);
  if (dom.drawerBackdrop) {
    dom.drawerBackdrop.classList.toggle('visible', state.drawerOpen && window.innerWidth <= 640);
  }
  // Update float toggle button icon: chevron_right = expand, edit_note = already open
  if (dom.btnToggleDrawer) {
    const icon = dom.btnToggleDrawer.querySelector('.material-symbols-rounded');
    icon.textContent = state.drawerOpen ? 'edit_note' : 'chevron_right';
    dom.btnToggleDrawer.title = state.drawerOpen ? 'Collapse editor (Ctrl+B)' : 'Expand editor (Ctrl+B)';
  }
}

export function toggleShortcuts(forceClose = false) {
  const isOpen = dom.shortcutsBackdrop.classList.contains('open');
  dom.shortcutsBackdrop.classList.toggle('open', forceClose ? false : !isOpen);
}

export function toggleFullscreen() {
  if (!document.fullscreenElement) dom.app.requestFullscreen?.() || dom.app.webkitRequestFullscreen?.();
  else document.exitFullscreen?.() || document.webkitExitFullscreen?.();
}
