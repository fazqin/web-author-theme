const sharp = require('sharp');

sharp('C:/Users/fazay/.gemini/antigravity-cli/brain/b31e8487-c3ab-444f-a4ab-d46e4b207529/.user_uploaded/uploaded_media_1795638852879.jpg')
  .metadata()
  .then(meta => {
    console.log('Image dimensions:', meta.width, 'x', meta.height);
    // Crop around the 'o' letters (towards the right side of the image)
    const left = Math.floor(meta.width * 0.65);
    const top = 0;
    const width = Math.floor(meta.width * 0.35);
    const height = meta.height;
    return sharp('C:/Users/fazay/.gemini/antigravity-cli/brain/b31e8487-c3ab-444f-a4ab-d46e4b207529/.user_uploaded/uploaded_media_1795638852879.jpg')
      .extract({ left, top, width, height })
      .toFile('scratch/crop-o.png');
  })
  .then(() => console.log('Cropped o region to scratch/crop-o.png'))
  .catch(err => console.error(err));
