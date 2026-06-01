import jwt from "jsonwebtoken";
import Admin from "../models/admin/Admin.js";

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      req.admin = await Admin.findById(decoded.id).select("-password");
      if (!req.admin || !req.admin.isActive) {
        return res.status(401).json({ success: false, message: "Not authorized, admin disabled or removed." });
      }

      next();
    } catch (error) {
      res.status(401).json({ success: false, message: "Not authorized, token failed." });
    }
  } else {
    res.status(401).json({ success: false, message: "Not authorized, no token provided." });
  }
};
