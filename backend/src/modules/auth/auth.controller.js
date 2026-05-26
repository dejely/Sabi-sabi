const authService = require("./auth.service");
const { signToken } = require("../../middleware/authMiddleware");

async function register(req, res) {
  const user = await authService.register(req.body);
  const token = signToken(user);

  res.status(201).json({ data: { user, token } });
}

async function login(req, res) {
  const user = await authService.login(req.body);
  const token = signToken(user);

  res.json({ data: { user, token } });
}

async function logout(req, res) {
  res.json({ message: "Logged out" });
}

async function me(req, res) {
  res.json({ data: req.user });
}

module.exports = {
  login,
  logout,
  me,
  register,
};
