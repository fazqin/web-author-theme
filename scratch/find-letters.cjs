const sharp = require('sharp');

sharp('scratch/crop-o.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    const { width, height, channels } = info;
    
    // Let's find each contiguous region of dark pixels for the letters
    // Letters in crop-o.png are: 'h', 'o', 'r', 'o'
    // Let's find column ranges where there are letters:
    const colDensity = [];
    for (let x = 0; x < width; x++) {
      let count = 0;
      for (let y = 0; y < height; y++) {
        const idx = (y * width + x) * channels;
        if (data[idx] < 80) count++;
      }
      colDensity.push(count);
    }
    
    // Find gaps between letters where colDensity is 0
    console.log('Columns: width =', width);
    // Find local maxima and minima
    const letters = [];
    let inLetter = false;
    let startX = 0;
    for (let x = 0; x < width; x++) {
      if (colDensity[x] > 5 && !inLetter) {
        inLetter = true;
        startX = x;
      } else if (colDensity[x] <= 5 && inLetter) {
        inLetter = false;
        letters.push({ startX, endX: x - 1, width: x - startX });
      }
    }
    if (inLetter) letters.push({ startX, endX: width - 1, width: width - startX });
    console.log('Detected letter regions:', letters);
  });
