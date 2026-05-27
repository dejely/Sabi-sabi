import { escapeHtml } from "../../utils/html.js";

export function Navbar(user) {
  const username = user ? escapeHtml(user.username) : "Guest";
  const authAction = user
    ? `<button class="nav-item" type="button" data-action="logout"><span class="nav-icon">X</span> Logout</button>`
    : `<a class="nav-item" href="#/login"><span class="nav-icon">L</span> Login</a>`;

  return `
    <aside class="sidebar" aria-label="Main navigation">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">S</div>
        <div>
          <p class="brand-title">Sabi-sabi</p>
          <p class="brand-subtitle">${username}</p>
        </div>
      </div>
      <nav class="nav-list">
        <a class="nav-item" href="#/"><span class="nav-icon">#</span> Home</a>
        <a class="nav-item" href="#/dashboard"><span class="nav-icon">D</span> Dashboard</a>
        <a class="nav-item" href="#/search"><span class="nav-icon">?</span> Search</a>
        <a class="nav-item" href="#/admin"><span class="nav-icon">M</span> Moderation</a>
        ${authAction}
      </nav>
      <section class="sidebar-card" aria-labelledby="dev-logins-title">
        <h2 id="dev-logins-title">Dev logins</h2>
        <p>Admin: admin@local.dev<br />Users share password: password123</p>
      </section>
    </aside>
  `;
}
