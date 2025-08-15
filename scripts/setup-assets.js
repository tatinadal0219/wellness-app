#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🎨 Wellness App Asset Setup');
console.log('============================\n');

// Check if assets directory exists
const assetsDir = path.join(__dirname, '..', 'assets', 'images');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
  console.log('✅ Created assets/images directory');
}

// Check for required assets
const requiredAssets = [
  'icon.png',
  'adaptive-icon.png', 
  'splash-icon.png'
];

console.log('📋 Required Assets:');
requiredAssets.forEach(asset => {
  const assetPath = path.join(assetsDir, asset);
  if (fs.existsSync(assetPath)) {
    console.log(`✅ ${asset} - Found`);
  } else {
    console.log(`❌ ${asset} - Missing`);
  }
});

console.log('\n🚀 Next Steps:');
console.log('1. Open assets/generate-assets.html in your web browser');
console.log('2. Click the buttons to generate each required size');
console.log('3. Download and rename the files according to the requirements');
console.log('4. Place all PNG files in the assets/images directory');

console.log('\n📱 Asset Requirements:');
console.log('- icon.png: 1024x1024 (main app icon)');
console.log('- adaptive-icon.png: 1024x1024 (Android adaptive icon)');
console.log('- splash-icon.png: 200x200 (splash screen)');

console.log('\n🎨 Design:');
console.log('- Light gradient background (#667eea to #764ba2)');
console.log('- Heart and star symbols in white');
console.log('- Clean, modern wellness theme');

console.log('\n💡 Alternative Methods:');
console.log('- Use online SVG to PNG converters');
console.log('- Use design software like Inkscape or Figma');
console.log('- Use command line tools like ImageMagick');

console.log('\n✨ Once assets are in place, restart your Expo development server');
console.log('   The new icons and splash screen will appear in Expo Go and builds!'); 