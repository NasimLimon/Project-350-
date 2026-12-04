const jwt = require("jsonwebtoken");

const COOKIE_NAME = "ss_token";
const DEV_FALLBACK_SECRET = "swe-society-sust-dev-jwt-secret-2026";

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret === DEV_FALLBACK_SECRET || secret.includes("change-this")) {
      throw new Error("JWT_SECRET must be set to a strong secret in production.");
    }
    return secret;
  }
  return secret || DEV_FALLBACK_SECRET;
}

function signToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      username: admin.username,
      full_name: admin.full_name,
      role: admin.role
    },
    getSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function extractToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  return null;
}

function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    req.admin = null;
    return next();
  }
  try {
    req.admin = jwt.verify(token, getSecret());
  } catch {
    req.admin = null;
  }
  next();
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }
  try {
    req.admin = jwt.verify(token, getSecret());
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
}

module.exports = {
  COOKIE_NAME,
  getSecret,
  signToken,
  optionalAuth,
  requireAuth
};
