const express = require("express");

const noteController = require("./note.controller");
const { asyncHandler } = require("../../utils/http");
const { requireAuth } = require("../../middleware/authMiddleware");
const validateRequest = require("../../middleware/validateRequest");

const router = express.Router();

router.get("/notes/public", asyncHandler(noteController.listPublicNotes)); /* params are: (request, response, next function (optional)) */
router.get("/notes/me", requireAuth, asyncHandler(noteController.listMyNotes));
router.get(
  "/boards/:boardId/notes",
  validateRequest({ params: { boardId: { required: true, type: "number" } } }),
  asyncHandler(noteController.listBoardNotes)
);
router.post(
  "/boards/:boardId/notes",
  requireAuth,
  validateRequest({
    params: { boardId: { required: true, type: "number" } },
    body: {
      note_name: { required: true, type: "string", minLength: 1, maxLength: 255 },
      note_content: { required: true, type: "string", minLength: 1 },
      visibility: { type: "string", enum: ["public", "private"] },
      status: { type: "string", enum: ["pending", "opened", "closed", "removed"] },
      anonymous: { type: "boolean" },
      anonymous_nickname: { type: "string", maxLength: 100 },
    },
  }),
  asyncHandler(noteController.createNote)
);
router.get(
  "/notes/:id",
  validateRequest({ params: { id: { required: true, type: "number" } } }),
  asyncHandler(noteController.getNote)
);
router.patch(
  "/notes/:id",
  requireAuth,
  validateRequest({
    params: { id: { required: true, type: "number" } },
    body: {
      note_name: { type: "string", minLength: 1, maxLength: 255 },
      note_content: { type: "string", minLength: 1 },
      visibility: { type: "string", enum: ["public", "private"] },
      status: { type: "string", enum: ["pending", "opened", "closed", "removed"] },
      anonymous: { type: "boolean" },
      anonymous_nickname: { type: "string", maxLength: 100 },
    },
  }),
  asyncHandler(noteController.updateNote)
);
router.delete(
  "/notes/:id",
  requireAuth,
  validateRequest({ params: { id: { required: true, type: "number" } } }),
  asyncHandler(noteController.deleteNote)
);

module.exports = router;
