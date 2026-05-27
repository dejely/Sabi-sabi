const jwt = require("jsonwebtoken");

const db = require("../config/db");
const { createError } = require("../utils/http");

const JWT_SECRET = process.env.JWT_SECRET || "dev-only-sabi-sabi-secret";

function getBearerToken(req) {
  const header = req.headers.authorization || "";

  if (!header.startsWith("Bearer ")) {
    return null;
  }

  return header.slice("Bearer ".length).trim();
}

async function optionalAuth(req, res, next) { /* checks for tokens, if !tokens just continue*/
  const token = getBearerToken(req);

  if (!token) {
    next();
    return;
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const [rows] = await db.execute(
      `
        SELECT user_id, username, email, role, date_created
        FROM users
        WHERE user_id = ?
      `,
      [payload.sub]
    );

    req.user = rows[0] || null;
    next();
  } catch (error) {
    next(createError(401, "Invalid or expired token"));
  }
}

function requireAuth(req, res, next) {
  if (req.user) {
    next();
    return;
  }

  next(createError(401, "Authentication required"));
}

function requireAdmin(req, res, next) {
  if (req.user && req.user.role === "admin") {
    next();
    return;
  }

  next(createError(403, "Admin permission required"));
}

function signToken(user) {
  return jwt.sign(
    {
      role: user.role,
      username: user.username,
    },
    JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      subject: String(user.user_id),
    }
  );
}

module.exports = {
  optionalAuth,
  requireAdmin,
  requireAuth,
  signToken,
};
