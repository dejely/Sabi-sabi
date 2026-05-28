import { AccessManager } from "../components/access/AccessManager.js";
import { BoardCard } from "../components/board/BoardCard.js";
import { BoardForm } from "../components/board/BoardForm.js";
import { LiteralBoard } from "../components/board/LiteralBoard.js";
import { TagChip } from "../components/board/TagSelector.js";
import { MessageThread } from "../components/message/MessageThread.js";
import { NoteForm } from "../components/note/NoteForm.js";
import { ErrorMessage } from "../components/ui/Status.js";
import { accessService } from "../services/accessService.js";
import { boardService } from "../services/boardService.js";
import { messageService } from "../services/messageService.js";
import { noteService } from "../services/noteService.js";
import { tagService } from "../services/tagService.js";
import { boardUrl, escapeHtml, getFormData, parseTags } from "../utils/html.js";
import { canEditBoard, canEditNote, canManageBoard } from "../utils/permissions.js";

let selectedBoardId = null;
let selectedNoteId = null;
let replyTargetId = null;
let pageData = {
  boards: [],
  board: null,
  notes: [],
  messages: [],
  tags: [],
  access: [],
  accessError: "",
  error: "",
};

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

    if (routeBoardId) {
      selectedBoardId = routeBoardId;
    } else if (!selectedBoardId) {
      selectedBoardId = boards[0]?.board_id || null;
    }

    board = selectedBoardId ? await boardService.getBoard(selectedBoardId) : null;
    notes = selectedBoardId ? await noteService.getBoardNotes(selectedBoardId) : [];

    if (queryNoteId && notes.some((note) => Number(note.note_id) === Number(queryNoteId))) {
      selectedNoteId = queryNoteId;
    } else if (!notes.some((note) => Number(note.note_id) === Number(selectedNoteId))) {
      selectedNoteId = notes[0]?.note_id || null;
    }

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

  pageData = { boards, board, notes, messages, tags, access, accessError, error };
  return context;
}

function createBoardPanel(user, tags) {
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
        <p>Edit the board fields and replace its tag list.</p>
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

function renderBoardContent(context, selectedNote, replyTarget) {
  const { board, notes, messages } = pageData;

  if (!board) {
    return `<section class="panel"><div class="notice">Select a board to load its notes.</div></section>`;
  }

  return `
    <section class="board-wrap">
      <div class="board-header">
        <div>
          <h2>${escapeHtml(board.title)}</h2>
          <span class="board-meta">${notes.length} pinned notes</span>
        </div>
        <div class="moderation-actions">
          <span class="status-pill">${escapeHtml(board.status || "opened")}</span>
          <a class="small-action as-link" href="${boardUrl(board.board_id)}">Open board URL</a>
        </div>
      </div>
      <div class="literal-board">
        ${LiteralBoard(notes, selectedNote?.note_id)}
        ${MessageThread(selectedNote, messages, context.user, board, replyTarget)}
      </div>
    </section>
  `;
}

function renderContent(context) {
  const { boards, board, notes, messages, tags, access, accessError, error } = pageData;
  const selectedNote = notes.find((note) => Number(note.note_id) === Number(selectedNoteId)) || notes[0];
  const replyTarget = messages.find((message) => Number(message.message_id) === Number(replyTargetId)) || null;

  return `
    <header class="topbar">
      <div class="title-group">
        <h1>Public Board</h1>
        <p>A real MySQL-backed board feed with sticky notes, anonymous posts, tags, and threads.</p>
      </div>
      <div class="tag-filters">
        ${tags.map((tag) => TagChip(tag)).join("")}
      </div>
    </header>
    ${error ? ErrorMessage(error) : ""}
    <div class="workspace">
      ${renderBoardContent(context, selectedNote, replyTarget)}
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
        ${manageBoardPanel(context.user, board, tags)}
        ${AccessManager({ board, user: context.user, access, error: accessError })}
        ${createBoardPanel(context.user, tags)}
        ${createNotePanel(context.user, board)}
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
    await loadData(context);
    return renderContent(context);
  },
  afterRender(context, page) {
    page.querySelectorAll("[data-note-id]").forEach((button) => {
      button.addEventListener("click", () => {
        selectedNoteId = button.dataset.noteId;
        replyTargetId = null;
        window.location.hash = `${boardUrl(selectedBoardId)}?note=${encodeURIComponent(selectedNoteId)}`;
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
          selectedBoardId = createdBoard.board_id;
          selectedNoteId = null;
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
      selectedBoardId = null;
      selectedNoteId = null;
      window.location.hash = "#/";
    });

    page.querySelectorAll("[data-note-form]").forEach((form) => {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const data = prepareNotePayload(event.currentTarget);
        const mode = event.currentTarget.dataset.noteForm;

        if (mode === "edit") {
          const noteId = data.note_id;
          delete data.note_id;
          await noteService.updateNote(noteId, data);
          selectedNoteId = noteId;
        } else {
          const note = await noteService.createNote(selectedBoardId, data);
          selectedNoteId = note.note_id;
        }

        replyTargetId = null;
        window.location.hash = `${boardUrl(selectedBoardId)}?note=${encodeURIComponent(selectedNoteId)}`;
      });
    });

    page.querySelector("[data-delete-note-id]")?.addEventListener("click", async (event) => {
      if (!window.confirm("Remove this note?")) {
        return;
      }

      await noteService.deleteNote(event.currentTarget.dataset.deleteNoteId);
      selectedNoteId = null;
      replyTargetId = null;
      context.rerender();
    });

    page.querySelectorAll("[data-reply-message-id]").forEach((button) => {
      button.addEventListener("click", () => {
        replyTargetId = button.dataset.replyMessageId;
        context.rerender();
      });
    });

    page.querySelector("[data-message-form='create']")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = getFormData(event.currentTarget);
      data.note_id = selectedNoteId;
      data.anonymous = Boolean(event.currentTarget.elements.anonymous.checked);

      if (!data.parent_message_id) {
        delete data.parent_message_id;
      }

      await messageService.createMessage(data);
      replyTargetId = null;
      context.rerender();
    });

    page.querySelectorAll("[data-edit-message-id]").forEach((button) => {
      button.addEventListener("click", () => {
        page.querySelector(`[data-message-edit-form="${button.dataset.editMessageId}"]`)?.classList.remove("is-hidden");
      });
    });

    page.querySelectorAll("[data-cancel-message-edit]").forEach((button) => {
      button.addEventListener("click", () => {
        page.querySelector(`[data-message-edit-form="${button.dataset.cancelMessageEdit}"]`)?.classList.add("is-hidden");
      });
    });

    page.querySelectorAll("[data-message-edit-form]").forEach((form) => {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        await messageService.updateMessage(event.currentTarget.dataset.messageEditForm, getFormData(event.currentTarget));
        context.rerender();
      });
    });

    page.querySelectorAll("[data-delete-message-id]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!window.confirm("Remove this message?")) {
          return;
        }

        await messageService.deleteMessage(button.dataset.deleteMessageId);
        context.rerender();
      });
    });

    page.querySelector("[data-access-grant-form]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = getFormData(event.currentTarget);
      data.user_id = Number(data.user_id);
      await accessService.grantAccess(pageData.board.board_id, data);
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
