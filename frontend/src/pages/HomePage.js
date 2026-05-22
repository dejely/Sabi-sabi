export function renderHomepage() {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="container">
      <!-- Header with login icon -->
      <header class="header">
        <a href="#/login" class="login-icon" title="Login">Icon</a>
      </header>

      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="board-section">
          <h2 id="board-name">Board Name</h2>
          <div class="filter-buttons">
            <button class="filter-btn" id="filter-date">Filter by date</button>
            <button class="filter-btn" id="filter-tags">Filter by tags</button>
          </div>
        </div>
      </aside>

      <!-- Main board area -->
      <main class="board-area">
        <div id="notes-container" class="notes-container">
          <!-- Notes will be rendered here -->
        </div>
        <!-- Temporary link to dashboard -->
        <div style="margin-top: 20px; text-align: center;">
          <a href="#/dashboard" class="temp-link">Go to Dashboard (Temporary)</a>
          <br>
          <a href="#/admin" class="temp-link">Go to Admin Dashboard (Temporary)</a>
        </div>
        </div>
      </main>
    </div>
  `;

  // Attach event listeners
  attachEventListeners();
  
  // Render static notes
  renderStaticNotes();
}

function attachEventListeners() {
  document.getElementById('filter-date')?.addEventListener('click', filterByDate);
  document.getElementById('filter-tags')?.addEventListener('click', filterByTags);
}

function filterByDate() {
  console.log('Filter by date clicked');
}

function filterByTags() {
  console.log('Filter by tags clicked');
}

function renderStaticNotes() {
  const staticNotes = [
    {
      id: 1,
      title: 'First Note',
      content: 'This is the content of the first note',
      date: '2026-05-20'
    },
    {
      id: 2,
      title: 'Second Note',
      content: 'This is the content of the second note',
      date: '2026-05-19'
    },
    {
      id: 3,
      title: 'Third Note',
      content: 'This is the content of the third note',
      date: '2026-05-18'
    }
  ];
  
  const notesContainer = document.getElementById('notes-container');
  
  notesContainer.innerHTML = staticNotes.map(note => `
    <div class="note-card">
      <h3>${note.title}</h3>
      <p>${note.content}</p>
      <small>${note.date}</small>
    </div>
  `).join('');
}