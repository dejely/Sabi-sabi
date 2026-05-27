import { escapeHtml, formatDate } from "../../utils/html.js";

export function BoardCard(board, selectedId) {
  const tags = (board.tags || [])
    .map((tag) => `<span class="note-tag">#${escapeHtml(tag)}</span>`)
    .join("");

  return `
    <button class="board-card ${Number(selectedId) === Number(board.board_id) ? "is-selected" : ""}" type="button" data-board-id="${board.board_id}">
      <strong>${escapeHtml(board.title)}</strong>
      <p>${escapeHtml(board.content || "No description yet.")}</p>
      <div class="note-footer">${tags}</div>
      <span>${escapeHtml(board.visibility)} - ${escapeHtml(board.status)} - ${formatDate(board.date_created)}</span>
    </button>
  `;
}
