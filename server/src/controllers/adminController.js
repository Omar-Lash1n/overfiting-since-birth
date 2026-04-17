/**
 * Admin Controller — Request Handling Layer
 * --------------------------------------------
 * Thin handlers for admin-only operations.
 */

const adminService = require("../services/adminService");

/**
 * GET /api/admin/pending-users
 */
const getPendingUsers = async (_req, res, next) => {
  try {
    const users = await adminService.getPendingUsers();
    return res.status(200).json({
      success: true,
      data: users,
      count: users.length,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/admin/update-user-status
 * Body: { uid, status }
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { uid, status } = req.body;

    if (!uid || !status) {
      return res.status(400).json({
        success: false,
        message: "uid and status are required",
      });
    }

    const updatedUser = await adminService.updateUserStatus(uid, status);

    return res.status(200).json({
      success: true,
      message: `User status updated to "${status}"`,
      data: updatedUser,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/users/count
 */
const getAllUsersCount = async (_req, res, next) => {
  try {
    const count = await adminService.getAllUsersCount();
    return res.status(200).json({ success: true, count });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/all-users
 */
const getAllUsers = async (_req, res, next) => {
  try {
    const users = await adminService.getAllUsers();
    return res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/admin/bookings/:id/approve
 */
const approveBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userRole = req.userRole; // Capture strictly from valid decoded token middleware
    const result = await adminService.approveBooking(id, userRole);
    return res.status(200).json({ success: true, message: "Booking approved successfully.", data: result });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/admin/bookings/:id/reject
 */
const rejectBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason, suggestedRoom } = req.body;
    const result = await adminService.rejectBooking(id, reason, suggestedRoom);
    return res.status(200).json({ success: true, message: "Booking rejected.", data: result });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/admin/bookings/:id/edit
 */
const editBookingManager = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { updates } = req.body;
    
    const result = await adminService.editBookingManager(id, updates, req.user.uid);
    return res.status(200).json({ success: true, message: "Booking updated and notification triggered.", data: result });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/admin/delegate
 */
const delegateAdmin = async (req, res, next) => {
  try {
    const { userId, startDate, endDate } = req.body;
    const result = await adminService.delegateAdmin(req.user.uid, userId, startDate, endDate);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/daily-report
 */
const getDailyReport = async (_req, res, next) => {
  try {
    const result = await adminService.getDailyReport();
    return res.status(200).json({ success: true, count: result.length, data: result });
  } catch (error) {
    return next(error);
  }
};

module.exports = { 
  getPendingUsers, 
  updateUserStatus, 
  getAllUsersCount, 
  getAllUsers,
  approveBooking,
  rejectBooking,
  editBookingManager,
  delegateAdmin,
  getDailyReport
};
