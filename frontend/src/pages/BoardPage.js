export function renderBoardPage(boardId) {
  const app = document.getElementById('app');
  
  // Get board data (static for now)
  const boards = {
    1: { id: 1, name: 'My Notes Board', description: 'A collection of my notes' },
    2: { id: 2, name: 'Study Materials', description: 'Study materials and resources' },
    3: { id: 3, name: 'Project Ideas', description: 'Ideas for future projects' },
    4: { id: 4, name: 'Class Discussions', description: 'discussions in class' },
    5: { id: 5, name: 'General Topics', description: 'random' },
  };
  
  const board = boards[boardId] || { id: boardId, name: 'Board Not Found', description: '' };
  
  app.innerHTML = `
    <div class="board-container">
      <!-- Header -->
      <header class="board-header">
        <button id="back-btn" class="back-btn">← Back to Dashboard</button>
      </header>

      <!-- Board Info -->
      <div class="board-info">
        <h1>${board.name}</h1>
        <p>${board.description}</p>
      </div>

      <!-- Board Actions -->
      <div class="board-actions">
        <button id="add-note-btn" class="action-btn">Add Note</button>
        <button id="edit-board-btn" class="action-btn">Edit Board</button>
        <button id="delete-board-btn" class="action-btn delete">Delete Board</button>
      </div>

      <!-- Notes in this Board -->
      <section class="board-notes">
        <h2>Notes</h2>
        <div id="board-notes-container" class="notes-container">
          <!-- Notes will be rendered here -->
        </div>
      </section>
    </div>
  `;

  // attach event listeners
  attachBoardEventListeners(boardId);
  
  // render board notes
  renderBoardNotes(boardId);
}

function attachBoardEventListeners(boardId) {
  document.getElementById('back-btn')?.addEventListener('click', () => {
    window.location.hash = '#/dashboard';
  });

  document.getElementById('add-note-btn')?.addEventListener('click', () => {
    // console.log('Add note to board:', boardId);
    window.location.hash = `#/create-note/${boardId}`;
  });

  document.getElementById('edit-board-btn')?.addEventListener('click', () => {
    console.log('Edit board:', boardId);
    // TODO: open edit board form
  });

  document.getElementById('delete-board-btn')?.addEventListener('click', () => {
    if (confirm('Are you sure you want to delete this board?')) {
      console.log('Delete board:', boardId);
      window.location.hash = '#/dashboard';
    }
  });
}

function renderBoardNotes(boardId) {
  // static notes for each board
  const boardNotes = {
    1: [
      { id: 1, title: 'Note 1', content: 'Content of note 1', date: '2026-05-20' },
      { id: 2, title: 'Note 2', content: 'Content of note 2', date: '2026-05-19' }
    ],
    2: [
      { id: 3, title: 'Study Topic 1', content: 'Study notes for topic 1', date: '2026-05-18' },
      { id: 4, title: 'Study Topic 2', content: 'Study notes for topic 2', date: '2026-05-17' }
    ],
    3: [
      { id: 5, title: 'Project Idea 1', content: 'Details for project idea 1', date: '2026-05-16' }
    ]
  };

  const notes = boardNotes[boardId] || [];
  const notesContainer = document.getElementById('board-notes-container');

  if (notes.length === 0) {
    notesContainer.innerHTML = '<p class="no-notes">No notes in this board yet</p>';
    return;
  }

  notesContainer.innerHTML = notes.map(note => `
    <div class="note-card">
      <h3>${note.title}</h3>
      <p>${note.content}</p>
      <small>${note.date}</small>
      <div class="note-actions">
        <button class="small-btn">Edit</button>
        <button class="small-btn delete">Delete</button>
      </div>
    </div>
  `).join('');
}