import { escapeHtml } from "../../utils/html.js";

export function FilterPanel(filters = {}) {
  const sort = filters.sort || "recent";

  return `
    <div class="filter-grid">
      <label>Tag<input name="tag" value="${escapeHtml(filters.tag || "")}" placeholder="campus" /></label>
      <label>Date<input name="date" type="date" value="${escapeHtml(filters.date || "")}" /></label>
      <label>Sort
        <select name="sort">
          <option value="recent" ${sort === "recent" ? "selected" : ""}>Newest first</option>
          <option value="oldest" ${sort === "oldest" ? "selected" : ""}>Oldest first</option>
        </select>
      </label>
    </div>
  `;
}
