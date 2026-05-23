const db = require("../../config/db");
const boardService = require("../boards/board.service");
const accessService = require("../access/access.service");
const { normalizeTag, parseTags } = require("../../utils/http");

async function getTags() {
  const [rows] = await db.execute(
    `
      SELECT t.tag_id, t.tag_name, COUNT(bt.board_id) AS board_count
      FROM tag t
      LEFT JOIN board_tag bt ON bt.tag_id = t.tag_id
      GROUP BY t.tag_id, t.tag_name
      ORDER BY t.tag_name
    `
  );

  return rows.map((row) => ({
    tag_id: row.tag_id,
    tag_name: row.tag_name,
    board_count: Number(row.board_count || 0),
  }));
}

async function createTag(tagData) {
  const tagName = normalizeTag(tagData.tag_name);

  const [result] = await db.execute(
    `
      INSERT INTO tag (tag_name)
      VALUES (?)
      ON DUPLICATE KEY UPDATE tag_name = VALUES(tag_name)
    `,
    [tagName]
  );

  const [rows] = await db.execute("SELECT tag_id, tag_name FROM tag WHERE tag_name = ?", [tagName]);
  return rows[0] || { tag_id: result.insertId, tag_name: tagName };
}

async function attachTags(boardId, tags, user) {
  await accessService.requireBoardManage(boardId, user);
  await db.execute("DELETE FROM board_tag WHERE board_id = ?", [boardId]);
  await boardService.attachTags(boardId, parseTags(tags));
  return getTags();
}

module.exports = {
  attachTags,
  createTag,
  getTags,
};
