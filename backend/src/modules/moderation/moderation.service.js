const db = require("../../config/db");
const { createError } = require("../../utils/http");

const allowedTypes = {
  board: { table: "board", id: "board_id", title: "title", content: "content" },
  note: { table: "note", id: "note_id", title: "note_name", content: "note_content" },
  message: { table: "messages", id: "message_id", title: "'Message'", content: "content" },
};

function ensureType(type) {
  const config = allowedTypes[type];

  if (!config) {
    throw createError(400, "Invalid moderation type");
  }

  return config;
}

async function getQueue() {
  const [boards] = await db.execute(
    `
      SELECT 'board' AS type, board_id AS id, title, content, status, date_created
      FROM board
      WHERE status IN ('pending', 'closed', 'removed')
    `
  );
  const [notes] = await db.execute(
    `
      SELECT 'note' AS type, note_id AS id, note_name AS title, note_content AS content, status, date_created
      FROM note
      WHERE status IN ('pending', 'closed', 'removed')
    `
  );
  const [messages] = await db.execute(
    `
      SELECT 'message' AS type, message_id AS id, 'Message' AS title, content, status, date_created
      FROM messages
      WHERE status IN ('pending', 'closed', 'removed')
    `
  );

  return [...boards, ...notes, ...messages].sort(
    (a, b) => new Date(b.date_created).getTime() - new Date(a.date_created).getTime()
  );
}

async function updateStatus(type, id, status) {
  const config = ensureType(type);
  const [result] = await db.execute(
    `
      UPDATE ${config.table}
      SET status = ?
      WHERE ${config.id} = ?
    `,
    [status, id]
  );

  if (result.affectedRows === 0) {
    throw createError(404, "Moderation target not found");
  }
}

module.exports = {
  getQueue,
  updateStatus,
};
