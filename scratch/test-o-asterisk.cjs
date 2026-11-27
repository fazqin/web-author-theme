const sharp = require('sharp');
const fs = require('fs');

// Let's test the wordmark with Author font or sans-serif
// "Faza Qinthoro" with asterisk inside both 'o's
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="300" viewBox="0 0 1440 300" style="background:#F2EDE4;">
  <style>
    .wordmark {
      font-family: 'Author', sans-serif;
      font-weight: bold;
      fill: #252525;
      font-size: 130px;
      letter-spacing: -0.03em;
    }
  </style>
  <text x="50%" y="200" text-anchor="middle" class="wordmark">Faza Qinthoro</text>
</svg>
`;

fs.writeFileSync('scratch/test-o.svg', svg);
sharp('scratch/test-o.svg')
  .png()
  .toFile('scratch/test-o.png')
  .then(() => console.log('Rendered test-o.png'))
  .catch(err => console.error(err));
