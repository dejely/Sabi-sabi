import { Navbar } from "./components/layout/Navbar.js";
import { getCurrentUser } from "./services/api.js";
import { logout } from "./services/authService.js";
import { AdminPage } from "./pages/AdminPage.js";
import { BoardPage } from "./pages/BoardPage.js";
import { DashboardPage } from "./pages/DashboardPage.js";
import { HomePage } from "./pages/HomePage.js";
import { LoginPage } from "./pages/LoginPage.js";
import { RegisterPage } from "./pages/RegisterPage.js";
import { SearchPage } from "./pages/SearchPage.js";

const routes = [
  { match: (path) => path === "/" || path === "", page: HomePage },
  { match: (path) => path.startsWith("/boards/"), page: BoardPage },
  { match: (path) => path === "/dashboard", page: DashboardPage },
  { match: (path) => path === "/search", page: SearchPage },
  { match: (path) => path === "/admin", page: AdminPage },
  { match: (path) => path === "/login", page: LoginPage },
  { match: (path) => path === "/register", page: RegisterPage },
];

let root;

function getPath() {
  return window.location.hash.replace(/^#/, "") || "/";
}

export async function renderRoute() {
  const path = getPath();
  const user = getCurrentUser();
  const route = routes.find((candidate) => candidate.match(path)) || routes[0];
  const context = { path, user, rerender: renderRoute };
  const content = await route.page.render(context);

  root.innerHTML = `
    <div class="app-shell">
      ${Navbar(user)}
      <main class="main-view" id="page">${content}</main>
    </div>
  `;

  root.querySelector("[data-action='logout']")?.addEventListener("click", () => {
    logout();
    window.location.hash = "#/";
    renderRoute();
  });

  route.page.afterRender?.(context, root.querySelector("#page"));
}

export function startRouter(element) {
  root = element;
  window.addEventListener("hashchange", renderRoute);
  renderRoute();
}
