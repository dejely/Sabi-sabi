import { escapeHtml } from "../../utils/html.js";

const colors = ["#fff0a8", "#d8f4df", "#ddecff", "#fff8dd", "#ffe1df"];

export function LiteralBoard(notes, selectedNoteId) {
  if (!notes.length) {
    return `<div class="empty-state">No notes are pinned on this board yet.</div>`;
  }

  return notes
    .map((note, index) => {
      const x = `${8 + (index * 19) % 58}%`;
      const y = `${10 + (index * 23) % 56}%`;
      const tilt = index % 2 === 0 ? "-2deg" : "1.6deg";
      const color = colors[index % colors.length];

      return `
        <button
          class="sticky-note ${Number(selectedNoteId) === Number(note.note_id) ? "is-selected" : ""}"
          type="button"
          data-note-id="${note.note_id}"
          style="--x: ${x}; --y: ${y}; --note-color: ${color}; --tilt: ${tilt};"
        >
          <h3>${escapeHtml(note.note_name)}</h3>
          <p>${escapeHtml(note.note_content)}</p>
          <span class="note-author">${escapeHtml(note.username)} - ${escapeHtml(note.status)}</span>
        </button>
      `;
    })
    .join("");
}
