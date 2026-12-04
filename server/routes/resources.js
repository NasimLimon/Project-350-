const path = require("path");
const fs = require("fs");
const express = require("express");
const { pool } = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { uploadResource, removeUploadedFile } = require("../middleware/upload");
const { parsePositiveId } = require("../utils/validate");

const router = express.Router();
const ALLOWED_CATS = new Set(["Lecture notes", "Books", "Slides", "PYQs"]);

function mapRow(r) {
  return {
    id: String(r.id),
    title: r.title,
    category: r.category,
    batch: r.batch,
    file: r.file_path ? `/api/resources/${r.id}/download` : "",
    fileName: r.file_name || "",
    fileSize: r.file_size || 0,
    created_at: r.created_at
  };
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
      " ORDER BY created_at DESC, id DESC";

    const [rows] = await pool.query(sql, params);
    res.json(rows.map(mapRow));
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
    if (!item || !item.file_path) {
      return res.status(404).json({ error: "Resource file not found." });
    }
    const absPath = path.resolve(__dirname, "../../", item.file_path);
    const uploadsDir = path.resolve(__dirname, "../../uploads/resources");
    if (!absPath.startsWith(uploadsDir + path.sep) || !fs.existsSync(absPath)) {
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

    const [result] = await pool.query(
      `INSERT INTO resources (title, category, batch, file_path, file_name, file_size, mime_type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, category, batch, uploadedPath, fileName, fileSize, mimeType]
    );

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

    await pool.query(
      `UPDATE resources
       SET title = ?, category = ?, batch = ?, file_path = ?, file_name = ?, file_size = ?, mime_type = ?
       WHERE id = ?`,
      [title, category, batch, filePath, fileName, fileSize, mimeType, id]
    );

    if (uploadedPath && existing[0].file_path) {
      removeUploadedFile(existing[0].file_path);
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
