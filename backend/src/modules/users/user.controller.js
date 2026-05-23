const boardService = require("../boards/board.service");
const noteService = require("../notes/note.service");

async function dashboard(req, res) {
  const [boards, notes] = await Promise.all([
    boardService.getUserBoards(req.user.user_id),
    noteService.getUserNotes(req.user.user_id),
  ]);

  res.json({ data: { boards, notes } });
}

module.exports = {
  dashboard,
};
