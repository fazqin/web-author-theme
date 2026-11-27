const sharp = require('sharp');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    // Inside the hole of the second o: x between 250 and 300, y between 80 and 160
    // Let's find the asterisk center
    // Asterisk is dark pixels inside the hole!
    // Let's look at the hole boundaries first:
    // The inner hole top is around Y = 85 to 90, inner hole bottom is around Y = 150 to 155
    // Let's find dark pixels that belong to the asterisk
    let astMinY = 223, astMaxY = 0, astMinX = 637, astMaxX = 0;
    for (let y = 80; y < 160; y++) {
      for (let x = 250; x < 300; x++) {
        const idx = (y * width + x) * channels;
        const r = data[idx];
        if (r < 100) {
          if (y < astMinY) astMinY = y;
          if (y > astMaxY) astMaxY = y;
          if (x < astMinX) astMinX = x;
          if (x > astMaxX) astMaxX = x;
        }
      }
    }
    console.log('Asterisk bbox: X:', astMinX, 'to', astMaxX, 'Y:', astMinY, 'to', astMaxY);
    const astCenterY = (astMinY + astMaxY) / 2;
    const astCenterX = (astMinX + astMaxX) / 2;
    console.log('Asterisk current center:', astCenterX, astCenterY);
    console.log('Letter o geometric center: X: 274.5, Y: 119.5');
    console.log('Difference in Y (how much it needs to move down):', 119.5 - astCenterY, 'pixels');
    console.log('Relative to o height (107px):', ((119.5 - astCenterY) / 107 * 100).toFixed(1) + '%');
  });
