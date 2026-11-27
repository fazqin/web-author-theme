const sharp = require('sharp');
const fs = require('fs');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="200" viewBox="0 0 1200 200" style="background:#F2EDE4;">
  <style>
    .wordmark {
      font-family: 'Author', sans-serif;
      font-weight: bold;
      fill: #252525;
      font-size: 110px;
      letter-spacing: -0.02em;
    }
  </style>
  <text x="50%" y="140" text-anchor="middle" class="wordmark">Faza Qinthoro</text>
</svg>
`;

fs.writeFileSync('scratch/test-render-wordmark.svg', svg);
sharp('scratch/test-render-wordmark.svg')
  .png()
  .toFile('scratch/test-render-wordmark.png')
  .then(() => console.log('Rendered test-render-wordmark.png'))
  .catch(err => console.error(err));
