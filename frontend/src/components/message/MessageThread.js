import { escapeHtml, formatDate } from "../../utils/html.js";

export function MessageThread(note, messages, user) {
  if (!note) {
    return "";
  }

  const comments = messages.length
    ? messages
        .map(
          (message) => `
            <article class="comment ${message.parent_message_id ? "is-reply" : ""}">
              <strong>${escapeHtml(message.username)} <span>${formatDate(message.date_created)}</span></strong>
              <p>${escapeHtml(message.content)}</p>
            </article>
          `
        )
        .join("")
    : `<div class="comment"><strong>No comments yet</strong><p>Start the thread with a reply.</p></div>`;

  const reply = user
    ? `
      <form class="thread-reply" data-message-form>
        <label class="sr-only" for="messageContent">Reply</label>
        <textarea id="messageContent" name="content" required placeholder="Reply to this note"></textarea>
        <label class="toggle-row">
          <span>Anonymous</span>
          <input name="anonymous" type="checkbox" />
        </label>
        <button class="primary-button" type="submit">Reply</button>
      </form>
    `
    : `<div class="thread-reply"><a class="primary-button as-link" href="#/login">Login to reply</a></div>`;

  return `
    <aside class="thread-popover board-thread" aria-label="Thread for ${escapeHtml(note.note_name)}">
      <div class="thread-header">
        <div>
          <span class="thread-eyebrow">Thread</span>
          <h2>${escapeHtml(note.note_name)}</h2>
        </div>
      </div>
      <div class="comment-list">${comments}</div>
      ${reply}
    </aside>
  `;
}
