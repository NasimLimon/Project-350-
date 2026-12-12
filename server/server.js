const fs = require("fs");
const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const multer = require("multer");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { pool } = require("./config/db");
const { getSecret } = require("./middleware/auth");
const authRoutes = require("./routes/auth");
const homeRoutes = require("./routes/home");
const contentRoutes = require("./routes/content");
const resourceRoutes = require("./routes/resources");
const galleryRoutes = require("./routes/gallery");
const achievementRoutes = require("./routes/achievements");
const committeeRoutes = require("./routes/committee");
const contactRoutes = require("./routes/contact");
const { imageMimeType } = require("./db/media");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const UPLOADS_RESOURCES_DIR = path.join(__dirname, "../uploads/resources");
fs.mkdirSync(UPLOADS_RESOURCES_DIR, { recursive: true });

// Validate JWT secret early when running in production
getSecret();

function parseTrustProxy(raw) {
  if (raw === undefined || raw === "") return 1;
  const val = String(raw).trim().toLowerCase();
  if (val === "false" || val === "0") return false;
  if (val === "true") return true;
  const num = Number(raw);
  return Number.isFinite(num) ? num : String(raw).trim();
}

const trustProxyValue = parseTrustProxy(process.env.TRUST_PROXY);
if (trustProxyValue !== false) {
  app.set("trust proxy", trustProxyValue);
}

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : process.env.NODE_ENV !== "production",
    credentials: true
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/admin", (_req, res) => {
  res.redirect("/admin-login.html");
});

for (const page of ["achievements", "gallery", "resources", "committee", "contact", "jobs", "events", "notices"]) {
  app.get(`/${page}`, (_req, res) => {
    res.sendFile(path.join(__dirname, `../public/${page}.html`));
  });
}

app.get(/^\/(images|uploads)\/(.+)$/, async (req, res, next) => {
  const subPath = String(req.params[1] || "").replace(/\\/g, "/");
  if (subPath.includes("..")) return res.status(400).json({ error: "Invalid asset path." });
  if (req.params[0] === "uploads" && (subPath === "resources" || subPath.startsWith("resources/"))) {
    return next();
  }
  const assetPath = `${req.params[0]}/${subPath}`;
  const isImage = req.params[0] === "images" || Boolean(imageMimeType(assetPath));
  if (!isImage) return next();

  try {
    const [rows] = await pool.query(
      "SELECT mime_type, content FROM media_assets WHERE asset_path = ? LIMIT 1",
      [assetPath]
    );
    if (!rows[0]) return next();
    res.set("Cache-Control", "public, max-age=86400");
    res.type(rows[0].mime_type).send(rows[0].content);
  } catch (err) {
    next(err);
  }
});

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch (err) {
    const payload = { ok: false, database: "disconnected" };
    if (process.env.NODE_ENV !== "production") payload.error = err.message;
    res.status(503).json(payload);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/home", homeRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/achievements", achievementRoutes);
app.use("/api/committee", committeeRoutes);
app.use("/api/contact", contactRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

app.use("/uploads/resources", (_req, res) => {
  res.status(403).json({ error: "Direct access is disabled. Use /api/resources/:id/download." });
});
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use(express.static(path.join(__dirname, "../public")));

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  if (err && err.message && /Only JPG|Executable files|Unsupported image/.test(err.message)) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  const status = err.status || 500;
  const message =
    status >= 500 && process.env.NODE_ENV === "production"
      ? "Internal server error."
      : err.message || "Internal server error.";
  res.status(status).json({ error: message });
});

if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`Software Society server running at http://localhost:${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      pool.end().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

module.exports = app;
