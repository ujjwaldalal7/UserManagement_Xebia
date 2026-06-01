/**
 * authMiddleware.js
 * 
 * Express Middleware for route protection.
 * Intercepts incoming requests to Admin-only routes, verifies the JWT token,
 * and ensures the token belongs to an active administrator.
 */

import jwt from "jsonwebtoken";
import Admin from "../models/admin/Admin.js";

export const protect = async (req, res, next) => {
  let token;

  // Check if the request contains the standard 'Authorization: Bearer <token>' header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // Extract the token string
      token = req.headers.authorization.split(" ")[1];
      
      // Verify the cryptographic signature of the token using the secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Look up the admin in the database and attach them to the request object
      req.admin = await Admin.findById(decoded.id).select("-password");
      
      // Security Check: Ensure the admin wasn't deleted or disabled after the token was issued
      if (!req.admin || !req.admin.isActive) {
        return res.status(401).json({ success: false, message: "Not authorized, admin disabled or removed." });
      }

      // Allow the request to proceed to the controller
      next();
    } catch (error) {
      res.status(401).json({ success: false, message: "Not authorized, token failed." });
    }
  } else {
    res.status(401).json({ success: false, message: "Not authorized, no token provided." });
  }
};
