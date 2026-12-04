const express = require("express");
const { pool } = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { uploadAchievement, removeUploadedFile } = require("../middleware/upload");
const {
  createUploadedImagePath,
  saveMediaAsset,
  deleteUploadedMediaAsset
} = require("../db/media");
const { parsePositiveId } = require("../utils/validate");

const router = express.Router();

function parseTags(raw) {
  if (Array.isArray(raw)) return raw.map((t) => String(t).trim()).filter(Boolean);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return raw.split(",").map((t) => t.trim()).filter(Boolean);
    }
  }
  return [];
}

function mapRow(a) {
  return {
    id: String(a.id),
    name: a.name,
    title: a.title,
    desc: a.description || "",
    date: a.achieved_date || "",
    venue: a.venue || "",
    rank: a.rank_label || "",
    teams: a.teams_count || "",
    tags: parseTags(a.tags_json),
    photo: a.photo_path || ""
  };
}

router.get("/", async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM achievements ORDER BY achieved_date DESC, id DESC"
    );
    res.json(rows.map(mapRow));
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, uploadAchievement.single("photo"), async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const title = String(req.body.title || "").trim();
    if (!name || !title) {
      return res.status(400).json({ error: "Name and achievement title are required." });
    }

    const desc = String(req.body.desc || "").trim();
    const date = String(req.body.date || "").trim();
    const venue = String(req.body.venue || "").trim();
    const rank = String(req.body.rank || "").trim();
    const teams = String(req.body.teams || "").trim();
    const tags = parseTags(req.body.tags);
    const photo = req.file ? createUploadedImagePath("achievements", req.file.mimetype) : "";
    const conn = await pool.getConnection();
    let result;
    try {
      await conn.beginTransaction();
      if (req.file) {
        await saveMediaAsset(conn, photo, req.file.mimetype, req.file.buffer);
      }
      [result] = await conn.query(
        `INSERT INTO achievements
         (name, title, description, achieved_date, venue, rank_label, teams_count, tags_json, photo_path)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [name, title, desc, date, venue, rank, teams, JSON.stringify(tags), photo]
      );
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    const [rows] = await pool.query("SELECT * FROM achievements WHERE id = ?", [result.insertId]);
    res.status(201).json(mapRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, uploadAchievement.single("photo"), async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid achievement ID." });
    const [existing] = await pool.query("SELECT * FROM achievements WHERE id = ? LIMIT 1", [id]);
    if (!existing[0]) {
      return res.status(404).json({ error: "Achievement not found." });
    }

    const name = String(req.body.name || "").trim();
    const title = String(req.body.title || "").trim();
    if (!name || !title) {
      return res.status(400).json({ error: "Name and achievement title are required." });
    }

    const desc = String(req.body.desc || "").trim();
    const date = String(req.body.date || "").trim();
    const venue = String(req.body.venue || "").trim();
    const rank = String(req.body.rank || "").trim();
    const teams = String(req.body.teams || "").trim();
    const tags = parseTags(req.body.tags);

    let photo = existing[0].photo_path;
    if (req.file) {
      photo = createUploadedImagePath("achievements", req.file.mimetype);
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      if (req.file) {
        await saveMediaAsset(conn, photo, req.file.mimetype, req.file.buffer);
      }
      await conn.query(
        `UPDATE achievements
         SET name = ?, title = ?, description = ?, achieved_date = ?, venue = ?,
             rank_label = ?, teams_count = ?, tags_json = ?, photo_path = ?
         WHERE id = ?`,
        [name, title, desc, date, venue, rank, teams, JSON.stringify(tags), photo, id]
      );
      if (req.file) {
        await deleteUploadedMediaAsset(conn, existing[0].photo_path);
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
    if (req.file) removeUploadedFile(existing[0].photo_path);

    const [rows] = await pool.query("SELECT * FROM achievements WHERE id = ?", [id]);
    res.json(mapRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid achievement ID." });
    const [rows] = await pool.query("SELECT * FROM achievements WHERE id = ? LIMIT 1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Achievement not found." });

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query("DELETE FROM achievements WHERE id = ?", [id]);
      await deleteUploadedMediaAsset(conn, rows[0].photo_path);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
    removeUploadedFile(rows[0].photo_path);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
