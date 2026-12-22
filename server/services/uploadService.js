const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

class UploadService {
  /**
   * Upload single file buffer to Cloudinary with fallback
   */
  async uploadBuffer(fileBuffer, mimetype, folder = 'civix/complaints') {
    if (isCloudinaryConfigured) {
      try {
        return await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder,
              resource_type: 'image',
              transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }]
            },
            (error, result) => {
              if (error) return reject(error);
              resolve(result.secure_url);
            }
          );
          stream.end(fileBuffer);
        });
      } catch (err) {
        console.warn('[UploadService] Cloudinary stream failed, using secure data URI fallback:', err.message);
      }
    }

    // Secure Data-URI fallback for local offline testing/development
    const base64 = fileBuffer.toString('base64');
    return `data:${mimetype};base64,${base64}`;
  }

  /**
   * Upload multiple multer files
   */
  async uploadMultiple(files, folder = 'civix/complaints') {
    if (!files || files.length === 0) return [];
    const uploadPromises = files.map((file) =>
      this.uploadBuffer(file.buffer, file.mimetype, folder)
    );
    return await Promise.all(uploadPromises);
  }
}

module.exports = new UploadService();
