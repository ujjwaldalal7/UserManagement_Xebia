import adminService from "../../services/admin/adminService.js";
import { cloudinary } from "../../middleware/uploadMiddleware.js";

class AdminController {
  async getAllUsers(req, res) {
    try {
      const users = await adminService.getAllUsers(req.query.status);
      res.status(200).json({ success: true, count: users.length, users });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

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

  async updateUserStatus(req, res) {
    try {
      const user = await adminService.updateUserStatus(req.params.id, req.body.status);
      res.status(200).json({ success: true, message: "Status updated.", user });
    } catch (error) {
      res.status(error.message.includes("not found") ? 404 : 400).json({ success: false, message: error.message });
    }
  }

  async deleteUser(req, res) {
    try {
      await adminService.deleteUser(req.params.id);
      res.status(200).json({ success: true, message: "User deleted." });
    } catch (error) {
      res.status(error.message.includes("not found") ? 404 : 500).json({ success: false, message: error.message });
    }
  }

  async createAdmin(req, res) {
    try {
      const admin = await adminService.createAdmin(req.body, req.admin._id);
      res.status(201).json({ success: true, message: "Admin created.", admin });
    } catch (error) {
      res.status(error.message.includes("exists") ? 409 : 400).json({ success: false, message: error.message });
    }
  }

  async getAllAdmins(req, res) {
    try {
      const admins = await adminService.getAllAdmins();
      res.status(200).json({ success: true, count: admins.length, admins });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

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
