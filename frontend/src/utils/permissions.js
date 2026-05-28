export function isAdmin(user) {
  return user?.role === "admin";
}

export function canManageBoard(board, user) {
  if (!board || !user) {
    return false;
  }

  return isAdmin(user) || Number(board.user_id) === Number(user.user_id) || board.current_user_role === "owner";
}

export function canEditBoard(board, user) {
  if (!board || !user) {
    return false;
  }

  return canManageBoard(board, user) || board.current_user_role === "editor";
}

export function canEditNote(note, user, board) {
  if (!note || !user) {
    return false;
  }

  return isAdmin(user) || Number(note.user_id) === Number(user.user_id) || canEditBoard(board, user);
}

export function canEditMessage(message, user, board) {
  if (!message || !user) {
    return false;
  }

  return isAdmin(user) || Number(message.user_id) === Number(user.user_id) || canEditBoard(board, user);
}
