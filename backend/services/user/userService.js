/**
 * userService.js
 * 
 * The Service layer handles all the core business logic and database interactions for Users.
 * This abstracts the logic away from the controllers, making the codebase testable and modular.
 */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../../models/user/User.js";
import { cloudinary } from "../../middleware/uploadMiddleware.js";

class UserService {
  
  /**
   * Registers a new user into the system.
   * Checks for duplicate emails, stores the Cloudinary image URL, and sets status to 'pending'.
   */
  async registerUser(data, file) {
    const { name, email, phone, password } = data;
    
    // Validate if the email is already in use
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      // If validation fails but an image was uploaded to Cloudinary, we must clean it up
      if (file) await cloudinary.uploader.destroy(file.filename);
      throw new Error("Email already exists.");
    }

    // Capture the secure URL returned from Cloudinary (via multer middleware)
    const profilePic = file ? file.path : null;
    
    // Create and save the new user
    return await User.create({ name, email, phone, password, profilePic, status: "pending" });
  }

  /**
   * Retrieves all users that have been approved ('enabled') by an admin.
   * Used to populate the public directory.
   */
  async getEnabledUsers() {
    return await User.find({ status: "enabled" }).select("-password").sort({ createdAt: -1 });
  }

  /**
   * Authenticates a user login attempt.
   * Validates credentials and ensures the user's account is 'enabled' before issuing a JWT.
   */
  async loginUser(email, password) {
    // Fetch the user and explicitly select the password field (it's excluded by default in the schema)
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user) throw new Error("Invalid credentials.");

    // Compare the plain text password with the hashed password in the database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error("Invalid credentials.");

    // Strict Access Control Check
    if (user.status === "pending") throw new Error("Account is pending admin approval.");
    if (user.status === "disabled") throw new Error("Account has been disabled.");

    // Generate a secure JSON Web Token for authenticated sessions
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    
    return { token, user: { id: user._id, name: user.name, email: user.email, profilePic: user.profilePic } };
  }
}

export default new UserService();
