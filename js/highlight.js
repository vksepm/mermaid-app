import { dom } from './state.js';

export function highlightCode(code) {
  // 1. HTML-escape
  let html = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 2. Comments first (prevent re-tokenizing comment content)
  // NOTE: All span attributes use SINGLE quotes so the double-quote string
  // regex in step 7 never accidentally matches span attribute values.
  html = html.replace(/(%%[^\n]*)/g, "<span class='hl-comment'>$1</span>");

  // 3. Diagram-type keywords and control keywords
  html = html.replace(
    /\b(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|gantt|pie|mindmap|timeline|gitGraph|journey|quadrantChart|block-beta|architecture-beta|subgraph|end|participant|actor|note|loop|alt|else|opt|critical|break|par|rect|title|section|classDef|linkStyle|style|class|direction|commit|branch|checkout|merge)\b/g,
    "<span class='hl-keyword'>$1</span>"
  );

  // 4. Direction tokens
  html = html.replace(/\b(LR|RL|TD|TB|BT)\b/g, "<span class='hl-type'>$1</span>");

  // 5. Arrows (match HTML-escaped versions of --> ==> -.-> <--)
  html = html.replace(/(--&gt;|==&gt;|-\.-&gt;|&lt;--|\.\.&gt;|-\.-)/g, "<span class='hl-arrow'>$1</span>");

  // 6. Mermaid link labels: |text|
  html = html.replace(/\|([^|]+)\|/g, "|<span class='hl-string'>$1</span>|");

  // 7. Quoted strings — uses double-quote regex, safe because all spans above use single quotes
  html = html.replace(/"([^"]*)"/g, '"<span class=\'hl-string\'>$1</span>"');

  return html;
}

export function syncHighlight() {
  if (!dom.highlightOverlay) return;
  dom.highlightOverlay.innerHTML = highlightCode(dom.textarea.value) + '\n';
  dom.highlightOverlay.scrollTop  = dom.textarea.scrollTop;
  dom.highlightOverlay.scrollLeft = dom.textarea.scrollLeft;
}
