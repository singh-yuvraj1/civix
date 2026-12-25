const { imagekit, isImageKitConfigured } = require('../config/imagekit');

class UploadService {
  /**
   * Upload single file buffer to ImageKit with Data-URI fallback
   */
  async uploadBuffer(fileBuffer, mimetype, folder = 'civix/complaints', originalName = '') {
    if (isImageKitConfigured && imagekit) {
      try {
        const ext = mimetype?.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
        const safeBaseName = (originalName || `civix-issue-${Date.now()}`)
          .replace(/\.[^/.]+$/, '')
          .replace(/[^a-zA-Z0-9._-]/g, '_');
        const normalizedFolder = folder.startsWith('/') ? folder : `/${folder}`;

        const result = await imagekit.upload({
          file: fileBuffer,
          fileName: `${safeBaseName}.${ext}`,
          folder: normalizedFolder,
          useUniqueFileName: true,
          transformation: {
            pre: 'w-1200,c-at_max'
          }
        });

        return result.url;
      } catch (err) {
        console.warn('[UploadService] ImageKit upload failed, using secure data URI fallback:', err.message);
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
      this.uploadBuffer(file.buffer, file.mimetype, folder, file.originalname)
    );
    return await Promise.all(uploadPromises);
  }
}

module.exports = new UploadService();
