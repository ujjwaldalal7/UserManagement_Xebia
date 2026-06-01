import User from "../../models/user/User.js";
import Admin from "../../models/admin/Admin.js";
import { cloudinary } from "../../middleware/uploadMiddleware.js";

class AdminService {
  async getAllUsers(statusFilter) {
    const query = statusFilter && ["pending", "enabled", "disabled"].includes(statusFilter) ? { status: statusFilter } : {};
    return await User.find(query).select("-password").sort({ createdAt: -1 });
  }

  async updateUser(id, updateData, file) {
    const updateFields = {};
    if (updateData.name) updateFields.name = updateData.name.trim();
    if (updateData.email) updateFields.email = updateData.email.trim().toLowerCase();
    if (updateData.phone) updateFields.phone = updateData.phone.trim();

    const user = await User.findById(id);
    if (!user) throw new Error("User not found.");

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

    const updatedUser = await User.findByIdAndUpdate(id, { $set: updateFields }, { new: true }).select("-password");
    return updatedUser;
  }

  async updateUserStatus(id, status) {
    const validStatuses = ["pending", "enabled", "disabled"];
    if (!validStatuses.includes(status)) throw new Error("Invalid status.");

    const user = await User.findByIdAndUpdate(id, { $set: { status } }, { new: true }).select("-password");
    if (!user) throw new Error("User not found.");
    return user;
  }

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

  async createAdmin(data, creatorId) {
    const { name, email, password } = data;
    if (!name || !email || !password || password.length < 6) throw new Error("Invalid input.");
    
    const existing = await Admin.findOne({ email: email.toLowerCase() });
    if (existing) throw new Error("Email exists.");

    return await Admin.create({ name, email, password, createdBy: creatorId });
  }

  async getAllAdmins() {
    return await Admin.find().select("-password").populate("createdBy", "name email").sort({ createdAt: -1 });
  }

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
