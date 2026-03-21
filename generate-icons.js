#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Create a simple SVG-based approach or use sharp if available
try {
  const sharp = require('sharp');

  // Create a simple SVG with the accent color
  const svgIcon = `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <rect width="512" height="512" fill="#1a8c6e"/>
    <text x="256" y="280" font-size="200" font-weight="bold" fill="white" text-anchor="middle" font-family="Arial">M</text>
  </svg>`;

  const sizes = [
    { size: 192, name: 'icon-192.png', maskable: false },
    { size: 512, name: 'icon-512.png', maskable: false },
    { size: 192, name: 'icon-192-maskable.png', maskable: true },
    { size: 512, name: 'icon-512-maskable.png', maskable: true },
    { size: 96, name: 'icon-96.png', maskable: false }
  ];

  const appDir = path.dirname(__filename);

  // Generate icons
  Promise.all(sizes.map(({ size, name }) => {
    return sharp(Buffer.from(svgIcon))
      .resize(size, size, {
        fit: 'contain',
        background: { r: 26, g: 140, b: 110 }
      })
      .png()
      .toFile(path.join(appDir, name));
  })).then(() => {
    console.log('✓ All icons generated successfully!');
  }).catch(err => {
    console.error('Error generating icons:', err.message);
    process.exit(1);
  });

} catch (e) {
  console.error('sharp not installed. Install with: npm install sharp');
  console.error('\nAlternatively, you can create simple icon files manually or use online tools.');
  process.exit(1);
}
