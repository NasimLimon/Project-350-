const fs = require("fs");
const path = require("path");
const multer = require("multer");

const UPLOADS_ROOT = path.join(__dirname, "../../uploads");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function makeUploader(subdir, { allowAnyFile = false, storeInMemory = false, maxSizeMb = 10 } = {}) {
  let storage;
  if (storeInMemory) {
    storage = multer.memoryStorage();
  } else {
    const destDir = path.join(UPLOADS_ROOT, subdir);
    ensureDir(destDir);
    storage = multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, destDir),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname || "").toLowerCase();
        const safeBase = path
          .basename(file.originalname || "file", ext)
          .replace(/[^a-zA-Z0-9_-]/g, "_")
          .slice(0, 48);
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safeBase}${ext}`);
      }
    });
  }

  const fileFilter = (_req, file, cb) => {
    if (allowAnyFile) {
      const blocked = /\.(exe|bat|cmd|sh|ps1|msi|dll)$/i.test(file.originalname || "");
      if (blocked) return cb(new Error("Executable files are not allowed."));
      return cb(null, true);
    }
    if (/^image\/(jpeg|png|webp|gif)$/i.test(file.mimetype)) {
      return cb(null, true);
    }
    cb(new Error("Only JPG, PNG, WebP, or GIF images are allowed."));
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSizeMb * 1024 * 1024 }
  });
}

function removeUploadedFile(publicPath) {
  if (!publicPath || !publicPath.startsWith("uploads/")) return;
  const rel = publicPath.replace(/^uploads\//, "");
  const uploadsRoot = path.resolve(UPLOADS_ROOT);
  const full = path.resolve(uploadsRoot, rel);
  if (full.startsWith(uploadsRoot + path.sep) && fs.existsSync(full)) {
    fs.unlink(full, () => {});
  }
}

module.exports = {
  uploadResource: makeUploader("resources", { allowAnyFile: true, maxSizeMb: 25 }),
  uploadContent: makeUploader("content", { storeInMemory: true, maxSizeMb: 10 }),
  uploadGallery: makeUploader("gallery", { storeInMemory: true, maxSizeMb: 10 }),
  uploadAchievement: makeUploader("achievements", { storeInMemory: true, maxSizeMb: 10 }),
  uploadCommittee: makeUploader("committee", { storeInMemory: true, maxSizeMb: 8 }),
  removeUploadedFile
};
