const accessService = require("./access.service");

async function listBoardAccess(req, res) {
  await accessService.requireBoardManage(req.params.id, req.user);
  const access = await accessService.getBoardAccess(req.params.id);
  res.json({ data: access });
}

async function grantAccess(req, res) {
  await accessService.requireBoardManage(req.params.id, req.user);
  const access = await accessService.grantAccess(req.params.id, req.body);
  res.status(201).json({ data: access });
}

async function updateAccess(req, res) {
  const entry = await accessService.getAccessById(req.params.id);

  if (!entry) {
    res.status(404).json({ message: "Access entry not found" });
    return;
  }

  await accessService.requireBoardManage(entry.board_id, req.user);
  const access = await accessService.updateAccess(req.params.id, req.body);
  res.json({ data: access });
}

async function removeAccess(req, res) {
  const entry = await accessService.getAccessById(req.params.id);

  if (!entry) {
    res.status(404).json({ message: "Access entry not found" });
    return;
  }

  await accessService.requireBoardManage(entry.board_id, req.user);
  await accessService.removeAccess(req.params.id);
  res.status(204).send();
}

module.exports = {
  grantAccess,
  listBoardAccess,
  removeAccess,
  updateAccess,
};
