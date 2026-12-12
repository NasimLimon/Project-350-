const express = require("express");
const { pool } = require("../config/db");
const { optionalAuth, requireAuth } = require("../middleware/auth");
const { uploadContent, removeUploadedFile } = require("../middleware/upload");
const {
  createUploadedImagePath,
  saveMediaAsset,
  deleteUploadedMediaAsset
} = require("../db/media");
const { mapContentRow } = require("../utils/mappers");
const {
  parsePositiveId,
  isValidDateStr,
  isValidTimeStr,
  sanitizeHttpUrl
} = require("../utils/validate");

const router = express.Router();
const ALLOWED_TYPES = new Set(["Notice", "Event", "Job"]);

function validateContentPayload(body, type) {
  const title = String(body.title || "").trim();
  const desc = String(body.desc || "").trim();
  const date = String(body.date || "").trim();
  const status = body.status === "Draft" ? "Draft" : "Published";

  if (!ALLOWED_TYPES.has(type)) return { error: "Invalid content type." };
  if (!title || !date) return { error: "Title and date are required." };
  if (title.length > 255) return { error: "Title must be 255 characters or fewer." };
  if (desc.length > 10000) return { error: "Description is too long." };
  if (!isValidDateStr(date)) return { error: "Date must be a valid YYYY-MM-DD date." };

  const rawTime = type === "Event" ? String(body.time || "").trim() : "";
  if (rawTime && !isValidTimeStr(rawTime)) {
    return { error: "Start time must be in HH:MM (24-hour) format." };
  }
  const time = rawTime || null;

  const rawDur = type === "Event" && body.duration !== "" && body.duration != null ? Number(body.duration) : null;
  if (rawDur !== null && (!Number.isFinite(rawDur) || rawDur <= 0 || rawDur > 999)) {
    return { error: "Duration must be a positive number of hours." };
  }
  const duration = rawDur;

  const venue = type === "Event" ? String(body.venue || "").trim() || null : null;
  if (venue && venue.length > 180) return { error: "Venue must be 180 characters or fewer." };

  const company = type === "Job" ? String(body.company || "").trim() || null : null;
  if (company && company.length > 180) return { error: "Company name must be 180 characters or fewer." };

  const urlCheck = sanitizeHttpUrl(body.link);
  if (!urlCheck.ok) return { error: "External link must be a valid http:// or https:// URL." };

  return {
    data: { type, title, desc, date, time, duration, venue, company, link: urlCheck.value, status }
  };
}

router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const where = [];
    const params = [];

    if (type) {
      if (!ALLOWED_TYPES.has(type)) {
        return res.status(400).json({ error: "Invalid content type." });
      }
      where.push("type = ?");
      params.push(type);
    }

    if (req.admin && status === "all") {
      // Admin viewing both Published and Draft
    } else if (req.admin && (status === "Published" || status === "Draft")) {
      where.push("status = ?");
      params.push(status);
    } else {
      where.push("status = 'Published'");
    }

    const sql =
      "SELECT * FROM content_items" +
      (where.length ? " WHERE " + where.join(" AND ") : "") +
      " ORDER BY event_date DESC, id DESC";

    const [rows] = await pool.query(sql, params);
    res.json(rows.map(mapContentRow));
  } catch (err) {
    next(err);
  }
});

router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid content ID." });
    const [rows] = await pool.query("SELECT * FROM content_items WHERE id = ? LIMIT 1", [id]);
    const item = rows[0];
    if (!item || (item.status === "Draft" && !req.admin)) {
      return res.status(404).json({ error: "Content item not found." });
    }
    res.json(mapContentRow(item));
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, uploadContent.single("image"), async (req, res, next) => {
  try {
    const type = String(req.body.type || "Notice");
    const validated = validateContentPayload(req.body, type);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const d = validated.data;

    const hasImage = Boolean(req.file && type !== "Job");
    const imagePath = hasImage ? createUploadedImagePath("content", req.file.mimetype) : null;

    const conn = await pool.getConnection();
    let result;
    try {
      await conn.beginTransaction();
      if (hasImage) {
        await saveMediaAsset(conn, imagePath, req.file.mimetype, req.file.buffer);
      }
      [result] = await conn.query(
        `INSERT INTO content_items
         (type, title, description, event_date, start_time, duration_hours, venue, company, external_link, image_path, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [d.type, d.title, d.desc, d.date, d.time, d.duration, d.venue, d.company, d.link, imagePath, d.status]
      );
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    const [rows] = await pool.query("SELECT * FROM content_items WHERE id = ?", [result.insertId]);
    res.status(201).json(mapContentRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, uploadContent.single("image"), async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid content ID." });
    const [existing] = await pool.query("SELECT * FROM content_items WHERE id = ? LIMIT 1", [id]);
    if (!existing[0]) return res.status(404).json({ error: "Content item not found." });

    const validated = validateContentPayload(req.body, existing[0].type);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const d = validated.data;

    const hasImage = Boolean(req.file && existing[0].type !== "Job");
    const shouldRemoveImage = !hasImage && req.body.removePhoto === "true";
    let imagePath = existing[0].image_path || null;
    if (hasImage) {
      imagePath = createUploadedImagePath("content", req.file.mimetype);
    } else if (shouldRemoveImage) {
      imagePath = null;
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      if (hasImage) {
        await saveMediaAsset(conn, imagePath, req.file.mimetype, req.file.buffer);
      }
      await conn.query(
        `UPDATE content_items
         SET title = ?, description = ?, event_date = ?, start_time = ?, duration_hours = ?,
             venue = ?, company = ?, external_link = ?, image_path = ?, status = ?
         WHERE id = ?`,
        [d.title, d.desc, d.date, d.time, d.duration, d.venue, d.company, d.link, imagePath, d.status, id]
      );
      if (hasImage || shouldRemoveImage) {
        await deleteUploadedMediaAsset(conn, existing[0].image_path);
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
    if (hasImage || shouldRemoveImage) removeUploadedFile(existing[0].image_path);

    const [rows] = await pool.query("SELECT * FROM content_items WHERE id = ?", [id]);
    res.json(mapContentRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid content ID." });
    const [rows] = await pool.query("SELECT * FROM content_items WHERE id = ? LIMIT 1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Content item not found." });

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query("DELETE FROM content_items WHERE id = ?", [id]);
      await deleteUploadedMediaAsset(conn, rows[0].image_path);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
    removeUploadedFile(rows[0].image_path);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
