import { ModerationQueue } from "../components/moderation/ModerationQueue.js";
import { moderationService } from "../services/moderationService.js";
import { escapeHtml } from "../utils/html.js";

let queue = [];
let error = "";

export const AdminPage = {
  async render(context) {
    if (!context.user) {
      return `<section class="auth-card"><h1>Moderation</h1><p>Login as admin to review the queue.</p><a class="primary-button as-link" href="#/login">Login</a></section>`;
    }

    try {
      queue = await moderationService.getQueue();
      error = "";
    } catch (err) {
      error = err.message;
    }

    return `
      <header class="topbar">
        <div class="title-group">
          <h1>Moderation Queue</h1>
          <p>Approve, close, remove, or restore boards, notes, and messages.</p>
        </div>
      </header>
      ${error ? `<div class="notice is-error">${escapeHtml(error)}</div>` : ""}
      <section class="panel">${ModerationQueue(queue)}</section>
    `;
  },
  afterRender(context, page) {
    page.querySelectorAll("[data-moderate]").forEach((button) => {
      button.addEventListener("click", async () => {
        const [type, id, status] = button.dataset.moderate.split(":");
        await moderationService.updateStatus(type, id, status);
        context.rerender();
      });
    });
  },
};
