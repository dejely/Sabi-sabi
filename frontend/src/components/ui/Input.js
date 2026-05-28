import { escapeHtml } from "../../utils/html.js";

export function Input({ label, name, value = "", type = "text", required = false } = {}) {
  return `
    <label>${escapeHtml(label || name)}
      <input name="${escapeHtml(name)}" type="${escapeHtml(type)}" value="${escapeHtml(value)}" ${required ? "required" : ""} />
    </label>
  `;
}
