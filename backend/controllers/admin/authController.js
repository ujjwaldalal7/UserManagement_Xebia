import Admin from "../../models/admin/Admin.js";
import jwt from "jsonwebtoken";

class AuthController {
  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ success: false, message: "Provide email and password." });

      const admin = await Admin.findOne({ email: email.toLowerCase() }).select("+password");
      if (!admin || !admin.isActive || !(await admin.comparePassword(password))) {
        return res.status(401).json({ success: false, message: "Invalid credentials or inactive account." });
      }

      const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
      res.status(200).json({ success: true, token, admin: { id: admin._id, name: admin.name, email: admin.email } });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error." });
    }
  }
}

export default new AuthController();
