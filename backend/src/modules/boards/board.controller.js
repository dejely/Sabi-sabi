const boardService = require("./board.service");

async function listPublicBoards(req, res) {
  const boards = await boardService.getPublicBoards(req.user);
  res.json({ data: boards });
}

async function getBoard(req, res) {
  const board = await boardService.getBoardById(req.params.id, req.user);
  res.json({ data: board });
}

async function createBoard(req, res) {
  const board = await boardService.createBoard(req.body, req.user);
  res.status(201).json({ data: board });
}

async function updateBoard(req, res) {
  const board = await boardService.updateBoard(req.params.id, req.body, req.user);
  res.json({ data: board });
}

async function deleteBoard(req, res) {
  await boardService.deleteBoard(req.params.id, req.user);
  res.status(204).send();
}

async function listMyBoards(req, res) {
  const boards = await boardService.getUserBoards(req.user.user_id);
  res.json({ data: boards });
}

module.exports = {
  createBoard,
  deleteBoard,
  getBoard,
  listMyBoards,
  listPublicBoards,
  updateBoard,
};
