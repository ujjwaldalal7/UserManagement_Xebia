import express from "express";
import adminController from "../../controllers/admin/adminController.js";
import { protect } from "../../middleware/authMiddleware.js";
import { handleUpload } from "../../middleware/uploadMiddleware.js";

const router = express.Router();
router.use(protect);

router.get("/stats", adminController.getDashboardStats);
router.get("/users", adminController.getAllUsers);
router.put("/users/:id", handleUpload, adminController.updateUser);
router.patch("/users/:id/status", adminController.updateUserStatus);
router.delete("/users/:id", adminController.deleteUser);
router.post("/create-admin", adminController.createAdmin);
router.get("/admins", adminController.getAllAdmins);

export default router;
