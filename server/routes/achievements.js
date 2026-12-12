const express = require("express");
const { pool } = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { uploadAchievement, removeUploadedFile } = require("../middleware/upload");
const {
  createUploadedImagePath,
  saveMediaAsset,
  deleteUploadedMediaAsset
} = require("../db/media");
const { parsePositiveId, isValidAchievementDate } = require("../utils/validate");
const { parseTags, mapAchievementRow } = require("../utils/mappers");

const router = express.Router();

function validateAchievementPayload(body) {
  const name = String(body.name || "").trim();
  const title = String(body.title || "").trim();
  if (!name || !title) return { error: "Name and achievement title are required." };
  if (name.length > 255 || title.length > 255) {
    return { error: "Name and title must be 255 characters or fewer." };
  }

  const desc = String(body.desc || "").trim();
  const date = String(body.date || "").trim();
  if (!isValidAchievementDate(date)) {
    return { error: "Date must be YYYY or a valid YYYY-MM-DD date." };
  }

  const venue = String(body.venue || "").trim();
  const rank = String(body.rank || "").trim();
  const teams = String(body.teams || "").trim();
  if (venue.length > 180 || rank.length > 120 || teams.length > 30) {
    return { error: "Venue, rank, or teams exceeds maximum allowed length." };
  }
  if (teams && (!/^\d+$/.test(teams) || Number(teams) < 1)) {
    return { error: "Teams count must be a positive integer." };
  }

  const tags = parseTags(body.tags);
  return { data: { name, title, desc, date, venue, rank, teams, tags } };
}

router.get("/", async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM achievements ORDER BY (achieved_date = '') ASC, achieved_date DESC, id DESC"
    );
    res.json(rows.map(mapAchievementRow));
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, uploadAchievement.single("photo"), async (req, res, next) => {
  try {
    const validated = validateAchievementPayload(req.body);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const { name, title, desc, date, venue, rank, teams, tags } = validated.data;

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
    res.status(201).json(mapAchievementRow(rows[0]));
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

    const validated = validateAchievementPayload(req.body);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const { name, title, desc, date, venue, rank, teams, tags } = validated.data;

    const shouldRemovePhoto = !req.file && req.body.removePhoto === "true";
    let photo = existing[0].photo_path;
    if (req.file) {
      photo = createUploadedImagePath("achievements", req.file.mimetype);
    } else if (shouldRemovePhoto) {
      photo = "";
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
      if (req.file || shouldRemovePhoto) {
        await deleteUploadedMediaAsset(conn, existing[0].photo_path);
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
    if (req.file || shouldRemovePhoto) removeUploadedFile(existing[0].photo_path);

    const [rows] = await pool.query("SELECT * FROM achievements WHERE id = ?", [id]);
    res.json(mapAchievementRow(rows[0]));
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
