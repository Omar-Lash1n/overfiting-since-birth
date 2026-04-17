/**
 * Auth Controller — Request Handling Layer
 * -------------------------------------------
 * Thin controllers that validate input, delegate to the service
 * layer, and send HTTP responses.
 */

const authService = require("../services/authService");

/**
 * POST /api/auth/register
 * -------------------------
 * Called from the client right after Firebase Auth sign-up.
 * Expects: { fullName, employeeId, role? }
 * The UID and email are extracted from the verified token (req.user).
 */
const register = async (req, res, next) => {
  try {
    const { fullName, employeeId, role } = req.body;

    // --- Input validation ---
    if (!fullName || !employeeId) {
      return res.status(400).json({
        success: false,
        message: "fullName and employeeId are required",
      });
    }

    const userData = await authService.createUser({
      uid: req.user.uid,
      email: req.user.email,
      fullName,
      employeeId,
      role,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful — awaiting admin approval",
      data: userData,
    });
  } catch (error) {
    return next(error); // Forwarded to the centralized error handler
  }
};

/**
 * GET /api/auth/profile
 * -----------------------
 * Returns the Firestore profile for the authenticated user.
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getUserByUid(req.user.uid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found — please complete registration",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, getProfile };
