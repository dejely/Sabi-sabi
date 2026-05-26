const db = require("../../config/db");
const accessService = require("../access/access.service");
const { createError, toBoolean } = require("../../utils/http");

function mapNote(row, { includePrivateIdentity = false } = {}) {
  const anonymous = Boolean(row.anonymous);
  const publicAuthor = anonymous && !includePrivateIdentity
    ? row.anonymous_nickname || "Anonymous"
    : row.username;

  return {
    note_id: row.note_id,
    board_id: row.board_id,
    board_title: row.board_title,
    user_id: anonymous && !includePrivateIdentity ? null : row.user_id,
    username: publicAuthor,
    real_username: includePrivateIdentity ? row.username : undefined,
    note_name: row.note_name,
    note_content: row.note_content,
    anonymous,
    anonymous_nickname: row.anonymous_nickname,
    visibility: row.visibility,
    status: row.status,
    date_created: row.date_created,
    date_updated: row.date_updated,
  };
}

async function queryNotes(whereClause, params = [], options = {}) {
  const [rows] = await db.execute(
    `
      SELECT
        n.note_id,
        n.board_id,
        b.title AS board_title,
        n.user_id,
        u.username,
        n.note_name,
        n.note_content,
        n.anonymous,
        n.anonymous_nickname,
        n.visibility,
        n.status,
        n.date_created,
        n.date_updated
      FROM note n
      JOIN users u ON u.user_id = n.user_id
      JOIN board b ON b.board_id = n.board_id
      ${whereClause}
      ORDER BY n.date_created DESC
    `,
    params
  );

  return rows.map((row) => mapNote(row, options));
}

async function getPublicNotes() {
  return queryNotes(
    `
      WHERE n.visibility = 'public'
        AND n.status = 'opened'
        AND b.visibility = 'public'
        AND b.status = 'opened'
    `
  );
}

async function getBoardNotes(boardId, user) {
  await accessService.requireBoardView(boardId, user);
  return queryNotes(
    `
      WHERE n.board_id = ?
        AND n.status != 'removed'
    `,
    [boardId],
    { includePrivateIdentity: user && user.role === "admin" }
  );
}

async function getNoteById(noteId, user) {
  const notes = await queryNotes("WHERE n.note_id = ?", [noteId], {
    includePrivateIdentity: user && user.role === "admin",
  });
  const note = notes[0];

  if (!note) {
    throw createError(404, "Note not found");
  }

  await accessService.requireBoardView(note.board_id, user);
  return note;
}

async function createNote(boardId, noteData, user) {
  await accessService.requireBoardView(boardId, user);

  const {
    note_name,
    note_content,
    visibility = "public",
    status = "opened",
    anonymous = false,
    anonymous_nickname = null,
  } = noteData;

  const [result] = await db.execute(
    `
      INSERT INTO note (
        user_id,
        board_id,
        note_name,
        note_content,
        visibility,
        status,
        anonymous,
        anonymous_nickname
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      user.user_id,
      boardId,
      note_name.trim(),
      note_content.trim(),
      visibility,
      status,
      toBoolean(anonymous),
      anonymous_nickname || null,
    ]
  );

  return getNoteById(result.insertId, user);
}

async function canEditNote(noteId, user) {
  if (!user) {
    return false;
  }

  const [rows] = await db.execute(
    `
      SELECT note_id, user_id, board_id
      FROM note
      WHERE note_id = ?
    `,
    [noteId]
  );
  const note = rows[0];

  if (!note) {
    return false;
  }

  if (user.role === "admin" || note.user_id === user.user_id) {
    return true;
  }

  return accessService.canEditBoard(note.board_id, user);
}

async function updateNote(noteId, noteData, user) {
  if (!(await canEditNote(noteId, user))) {
    throw createError(403, "You cannot edit this note");
  }

  const updates = [];
  const params = [];

  ["note_name", "note_content", "visibility", "status"].forEach((field) => {
    if (noteData[field] !== undefined) {
      updates.push(`${field} = ?`);
      params.push(typeof noteData[field] === "string" ? noteData[field].trim() : noteData[field]);
    }
  });

  if (noteData.anonymous !== undefined) {
    updates.push("anonymous = ?");
    params.push(toBoolean(noteData.anonymous));
  }

  if (noteData.anonymous_nickname !== undefined) {
    updates.push("anonymous_nickname = ?");
    params.push(noteData.anonymous_nickname || null);
  }

  if (updates.length === 0) {
    return getNoteById(noteId, user);
  }

  params.push(noteId);
  await db.execute(
    `
      UPDATE note
      SET ${updates.join(", ")}
      WHERE note_id = ?
    `,
    params
  );

  return getNoteById(noteId, user);
}

async function deleteNote(noteId, user) {
  if (!(await canEditNote(noteId, user))) {
    throw createError(403, "You cannot delete this note");
  }

  await db.execute(
    `
      UPDATE note
      SET status = 'removed'
      WHERE note_id = ?
    `,
    [noteId]
  );
}

async function getUserNotes(userId) {
  return queryNotes("WHERE n.user_id = ? AND n.status != 'removed'", [userId], {
    includePrivateIdentity: true,
  });
}

module.exports = {
  createNote,
  deleteNote,
  getBoardNotes,
  getNoteById,
  getPublicNotes,
  getUserNotes,
  updateNote,
};
