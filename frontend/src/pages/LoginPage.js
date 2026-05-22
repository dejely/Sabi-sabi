export function renderLoginPage() {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="container">
      <h1>Login</h1>
      
      <form id="login-form">
        <div>
          <label for="email">Email:</label>
          <input type="email" id="email" name="email" required>
        </div>

        <div>
          <label for="password">Password:</label>
          <input type="password" id="password" name="password" required>
        </div>

        <button type="submit">Login</button>
      </form>

      <p>Don't have an account? <a href="#/register" class="nav-link">Sign up here</a></p>
      <p><a href="#/home" class="nav-link">Back to Home</a></p>
    </div>
  `;

  // attach event listeners
  document.getElementById('login-form')?.addEventListener('submit', handleLogin);
  attachNavLinks();
}

function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  console.log('Login attempt:', { email, password });
  
  // TODO: send to backend API later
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