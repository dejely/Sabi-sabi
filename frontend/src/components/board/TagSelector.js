import { escapeHtml, formatTags } from "../../utils/html.js";

export function TagSelector({ name = "tags", value = [], tags = [] } = {}) {
  const listId = `${name}-suggestions`;
  const tagValue = Array.isArray(value) ? formatTags(value) : value || "";

  return `
    <label>Tags
      <input name="${escapeHtml(name)}" value="${escapeHtml(tagValue)}" placeholder="campus, study" list="${listId}" />
      <datalist id="${listId}">
        ${tags.map((tag) => `<option value="${escapeHtml(tag.tag_name || tag)}"></option>`).join("")}
      </datalist>
    </label>
  `;
}

export function TagChip(tag, { active = false } = {}) {
  const tagName = typeof tag === "string" ? tag : tag.tag_name;
  const label = escapeHtml(tagName);
  const count = tag.board_count !== undefined ? `<span>${Number(tag.board_count)}</span>` : "";

  return `
    <a class="tag-button ${active ? "is-active" : ""}" href="#/search?tag=${encodeURIComponent(tagName)}" data-tag="${label}">
      #${label}${count}
    </a>
  `;
}
