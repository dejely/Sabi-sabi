import { bindThread, MessageThread } from "../components/message/MessageThread.js";
import { boardService } from "../services/boardService.js";
import { messageService } from "../services/messageService.js";
import { noteService } from "../services/noteService.js";
import { boardUrl, escapeHtml } from "../utils/html.js";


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
      context.data = { note, board, messages, error: "" };
    } catch (error) {
      context.data = { note: null, board: null, messages: [], error: error.message };
    }

    const { note, board, messages, error } = context.data;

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
    if (context.data.note) bindThread(page, context.data.messages, context.data.note.note_id, context.rerender);
  },
};
