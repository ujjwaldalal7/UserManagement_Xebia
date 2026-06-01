/**
 * adminService.js
 * 
 * The Service layer for the Admin Domain.
 * Executes all database queries (Mongoose) and third-party API interactions (Cloudinary).
 * Keeps controllers clean by handling the core business logic.
 */

import User from "../../models/user/User.js";
import Admin from "../../models/admin/Admin.js";
import { cloudinary } from "../../middleware/uploadMiddleware.js";

class AdminService {
  
  /**
   * Retrieves all users, optionally filtered by status. Excludes passwords.
   */
  async getAllUsers(statusFilter) {
    const query = statusFilter && ["pending", "enabled", "disabled"].includes(statusFilter) ? { status: statusFilter } : {};
    return await User.find(query).select("-password").sort({ createdAt: -1 });
  }

  /**
   * Updates a user's text details and handles the Cloudinary image replacement lifecycle.
   */
  async updateUser(id, updateData, file) {
    const updateFields = {};
    if (updateData.name) updateFields.name = updateData.name.trim();
    if (updateData.email) updateFields.email = updateData.email.trim().toLowerCase();
    if (updateData.phone) updateFields.phone = updateData.phone.trim();

    const user = await User.findById(id);
    if (!user) throw new Error("User not found.");

    // If a new image was uploaded, overwrite the old one and destroy the old asset in Cloudinary
    if (file) {
      updateFields.profilePic = file.path;
      if (user.profilePic) {
        try {
          const parts = user.profilePic.split('/');
          const filename = parts[parts.length - 1].split('.')[0];
          const folder = parts[parts.length - 2];
          await cloudinary.uploader.destroy(`${folder}/${filename}`);
        } catch (err) {
          console.warn("⚠️ Could not delete old image from Cloudinary");
        }
      }
    }

    if (Object.keys(updateFields).length === 0) throw new Error("No valid fields to update.");

    // Select -password ensures the password hash doesn't leak into the frontend
    const updatedUser = await User.findByIdAndUpdate(id, { $set: updateFields }, { new: true }).select("-password");
    return updatedUser;
  }

  /**
   * Updates a user's approval status.
   */
  async updateUserStatus(id, status) {
    const validStatuses = ["pending", "enabled", "disabled"];
    if (!validStatuses.includes(status)) throw new Error("Invalid status.");

    const user = await User.findByIdAndUpdate(id, { $set: { status } }, { new: true }).select("-password");
    if (!user) throw new Error("User not found.");
    return user;
  }

  /**
   * Deletes a user and cleanly destroys their Cloudinary profile picture.
   */
  async deleteUser(id) {
    const user = await User.findById(id);
    if (!user) throw new Error("User not found.");

    if (user.profilePic) {
      try {
        const parts = user.profilePic.split('/');
        const filename = parts[parts.length - 1].split('.')[0];
        const folder = parts[parts.length - 2];
        await cloudinary.uploader.destroy(`${folder}/${filename}`);
      } catch (err) {
        console.warn("⚠️ Could not delete from Cloudinary");
      }
    }
    await User.findByIdAndDelete(id);
  }

  /**
   * Registers a new secondary administrator.
   */
  async createAdmin(data, creatorId) {
    const { name, email, password } = data;
    if (!name || !email || !password || password.length < 6) throw new Error("Invalid input.");
    
    const existing = await Admin.findOne({ email: email.toLowerCase() });
    if (existing) throw new Error("Email exists.");

    return await Admin.create({ name, email, password, createdBy: creatorId });
  }

  /**
   * Fetches all admins. Uses 'populate' to join the 'createdBy' ObjectId with the actual admin creator's details.
   */
  async getAllAdmins() {
    return await Admin.find().select("-password").populate("createdBy", "name email").sort({ createdAt: -1 });
  }

  /**
   * Enables or disables an administrator account.
   */
  async updateAdminStatus(id, isActive) {
    const admin = await Admin.findByIdAndUpdate(id, { $set: { isActive } }, { new: true }).select("-password");
    if (!admin) throw new Error("Admin not found.");
    return admin;
  }

  /**
   * Permanently deletes an administrator account.
   */
  async deleteAdmin(id) {
    const admin = await Admin.findByIdAndDelete(id);
    if (!admin) throw new Error("Admin not found.");
    return admin;
  }

  /**
   * Uses Promise.all to fetch various system statistics concurrently, optimizing database reads.
   */
  async getDashboardStats() {
    const [totalUsers, pendingUsers, enabledUsers, disabledUsers, totalAdmins] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: "pending" }),
      User.countDocuments({ status: "enabled" }),
      User.countDocuments({ status: "disabled" }),
      Admin.countDocuments(),
    ]);
    return { totalUsers, pendingUsers, enabledUsers, disabledUsers, totalAdmins };
  }
}

export default new AdminService();
