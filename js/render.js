import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
import { state, dom } from './state.js';
import { showError, hideError } from './ui.js';
import { fitToScreen, refreshMinimapSvg } from './canvas.js';
import { saveHistory } from './storage.js';
import { syncHighlight } from './highlight.js';

function getMermaidConfig(theme, extraOpts = {}) {
  const base = { startOnLoad: false, securityLevel: 'loose', ...extraOpts };
  if (theme === 'paper') {
    return {
      ...base,
      theme: 'base',
      themeVariables: {
        background:           '#ffffff',
        primaryColor:         '#ffffff',
        primaryBorderColor:   '#c4c4c4',
        primaryTextColor:     '#1a1a1a',
        secondaryColor:       '#f7f7f7',
        tertiaryColor:        '#ffffff',
        lineColor:            '#b0b0b0',
        edgeLabelBackground:  '#ffffff',
        fontFamily:           'Georgia, "Times New Roman", serif',
        fontSize:             '13px',
        nodeBorder:           '#c4c4c4',
        clusterBkg:           '#fafafa',
        clusterBorder:        '#c4c4c4',
        // Sequence diagrams
        actorBkg:             '#ffffff',
        actorBorder:          '#c4c4c4',
        actorTextColor:       '#1a1a1a',
        actorLineColor:       '#b0b0b0',
        signalColor:          '#b0b0b0',
        signalTextColor:      '#1a1a1a',
        labelBoxBkgColor:     '#ffffff',
        labelBoxBorderColor:  '#c4c4c4',
        labelTextColor:       '#1a1a1a',
        loopTextColor:        '#1a1a1a',
        noteBkgColor:         '#f7f7f7',
        noteBorderColor:      '#c4c4c4',
        noteTextColor:        '#1a1a1a',
        // Class / ER
        classText:            '#1a1a1a',
        fillType0:            '#ffffff',
        fillType1:            '#f7f7f7',
      },
    };
  }
  return { ...base, theme };
}

export async function renderDiagram() {
  if (state.isRendering) return;
  const code = dom.textarea.value.trim();
  if (!code) { showError('Enter some Mermaid code.'); return; }

  state.isRendering = true;
  dom.renderBtn.disabled = true;
  hideError();

  try {
    mermaid.initialize(getMermaidConfig(dom.themeSelect.value));
    state.renderCounter++;
    const id = `mmd-${state.renderCounter}`;
    const orphan = document.getElementById('d' + id);
    if (orphan) orphan.remove();

    const { svg, bindFunctions } = await mermaid.render(id, code);
    state.currentSvg = svg;
    saveHistory(code);
    syncHighlight();
    dom.diagramContainer.innerHTML = svg;
    if (bindFunctions) bindFunctions(dom.diagramContainer);

    state.diagramX = 0; state.diagramY = 0;
    dom.diagramContainer.style.transform = '';
    requestAnimationFrame(() => {
      fitToScreen();
      refreshMinimapSvg();
    });
  } catch (err) {
    const msg = (err?.message || err?.str || String(err)).replace(/^.*?Error:\s*/, '').substring(0, 500);
    showError(msg);
    const stray = document.querySelector(`#dmmd-${state.renderCounter}`);
    if (stray) stray.remove();
  } finally {
    state.isRendering = false;
    dom.renderBtn.disabled = false;
  }
}

export async function renderSvgForExport() {
  const code = dom.textarea.value.trim();
  if (!code) return null;
  mermaid.initialize(getMermaidConfig(dom.themeSelect.value, {
    htmlLabels: false,
    flowchart: { htmlLabels: false },
  }));
  const id = `mmd-export-${Date.now()}`;
  try {
    const { svg } = await mermaid.render(id, code);
    return svg;
  } finally {
    const stray = document.getElementById('d' + id);
    if (stray) stray.remove();
  }
}
