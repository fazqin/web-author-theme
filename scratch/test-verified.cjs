const sharp = require('sharp');
const fs = require('fs');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(async ({ data, info }) => {
    const { width, height, channels } = info;
    const astSvg = fs.readFileSync('public/logo-Asterisc.svg', 'utf8');
    
    // Original asterisk width was 49, height was 54
    const astBuffer = await sharp(Buffer.from(astSvg))
      .resize(49, 54)
      .toBuffer();
      
    // Center at x=109, y=119.5 -> top = 119.5 - 27 = 92.5 ~ 93, left = 109 - 24.5 = 84.5 ~ 85
    // Second 'o' center at x=299.5, y=119.5 -> top = 93, left = 299.5 - 24.5 = 275
    
    await sharp('scratch/crop-o.png')
      .composite([
        {
          input: Buffer.from(`
            <svg width="${width}" height="${height}">
              <!-- Erase current misaligned asterisks by painting hole background -->
              <ellipse cx="109.5" cy="119.5" rx="26" ry="30" fill="#F2EDE4" />
              <ellipse cx="299.5" cy="119.5" rx="26" ry="30" fill="#F2EDE4" />
            </svg>
          `),
          top: 0,
          left: 0
        },
        {
          input: astBuffer,
          top: 93,
          left: 85
        },
        {
          input: astBuffer,
          top: 93,
          left: 275
        }
      ])
      .png()
      .toFile('scratch/test-verified-center.png');
      
    console.log('Saved scratch/test-verified-center.png');
  });
