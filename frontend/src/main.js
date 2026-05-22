import "./styles.css";

const noteColors = {
  yellow: "#fff0a8",
  green: "#d8f4df",
  blue: "#ddecff",
  cream: "#fff8dd",
  pink: "#ffe1df",
};

let notes = [
  {
    id: 1,
    title: "Study room swap",
    content: "Can we trade the 3 PM slot for the evening session this Friday?",
    tags: ["campus", "schedule"],
    status: "opened",
    author: "Mika",
    anonymous: false,
    x: "7%",
    y: "10%",
    color: noteColors.yellow,
    tilt: "-2.5deg",
  },
  {
    id: 2,
    title: "Lost tumbler",
    content: "Blue bottle left near the lab printer. I can return it after class.",
    tags: ["help", "found"],
    status: "opened",
    author: "Anonymous",
    anonymous: true,
    x: "36%",
    y: "8%",
    color: noteColors.blue,
    tilt: "1.8deg",
  },
  {
    id: 3,
    title: "CMSC 127 reviewers",
    content: "Sharing a draft SQL reviewer. Add corrections before Sunday night.",
    tags: ["study", "database"],
    status: "opened",
    author: "Rafi",
    anonymous: false,
    x: "62%",
    y: "17%",
    color: noteColors.green,
    tilt: "-1.4deg",
  },
  {
    id: 4,
    title: "Org fair board",
    content: "Please pin booth needs here so everyone can see what is still missing.",
    tags: ["events", "tasks"],
    status: "pending",
    author: "Anonymous",
    anonymous: true,
    x: "14%",
    y: "49%",
    color: noteColors.pink,
    tilt: "2.2deg",
  },
  {
    id: 5,
    title: "Quiet feedback",
    content: "The anonymous toggle should keep the user known to moderators only.",
    tags: ["privacy", "moderation"],
    status: "opened",
    author: "Lea",
    anonymous: false,
    x: "47%",
    y: "48%",
    color: noteColors.cream,
    tilt: "-2deg",
  },
];

let comments = [
  {
    id: 1,
    noteId: 1,
    author: "Jules",
    anonymous: false,
    content: "I can take the 3 PM slot if you still need the evening block.",
    parentId: null,
  },
  {
    id: 2,
    noteId: 1,
    author: "Anonymous",
    anonymous: true,
    content: "Same here. Please confirm before lunch.",
    parentId: 1,
  },
  {
    id: 3,
    noteId: 2,
    author: "Admin",
    anonymous: false,
    content: "Pinned for visibility. Marking as found until claimed.",
    parentId: null,
  },
  {
    id: 4,
    noteId: 3,
    author: "Sam",
    anonymous: false,
    content: "I added normalization examples and a note on foreign keys.",
    parentId: null,
  },
  {
    id: 5,
    noteId: 5,
    author: "Moderator",
    anonymous: false,
    content: "Yes. Public identity can be hidden while keeping accountability.",
    parentId: null,
  },
];

const state = {
  selectedNoteId: 1,
  activeTag: "all",
  search: "",
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeTag(tag) {
  return tag.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
}

const app = document.querySelector("#app");

app.innerHTML = `
  <div class="app-shell">
    <aside class="sidebar" aria-label="Main navigation">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">S</div>
        <div>
          <p class="brand-title">Sabi-sabi</p>
          <p class="brand-subtitle">Community board</p>
        </div>
      </div>
      <nav class="nav-list">
        <button class="nav-item is-active" type="button"><span class="nav-icon">#</span> Home</button>
        <button class="nav-item" type="button"><span class="nav-icon">B</span> Boards</button>
        <button class="nav-item" type="button"><span class="nav-icon">?</span> Search</button>
        <button class="nav-item" type="button"><span class="nav-icon">N</span> My Notes</button>
        <button class="nav-item" type="button"><span class="nav-icon">M</span> Moderation</button>
      </nav>
      <section class="sidebar-card" aria-labelledby="board-rules-title">
        <h2 id="board-rules-title">Board rules</h2>
        <p>Pin useful notes, reply with context, and use anonymous mode for sensitive posts.</p>
      </section>
    </aside>

    <main class="main-view">
      <header class="topbar">
        <div class="title-group">
          <h1>Public Board</h1>
          <p>A tactile bulletin board MVP for browsing sticky notes, opening threads, and trying anonymous posts before the backend note APIs are ready.</p>
        </div>
        <div class="toolbar">
          <label class="search-box">
            <span aria-hidden="true">?</span>
            <span class="sr-only">Search notes and boards</span>
            <input id="searchInput" type="search" placeholder="Search notes and boards" autocomplete="off" />
          </label>
          <div id="tagFilters" class="tag-filters" aria-label="Tag filters"></div>
        </div>
      </header>

      <div class="workspace">
        <section class="board-wrap" aria-labelledby="literal-board-title">
          <div class="board-header">
            <div>
              <h2 id="literal-board-title">Pinned notes</h2>
              <span id="boardMeta" class="board-meta"></span>
            </div>
            <span class="status-pill">opened board</span>
          </div>
          <div id="literalBoard" class="literal-board" aria-live="polite"></div>
        </section>

        <aside>
          <section class="panel" aria-labelledby="compose-title">
            <div class="panel-header">
              <h2 id="compose-title">Add sticky note</h2>
              <p>Demo notes stay in this browser session.</p>
            </div>
            <form id="composeForm" class="compose-card">
              <label>
                Title
                <input id="noteTitle" maxlength="44" required placeholder="What should the board know?" />
              </label>
              <label>
                Note
                <textarea id="noteContent" maxlength="140" required placeholder="Write a short board note"></textarea>
              </label>
              <label>
                Tags
                <input id="noteTags" placeholder="campus, help" />
              </label>
              <div class="toggle-row">
                <span>Post as Anonymous</span>
                <label class="switch">
                  <input id="anonymousToggle" type="checkbox" />
                  <span aria-hidden="true"></span>
                </label>
              </div>
              <button class="primary-button" type="submit">Pin note</button>
            </form>
          </section>

          <section class="panel" aria-labelledby="moderation-title">
            <div class="panel-header">
              <h2 id="moderation-title">Moderation Queue</h2>
              <p>Preview actions planned for approve, close, remove, and restore.</p>
            </div>
            <div class="moderation-list">
              <article class="moderation-item">
                <strong>Quiet feedback</strong>
                <p>Check if anonymous post needs status change.</p>
                <div class="moderation-actions">
                  <button class="small-action" type="button">Approve</button>
                  <button class="small-action" type="button">Close</button>
                  <button class="small-action" type="button">Remove</button>
                  <button class="small-action" type="button">Restore</button>
                </div>
              </article>
            </div>
          </section>
        </aside>
      </div>
    </main>
  </div>
`;

const board = document.querySelector("#literalBoard");
const tagFilters = document.querySelector("#tagFilters");
const boardMeta = document.querySelector("#boardMeta");
const searchInput = document.querySelector("#searchInput");
const composeForm = document.querySelector("#composeForm");
const noteTitle = document.querySelector("#noteTitle");
const noteContent = document.querySelector("#noteContent");
const noteTags = document.querySelector("#noteTags");
const anonymousToggle = document.querySelector("#anonymousToggle");

function getTags() {
  return Array.from(new Set(notes.flatMap((note) => note.tags))).sort();
}

function getVisibleNotes() {
  const query = state.search.trim().toLowerCase();

  return notes.filter((note) => {
    const matchesTag = state.activeTag === "all" || note.tags.includes(state.activeTag);
    const searchable = `${note.title} ${note.content} ${note.tags.join(" ")} ${note.author}`.toLowerCase();
    return matchesTag && (!query || searchable.includes(query));
  });
}

function renderTagFilters() {
  const tags = ["all", ...getTags()];

  tagFilters.innerHTML = tags
    .map(
      (tag) => `
        <button class="tag-button ${state.activeTag === tag ? "is-active" : ""}" type="button" data-tag="${escapeHtml(tag)}">
          ${tag === "all" ? "All tags" : `#${escapeHtml(tag)}`}
        </button>
      `
    )
    .join("");
}

function renderComments(note) {
  const threadComments = comments.filter((comment) => comment.noteId === note.id);

  if (!threadComments.length) {
    return `<div class="comment"><strong>No comments yet</strong><p>Start the thread with a quick reply.</p></div>`;
  }

  return threadComments
    .map(
      (comment) => `
        <article class="comment ${comment.parentId ? "is-reply" : ""}">
          <strong>${escapeHtml(comment.anonymous ? "Anonymous" : comment.author)}</strong>
          <p>${escapeHtml(comment.content)}</p>
        </article>
      `
    )
    .join("");
}

function renderThread(note) {
  if (!note) {
    return "";
  }

  return `
    <aside class="thread-popover" aria-label="Thread for ${escapeHtml(note.title)}">
      <div class="thread-header">
        <div>
          <span class="thread-eyebrow">Thread</span>
          <h2>${escapeHtml(note.title)}</h2>
        </div>
        <button class="icon-button" type="button" data-close-thread aria-label="Close thread">x</button>
      </div>
      <div class="comment-list">
        ${renderComments(note)}
      </div>
      <form class="thread-reply" data-reply-form>
        <label class="sr-only" for="replyText">Reply</label>
        <textarea id="replyText" placeholder="Reply to this note"></textarea>
        <button class="primary-button" type="submit">Reply</button>
      </form>
    </aside>
  `;
}

function renderBoard() {
  const visibleNotes = getVisibleNotes();
  const selectedNote = visibleNotes.find((note) => note.id === state.selectedNoteId) || visibleNotes[0];

  if (selectedNote) {
    state.selectedNoteId = selectedNote.id;
  }

  boardMeta.textContent = `${visibleNotes.length} visible ${visibleNotes.length === 1 ? "note" : "notes"}`;

  const noteMarkup = visibleNotes
    .map(
      (note) => `
        <button
          class="sticky-note ${note.id === state.selectedNoteId ? "is-selected" : ""}"
          type="button"
          data-note-id="${note.id}"
          style="--x: ${note.x}; --y: ${note.y}; --note-color: ${note.color}; --tilt: ${note.tilt};"
        >
          <h3>${escapeHtml(note.title)}</h3>
          <p>${escapeHtml(note.content)}</p>
          <div class="note-footer">
            ${note.tags.map((tag) => `<span class="note-tag">#${escapeHtml(tag)}</span>`).join("")}
          </div>
          <span class="note-author">${escapeHtml(note.anonymous ? "Anonymous" : note.author)} - ${escapeHtml(note.status)}</span>
        </button>
      `
    )
    .join("");

  board.innerHTML =
    noteMarkup ||
    `<div class="empty-state">No notes match this view. Try another search or tag.</div>`;

  board.insertAdjacentHTML("beforeend", renderThread(selectedNote));
}

function render() {
  renderTagFilters();
  renderBoard();
}

tagFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-tag]");
  if (!button) {
    return;
  }

  state.activeTag = button.dataset.tag;
  render();
});

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderBoard();
});

board.addEventListener("click", (event) => {
  const noteButton = event.target.closest("[data-note-id]");
  const closeButton = event.target.closest("[data-close-thread]");

  if (closeButton) {
    state.selectedNoteId = null;
    board.querySelector(".thread-popover")?.remove();
    board.querySelector(".sticky-note.is-selected")?.classList.remove("is-selected");
    return;
  }

  if (!noteButton) {
    return;
  }

  state.selectedNoteId = Number(noteButton.dataset.noteId);
  renderBoard();
});

board.addEventListener("submit", (event) => {
  const replyForm = event.target.closest("[data-reply-form]");
  if (!replyForm || !state.selectedNoteId) {
    return;
  }

  event.preventDefault();
  const textarea = replyForm.querySelector("textarea");
  const content = textarea.value.trim();

  if (!content) {
    return;
  }

  comments = [
    ...comments,
    {
      id: Date.now(),
      noteId: state.selectedNoteId,
      author: "You",
      anonymous: false,
      content,
      parentId: null,
    },
  ];

  textarea.value = "";
  renderBoard();
});

composeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();

  if (!title || !content) {
    return;
  }

  const rawTags = noteTags.value
    .split(",")
    .map(normalizeTag)
    .filter(Boolean);

  const nextNote = {
    id: Date.now(),
    title,
    content,
    tags: rawTags.length ? rawTags.slice(0, 3) : ["general"],
    status: "opened",
    author: anonymousToggle.checked ? "Anonymous" : "You",
    anonymous: anonymousToggle.checked,
    x: `${8 + (notes.length * 13) % 60}%`,
    y: `${12 + (notes.length * 17) % 50}%`,
    color: Object.values(noteColors)[notes.length % Object.values(noteColors).length],
    tilt: notes.length % 2 === 0 ? "-1.8deg" : "1.6deg",
  };

  notes = [...notes, nextNote];
  comments = [
    ...comments,
    {
      id: Date.now() + 1,
      noteId: nextNote.id,
      author: "System",
      anonymous: false,
      content: "New note pinned. Click Reply to start a thread.",
      parentId: null,
    },
  ];

  state.selectedNoteId = nextNote.id;
  state.activeTag = "all";
  state.search = "";
  searchInput.value = "";
  composeForm.reset();
  render();
});

render();
