import { apiRequest, setAuth } from "./api.js";

export async function register(data) {
  const auth = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
  setAuth(auth);
  return auth;
}

export async function login(data) {
  const auth = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
  setAuth(auth);
  return auth;
}

export async function getMe() {
  return apiRequest("/auth/me");
}

export function logout() {
  setAuth(null);
}
