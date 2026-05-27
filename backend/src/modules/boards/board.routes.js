const express = require("express");

const boardController = require("./board.controller");
const { asyncHandler } = require("../../utils/http");
const { requireAuth } = require("../../middleware/authMiddleware");
const validateRequest = require("../../middleware/validateRequest");

const router = express.Router();

router.get("/public", asyncHandler(boardController.listPublicBoards));
router.get("/me", requireAuth, asyncHandler(boardController.listMyBoards));

router.get(
  "/:id",
  validateRequest({ params: { id: { required: true, type: "number" } } }),
  asyncHandler(boardController.getBoard)
);

router.post(
  "/",
  requireAuth,
  validateRequest({
    body: {
      title: { required: true, type: "string", minLength: 1, maxLength: 255 },
      content: { type: "string" },
      visibility: { type: "string", enum: ["public", "private"] },
      status: { type: "string", enum: ["pending", "opened", "closed", "removed"] },
    },
  }),
  asyncHandler(boardController.createBoard)
); /* params are: (request, response, next function (optional)) */

router.patch(
  "/:id",
  requireAuth,
  validateRequest({
    params: { id: { required: true, type: "number" } },
    body: {
      title: { type: "string", minLength: 1, maxLength: 255 },
      content: { type: "string" },
      visibility: { type: "string", enum: ["public", "private"] },
      status: { type: "string", enum: ["pending", "opened", "closed", "removed"] },
    },
  }),
  asyncHandler(boardController.updateBoard)
);

router.delete(
  "/:id",
  requireAuth,
  validateRequest({ params: { id: { required: true, type: "number" } } }),
  asyncHandler(boardController.deleteBoard)
);

module.exports = router;
