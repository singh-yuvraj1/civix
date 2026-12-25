const ImageKit = require('imagekit');
const {
  IMAGEKIT_PUBLIC_KEY,
  IMAGEKIT_PRIVATE_KEY,
  IMAGEKIT_URL_ENDPOINT
} = require('./env');

const isImageKitConfigured = Boolean(
  IMAGEKIT_PUBLIC_KEY &&
  IMAGEKIT_PRIVATE_KEY &&
  IMAGEKIT_URL_ENDPOINT &&
  !IMAGEKIT_PUBLIC_KEY.includes('your_') &&
  !IMAGEKIT_PRIVATE_KEY.includes('your_') &&
  !IMAGEKIT_URL_ENDPOINT.includes('your_')
);

let imagekit = null;

if (isImageKitConfigured) {
  imagekit = new ImageKit({
    publicKey: IMAGEKIT_PUBLIC_KEY,
    privateKey: IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: IMAGEKIT_URL_ENDPOINT
  });
  console.log('[ImageKit] ImageKit SDK configured successfully.');
} else {
  console.log('[ImageKit] ImageKit credentials not fully configured. Using fallback upload handler.');
}

module.exports = {
  imagekit,
  isImageKitConfigured
};
