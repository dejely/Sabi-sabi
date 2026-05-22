export function renderRegisterPage() {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="container">
      <h1>Sign Up</h1>
      
      <form id="signup-form">
        <div>
          <label for="username">Username:</label>
          <input type="text" id="username" name="username" required>
        </div>

        <div>
          <label for="email">Email:</label>
          <input type="email" id="email" name="email" required>
        </div>

        <div>
          <label for="password">Password:</label>
          <input type="password" id="password" name="password" required>
        </div>

        <div>
          <label for="confirm-password">Confirm Password:</label>
          <input type="password" id="confirm-password" name="confirm-password" required>
        </div>

        <button type="submit">Sign Up</button>
      </form>

      <p>Already have an account? <a href="#/login" class="nav-link">Login here</a></p>
      <p><a href="#/home" class="nav-link">Back to Home</a></p>
    </div>
  `;

  // Attach event listeners
  document.getElementById('signup-form')?.addEventListener('submit', handleRegister);
  attachNavLinks();
}

function handleRegister(e) {
  e.preventDefault();
  
  const username = document.getElementById('username').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirm-password').value;
  
  if (password !== confirmPassword) {
    alert('Passwords do not match!');
    return;
  }
  
  console.log('Register attempt:', { username, email, password });
  
  window.location.hash = '#/dashboard';
}

function attachNavLinks() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = e.target.getAttribute('href');
      window.location.hash = href;
    });
  });
}