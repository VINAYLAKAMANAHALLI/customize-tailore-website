import express from "express";
import {
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";
import authMiddleware from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { validateSettings } from "../validators/validators.js";

const router = express.Router();

router.get("/", getSettings);
router.put("/", authMiddleware, validate(validateSettings), updateSettings);

export default router;
