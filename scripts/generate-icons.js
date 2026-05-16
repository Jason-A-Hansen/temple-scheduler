const fs = require('fs');
const path = require('path');

console.log('Icon Generator for Temple Appointment Finder');
console.log('==============================================\n');

const iconsDir = path.join(__dirname, '..', 'extension', 'icons');

try {
  const sharp = require('sharp');
  console.log('Sharp library found! Generating icons...\n');

  const sizes = [16, 48, 128];
  const svg = `
    <svg width="SIZE" height="SIZE" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="SIZE" height="SIZE" fill="url(#grad)" />
      <text x="50%" y="50%" font-family="Arial" font-size="SIZEpx" font-weight="bold"
            fill="white" text-anchor="middle" dominant-baseline="central">T</text>
    </svg>
  `;

  sizes.forEach(size => {
    const fontSize = Math.floor(size * 0.6);
    const svgContent = svg
      .replace(/SIZE/g, size)
      .replace('SIZEpx', `${fontSize}px`);

    const outputPath = path.join(iconsDir, `icon${size}.png`);

    sharp(Buffer.from(svgContent))
      .png()
      .toFile(outputPath)
      .then(() => {
        console.log(`✓ Created ${path.basename(outputPath)}`);
      })
      .catch(err => {
        console.error(`✗ Failed to create icon${size}.png:`, err.message);
      });
  });

  console.log('\nIcons will be generated in extension/icons/');
} catch (error) {
  console.log('Sharp library not found.');
  console.log('To generate icons automatically, install sharp:');
  console.log('  npm install sharp\n');
  console.log('Or use the manual method:');
  console.log('  1. Open extension/icons/create-icons.html in your browser');
  console.log('  2. Right-click each icon and save as PNG');
  console.log('  3. Save to extension/icons/ directory\n');
}
