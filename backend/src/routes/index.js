const express = require("express");

const accessRoutes = require("../modules/access/access.routes");
const authRoutes = require("../modules/auth/auth.routes");
const boardRoutes = require("../modules/boards/board.routes");
const messageRoutes = require("../modules/messages/message.routes");
const moderationRoutes = require("../modules/moderation/moderation.routes");
const noteRoutes = require("../modules/notes/note.routes");
const searchRoutes = require("../modules/search/search.routes");
const tagRoutes = require("../modules/tags/tag.routes");
const userRoutes = require("../modules/users/user.routes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

router.use("/auth", authRoutes);
router.use("/boards", boardRoutes);
router.use(accessRoutes);
router.use(noteRoutes);
router.use(messageRoutes);
router.use(tagRoutes);
router.use(searchRoutes);
router.use(moderationRoutes);
router.use(userRoutes);

module.exports = router;
