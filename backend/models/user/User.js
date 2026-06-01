/**
 * User.js
 * 
 * Mongoose Schema for the Public Users.
 * This represents members who register through the portal and await admin approval.
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // Basic user details
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    
    // Select: false prevents the password from being accidentally returned in API responses
    password: { type: String, required: true, select: false },
    
    // Cloudinary URL string
    profilePic: { type: String, default: null },
    
    // Role-based status tracking
    status: { type: String, enum: ["pending", "enabled", "disabled"], default: "pending" },
  },
  { timestamps: true, versionKey: false }
);

/**
 * Pre-save Middleware Hook
 * Intercepts the document before it is saved to MongoDB.
 * If the password field was modified (or it's a new user), it automatically hashes the password
 * using a secure bcrypt salt before storing it.
 */
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const User = mongoose.model("User", userSchema);
export default User;
