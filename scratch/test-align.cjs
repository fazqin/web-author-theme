const sharp = require('sharp');
const fs = require('fs');

// Let's create an SVG that tests placing the asterisk inside the letter 'o'
// We know the geometric center of 'o' from our measurement
// In crop-o.png:
// 'o' outer: y = 66 to 173 (height 107, center y = 119.5)
// 'o' inner hole: y = 92 to 147 (height 55, center y = 119.5, x = 274.5)
// In the current crop, the asterisk center is at y = 101.
// We want to shift the asterisk down by 18.5 pixels.

// Let's test overlaying the asterisk SVG directly onto crop-o.png at y=119.5 to see perfection!
sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(async ({ data, info }) => {
    const { width, height, channels } = info;
    
    // We know the asterisk image is public/logo-Asterisc.svg
    const astSvg = fs.readFileSync('public/logo-Asterisc.svg', 'utf8');
    
    // The asterisk width/height in crop-o.png is about 34x34 px
    const astBuffer = await sharp(Buffer.from(astSvg))
      .resize(34, 34)
      .toBuffer();
    
    // Composite the resized asterisk centered at x=274.5, y=119.5
    // Top-left for compositing: left = 274.5 - 17 = 257.5 ~ 258, top = 119.5 - 17 = 102.5 ~ 103
    // Also for the first 'o' (around x = 145)
    
    const compositeTest = await sharp('scratch/crop-o.png')
      .composite([
        {
          input: Buffer.from(`
            <svg width="${width}" height="${height}">
              <!-- Erase current misaligned asterisk by painting light background over hole -->
              <!-- Hole is x: 250..299, y: 92..147 -->
              <ellipse cx="274" cy="119.5" rx="22" ry="26" fill="#F2EDE4" />
              <!-- Erase first 'o' hole too -->
              <ellipse cx="145" cy="119.5" rx="22" ry="26" fill="#F2EDE4" />
            </svg>
          `),
          top: 0,
          left: 0
        },
        {
          input: astBuffer,
          top: 103, // perfectly centered at y = 120!
          left: 257
        },
        {
          input: astBuffer,
          top: 103,
          left: 128
        }
      ])
      .png()
      .toFile('scratch/test-perfect-center.png');
      
    console.log('Saved scratch/test-perfect-center.png');
  });
