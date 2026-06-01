/**
 * authRoutes.js
 * 
 * Express Router specifically for Administrator Authentication.
 * Exposes the login endpoint required to issue JWT tokens to admins.
 */

import express from "express";
import authController from "../../controllers/admin/authController.js";

const router = express.Router();

// POST /api/auth/login -> Authenticate admin credentials
router.post("/login", authController.login);

export default router;
