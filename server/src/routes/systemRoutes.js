const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase.config");
const { verifyToken, attachUserRole, authorizeRoles } = require("../middlewares/authMiddleware");

// GET /api/settings/timeslots
router.get("/timeslots", async (req, res, next) => {
  try {
    const doc = await db.collection("system_settings").doc("timeslots").get();
    if (doc.exists) {
      return res.status(200).json({ slots: doc.data().slots });
    }
    return res.status(200).json({ slots: [ "08:30 AM - 10:30 AM", "10:30 AM - 12:30 PM", "12:30 PM - 02:30 PM", "02:30 PM - 04:30 PM" ] });
  } catch (error) {
    next(error);
  }
});

// POST /api/settings/timeslots (ADMIN ONLY)
router.post("/timeslots", verifyToken, attachUserRole, authorizeRoles("admin"), async (req, res, next) => {
  try {
    const { slots } = req.body;
    await db.collection("system_settings").doc("timeslots").set({ slots });
    return res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
