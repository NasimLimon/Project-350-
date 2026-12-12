const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const { pool } = require("../config/db");
const { initDatabase } = require("./init");
const { saveResourceFileToDb } = require("./resourceStorage");

const SEMESTER_LABELS = {
  "L-1_1": "Semester 1-1",
  "L-1_2": "Semester 1-2",
  "L-2_1": "Semester 2-1",
  "L-2_2": "Semester 2-2",
  "L-3_1": "Semester 3-1",
  "L-3_2": "Semester 3-2"
};

const MIME_BY_EXT = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".doc": "application/msword",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".ppt": "application/vnd.ms-powerpoint",
  ".zip": "application/zip",
  ".rar": "application/vnd.rar",
  ".mp4": "video/mp4",
  ".html": "text/html",
  ".ipynb": "application/x-ipynb+json",
  ".py": "text/x-python"
};

function classifyResource(relPath) {
  const parts = relPath.split("/");
  const batch = (SEMESTER_LABELS[parts[0]] || parts[0] || "General").slice(0, 40);
  const lower = relPath.toLowerCase();
  const ext = path.posix.extname(relPath).toLowerCase();
  const topFolder = parts[1] || "";

  let category = "Lecture notes";
  if (/question|pyq|term\s*test|sample questions|final\.pdf|tt\/|exam/i.test(relPath) && !/solution/i.test(topFolder)) {
    category = "PYQs";
  } else if (
    /^books?$|^solution book$/i.test(topFolder) ||
    /\/books?\//i.test(lower) ||
    /solution manual|solutions guide|oceanofpdf|z-library|libgen\.li|edition|budinski|zobel|দাগানো বই|daganu boi/i.test(lower)
  ) {
    category = "Books";
  } else if (/slide|lecture|\.pptx?$|\.html$/i.test(lower) || /\/slides?\//i.test(lower)) {
    category = "Slides";
  }

  const subParts = parts.slice(1);
  const fileBase = path.posix.basename(relPath, ext).replace(/_/g, " ").replace(/\s+/g, " ").trim();
  const contextParts = subParts
    .slice(0, -1)
    .map((s) => s.replace(/_/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const context = contextParts.join(" › ");
  const rawTitle = context ? `${context} — ${fileBase}` : fileBase || path.posix.basename(relPath);
  const title = rawTitle.slice(0, 255);
  const fileName = path.posix.basename(relPath).slice(0, 255);
  const mimeType = MIME_BY_EXT[ext] || "application/octet-stream";

  return { title, category, batch, fileName, mimeType };
}

function collectResourceFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".gitkeep") return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectResourceFiles(full);
    return [full];
  });
}

async function importResources() {
  await initDatabase();

  const projectRoot = path.join(__dirname, "../..");
  const resourcesRoot = path.join(projectRoot, "uploads", "resources");
  const files = collectResourceFiles(resourcesRoot).sort();

  const [existingRows] = await pool.query(
    "SELECT id, file_path FROM resources WHERE file_path IS NOT NULL"
  );
  const existingByPath = new Map(existingRows.map((r) => [String(r.file_path), r.id]));

  let newlyRegistered = 0;
  if (files.length) {
    const toInsert = [];
    for (const fullPath of files) {
      const rel = path.relative(resourcesRoot, fullPath).split(path.sep).join("/");
      const dbFilePath = `uploads/resources/${rel}`;
      if (existingByPath.has(dbFilePath)) continue;

      const stat = fs.statSync(fullPath);
      const meta = classifyResource(rel);
      toInsert.push([
        meta.title,
        meta.category,
        meta.batch,
        dbFilePath,
        meta.fileName,
        stat.size,
        meta.mimeType
      ]);
    }

    if (toInsert.length) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        for (let i = 0; i < toInsert.length; i += 100) {
          const chunk = toInsert.slice(i, i + 100);
          await conn.query(
            `INSERT INTO resources (title, category, batch, file_path, file_name, file_size, mime_type)
             VALUES ?`,
            [chunk]
          );
        }
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
      newlyRegistered = toInsert.length;
    }
  }

  // Store file binary contents into MySQL resource_chunks for any resource lacking DB chunks
  const [missingChunkRows] = await pool.query(
    `SELECT r.id, r.file_path, r.file_size
     FROM resources r
     LEFT JOIN (SELECT DISTINCT resource_id FROM resource_chunks) rc ON rc.resource_id = r.id
     WHERE r.file_path IS NOT NULL AND rc.resource_id IS NULL
     ORDER BY r.id ASC`
  );

  let storedBlobs = 0;
  let storedBytes = 0;
  const resolvedRoot = path.resolve(resourcesRoot);

  for (const row of missingChunkRows) {
    const absPath = path.resolve(projectRoot, row.file_path);
    if (!absPath.startsWith(resolvedRoot + path.sep) || !fs.existsSync(absPath)) continue;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await saveResourceFileToDb(conn, row.id, absPath);
      await conn.commit();
      storedBlobs += 1;
      storedBytes += fs.statSync(absPath).size;
      if (storedBlobs % 50 === 0) {
        console.log(`Stored ${storedBlobs}/${missingChunkRows.length} resource files into MySQL...`);
      }
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  console.log(
    `Resources sync complete: ${newlyRegistered} newly registered, ${storedBlobs} file(s) (${(storedBytes / 1024 / 1024).toFixed(2)} MB) stored in MySQL resource_chunks.`
  );
  return { newlyRegistered, storedBlobs };
}

if (require.main === module) {
  importResources()
    .then(() => pool.end())
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error("Failed to import resources:", err.message);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}

module.exports = { importResources, classifyResource };
