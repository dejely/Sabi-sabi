import { escapeHtml } from "../../utils/html.js";

export function MessageForm({ parentMessage = null, content = "", mode = "create" } = {}) {
  const isEdit = mode === "edit";
  const replyHint = parentMessage ? `Replying to ${parentMessage.username}` : "Reply to this note";

  return `
    <form class="thread-reply" data-message-form="${isEdit ? "edit" : "create"}">
      ${isEdit ? "" : `<input type="hidden" name="parent_message_id" value="${escapeHtml(parentMessage?.message_id || "")}" />`}
      ${isEdit ? `<input type="hidden" name="message_id" value="" />` : ""}
      <label class="sr-only" for="messageContent">${isEdit ? "Edit message" : "Reply"}</label>
      <textarea id="messageContent" name="content" required placeholder="${escapeHtml(replyHint)}">${escapeHtml(content)}</textarea>
      <label class="toggle-row">
        <span>Anonymous</span>
        <input name="anonymous" type="checkbox" />
      </label>
      <button class="primary-button" type="submit">${isEdit ? "Save message" : parentMessage ? "Post reply" : "Reply"}</button>
    </form>
  `;
}
