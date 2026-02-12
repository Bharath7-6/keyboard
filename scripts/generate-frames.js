const fs = require('fs');
const path = require('path');

const frameCount = 120;
const outputDir = path.join(__dirname, '../public/frames');
const width = 1920;
const height = 1080;
const bgColor = '#0B0F19';
const textColor = '#ffffff';

// Ensure directory exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

console.log(`Generating ${frameCount} placeholder frames in ${outputDir}...`);

for (let i = 0; i < frameCount; i++) {
    const svgContent = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${bgColor}"/>
    <text x="50%" y="50%" font-family="Arial" font-size="120" fill="${textColor}" fill-opacity="0.1" dominant-baseline="middle" text-anchor="middle">
        Frame ${i}
    </text>
    <rect x="${(i / frameCount) * width}" y="${height - 20}" width="${width / frameCount}" height="20" fill="#3b82f6"/>
</svg>`;

    fs.writeFileSync(path.join(outputDir, `frame_${i}.svg`), svgContent);
}

console.log('Done!');
