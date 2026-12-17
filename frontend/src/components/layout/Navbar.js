import { escapeHtml } from "../../utils/html.js";
import { isAdmin } from "../../utils/permissions.js";
import { Icon } from "../ui/Icon.js";

export function Navbar(user, path) {
  const links = [
    ["home", "Home", "/"],
    ["dashboard", "Dashboard", "/dashboard"],
    ["search", "Search", "/search"],
  ];
  if (isAdmin(user)) links.push(["admin", "Moderation", "/admin"]);
  if (!user) links.push(["login", "Log in", "/login"]);

  const active = /^\/(boards|notes)\//.test(path) ? "/" : path;
  return `
    <aside class="sidebar">
      <a class="brand" href="#/">
        <span class="brand-mark" aria-hidden="true">S</span>
        <div>
          <p class="brand-title">Sabi-sabi</p>
          <p class="brand-subtitle">${escapeHtml(user?.username ?? "Guest")}</p>
        </div>
      </a>
      <nav class="nav-list" aria-label="Main navigation">
        ${links.map(([icon, label, url]) => `
          <a class="nav-item" href="#${url}" ${active === url ? 'aria-current="page"' : ""}>
            ${Icon(icon)} ${label}
          </a>`).join("")}
        ${user ? `<button class="nav-item" type="button" data-action="logout">${Icon("logout")} Log out</button>` : ""}
      </nav>
    </aside>
  `;
}
