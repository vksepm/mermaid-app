# PWA Setup Complete ✓

Your Mermaid Diagram Canvas is now a Progressive Web App! Chrome will show "Install app" in the address bar.

## What Was Added

### 1. **manifest.json**
   - PWA metadata and configuration
   - App icons (192px and 512px, including maskable variants)
   - Display mode: `standalone` (runs as a native app)
   - Theme color: `#1a8c6e` (matches your accent color)

### 2. **sw.js** (Service Worker)
   - Caches essential files on first visit
   - Enables **offline support**
   - Auto-updates cache when files change
   - Falls back to cached content if offline

### 3. **index.html** (Updated)
   - Added manifest link
   - Added service worker registration script
   - Added theme-color meta tag
   - Added apple-touch-icon for iOS support

### 4. **Icon Files**
   - `icon-192.png` / `icon-192-maskable.png` - for home screen
   - `icon-512.png` / `icon-512-maskable.png` - for splash screens
   - `icon-96.png` - for shortcuts

## How to Install

### Desktop (Chrome/Edge)
1. Open the app in Chrome or Edge
2. Look for the **"Install app"** button in the address bar (or menu)
3. Click to install as a native app

### Mobile (Android Chrome)
1. Open in Chrome
2. Tap the three-dot menu → **Add to Home screen**
3. Or wait for the install prompt to appear

### Mac Safari / iOS
1. Tap Share → **Add to Home Screen**
2. The app will use the apple-touch-icon

## Features Now Enabled

✓ **Installable** - Works as a standalone app
✓ **Offline Support** - Uses cached assets when offline
✓ **App Icon** - Shows on home screen / taskbar
✓ **Fast Loading** - Service worker caches files
✓ **Maskable Icons** - Looks good on adaptive icon displays

## Customization

To regenerate icons with a different design:
```bash
python generate-icons.py  # or node generate-icons.js (requires sharp)
```

Edit `manifest.json` to change:
- `name` and `short_name`
- `theme_color` and `background_color`
- `start_url` for the app launch page
- `categories` for app stores

## Notes

- The service worker caches assets to enable offline access
- First visit will cache essential files automatically
- The app updates cache on subsequent visits
- Files are served from cache with network fallback
