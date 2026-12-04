const crypto = require("crypto");
const path = require("path");

const MIME_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif"
};

const EXTENSIONS_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif"
};

function imageMimeType(assetPath) {
  return MIME_TYPES[path.posix.extname(assetPath).toLowerCase()] || null;
}

function createUploadedImagePath(subdir, mimeType) {
  const extension = EXTENSIONS_BY_MIME[String(mimeType || "").toLowerCase()];
  if (!extension) throw new Error("Unsupported image type.");
  return `uploads/${subdir}/${Date.now()}-${crypto.randomBytes(12).toString("hex")}${extension}`;
}

async function saveMediaAsset(executor, assetPath, mimeType, content) {
  if (!Buffer.isBuffer(content)) throw new TypeError("Image content must be a Buffer.");
  await executor.query(
    `INSERT INTO media_assets (asset_path, mime_type, file_size, content)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       mime_type = VALUES(mime_type),
       file_size = VALUES(file_size),
       content = VALUES(content)`,
    [assetPath, mimeType, content.length, content]
  );
}

async function deleteUploadedMediaAsset(executor, assetPath) {
  if (!assetPath || !assetPath.startsWith("uploads/")) return;
  await executor.query("DELETE FROM media_assets WHERE asset_path = ?", [assetPath]);
}

module.exports = {
  imageMimeType,
  createUploadedImagePath,
  saveMediaAsset,
  deleteUploadedMediaAsset
};
