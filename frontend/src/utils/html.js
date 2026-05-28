export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function formatDate(value) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function getFormData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

export function parseTags(value) {
  return Array.from(
    new Set(
      String(value || "")
        .split(",")
        .map((tag) => tag.trim().toLowerCase().replace(/[^a-z0-9-]/g, ""))
        .filter(Boolean)
    )
  );
}

export function formatTags(tags = []) {
  return tags.map((tag) => String(tag || "").trim()).filter(Boolean).join(", ");
}

export function boardUrl(boardId) {
  return `#/boards/${encodeURIComponent(boardId)}`;
}

export function noteUrl(note) {
  return note?.note_id ? `#/notes/${encodeURIComponent(note.note_id)}` : "#/";
}
