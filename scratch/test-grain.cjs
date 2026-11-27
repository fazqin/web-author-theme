const sharp = require('sharp');
const fs = require('fs');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="350" viewBox="0 0 900 350" style="background:#F2EDE4;">
  <defs>
    <filter id="text-grain" x="-20%" y="-30%" width="140%" height="160%">
      <feTurbulence
        type="turbulence"
        baseFrequency="0.38"
        numOctaves="1"
        seed="1"
        stitchTiles="stitch"
        result="noise"
      />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" result="displaced" />
      <feComponentTransfer in="displaced">
        <feFuncA type="gamma" amplitude="0.95" exponent="1.35" />
      </feComponentTransfer>
    </filter>
  </defs>

  <text x="50" y="80" font-family="sans-serif" font-size="44" font-weight="600" letter-spacing="-0.02em" fill="#252525">
    The gap between how good
  </text>

  <text x="50" y="180" font-family="sans-serif" font-size="44" font-weight="600" letter-spacing="-0.02em" fill="#252525" opacity="0.65" filter="url(#text-grain)">
    are and how good you look
  </text>

  <text x="50" y="270" font-family="sans-serif" font-size="44" font-weight="600" letter-spacing="-0.02em" fill="#252525" opacity="0.4" filter="url(#text-grain)">
    is costing you clients.
  </text>
</svg>
`;

fs.writeFileSync('scratch/test-new-grain.svg', svg);
sharp('scratch/test-new-grain.svg')
  .png()
  .toFile('scratch/test-new-grain.png')
  .then(() => console.log('Rendered scratch/test-new-grain.png'))
  .catch(err => console.error(err));
