export function renderDashboardPage() {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="dashboard-container">
      <h1>USER DB</h1>
      
      <!-- Action Buttons -->
      <div class="button-section">
        <button id="create-board-btn" class="action-btn">Create Board</button>
        <button id="view-personal-btn" class="action-btn">View Personal Boards</button>
        <button id="view-public-btn" class="action-btn">View Public Boards</button>
      </div>

      <!-- Personal Boards Section -->
      <section id="personal-section" class="boards-section">
        <h2>Personal Boards</h2>
        <table class="boards-table">
          <thead>
            <tr>
              <th>NO.</th>
              <th>NAME</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody id="personal-boards-body">
            <!-- Personal boards will be rendered here -->
          </tbody>
        </table>
      </section>

      <!-- Public Boards Section -->
      <section id="public-section" class="boards-section">
        <h2>Public Boards</h2>
        <table class="boards-table">
          <thead>
            <tr>
              <th>NO.</th>
              <th>NAME</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody id="public-boards-body">
            <!-- Public boards will be rendered here -->
          </tbody>
        </table>
      </section>
    </div>
  `;

  // attach event listeners
  attachDashboardEventListeners();
  
  // render static boards for now
  renderStaticBoards();
}

function attachDashboardEventListeners() {
  document.getElementById('create-board-btn')?.addEventListener('click', () => {
    window.location.hash = '#/create-board';
  });

  document.getElementById('view-personal-btn')?.addEventListener('click', () => {
    scrollToSection('personal-section');
  });

  document.getElementById('view-public-btn')?.addEventListener('click', () => {
    scrollToSection('public-section');
  });
}

function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
}

function renderStaticBoards() {
  // static personal boards for now
  const personalBoards = [
    { id: 1, name: 'My Notes Board' },
    { id: 2, name: 'Study Materials' },
    { id: 3, name: 'Project Ideas' }
  ];

  // static public boards for now
  const publicBoards = [
    { id: 4, name: 'Class Discussions' },
    { id: 5, name: 'General Topics' }
  ];

  // render personal boards
  const personalBody = document.getElementById('personal-boards-body');
  personalBody.innerHTML = personalBoards.map((board, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${board.name}</td>
      <td>
        <button class="action-link" onclick="window.location.hash = '#/board/${board.id}'">View</button>
        <button class="action-link" onclick="editBoard(${board.id})">Edit</button>
        <button class="action-link delete" onclick="deleteBoard(${board.id})">Delete</button>
      </td>
    </tr>
  `).join('');

  // render public boards
  const publicBody = document.getElementById('public-boards-body');
  publicBody.innerHTML = publicBoards.map((board, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${board.name}</td>
      <td>
        <button class="action-link" onclick="window.location.hash = '#/board/${board.id}'">View</button>
      </td>
    </tr>
  `).join('');
}

// action handlers
window.editBoard = function(boardId) {
  console.log('Edit board:', boardId);
  // TODO: implement edit functionality
};

window.deleteBoard = function(boardId) {
  if (confirm('Are you sure you want to delete this board?')) {
    console.log('Delete board:', boardId);
    // TODO: implement delete functionality
  }
};