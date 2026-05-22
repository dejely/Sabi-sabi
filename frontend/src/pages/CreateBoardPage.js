export function renderCreateBoardPage() {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="create-board-container">
      <h1>Create New Board</h1>
      
      <form id="create-board-form">
        <div class="form-group">
          <label for="board-name">Board Name:</label>
          <input type="text" id="board-name" name="board-name" required>
        </div>

        <div class="form-group">
          <label for="board-description">Description:</label>
          <textarea id="board-description" name="board-description" rows="5"></textarea>
        </div>

        <div class="form-group">
          <label for="board-type">Board Type:</label>
          <select id="board-type" name="board-type" required>
            <option value="">-- Select Type --</option>
            <option value="personal">Personal</option>
            <option value="public">Public</option>
          </select>
        </div>

        <div class="form-buttons">
          <button type="submit" class="btn-primary">Create Board</button>
          <button type="button" class="btn-secondary" id="cancel-btn">Cancel</button>
        </div>
      </form>
    </div>
  `;

  // Attach event listeners
  document.getElementById('create-board-form')?.addEventListener('submit', handleCreateBoard);
  document.getElementById('cancel-btn')?.addEventListener('click', () => {
    window.location.hash = '#/dashboard';
  });
}

function handleCreateBoard(e) {
  e.preventDefault();
  
  const boardName = document.getElementById('board-name').value;
  const boardDescription = document.getElementById('board-description').value;
  const boardType = document.getElementById('board-type').value;
  
  console.log('Create board:', { boardName, boardDescription, boardType });
  
  // TODO: Send to backend API
  alert('Board created successfully!');
  window.location.hash = '#/dashboard';
}