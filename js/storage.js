import { dom } from './state.js';
import { STORAGE, HISTORY_MAX, DEFAULT_CODE } from './constants.js';

let saveCodeTimer;

export function saveCode() {
  clearTimeout(saveCodeTimer);
  saveCodeTimer = setTimeout(() =>
    localStorage.setItem(STORAGE.CODE, dom.textarea.value), 800);
}

export function loadSavedState() {
  return {
    code:        localStorage.getItem(STORAGE.CODE) ?? DEFAULT_CODE,
    theme:       localStorage.getItem(STORAGE.THEME) ?? 'default',
    wrap:        localStorage.getItem(STORAGE.WRAP) === 'true',
    drawerWidth: parseInt(localStorage.getItem(STORAGE.DRAWER_W)) || 380,
  };
}

export function saveHistory(code) {
  const items = loadHistoryItems();
  if (items.length > 0 && items[0].code === code) return; // skip duplicates
  items.unshift({ ts: Date.now(), code });
  if (items.length > HISTORY_MAX) items.length = HISTORY_MAX;
  localStorage.setItem(STORAGE.HISTORY, JSON.stringify(items));
}

export function loadHistoryItems() {
  try { return JSON.parse(localStorage.getItem(STORAGE.HISTORY)) ?? []; }
  catch { return []; }
}
