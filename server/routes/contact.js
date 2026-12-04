const express = require("express");
const { pool } = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");
const { parsePositiveId, isValidEmail } = require("../utils/validate");

const router = express.Router();
const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many messages submitted. Please wait a few minutes before trying again."
});

router.post("/", contactLimiter, async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim();
    const subject = String(req.body.subject || "").trim();
    const message = String(req.body.message || "").trim();

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email, and message are required." });
    }
    if (name.length > 150 || subject.length > 255 || message.length > 5000) {
      return res.status(400).json({ error: "One or more fields exceed maximum allowed length." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    const [result] = await pool.query(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name, email, subject, message]
    );
    res.status(201).json({ id: String(result.insertId), ok: true });
  } catch (err) {
    next(err);
  }
});

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM contact_messages ORDER BY is_read ASC, created_at DESC, id DESC"
    );
    res.json(
      rows.map((r) => ({
        id: String(r.id),
        name: r.name,
        email: r.email,
        subject: r.subject || "",
        message: r.message,
        is_read: Boolean(r.is_read),
        created_at: r.created_at
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/read", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid message ID." });
    const isRead = req.body.is_read === false ? 0 : 1;
    const [result] = await pool.query(
      "UPDATE contact_messages SET is_read = ? WHERE id = ?",
      [isRead, id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: "Message not found." });
    res.json({ ok: true, is_read: Boolean(isRead) });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid message ID." });
    const [result] = await pool.query("DELETE FROM contact_messages WHERE id = ?", [id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Message not found." });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
