import { userService } from "../services/userService.js";
import { boardUrl, escapeHtml, formatDate, noteUrl } from "../utils/html.js";
import { canEditBoard, canManageBoard } from "../utils/permissions.js";

function boardActions(board, user) {
  const canEdit = canEditBoard(board, user);
  const canManage = canManageBoard(board, user);

  return `
    <div class="moderation-actions">
      <a class="small-action as-link" href="${boardUrl(board.board_id)}">View</a>
      ${canEdit ? `<a class="small-action as-link" href="${boardUrl(board.board_id)}">Edit</a>` : ""}
      ${canManage ? `<a class="small-action as-link" href="${boardUrl(board.board_id)}">Access</a>` : ""}
    </div>
  `;
}

export const DashboardPage = {
  async render(context) {
    if (!context.user) {
      return `<section class="auth-card"><h1>Dashboard</h1><p>Login to see your boards and notes.</p><a class="primary-button as-link" href="#/login">Login</a></section>`;
    }

    try {
      const dashboard = await userService.getDashboard();
      return `
        <header class="topbar">
          <div class="title-group">
            <h1>Dashboard</h1>
            <p>Your boards, access roles, and notes.</p>
          </div>
        </header>
        <div class="two-column">
          <section class="panel">
            <div class="panel-header"><h2>My boards</h2></div>
            <div class="board-list">
              ${dashboard.boards.map((board) => `
                <article class="moderation-item">
                  <strong>${escapeHtml(board.title)}</strong>
                  <p>${escapeHtml(board.content || "")}</p>
                  <p>${escapeHtml(board.visibility)} - ${escapeHtml(board.status)} - ${escapeHtml(board.current_user_role || "owner")} - ${formatDate(board.date_created)}</p>
                  ${boardActions(board, context.user)}
                </article>
              `).join("") || `<div class="notice">No boards yet.</div>`}
            </div>
          </section>
          <section class="panel">
            <div class="panel-header"><h2>My notes</h2></div>
            <div class="board-list">
              ${dashboard.notes.map((note) => `
                <article class="moderation-item">
                  <strong>${escapeHtml(note.note_name)}</strong>
                  <p>${escapeHtml(note.note_content)}</p>
                  <p>${escapeHtml(note.board_title || "Board")} - ${formatDate(note.date_created)}</p>
                  <div class="moderation-actions">
                    <a class="small-action as-link" href="${noteUrl(note)}">View context</a>
                  </div>
                </article>
              `).join("") || `<div class="notice">No notes yet.</div>`}
            </div>
          </section>
        </div>
      `;
    } catch (error) {
      return `<div class="notice is-error">${escapeHtml(error.message)}</div>`;
    }
  },
};
