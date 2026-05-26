import { escapeHtml, formatDate } from "../../utils/html.js";

export function ModerationQueue(items) {
  if (!items.length) {
    return `<div class="notice">The moderation queue is empty.</div>`;
  }

  return `
    <div class="moderation-list">
      ${items
        .map(
          (item) => `
            <article class="moderation-item">
              <strong>${escapeHtml(item.type)} #${item.id}: ${escapeHtml(item.title)}</strong>
              <p>${escapeHtml(item.content || "")}</p>
              <p>Status: ${escapeHtml(item.status)} - ${formatDate(item.date_created)}</p>
              <div class="moderation-actions">
                <button class="small-action" type="button" data-moderate="${item.type}:${item.id}:opened">Approve</button>
                <button class="small-action" type="button" data-moderate="${item.type}:${item.id}:closed">Close</button>
                <button class="small-action" type="button" data-moderate="${item.type}:${item.id}:removed">Remove</button>
                <button class="small-action" type="button" data-moderate="${item.type}:${item.id}:opened">Restore</button>
              </div>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}
