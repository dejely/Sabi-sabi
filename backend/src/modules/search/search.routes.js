const express = require("express");

const searchController = require("./search.controller");
const { asyncHandler } = require("../../utils/http");

const router = express.Router();

router.get("/search", asyncHandler(searchController.search)); /* params are: (request, response, next function (optional)) */

module.exports = router;
