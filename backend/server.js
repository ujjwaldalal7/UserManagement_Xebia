/**
 * server.js
 * 
 * Main entry point for the Backend Node.js application.
 * Responsibilities:
 * 1. Initialize Express app.
 * 2. Connect to MongoDB.
 * 3. Configure global middleware (CORS, JSON parsing).
 * 4. Mount API route handlers (Users, Admins, Auth).
 * 5. Handle global errors and start the HTTP server.
 */

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load environment variables from .env file
dotenv.config();

// Import local modules
import connectDB from "./config/db.js";
import authRoutes from "./routes/admin/authRoutes.js";
import userRoutes from "./routes/user/userRoutes.js";
import adminRoutes from "./routes/admin/adminRoutes.js";
import { seedFirstAdmin } from "./utils/seedAdmin.js";

// Setup __dirname for ES Modules (since __dirname is not native in ESM)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize the Express application
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB and seed the initial admin account if the database is empty
connectDB().then(() => {
  seedFirstAdmin();
});

// --- Middleware Configuration ---

// Enable CORS so the React frontend (running on a different port) can make API calls
app.use(cors());

// Parse incoming JSON payloads in request bodies
app.use(express.json());

// Parse URL-encoded data
app.use(express.urlencoded({ extended: true }));

// Serve static files from the "uploads" directory
app.use(
  "/uploads",
  express.static(path.join(__dirname, process.env.UPLOAD_DIR || "uploads"))
);

// --- Route Registration ---

// Mount authentication routes (Admin login)
app.use("/api/auth", authRoutes);

// Mount public and user-specific routes (Registration, Login, Fetching enabled users)
app.use("/api/users", userRoutes);

// Mount protected admin routes (User management, stats, etc.)
app.use("/api/admin", adminRoutes);

// Health check endpoint
app.get("/", (req, res) => {
  res.send("Xebia User Management API is running...");
});

// --- Global Error Handler ---
// Catches all unhandled errors thrown in the application
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Start listening for incoming HTTP requests
app.listen(PORT, () => {
  console.log(`\n✅ Server is running on http://localhost:${PORT}`);
  console.log(`📂 Uploads served at http://localhost:${PORT}/uploads`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}\n`);
});
