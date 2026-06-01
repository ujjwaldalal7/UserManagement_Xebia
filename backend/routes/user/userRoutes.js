import express from "express";
import userController from "../../controllers/user/userController.js";
import { handleUpload } from "../../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/register", handleUpload, userController.register);
router.post("/login", userController.login);
router.get("/enabled", userController.getEnabled);

export default router;
