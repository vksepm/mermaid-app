# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Mermaid Diagram Canvas** is a single-file web application for creating and exploring Mermaid diagrams with an infinite canvas, pan/zoom controls, themes, and export functionality.

- **Zero build tools**: Pure HTML/CSS/JavaScript served directly
- **Single file architecture**: All code lives in `index.html` (~1300 lines)
- **No npm dependencies**: Mermaid.js loaded from jsDelivr CDN
- **PWA enabled**: Recently converted to Progressive Web App with service worker (see PWA_SETUP.md)

## Getting Started

### Running the App
1. Open `index.html` directly in a browser
2. Serve locally with: `python -m http.server 8000` (then visit `http://localhost:8000`)
3. App works offline once service worker is registered

### Testing Changes
1. Edit `index.html` directly
2. Refresh browser to see changes
3. Service worker caches assets—do a hard refresh (Ctrl+Shift+R) if CSS/JS changes don't appear
4. Open browser DevTools Console to check for any JS errors

## File Structure

```
mermaid-app/
├── index.html              # Main application (HTML + CSS + JavaScript)
├── manifest.json           # PWA configuration
├── sw.js                   # Service worker (offline support + caching)
├── icon-*.png              # PWA app icons (5 variants)
├── generate-icons.py       # Script to regenerate app icons
├── PWA_SETUP.md            # PWA setup documentation
├── README.md               # User documentation
└── CLAUDE.md              # This file
```

## Code Architecture

### State Management
All app state is centralized in a single `state` object (line ~852):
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
All DOM elements are cached in a `dom` object (line ~867) for performance. Add new element IDs here when adding UI features.

### Key Functions by Category

**Canvas & Transform:**
- `applyTransform()` - Apply panX/panY/scale using CSS transforms
- `zoomBy(delta, centerX, centerY)` - Zoom with cursor-centering
- `fitToScreen()` - Auto-scale diagram to fit viewport
- `updateMinimap()` - Update minimap viewport indicator

**Diagram Rendering:**
- `renderDiagram()` - Main render loop (calls Mermaid, handles errors, updates minimap)
- `renderSvgForExport()` - Re-render with `htmlLabels: false` to prevent canvas tainting

**Export:**
- `exportSvg()` - Download diagram as SVG
- `exportRaster(format)` - Download as PNG/JPEG (uses html2canvas)
- `copySvg()` - Copy SVG markup to clipboard

**UI Interactions:**
- `toggleWrap()` - Toggle word wrap in editor
- `toggleMaximize()` - Fullscreen editor mode
- `toggleDrawer()` - Show/hide code editor panel
- `toggleShortcuts()` - Show/hide keyboard help panel
- `toggleFullscreen()` - Browser fullscreen

**Utilities:**
- `timestamp()` - Format current time for filenames
- `toast(message, type)` - Show temporary notification
- `showError(msg)` / `hideError()` - Display error in editor panel

### Event Listeners
Events are registered at the bottom of the script:
- **Mouse**: wheel (zoom), mousedown/move/up (pan), double-click (fit)
- **Touch**: touchstart/move/end (pan + pinch zoom)
- **Keyboard**: Ctrl+Enter (render), Ctrl+S (export), arrow keys (pan), etc.
- **Textarea**: change (editor input)
- **Window**: resize, beforeunload

## Common Development Tasks

### Adding a New Keyboard Shortcut
1. Find the keyboard event listener (search for `document.addEventListener('keydown'`)
2. Add your key check in the conditional chain
3. Call the appropriate function
4. Update keyboard shortcuts in HTML (search for `id="shortcuts-panel"`)

### Modifying Canvas Behavior
1. Edit `applyTransform()` to change how pan/zoom is rendered
2. Edit `zoomBy()` to change zoom speed or limits
3. Edit the mouse/touch event handlers to change input response

### Adding a New Export Format
1. Create export function following the pattern of `exportRaster()`
2. Add a new button to HTML with unique ID
3. Register its click handler at bottom of script
4. Add to keyboard shortcuts if needed

### Updating Mermaid Version
1. Update the CDN URL in the `<script type="module">` tag (search for `cdn.jsdelivr.net/npm/mermaid`)
2. Test all diagram types to ensure compatibility
3. Check for breaking changes in Mermaid's API

### Changing Appearance
- **Colors**: Edit CSS variables at top of `<style>` block (`:root`)
- **Layout**: Edit CSS for `#drawer`, `#workspace`, `.sidebar`, etc.
- **Icons**: Use Material Symbols Rounded (font-family already included)

## Theme System

Four built-in themes (defined in CSS):
1. **Default** (active on light system preference)
2. **Dark** (active on dark system preference)
3. **Forest** (green-tinted)
4. **Neutral** (monochromatic)

Theme colors are CSS variables. Add new theme by:
1. Adding `[data-theme="theme-name"]` CSS rules
2. Adding option to `<select id="theme-select">`
3. Update theme persistence logic in event listeners

## PWA Considerations

Recently converted to PWA. Key files:
- `manifest.json` - App metadata for browsers
- `sw.js` - Service worker handles caching and offline
- `icon-*.png` - App icons (generated via `generate-icons.py`)

When updating:
- Service worker caches `index.html` and essential assets
- Hard refresh needed to clear old cache
- Regenerate icons if changing brand colors: `python generate-icons.py`

## Browser Compatibility

- **Chrome/Edge**: Full support (all features work)
- **Firefox**: Full support
- **Safari**: Full support (iOS 13+)
- **Mobile**: Touch pan + pinch zoom fully supported

Test on mobile by:
1. Serving locally: `python -m http.server 8000`
2. Using phone on same network: `http://<your-ip>:8000`
3. Or use Chrome DevTools mobile emulation (F12 → toggle device toolbar)

## Performance Notes

- **Large Diagrams**: 100+ nodes render smoothly due to CSS transform-based panning (not canvas redraw)
- **Minimap**: Real-time updates with no lag; auto-hides for very small diagrams
- **Export**: 2x DPI raster exports optimized with html2canvas
- **Canvas Tainting**: Automatically handled by re-rendering with plain text labels before PNG/JPEG export

## Testing Checklist

When making changes, verify:
- [ ] Diagram renders without console errors
- [ ] Pan (mouse drag) works smoothly
- [ ] Zoom (scroll wheel) works with cursor centering
- [ ] Touch pan and pinch zoom work on mobile
- [ ] Editor toggles (Ctrl+B), maximizes (Ctrl+M), wraps properly
- [ ] SVG export downloads correctly
- [ ] PNG/JPEG export doesn't show "tainted canvas" error
- [ ] Minimap updates in real-time
- [ ] All keyboard shortcuts in help panel (?) work
- [ ] Theme switcher changes colors instantly
- [ ] Service worker loads (check DevTools > Application > Service Workers)
- [ ] Offline mode works (DevTools > Network > Offline)

## Known Limitations

- **Mermaid CDN dependency**: App requires internet for first load to fetch Mermaid.js (cached after via service worker)
- **Canvas tainting**: HTML labels in diagrams require special export handling—this is automatic
- **Minimap scale**: Very small diagrams (<50px) may not show minimap (intentional for UX)

## Future Enhancement Ideas

- Undo/redo for code edits
- Diagram templates gallery
- Collaboration features
- Code syntax highlighting
- Local storage persistence
- Diagram history
