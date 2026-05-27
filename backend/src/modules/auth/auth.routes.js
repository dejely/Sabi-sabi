const express = require("express");

const authController = require("./auth.controller");
const { asyncHandler } = require("../../utils/http");
const { requireAuth } = require("../../middleware/authMiddleware");
const validateRequest = require("../../middleware/validateRequest");

const router = express.Router(); /* Router instance */

router.post(
  "/register",
  validateRequest({
    body: {
      username: { required: true, type: "string", minLength: 2, maxLength: 100 },
      email: { required: true, type: "string", minLength: 5, maxLength: 255 },
      password: { required: true, type: "string", minLength: 8, maxLength: 255 },
    },
  }),
  asyncHandler(authController.register)
); /* params are: (path, (request, response, next function (optional))) */

router.post(
  "/login",
  validateRequest({
    body: {
      email: { required: true, type: "string", minLength: 5, maxLength: 255 },
      password: { required: true, type: "string", minLength: 8, maxLength: 255 },
    },
  }),
  asyncHandler(authController.login)
);

router.post("/logout", asyncHandler(authController.logout));
router.get("/me", requireAuth, asyncHandler(authController.me));

module.exports = router;
