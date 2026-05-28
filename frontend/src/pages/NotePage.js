import { MessageThread } from "../components/message/MessageThread.js";
import { boardService } from "../services/boardService.js";
import { messageService } from "../services/messageService.js";
import { noteService } from "../services/noteService.js";
import { boardUrl, escapeHtml, getFormData } from "../utils/html.js";

let noteData = { note: null, board: null, messages: [], error: "" };

function getNoteId(path) {
  const match = path.match(/^\/notes\/(\d+)/);
  return match ? match[1] : null;
}

export const NotePage = {
  async render(context) {
    const noteId = getNoteId(context.path);

    try {
      const note = await noteService.getNote(noteId);
      const [board, messages] = await Promise.all([
        boardService.getBoard(note.board_id),
        messageService.getMessages({ noteId }),
      ]);
      noteData = { note, board, messages, error: "" };
    } catch (error) {
      noteData = { note: null, board: null, messages: [], error: error.message };
    }

    const { note, board, messages, error } = noteData;

    if (error) {
      return `<div class="notice is-error">${escapeHtml(error)}</div>`;
    }

    return `
      <header class="topbar">
        <div class="title-group">
          <h1>${escapeHtml(note.note_name)}</h1>
          <p>${escapeHtml(board?.title || "Board note")}</p>
        </div>
        <a class="primary-button as-link" href="${boardUrl(note.board_id)}?note=${encodeURIComponent(note.note_id)}">Open board</a>
      </header>
      <section class="panel note-detail">
        <p>${escapeHtml(note.note_content)}</p>
      </section>
      <section class="note-thread-wrap">
        ${MessageThread(note, messages, context.user, board)}
      </section>
    `;
  },
  afterRender(context, page) {
    page.querySelector("[data-message-form='create']")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = getFormData(event.currentTarget);
      data.note_id = noteData.note.note_id;
      data.anonymous = Boolean(event.currentTarget.elements.anonymous.checked);
      if (!data.parent_message_id) {
        delete data.parent_message_id;
      }
      await messageService.createMessage(data);
      context.rerender();
    });
  },
};
