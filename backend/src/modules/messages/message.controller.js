const messageService = require("./message.service");

async function listMessages(req, res) {
  const messages = await messageService.getMessages(
    {
      boardId: req.query.boardId,
      noteId: req.query.noteId,
    },
    req.user
  );
  res.json({ data: messages });
}

async function createMessage(req, res) {
  const message = await messageService.createMessage(req.body, req.user);
  res.status(201).json({ data: message });
}

async function updateMessage(req, res) {
  await messageService.updateMessage(req.params.id, req.body, req.user);
  res.json({ message: "Message updated" });
}

async function deleteMessage(req, res) {
  await messageService.deleteMessage(req.params.id, req.user);
  res.status(204).send();
}

module.exports = {
  createMessage,
  deleteMessage,
  listMessages,
  updateMessage,
};
