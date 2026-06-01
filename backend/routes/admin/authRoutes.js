import express from "express";
import authController from "../../controllers/admin/authController.js";

const router = express.Router();

router.post("/login", authController.login);

export default router;
