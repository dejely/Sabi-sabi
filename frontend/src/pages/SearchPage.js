import { SearchBar } from "../components/search/SearchBar.js";
import { searchService } from "../services/searchService.js";
import { escapeHtml, formatDate } from "../utils/html.js";

let results = [];
let lastQuery = "";

export const SearchPage = {
  async render() {
    return `
      <header class="topbar">
        <div class="title-group">
          <h1>Search</h1>
          <p>Search public boards, notes, messages, and tags.</p>
        </div>
      </header>
      <form data-search-form class="search-panel">
        ${SearchBar(lastQuery)}
        <button class="primary-button" type="submit">Search</button>
      </form>
      <section class="panel">
        <div class="panel-header"><h2>Results</h2></div>
        <div class="moderation-list" data-results>
          ${results.map((item) => `
            <article class="moderation-item">
              <strong>${escapeHtml(item.type)}: ${escapeHtml(item.title)}</strong>
              <p>${escapeHtml(item.content || "")}</p>
              <p>${formatDate(item.date_created)}</p>
            </article>
          `).join("") || `<div class="notice">Run a search to see results.</div>`}
        </div>
      </section>
    `;
  },
  afterRender(context, page) {
    page.querySelector("[data-search-form]").addEventListener("submit", async (event) => {
      event.preventDefault();
      lastQuery = event.currentTarget.elements.q.value;
      results = await searchService.search({ q: lastQuery });
      context.rerender();
    });
  },
};
