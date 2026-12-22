const cloudinary = require('cloudinary').v2;
const {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET
} = require('./env');

const isCloudinaryConfigured = Boolean(
  CLOUDINARY_CLOUD_NAME &&
  CLOUDINARY_API_KEY &&
  CLOUDINARY_API_SECRET &&
  !CLOUDINARY_CLOUD_NAME.includes('your_') &&
  !CLOUDINARY_API_SECRET.includes('your_')
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true
  });
  console.log('[Cloudinary] Cloudinary SDK configured successfully.');
} else {
  console.log('[Cloudinary] Cloudinary credentials not fully configured. Using fallback upload handler.');
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured
};
