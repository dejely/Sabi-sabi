// frontend/src/main.js

import { renderHomepage } from './pages/HomePage.js';
import { renderLoginPage } from './pages/LoginPage.js';
import { renderRegisterPage } from './pages/RegisterPage.js';
import { renderDashboardPage } from './pages/DashboardPage.js';
import { renderCreateBoardPage } from './pages/CreateBoardPage.js';
import { renderAdminPage } from './pages/AdminPage.js';
import { renderBoardPage } from './pages/BoardPage.js';
import { renderCreateNotePage } from './pages/CreateNotePage.js';

// simple router
function router() {
  const hash = window.location.hash.slice(1) || '/home';
  
  if (hash.startsWith('/create-note/')) {   // handle note routes like /create-note/1
    const boardId = hash.split('/')[2];
    renderCreateNotePage(boardId);
  } else if (hash.startsWith('/board/')) {  // handle board routes like /board/1
    const boardId = hash.split('/')[2];
    renderBoardPage(boardId);
  } else if (hash === '/home') {
    renderHomepage();
  } else if (hash === '/login') {
    renderLoginPage();
  } else if (hash === '/register') {
    renderRegisterPage();
  } else if (hash === '/dashboard') {
    renderDashboardPage();
  } else if (hash === '/create-board') {
    renderCreateBoardPage();
  } else if (hash === '/admin') {
    renderAdminPage();
  } else {
    renderHomepage(); // default to home
  }
}

// listen for hash changes
window.addEventListener('hashchange', router);

// initialize
router();