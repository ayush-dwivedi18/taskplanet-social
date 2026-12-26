const multer = require('multer');

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

// Keep uploaded images in memory so we can convert them directly into data URIs
// inside the `posts` collection — avoids ephemeral disk loss on Render and extra GridFS collections.
const storage = multer.memoryStorage();

const uploader = multer({
  storage,
  limits: {
    fileSize: 4 * 1024 * 1024, // 4 MB max per image upload
    fields: 10,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const error = new Error('Only PNG, JPG, JPEG, WEBP, or GIF images are allowed.');
      error.statusCode = 400;
      return cb(error, false);
    }
    return cb(null, true);
  },
});

/**
 * Runs multipart upload parsing only when the request uses multipart/form-data.
 * JSON requests (e.g., text-only or URL/compressed data URI posts) pass straight through.
 */
function optionalImageUpload(req, res, next) {
  const contentType = req.headers['content-type'] || '';
  if (!contentType.includes('multipart/form-data')) {
    return next();
  }
  return uploader.single('image')(req, res, next);
}

module.exports = { optionalImageUpload };
