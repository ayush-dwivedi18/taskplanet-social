const ACCEPTED_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']);
const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024; // Accept up to 10 MB before client-side compression
const MAX_DIMENSION = 1280;

/**
 * Compresses an uploaded image file via HTML Canvas into a crisp base64 data URI
 * so posts upload quickly, stay light inside MongoDB Atlas, and persist on Render.
 * Animated GIFs under 3.5 MB are kept intact without re-encoding.
 */
export function processImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    if (!ACCEPTED_TYPES.has(file.type)) {
      reject(new Error('Please select a PNG, JPG, JPEG, WEBP, or GIF image.'));
      return;
    }
    if (file.size > MAX_ORIGINAL_BYTES) {
      reject(new Error('Image is too large. Please pick a file smaller than 10 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const rawDataUrl = reader.result;

      // Preserve animated GIFs directly when within server limit
      if (file.type === 'image/gif') {
        if (file.size > 3.5 * 1024 * 1024) {
          reject(new Error('GIF must be smaller than 3.5 MB.'));
          return;
        }
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Compress as JPEG for sharp photos & compact MongoDB document size
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        resolve(compressed);
      };
      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
  });
}

export function isValidImageUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
