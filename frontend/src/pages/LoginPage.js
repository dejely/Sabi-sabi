import { login } from "../services/authService.js";
import { getFormData } from "../utils/html.js";

export const LoginPage = {
  async render() {
    return `
      <section class="auth-card">
        <h1>Login</h1>
        <p>Use seeded users or a newly registered account.</p>
        <form data-login-form class="compose-card">
          <label>Email<input name="email" type="email" required value="admin@local.dev" /></label>
          <label>Password<input name="password" type="password" required value="password123" /></label>
          <button class="primary-button" type="submit">Login</button>
          <a href="#/register">Create an account</a>
          <div data-form-message></div>
        </form>
      </section>
    `;
  },
  afterRender(context, page) {
    page.querySelector("[data-login-form]").addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = page.querySelector("[data-form-message]");

      try {
        await login(getFormData(event.currentTarget));
        window.location.hash = "#/";
        context.rerender();
      } catch (error) {
        message.innerHTML = `<div class="notice is-error">${error.message}</div>`;
      }
    });
  },
};
