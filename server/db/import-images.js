const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const { pool } = require("../config/db");
const { initDatabase } = require("./init");
const { imageMimeType, saveMediaAsset } = require("./media");

function collectImageFiles(directory, excludedDirNames = new Set()) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      if (excludedDirNames.has(entry.name)) return [];
      return collectImageFiles(path.join(directory, entry.name));
    }
    const fullPath = path.join(directory, entry.name);
    return imageMimeType(entry.name) ? [fullPath] : [];
  });
}

async function importImages() {
  await initDatabase();

  const projectRoot = path.join(__dirname, "../..");
  const roots = [
    { directory: path.join(projectRoot, "public", "images"), prefix: "images", exclude: new Set() },
    { directory: path.join(projectRoot, "uploads"), prefix: "uploads", exclude: new Set(["resources"]) }
  ];
  let imported = 0;
  let totalBytes = 0;

  for (const root of roots) {
    const files = collectImageFiles(root.directory, root.exclude).sort();
    for (const filePath of files) {
      const relativePath = path.relative(root.directory, filePath).split(path.sep).join("/");
      const assetPath = `${root.prefix}/${relativePath}`;
      const content = fs.readFileSync(filePath);
      await saveMediaAsset(pool, assetPath, imageMimeType(filePath), content);
      imported += 1;
      totalBytes += content.length;
    }
  }

  console.log(`Imported ${imported} images (${(totalBytes / 1024 / 1024).toFixed(2)} MB) into MySQL.`);
  return imported;
}

if (require.main === module) {
  importImages()
    .then(() => pool.end())
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error("Failed to import images:", err.message);
      await pool.end();
      process.exit(1);
    });
}

module.exports = { importImages };
