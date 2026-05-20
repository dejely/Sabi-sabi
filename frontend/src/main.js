// frontend/src/main.js

import { renderHomepage } from './pages/HomePage.js';
import { renderLoginPage } from './pages/LoginPage.js';
import { renderRegisterPage } from './pages/RegisterPage.js';
import { renderDashboardPage } from './pages/DashboardPage.js';
import { renderCreateBoardPage } from './pages/CreateBoardPage.js';

// simple router
function router() {
  const hash = window.location.hash.slice(1) || '/home';
  
  if (hash === '/home') {
    renderHomepage();
  } else if (hash === '/login') {
    renderLoginPage();
  } else if (hash === '/register') {
    renderRegisterPage();
  } else if (hash === '/dashboard') {
    renderDashboardPage();
  } else if (hash === '/create-board') {
    renderCreateBoardPage();
  } else {
    renderHomepage(); // default to home
  }
}

// listen for hash changes
window.addEventListener('hashchange', router);

// initialize
router();