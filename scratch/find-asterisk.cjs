const sharp = require('sharp');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    // Inside the hole of second o (x: 260..290, y: 70..130), find dark pixels of the asterisk
    let minX = 999, maxX = 0, minY = 999, maxY = 0;
    for (let y = 70; y < 140; y++) {
      for (let x = 250; x < 300; x++) {
        const idx = (y * width + x) * channels;
        const r = data[idx];
        if (r < 80) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    console.log('Current Asterisk in second o spans: X:', minX, 'to', maxX, 'Y:', minY, 'to', maxY);
    console.log('Current Asterisk center: X:', (minX + maxX)/2, 'Y:', (minY + maxY)/2);
    console.log('Asterisk size: width =', maxX - minX, 'height =', maxY - minY);
    console.log('Offset needed: deltaY =', 119.5 - (minY + maxY)/2);
    console.log('Offset needed: deltaX =', 274.5 - (minX + maxX)/2);
  });
