import { canEditMessage } from "../../utils/permissions.js";
import { escapeHtml, formatDate } from "../../utils/html.js";

export function MessageItem(message, { user = null, board = null } = {}) {
  const editable = canEditMessage(message, user, board);

  return `
    <article class="comment ${message.parent_message_id ? "is-reply" : ""}" data-message-item="${message.message_id}">
      <strong>${escapeHtml(message.username)} <span>${formatDate(message.date_created)}</span></strong>
      <p>${escapeHtml(message.content)}</p>
      <div class="moderation-actions">
        ${user ? `<button class="small-action" type="button" data-reply-message-id="${message.message_id}">Reply</button>` : ""}
        ${editable ? `
          <button class="small-action" type="button" data-edit-message-id="${message.message_id}">Edit</button>
          <button class="small-action danger-action" type="button" data-delete-message-id="${message.message_id}">Delete</button>
        ` : ""}
      </div>
      ${editable ? `
        <form class="inline-edit is-hidden" data-message-edit-form="${message.message_id}">
          <textarea name="content" required>${escapeHtml(message.content)}</textarea>
          <div class="moderation-actions">
            <button class="primary-button" type="submit">Save</button>
            <button class="small-action" type="button" data-cancel-message-edit="${message.message_id}">Cancel</button>
          </div>
        </form>
      ` : ""}
    </article>
  `;
}
