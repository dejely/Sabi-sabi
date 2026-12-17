const paths = {
  home: "M3 10 12 3l9 7v11h-6v-7H9v7H3Z",
  dashboard: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  admin: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
  login: "M14 3h7v18h-7M3 12h13m-5-5 5 5-5 5",
  logout: "M10 3H3v18h7m-2-9h13m-5-5 5 5-5 5",
};

export function Icon(name) {
  return `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="${paths[name]}" />
  </svg>`;
}
