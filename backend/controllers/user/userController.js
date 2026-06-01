/**
 * userController.js
 * 
 * The Controller layer acts as the middleman between the HTTP Routes and the Service layer.
 * Responsibilities:
 * 1. Extract request data (body, params, query, files).
 * 2. Pass data to the Service layer.
 * 3. Format and send HTTP responses (Success or Error codes).
 */

import userService from "../../services/user/userService.js";
import { cloudinary } from "../../middleware/uploadMiddleware.js";

class UserController {

  /**
   * Handles POST /api/users/register
   * Validates that all required fields are present before calling the service.
   */
  async register(req, res) {
    try {
      const { name, email, phone, password } = req.body;
      
      // Basic input validation
      if (!name || !email || !phone || !password) {
        // Cleanup orphaned image if validation fails
        if (req.file) await cloudinary.uploader.destroy(req.file.filename);
        return res.status(400).json({ success: false, message: "All fields are required." });
      }

      // Delegate business logic to the service
      const user = await userService.registerUser(req.body, req.file);
      
      res.status(201).json({ success: true, message: "Registration successful!", user });
    } catch (error) {
      // Prevent orphan images on Cloudinary if email is duplicated
      if (req.file && !error.message.includes("exists")) {
        await cloudinary.uploader.destroy(req.file.filename);
      }
      // Return 409 Conflict if user exists, else 500 Server Error
      res.status(error.message.includes("exists") ? 409 : 500).json({ success: false, message: error.message });
    }
  }

  /**
   * Handles GET /api/users/enabled
   * Fetches approved users for the public directory.
   */
  async getEnabled(req, res) {
    try {
      const users = await userService.getEnabledUsers();
      res.status(200).json({ success: true, count: users.length, users });
    } catch (error) {
      res.status(500).json({ success: false, message: "Failed to fetch users." });
    }
  }

  /**
   * Handles POST /api/users/login
   * Authenticates user and handles strict error codes for disabled/pending accounts.
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ success: false, message: "Provide email and password." });
      }
      
      const data = await userService.loginUser(email, password);
      
      res.status(200).json({ success: true, ...data });
    } catch (error) {
      // Return 403 Forbidden if account is not 'enabled', else 401 Unauthorized
      const status = error.message.includes("pending") || error.message.includes("disabled") ? 403 : 401;
      res.status(status).json({ success: false, message: error.message });
    }
  }
}

export default new UserController();
