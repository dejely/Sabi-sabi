export function renderCreateNotePage(boardId) {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="create-note-container">
      <h1>Create New Note</h1>
      
      <form id="create-note-form">
        <div class="form-group">
          <label for="note-title">Note Title:</label>
          <input type="text" id="note-title" name="note-title" required>
        </div>

        <div class="form-group">
          <label for="note-content">Content:</label>
          <textarea id="note-content" name="note-content" rows="10" required></textarea>
        </div>

        <div class="form-group">
          <label for="note-tags">Tags (comma separated):</label>
          <input type="text" id="note-tags" name="note-tags" placeholder="e.g. important, urgent, study">
        </div>

        <div class="form-group">
          <label for="note-visibility">Visibility:</label>
          <select id="note-visibility" name="note-visibility" required>
            <option value="">-- Select Visibility --</option>
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
        </div>

        <div class="form-buttons">
          <button type="submit" class="btn-primary">Create Note</button>
          <button type="button" class="btn-secondary" id="cancel-btn">Cancel</button>
        </div>
      </form>
    </div>
  `;

  // Attach event listeners
  document.getElementById('create-note-form')?.addEventListener('submit', (e) => handleCreateNote(e, boardId));
  document.getElementById('cancel-btn')?.addEventListener('click', () => {
    window.location.hash = `#/board/${boardId}`;
  });
}

function handleCreateNote(e, boardId) {
  e.preventDefault();
  
  const noteTitle = document.getElementById('note-title').value;
  const noteContent = document.getElementById('note-content').value;
  const noteTags = document.getElementById('note-tags').value;
  const noteVisibility = document.getElementById('note-visibility').value;
  
  console.log('Create note:', {
    title: noteTitle,
    content: noteContent,
    tags: noteTags,
    visibility: noteVisibility,
    boardId: boardId
  });
  
  // TODO: send to backend API
  alert('Note created successfully!');
  window.location.hash = `#/board/${boardId}`;
}