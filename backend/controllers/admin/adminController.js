/**
 * adminController.js
 * 
 * The Controller layer for the Admin Domain.
 * Responsible for extracting HTTP request payloads (params, body, files),
 * calling the corresponding AdminService logic, and formatting the HTTP responses.
 */

import adminService from "../../services/admin/adminService.js";
import { cloudinary } from "../../middleware/uploadMiddleware.js";

class AdminController {
  /**
   * Fetches all registered users, optionally filtering by status via query params.
   */
  async getAllUsers(req, res) {
    try {
      const users = await adminService.getAllUsers(req.query.status);
      res.status(200).json({ success: true, count: users.length, users });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Edits a user's details (Name, Email, Phone, ProfilePic).
   * Automatically handles Cloudinary image cleanup if the database update fails.
   */
  async updateUser(req, res) {
    try {
      const user = await adminService.updateUser(req.params.id, req.body, req.file);
      res.status(200).json({ success: true, message: "Updated successfully.", user });
    } catch (error) {
      if (req.file && !error.message.includes("not found")) {
        await cloudinary.uploader.destroy(req.file.filename);
      }
      res.status(error.message.includes("not found") ? 404 : 400).json({ success: false, message: error.message });
    }
  }

  /**
   * Toggles a user's status between "pending", "enabled", or "disabled".
   */
  async updateUserStatus(req, res) {
    try {
      const user = await adminService.updateUserStatus(req.params.id, req.body.status);
      res.status(200).json({ success: true, message: "Status updated.", user });
    } catch (error) {
      res.status(error.message.includes("not found") ? 404 : 400).json({ success: false, message: error.message });
    }
  }

  /**
   * Permanently deletes a user and triggers a Cloudinary cleanup for their avatar.
   */
  async deleteUser(req, res) {
    try {
      await adminService.deleteUser(req.params.id);
      res.status(200).json({ success: true, message: "User deleted." });
    } catch (error) {
      res.status(error.message.includes("not found") ? 404 : 500).json({ success: false, message: error.message });
    }
  }

  /**
   * Creates a new secondary administrator.
   */
  async createAdmin(req, res) {
    try {
      const admin = await adminService.createAdmin(req.body, req.admin._id);
      res.status(201).json({ success: true, message: "Admin created.", admin });
    } catch (error) {
      res.status(error.message.includes("exists") ? 409 : 400).json({ success: false, message: error.message });
    }
  }

  /**
   * Fetches all administrators.
   */
  async getAllAdmins(req, res) {
    try {
      const admins = await adminService.getAllAdmins();
      res.status(200).json({ success: true, count: admins.length, admins });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Toggles an admin's status. Includes a security guard to prevent self-disabling.
   */
  async updateAdminStatus(req, res) {
    try {
      if (req.params.id === req.admin._id.toString()) {
        return res.status(403).json({ success: false, message: "Cannot change your own status." });
      }
      const admin = await adminService.updateAdminStatus(req.params.id, req.body.isActive);
      res.status(200).json({ success: true, message: "Admin status updated", admin });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * Deletes an admin. Includes a security guard to prevent self-deletion.
   */
  async deleteAdmin(req, res) {
    try {
      if (req.params.id === req.admin._id.toString()) {
        return res.status(403).json({ success: false, message: "Cannot delete yourself." });
      }
      await adminService.deleteAdmin(req.params.id);
      res.status(200).json({ success: true, message: "Admin deleted successfully" });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * Aggregates statistics for the Admin Dashboard overview cards.
   */
  async getDashboardStats(req, res) {
    try {
      const stats = await adminService.getDashboardStats();
      res.status(200).json({ success: true, stats });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

export default new AdminController();
