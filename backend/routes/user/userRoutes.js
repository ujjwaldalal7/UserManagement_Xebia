/**
 * userRoutes.js
 * 
 * Express Router for Public/User endpoints.
 * Handles open registration, login, and fetching the directory of approved users.
 */

import express from "express";
import userController from "../../controllers/user/userController.js";
import { handleUpload } from "../../middleware/uploadMiddleware.js";

const router = express.Router();

// POST /api/users/register -> Open registration with Cloudinary image upload handling
router.post("/register", handleUpload, userController.register);

// POST /api/users/login -> Authenticate a user (requires 'enabled' status)
router.post("/login", userController.login);



export default router;
