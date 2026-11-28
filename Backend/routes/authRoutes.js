import express from "express";
import {
  register,
  login,
  getMe,
  changePassword,
} from "../controllers/authController.js";
import authMiddleware from "../middleware/auth.js";
import { loginRateLimiter } from "../middleware/rateLimiter.js";
import validate from "../middleware/validate.js";
import {
  validateAuthCredentials,
  validateChangePassword,
} from "../validators/validators.js";

const router = express.Router();

router.post("/register", validate(validateAuthCredentials), register);
router.post("/login", loginRateLimiter, validate(validateAuthCredentials), login);
router.get("/me", authMiddleware, getMe);
router.put(
  "/change-password",
  authMiddleware,
  validate(validateChangePassword),
  changePassword
);

export default router;
