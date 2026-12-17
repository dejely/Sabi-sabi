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
let renderId = 0;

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
  const id = ++renderId;
  const previousPath = root.dataset.path;
  const routeLocation = getRouteLocation();
  const user = getCurrentUser();
  const route = routes.find((candidate) => candidate.match(routeLocation.path)) || routes[0];
  const context = { ...routeLocation, user, rerender: renderRoute };
  const content = await route.page.render(context);
  if (id !== renderId) return;
  root.dataset.path = context.path;
  if (previousPath !== context.path) window.scrollTo(0, 0);

  root.innerHTML = `
    <div class="app-shell">
      ${Navbar(user, context.path)}
      <main class="main-view" id="page">${content}</main>
    </div>
  `;

  root.querySelector("[data-action='logout']")?.addEventListener("click", () => {
    logout();
    if (window.location.hash !== "#/") {
      window.location.hash = "#/";
      return;
    }
    renderRoute();
  });

  route.page.afterRender?.(context, root.querySelector("#page"));
}

export function startRouter(element) {
  root = element;
  window.addEventListener("hashchange", renderRoute);
  renderRoute();
}
