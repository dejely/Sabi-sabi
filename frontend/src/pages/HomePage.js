import { AccessManager } from "../components/access/AccessManager.js";
import { BoardCard } from "../components/board/BoardCard.js";
import { BoardForm } from "../components/board/BoardForm.js";
import { LiteralBoard } from "../components/board/LiteralBoard.js";
import { TagChip } from "../components/board/TagSelector.js";
import { bindThread, MessageThread } from "../components/message/MessageThread.js";
import { NoteForm } from "../components/note/NoteForm.js";
import { ErrorMessage } from "../components/ui/Status.js";
import { accessService } from "../services/accessService.js";
import { boardService } from "../services/boardService.js";
import { messageService } from "../services/messageService.js";
import { noteService } from "../services/noteService.js";
import { tagService } from "../services/tagService.js";
import { boardUrl, escapeHtml, getFormData, parseTags } from "../utils/html.js";
import { canEditBoard, canEditNote, canManageBoard } from "../utils/permissions.js";

function openNote(boardId, noteId, onCurrent) {
  const hash = `${boardUrl(boardId)}?note=${encodeURIComponent(noteId)}`;
  if (window.location.hash === hash) onCurrent();
  else window.location.hash = hash;
}

function getRouteBoardId(path) {
  const match = path.match(/^\/boards\/(\d+)/);
  return match ? match[1] : null;
}

function getQueryNoteId(context) {
  return context.query?.get("note") || null;
}

async function loadData(context) {
  const routeBoardId = getRouteBoardId(context.path);
  const queryNoteId = getQueryNoteId(context);
  let selectedBoardId = null;
  let selectedNoteId = null;
  let boards = [];
  let tags = [];
  let board = null;
  let notes = [];
  let messages = [];
  let access = [];
  let accessError = "";
  let error = "";

  try {
    [boards, tags] = await Promise.all([
      boardService.getPublicBoards(),
      tagService.getTags().catch(() => []),
    ]);

    selectedBoardId = routeBoardId || boards[0]?.board_id || null;
    if (selectedBoardId) {
      [board, notes] = await Promise.all([
        boardService.getBoard(selectedBoardId),
        noteService.getBoardNotes(selectedBoardId),
      ]);
    }

    const requestedNote = notes.find((note) => String(note.note_id) === queryNoteId);
    selectedNoteId = requestedNote?.note_id ?? notes[0]?.note_id ?? null;
    messages = selectedNoteId ? await messageService.getMessages({ noteId: selectedNoteId }) : [];

    if (board && canManageBoard(board, context.user)) {
      try {
        access = await accessService.getBoardAccess(board.board_id);
      } catch (accessLoadError) {
        accessError = accessLoadError.message;
      }
    }
  } catch (loadError) {
    error = routeBoardId
      ? `Board ${routeBoardId} could not be loaded. It may not exist or you may not have access.`
      : loadError.message;
  }

  return { selectedBoardId, selectedNoteId, boards, board, notes, messages, tags, access, accessError, error };
}

function createBoardPanel(user, tags) {
  if (!user) {
    return `
      <section class="panel">
        <div class="panel-header">
          <h2>Create boards</h2>
          <p>Log in to create a board or pin a note.</p>
        </div>
        <div class="compose-card"><a class="primary-button as-link" href="#/login">Log in</a></div>
      </section>
    `;
  }

  return `
    <section class="panel">
      <div class="panel-header">
        <h2>Create board</h2>
        <p>Choose who can see your board.</p>
      </div>
      ${BoardForm({ tags })}
    </section>
  `;
}

function manageBoardPanel(user, board, tags) {
  if (!canEditBoard(board, user)) {
    return "";
  }

  return `
    <section class="panel">
      <div class="panel-header">
        <h2>Manage board</h2>
        <p>Update details, tags, and visibility.</p>
      </div>
      ${BoardForm({ board, tags, action: "edit" })}
      ${canManageBoard(board, user) ? `
        <div class="compose-card">
          <button class="small-action danger-action" type="button" data-delete-board-id="${board.board_id}">Remove board</button>
        </div>
      ` : ""}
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
      ${NoteForm()}
    </section>
  `;
}

function manageNotePanel(user, board, note) {
  if (!canEditNote(note, user, board)) {
    return "";
  }

  return `
    <section class="panel">
      <div class="panel-header">
        <h2>Manage note</h2>
        <p>Edit or remove the selected sticky note.</p>
      </div>
      ${NoteForm({ note, mode: "edit" })}
      <div class="compose-card">
        <button class="small-action danger-action" type="button" data-delete-note-id="${note.note_id}">Remove note</button>
      </div>
    </section>
  `;
}

function renderBoardContent(context, selectedNote) {
  const { board, notes, messages } = context.data;

  if (!board) {
    return `<section class="panel"><div class="notice">Choose a public board or create one to get started.</div></section>`;
  }

  return `
    <section class="board-wrap">
      <div class="board-header">
        <div>
          <h2><a href="${boardUrl(board.board_id)}">${escapeHtml(board.title)}</a></h2>
          <span class="board-meta">${notes.length} pinned ${notes.length === 1 ? "note" : "notes"}</span>
        </div>
        <div class="moderation-actions">
          <span class="status-pill">${escapeHtml(board.status || "opened")}</span>
          <button class="small-action browse-action" type="button" data-browse>Browse boards</button>
          ${context.user ? '<button class="primary-button" type="button" data-pin>+ Pin note</button>' : ""}
        </div>
      </div>
      <div class="literal-board">
        ${LiteralBoard(notes, selectedNote?.note_id)}
      </div>
      ${MessageThread(selectedNote, messages, context.user, board, { showNote: true })}
    </section>
  `;
}

function renderContent(context) {
  const { selectedBoardId, selectedNoteId, boards, board, notes, tags, access, accessError, error } = context.data;
  const selectedNote = notes.find((note) => Number(note.note_id) === Number(selectedNoteId)) || notes[0];

  return `
    <header class="topbar">
      <div class="title-group">
        <h1>Public boards</h1>
        <p>Pick a board, read the notes, and join a conversation.</p>
      </div>
      <div class="tag-filters">
        ${tags.map((tag) => TagChip(tag)).join("")}
      </div>
    </header>
    ${error ? `<div class="load-error" role="alert">
      ${ErrorMessage(error === "Failed to fetch" ? "Couldn’t connect to Sabi-sabi. Check your connection and try again." : error)}
      <button class="small-action" type="button" data-retry>Try again</button>
    </div>` : ""}
    <div class="workspace">
      ${renderBoardContent(context, selectedNote)}
      <aside>
        <section class="panel">
          <div class="panel-header">
            <h2>Browse boards (${boards.length})</h2>
          </div>
          <div class="board-list" tabindex="-1">
            ${boards.map((item) => BoardCard(item, selectedBoardId)).join("") || `<div class="notice">No public boards yet.</div>`}
          </div>
        </section>
        ${createNotePanel(context.user, board)}
        ${manageBoardPanel(context.user, board, tags)}
        ${AccessManager({ board, user: context.user, access, error: accessError })}
        ${createBoardPanel(context.user, tags)}
        ${manageNotePanel(context.user, board, selectedNote)}
      </aside>
    </div>
  `;
}

function prepareBoardPayload(form) {
  const data = getFormData(form);
  data.tags = parseTags(data.tags);
  return data;
}

function prepareNotePayload(form) {
  const data = getFormData(form);
  data.anonymous = Boolean(form.elements.anonymous?.checked);
  return data;
}

export const HomePage = {
  async render(context) {
    context.data = await loadData(context);
    return renderContent(context);
  },
  afterRender(context, page) {
    const { selectedBoardId, selectedNoteId, messages, board } = context.data;
    const focusThread = () => page.querySelector(".board-thread")?.focus();
    page.querySelector("[data-retry]")?.addEventListener("click", context.rerender);
    page.querySelector("[data-pin]")?.addEventListener("click", () => {
      page.querySelector('[data-note-form="create"] input[name="note_name"]').focus();
    });
    page.querySelector("[data-browse]")?.addEventListener("click", () => {
      page.querySelector(".board-list").focus();
    });
    page.querySelector("[data-back-to-note]")?.addEventListener("click", () => {
      page.querySelector(".sticky-note.is-selected")?.focus();
    });
    if (getQueryNoteId(context)) focusThread();

    page.querySelectorAll("[data-note-id]").forEach((button) => {
      button.addEventListener("click", () => {
        openNote(selectedBoardId, button.dataset.noteId, focusThread);
      });
    });

    page.querySelectorAll("[data-board-form]").forEach((form) => {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const data = prepareBoardPayload(event.currentTarget);
        const mode = event.currentTarget.dataset.boardForm;

        if (mode === "edit") {
          const boardId = data.board_id;
          delete data.board_id;
          await boardService.updateBoard(boardId, data);
        } else {
          const createdBoard = await boardService.createBoard(data);
          window.location.hash = boardUrl(createdBoard.board_id);
          return;
        }

        context.rerender();
      });
    });

    page.querySelector("[data-delete-board-id]")?.addEventListener("click", async (event) => {
      const boardId = event.currentTarget.dataset.deleteBoardId;
      if (!window.confirm("Remove this board?")) {
        return;
      }

      await boardService.deleteBoard(boardId);
      if (context.path === "/") context.rerender();
      else window.location.hash = "#/";
    });

    page.querySelectorAll("[data-note-form]").forEach((form) => {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const data = prepareNotePayload(event.currentTarget);
        const mode = event.currentTarget.dataset.noteForm;

        if (mode === "edit") {
          const { note_id, ...fields } = data;
          await noteService.updateNote(note_id, fields);
          openNote(selectedBoardId, note_id, context.rerender);
        } else {
          const note = await noteService.createNote(selectedBoardId, data);
          openNote(selectedBoardId, note.note_id, context.rerender);
        }
      });
    });

    page.querySelector("[data-delete-note-id]")?.addEventListener("click", async (event) => {
      if (!window.confirm("Remove this note?")) {
        return;
      }

      await noteService.deleteNote(event.currentTarget.dataset.deleteNoteId);
      context.rerender();
    });

    bindThread(page, messages, selectedNoteId, context.rerender);

    page.querySelector("[data-access-grant-form]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = getFormData(event.currentTarget);
      data.user_id = Number(data.user_id);
      await accessService.grantAccess(board.board_id, data);
      context.rerender();
    });

    page.querySelectorAll("[data-access-update-form]").forEach((form) => {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        await accessService.updateAccess(event.currentTarget.dataset.accessUpdateForm, getFormData(event.currentTarget));
        context.rerender();
      });
    });

    page.querySelectorAll("[data-access-remove-id]").forEach((button) => {
      button.addEventListener("click", async () => {
        await accessService.removeAccess(button.dataset.accessRemoveId);
        context.rerender();
      });
    });
  },
};
