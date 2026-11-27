const fs = require('fs');

// Let's create an SVG file testing the filter
const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="300" viewBox="0 0 800 300" style="background:#F2EDE4;">
  <defs>
    <filter id="text-grain-test" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="1" stitchTiles="stitch" result="noise" />
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2 0 0 0 -0.6" result="grainMask" />
      <feComposite in="SourceGraphic" in2="grainMask" operator="in" result="stippled" />
      <feDisplacementMap in="stippled" in2="noise" scale="2.5" />
    </filter>
  </defs>

  <!-- Solid text -->
  <text x="50" y="80" font-family="sans-serif" font-size="42" font-weight="bold" fill="#252525">
    The gap between how good
  </text>

  <!-- Filtered text with grain mask -->
  <text x="50" y="160" font-family="sans-serif" font-size="42" font-weight="bold" fill="#252525" opacity="0.6" filter="url(#text-grain-test)">
    are and how good you
  </text>

  <!-- Fainter text -->
  <text x="50" y="240" font-family="sans-serif" font-size="42" font-weight="bold" fill="#252525" opacity="0.35" filter="url(#text-grain-test)">
    look is costing you clients.
  </text>
</svg>
`;

fs.writeFileSync('scratch/test-filter.svg', svgContent);
console.log('SVG created at scratch/test-filter.svg');
