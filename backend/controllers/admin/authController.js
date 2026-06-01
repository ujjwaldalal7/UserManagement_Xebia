/**
 * authController.js
 * 
 * Controller layer for Administrator Authentication.
 */

import authService from "../../services/admin/authService.js";

class AuthController {
  /**
   * Handles POST /api/auth/login requests.
   * Validates input presence and delegates credential verification to the AuthService.
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, message: "Please provide email and password" });
      }
      const data = await authService.loginAdmin(email, password);
      res.status(200).json({ success: true, ...data });
    } catch (error) {
      res.status(401).json({ success: false, message: error.message });
    }
  }
}

export default new AuthController();
