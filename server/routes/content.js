const express = require("express");
const { pool } = require("../config/db");
const { optionalAuth, requireAuth } = require("../middleware/auth");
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

function mapRow(r) {
  return {
    id: String(r.id),
    type: r.type,
    title: r.title,
    desc: r.description || "",
    date: r.event_date,
    time: r.start_time || "",
    duration: r.duration_hours != null ? String(Number(r.duration_hours)) : "",
    venue: r.venue || "",
    company: r.company || "",
    link: r.external_link || "",
    status: r.status,
    created_at: r.created_at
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
    res.json(rows.map(mapRow));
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
    res.json(mapRow(item));
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const type = String(req.body.type || "Notice");
    const validated = validateContentPayload(req.body, type);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const d = validated.data;

    const [result] = await pool.query(
      `INSERT INTO content_items
       (type, title, description, event_date, start_time, duration_hours, venue, company, external_link, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [d.type, d.title, d.desc, d.date, d.time, d.duration, d.venue, d.company, d.link, d.status]
    );

    const [rows] = await pool.query("SELECT * FROM content_items WHERE id = ?", [result.insertId]);
    res.status(201).json(mapRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid content ID." });
    const [existing] = await pool.query("SELECT * FROM content_items WHERE id = ? LIMIT 1", [id]);
    if (!existing[0]) return res.status(404).json({ error: "Content item not found." });

    const validated = validateContentPayload(req.body, existing[0].type);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const d = validated.data;

    await pool.query(
      `UPDATE content_items
       SET title = ?, description = ?, event_date = ?, start_time = ?, duration_hours = ?,
           venue = ?, company = ?, external_link = ?, status = ?
       WHERE id = ?`,
      [d.title, d.desc, d.date, d.time, d.duration, d.venue, d.company, d.link, d.status, id]
    );

    const [rows] = await pool.query("SELECT * FROM content_items WHERE id = ?", [id]);
    res.json(mapRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid content ID." });
    const [result] = await pool.query("DELETE FROM content_items WHERE id = ?", [id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Content item not found." });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
