/**
 * Booking Service — Core Business Logic Layer
 * --------------------------------------------
 * Implements Phase 3: Zero-Conflict Algorithm and Time Constraints.
 */

const { db } = require("../config/firebase.config");

const BOOKINGS_COLLECTION = "bookings";
const ROOMS_COLLECTION = "rooms";

/**
 * createBooking
 * -------------
 * Validates constraints and inserts a new booking if zero conflicts exist.
 */
const createBooking = async (userId, userRole, data) => {
  const { roomId, date, timeSlot, purpose, eFormDetails } = data;

  // ── 1. Validate Target Room ──
  const roomDoc = await db.collection(ROOMS_COLLECTION).doc(roomId).get();
  if (!roomDoc.exists) {
    const err = new Error("Invalid Room selection.");
    err.statusCode = 404;
    throw err;
  }

  const roomData = roomDoc.data();

  // ── 1.5. Validate Secretary Constraints ──
  if (userRole === "secretary" && roomData.type !== "multipurpose") {
    const err = new Error("Secretaries are strictly restricted to Multipurpose room bookings exclusively.");
    err.statusCode = 403;
    throw err;
  }

  // ── 2. Validate Notice Period (Time Constraints) ──
  const bookingDate = new Date(date);
  const now = new Date();
  
  // Strip time for clean day-diff or use raw ms.
  // We'll calculate strict hours difference from now to the START of that day.
  const hoursDiff = (bookingDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  // According to Business Rules (Updated):
  // Multipurpose Rooms: 48h notice
  // Lecture Halls: 24h notice
  let requiredNotice = roomData.type === "multipurpose" ? 48 : 24;

  if (hoursDiff < requiredNotice) {
    const err = new Error(
      `Time Constraint Warning: As a '${userRole}', you must strictly book at least ${requiredNotice} hours in advance.`
    );
    err.statusCode = 403;
    throw err;
  }

  // ── 3. Zero-Conflict Algorithm (Standard & Static Checks) ──
  // Check standard bookings
  const conflictSnapshot = await db.collection(BOOKINGS_COLLECTION)
    .where("roomId", "==", roomId)
    .where("date", "==", date)
    .where("timeSlot", "==", timeSlot)
    .where("status", "==", "confirmed")
    .get();

  if (!conflictSnapshot.empty) {
    const err = new Error("Zero-Conflict Guard: This time slot is already confirmed for another standard event. Please select a different slot.");
    err.statusCode = 409; // Conflict
    throw err;
  }

  // Check 16-Week static schedules
  const staticConflictSnapshot = await db.collection("static_schedules")
    .where("roomId", "==", roomId)
    .where("dayOfWeek", "==", bookingDate.getDay()) // Evaluate specific day overlap
    .where("timeSlot", "==", timeSlot)
    .get();

  if (!staticConflictSnapshot.empty) {
    // Requires comprehensive static date checking against 16-week range
    const staticDocs = staticConflictSnapshot.docs.map(doc => doc.data());
    const isConflict = staticDocs.some(schedule => {
      const pStart = new Date(schedule.periodStart);
      const pEnd = new Date(schedule.periodEnd);
      return bookingDate >= pStart && bookingDate <= pEnd;
    });

    if (isConflict) {
      const err = new Error("Zero-Conflict Guard: A static academic schedule strictly occupies this facility entirely. Select a different slot.");
      err.statusCode = 409;
      throw err;
    }
  }

  // ── 3.5. Fetch User Profile for Name ──
  const userDoc = await db.collection("users").doc(userId).get();
  const userName = userDoc.exists ? userDoc.data().fullName : "Unknown User";

  // ── 4. Special State Routing & E-Form Mapping ──
  // The Manager Rule: "Multipurpose Admin" -> pending_manager_approval. Employees go to "pending".
  let initialStatus = "pending";
  if (roomData.type === "multipurpose" && userRole === "admin") {
    initialStatus = "pending_manager_approval";
  }

  const bookingRef = db.collection(BOOKINGS_COLLECTION).doc();

  const bookingPayload = {
    bookingId: bookingRef.id,
    userId,
    userName,
    roomId,
    roomName: roomData.name,
    roomType: roomData.type || "lecture", // Automatically track room type for Calendar
    date,
    timeSlot,
    purpose: purpose || "",
    status: initialStatus,
    eFormDetails: eFormDetails || {}, // (Event Manager Name, Job, Mobile, Mics, Laptop)
    createdAt: new Date().toISOString()
  };

  await bookingRef.set(bookingPayload);
  return bookingPayload;
};

/**
 * getMyBookings
 */
const getMyBookings = async (userId) => {
  const snapshot = await db.collection(BOOKINGS_COLLECTION)
    .where("userId", "==", userId)
    .get();
  
  const docs = snapshot.docs.map(doc => doc.data());
  // Sort in memory to avoid requiring a composite index on Firestore for userId + createdAt
  return docs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

/**
 * getAllBookings
 * For Admin/Secretary review boards.
 */
const getAllBookings = async () => {
  const snapshot = await db.collection(BOOKINGS_COLLECTION)
    .orderBy("createdAt", "desc")
    .get();
    
  return snapshot.docs.map(doc => doc.data());
};

/**
 * getPendingBookings
 */
const getPendingBookings = async () => {
  const snapshot = await db.collection(BOOKINGS_COLLECTION)
    .where("status", "==", "pending")
    .orderBy("createdAt", "desc")
    .get();
  
  return snapshot.docs.map(doc => doc.data());
};

/**
 * getBusySlots
 * Computes strictly overlapping existing slots matching the Zero-Conflict bounds
 */
const getBusySlots = async (roomId, date) => {
  const snap = await db.collection(BOOKINGS_COLLECTION)
    .where("roomId", "==", roomId)
    .where("date", "==", date)
    .where("status", "in", ["confirmed", "pending", "pending_manager_approval"])
    .get();
  
  return snap.docs.map(doc => doc.data().timeSlot);
};

module.exports = { createBooking, getMyBookings, getAllBookings, getPendingBookings, getBusySlots };
