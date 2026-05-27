const express = require("express");

const accessController = require("./access.controller");
const { asyncHandler } = require("../../utils/http");
const { requireAuth } = require("../../middleware/authMiddleware");
const validateRequest = require("../../middleware/validateRequest");

const router = express.Router();

router.get(
  "/boards/:id/access",
  requireAuth,
  validateRequest({ params: { id: { required: true, type: "number" } } }),
  asyncHandler(accessController.listBoardAccess)
);

router.post(
  "/boards/:id/access",
  requireAuth,
  validateRequest({
    params: { id: { required: true, type: "number" } },
    body: {
      user_id: { required: true, type: "number" },
      role: { type: "string", enum: ["owner", "editor", "viewer"] },
    },
  }),
  asyncHandler(accessController.grantAccess)
); /* params are: (request, response, next function (optional)) */

router.patch(
  "/access/:id",
  requireAuth,
  validateRequest({
    params: { id: { required: true, type: "number" } },
    body: { role: { required: true, type: "string", enum: ["owner", "editor", "viewer"] } },
  }),
  asyncHandler(accessController.updateAccess)
);

router.delete(
  "/access/:id",
  requireAuth,
  validateRequest({ params: { id: { required: true, type: "number" } } }),
  asyncHandler(accessController.removeAccess)
);

module.exports = router;
