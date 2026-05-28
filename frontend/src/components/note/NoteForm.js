import { escapeHtml } from "../../utils/html.js";

export function NoteForm({ note = null, mode = "create" } = {}) {
  const isEdit = mode === "edit";

  return `
    <form class="compose-card" data-note-form="${isEdit ? "edit" : "create"}">
      ${isEdit ? `<input type="hidden" name="note_id" value="${escapeHtml(note.note_id)}" />` : ""}
      <label>Title<input name="note_name" required maxlength="255" value="${escapeHtml(note?.note_name || "")}" /></label>
      <label>Note<textarea name="note_content" required>${escapeHtml(note?.note_content || "")}</textarea></label>
      <label>Visibility
        <select name="visibility">
          ${["public", "private"].map((visibility) => `
            <option value="${visibility}" ${visibility === (note?.visibility || "public") ? "selected" : ""}>${visibility}</option>
          `).join("")}
        </select>
      </label>
      <label class="toggle-row">
        <span>Post as Anonymous</span>
        <input name="anonymous" type="checkbox" ${note?.anonymous ? "checked" : ""} />
      </label>
      <button class="primary-button" type="submit">${isEdit ? "Save note" : "Pin note"}</button>
    </form>
  `;
}
