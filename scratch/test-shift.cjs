const sharp = require('sharp');
const fs = require('fs');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(async ({ data, info }) => {
    const { width, height, channels } = info;
    
    // In crop-o.png, shift the asterisk in both 'o's down by 15px!
    // The asterisk in second 'o' was at x: 250..299, y: 70..139.
    // The asterisk in first 'o' was at x: 120..170, y: 70..139.
    
    // First, let's copy the pixels of the second 'o' asterisk
    // Background is #F2EDE4 (approx [242, 237, 228])
    const out = Buffer.from(data);
    
    // Let's create an overlay image where the original asterisk is erased with background,
    // and redrawn shifted down by 15px!
    const astSvg = fs.readFileSync('public/logo-Asterisc.svg', 'utf8');
    const astBuffer = await sharp(Buffer.from(astSvg))
      .resize(40, 40)
      .toBuffer();
      
    // Asterisk center at x=274.5, y=119.5 -> top = 119.5 - 20 = 99.5 ~ 100, left = 274.5 - 20 = 254.5 ~ 255
    // First 'o' center at x=145, y=119.5 -> top = 100, left = 145 - 20 = 125
    
    await sharp('scratch/crop-o.png')
      .composite([
        {
          input: Buffer.from(`
            <svg width="${width}" height="${height}">
              <ellipse cx="274.5" cy="119.5" rx="28" ry="32" fill="#F2EDE4" />
              <ellipse cx="145" cy="119.5" rx="28" ry="32" fill="#F2EDE4" />
            </svg>
          `),
          top: 0,
          left: 0
        },
        {
          input: astBuffer,
          top: 100,
          left: 255
        },
        {
          input: astBuffer,
          top: 100,
          left: 125
        }
      ])
      .png()
      .toFile('scratch/test-shift-15.png');
      
    console.log('Saved scratch/test-shift-15.png');
  });
