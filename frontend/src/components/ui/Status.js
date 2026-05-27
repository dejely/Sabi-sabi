import { escapeHtml } from "../../utils/html.js";

export function LoadingState(message = "Loading") {
  return `<div class="notice">${escapeHtml(message)}...</div>`;
}

export function ErrorMessage(message) {
  return `<div class="notice is-error">${escapeHtml(message)}</div>`;
}

export function EmptyState(message) {
  return `<div class="notice">${escapeHtml(message)}</div>`;
}
