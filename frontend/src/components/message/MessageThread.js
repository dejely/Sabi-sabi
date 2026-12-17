import { MessageForm } from "./MessageForm.js";
import { MessageItem } from "./MessageItem.js";
import { messageService } from "../../services/messageService.js";
import { escapeHtml, getFormData } from "../../utils/html.js";

export function MessageThread(note, messages, user, board, { showNote = false } = {}) {
  if (!note) {
    return "";
  }

  const comments = messages.length
    ? messages
        .map((message) => MessageItem(message, { user, board }))
        .join("")
    : `<div class="comment"><strong>No comments yet</strong><p>Start the thread with a reply.</p></div>`;

  const reply = user
    ? MessageForm()
    : `<div class="thread-reply"><a class="primary-button as-link" href="#/login">Log in to reply</a></div>`;

  return `
    <aside tabindex="-1" class="thread-popover board-thread" aria-label="Thread for ${escapeHtml(note.note_name)}">
      <div class="thread-header">
        <div>
          <span class="thread-eyebrow">Thread</span>
          <h2>${escapeHtml(note.note_name)}</h2>
          ${showNote ? `<p class="thread-content">${escapeHtml(note.note_content)}</p>` : ""}
        </div>
        ${showNote ? '<button type="button" class="small-action" data-back-to-note>Back to note</button>' : ""}
      </div>
      <div class="comment-list">${comments}</div>
      ${reply}
    </aside>
  `;
}

export function bindThread(page, messages, noteId, rerender) {
  const replyForm = page.querySelector("[data-message-form='create']");
  function setReplyTarget(message) {
    replyForm.elements.parent_message_id.value = message?.message_id ?? "";
    replyForm.querySelector("[data-reply-hint]").textContent = message ? `Replying to ${message.username}` : "";
    replyForm.querySelector("[data-cancel-reply]").hidden = !message;
    replyForm.elements.content.focus();
  }

  page.querySelectorAll("[data-reply-message-id]").forEach((button) => {
    button.addEventListener("click", () => {
      setReplyTarget(messages.find((item) => String(item.message_id) === button.dataset.replyMessageId));
    });
  });
  replyForm?.querySelector("[data-cancel-reply]").addEventListener("click", () => setReplyTarget(null));

  replyForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = getFormData(event.currentTarget);
    data.note_id = noteId;
    data.anonymous = Boolean(event.currentTarget.elements.anonymous.checked);

    if (!data.parent_message_id) {
      delete data.parent_message_id;
    }

    await messageService.createMessage(data);
    rerender();
  });

  page.querySelectorAll("[data-edit-message-id]").forEach((button) => {
    button.addEventListener("click", () => {
      page.querySelector(`[data-message-edit-form="${button.dataset.editMessageId}"]`)?.classList.remove("is-hidden");
    });
  });

  page.querySelectorAll("[data-cancel-message-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      page.querySelector(`[data-message-edit-form="${button.dataset.cancelMessageEdit}"]`)?.classList.add("is-hidden");
    });
  });

  page.querySelectorAll("[data-message-edit-form]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      await messageService.updateMessage(event.currentTarget.dataset.messageEditForm, getFormData(event.currentTarget));
      rerender();
    });
  });

  page.querySelectorAll("[data-delete-message-id]").forEach((button) => {
    button.addEventListener("click", async () => {
      if (!window.confirm("Remove this message?")) {
        return;
      }

      await messageService.deleteMessage(button.dataset.deleteMessageId);
      rerender();
    });
  });
}
