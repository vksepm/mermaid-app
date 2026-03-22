export const state = {
  panX: 0, panY: 0, scale: 1,
  minScale: 0.05, maxScale: 8, zoomStep: 0.15,
  isPanning: false, panStartX: 0, panStartY: 0, panOriginX: 0, panOriginY: 0,
  isDraggingDiagram: false,
  diagStartX: 0, diagStartY: 0, diagOffsetX: 0, diagOffsetY: 0,
  diagramX: 0, diagramY: 0,
  drawerOpen: true, drawerMaximized: false,
  isResizingDrawer: false, drawerWidth: 380,
  wrapEnabled: false,
  isRendering: false, renderCounter: 0, currentSvg: '',
  lastTouchDist: 0, isTouchPanning: false, isPinching: false,
};

// Populated by app.js at init via Object.assign(dom, { ... })
export const dom = {};
