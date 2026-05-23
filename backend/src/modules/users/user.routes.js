const express = require("express");

const userController = require("./user.controller");
const { asyncHandler } = require("../../utils/http");
const { requireAuth } = require("../../middleware/authMiddleware");

const router = express.Router();

router.get("/users/me/dashboard", requireAuth, asyncHandler(userController.dashboard));

module.exports = router;
