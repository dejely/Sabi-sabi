import { escapeHtml } from "../../utils/html.js";

export function SearchBar(value = "") {
  return `
    <label class="search-box">
      <span aria-hidden="true">?</span>
      <span class="sr-only">Search notes and boards</span>
      <input name="q" type="search" placeholder="Search notes and boards" autocomplete="off" value="${escapeHtml(value)}" />
    </label>
  `;
}
