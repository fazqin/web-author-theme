const sharp = require('sharp');

// Analyze the second 'o' in crop-o.png
sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    console.log('crop width:', width, 'height:', height, 'channels:', channels);

    // Let's find the bounding box of the second 'o' and its inner hole
    // The second 'o' is roughly between x = 200 and 350
    // Let's find dark pixels (RGB < 50) and background pixels (RGB > 200)
    let minX = width, maxX = 0, minY = height, maxY = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 200; x < Math.min(350, width); x++) {
        const idx = (y * width + x) * channels;
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        if (r < 60 && g < 60 && b < 60) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    console.log('Second o outer bbox: X:', minX, 'to', maxX, 'Y:', minY, 'to', maxY);
    const oHeight = maxY - minY;
    console.log('o outer height:', oHeight);

    // Now let's scan the center column of the second 'o' (around x = (minX + maxX)/2)
    const midX = Math.floor((minX + maxX) / 2);
    console.log('Scanning vertical line at midX =', midX);
    let topOuter, topInnerHole, bottomInnerHole, bottomOuter;
    for (let y = minY; y <= maxY; y++) {
      const idx = (y * width + midX) * channels;
      const r = data[idx];
      // black = < 80, light background = > 200
      // Let's log the transitions
    }

    // Let's check vertical profile at midX
    const profile = [];
    for (let y = minY - 5; y <= maxY + 5; y++) {
      const idx = (y * width + midX) * channels;
      profile.push({ y, val: data[idx] });
    }
    // Print summary
    console.log('Profile length:', profile.length);
    // Find where light background of hole starts and ends
    // Inside the hole, there is the asterisk (black) and hole background (light)
    console.log('Top outer:', minY, 'Bottom outer:', maxY);
    const geometricCenterY = (minY + maxY) / 2;
    console.log('Geometric vertical center of o:', geometricCenterY);
  })
  .catch(console.error);
