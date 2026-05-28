import { Navbar } from "./components/layout/Navbar.js";
import { getCurrentUser } from "./services/api.js";
import { logout } from "./services/authService.js";
import { AdminPage } from "./pages/AdminPage.js";
import { BoardPage } from "./pages/BoardPage.js";
import { DashboardPage } from "./pages/DashboardPage.js";
import { HomePage } from "./pages/HomePage.js";
import { LoginPage } from "./pages/LoginPage.js";
import { NotePage } from "./pages/NotePage.js";
import { RegisterPage } from "./pages/RegisterPage.js";
import { SearchPage } from "./pages/SearchPage.js";

const routes = [
  { match: (path) => path === "/" || path === "", page: HomePage },
  { match: (path) => path.startsWith("/boards/"), page: BoardPage },
  { match: (path) => path.startsWith("/notes/"), page: NotePage },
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

function getRouteLocation() {
  const fullPath = getPath();
  const [path, queryString = ""] = fullPath.split("?");

  return {
    fullPath,
    path: path || "/",
    query: new URLSearchParams(queryString),
  };
}

export async function renderRoute() {
  const routeLocation = getRouteLocation();
  const user = getCurrentUser();
  const route = routes.find((candidate) => candidate.match(routeLocation.path)) || routes[0];
  const context = { ...routeLocation, user, rerender: renderRoute };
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
