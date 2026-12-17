import { TagChip } from "./TagSelector.js";
import { boardUrl, escapeHtml, formatDate } from "../../utils/html.js";

export function BoardCard(board, selectedId) {
  const tags = (board.tags || [])
    .map((tag) => TagChip(tag))
    .join("");

  return `
    <article class="board-card ${Number(selectedId) === Number(board.board_id) ? "is-selected" : ""}">
      <a class="board-card-link" href="${boardUrl(board.board_id)}" data-board-id="${board.board_id}">
        <strong>${escapeHtml(board.title)}</strong>
        <p>${escapeHtml(board.content || "No description yet.")}</p>
        <span class="board-meta">${escapeHtml(board.visibility)} · ${escapeHtml(board.status)} · ${formatDate(board.date_created)}</span>
      </a>
      <div class="note-footer">${tags}</div>
    </article>
  `;
}
