/**
 * uploadMiddleware.js
 * 
 * Middleware for handling multipart/form-data (file uploads) using Multer.
 * Integrates directly with Cloudinary to stream images directly to cloud storage
 * instead of saving them locally on the server.
 */

import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Configure Cloudinary with secure credentials from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer Storage Engine for Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "xebia_users", // The directory in Cloudinary where assets will be organized
    allowed_formats: ["jpg", "png", "jpeg", "webp"], // Restrict file types
  },
});

// Initialize Multer with a 5MB strict file size limit
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

/**
 * Express Middleware function to intercept and process single image uploads 
 * in the 'profilePic' form field. Catches and formats any Multer errors.
 */
export const handleUpload = (req, res, next) => {
  const uploadSingle = upload.single("profilePic");
  uploadSingle(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ success: false, message: `Unknown upload error: ${err.message}` });
    }
    next();
  });
};

export { cloudinary };
