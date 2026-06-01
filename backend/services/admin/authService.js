/**
 * authService.js
 * 
 * Service layer for Administrator Authentication.
 * Handles database lookups, credential comparisons, and JWT generation.
 */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../../models/admin/Admin.js";

class AuthService {
  /**
   * Authenticates an admin by validating their email and password.
   * Also ensures the admin account is active before issuing a token.
   */
  async loginAdmin(email, password) {
    // Look up the admin in the database and explicitly pull the password hash
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select("+password");
    if (!admin) throw new Error("Invalid credentials.");

    // Prevent logins from disabled or banned administrators
    if (!admin.isActive) throw new Error("This admin account has been disabled.");

    // Cryptographically compare the plain-text password with the stored hash
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) throw new Error("Invalid credentials.");

    // Generate a secure JWT valid for 1 day
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    
    return { token, admin: { id: admin._id, name: admin.name, email: admin.email } };
  }
}

export default new AuthService();
