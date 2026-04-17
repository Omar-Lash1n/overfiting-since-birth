/**
 * Admin Service — Business Logic Layer
 * ----------------------------------------
 * Handles admin-specific operations:
 *  - Fetch all pending users
 *  - Update a user's status (approve / reject)
 */

const { db } = require("../config/firebase.config");

const USERS_COLLECTION = "users";

/**
 * getPendingUsers
 * ----------------
 * Returns all user documents with status === "pending".
 */
const getPendingUsers = async () => {
  const snapshot = await db
    .collection(USERS_COLLECTION)
    .where("status", "==", "pending")
    .orderBy("createdAt", "desc")
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

/**
 * updateUserStatus
 * -----------------
 * Sets a user's status to "approved" or "rejected".
 *
 * @param {string} uid    — The target user's Firebase UID
 * @param {string} status — "approved" | "rejected"
 * @returns {Object} The updated user data
 */
const updateUserStatus = async (uid, status) => {
  const validStatuses = ["approved", "rejected"];
  if (!validStatuses.includes(status)) {
    const error = new Error(
      `Invalid status "${status}". Must be one of: ${validStatuses.join(", ")}`,
    );
    error.statusCode = 400;
    throw error;
  }

  const docRef = db.collection(USERS_COLLECTION).doc(uid);
  const doc = await docRef.get();

  if (!doc.exists) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  await docRef.update({
    status,
    updatedAt: new Date().toISOString(),
  });

  const updatedDoc = await docRef.get();
  return { id: updatedDoc.id, ...updatedDoc.data() };
};

/**
 * getAllUsers
 */
const getAllUsers = async () => {
  const snapshot = await db.collection(USERS_COLLECTION).get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// دالة لجلب عدد كل المستخدمين للإحصائيات
const getAllUsersCount = async () => {
  try {
    const snapshot = await db.collection("users").count().get();
    return snapshot.data().count;
  } catch (error) {
    console.error("Error getting users count:", error);
    throw error;
  }
};

/**
 * approveBooking
 * Includes the final Zero-Conflict Validation check.
 */
const approveBooking = async (bookingId, userRole = "admin") => {
  const bookingRef = db.collection("bookings").doc(bookingId);
  const docSnap = await bookingRef.get();
  
  if (!docSnap.exists) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }
  
  const booking = docSnap.data();

  // ── DUAL LAYER APPROVAL LOGIC FOR MULTIPURPOSE ROOMS ──
  // If a secretary/admin approves a multipurpose room, it strictly delegates to pending_manager_approval.
  // The branch_manager bypasses this and provides true final confirmation.
  let targetStatus = "confirmed";

  if (booking.roomType === "multipurpose" && userRole !== "branch_manager") {
    targetStatus = "pending_manager_approval";
  }

  // If it's finalized to 'confirmed', run the Zero-Conflict Guard
  if (targetStatus === "confirmed") {
    const conflictSnapshot = await db.collection("bookings")
      .where("roomId", "==", booking.roomId)
      .where("date", "==", booking.date)
      .where("timeSlot", "==", booking.timeSlot)
      .where("status", "==", "confirmed")
      .get();

    if (!conflictSnapshot.empty) {
      // There is a confirmed booking! 
      const error = new Error("Conflict Error: Another user already confirmed this timeslot.");
      error.statusCode = 409;
      throw error;
    }
  }

  // Safe to apply state transition
  await bookingRef.update({ status: targetStatus, updatedAt: new Date().toISOString() });

  // VIP Notification Log
  if (userRole === "branch_manager" && booking.roomType === "multipurpose" && targetStatus === "confirmed") {
    await db.collection("notifications").add({
      type: "MANAGER_APPROVAL",
      bookingId,
      roomName: booking.roomName,
      bookingPurpose: booking.purpose || "N/A",
      createdAt: new Date().toISOString()
    });
  }

  return { ...booking, status: targetStatus };
};

/**
 * rejectBooking
 */
const rejectBooking = async (bookingId, reason = "", suggestedRoom = null) => {
  const bookingRef = db.collection("bookings").doc(bookingId);
  const data = { 
    status: "rejected", 
    rejectionReason: reason,
    updatedAt: new Date().toISOString() 
  };
  
  if (suggestedRoom) {
    data.suggestedRoom = suggestedRoom;
  }
  
  await bookingRef.update(data);
  return { id: bookingId, status: "rejected", reason, suggestedRoom };
};

/**
 * editBookingManager
 */
const editBookingManager = async (bookingId, updates, managerUserId) => {
  const bookingRef = db.collection("bookings").doc(bookingId);
  const docSnap = await bookingRef.get();
  
  if (!docSnap.exists) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }
  
  const oldData = docSnap.data();

  // Create notifications record before overriding
  await db.collection("notifications").add({
    type: "MANAGER_EDIT",
    bookingId,
    bookingPurpose: oldData.purpose || "N/A",
    oldDate: oldData.date,
    oldTimeSlot: oldData.timeSlot,
    newDate: updates.date || oldData.date,
    newTimeSlot: updates.timeSlot || oldData.timeSlot,
    managerUserId,
    createdAt: new Date().toISOString()
  });

  // Apply mutations
  await bookingRef.update({
    ...updates,
    updatedAt: new Date().toISOString()
  });

  return { ...oldData, ...updates };
};

/**
 * delegateAdmin
 */
const delegateAdmin = async (userId, alternativeUserId, startDate, endDate) => {
  await db.collection("delegations").add({
    adminUserId: userId,
    alternativeUserId,
    startDate,
    endDate,
    createdAt: new Date().toISOString()
  });
  return { success: true };
};

/**
 * getDailyReport
 */
const getDailyReport = async () => {
  const today = new Date().toISOString().split("T")[0];
  const snapshot = await db.collection("bookings")
    .where("date", "==", today)
    .where("status", "==", "confirmed")
    .get();
  
  return snapshot.docs.map(doc => doc.data());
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
