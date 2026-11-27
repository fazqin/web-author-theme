const sharp = require('sharp');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    const x = 274; // middle of the second 'o'
    console.log('Vertical scan through middle of second o (x=274):');
    for (let y = 50; y < 190; y++) {
      const idx = (y * width + x) * channels;
      const r = data[idx], g = data[idx+1], b = data[idx+2];
      const isDark = (r + g + b) / 3 < 120;
      if (y >= 60 && y <= 180) {
        console.log(`y=${y}: RGB(${r},${g},${b}) ${isDark ? '■' : ' '}`);
      }
    }
  });
