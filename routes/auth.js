const express = require("express");
const {
  register,
  login,
  getMe,
  logout,
  googleCallback,
} = require("../controllers/authController");
const { verifyToken } = require("../middleware/auth");
const rateLimit = require("express-rate-limit");

const router = express.Router();

// Rate limiter for login/register
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: "Too many login attempts, please try again later",
});

// Public routes
router.post("/register", limiter, register);
router.post("/login", limiter, login);
router.post("/google/callback", googleCallback);

// Private routes
router.get("/me", verifyToken, getMe);
router.get("/logout", verifyToken, logout);

module.exports = router;
