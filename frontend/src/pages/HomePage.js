import { BoardCard } from "../components/board/BoardCard.js";
import { LiteralBoard } from "../components/board/LiteralBoard.js";
import { MessageThread } from "../components/message/MessageThread.js";
import { ErrorMessage } from "../components/ui/Status.js";
import { boardService } from "../services/boardService.js";
import { messageService } from "../services/messageService.js";
import { noteService } from "../services/noteService.js";
import { tagService } from "../services/tagService.js";
import { escapeHtml, getFormData } from "../utils/html.js";

let selectedBoardId = null;
let selectedNoteId = null;
let pageData = { boards: [], board: null, notes: [], messages: [], tags: [], error: "" };

async function loadData(context) {
  try {
    const boards = await boardService.getPublicBoards();
    const tags = await tagService.getTags().catch(() => []);
    selectedBoardId = selectedBoardId || boards[0]?.board_id || null;
    const board = selectedBoardId ? await boardService.getBoard(selectedBoardId) : null;
    const notes = selectedBoardId ? await noteService.getBoardNotes(selectedBoardId) : [];
    selectedNoteId = selectedNoteId || notes[0]?.note_id || null;
    const messages = selectedNoteId ? await messageService.getMessages({ noteId: selectedNoteId }) : [];
    pageData = { boards, board, notes, messages, tags, error: "" };
  } catch (error) {
    pageData = { boards: [], board: null, notes: [], messages: [], tags: [], error: error.message };
  }

  return context;
}

function createBoardPanel(user) {
  if (!user) {
    return `
      <section class="panel">
        <div class="panel-header">
          <h2>Create boards</h2>
          <p>Login to create boards, notes, and threaded replies.</p>
        </div>
        <div class="compose-card"><a class="primary-button as-link" href="#/login">Login</a></div>
      </section>
    `;
  }

  return `
    <section class="panel">
      <div class="panel-header">
        <h2>Create board</h2>
        <p>New boards are stored through the API.</p>
      </div>
      <form class="compose-card" data-board-form>
        <label>Title<input name="title" required maxlength="255" /></label>
        <label>Description<textarea name="content" required></textarea></label>
        <label>Tags<input name="tags" placeholder="campus, study" /></label>
        <label>Visibility
          <select name="visibility">
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </label>
        <button class="primary-button" type="submit">Create board</button>
      </form>
    </section>
  `;
}

function createNotePanel(user, board) {
  if (!board || !user) {
    return "";
  }

  return `
    <section class="panel">
      <div class="panel-header">
        <h2>Add sticky note</h2>
        <p>Pin a note directly to ${escapeHtml(board.title)}.</p>
      </div>
      <form class="compose-card" data-note-form>
        <label>Title<input name="note_name" required maxlength="255" /></label>
        <label>Note<textarea name="note_content" required></textarea></label>
        <label class="toggle-row"><span>Post as Anonymous</span><input name="anonymous" type="checkbox" /></label>
        <button class="primary-button" type="submit">Pin note</button>
      </form>
    </section>
  `;
}

function renderContent(context) {
  const { boards, board, notes, messages, tags, error } = pageData;
  const selectedNote = notes.find((note) => Number(note.note_id) === Number(selectedNoteId)) || notes[0];

  return `
    <header class="topbar">
      <div class="title-group">
        <h1>Public Board</h1>
        <p>A real MySQL-backed board feed with sticky notes, anonymous posts, tags, and threads.</p>
      </div>
      <div class="tag-filters">
        ${tags.map((tag) => `<span class="tag-button">#${escapeHtml(tag.tag_name)}</span>`).join("")}
      </div>
    </header>
    ${error ? ErrorMessage(error) : ""}
    <div class="workspace">
      <section class="board-wrap">
        <div class="board-header">
          <div>
            <h2>${escapeHtml(board?.title || "Boards")}</h2>
            <span class="board-meta">${notes.length} pinned notes</span>
          </div>
          <span class="status-pill">${escapeHtml(board?.status || "opened")}</span>
        </div>
        <div class="literal-board">
          ${LiteralBoard(notes, selectedNote?.note_id)}
          ${MessageThread(selectedNote, messages, context.user)}
        </div>
      </section>
      <aside>
        <section class="panel">
          <div class="panel-header">
            <h2>Public boards</h2>
            <p>Select a board to load its notes.</p>
          </div>
          <div class="board-list">
            ${boards.map((item) => BoardCard(item, selectedBoardId)).join("") || `<div class="notice">No public boards yet.</div>`}
          </div>
        </section>
        ${createBoardPanel(context.user)}
        ${createNotePanel(context.user, board)}
      </aside>
    </div>
  `;
}

export const HomePage = {
  async render(context) {
    await loadData(context);
    return renderContent(context);
  },
  afterRender(context, page) {
    page.querySelectorAll("[data-board-id]").forEach((button) => {
      button.addEventListener("click", () => {
        selectedBoardId = button.dataset.boardId;
        selectedNoteId = null;
        context.rerender();
      });
    });

    page.querySelectorAll("[data-note-id]").forEach((button) => {
      button.addEventListener("click", () => {
        selectedNoteId = button.dataset.noteId;
        context.rerender();
      });
    });

    page.querySelector("[data-board-form]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = getFormData(event.currentTarget);
      data.tags = data.tags ? data.tags.split(",").map((tag) => tag.trim()) : [];
      const board = await boardService.createBoard(data);
      selectedBoardId = board.board_id;
      selectedNoteId = null;
      context.rerender();
    });

    page.querySelector("[data-note-form]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = getFormData(event.currentTarget);
      data.anonymous = Boolean(event.currentTarget.elements.anonymous.checked);
      const note = await noteService.createNote(selectedBoardId, data);
      selectedNoteId = note.note_id;
      context.rerender();
    });

    page.querySelector("[data-message-form]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = getFormData(event.currentTarget);
      data.note_id = selectedNoteId;
      data.anonymous = Boolean(event.currentTarget.elements.anonymous.checked);
      await messageService.createMessage(data);
      context.rerender();
    });
  },
};
