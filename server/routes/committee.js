const express = require("express");
const { pool } = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { uploadCommittee, removeUploadedFile } = require("../middleware/upload");
const {
  createUploadedImagePath,
  saveMediaAsset,
  deleteUploadedMediaAsset
} = require("../db/media");
const { parsePositiveId, isValidEmail } = require("../utils/validate");

const router = express.Router();

function validateCommitteePayload(body, fallbackTerm = "6th Executive Committee") {
  const term = String(body.term || fallbackTerm).trim();
  const name = String(body.name || "").trim();
  const role = String(body.role || "").trim();
  const note = String(body.note || "").trim();
  const email = String(body.email || "").trim();

  if (!name || !role) return { error: "Member name and role are required." };
  if (term.length > 100 || name.length > 180 || role.length > 120 || note.length > 180) {
    return { error: "One or more fields exceed maximum allowed length." };
  }
  if (email && !isValidEmail(email)) {
    return { error: "Please enter a valid email address." };
  }
  return { data: { term, name, role, note, email } };
}

function mapRow(m) {
  return {
    id: String(m.id),
    term: m.term,
    name: m.name,
    role: m.role,
    note: m.note || "",
    email: m.email || "",
    photo: m.photo_path || ""
  };
}

router.get("/", async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM committee_members ORDER BY sort_order ASC, id ASC"
    );
    res.json(rows.map(mapRow));
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, uploadCommittee.single("photo"), async (req, res, next) => {
  try {
    const validated = validateCommitteePayload(req.body);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const { term, name, role, note, email } = validated.data;

    const photo = req.file ? createUploadedImagePath("committee", req.file.mimetype) : "";
    const conn = await pool.getConnection();
    let result;
    try {
      await conn.beginTransaction();
      if (req.file) {
        await saveMediaAsset(conn, photo, req.file.mimetype, req.file.buffer);
      }
      [result] = await conn.query(
        `INSERT INTO committee_members (term, name, role, note, email, photo_path, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, 999)`,
        [term, name, role, note, email, photo]
      );
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    const [rows] = await pool.query("SELECT * FROM committee_members WHERE id = ?", [result.insertId]);
    res.status(201).json(mapRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, uploadCommittee.single("photo"), async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid committee member ID." });
    const [existing] = await pool.query("SELECT * FROM committee_members WHERE id = ? LIMIT 1", [id]);
    if (!existing[0]) {
      return res.status(404).json({ error: "Committee member not found." });
    }

    const validated = validateCommitteePayload(req.body, existing[0].term);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const { term, name, role, note, email } = validated.data;

    const shouldRemovePhoto = !req.file && req.body.removePhoto === "true";
    let photo = existing[0].photo_path;
    if (req.file) {
      photo = createUploadedImagePath("committee", req.file.mimetype);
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
        `UPDATE committee_members
         SET term = ?, name = ?, role = ?, note = ?, email = ?, photo_path = ?
         WHERE id = ?`,
        [term, name, role, note, email, photo, id]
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

    const [rows] = await pool.query("SELECT * FROM committee_members WHERE id = ?", [id]);
    res.json(mapRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid committee member ID." });
    const [rows] = await pool.query("SELECT * FROM committee_members WHERE id = ? LIMIT 1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Committee member not found." });

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query("DELETE FROM committee_members WHERE id = ?", [id]);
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
