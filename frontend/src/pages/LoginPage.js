import { login } from "../services/authService.js";
import { getFormData } from "../utils/html.js";

export const LoginPage = {
  async render() {
    return `
      <section class="auth-card">
        <h1>Log in</h1>
        <p>Log in to pin notes and join conversations.</p>
        <form data-login-form class="compose-card">
          <label>Email<input name="email" type="email" required autocomplete="username" placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" required autocomplete="current-password" /></label>
          <button class="primary-button" type="submit">Log in</button>
          <a href="#/register">Create an account</a>
          <div data-form-message role="alert"></div>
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
      } catch (error) {
        message.className = "notice is-error";
        message.textContent = error.message;
      }
    });
  },
};
