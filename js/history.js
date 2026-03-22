import { dom } from './state.js';
import { loadHistoryItems, saveCode } from './storage.js';
import { renderDiagram } from './render.js';

export function toggleHistory(forceClose = false) {
  const isOpen = dom.historyBackdrop.classList.contains('open');
  const opening = forceClose ? false : !isOpen;
  dom.historyBackdrop.classList.toggle('open', opening);
  if (opening) renderHistoryList();
}

function renderHistoryList() {
  const items = loadHistoryItems();
  if (!items.length) {
    dom.historyList.innerHTML = '<p style="padding:20px;color:var(--text-tertiary)">No history yet. Render a diagram first.</p>';
    return;
  }
  dom.historyList.innerHTML = items.map((item, i) => {
    const date = new Date(item.ts).toLocaleString();
    const preview = item.code.split('\n')[0].slice(0, 60);
    return `<div class="history-entry" data-index="${i}">
      <span class="he-ts">${date}</span>
      <span class="he-preview">${preview}</span>
    </div>`;
  }).join('');
  dom.historyList.querySelectorAll('.history-entry').forEach(el => {
    el.addEventListener('click', () => {
      const code = items[+el.dataset.index].code;
      dom.textarea.value = code;
      saveCode();
      toggleHistory(true);
      renderDiagram();
    });
  });
}
