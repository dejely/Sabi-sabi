const bcrypt = require("bcryptjs");

const db = require("../../config/db");
const { createError } = require("../../utils/http");

function publicUser(row) {
  if (!row) {
    return null;
  }

  return {
    user_id: row.user_id,
    username: row.username,
    email: row.email,
    role: row.role,
    date_created: row.date_created,
  };
}

async function findByEmail(email) {
  const [rows] = await db.execute(
    `
      SELECT user_id, username, email, password_hash, role, date_created
      FROM users
      WHERE email = ?
    `,
    [email]
  );

  return rows[0] || null;
}

async function findById(userId) {
  const [rows] = await db.execute(
    `
      SELECT user_id, username, email, role, date_created
      FROM users
      WHERE user_id = ?
    `,
    [userId]
  );

  return publicUser(rows[0]);
}

async function register({ username, email, password }) {
  const existing = await findByEmail(email);

  if (existing) {
    throw createError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await db.execute(
    `
      INSERT INTO users (username, email, password_hash)
      VALUES (?, ?, ?)
    `,
    [username.trim(), email.trim().toLowerCase(), passwordHash]
  );

  return findById(result.insertId);
}

async function login({ email, password }) {
  const user = await findByEmail(email.trim().toLowerCase());

  if (!user) {
    throw createError(401, "Invalid email or password");
  }

  const matches = await bcrypt.compare(password, user.password_hash);

  if (!matches) {
    throw createError(401, "Invalid email or password");
  }

  return publicUser(user);
}

module.exports = {
  findById,
  login,
  publicUser,
  register,
};
