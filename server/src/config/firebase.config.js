/**
 * Firebase Admin SDK Configuration
 * ----------------------------------
 * Initializes Firebase Admin with a Service Account Key.
 * Exports the Firestore database instance and the Auth instance
 * for use across the entire application.
 */

const admin = require("firebase-admin");
const path = require("path");

// --- Service Account Key ---
// The key file path is resolved from an environment variable.
// In production you may also use GOOGLE_APPLICATION_CREDENTIALS,
// but loading it explicitly keeps things deterministic.
const serviceAccountPath = path.resolve(
  __dirname,
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "../../serviceAccountKey.json"
);

let serviceAccount;
try {
  serviceAccount = require(serviceAccountPath);
} catch (err) {
  console.error(
    "❌  Failed to load Firebase Service Account Key at:",
    serviceAccountPath
  );
  console.error(
    "    Make sure the file exists and FIREBASE_SERVICE_ACCOUNT_PATH is set correctly in .env"
  );
  process.exit(1);
}

// Initialize the Admin SDK (only once)
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  console.log("✅  Firebase Admin SDK initialized successfully.");
}

// Firestore instance
const db = admin.firestore();

// Auth instance
const auth = admin.auth();

module.exports = { admin, db, auth };
