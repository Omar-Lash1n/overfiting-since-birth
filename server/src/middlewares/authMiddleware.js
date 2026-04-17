/**
 * Auth Middleware
 * ----------------
 * Verifies the Firebase ID Token sent in the Authorization header.
 * On success, attaches the decoded token to `req.user` so downstream
 * handlers can access `uid`, `email`, etc.
 */

const { auth, db } = require("../config/firebase.config");

/**
 * verifyToken — Ensures request carries a valid Firebase ID Token.
 *
 * Expected header:  Authorization: Bearer <idToken>
 */
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized — no token provided",
    });
  }

  const idToken = authHeader.split("Bearer ")[1];

  try {
    const decodedToken = await auth.verifyIdToken(idToken);
    req.user = decodedToken; // { uid, email, … }
    return next();
  } catch (error) {
    console.error("🔒 Token verification failed:", error.message);
    return res.status(401).json({
      success: false,
      message: "Unauthorized — invalid or expired token",
    });
  }
};

/**
 * attachUserRole — Middleware that fetches the Firestore user
 * document and attaches `req.userRole` and `req.userStatus`.
 *
 * Must be called AFTER verifyToken.
 */
const attachUserRole = async (req, res, next) => {
  try {
    const doc = await db.collection("users").doc(req.user.uid).get();
    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "User profile not found",
      });
    }
    const data = doc.data();
    req.userRole = data.role;
    req.userStatus = data.status;

    // Check strict temporal Delegation mappings
    const now = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const delegateQ = await db.collection("delegations")
      .where("alternativeUserId", "==", req.user.uid)
      .where("startDate", "<=", now)
      .get();
      
    if (!delegateQ.empty) {
      // Evaluate endDates via array filter to avoid indexing crash
      const activeDelegations = delegateQ.docs.filter(d => {
        return d.data().endDate >= now;
      });
      if (activeDelegations.length > 0) {
        req.userRole = "admin"; // Force elevated override wrapper
      }
    }

    return next();
  } catch (error) {
    console.error("🔒 Failed to fetch user role:", error.message);
    return next(error);
  }
};

/**
 * authorizeRoles — Factory that returns a middleware restricting
 * access to the listed roles.
 *
 * Usage:  router.get("/admin", verifyToken, attachUserRole, authorizeRoles("admin"), handler);
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.userRole || !allowedRoles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden — you do not have permission to access this resource",
      });
    }
    return next();
  };
};

module.exports = { verifyToken, attachUserRole, authorizeRoles };
