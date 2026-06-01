/**
 * adminRoutes.js
 * 
 * Express Router handling all Administrative endpoints.
 * These endpoints govern user management, admin management, and dashboard statistics.
 * 
 * Security: ALL routes in this file are protected by the `authMiddleware.js` 'protect' function.
 * This guarantees that only valid, logged-in Admins can access them.
 */

import express from "express";
import adminController from "../../controllers/admin/adminController.js";
import { protect } from "../../middleware/authMiddleware.js";
import { handleUpload } from "../../middleware/uploadMiddleware.js";

const router = express.Router();

// Enforce authentication on all routes below this line
router.use(protect);

// Dashboard Statistics
router.get("/stats", adminController.getDashboardStats);

// User Management Routes
router.get("/users", adminController.getAllUsers); // Fetch all public users
router.put("/users/:id", handleUpload, adminController.updateUser); // Edit user (supports multipart form for Cloudinary avatar upload)
router.patch("/users/:id/status", adminController.updateUserStatus); // Enable/Disable a user
router.delete("/users/:id", adminController.deleteUser); // Permanently delete a user

// Admin Management Routes
router.post("/create-admin", adminController.createAdmin); // Create a new secondary admin
router.get("/admins", adminController.getAllAdmins); // Fetch all admins
router.patch("/admins/:id/status", adminController.updateAdminStatus); // Enable/Disable an admin (blocks self-disable)
router.delete("/admins/:id", adminController.deleteAdmin); // Delete an admin (blocks self-deletion)

export default router;
