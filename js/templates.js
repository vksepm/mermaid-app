import { dom } from './state.js';
import { TEMPLATES } from './constants.js';
import { renderDiagram } from './render.js';
import { syncHighlight } from './highlight.js';
import { saveCode } from './storage.js';

let gridRendered = false;

export function toggleTemplates(forceClose = false) {
  const isOpen = dom.templatesBackdrop.classList.contains('open');
  const opening = forceClose ? false : !isOpen;
  dom.templatesBackdrop.classList.toggle('open', opening);
  if (opening && !gridRendered) { renderTemplatesGrid(); gridRendered = true; }
}

function renderTemplatesGrid() {
  dom.templatesGrid.innerHTML = TEMPLATES.map((t, i) =>
    `<div class="template-card" data-index="${i}">
      <span class="material-symbols-rounded">${t.icon}</span>
      <h4>${t.name}</h4>
      <p>${t.description}</p>
    </div>`
  ).join('');
  dom.templatesGrid.querySelectorAll('.template-card').forEach(el => {
    el.addEventListener('click', () => {
      dom.textarea.value = TEMPLATES[+el.dataset.index].code;
      syncHighlight();
      saveCode();
      toggleTemplates(true);
      renderDiagram();
    });
  });
}
