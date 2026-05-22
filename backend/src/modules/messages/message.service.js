const db = require("../../config/db");
const accessService = require("../access/access.service");
const { createError, toBoolean } = require("../../utils/http");

function mapMessage(row, { includePrivateIdentity = false } = {}) {
  const anonymous = Boolean(row.anonymous);

  return {
    message_id: row.message_id,
    user_id: anonymous && !includePrivateIdentity ? null : row.user_id,
    username: anonymous && !includePrivateIdentity
      ? row.anonymous_nickname || "Anonymous"
      : row.username,
    real_username: includePrivateIdentity ? row.username : undefined,
    board_id: row.board_id,
    note_id: row.note_id,
    parent_message_id: row.parent_message_id,
    anonymous,
    anonymous_nickname: row.anonymous_nickname,
    content: row.content,
    status: row.status,
    date_created: row.date_created,
    date_updated: row.date_updated,
  };
}

async function getNoteBoardId(noteId) {
  const [rows] = await db.execute("SELECT board_id FROM note WHERE note_id = ?", [noteId]);
  return rows[0] ? rows[0].board_id : null;
}

async function getMessages({ boardId, noteId }, user) {
  const targetBoardId = noteId ? await getNoteBoardId(noteId) : boardId;

  if (!targetBoardId) {
    throw createError(404, "Thread target not found");
  }

  await accessService.requireBoardView(targetBoardId, user);

  const clauses = ["m.status != 'removed'"];
  const params = [];

  if (noteId) {
    clauses.push("m.note_id = ?");
    params.push(noteId);
  } else {
    clauses.push("m.board_id = ?");
    params.push(boardId);
  }

  const [rows] = await db.execute(
    `
      SELECT
        m.message_id,
        m.user_id,
        u.username,
        m.board_id,
        m.note_id,
        m.parent_message_id,
        m.anonymous,
        m.anonymous_nickname,
        m.content,
        m.status,
        m.date_created,
        m.date_updated
      FROM messages m
      JOIN users u ON u.user_id = m.user_id
      WHERE ${clauses.join(" AND ")}
      ORDER BY COALESCE(m.parent_message_id, m.message_id), m.date_created
    `,
    params
  );

  return rows.map((row) => mapMessage(row, { includePrivateIdentity: user && user.role === "admin" }));
}

async function createMessage(data, user) {
  const noteId = data.note_id || null;
  const boardId = data.board_id || (noteId ? await getNoteBoardId(noteId) : null);

  if (!boardId) {
    throw createError(400, "Message must target a board or note");
  }

  await accessService.requireBoardView(boardId, user);

  if (data.parent_message_id) {
    const [parents] = await db.execute(
      `
        SELECT message_id
        FROM messages
        WHERE message_id = ?
          AND status != 'removed'
      `,
      [data.parent_message_id]
    );

    if (!parents[0]) {
      throw createError(404, "Parent message not found");
    }
  }

  const [result] = await db.execute(
    `
      INSERT INTO messages (
        user_id,
        board_id,
        note_id,
        parent_message_id,
        anonymous,
        anonymous_nickname,
        content,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      user.user_id,
      boardId,
      noteId,
      data.parent_message_id || null,
      toBoolean(data.anonymous),
      data.anonymous_nickname || null,
      data.content.trim(),
      data.status || "opened",
    ]
  );

  const messages = await getMessages(noteId ? { noteId } : { boardId }, user);
  return messages.find((message) => message.message_id === result.insertId);
}

async function canEditMessage(messageId, user) {
  if (!user) {
    return false;
  }

  const [rows] = await db.execute(
    `
      SELECT message_id, user_id, board_id
      FROM messages
      WHERE message_id = ?
    `,
    [messageId]
  );
  const message = rows[0];

  if (!message) {
    return false;
  }

  if (user.role === "admin" || message.user_id === user.user_id) {
    return true;
  }

  return accessService.canEditBoard(message.board_id, user);
}

async function updateMessage(messageId, data, user) {
  if (!(await canEditMessage(messageId, user))) {
    throw createError(403, "You cannot edit this message");
  }

  const updates = [];
  const params = [];

  if (data.content !== undefined) {
    updates.push("content = ?");
    params.push(data.content.trim());
  }

  if (data.status !== undefined) {
    updates.push("status = ?");
    params.push(data.status);
  }

  if (data.anonymous !== undefined) {
    updates.push("anonymous = ?");
    params.push(toBoolean(data.anonymous));
  }

  if (data.anonymous_nickname !== undefined) {
    updates.push("anonymous_nickname = ?");
    params.push(data.anonymous_nickname || null);
  }

  if (updates.length === 0) {
    return null;
  }

  params.push(messageId);
  await db.execute(
    `
      UPDATE messages
      SET ${updates.join(", ")}
      WHERE message_id = ?
    `,
    params
  );
}

async function deleteMessage(messageId, user) {
  if (!(await canEditMessage(messageId, user))) {
    throw createError(403, "You cannot delete this message");
  }

  await db.execute("UPDATE messages SET status = 'removed' WHERE message_id = ?", [messageId]);
}

module.exports = {
  createMessage,
  deleteMessage,
  getMessages,
  updateMessage,
};
