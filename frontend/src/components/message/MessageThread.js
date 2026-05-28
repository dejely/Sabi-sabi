import { MessageForm } from "./MessageForm.js";
import { MessageItem } from "./MessageItem.js";
import { escapeHtml } from "../../utils/html.js";

export function MessageThread(note, messages, user, board, replyTarget = null) {
  if (!note) {
    return "";
  }

  const comments = messages.length
    ? messages
        .map((message) => MessageItem(message, { user, board }))
        .join("")
    : `<div class="comment"><strong>No comments yet</strong><p>Start the thread with a reply.</p></div>`;

  const reply = user
    ? MessageForm({ parentMessage: replyTarget })
    : `<div class="thread-reply"><a class="primary-button as-link" href="#/login">Login to reply</a></div>`;

  return `
    <aside class="thread-popover board-thread" aria-label="Thread for ${escapeHtml(note.note_name)}">
      <div class="thread-header">
        <div>
          <span class="thread-eyebrow">Thread</span>
          <h2>${escapeHtml(note.note_name)}</h2>
          ${replyTarget ? `<p class="reply-context">Replying to ${escapeHtml(replyTarget.username)}</p>` : ""}
        </div>
      </div>
      <div class="comment-list">${comments}</div>
      ${reply}
    </aside>
  `;
}
