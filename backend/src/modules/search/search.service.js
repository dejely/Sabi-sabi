const db = require("../../config/db");

function likeParam(value) {
  return `%${String(value || "").trim()}%`;
}

function mapSearchRow(row) {
  return {
    type: row.type,
    id: row.id,
    title: row.title,
    content: row.content,
    board_id: row.board_id,
    board_title: row.board_title,
    tag_name: row.tag_name,
    date_created: row.date_created,
  };
}

async function search({ q = "", tag = "", sort = "recent", date = "" }) {
  const query = likeParam(q);
  const tagFilter = String(tag || "").trim();
  const dateFilter = String(date || "").trim();
  const order = sort === "oldest" ? "ASC" : "DESC";
  const params = [];
  const dateClause = dateFilter ? "AND DATE(source_date) = ?" : "";

  const sql = `
    SELECT *
    FROM (
      SELECT
        'board' AS type,
        b.board_id AS id,
        b.title,
        b.content,
        b.board_id,
        b.title AS board_title,
        GROUP_CONCAT(DISTINCT t.tag_name ORDER BY t.tag_name SEPARATOR ',') AS tag_name,
        b.date_created AS source_date,
        b.date_created
      FROM board b
      LEFT JOIN board_tag bt ON bt.board_id = b.board_id
      LEFT JOIN tag t ON t.tag_id = bt.tag_id
      WHERE b.visibility = 'public'
        AND b.status = 'opened'
        AND (? = '' OR b.title LIKE ? OR b.content LIKE ? OR t.tag_name LIKE ?)
        AND (? = '' OR t.tag_name = ?)
      GROUP BY b.board_id, b.title, b.content, b.date_created

      UNION ALL

      SELECT
        'note' AS type,
        n.note_id AS id,
        n.note_name AS title,
        n.note_content AS content,
        n.board_id,
        b.title AS board_title,
        NULL AS tag_name,
        n.date_created AS source_date,
        n.date_created
      FROM note n
      JOIN board b ON b.board_id = n.board_id
      WHERE n.visibility = 'public'
        AND n.status = 'opened'
        AND b.visibility = 'public'
        AND b.status = 'opened'
        AND (? = '' OR n.note_name LIKE ? OR n.note_content LIKE ?)

      UNION ALL

      SELECT
        'message' AS type,
        m.message_id AS id,
        'Message' AS title,
        m.content,
        m.board_id,
        b.title AS board_title,
        NULL AS tag_name,
        m.date_created AS source_date,
        m.date_created
      FROM messages m
      JOIN board b ON b.board_id = m.board_id
      WHERE m.status = 'opened'
        AND b.visibility = 'public'
        AND b.status = 'opened'
        AND (? = '' OR m.content LIKE ?)
    ) results
    WHERE 1 = 1
      ${dateClause}
    ORDER BY source_date ${order}
    LIMIT 100
  `;

  params.push(q, query, query, query, tagFilter, tagFilter);
  params.push(q, query, query);
  params.push(q, query);

  if (dateFilter) {
    params.push(dateFilter);
  }

  const [rows] = await db.execute(sql, params);
  return rows.map(mapSearchRow);
}

module.exports = {
  search,
};
