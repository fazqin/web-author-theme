const sharp = require('sharp');
const fs = require('fs');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(async ({ data, info }) => {
    const { width, height, channels } = info;
    const astSvg = fs.readFileSync('public/logo-Asterisc.svg', 'utf8');
    
    // Test size 40x44 (about ~31% of the letter)
    const astBuffer = await sharp(Buffer.from(astSvg))
      .resize(40, 45)
      .toBuffer();
      
    // Center at x=109, y=119.5 -> top = 119.5 - 22.5 = 97, left = 109 - 20 = 89
    // Second 'o' center at x=299.5, y=119.5 -> top = 97, left = 299.5 - 20 = 279.5 ~ 280
    
    await sharp('scratch/crop-o.png')
      .composite([
        {
          input: Buffer.from(`
            <svg width="${width}" height="${height}">
              <ellipse cx="109.5" cy="119.5" rx="26" ry="30" fill="#F2EDE4" />
              <ellipse cx="299.5" cy="119.5" rx="26" ry="30" fill="#F2EDE4" />
            </svg>
          `),
          top: 0,
          left: 0
        },
        {
          input: astBuffer,
          top: 97,
          left: 89
        },
        {
          input: astBuffer,
          top: 97,
          left: 280
        }
      ])
      .png()
      .toFile('scratch/test-refined-size.png');
      
    console.log('Saved scratch/test-refined-size.png');
  });
