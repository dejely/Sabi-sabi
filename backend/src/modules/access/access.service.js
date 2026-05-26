const db = require("../../config/db");
const { createError } = require("../../utils/http");

function mapAccess(row) {
  return {
    access_id: row.access_id,
    board_id: row.board_id,
    user_id: row.user_id,
    username: row.username,
    email: row.email,
    role: row.role,
    date_created: row.date_created,
  };
}

async function getBoardAccess(boardId) {
  const [rows] = await db.execute(
    `
      SELECT a.access_id, a.board_id, a.user_id, u.username, u.email, a.role, a.date_created
      FROM access a
      JOIN users u ON u.user_id = a.user_id
      WHERE a.board_id = ?
      ORDER BY FIELD(a.role, 'owner', 'editor', 'viewer'), u.username
    `,
    [boardId]
  );

  return rows.map(mapAccess);
}

async function getAccessById(accessId) {
  const [rows] = await db.execute(
    `
      SELECT access_id, board_id, user_id, role
      FROM access
      WHERE access_id = ?
    `,
    [accessId]
  );

  return rows[0] || null;
}

async function getBoardRole(boardId, userId) {
  if (!userId) {
    return null;
  }

  const [rows] = await db.execute(
    `
      SELECT a.role
      FROM access a
      WHERE a.board_id = ? AND a.user_id = ?
    `,
    [boardId, userId]
  );

  return rows[0] ? rows[0].role : null;
}

async function getBoardForAccess(boardId) {
  const [rows] = await db.execute(
    `
      SELECT board_id, user_id, visibility, status
      FROM board
      WHERE board_id = ?
    `,
    [boardId]
  );

  return rows[0] || null;
}

async function canViewBoard(boardId, user) {
  const board = await getBoardForAccess(boardId);

  if (!board || board.status === "removed") {
    return false;
  }

  if (board.visibility === "public" && board.status === "opened") {
    return true;
  }

  if (!user) {
    return false;
  }

  if (user.role === "admin" || board.user_id === user.user_id) {
    return true;
  }

  return Boolean(await getBoardRole(boardId, user.user_id));
}

async function canEditBoard(boardId, user) {
  if (!user) {
    return false;
  }

  const board = await getBoardForAccess(boardId);

  if (!board || board.status === "removed") {
    return false;
  }

  if (user.role === "admin" || board.user_id === user.user_id) {
    return true;
  }

  const role = await getBoardRole(boardId, user.user_id);
  return role === "owner" || role === "editor";
}

async function canManageBoard(boardId, user) {
  if (!user) {
    return false;
  }

  const board = await getBoardForAccess(boardId);

  if (!board) {
    return false;
  }

  if (user.role === "admin" || board.user_id === user.user_id) {
    return true;
  }

  return (await getBoardRole(boardId, user.user_id)) === "owner";
}

async function requireBoardView(boardId, user) {
  if (!(await canViewBoard(boardId, user))) {
    throw createError(404, "Board not found");
  }
}

async function requireBoardEdit(boardId, user) {
  if (!(await canEditBoard(boardId, user))) {
    throw createError(403, "You cannot edit this board");
  }
}

async function requireBoardManage(boardId, user) {
  if (!(await canManageBoard(boardId, user))) {
    throw createError(403, "You cannot manage this board");
  }
}

async function grantAccess(boardId, { user_id, role }) {
  await db.execute(
    `
      INSERT INTO access (board_id, user_id, role)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE role = VALUES(role)
    `,
    [boardId, user_id, role || "viewer"]
  );

  return getBoardAccess(boardId);
}

async function updateAccess(accessId, { role }) {
  const [result] = await db.execute(
    `
      UPDATE access
      SET role = ?
      WHERE access_id = ?
    `,
    [role, accessId]
  );

  if (result.affectedRows === 0) {
    throw createError(404, "Access entry not found");
  }

  const [rows] = await db.execute(
    `
      SELECT board_id
      FROM access
      WHERE access_id = ?
    `,
    [accessId]
  );

  return getBoardAccess(rows[0].board_id);
}

async function removeAccess(accessId) {
  const [result] = await db.execute(
    `
      DELETE FROM access
      WHERE access_id = ?
    `,
    [accessId]
  );

  if (result.affectedRows === 0) {
    throw createError(404, "Access entry not found");
  }
}

module.exports = {
  canEditBoard,
  canManageBoard,
  canViewBoard,
  getAccessById,
  getBoardAccess,
  grantAccess,
  removeAccess,
  requireBoardEdit,
  requireBoardManage,
  requireBoardView,
  updateAccess,
};
