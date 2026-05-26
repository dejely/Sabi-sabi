import { register } from "../services/authService.js";
import { getFormData } from "../utils/html.js";

export const RegisterPage = {
  async render() {
    return `
      <section class="auth-card">
        <h1>Register</h1>
        <p>Create a user account for posting boards, notes, and replies.</p>
        <form data-register-form class="compose-card">
          <label>Username<input name="username" required minlength="2" /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label>Password<input name="password" type="password" required minlength="8" /></label>
          <button class="primary-button" type="submit">Register</button>
          <a href="#/login">Already have an account?</a>
          <div data-form-message></div>
        </form>
      </section>
    `;
  },
  afterRender(context, page) {
    page.querySelector("[data-register-form]").addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = page.querySelector("[data-form-message]");

      try {
        await register(getFormData(event.currentTarget));
        window.location.hash = "#/";
        context.rerender();
      } catch (error) {
        message.innerHTML = `<div class="notice is-error">${error.message}</div>`;
      }
    });
  },
};
