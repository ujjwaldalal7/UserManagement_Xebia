/**
 * Admin.js
 * 
 * Mongoose Schema for Administrators.
 * Kept strictly separated from the User collection to prevent privilege escalation attacks.
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    
    // Allow super admins to disable other admins without deleting them
    isActive: { type: Boolean, default: true },
    
    // Audit trail: track which admin created this secondary admin
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true, versionKey: false }
);

/**
 * Pre-save Middleware Hook
 * Secures the admin password using bcrypt hashing.
 */
adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const Admin = mongoose.model("Admin", adminSchema);
export default Admin;
