/**
 * Express Application Configuration
 * ------------------------------------
 * Configures the Express app with:
 *  - JSON body parsing
 *  - CORS (origin-restricted in production)
 *  - Centralized error-handling middleware
 *
 * Route modules are mounted here.
 */

const express = require("express");
const cors = require("cors");

const app = express();

// ---------------------------------------------------------------------------
// 1. CORS Configuration
// ---------------------------------------------------------------------------
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5173"]; // Vite default dev port

const corsOptions = {
  origin(origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman, etc.)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// ---------------------------------------------------------------------------
// 2. Body Parsers
// ---------------------------------------------------------------------------
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// ---------------------------------------------------------------------------
// 3. Health-check Endpoint
// ---------------------------------------------------------------------------
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// 4. API Routes
// ---------------------------------------------------------------------------
const authRoutes = require("./src/routes/authRoutes");
const adminRoutes = require("./src/routes/adminRoutes");
const roomRoutes = require("./src/routes/roomRoutes");
const bookingRoutes = require("./src/routes/bookingRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);

// ---------------------------------------------------------------------------
// 5. 404 Handler — Catch requests to undefined routes
// ---------------------------------------------------------------------------
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ---------------------------------------------------------------------------
// 6. Centralized Error-Handling Middleware
// ---------------------------------------------------------------------------
// Express recognises an error-handler by its 4-argument signature.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error("🔥 Unhandled Error:", err.message || err);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

module.exports = app;
