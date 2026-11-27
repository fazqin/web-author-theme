const sharp = require('sharp');

const svg = '<svg xmlns="http://www.w3.org/2000/svg"><text x="10" y="150" font-family="Author, sans-serif" font-weight="bold" font-size="132.48">Faza Qinthoro</text></svg>';

sharp(Buffer.from(svg))
  .trim()
  .metadata()
  .then(m => console.log('Trimmed bounding box of Faza Qinthoro at 132.48px (9.2vw on 1440):', m.width, 'x', m.height))
  .catch(err => console.error(err));
