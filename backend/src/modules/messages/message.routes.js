const express = require("express");

const messageController = require("./message.controller");
const { asyncHandler } = require("../../utils/http");
const { requireAuth } = require("../../middleware/authMiddleware");
const validateRequest = require("../../middleware/validateRequest");

const router = express.Router();

router.get(
  "/messages",
  validateRequest({
    query: {
      boardId: { type: "number" },
      noteId: { type: "number" }, 
    },
  }),
  asyncHandler(messageController.listMessages) 
); /* params are: (request, response, next function (optional)) */

router.post(
  "/messages",
  requireAuth,
  validateRequest({
    body: {
      board_id: { type: "number" },
      note_id: { type: "number" },
      parent_message_id: { type: "number" },
      content: { required: true, type: "string", minLength: 1 },
      status: { type: "string", enum: ["pending", "opened", "closed", "removed"] },
      anonymous: { type: "boolean" },
      anonymous_nickname: { type: "string", maxLength: 100 },
    },
  }),
  asyncHandler(messageController.createMessage)
);

router.patch(
  "/messages/:id",
  requireAuth,
  validateRequest({
    params: { id: { required: true, type: "number" } },
    body: {
      content: { type: "string", minLength: 1 },
      status: { type: "string", enum: ["pending", "opened", "closed", "removed"] },
      anonymous: { type: "boolean" },
      anonymous_nickname: { type: "string", maxLength: 100 },
    },
  }),
  asyncHandler(messageController.updateMessage)
);

router.delete(
  "/messages/:id",
  requireAuth,
  validateRequest({ params: { id: { required: true, type: "number" } } }),
  asyncHandler(messageController.deleteMessage)
);

module.exports = router;
