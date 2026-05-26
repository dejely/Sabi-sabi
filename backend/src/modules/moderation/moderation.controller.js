const moderationService = require("./moderation.service");

async function getQueue(req, res) {
  const queue = await moderationService.getQueue();
  res.json({ data: queue });
}

async function updateStatus(req, res) {
  await moderationService.updateStatus(req.params.type, req.params.id, req.body.status);
  res.json({ message: "Status updated" });
}

module.exports = {
  getQueue,
  updateStatus,
};
