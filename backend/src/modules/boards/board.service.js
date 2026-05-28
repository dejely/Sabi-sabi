const db = require("../../config/db");
const accessService = require("../access/access.service");
const { createError, parseTags } = require("../../utils/http");

function mapBoard(row) {
  return {
    board_id: row.board_id,
    user_id: row.user_id,
    username: row.username,
    title: row.title,
    content: row.content,
    visibility: row.visibility,
    status: row.status,
    date_created: row.date_created,
    date_updated: row.date_updated,
    current_user_role: row.current_user_role || null,
    tags: row.tags ? row.tags.split(",").filter(Boolean) : [],
    note_count: Number(row.note_count || 0),
    message_count: Number(row.message_count || 0),
  };
}

async function attachTags(boardId, tags = []) {
  const normalized = parseTags(tags);

  if (normalized.length === 0) {
    return;
  }

  for (const tagName of normalized) {
    const [tagResult] = await db.execute(
      `
        INSERT INTO tag (tag_name)
        VALUES (?)
        ON DUPLICATE KEY UPDATE tag_name = VALUES(tag_name)
      `,
      [tagName]
    );

    const [rows] = await db.execute(
      `
        SELECT tag_id
        FROM tag
        WHERE tag_name = ?
      `,
      [tagName]
    );

    await db.execute(
      `
        INSERT IGNORE INTO board_tag (board_id, tag_id)
        VALUES (?, ?)
      `,
      [boardId, tagResult.insertId || rows[0].tag_id]
    );
  }
}

async function queryBoards(whereClause, params = [], options = {}) {
  const currentUserId = options.currentUserId || null;
  const [rows] = await db.execute(
    `
      SELECT
        b.board_id,
        b.user_id,
        u.username,
        b.title,
        b.content,
        b.visibility,
        b.status,
        b.date_created,
        b.date_updated,
        current_access.role AS current_user_role,
        GROUP_CONCAT(DISTINCT t.tag_name ORDER BY t.tag_name SEPARATOR ',') AS tags,
        COUNT(DISTINCT n.note_id) AS note_count,
        COUNT(DISTINCT m.message_id) AS message_count
      FROM board b
      JOIN users u ON u.user_id = b.user_id
      LEFT JOIN access current_access
        ON current_access.board_id = b.board_id
        AND current_access.user_id = ?
      LEFT JOIN board_tag bt ON bt.board_id = b.board_id
      LEFT JOIN tag t ON t.tag_id = bt.tag_id
      LEFT JOIN note n ON n.board_id = b.board_id AND n.status != 'removed'
      LEFT JOIN messages m ON m.board_id = b.board_id AND m.status != 'removed'
      ${whereClause}
      GROUP BY
        b.board_id,
        b.user_id,
        u.username,
        b.title,
        b.content,
        b.visibility,
        b.status,
        b.date_created,
        b.date_updated,
        current_access.role
      ORDER BY b.date_created DESC
    `,
    [currentUserId, ...params]
  );

  return rows.map(mapBoard);
}

async function getPublicBoards(user) {
  return queryBoards("WHERE b.visibility = 'public' AND b.status = 'opened'", [], {
    currentUserId: user?.user_id,
  });
}

async function getBoardById(boardId, user) {
  await accessService.requireBoardView(boardId, user);
  const boards = await queryBoards("WHERE b.board_id = ?", [boardId], {
    currentUserId: user?.user_id,
  });
  return boards[0] || null;
}

async function getUserBoards(userId) {
  return queryBoards(
    `
      WHERE b.user_id = ?
        OR b.board_id IN (
          SELECT board_id
          FROM access
          WHERE user_id = ?
        )
    `,
    [userId, userId],
    { currentUserId: userId }
  );
}

async function createBoard(boardData, user) {
  const {
    title,
    content = null,
    visibility = "public",
    status = "opened",
    tags = [],
  } = boardData;

  const [result] = await db.execute(
    `
      INSERT INTO board (user_id, title, content, visibility, status)
      VALUES (?, ?, ?, ?, ?)
    `,
    [user.user_id, title.trim(), content || null, visibility, status]
  );

  await db.execute(
    `
      INSERT INTO access (board_id, user_id, role)
      VALUES (?, ?, 'owner')
    `,
    [result.insertId, user.user_id]
  );

  await attachTags(result.insertId, tags);

  return getBoardById(result.insertId, user);
}

async function updateBoard(boardId, boardData, user) {
  await accessService.requireBoardEdit(boardId, user);

  const {
    title,
    content,
    visibility,
    status,
    tags,
  } = boardData;

  const updates = [];
  const params = [];

  if (title !== undefined) {
    updates.push("title = ?");
    params.push(title.trim());
  }

  if (content !== undefined) {
    updates.push("content = ?");
    params.push(content || null);
  }

  if (visibility !== undefined) {
    updates.push("visibility = ?");
    params.push(visibility);
  }

  if (status !== undefined) {
    updates.push("status = ?");
    params.push(status);
  }

  if (updates.length > 0) {
    params.push(boardId);
    const [result] = await db.execute(
      `
        UPDATE board
        SET ${updates.join(", ")}
        WHERE board_id = ?
      `,
      params
    );

    if (result.affectedRows === 0) {
      throw createError(404, "Board not found");
    }
  }

  if (tags !== undefined) {
    await db.execute("DELETE FROM board_tag WHERE board_id = ?", [boardId]);
    await attachTags(boardId, tags);
  }

  return getBoardById(boardId, user);
}

async function deleteBoard(boardId, user) {
  await accessService.requireBoardManage(boardId, user);
  const [result] = await db.execute(
    `
      UPDATE board
      SET status = 'removed'
      WHERE board_id = ?
    `,
    [boardId]
  );

  if (result.affectedRows === 0) {
    throw createError(404, "Board not found");
  }
}

module.exports = {
  attachTags,
  createBoard,
  deleteBoard,
  getBoardById,
  getPublicBoards,
  getUserBoards,
  updateBoard,
};
