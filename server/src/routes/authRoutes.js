/**
 * Auth Routes
 * -------------
 * POST /api/auth/register  — Create Firestore profile after sign-up
 * GET  /api/auth/profile   — Retrieve current user's profile
 *
 * All routes require a valid Firebase ID Token (verifyToken middleware).
 */

const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middlewares/authMiddleware");
const { register, getProfile } = require("../controllers/authController");

router.post("/register", verifyToken, register);
router.get("/profile", verifyToken, getProfile);

module.exports = router;
