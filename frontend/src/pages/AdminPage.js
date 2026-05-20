export function renderAdminPage() {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="admin-container">
      <h1>ADMIN DASHBOARD</h1>
      
      <!-- Navigation -->
      <nav class="admin-nav">
        <button id="pending-boards-btn" class="admin-nav-btn active">Pending Boards</button>
        <button id="pending-notes-btn" class="admin-nav-btn">Pending Notes</button>
        <button id="reported-content-btn" class="admin-nav-btn">Reported Content</button>
      </nav>

      <!-- Pending Boards Section -->
      <section id="pending-boards-section" class="admin-section active">
        <h2>Pending Board Approvals</h2>
        <table class="admin-table">
          <thead>
            <tr>
              <th>NO.</th>
              <th>BOARD NAME</th>
              <th>CREATED BY</th>
              <th>TYPE</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody id="pending-boards-body">
            <!-- Pending boards will be rendered here -->
          </tbody>
        </table>
      </section>

      <!-- Pending Notes Section -->
      <section id="pending-notes-section" class="admin-section">
        <h2>Pending Note Approvals</h2>
        <table class="admin-table">
          <thead>
            <tr>
              <th>NO.</th>
              <th>NOTE TITLE</th>
              <th>POSTED BY</th>
              <th>BOARD</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody id="pending-notes-body">
            <!-- Pending notes will be rendered here -->
          </tbody>
        </table>
      </section>

      <!-- Reported Content Section -->
      <section id="reported-content-section" class="admin-section">
        <h2>Reported Content</h2>
        <table class="admin-table">
          <thead>
            <tr>
              <th>NO.</th>
              <th>CONTENT</th>
              <th>REPORTED BY</th>
              <th>REASON</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody id="reported-content-body">
            <!-- Reported content will be rendered here -->
          </tbody>
        </table>
      </section>
    </div>
  `;

  // attach event listeners
  attachAdminEventListeners();
  
  // render static hardcoded data
  renderPendingBoards();
  renderPendingNotes();
  renderReportedContent();
}

function attachAdminEventListeners() {
  document.getElementById('pending-boards-btn')?.addEventListener('click', () => {
    switchAdminSection('pending-boards-section');
  });

  document.getElementById('pending-notes-btn')?.addEventListener('click', () => {
    switchAdminSection('pending-notes-section');
  });

  document.getElementById('reported-content-btn')?.addEventListener('click', () => {
    switchAdminSection('reported-content-section');
  });
}

function switchAdminSection(sectionId) {
  // hide all sections
  document.querySelectorAll('.admin-section').forEach(section => {
    section.classList.remove('active');
  });
  
  // hide all buttons
  document.querySelectorAll('.admin-nav-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // show selected section
  document.getElementById(sectionId)?.classList.add('active');
  
  // highlight active button
  event.target.classList.add('active');
}

function renderPendingBoards() {
  const pendingBoards = [
    { id: 1, name: 'New Study Group', creator: 'john_doe', type: 'Public' },
    { id: 2, name: 'Book Club Discussion', creator: 'jane_smith', type: 'Public' },
    { id: 3, name: 'Project Collaboration', creator: 'mark_wilson', type: 'Private' }
  ];

  const boardsBody = document.getElementById('pending-boards-body');
  boardsBody.innerHTML = pendingBoards.map((board, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${board.name}</td>
      <td>${board.creator}</td>
      <td>${board.type}</td>
      <td>
        <button class="action-btn approve" onclick="approveBoard(${board.id})">Approve</button>
        <button class="action-btn delete" onclick="deleteBoard(${board.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderPendingNotes() {
  const pendingNotes = [
    { id: 1, title: 'Important Update', poster: 'user123', board: 'General Topics' },
    { id: 2, title: 'Discussion Point', poster: 'user456', board: 'Class Discussions' }
  ];

  const notesBody = document.getElementById('pending-notes-body');
  notesBody.innerHTML = pendingNotes.map((note, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${note.title}</td>
      <td>${note.poster}</td>
      <td>${note.board}</td>
      <td>
        <button class="action-btn approve" onclick="approveNote(${note.id})">Approve</button>
        <button class="action-btn delete" onclick="deleteNote(${note.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderReportedContent() {
  const reportedContent = [
    { id: 1, content: 'Inappropriate comment', reporter: 'user789', reason: 'Offensive language' },
    { id: 2, content: 'Spam post', reporter: 'user101', reason: 'Repetitive spam' }
  ];

  const reportedBody = document.getElementById('reported-content-body');
  reportedBody.innerHTML = reportedContent.map((content, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${content.content}</td>
      <td>${content.reporter}</td>
      <td>${content.reason}</td>
      <td>
        <button class="action-btn delete" onclick="deleteReportedContent(${content.id})">Remove</button>
        <button class="action-btn" onclick="ignoreReport(${content.id})">Ignore</button>
      </td>
    </tr>
  `).join('');
}

// action handlers
window.approveBoard = function(boardId) {
  console.log('Approve board:', boardId);
  alert('Board approved!');
  // TODO: call backend API
};

window.deleteBoard = function(boardId) {
  if (confirm('Are you sure you want to delete this board?')) {
    console.log('Delete board:', boardId);
    alert('Board deleted!');
    // TODO: call backend API
  }
};

window.approveNote = function(noteId) {
  console.log('Approve note:', noteId);
  alert('Note approved!');
  // TODO: call backend API
};

window.deleteNote = function(noteId) {
  if (confirm('Are you sure you want to delete this note?')) {
    console.log('Delete note:', noteId);
    alert('Note deleted!');
    // TODO: call backend API
  }
};

window.deleteReportedContent = function(contentId) {
  if (confirm('Are you sure you want to remove this content?')) {
    console.log('Delete reported content:', contentId);
    alert('Content removed!');
    // TODO: call backend API
  }
};

window.ignoreReport = function(contentId) {
  console.log('Ignore report:', contentId);
  alert('Report ignored!');
  // TODO: call backend API
};