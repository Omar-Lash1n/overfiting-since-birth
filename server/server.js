/**
 * Server Entry Point
 * --------------------
 * 1. Loads environment variables (.env)
 * 2. Initialises Firebase Admin SDK
 * 3. Starts Express on the configured port
 */

// Load .env as early as possible so every module can read process.env
require("dotenv").config();

// Initialise Firebase Admin (runs once on import)
require("./src/config/firebase.config");

const app = require("./app");
const bookingRoutes = require("./src/routes/bookingRoutes");
const roomRoutes = require("./src/routes/roomRoutes");
const adminRoutes = require("./src/routes/adminRoutes");
const systemRoutes = require("./src/routes/systemRoutes");

app.use("/api/bookings", bookingRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/settings", systemRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
});
