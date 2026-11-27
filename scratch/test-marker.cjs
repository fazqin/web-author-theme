const sharp = require('sharp');

// Let's create an image showing the current vs moved down by 15%, 18%, 20%, 22%
// Let's inspect the crop-o.png and see where y=120 is
sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(async ({ data, info }) => {
    // Let's draw horizontal markers at y = 120 (the center of the hole) on a copy of crop-o.png
    const { width, height, channels } = info;
    const out = Buffer.from(data);
    for (let x = 200; x < 350; x++) {
      const idx = (120 * width + x) * channels;
      out[idx] = 255;   // Red marker at y = 120
      out[idx+1] = 0;
      out[idx+2] = 0;
    }
    await sharp(out, { raw: { width, height, channels } })
      .toFile('scratch/center-marker.png');
    console.log('Saved scratch/center-marker.png');
  });
