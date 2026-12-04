const express = require("express");
const { pool } = require("../config/db");
const { optionalAuth, requireAuth } = require("../middleware/auth");
const { parsePositiveId } = require("../utils/validate");

const router = express.Router();
const ALLOWED_TYPES = new Set(["Notice", "Event", "Job"]);

function sanitizeLink(raw) {
  let link = String(raw || "").trim();
  if (!link) return "";
  if (!/^https?:\/\//i.test(link)) link = "https://" + link;
  return link;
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
    const title = String(req.body.title || "").trim();
    const desc = String(req.body.desc || "").trim();
    const date = String(req.body.date || "").trim();
    const status = req.body.status === "Draft" ? "Draft" : "Published";

    if (!ALLOWED_TYPES.has(type)) return res.status(400).json({ error: "Invalid content type." });
    if (!title || !date) return res.status(400).json({ error: "Title and date are required." });

    const time = type === "Event" ? String(req.body.time || "").trim() || null : null;
    const durNum = type === "Event" && req.body.duration ? parseFloat(req.body.duration) : null;
    const duration = Number.isFinite(durNum) && durNum > 0 ? durNum : null;
    const venue = type === "Event" ? String(req.body.venue || "").trim() || null : null;
    const company = type === "Job" ? String(req.body.company || "").trim() || null : null;
    const link = sanitizeLink(req.body.link);

    const [result] = await pool.query(
      `INSERT INTO content_items
       (type, title, description, event_date, start_time, duration_hours, venue, company, external_link, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [type, title, desc, date, time, duration, venue, company, link, status]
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

    const type = existing[0].type;
    const title = String(req.body.title || "").trim();
    const desc = String(req.body.desc || "").trim();
    const date = String(req.body.date || "").trim();
    const status = req.body.status === "Draft" ? "Draft" : "Published";

    if (!title || !date) return res.status(400).json({ error: "Title and date are required." });

    const time = type === "Event" ? String(req.body.time || "").trim() || null : null;
    const durNum = type === "Event" && req.body.duration ? parseFloat(req.body.duration) : null;
    const duration = Number.isFinite(durNum) && durNum > 0 ? durNum : null;
    const venue = type === "Event" ? String(req.body.venue || "").trim() || null : null;
    const company = type === "Job" ? String(req.body.company || "").trim() || null : null;
    const link = sanitizeLink(req.body.link);

    await pool.query(
      `UPDATE content_items
       SET title = ?, description = ?, event_date = ?, start_time = ?, duration_hours = ?,
           venue = ?, company = ?, external_link = ?, status = ?
       WHERE id = ?`,
      [title, desc, date, time, duration, venue, company, link, status, id]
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
