const express = require("express");
const { pool } = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { uploadGallery, removeUploadedFile } = require("../middleware/upload");
const {
  createUploadedImagePath,
  saveMediaAsset,
  deleteUploadedMediaAsset
} = require("../db/media");
const { parsePositiveId } = require("../utils/validate");

const router = express.Router();

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "album-" + Date.now();
}

router.get("/", async (_req, res, next) => {
  try {
    const [albums] = await pool.query(
      "SELECT * FROM gallery_albums ORDER BY sort_year DESC, id ASC"
    );
    const [photos] = await pool.query(
      "SELECT * FROM gallery_photos ORDER BY sort_order ASC, id DESC"
    );

    const photosByAlbum = new Map();
    const standalone = [];

    for (const p of photos) {
      const item = {
        id: String(p.id),
        album_id: p.album_id ? String(p.album_id) : null,
        title: p.title,
        category: p.category,
        batch: p.batch,
        src: p.image_path,
        is_featured: Boolean(p.is_featured)
      };
      if (p.album_id) {
        if (!photosByAlbum.has(p.album_id)) photosByAlbum.set(p.album_id, []);
        photosByAlbum.get(p.album_id).push(item);
      } else {
        standalone.push(item);
      }
    }

    const mappedAlbums = albums.map((a) => ({
      id: String(a.id),
      slug: a.slug,
      title: a.title,
      year: a.year_label,
      sortYear: a.sort_year,
      tagline: a.tagline,
      desc: a.description || "",
      venue: a.venue,
      photos: photosByAlbum.get(a.id) || []
    }));

    res.json({ albums: mappedAlbums, standalone });
  } catch (err) {
    next(err);
  }
});

router.get("/photos", async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON a.id = p.album_id
       ORDER BY p.id DESC`
    );
    res.json(
      rows.map((p) => ({
        id: String(p.id),
        album_id: p.album_id ? String(p.album_id) : null,
        album_title: p.album_title || "",
        title: p.title,
        category: p.category,
        batch: p.batch,
        src: p.image_path
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.post("/albums", requireAuth, async (req, res, next) => {
  try {
    const title = String(req.body.title || "").trim();
    if (!title) return res.status(400).json({ error: "Album title is required." });

    const yearLabel = String(req.body.year || "").trim();
    const sortYear = parseInt(req.body.sortYear, 10) || parseInt(yearLabel, 10) || new Date().getFullYear();
    const tagline = String(req.body.tagline || "").trim();
    const description = String(req.body.desc || "").trim();
    const venue = String(req.body.venue || "IICT, SUST").trim();
    const slug = slugify(req.body.slug || title) + "-" + Date.now().toString(36).slice(-4);

    const [result] = await pool.query(
      `INSERT INTO gallery_albums (slug, title, year_label, sort_year, tagline, description, venue)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [slug, title, yearLabel, sortYear, tagline, description, venue]
    );
    const [rows] = await pool.query("SELECT * FROM gallery_albums WHERE id = ?", [result.insertId]);
    res.status(201).json({
      id: String(rows[0].id),
      slug: rows[0].slug,
      title: rows[0].title,
      year: rows[0].year_label,
      sortYear: rows[0].sort_year,
      tagline: rows[0].tagline,
      desc: rows[0].description || "",
      venue: rows[0].venue,
      photos: []
    });
  } catch (err) {
    next(err);
  }
});

router.delete("/albums/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid album ID." });
    const [result] = await pool.query("DELETE FROM gallery_albums WHERE id = ?", [id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Album not found." });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/photos", requireAuth, uploadGallery.single("image"), async (req, res, next) => {
  try {
    const title = String(req.body.title || "").trim();
    const category = String(req.body.category || "Event album").trim();
    const batch = String(req.body.batch || "").trim();
    const rawAlbum = String(req.body.album_id || "").trim();
    const albumId = rawAlbum ? parsePositiveId(rawAlbum) : null;

    if (rawAlbum && !albumId) {
      return res.status(400).json({ error: "Invalid album ID." });
    }
    if (!title || !req.file) {
      return res.status(400).json({ error: "Image title and file are required." });
    }
    if (albumId) {
      const [albRows] = await pool.query("SELECT id FROM gallery_albums WHERE id = ? LIMIT 1", [albumId]);
      if (!albRows[0]) return res.status(400).json({ error: "Selected album does not exist." });
    }

    const imagePath = createUploadedImagePath("gallery", req.file.mimetype);
    const conn = await pool.getConnection();
    let result;
    try {
      await conn.beginTransaction();
      await saveMediaAsset(conn, imagePath, req.file.mimetype, req.file.buffer);
      [result] = await conn.query(
        `INSERT INTO gallery_photos (album_id, title, category, batch, image_path)
         VALUES (?, ?, ?, ?, ?)`,
        [albumId, title, category, batch, imagePath]
      );
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    res.status(201).json({
      id: String(result.insertId),
      album_id: albumId ? String(albumId) : null,
      title,
      category,
      batch,
      src: imagePath
    });
  } catch (err) {
    next(err);
  }
});

router.delete("/photos/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid photo ID." });
    const [rows] = await pool.query("SELECT * FROM gallery_photos WHERE id = ? LIMIT 1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Photo not found." });

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query("DELETE FROM gallery_photos WHERE id = ?", [id]);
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
