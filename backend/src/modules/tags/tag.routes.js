const express = require("express");

const tagController = require("./tag.controller");
const { asyncHandler } = require("../../utils/http");
const { requireAuth } = require("../../middleware/authMiddleware");
const validateRequest = require("../../middleware/validateRequest");

const router = express.Router();

router.get("/tags", asyncHandler(tagController.listTags)); /* params are: (request, response, next function (optional)) */
router.post(
  "/tags",
  requireAuth,
  validateRequest({ body: { tag_name: { required: true, type: "string", minLength: 1, maxLength: 100 } } }),
  asyncHandler(tagController.createTag)
);
router.post(
  "/boards/:id/tags",
  requireAuth,
  validateRequest({ params: { id: { required: true, type: "number" } } }),
  asyncHandler(tagController.attachTags)
);

module.exports = router;
