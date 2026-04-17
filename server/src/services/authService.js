/**
 * Auth Service — Business Logic Layer
 * --------------------------------------
 * Handles all user-related business rules:
 *  - Creating a user document in Firestore (with "pending" status)
 *  - Ensuring employeeId uniqueness
 *  - Fetching user profiles
 */

const { db } = require("../config/firebase.config");

const USERS_COLLECTION = "users";

/**
 * createUser
 * -----------
 * Persists a new user document in Firestore after registration via
 * Firebase Auth (client-side). The document ID is the Firebase UID.
 *
 * Business rules enforced:
 *  1. employeeId must be unique across all users.
 *  2. Default status is "pending" — user cannot access the system
 *     until an admin manually approves the account.
 *  3. Default role is "employee" unless explicitly provided.
 *
 * @param {Object} params
 * @param {string} params.uid          - Firebase Auth UID
 * @param {string} params.fullName     - User's full name
 * @param {string} params.email        - User's email
 * @param {string} params.employeeId   - Unique employee/staff ID
 * @param {string} [params.role]       - "employee" | "secretary" | "admin"
 * @returns {Object} The created user document data
 */
const createUser = async ({ uid, fullName, email, employeeId, role }) => {
  // ---- 1. Check if a Firestore doc already exists for this UID ----
  const existingDoc = await db.collection(USERS_COLLECTION).doc(uid).get();
  if (existingDoc.exists) {
    const error = new Error("User profile already exists");
    error.statusCode = 409;
    throw error;
  }

  // ---- 2. Ensure employeeId is unique ----
  const duplicateSnapshot = await db
    .collection(USERS_COLLECTION)
    .where("employeeId", "==", employeeId)
    .limit(1)
    .get();

  if (!duplicateSnapshot.empty) {
    const error = new Error("Employee ID is already registered");
    error.statusCode = 409;
    throw error;
  }

  // ---- 3. Build the user document ----
  const userData = {
    uid,
    fullName,
    email,
    employeeId,
    role: role || "employee",
    status: "pending", // Always starts as pending
    createdAt: new Date().toISOString(),
  };

  // ---- 4. Write to Firestore ----
  await db.collection(USERS_COLLECTION).doc(uid).set(userData);

  return userData;
};

/**
 * getUserByUid
 * -------------
 * Fetches a user document from Firestore by Firebase UID.
 *
 * @param {string} uid - Firebase Auth UID
 * @returns {Object|null} The user document data, or null if not found
 */
const getUserByUid = async (uid) => {
  const doc = await db.collection(USERS_COLLECTION).doc(uid).get();
  if (!doc.exists) return null;
  return doc.data();
};

module.exports = { createUser, getUserByUid };
