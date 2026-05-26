const noteService = require("./note.service");

async function listPublicNotes(req, res) {
  const notes = await noteService.getPublicNotes();
  res.json({ data: notes });
}

async function listBoardNotes(req, res) {
  const notes = await noteService.getBoardNotes(req.params.boardId, req.user);
  res.json({ data: notes });
}

async function getNote(req, res) {
  const note = await noteService.getNoteById(req.params.id, req.user);
  res.json({ data: note });
}

async function createNote(req, res) {
  const note = await noteService.createNote(req.params.boardId, req.body, req.user);
  res.status(201).json({ data: note });
}

async function updateNote(req, res) {
  const note = await noteService.updateNote(req.params.id, req.body, req.user);
  res.json({ data: note });
}

async function deleteNote(req, res) {
  await noteService.deleteNote(req.params.id, req.user);
  res.status(204).send();
}

async function listMyNotes(req, res) {
  const notes = await noteService.getUserNotes(req.user.user_id);
  res.json({ data: notes });
}

module.exports = {
  createNote,
  deleteNote,
  getNote,
  listBoardNotes,
  listMyNotes,
  listPublicNotes,
  updateNote,
};
