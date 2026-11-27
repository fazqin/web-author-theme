const sharp = require('sharp');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    
    // First 'o': x: 56..162, y: 66..173
    // Inner hole of first 'o' is around x: 80..138, y: 85..155
    // Asterisk in first 'o':
    let ast1MinX = 999, ast1MaxX = 0, ast1MinY = 999, ast1MaxY = 0;
    for (let y = 80; y < 135; y++) {
      for (let x = 85; x < 135; x++) {
        const idx = (y * width + x) * channels;
        if (data[idx] < 80) {
          if (x < ast1MinX) ast1MinX = x;
          if (x > ast1MaxX) ast1MaxX = x;
          if (y < ast1MinY) ast1MinY = y;
          if (y > ast1MaxY) ast1MaxY = y;
        }
      }
    }
    console.log('First o asterisk: X:', ast1MinX, 'to', ast1MaxX, 'Y:', ast1MinY, 'to', ast1MaxY);
    console.log('First o center: X = 109, Y = 119.5');
    console.log('First o asterisk center: X =', (ast1MinX + ast1MaxX)/2, 'Y =', (ast1MinY + ast1MaxY)/2);
    
    // Second 'o': x: 247..352, y: 66..173
    // Inner hole of second 'o' is around x: 270..330, y: 85..155
    let ast2MinX = 999, ast2MaxX = 0, ast2MinY = 999, ast2MaxY = 0;
    for (let y = 80; y < 135; y++) {
      for (let x = 275; x < 325; x++) {
        const idx = (y * width + x) * channels;
        if (data[idx] < 80) {
          if (x < ast2MinX) ast2MinX = x;
          if (x > ast2MaxX) ast2MaxX = x;
          if (y < ast2MinY) ast2MinY = y;
          if (y > ast2MaxY) ast2MaxY = y;
        }
      }
    }
    console.log('Second o asterisk: X:', ast2MinX, 'to', ast2MaxX, 'Y:', ast2MinY, 'to', ast2MaxY);
    console.log('Second o center: X = 299.5, Y = 119.5');
    console.log('Second o asterisk center: X =', (ast2MinX + ast2MaxX)/2, 'Y =', (ast2MinY + ast2MaxY)/2);
  });
