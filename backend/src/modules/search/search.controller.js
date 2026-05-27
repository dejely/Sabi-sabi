const searchService = require("./search.service");

async function search(req, res) {
  const results = await searchService.search(req.query);
  res.json({ data: results });
}

module.exports = {
  search,
};
