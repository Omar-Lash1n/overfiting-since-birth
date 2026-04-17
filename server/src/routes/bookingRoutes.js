/**
 * Booking Routes
 * ---------------
 */
const express = require("express");
const router = express.Router();

const { verifyToken, attachUserRole, authorizeRoles } = require("../middlewares/authMiddleware");
const { createBooking, getMyBookings, getAllBookings, getPendingBookings, getBusySlots } = require("../controllers/bookingController");

// Require approval check for all actions here
router.use(verifyToken, attachUserRole);

// Bookings created or viewed by the employee themselves
router.post("/", createBooking);
router.get("/my", getMyBookings);
router.get("/busy-slots", getBusySlots);

// Global view for Administrative staff
router.get("/all", authorizeRoles("admin", "secretary", "branch_manager"), getAllBookings);
router.get("/pending", authorizeRoles("admin", "secretary", "branch_manager"), getPendingBookings);

module.exports = router;
