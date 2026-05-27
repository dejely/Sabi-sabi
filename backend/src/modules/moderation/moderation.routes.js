const express = require("express");

const moderationController = require("./moderation.controller");
const { asyncHandler } = require("../../utils/http");
const { requireAdmin, requireAuth } = require("../../middleware/authMiddleware");
const validateRequest = require("../../middleware/validateRequest");

const router = express.Router();

router.get(
  "/moderation/queue",
  requireAuth,
  requireAdmin,
  asyncHandler(moderationController.getQueue)
); /* params are: (request, response, next function (optional)) */
router.patch(
  "/moderation/:type/:id/status",
  requireAuth,
  requireAdmin,
  validateRequest({
    params: {
      type: { required: true, type: "string", enum: ["board", "note", "message"] },
      id: { required: true, type: "number" },
    },
    body: {
      status: { required: true, type: "string", enum: ["pending", "opened", "closed", "removed"] },
    },
  }),
  asyncHandler(moderationController.updateStatus)
);

module.exports = router;
