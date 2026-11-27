const sharp = require('sharp');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    // Let's examine the second 'o' in detail:
    // In crop-o.png, find the light-colored hole boundary
    // The background is beige: R ~ 240, G ~ 235, B ~ 225
    // Inside the hole of the 'o', the pixels that are NOT the asterisk have R > 200
    // Let's find all pixels in x: 230..320, y: 70..170 that have R > 150
    let minX = 999, maxX = 0, minY = 999, maxY = 0;
    for (let y = 70; y < 170; y++) {
      for (let x = 230; x < 320; x++) {
        const idx = (y * width + x) * channels;
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        if (r > 160 && g > 150 && b > 140) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    console.log('Hole of second o spans: X:', minX, 'to', maxX, 'Y:', minY, 'to', maxY);
    console.log('Center of hole: X:', (minX + maxX)/2, 'Y:', (minY + maxY)/2);
    console.log('Hole width:', maxX - minX, 'height:', maxY - minY);
  });
