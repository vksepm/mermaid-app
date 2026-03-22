# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Mermaid Diagram Canvas** is a web application for creating and exploring Mermaid diagrams with an infinite canvas, pan/zoom controls, themes, and export functionality.

- **Zero build tools**: Pure HTML/CSS/JavaScript served directly
- **Multi-file architecture**: HTML, CSS, and JS are split into focused modules
- **No npm dependencies**: Mermaid.js loaded from jsDelivr CDN
- **PWA enabled**: Progressive Web App with service worker for offline use
- **Features**: Syntax highlighting, localStorage persistence, diagram history (50 entries), template gallery (12 diagram types)

## Getting Started

### Running the App
1. Serve locally with: `python -m http.server 8000` (then visit `http://localhost:8000`)
2. **Do not open `index.html` directly** — ES modules require a server due to CORS
3. App works offline once service worker is registered

### Testing Changes
1. Edit the relevant file(s)
2. Hard refresh browser (Ctrl+Shift+R) to bypass service worker cache
3. Open browser DevTools Console to check for JS errors
4. DevTools > Sources should show individual JS modules loaded (not a bundle)

## File Structure

```
mermaid-app/
├── index.html              # HTML structure only (~160 lines)
├── css/
│   └── styles.css          # All CSS (~650 lines) including new feature styles
├── js/
│   ├── constants.js        # DEFAULT_CODE, MINIMAP_W, NAV_STEP, STORAGE keys, TEMPLATES array
│   ├── state.js            # state{} object + dom{} object (populated by app.js at init)
│   ├── canvas.js           # applyTransform, zoomBy, fitToScreen, updateMinimap, etc.
│   ├── render.js           # renderDiagram, renderSvgForExport (imports mermaid CDN)
│   ├── export.js           # exportSvg, exportRaster, copySvg, triggerDownload
│   ├── ui.js               # toggleWrap, toggleMaximize, toggleDrawer, toggleShortcuts,
│   │                       #   toggleFullscreen, toast, showError, hideError, timestamp
│   ├── highlight.js        # highlightCode, syncHighlight (syntax overlay)
│   ├── storage.js          # saveCode, loadSavedState, saveHistory, loadHistoryItems
│   ├── history.js          # renderHistoryList, toggleHistory
│   ├── templates.js        # renderTemplatesGrid, toggleTemplates
│   └── app.js              # Entry point: initDOM(), register all events, call initial render
├── manifest.json           # PWA configuration
├── sw.js                   # Service worker (offline support + caching, v2 cache)
├── icon-*.png              # PWA app icons (5 variants)
├── generate-icons.py       # Script to regenerate app icons
├── PWA_SETUP.md            # PWA setup documentation
└── README.md               # User documentation
```

## Code Architecture

### Dependency Graph (cycle-free)

```
constants.js  <- (no imports)
state.js      <- (no imports)
canvas.js     <- state.js, constants.js
ui.js         <- state.js
highlight.js  <- state.js
storage.js    <- state.js, constants.js
render.js     <- state.js, ui.js, canvas.js, storage.js, highlight.js  (+mermaid CDN)
export.js     <- state.js, render.js, ui.js
history.js    <- state.js, storage.js, render.js
templates.js  <- state.js, constants.js, render.js, highlight.js, storage.js
app.js        <- ALL of the above (composition root, registers events)
```

### State Management
All app state is centralized in a single `state` object in `js/state.js`:
```javascript
const state = {
  // Canvas transform
  panX: 0, panY: 0, scale: 1,

  // Mouse/touch drag handling
  isPanning: false, isDraggingDiagram: false,

  // Drawer (code editor panel)
  drawerOpen: true, drawerMaximized: false,
  drawerWidth: 380,

  // UI toggles
  wrapEnabled: false,

  // Rendering
  isRendering: false, renderCounter: 0, currentSvg: ''
};
```

### DOM References
All DOM elements are cached in the shared `dom` object (in `js/state.js`, populated by `app.js` at init via `Object.assign(dom, {...})`). Add new element IDs to `app.js`'s `Object.assign` block when adding UI features.

### Key Functions by Category

**Canvas & Transform** (`canvas.js`):
- `applyTransform()` - Apply panX/panY/scale using CSS transforms
- `zoomBy(delta, centerX, centerY)` - Zoom with cursor-centering
- `fitToScreen()` - Auto-scale diagram to fit viewport
- `updateMinimap()` - Update minimap viewport indicator

**Diagram Rendering** (`render.js`):
- `renderDiagram()` - Main render loop (calls Mermaid, saves history, syncs highlight, updates minimap)
- `renderSvgForExport()` - Re-render with `htmlLabels: false` to prevent canvas tainting

**Export** (`export.js`):
- `exportSvg()` - Download diagram as SVG
- `exportRaster(format)` - Download as PNG/JPEG
- `copySvg()` - Copy SVG markup to clipboard

**UI Interactions** (`ui.js`):
- `toggleWrap()` - Toggle word wrap in editor + overlay
- `toggleMaximize()` - Fullscreen editor mode
- `toggleDrawer()` - Show/hide code editor panel
- `toggleShortcuts()` - Show/hide keyboard help panel
- `toggleFullscreen()` - Browser fullscreen

**Syntax Highlighting** (`highlight.js`):
- `highlightCode(code)` - Tokenize Mermaid code into HTML spans
- `syncHighlight()` - Update overlay innerHTML and sync scroll position

**Persistence** (`storage.js`):
- `saveCode()` - Debounced save to localStorage (800ms)
- `loadSavedState()` - Load code, theme, wrap, drawer width
- `saveHistory(code)` - Prepend to 50-entry history ring
- `loadHistoryItems()` - Load history array from localStorage

**History** (`history.js`):
- `toggleHistory(forceClose?)` - Show/hide history modal

**Templates** (`templates.js`):
- `toggleTemplates(forceClose?)` - Show/hide templates modal (lazy-renders grid)

### Event Listeners
All registered in `app.js`:
- **Mouse**: wheel (zoom), mousedown/move/up (pan + diagram drag + drawer resize)
- **Touch**: touchstart/move/end (pan + pinch zoom)
- **Keyboard**: Ctrl+Enter (render), Ctrl+S (export), arrow keys (pan), Alt+H (history), Alt+T (templates), etc.
- **Textarea**: input (sync highlight + save code), scroll (sync overlay scroll)

## Common Development Tasks

### Adding a New Keyboard Shortcut
1. Find the `document.addEventListener('keydown'` block in `js/app.js`
2. Add your key check in the conditional chain
3. Call the appropriate function
4. Update keyboard shortcuts HTML in `index.html` (search for `id="shortcuts-body"`)

### Adding a New Template
1. Add an entry to the `TEMPLATES` array in `js/constants.js`
2. Use a Material Symbols icon name for the `icon` field
3. Write valid Mermaid code for the `code` field

### Modifying Canvas Behavior
1. Edit `applyTransform()` or `zoomBy()` in `js/canvas.js`
2. Edit mouse/touch event handlers in `js/app.js`

### Adding a New Export Format
1. Create export function in `js/export.js` following the `exportRaster()` pattern
2. Add button to HTML in `index.html` drawer-bottom section
3. Register click handler in `js/app.js`

### Adding New localStorage Keys
1. Add key name to the `STORAGE` object in `js/constants.js`
2. Read/write using `STORAGE.KEY_NAME` via functions in `js/storage.js`

### Updating Mermaid Version
1. Update the CDN URL in `js/render.js` (import statement at top)
2. Test all diagram types to ensure compatibility

### Changing Appearance
- **Colors**: Edit CSS variables at top of `css/styles.css` (`:root`)
- **Highlight token colors**: Edit `.hl-keyword`, `.hl-type`, `.hl-arrow`, etc. in `css/styles.css`
- **Layout**: Edit CSS for `#drawer`, `#workspace`, etc.

## Theme System

Four built-in themes (Mermaid themes, set via `<select id="theme-select">`):
1. **Default** (light)
2. **Dark**
3. **Forest** (green-tinted)
4. **Neutral** (monochromatic)

Theme is persisted to `localStorage` (`mmd-theme`). Change handling is in `app.js`.

## New Features (added in multi-file refactor)

### Syntax Highlighting
- The textarea text color is set to `transparent`; a `#code-highlight-overlay` div sits behind it
- `highlight.js` tokenizes Mermaid code with HTML-escaped regex patterns
- Scroll sync: `textarea scroll` event updates overlay `scrollTop`/`scrollLeft`
- Wrap sync: `toggleWrap()` applies `.wrap-on` to both textarea and overlay

### localStorage Persistence
- Code: debounced 800ms after input -> `mmd-code`
- Theme: on change -> `mmd-theme`
- Drawer width: on resize -> `mmd-drawer-w`
- History: on each successful render -> `mmd-history`

### Diagram History
- Up to 50 entries, stored as JSON array `[{ts, code}, ...]`
- Skips consecutive duplicates
- Access via Alt+H or the history button in drawer toolbar
- Click any entry to restore code and re-render

### Template Gallery
- 12 diagram types with real Mermaid code examples
- Lazy-rendered (grid built once on first open)
- Access via Alt+T or the templates button in drawer toolbar
- Click any card to load code, sync highlight, save, and render

## PWA Considerations

- `manifest.json` - App metadata for browsers
- `sw.js` - Service worker handles caching (`mermaid-canvas-v2`) and offline
- Hard refresh (Ctrl+Shift+R) clears cached JS/CSS files during development
- Regenerate icons if changing brand colors: `python generate-icons.py`

## Browser Compatibility

- **Chrome/Edge**: Full support
- **Firefox**: Full support
- **Safari**: Full support (iOS 13+)
- **Mobile**: Touch pan + pinch zoom fully supported

## Performance Notes

- **Large Diagrams**: 100+ nodes render smoothly (CSS transform-based panning)
- **Minimap**: Real-time updates; auto-hides for very small diagrams
- **Export**: 2x DPI raster exports using HTML5 Canvas
- **Highlighting**: Regex-based; very fast for typical diagram sizes
- **History saves**: Only on successful render; duplicates skipped

## Testing Checklist

When making changes, verify:
- [ ] Serve with `python -m http.server 8000`, open `http://localhost:8000`
- [ ] App loads without console errors; diagram renders on first open
- [ ] Pan, zoom, minimap, export all work as before (regression test)
- [ ] Mermaid keywords are green, arrows amber, comments muted italic
- [ ] Textarea scroll syncs overlay scroll (no desync on long files)
- [ ] Ctrl+W wrap toggle applies to both textarea and overlay
- [ ] Type code -> refresh -> code/theme/wrap/drawer-width restored from localStorage
- [ ] Render 3 diagrams -> Alt+H opens history with entries -> click entry restores + re-renders
- [ ] Clear history button empties list + localStorage
- [ ] Alt+T opens template grid -> click "Sequence" -> loads + renders correctly
- [ ] DevTools > Sources shows individual JS modules (not a bundle)
- [ ] Service worker registers `mermaid-canvas-v2` cache; offline mode works

## Known Limitations

- **Mermaid CDN dependency**: App requires internet for first load (cached after via service worker)
- **Canvas tainting**: HTML labels require special export handling - automatic via `renderSvgForExport()`
- **Highlight accuracy**: Simple regex tokenizer; keywords inside comments may get re-highlighted
- **Minimap scale**: Very small diagrams (<50px) may not show minimap (intentional for UX)
- **Direct file open**: ES modules require a server (`file://` protocol will not work)
