import { TagSelector } from "./TagSelector.js";
import { escapeHtml } from "../../utils/html.js";

export function BoardForm({ board = null, tags = [], action = "create" } = {}) {
  const isEdit = action === "edit";

  return `
    <form class="compose-card" data-board-form="${isEdit ? "edit" : "create"}">
      ${isEdit ? `<input type="hidden" name="board_id" value="${escapeHtml(board.board_id)}" />` : ""}
      <label>Title<input name="title" required maxlength="255" value="${escapeHtml(board?.title || "")}" /></label>
      <label>Description<textarea name="content" required>${escapeHtml(board?.content || "")}</textarea></label>
      ${TagSelector({ value: board?.tags || [], tags })}
      <label>Visibility
        <select name="visibility">
          ${["public", "private"].map((visibility) => `
            <option value="${visibility}" ${visibility === (board?.visibility || "public") ? "selected" : ""}>${visibility}</option>
          `).join("")}
        </select>
      </label>
      <label>Status
        <select name="status">
          ${["opened", "pending", "closed", "removed"].map((status) => `
            <option value="${status}" ${status === (board?.status || "opened") ? "selected" : ""}>${status}</option>
          `).join("")}
        </select>
      </label>
      <button class="primary-button" type="submit">${isEdit ? "Save board" : "Create board"}</button>
    </form>
  `;
}
