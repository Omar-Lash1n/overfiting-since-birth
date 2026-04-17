/**
 * Room Routes
 * -----------
 * GET  /api/rooms — Protect: Any approved user
 * POST /api/rooms — Protect: Admin only
 */

const express = require("express");
const router = express.Router();

const { verifyToken, attachUserRole, authorizeRoles } = require("../middlewares/authMiddleware");
const { createRoom, getAllRooms, deleteRoom, getAvailableRooms, updateRoom } = require("../controllers/roomController");

// All routes require token and role check to ensure user is approved
router.use(verifyToken, attachUserRole);

// GET is for everyone (employees, secretaries, admins need to see rooms)
router.get("/", getAllRooms);

// New: Check availability
router.get("/available", getAvailableRooms);

// POST, PUT, and DELETE are strictly for Admins
router.post("/", authorizeRoles("admin", "employee"), createRoom); // Kept employee temporarily as per existing config.
router.put("/:roomId", authorizeRoles("admin"), updateRoom);
router.delete("/:roomId", authorizeRoles("admin"), deleteRoom);

module.exports = router;
