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

function mapAlbumRow(a, photos = []) {
  return {
    id: String(a.id),
    slug: a.slug,
    title: a.title,
    year: a.year_label,
    sortYear: a.sort_year,
    tagline: a.tagline,
    desc: a.description || "",
    venue: a.venue,
    photos
  };
}

function parseAlbumSortYear(rawSortYear, yearLabel, fallbackYear = 0) {
  if (rawSortYear !== undefined && rawSortYear !== null && String(rawSortYear).trim() !== "") {
    const parsed = parseInt(rawSortYear, 10);
    if (Number.isFinite(parsed)) return parsed;
  }
  const matches = String(yearLabel || "").match(/\d{4}/g);
  if (matches && matches.length) {
    return parseInt(matches[matches.length - 1], 10);
  }
  return fallbackYear;
}

function validateAlbumPayload(body, existingSortYear = 0) {
  const title = String(body.title || "").trim();
  if (!title) return { error: "Album title is required." };
  if (title.length > 255) return { error: "Album title must be 255 characters or fewer." };

  const yearLabel = String(body.year || "").trim();
  if (yearLabel.length > 30) return { error: "Year label must be 30 characters or fewer." };

  const sortYear = parseAlbumSortYear(body.sortYear, yearLabel, existingSortYear);
  const tagline = String(body.tagline || "").trim();
  if (tagline.length > 255) return { error: "Tagline must be 255 characters or fewer." };

  const description = String(body.desc || "").trim();
  if (description.length > 10000) return { error: "Description is too long." };

  const venue = String(body.venue || "IICT, SUST").trim();
  if (venue.length > 180) return { error: "Venue must be 180 characters or fewer." };

  return { data: { title, yearLabel, sortYear, tagline, description, venue } };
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

    const mappedAlbums = albums.map((a) => mapAlbumRow(a, photosByAlbum.get(a.id) || []));

    res.json({ albums: mappedAlbums, standalone });
  } catch (err) {
    next(err);
  }
});

router.get("/photos", async (req, res, next) => {
  try {
    const rawAlbum = String(req.query.album_id || "").trim();
    const where = [];
    const params = [];

    if (rawAlbum === "standalone") {
      where.push("p.album_id IS NULL");
    } else if (rawAlbum) {
      const albumId = parsePositiveId(rawAlbum);
      if (!albumId) return res.status(400).json({ error: "Invalid album ID filter." });
      where.push("p.album_id = ?");
      params.push(albumId);
    }

    const sql =
      `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON a.id = p.album_id` +
      (where.length ? " WHERE " + where.join(" AND ") : "") +
      " ORDER BY p.id DESC";

    const [rows] = await pool.query(sql, params);
    res.json(
      rows.map((p) => ({
        id: String(p.id),
        album_id: p.album_id ? String(p.album_id) : null,
        album_title: p.album_title || "",
        title: p.title,
        category: p.category,
        batch: p.batch,
        src: p.image_path,
        is_featured: Boolean(p.is_featured)
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.post("/albums", requireAuth, async (req, res, next) => {
  try {
    const validated = validateAlbumPayload(req.body, existing[0].sort_year || 0);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const d = validated.data;
    const slug = slugify(req.body.slug || d.title) + "-" + Date.now().toString(36).slice(-4);

    const [result] = await pool.query(
      `INSERT INTO gallery_albums (slug, title, year_label, sort_year, tagline, description, venue)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [slug, d.title, d.yearLabel, d.sortYear, d.tagline, d.description, d.venue]
    );
    const [rows] = await pool.query("SELECT * FROM gallery_albums WHERE id = ?", [result.insertId]);
    res.status(201).json(mapAlbumRow(rows[0], []));
  } catch (err) {
    next(err);
  }
});

router.put("/albums/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid album ID." });
    const [existing] = await pool.query("SELECT * FROM gallery_albums WHERE id = ? LIMIT 1", [id]);
    if (!existing[0]) return res.status(404).json({ error: "Album not found." });

    const validated = validateAlbumPayload(req.body, existing[0].sort_year || 0);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const d = validated.data;

    await pool.query(
      `UPDATE gallery_albums
       SET title = ?, year_label = ?, sort_year = ?, tagline = ?, description = ?, venue = ?
       WHERE id = ?`,
      [d.title, d.yearLabel, d.sortYear, d.tagline, d.description, d.venue, id]
    );
    const [rows] = await pool.query("SELECT * FROM gallery_albums WHERE id = ?", [id]);
    res.json(mapAlbumRow(rows[0], []));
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
    if (title.length > 255 || category.length > 80 || batch.length > 40) {
      return res.status(400).json({ error: "Photo metadata exceeds maximum allowed length." });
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
      src: imagePath,
      is_featured: false
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/photos/:id/feature", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid photo ID." });
    const [rows] = await pool.query("SELECT id, is_featured FROM gallery_photos WHERE id = ? LIMIT 1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Photo not found." });

    const nextFeatured =
      typeof req.body.is_featured === "boolean"
        ? (req.body.is_featured ? 1 : 0)
        : (rows[0].is_featured ? 0 : 1);

    await pool.query("UPDATE gallery_photos SET is_featured = ? WHERE id = ?", [nextFeatured, id]);
    res.json({ ok: true, is_featured: Boolean(nextFeatured) });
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
