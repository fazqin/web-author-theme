const sharp = require('sharp');

// Let's test the text width of "Faza Qinthoro" vs "Faza Qin"
// "Faza Qin": 8 chars
// "Faza Qinthoro": 13 chars
// Ratio: 13 / 8 = 1.625
// If "Faza Qin" was 14.5vw, then 14.5vw / 1.625 = ~8.9vw to 9.2vw!
// At 9.2vw, 13 chars will have the exact same total width as 8 chars at 14.5vw!

console.log('Scaled font size:', (14.5 * 8 / 13).toFixed(2) + 'vw');
// Output: 8.92vw
