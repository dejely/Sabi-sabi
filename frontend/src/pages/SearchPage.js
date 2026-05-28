import { FilterPanel } from "../components/search/FilterPanel.js";
import { SearchBar } from "../components/search/SearchBar.js";
import { searchService } from "../services/searchService.js";
import { boardUrl, escapeHtml, formatDate } from "../utils/html.js";

let results = [];
let lastSearchKey = "";
let searchError = "";
let hasSearched = false;

function getFilters(query) {
  return {
    q: query?.get("q") || "",
    tag: query?.get("tag") || "",
    date: query?.get("date") || "",
    sort: query?.get("sort") || "recent",
  };
}

function toSearchKey(filters) {
  return JSON.stringify(filters);
}

function buildSearchHash(filters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  const query = params.toString();
  return query ? `#/search?${query}` : "#/search";
}

function resultTags(item) {
  if (!item.tag_name) {
    return "";
  }

  return `
    <div class="note-footer">
      ${String(item.tag_name)
        .split(",")
        .filter(Boolean)
        .map((tag) => `<a class="note-tag" href="#/search?tag=${encodeURIComponent(tag)}">#${escapeHtml(tag)}</a>`)
        .join("")}
    </div>
  `;
}

function renderResults() {
  if (searchError) {
    return `<div class="notice is-error">${escapeHtml(searchError)}</div>`;
  }

  if (!hasSearched) {
    return `<div class="notice">Run a search to see results.</div>`;
  }

  if (!results.length) {
    return `<div class="notice">No matching boards, notes, messages, or tags were found.</div>`;
  }

  return results.map((item) => `
    <article class="moderation-item">
      <div class="result-heading">
        <strong>${escapeHtml(item.type)}: ${escapeHtml(item.title)}</strong>
        ${item.board_id ? `<a class="small-action as-link" href="${boardUrl(item.board_id)}">Open board</a>` : ""}
      </div>
      <p>${escapeHtml(item.content || "")}</p>
      <p>${escapeHtml(item.board_title || "")} - ${formatDate(item.date_created)}</p>
      ${resultTags(item)}
    </article>
  `).join("");
}

export const SearchPage = {
  async render(context) {
    const filters = getFilters(context.query);
    const searchKey = toSearchKey(filters);

    if (searchKey !== lastSearchKey) {
      lastSearchKey = searchKey;
      hasSearched = Boolean(filters.q || filters.tag || filters.date || filters.sort !== "recent");
      searchError = "";
      results = [];

      if (hasSearched) {
        try {
          results = await searchService.search(filters);
        } catch (error) {
          searchError = error.message;
        }
      }
    }

    return `
      <header class="topbar">
        <div class="title-group">
          <h1>Search</h1>
          <p>Search public boards, notes, messages, and tags.</p>
        </div>
      </header>
      <form data-search-form class="search-panel">
        ${SearchBar(filters.q)}
        ${FilterPanel(filters)}
        <button class="primary-button" type="submit">Search</button>
      </form>
      <section class="panel">
        <div class="panel-header"><h2>Results</h2></div>
        <div class="moderation-list" data-results>
          ${renderResults()}
        </div>
      </section>
    `;
  },
  afterRender(context, page) {
    page.querySelector("[data-search-form]").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const filters = {
        q: form.elements.q.value.trim(),
        tag: form.elements.tag.value.trim().toLowerCase(),
        date: form.elements.date.value,
        sort: form.elements.sort.value,
      };
      const nextHash = buildSearchHash(filters);

      if (window.location.hash === nextHash) {
        context.rerender();
      } else {
        window.location.hash = nextHash;
      }
    });
  },
};
