const path = require("path");
const fs = require("fs");
const express = require("express");
const { pool } = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { uploadResource, removeUploadedFile } = require("../middleware/upload");
const { saveResourceFileToDb, streamResourceFromDb } = require("../db/resourceStorage");
const { parsePositiveId } = require("../utils/validate");

const router = express.Router();
const ALLOWED_CATS = new Set(["Lecture notes", "Books", "Slides", "PYQs"]);

function mapRow(r) {
  const hasFile = Boolean(r.file_path || r.file_name);
  return {
    id: String(r.id),
    title: r.title,
    category: r.category,
    batch: r.batch,
    file: hasFile ? `/api/resources/${r.id}/download` : "",
    viewUrl: hasFile ? `/api/resources/${r.id}/view` : "",
    fileName: r.file_name || "",
    fileSize: r.file_size || 0,
    mimeType: r.mime_type || "",
    created_at: r.created_at
  };
}

function inlineDisposition(fileName) {
  const safeAscii = String(fileName || "resource")
    .replace(/[^\x20-\x7E]/g, "_")
    .replace(/["\\]/g, "_");
  const encoded = encodeURIComponent(String(fileName || "resource"));
  return `inline; filename="${safeAscii}"; filename*=UTF-8''${encoded}`;
}

function resolveResourceFile(item) {
  if (!item || !item.file_path) return null;
  const absPath = path.resolve(__dirname, "../../", item.file_path);
  const uploadsDir = path.resolve(__dirname, "../../uploads/resources");
  if (!absPath.startsWith(uploadsDir + path.sep) || !fs.existsSync(absPath)) {
    return null;
  }
  return absPath;
}

router.get("/", async (req, res, next) => {
  try {
    const { category, batch, q } = req.query;
    const where = [];
    const params = [];

    if (category) {
      if (!ALLOWED_CATS.has(category)) {
        return res.status(400).json({ error: "Invalid resource category." });
      }
      where.push("category = ?");
      params.push(category);
    }
    if (batch) {
      where.push("batch = ?");
      params.push(String(batch).trim());
    }
    if (q) {
      where.push("(title LIKE ? OR batch LIKE ? OR category LIKE ?)");
      const like = `%${String(q).trim()}%`;
      params.push(like, like, like);
    }

    const sql =
      "SELECT * FROM resources" +
      (where.length ? " WHERE " + where.join(" AND ") : "") +
      " ORDER BY created_at DESC, batch ASC, category ASC, title ASC, id ASC";

    const [rows] = await pool.query(sql, params);
    res.json(rows.map(mapRow));
  } catch (err) {
    next(err);
  }
});

router.get("/:id/view", async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid resource ID." });
    const [rows] = await pool.query("SELECT * FROM resources WHERE id = ? LIMIT 1", [id]);
    const item = rows[0];
    if (!item || (!item.file_path && !item.file_name)) {
      return res.status(404).json({ error: "Resource file not found." });
    }

    if (await streamResourceFromDb(req, res, item, { inline: true })) {
      return;
    }

    const absPath = resolveResourceFile(item);
    if (!absPath) {
      return res.status(404).json({ error: "Stored file is missing on server." });
    }
    const fileName = item.file_name || path.basename(absPath);
    const mime = item.mime_type || "application/octet-stream";
    res.setHeader("Content-Disposition", inlineDisposition(fileName));
    if (mime && mime !== "application/octet-stream") {
      res.setHeader("Content-Type", mime);
    }
    res.sendFile(absPath);
  } catch (err) {
    next(err);
  }
});

router.get("/:id/download", async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid resource ID." });
    const [rows] = await pool.query("SELECT * FROM resources WHERE id = ? LIMIT 1", [id]);
    const item = rows[0];
    if (!item || (!item.file_path && !item.file_name)) {
      return res.status(404).json({ error: "Resource file not found." });
    }

    if (await streamResourceFromDb(req, res, item, { inline: false })) {
      return;
    }

    const absPath = resolveResourceFile(item);
    if (!absPath) {
      return res.status(404).json({ error: "Stored file is missing on server." });
    }
    res.download(absPath, item.file_name || path.basename(absPath));
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, uploadResource.single("file"), async (req, res, next) => {
  const uploadedPath = req.file ? `uploads/resources/${req.file.filename}` : null;
  try {
    const title = String(req.body.title || "").trim();
    const category = String(req.body.category || "Lecture notes").trim();
    const batch = String(req.body.batch || "").trim();

    if (!title || !batch) {
      removeUploadedFile(uploadedPath);
      return res.status(400).json({ error: "File title and batch are required." });
    }
    if (title.length > 255 || batch.length > 40) {
      removeUploadedFile(uploadedPath);
      return res.status(400).json({ error: "Title (max 255) or batch (max 40) exceeds allowed length." });
    }
    if (!ALLOWED_CATS.has(category)) {
      removeUploadedFile(uploadedPath);
      return res.status(400).json({ error: "Invalid resource category." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Please select a file to upload." });
    }

    const fileName = req.file.originalname;
    const fileSize = req.file.size;
    const mimeType = req.file.mimetype;

    const conn = await pool.getConnection();
    let result;
    try {
      await conn.beginTransaction();
      [result] = await conn.query(
        `INSERT INTO resources (title, category, batch, file_path, file_name, file_size, mime_type)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, category, batch, uploadedPath, fileName, fileSize, mimeType]
      );
      await saveResourceFileToDb(conn, result.insertId, req.file.path);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    removeUploadedFile(uploadedPath);
    const [rows] = await pool.query("SELECT * FROM resources WHERE id = ?", [result.insertId]);
    res.status(201).json(mapRow(rows[0]));
  } catch (err) {
    removeUploadedFile(uploadedPath);
    next(err);
  }
});

router.put("/:id", requireAuth, uploadResource.single("file"), async (req, res, next) => {
  const uploadedPath = req.file ? `uploads/resources/${req.file.filename}` : null;
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      removeUploadedFile(uploadedPath);
      return res.status(400).json({ error: "Invalid resource ID." });
    }
    const [existing] = await pool.query("SELECT * FROM resources WHERE id = ? LIMIT 1", [id]);
    if (!existing[0]) {
      removeUploadedFile(uploadedPath);
      return res.status(404).json({ error: "Resource not found." });
    }

    const title = String(req.body.title || "").trim();
    const category = String(req.body.category || "Lecture notes").trim();
    const batch = String(req.body.batch || "").trim();

    if (!title || !batch) {
      removeUploadedFile(uploadedPath);
      return res.status(400).json({ error: "File title and batch are required." });
    }
    if (title.length > 255 || batch.length > 40) {
      removeUploadedFile(uploadedPath);
      return res.status(400).json({ error: "Title (max 255) or batch (max 40) exceeds allowed length." });
    }
    if (!ALLOWED_CATS.has(category)) {
      removeUploadedFile(uploadedPath);
      return res.status(400).json({ error: "Invalid resource category." });
    }

    const filePath = uploadedPath || existing[0].file_path;
    const fileName = req.file ? req.file.originalname : existing[0].file_name;
    const fileSize = req.file ? req.file.size : existing[0].file_size;
    const mimeType = req.file ? req.file.mimetype : existing[0].mime_type;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        `UPDATE resources
         SET title = ?, category = ?, batch = ?, file_path = ?, file_name = ?, file_size = ?, mime_type = ?
         WHERE id = ?`,
        [title, category, batch, filePath, fileName, fileSize, mimeType, id]
      );
      if (req.file) {
        await saveResourceFileToDb(conn, id, req.file.path);
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    if (uploadedPath) {
      removeUploadedFile(uploadedPath);
      if (existing[0].file_path) removeUploadedFile(existing[0].file_path);
    }

    const [rows] = await pool.query("SELECT * FROM resources WHERE id = ?", [id]);
    res.json(mapRow(rows[0]));
  } catch (err) {
    removeUploadedFile(uploadedPath);
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid resource ID." });
    const [rows] = await pool.query("SELECT * FROM resources WHERE id = ? LIMIT 1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Resource not found." });

    await pool.query("DELETE FROM resources WHERE id = ?", [id]);
    if (rows[0].file_path) removeUploadedFile(rows[0].file_path);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
