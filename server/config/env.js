const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET || 'civix_super_secure_production_secret_key_2026_jwt',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',

  // Super Admin Environment Credentials
  ADMIN_NAME: process.env.ADMIN_NAME || 'Super Admin',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'doom@doom.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '123456',

  // Government Officer Credentials
  GOVERNMENT_OFFICER_NAME: process.env.GOVERNMENT_OFFICER_NAME || 'Government Head Officer',
  GOVERNMENT_OFFICER_EMAIL: process.env.GOVERNMENT_OFFICER_EMAIL || 'gov@gov.com',
  GOVERNMENT_OFFICER_PASSWORD: process.env.GOVERNMENT_OFFICER_PASSWORD || '123456',

  // Gemini AI Key
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',

  // Socket.io Origin
  SOCKET_CORS_ORIGIN: process.env.SOCKET_CORS_ORIGIN || process.env.CLIENT_URL || 'http://localhost:5173'
};
