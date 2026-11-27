import https from 'node:https';

https.get('https://jeppesen.dev/_astro/noiseDissolve.CFBm4wMh.js', (res) => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    console.log('noiseDissolve length:', data.length);
    console.log(data.substring(0, 3000));
  });
});
