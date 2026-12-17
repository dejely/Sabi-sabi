export function MessageForm() {
  return `
    <form class="thread-reply" data-message-form="create">
      <input type="hidden" name="parent_message_id" />
      <div class="reply-context">
        <span role="status" data-reply-hint></span>
        <button class="small-action" type="button" data-cancel-reply hidden>Cancel reply</button>
      </div>
      <label class="sr-only" for="messageContent">Reply</label>
      <textarea id="messageContent" name="content" required placeholder="Reply to this note"></textarea>
      <label class="toggle-row">
        <span>Anonymous</span>
        <input name="anonymous" type="checkbox" />
      </label>
      <button class="primary-button" type="submit">Reply</button>
    </form>
  `;
}
