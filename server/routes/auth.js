const express = require("express");
const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");
const { COOKIE_NAME, signToken, requireAuth } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many login attempts. Please wait 15 minutes and try again."
});

function cookieOptions(req) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true" || (process.env.NODE_ENV === "production" && Boolean(req.secure)),
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

router.post("/login", loginLimiter, async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const [rows] = await pool.query(
      "SELECT id, username, password_hash, full_name, role FROM admins WHERE username = ? LIMIT 1",
      [username]
    );
    const admin = rows[0];
    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const token = signToken(admin);
    res.cookie(COOKIE_NAME, token, cookieOptions(req));

    res.json({
      user: {
        id: admin.id,
        username: admin.username,
        full_name: admin.full_name,
        role: admin.role
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true" || (process.env.NODE_ENV === "production" && Boolean(req.secure))
  });
  res.json({ ok: true });
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, username, full_name, role FROM admins WHERE id = ? LIMIT 1",
      [req.admin.id]
    );
    const admin = rows[0];
    if (!admin) {
      return res.status(401).json({ error: "Session is no longer valid." });
    }
    res.json({ user: admin });
  } catch (err) {
    next(err);
  }
});

router.post("/change-password", requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    if (!currentPassword || newPassword.length < 6 || newPassword.length > 128) {
      return res.status(400).json({ error: "Current password and a new password (6–128 chars) are required." });
    }

    const [rows] = await pool.query("SELECT id, password_hash FROM admins WHERE id = ? LIMIT 1", [req.admin.id]);
    const admin = rows[0];
    if (!admin || !(await bcrypt.compare(currentPassword, admin.password_hash))) {
      return res.status(400).json({ error: "Current password is incorrect." });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE admins SET password_hash = ? WHERE id = ?", [hash, admin.id]);
    res.json({ ok: true, message: "Password updated successfully." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
