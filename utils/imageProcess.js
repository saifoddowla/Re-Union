const fs = require('fs');
const path = require('path');
const logger = require('../config/logger');

// sharp ships native binaries; require it lazily so a missing/broken install
// degrades gracefully to "keep the original upload" instead of crashing boot.
let sharp = null;
try {
  // eslint-disable-next-line global-require
  sharp = require('sharp');
} catch (err) {
  logger.warn(`sharp unavailable — image optimization disabled: ${err.message}`);
}

const DEFAULTS = { maxWidth: 1600, maxHeight: 1600, quality: 82 };

// Optimize an uploaded image in place:
//  - auto-rotates by EXIF orientation, then STRIPS all metadata (privacy: GPS/EXIF gone)
//  - downscales to fit within max dimensions (never upscales)
//  - re-encodes to WebP and removes the original file
//
// Returns { filename, path, width, height, bytes, format }. On any failure (or when
// sharp is unavailable) it returns the original file's info unchanged, so callers
// always get a usable image reference.
const optimizeImage = async (absPath, opts = {}) => {
  const { maxWidth, maxHeight, quality } = { ...DEFAULTS, ...opts };
  const originalName = path.basename(absPath);

  const fallback = () => {
    let bytes = 0;
    try {
      bytes = fs.statSync(absPath).size;
    } catch (_) {
      /* file may not exist */
    }
    return { filename: originalName, path: absPath, width: null, height: null, bytes, format: path.extname(absPath).slice(1) };
  };

  if (!sharp) return fallback();

  try {
    const dir = path.dirname(absPath);
    const base = originalName.replace(/\.[^.]+$/, '');
    const outName = `${base}.webp`;
    const outPath = path.join(dir, outName);

    const info = await sharp(absPath)
      .rotate() // apply EXIF orientation before metadata is dropped
      .resize({ width: maxWidth, height: maxHeight, fit: 'inside', withoutEnlargement: true })
      .webp({ quality })
      .toFile(outPath); // sharp drops metadata by default

    // Remove the original upload if we produced a differently-named file.
    if (outPath !== absPath) {
      try {
        fs.unlinkSync(absPath);
      } catch (_) {
        /* non-fatal */
      }
    }

    return { filename: outName, path: outPath, width: info.width, height: info.height, bytes: info.size, format: 'webp' };
  } catch (err) {
    logger.error(`optimizeImage failed for ${originalName}: ${err.message}`);
    return fallback();
  }
};

module.exports = { optimizeImage };
