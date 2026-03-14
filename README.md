# Mermaid Diagram Canvas

A beautiful, single-file web app for creating and exploring Mermaid diagrams on an infinite canvas with pan, zoom, and navigation controls.

## Features

### 🎨 Infinite Canvas
- **Pan & Zoom**: Drag to pan, scroll wheel to zoom (5% – 800%)
- **Zoom-to-Cursor**: Zoom toward your cursor position for precise navigation
- **Fit to Screen**: Auto-scale diagram to fit viewport with padding
- **Touch Support**: Single-finger pan, two-finger pinch zoom
- **Grid Background**: Fixed dotted grid for visual reference

### 📝 Code Editor
- **Live Rendering**: Edit Mermaid syntax and render with `Ctrl+Enter`
- **Word Wrap Toggle**: Enable/disable code wrapping per session
- **Expandable Editor**: Maximize editor to full screen for large diagrams
- **Tab Support**: Press `Tab` to insert 2 spaces without losing focus
- **Syntax Highlighting**: Material Symbols Rounded icons for all actions

### 🗺️ Large Diagram Navigation
- **Minimap**: Live viewport indicator showing which part of the diagram you're viewing
- **D-Pad Navigation**: Arrow buttons for precise panning (up/down/left/right)
- **Center Button**: Quick fit-to-screen from the D-pad

### 🎨 Themes
- **Default**: Light, warm parchment background
- **Dark**: Deep charcoal for low-light work
- **Forest**: Green-tinted minimalist theme
- **Neutral**: Monochromatic professional palette

### 📥 Export
- **SVG Download**: Vector format, preserves all styling
- **PNG Download**: Raster at 2x DPI for crisp display
- **JPEG Download**: Raster with white background
- **Copy SVG**: Copy diagram markup to clipboard
- **Timestamped Filenames**: All exports include `YYYYMMDDHHMMSS` suffix to avoid overwrites

### ⌨️ Keyboard Shortcuts
Press `?` to open the shortcuts panel in the app, or see below:

#### Diagram & Rendering
| Shortcut | Action |
|---|---|
| `Ctrl+Enter` | Render diagram |
| `Ctrl+B` | Toggle editor panel |
| `Tab` | Insert 2 spaces (in editor) |

#### Canvas Navigation
| Shortcut | Action |
|---|---|
| `↑↓←→` | Pan canvas (30px per step) |
| `Ctrl+0` | Fit to screen |
| `Ctrl++` / `Ctrl+-` | Zoom in / out |
| `Scroll` | Zoom with scroll wheel |

#### Export
| Shortcut | Action |
|---|---|
| `Ctrl+S` | Download SVG |
| `Ctrl+Shift+S` | Download PNG |

#### View
| Shortcut | Action |
|---|---|
| `Ctrl+Shift+F` | Toggle fullscreen |
| `?` | Show keyboard shortcuts |
| `Escape` | Close modals / collapse panel |

### 🛠️ Technical Highlights
- **Single HTML File**: No build tools, no npm dependencies
- **CDN-Powered**: Mermaid.js v11 via jsDelivr CDN
- **CSS Transform Canvas**: High-performance `translate()` + `scale()` for smooth panning and zooming
- **Canvas Export Safety**: Automatically re-renders with `htmlLabels: false` to avoid canvas tainting
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Aware**: Respects system color scheme preference on first load

## Getting Started

1. **Open in Browser**: Simply open `index.html` in any modern web browser
2. **Edit Code**: Paste or type Mermaid syntax in the left editor panel
3. **Render**: Press `Ctrl+Enter` or click the Render button
4. **Explore**: Pan with mouse drag, zoom with scroll wheel, use D-pad for precise navigation
5. **Export**: Download SVG, PNG, JPEG, or copy to clipboard

## Supported Diagram Types

Mermaid v11 supports:
- **Flowchart**: Process flows, decision trees
- **Sequence Diagram**: Actor interactions over time
- **Class Diagram**: Object-oriented relationships
- **State Diagram**: State machines
- **Gantt Chart**: Timeline and project scheduling
- **Pie Chart**: Proportional data visualization
- **Git Graph**: Branching and commit history
- **ER Diagram**: Entity-relationship models
- **User Journey**: Customer experience flows
- ...and more (see [Mermaid Docs](https://mermaid.js.org/))

## Example Usage

```
flowchart TD
    A[Start] -->|User Action| B{Decision?}
    B -->|Yes| C[Process]
    B -->|No| D[Skip]
    C --> E[End]
    D --> E
```

1. Paste the above into the editor
2. Press `Ctrl+Enter` or click Render
3. Use mouse to pan and scroll to zoom
4. Press `Ctrl+S` to download as SVG

## Performance

- **Large Diagrams**: The app handles diagrams with 100+ nodes smoothly at all zoom levels
- **Export Performance**: PNG/JPEG export optimized with 2x DPI for high-quality output
- **Minimap**: Updates in real-time without lag even at extreme zoom levels

## Browser Compatibility

- **Chrome/Edge**: Full support, all features
- **Firefox**: Full support, all features
- **Safari**: Full support (iOS 13+)
- **Mobile Browsers**: Touch pan and pinch zoom fully supported

## Tips & Tricks

- **Large Diagrams**: Use the D-pad or minimap to navigate; toggle word wrap in the editor
- **Precise Positioning**: Use the D-pad center button to quickly return to fit-to-screen
- **Workspace Maximization**: Collapse the editor (`Ctrl+B`) for a cleaner canvas view
- **Touch Devices**: Use single-finger pan and pinch zoom—the app is fully touch-optimized
- **Export Batches**: Filenames include timestamps, so you can safely export multiple times

## Troubleshooting

**"Tainted canvas" error on PNG/JPEG export**: This is automatically handled. The app re-renders with plain text labels (no HTML) for export.

**Diagram not rendering**: Check the Mermaid syntax in the editor. Errors appear in the panel. Press `Ctrl+B` to see the error message.

**Minimap is blank**: The minimap auto-hides for very small diagrams. Zoom in or create a larger diagram to see it.

**Touch zoom not working**: Make sure you're using two fingers (pinch gesture). Single-finger is reserved for panning.

## Architecture

- **~1300 lines** of vanilla HTML/CSS/JavaScript
- **Zero external dependencies** beyond Mermaid.js (loaded from CDN)
- **Module scope**: All state and functions are encapsulated in a single ES6 module
- **Defensive design**: Duplicate Mermaid IDs cleaned up automatically; export re-render prevents canvas tainting

## License

This project is provided as-is for personal and educational use.

---

**Made with** ❤️ **for diagram enthusiasts** ✏️
