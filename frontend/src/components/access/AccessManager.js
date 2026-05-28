import { canManageBoard } from "../../utils/permissions.js";
import { escapeHtml, formatDate } from "../../utils/html.js";

export function AccessManager({ board, user, access = [], error = "" } = {}) {
  if (!canManageBoard(board, user)) {
    return "";
  }

  return `
    <section class="panel">
      <div class="panel-header">
        <h2>Access</h2>
        <p>Manage who can view, edit, or own this board.</p>
      </div>
      ${error ? `<div class="notice is-error">${escapeHtml(error)}</div>` : ""}
      <form class="compose-card" data-access-grant-form>
        <label>User ID<input name="user_id" type="number" min="1" required /></label>
        <label>Role
          <select name="role">
            <option value="viewer">viewer</option>
            <option value="editor">editor</option>
            <option value="owner">owner</option>
          </select>
        </label>
        <button class="primary-button" type="submit">Grant access</button>
      </form>
      <div class="access-list">
        ${access.map((entry) => `
          <article class="moderation-item">
            <strong>${escapeHtml(entry.username)} <span>${escapeHtml(entry.email || "")}</span></strong>
            <p>User #${escapeHtml(entry.user_id)} - added ${formatDate(entry.date_created)}</p>
            <form class="inline-row" data-access-update-form="${entry.access_id}">
              <select name="role">
                ${["viewer", "editor", "owner"].map((role) => `
                  <option value="${role}" ${role === entry.role ? "selected" : ""}>${role}</option>
                `).join("")}
              </select>
              <button class="small-action" type="submit">Update</button>
              <button class="small-action danger-action" type="button" data-access-remove-id="${entry.access_id}">Remove</button>
            </form>
          </article>
        `).join("") || `<div class="notice">Only the owner is listed right now.</div>`}
      </div>
    </section>
  `;
}
