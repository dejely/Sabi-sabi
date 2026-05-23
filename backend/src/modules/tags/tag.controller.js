const tagService = require("./tag.service");

async function listTags(req, res) {
  const tags = await tagService.getTags();
  res.json({ data: tags });
}

async function createTag(req, res) {
  const tag = await tagService.createTag(req.body);
  res.status(201).json({ data: tag });
}

async function attachTags(req, res) {
  const tags = await tagService.attachTags(req.params.id, req.body.tags, req.user);
  res.json({ data: tags });
}

module.exports = {
  attachTags,
  createTag,
  listTags,
};
