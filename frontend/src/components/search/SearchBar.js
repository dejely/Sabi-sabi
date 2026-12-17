import { Icon } from "../ui/Icon.js";
import { escapeHtml } from "../../utils/html.js";

export function SearchBar(value = "") {
  return `
    <label class="search-box">
      ${Icon("search")}
      <span class="sr-only">Search notes and boards</span>
      <input name="q" type="search" placeholder="Search notes and boards" autocomplete="off" value="${escapeHtml(value)}" />
    </label>
  `;
}
