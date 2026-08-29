const asyncHandler = require('../utils/asyncHandler');
const searchService = require('../services/search.service');

const search = asyncHandler(async (req, res) => {
  const results = await searchService.searchAll(req.user.id, req.query.q);
  res.json({ success: true, data: results });
});

module.exports = { search };
